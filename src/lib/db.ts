import { neon } from "@neondatabase/serverless";

let cached: ReturnType<typeof neon> | null = null;

/**
 * Lazily create the Neon client. Reading DATABASE_URL at call time (not import
 * time) lets `next build` succeed even without the env var — pages use
 * `connection()` so the DB is only touched at request time.
 */
export function db() {
  if (!cached) {
    const url = process.env.DATABASE_URL;
    if (!url) {
      throw new Error(
        "DATABASE_URL is not set. Add your Neon connection string to .env.local.",
      );
    }
    cached = neon(url);
  }
  return cached;
}
