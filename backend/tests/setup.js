import { after, before, beforeEach } from "node:test";
import mongoose from "mongoose";
import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server";

process.env.JWT_SECRET ??= "test-secret-with-enough-characters-1234567890";
process.env.AUTH_RATE_LIMIT_MAX ??= "1000";

const { createApp } = await import("../src/app.js");
const { default: User } = await import("../src/models/User.js");

let mongo;
export const app = createApp();
export const api = () => request(app);

before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await mongoose.connection.syncIndexes();
});

beforeEach(async () => {
  const collections = await mongoose.connection.db.collections();
  await Promise.all(collections.map((c) => c.deleteMany({})));
});

after(async () => {
  await mongoose.disconnect();
  await mongo?.stop();
});

let counter = 0;

export const createUser = async ({ nom, role } = {}) => {
  counter += 1;
  const email = `user${counter}@test.local`;
  const res = await api()
    .post("/api/auth/signup")
    .send({ nom: nom ?? `Utilisateur ${counter}`, email, password: "motdepasse" });
  if (res.status !== 201) throw new Error(`signup failed: ${res.status}`);
  if (role === "admin") await User.updateOne({ email }, { role: "admin" });
  return { ...res.body.user, token: res.body.token, auth: `Bearer ${res.body.token}` };
};

export const createProject = async (user, overrides = {}) => {
  const res = await api()
    .post("/api/projects")
    .set("Authorization", user.auth)
    .send({
      titre: "Projet test",
      description: "Description du projet",
      categorie: "Web",
      dateDebut: "2026-01-10",
      deadline: "2026-06-30",
      ...overrides,
    });
  if (res.status !== 201) throw new Error(`project failed: ${res.status} ${res.body.message}`);
  return res.body.project;
};

export const addMember = async (owner, member, projectId) => {
  const invite = await api()
    .post("/api/memberships")
    .set("Authorization", owner.auth)
    .send({ projectId, type: "invitation", recipientId: member.id });
  await api()
    .patch(`/api/memberships/${invite.body.membership.id}`)
    .set("Authorization", member.auth)
    .send({ statut: "accepted" });
};
