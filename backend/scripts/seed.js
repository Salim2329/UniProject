import "dotenv/config";
import mongoose from "mongoose";
import { assertEnv, env } from "../src/config/env.js";
import { connectDatabase } from "../src/config/db.js";
import User from "../src/models/User.js";
import Project from "../src/models/Project.js";
import Task from "../src/models/Task.js";
import Membership from "../src/models/Membership.js";
import { hashPassword } from "../src/services/auth.service.js";

const DEMO_PASSWORD = "Demo12345";
const reset = process.argv.includes("--reset");

const day = (offset) => {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + offset);
  return date;
};

const people = [
  { key: "admin", nom: "Administrateur", email: "admin@uniproject.local", role: "admin" },
  { key: "prof", nom: "Nadia Trabelsi", email: "nadia.trabelsi@uniproject.local" },
  { key: "salim", nom: "Salim Haddad", email: "salim.haddad@uniproject.local" },
  { key: "malek", nom: "Malek Ben Amor", email: "malek.benamor@uniproject.local" },
  { key: "ines", nom: "Inès Gharbi", email: "ines.gharbi@uniproject.local" },
  { key: "youssef", nom: "Youssef Mansour", email: "youssef.mansour@uniproject.local" },
];

const run = async () => {
  assertEnv();
  await connectDatabase(env.mongoUri);

  if (await User.estimatedDocumentCount()) {
    if (!reset) {
      throw new Error(
        "La base contient déjà des données. Relancez avec « npm run seed -- --reset » pour tout effacer."
      );
    }
    await Promise.all([
      User.deleteMany({}),
      Project.deleteMany({}),
      Task.deleteMany({}),
      Membership.deleteMany({}),
    ]);
  }

  const password = await hashPassword(DEMO_PASSWORD);
  const users = {};
  for (const person of people) {
    const { key, ...data } = person;
    users[key] = await User.create({ ...data, password });
  }

  const gestion = await Project.create({
    titre: "Application de gestion de bibliothèque",
    description:
      "Application web permettant aux étudiants de réserver des ouvrages et au personnel de suivre les emprunts et les retards.",
    categorie: "Développement web",
    dateDebut: day(-30),
    deadline: day(45),
    statut: "en_cours",
    visibility: "public",
    owner: users.salim._id,
    supervisorId: users.prof._id,
  });

  const iot = await Project.create({
    titre: "Station météo connectée",
    description:
      "Capteurs de température et d'humidité reliés à un ESP32, avec un tableau de bord pour consulter l'historique des mesures.",
    categorie: "Systèmes embarqués",
    dateDebut: day(-10),
    deadline: day(60),
    statut: "planifie",
    visibility: "private",
    owner: users.malek._id,
  });

  const memoire = await Project.create({
    titre: "Étude sur l'abandon en première année",
    description:
      "Analyse des données d'inscription de trois promotions pour identifier les facteurs d'abandon et proposer des actions.",
    categorie: "Science des données",
    dateDebut: day(-60),
    deadline: day(5),
    statut: "en_cours",
    visibility: "public",
    owner: users.ines._id,
  });

  const accept = (projectId, member, sender, recipient, type) =>
    Membership.create({ projectId, member, sender, recipient, type, statut: "accepted" });

  await Promise.all([
    accept(gestion._id, users.malek._id, users.salim._id, users.malek._id, "invitation"),
    accept(gestion._id, users.ines._id, users.ines._id, users.salim._id, "demande"),
    accept(iot._id, users.youssef._id, users.malek._id, users.youssef._id, "invitation"),
    Membership.create({
      projectId: iot._id,
      type: "invitation",
      sender: users.malek._id,
      recipient: users.salim._id,
      member: users.salim._id,
    }),
    Membership.create({
      projectId: memoire._id,
      type: "demande",
      sender: users.youssef._id,
      recipient: users.ines._id,
      member: users.youssef._id,
    }),
  ]);

  const task = (project, owner, data) => Task.create({ projectId: project._id, owner, ...data });

  await Promise.all([
    task(gestion, users.salim._id, {
      titre: "Modéliser la base de données",
      description: "Schéma des ouvrages, des exemplaires et des emprunts.",
      priorite: "elevee",
      statut: "terminee",
      deadline: day(-15),
      assignedTo: users.salim._id,
    }),
    task(gestion, users.salim._id, {
      titre: "Page de recherche d'ouvrages",
      priorite: "elevee",
      statut: "en_cours",
      deadline: day(4),
      assignedTo: users.malek._id,
    }),
    task(gestion, users.ines._id, {
      titre: "Rédiger le cahier de tests",
      priorite: "moyenne",
      statut: "a_faire",
      deadline: day(-2),
      assignedTo: users.ines._id,
    }),
    task(gestion, users.salim._id, {
      titre: "Notifications de retard par e-mail",
      priorite: "faible",
      statut: "a_faire",
      deadline: day(30),
    }),
    task(iot, users.malek._id, {
      titre: "Câbler les capteurs DHT22",
      priorite: "moyenne",
      statut: "en_cours",
      deadline: day(6),
      assignedTo: users.youssef._id,
    }),
    task(iot, users.malek._id, {
      titre: "API de collecte des mesures",
      priorite: "elevee",
      statut: "a_faire",
      deadline: day(20),
      assignedTo: users.malek._id,
    }),
    task(memoire, users.ines._id, {
      titre: "Nettoyer le jeu de données",
      priorite: "elevee",
      statut: "terminee",
      deadline: day(-20),
      assignedTo: users.ines._id,
    }),
    task(memoire, users.ines._id, {
      titre: "Rédiger la conclusion",
      priorite: "moyenne",
      statut: "a_faire",
      deadline: day(3),
      assignedTo: users.ines._id,
    }),
  ]);

  console.log("Données de démonstration créées.");
  console.log(`Mot de passe commun : ${DEMO_PASSWORD}`);
  for (const person of people) console.log(`  ${person.email}${person.role ? " (admin)" : ""}`);
};

try {
  await run();
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
