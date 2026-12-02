import { config as loadEnv } from "dotenv";

loadEnv({ quiet: true });

/** Reads required settings and stops with a readable message if any are missing. Never prints values. */
export function readConfig(required) {
  const missing = required.filter((name) => !process.env[name]?.trim());
  if (missing.length) {
    console.error(`Missing environment variable(s): ${missing.join(", ")}. Copy .env.example to .env and fill them in.`);
    process.exit(1);
  }
  return {
    ...Object.fromEntries(required.map((name) => [name, process.env[name].trim()])),
    PORT: Number(process.env.PORT) || 3000,
  };
}
