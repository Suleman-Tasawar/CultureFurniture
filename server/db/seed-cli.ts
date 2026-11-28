import "dotenv/config";
import { createDatabase } from "./client";
import { createAuth } from "../auth";
import { seedDatabase } from "./seed";

async function main() {
  const { db, adapterName, close } = await createDatabase();
  const auth = createAuth(db);
  await seedDatabase(db, auth);
  console.log(`Seed complete using ${adapterName}.`);
  await close();
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
