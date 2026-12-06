import "dotenv/config";
import mongoose from "mongoose";
import User from "./src/models/User.js";

await mongoose.connect(process.env.MONGO_URI);
await User.init(); // construit l'index unique avant le test

try {
  const u = await User.create({
    nom: "  Test  ",
    email: "  Test@Example.COM ",
    password: "hash-factice",
  });
  console.log("1. créé :", u.nom, "|", u.email, "|", u.role);

  const sans = await User.findById(u._id);
  console.log("2. password sans select :", sans.password);

  const avec = await User.findById(u._id).select("+password");
  console.log("3. password avec +password :", avec.password);

  try {
    await User.create({ nom: "Autre", email: "test@example.com", password: "x" });
  } catch (err) {
    console.log("4. doublon, code :", err.code);
  }

  try {
    await User.create({ nom: "Roux", email: "autre@example.com", password: "x", role: "prof" });
  } catch (err) {
    console.log("5. rôle invalide :", err.name);
  }
} finally {
  await User.deleteMany({ email: { $in: ["test@example.com", "autre@example.com"] } });
  await mongoose.disconnect();
}