import "dotenv/config";
import mongoose from "mongoose";
import { assertEnv, env } from "../src/config/env.js";
import { connectDatabase } from "../src/config/db.js";
import User from "../src/models/User.js";

const email = process.argv[2]?.trim().toLowerCase();

try {
  if (!email) throw new Error("Usage : npm run make-admin -- prenom.nom@exemple.com");
  assertEnv();
  await connectDatabase(env.mongoUri);

  const user = await User.findOneAndUpdate(
    { email },
    { $set: { role: "admin" } },
    { returnDocument: "after" }
  );
  if (!user) throw new Error(`Aucun compte avec l'e-mail ${email}.`);
  console.log(`${user.nom} est maintenant administrateur.`);
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
