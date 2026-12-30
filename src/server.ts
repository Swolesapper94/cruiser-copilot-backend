import "dotenv/config";
import "express-async-errors";
import { BlobPreconditionFailedError, BlobError } from "@vercel/blob";
import { pathToFileURL } from "node:url";

import cors from "cors";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";

import { pumpListing, readPumpNumbers } from "@/lib/knowledge/pump-catalogue";
import { injectionPump } from "@/lib/knowledge/pump";
import published from "@/lib/catalog/published";
import { catalogRouter } from "@/routes/catalog";
import { env } from "@/lib/config/env";
import { catalog } from "@/routes/shop";
import { ingestionRouter } from "@/routes/ingestion";
import { proceduresRouter } from "@/routes/procedures";
import { garageRouter, accountCases } from "@/routes/garage";
import { sessionsRouter } from "@/routes/sessions";

const explicitOrigins = env.CORS_ORIGIN?.split(",")
  .map((entry) => entry.trim())
  .filter(Boolean);
const LOCALHOST_ORIGIN = /^https?:\/\/(localhost|127\.0\.0\.1):\d+$/;

export function createApp(): express.Express {
  const app = express();
  app.disable("x-powered-by");
  if (process.env.VERCEL === "1") app.set("trust proxy", 1);
  app.use(helmet());
  app.use((_req, res, next) => {
    res.setHeader("Cache-Control", "private, no-store");
    next();
  });
  app.use(
    rateLimit({
      windowMs: 60_000,
      limit: env.NODE_ENV === "test" ? 10_000 : 240,
      standardHeaders: "draft-7",
      legacyHeaders: false,
    }),
  );
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) return callback(null, true);
        if (explicitOrigins)
          return callback(null, explicitOrigins.includes(origin));
        if (env.NODE_ENV !== "production") {
          return callback(null, LOCALHOST_ORIGIN.test(origin));
        }
        return callback(null, false);
      },
    }),
  );
  app.use(express.json({ limit: "2mb" }));

  app.get("/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.use("/api/catalog/v1", catalogRouter);
  app.get("/api/assemblies/1hd-t/fuel", (_req, res) => {
    res.json(published.fuel);
  });

  app.get("/api/assemblies/1hd-t", (_req, res) => {
    res.json(published.vehicle);
  });

  app.get("/api/assemblies/1hd-t/injection-pump", (_req, res) => {
    res.json(injectionPump);
  });

  const pumpNumbers = readPumpNumbers(env.PUMP_CATALOGUE_PATH);
  app.get("/api/assemblies/1hd-t/injection-pump/catalogue", (req, res) => {
    res.json({
      candidate: pumpListing(req.query.model, req.query.month, pumpNumbers),
    });
  });

  app.get("/api/shop/catalog", catalog);
  app.use("/api/garage", garageRouter);
  app.use("/api/sessions", accountCases, sessionsRouter);
  app.use("/api/procedures", accountCases, proceduresRouter);
  app.use("/api/ingestion", ingestionRouter);

  app.use((_req, res) => {
    res.status(404).json({ error: { code: "not_found" } });
  });

  // Deliberately generic: never echo request bodies, headers or stack traces.
  app.use(
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      _next: express.NextFunction,
    ) => {
      if (res.headersSent) { res.destroy(); return; }
      if (err instanceof BlobPreconditionFailedError) {
        res.status(409).json({ error: { code: "case_changed" } });
        return;
      }
      if (err instanceof BlobError) {
        res.status(503).json({ error: { code: "case_storage_unavailable" } });
        return;
      }
      console.error("[cruiser-copilot] unhandled error");
      res.status(500).json({ error: { code: "internal_error" } });
    },
  );

  return app;
}

const isDirectRun =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectRun) {
  createApp().listen(env.PORT, process.env.HOST || "0.0.0.0", () => {
    console.log(
      `Cruiser Copilot backend listening on http://localhost:${env.PORT}`,
    );
  });
}
