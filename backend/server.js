import "dotenv/config";
import { assertEnv, env } from "./src/config/env.js";
import { connectDatabase } from "./src/config/db.js";
import { createApp } from "./src/app.js";

try {
  assertEnv();
  await connectDatabase(env.mongoUri);
  console.log("MongoDB connecté.");

  createApp().listen(env.port, () => {
    console.log(`API démarrée sur http://localhost:${env.port}/api`);
  });
} catch (err) {
  console.error("Démarrage impossible :", err.message);
  process.exit(1);
}
