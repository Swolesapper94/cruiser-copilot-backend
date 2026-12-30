"""Extract only the input bytes passed by the local catalog importer."""

import io
import json
import os
import re
import subprocess
import tempfile
import sys

import pypdf

from ingest import manual_blocks


def scan(path, number):
    image = subprocess.run(
        ["pdftoppm", "-singlefile", "-gray", "-scale-to", "1700",
         "-f", str(number), "-l", str(number), path],
        stdout=subprocess.PIPE, check=True, timeout=15,
    ).stdout
    text = subprocess.run(
        ["tesseract", "stdin", "stdout", "-l", "eng"],
        input=image, stdout=subprocess.PIPE, check=True, timeout=30,
        env={**os.environ, "OMP_THREAD_LIMIT": "1"},
    ).stdout.decode("utf8")
    blocks = manual_blocks(number, text)
    for block in blocks:
        block["ocr_derived"] = True
    return blocks


def extract_pages(data, path=None):
    reader = pypdf.PdfReader(io.BytesIO(data))
    if reader.is_encrypted:
        raise ValueError("A readable edition is required")
    for number, page in enumerate(reader.pages, start=1):
        try:
            text = page.extract_text() or ""
            blocks = manual_blocks(number, text)
        except (pypdf.errors.PdfReadError, ValueError, KeyError, TypeError):
            yield {"page": number, "blocks": [], "reason": "read-error"}
            continue
        reason = "text" if blocks else "needs-ocr"
        if not blocks and path:
            try:
                blocks = scan(path, number)
                if blocks:
                    reason = "ocr-text"
            except (OSError, subprocess.SubprocessError):
                reason = "ocr-failed"
        for block in blocks:
            block["units"] = sorted(set(re.findall(
                r"(?<![A-Za-z])(?:N[·.]?m|kgf[·.]?cm|mm|kPa|MPa|psi|rpm|°C)\b",
                block["text"], re.IGNORECASE
            )))
        yield {"page": number, "blocks": blocks,
               "reason": reason}


if __name__ == "__main__":
    data = sys.stdin.buffer.read()
    if "--ocr" in sys.argv:
        with tempfile.NamedTemporaryFile(suffix=".pdf") as pdf:
            pdf.write(data)
            pdf.flush()
            pages = list(extract_pages(data, pdf.name))
    else:
        pages = list(extract_pages(data))
    json.dump({"version": pypdf.__version__, "pages": pages}, sys.stdout)
