# Shop requests

This is a single-shop pilot. The signed-in Garage owner opts in by creating a one-use invitation for one customer. Each installation uses its existing private Garage store, behind the existing same-origin and owner checks. Only the catalog is public. No mail provider, public sign-up, customer list or extra credential is needed.

- GET /api/shop/catalog returns five dated US source records and vehicle graph targets. Refresh listings and review the supplier terms before adding more. Synchronize src/lib/knowledge/shopQuote.ts with the matching viewer contract. Prices stop prefilling after 30 days. Use a new version for incompatible changes.
- Under /api/garage use POST quotes/check, quotes/submit and quotes/track. Send X-Cruiser-Garage set to 1 from the same origin. Do not log request bodies. The invitation is single use, the receipt is a separate secret. Retries use the identical request and receipt. Keep both codes out of URLs. A delivered request means the private inbox accepted the record.
- Only the authenticated operator can list GET shop, POST shop/invite, shop/review or shop/remove. Check fitment, availability, labor and fees before marking a response reviewed. An inspection is a request for assessment. No work or purchase is authorized.
- Under shop/v1 the private store holds at most 40 invitations and requests in one conditional-write document. Unused codes expire after seven days. Tracking expires after 30 days from submission. Expired records are dropped on the next write. An operator can withdraw a code or remove a request earlier. No photos, VIN, account or case fields belong in this document.
- Exercise endpoints with the isolated store in src/routes/shop.test.ts. If private Garage storage is unavailable, use the customer's printable request or email draft. Do not use a real shop as a test recipient.

