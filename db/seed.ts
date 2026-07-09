/**
 * Optional: create one demo site so you can see the app populated.
 *   npm run db:seed
 * Safe to run once — it skips if any site already exists.
 */
import { config } from "dotenv";
config({ path: ".env.local" });
config();

import { db } from "../src/lib/db";
import { createFloorWithFlats } from "../src/lib/queries";

async function main() {
  const existing = (await db().query(`select id from projects limit 1`)) as unknown[];
  if (existing.length > 0) {
    console.log("\n  A site already exists — skipping seed.\n");
    return;
  }

  const rows = (await db().query(
    `insert into projects (name) values ($1) returning id`,
    ["Aadya Residency"] as never,
  )) as { id: string }[];

  await createFloorWithFlats(rows[0].id, "Floor 1");
  console.log(
    "\n  ✓ Seeded 'Aadya Residency' with Floor 1 (2 flats, all rooms + checklists).\n",
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
