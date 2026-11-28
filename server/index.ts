import "dotenv/config";
import { createDatabase } from "./db/client";
import { createAuth } from "./auth";
import { seedDatabase } from "./db/seed";
import { createApp } from "./app";

async function start() {
  const port = Number(process.env.PORT || 3001);
  const { db, adapterName, close } = await createDatabase();
  const auth = createAuth(db);

  await seedDatabase(db, auth);

  const app = createApp({ db, auth });
  const server = app.listen(port, () => {
    console.log(
      `[CultureFurniture API] listening on http://localhost:${port} (db adapter: ${adapterName})`
    );
  });

  const shutdown = async () => {
    server.close();
    await close();
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

start().catch((error) => {
  console.error("Failed to start CultureFurniture server:", error);
  process.exit(1);
});
