// Short-lived, insert-only deployment migration. Admin authentication is
// scoped to byte-identical, pre-approved payloads. Never returns stored data.
import { createHash, timingSafeEqual } from "node:crypto";
import express from "express";
import { get, put } from "@vercel/blob";
const batches: string[] = [
  "dcce0ed500fc509dd3e1cb524b0f3c0b477f380bca6a182e8ee1a8b4d969a6bc",
  "950fc60a0e318527116eb71d7073ac700cb032f7cead3ed4a0498815e1889a1a",
  "a4fbb02f095355e78f45e1b03a3d1b44685b75c3ab36fa8216a68e598864ed4e",
  "b345039b45016e341a27f1b433ca3c8d2a65e94ed2ce4d5b6c7adfcc544a6f26",
  "e17f52487d06a47e4e827cd501c0e2e9458550de39f2dc2dca914654920e70da",
  "ce672bdadae49ef81a0fe944a180a9ee1a321612407c56e2b3c6c3d1f2c249c6",
  "a9cf89fa0b224802cf4355e7a95b034ad833cc073784af95f2d19325d4e055e1",
  "e959a756b401ed5d512da5d32a99f03f49e22f59e3ab57439cebbc27f2087f09",
  "7ac52dcc946756335ed1f800850bb3c576e299b9f659a0e377be7ebbbc329074",
  "fa50d15244e68637db0acb6d24fe091b42705329501a2dd1a9bf08e7639b031b",
  "5c0a30e3cfb6a400e10937edafe557e88dc320933131fb16ac1d90269a8de101",
  "a48aba4e0c4f92fb8c0ee33867a8d99edd40d94bb83351d8a3d2853815f13e22",
  "d466af139e532af98d2c6aeeed29423bf8be9f8e717a713b055206e2f47dcabe",
  "bc31524e843c563d90f5ee65522576bc0a34e0cad58a14ad7dba2d9253e1a39a",
  "96810e6372d719cf77d2476f2b9eb962ad430c954ab871bf4135cd04dd8c94e6",
  "433f65637096708779c50a1fb971b29820b5228ae79c00f7be77c78e17591931",
  "5a703c4767f40a067380bdb57ab2f23ef4771e1ae871b5b1fbd9d948c70314db",
  "07e16028246975b43815f11a2634a448c80bc98b1ee443fe58cadc3b9d8c000e",
];
const deadline = 1798296659000;
const prefix = "garage/v1/";
const digest = (data: Buffer | string) =>
  createHash("sha256").update(data).digest("hex");
const opts = () => ({
  access: "private" as const,
  storeId: process.env.GARAGE_STORE_ID!,
});
async function read(name: string) {
  const file = await get(prefix + name, { ...opts(), useCache: false });
  if (!file) return;
  if (file.statusCode !== 200) throw Error("Bad read");
  return Buffer.from(await new Response(file.stream).arrayBuffer());
}
async function ensure(name: string, bytes: Buffer, contentType: string) {
  const existing = await read(name);
  if (!existing) {
    const saved = await put(prefix + name, bytes, {
      ...opts(),
      contentType,
      addRandomSuffix: false,
      allowOverwrite: false,
    });
    if (
      !new URL(saved.url).hostname.endsWith(".private.blob.vercel-storage.com")
    )
      throw Error("Access");
  }
  const copy = existing ?? (await read(name));
  if (!copy?.equals(bytes)) throw Error("Check failed");
}
export const release = express.Router();
release.post(
  "/:n",
  (req, res, next) => {
    const token = req
      .get("authorization")
      ?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
    const store = process.env.GARAGE_STORE_ID;
    if (
      !store ||
      store === process.env.BLOB_STORE_ID ||
      process.env.VERCEL_ENV !== "production" ||
      Date.now() >= deadline ||
      !token ||
      !timingSafeEqual(
        Buffer.from(digest(token), "hex"),
        Buffer.from(
          "92d2975ebb7e4b442a3abc62f7a6b6e6dcd21bd60cba13e4dd59f98befe60027",
          "hex",
        ),
      )
    )
      return res.sendStatus(404);
    next();
  },
  express.raw({
    type: "application/octet-stream",
    inflate: false,
    limit: "1850kb",
  }),
  async (req, res) => {
    const n = Number(req.params.n);
    if (
      !Number.isInteger(n) ||
      !Buffer.isBuffer(req.body) ||
      digest(req.body) !== batches[n]
    )
      return res.sendStatus(403);
    try {
      const data = (
        JSON.parse(req.body.subarray(32).toString()) as string[]
      ).map((t) => Buffer.from(t, "base64"));
      if (n === batches.length - 1) {
        const doc = JSON.parse(data[0].toString());
        const library = JSON.parse((await read("library.json"))!.toString());
        if (!doc.vehicle || doc.vehicle !== library.photos.vehicle)
          throw Error("Vehicle mismatch");
        const names = [
          ...new Set<string>(doc.items.map((p: { asset: string }) => p.asset)),
        ];
        if (names.some((x) => !/^[0-9a-f]{64}\.(gif|webp)$/.test(x)))
          throw Error("Invalid");
        for (let i = 0; i < names.length; i += 12) {
          await Promise.all(
            names.slice(i, i + 12).map(async (asset) => {
              const bytes = await read("atlas/" + asset);
              if (!bytes || digest(bytes) !== asset.split(".")[0])
                throw Error("Missing");
            }),
          );
        }
        await ensure("atlas.json", data[0], "application/json");
      } else {
        await Promise.all(
          data.map(async (bytes) => {
            const gif = bytes.subarray(0, 3).toString() === "GIF";
            if (!gif && bytes.subarray(8, 12).toString() !== "WEBP")
              throw Error("Type");
            await ensure(
              "atlas/" + digest(bytes) + (gif ? ".gif" : ".webp"),
              bytes,
              gif ? "image/gif" : "image/webp",
            );
          }),
        );
      }
      res.status(204).end();
    } catch {
      res.sendStatus(409);
    }
  },
);
