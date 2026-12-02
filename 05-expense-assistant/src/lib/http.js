import { randomUUID } from "node:crypto";
import express from "express";
import * as z from "zod";

/** Thrown when the model/agent/search call fails or returns nothing usable. Mapped to HTTP 502. */
export class UpstreamError extends Error {
  constructor(publicMessage, options) {
    super(publicMessage, options);
    this.name = "UpstreamError";
    this.publicMessage = publicMessage;
  }
}

/** A trimmed, non-empty, length-capped string with messages that name the field. */
export function text(field, max) {
  return z
    .string({ error: (issue) => (issue.input === undefined ? `${field} is required.` : `${field} must be a string.`) })
    .trim()
    .min(1, `${field} must not be empty.`)
    .max(max, `${field} must be at most ${max} characters.`);
}

/**
 * Validates req.body against a Zod schema. Returns the parsed data, or sends a 400 and returns null,
 * so invalid requests never reach a paid model call.
 */
export function parseBody(schema, req, res) {
  const body = req.body;
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    res.status(400).json({ error: "Request body must be a JSON object sent with Content-Type: application/json." });
    return null;
  }
  const result = schema.safeParse(body);
  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      field: issue.path.length ? issue.path.join(".") : "(body)",
      message: issue.message,
    }));
    res.status(400).json({ error: "Invalid request.", details });
    return null;
  }
  return result.data;
}

/**
 * Wraps untrusted text in a labelled block. Any copy of the closing tag inside the text is defused,
 * so user input cannot "close" the block early and pose as instructions.
 */
export function fence(tag, value) {
  const lookalike = new RegExp(`<\\s*/?\\s*${tag}\\s*>`, "gi");
  return `<${tag}>\n${String(value).replace(lookalike, `[${tag}]`)}\n</${tag}>`;
}

export function createBaseApp() {
  const app = express();
  app.disable("x-powered-by");
  app.use((req, res, next) => {
    req.id = randomUUID().slice(0, 8);
    res.setHeader("X-Request-Id", req.id);
    next();
  });
  app.use(express.json({ limit: "32kb" }));
  app.get("/health", (_req, res) => res.json({ status: "ok" }));
  return app;
}

/** Adds the 404 handler and the single place where errors become HTTP responses. */
export function finishApp(app, log = console) {
  app.use((req, res) => {
    res.status(404).json({ error: `No route for ${req.method} ${req.path}.` });
  });

  // Express recognises error handlers by their four parameters, so `next` must stay.
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") {
      return res.status(400).json({ error: "Request body is not valid JSON." });
    }
    if (err.type === "entity.too.large") {
      return res.status(413).json({ error: "Request body is too large." });
    }
    if (err instanceof UpstreamError) {
      log.error(`[${req.id}] upstream failure: ${err.publicMessage}${err.cause ? ` (${describe(err.cause)})` : ""}`);
      return res.status(502).json({ error: err.publicMessage, requestId: req.id });
    }
    log.error(`[${req.id}] unexpected error`, err);
    return res.status(500).json({ error: "Internal server error.", requestId: req.id });
  });
  return app;
}

function describe(err) {
  // Long enough to keep the provider's quota name and retry hint, which come after a generic sentence.
  return `${err.name ?? "Error"}: ${String(err.message ?? err).slice(0, 800)}`;
}
