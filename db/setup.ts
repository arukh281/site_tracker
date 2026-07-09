/**
 * Creates all tables in your Neon database.
 * Run once after adding DATABASE_URL to .env.local:
 *   npm run db:setup
 */
import { config } from "dotenv";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { neon } from "@neondatabase/serverless";

config({ path: ".env.local" });
config(); // fall back to .env if present

const here = dirname(fileURLToPath(import.meta.url));

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error(
      "\n  DATABASE_URL is not set.\n  Add your Neon connection string to .env.local (see .env.local.example).\n",
    );
    process.exit(1);
  }

  const sql = neon(url);
  const schema = readFileSync(join(here, "schema.sql"), "utf8");
  const statements = schema
    .split(";")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  for (const stmt of statements) {
    await sql.query(stmt);
  }

  console.log(`\n  ✓ Database ready (${statements.length} statements applied).\n`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
