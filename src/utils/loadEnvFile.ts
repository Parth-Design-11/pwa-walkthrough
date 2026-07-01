import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const ENV_FILES = [".env", ".env.local"] as const;

function parseEnvLines(content: string): Array<[string, string]> {
  const pairs: Array<[string, string]> = [];

  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;

    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    pairs.push([key, value]);
  }

  return pairs;
}

function applyEnvFile(filename: string, override: boolean): void {
  const envPath = resolve(process.cwd(), filename);
  if (!existsSync(envPath)) return;

  for (const [key, value] of parseEnvLines(readFileSync(envPath, "utf8"))) {
    if (override || !(key in process.env)) {
      process.env[key] = value;
    }
  }
}

/**
 * Load `.env` then `.env.local` into `process.env` before Nuxt reads runtimeConfig.
 * Server/build only — do not import from client-side code (uses `node:fs`).
 */
export function loadEnvFile(): void {
  applyEnvFile(ENV_FILES[0], false);
  applyEnvFile(ENV_FILES[1], true);
}
