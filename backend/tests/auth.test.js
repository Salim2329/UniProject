import { describe, it } from "node:test";
import assert from "node:assert/strict";
import User from "../src/models/User.js";
import { api, createUser } from "./setup.js";

describe("auth", () => {
  it("inscrit un utilisateur et ne renvoie jamais le mot de passe", async () => {
    const res = await api()
      .post("/api/auth/signup")
      .send({ nom: "Amira", email: " Amira@Example.COM ", password: "motdepasse" });

    assert.equal(res.status, 201);
    assert.ok(res.body.token);
    assert.equal(res.body.user.email, "amira@example.com");
    assert.equal(res.body.user.role, "user");
    assert.equal(res.body.user.password, undefined);
  });

  it("refuse un e-mail mal formé et un mot de passe trop court", async () => {
    const badEmail = await api()
      .post("/api/auth/signup")
      .send({ nom: "A", email: "pas-un-email", password: "motdepasse" });
    assert.equal(badEmail.status, 400);

    const shortPassword = await api()
      .post("/api/auth/signup")
      .send({ nom: "A", email: "a@example.com", password: "123" });
    assert.equal(shortPassword.status, 400);
  });

  it("ignore un rôle admin envoyé à l'inscription", async () => {
    const res = await api()
      .post("/api/auth/signup")
      .send({ nom: "A", email: "a@example.com", password: "motdepasse", role: "admin" });
    assert.equal(res.status, 201);
    assert.equal(res.body.user.role, "user");
  });

  it("refuse un e-mail déjà utilisé", async () => {
    const body = { nom: "A", email: "a@example.com", password: "motdepasse" };
    await api().post("/api/auth/signup").send(body);
    const res = await api().post("/api/auth/signup").send(body);
    assert.equal(res.status, 409);
  });

  it("connecte avec les bons identifiants seulement", async () => {
    await api()
      .post("/api/auth/signup")
      .send({ nom: "A", email: "a@example.com", password: "motdepasse" });

    const wrong = await api()
      .post("/api/auth/login")
      .send({ email: "a@example.com", password: "mauvais-mdp" });
    assert.equal(wrong.status, 401);

    const ok = await api()
      .post("/api/auth/login")
      .send({ email: "A@example.com", password: "motdepasse" });
    assert.equal(ok.status, 200);
    assert.ok(ok.body.token);
  });

  it("exige un token valide sur /me", async () => {
    assert.equal((await api().get("/api/auth/me")).status, 401);
    assert.equal(
      (await api().get("/api/auth/me").set("Authorization", "Bearer faux")).status,
      401
    );

    const user = await createUser();
    const res = await api().get("/api/auth/me").set("Authorization", user.auth);
    assert.equal(res.status, 200);
    assert.equal(res.body.user.id, user.id);
  });

  it("coupe l'accès d'un compte supprimé", async () => {
    const user = await createUser();
    await User.deleteOne({ _id: user.id });
    const res = await api().get("/api/projects").set("Authorization", user.auth);
    assert.equal(res.status, 401);
  });

  it("applique immédiatement une rétrogradation d'admin", async () => {
    const admin = await createUser({ role: "admin" });
    assert.equal(
      (await api().get("/api/admin/stats").set("Authorization", admin.auth)).status,
      200
    );

    await User.updateOne({ _id: admin.id }, { role: "user" });
    assert.equal(
      (await api().get("/api/admin/stats").set("Authorization", admin.auth)).status,
      403
    );
  });

  it("modifie le profil et le mot de passe", async () => {
    const user = await createUser();

    const profile = await api()
      .patch("/api/auth/me")
      .set("Authorization", user.auth)
      .send({ nom: "Nouveau nom" });
    assert.equal(profile.status, 200);
    assert.equal(profile.body.user.nom, "Nouveau nom");

    const wrong = await api()
      .put("/api/auth/me/password")
      .set("Authorization", user.auth)
      .send({ currentPassword: "faux", newPassword: "nouveaumdp" });
    assert.equal(wrong.status, 400);

    const ok = await api()
      .put("/api/auth/me/password")
      .set("Authorization", user.auth)
      .send({ currentPassword: "motdepasse", newPassword: "nouveaumdp" });
    assert.equal(ok.status, 200);

    const login = await api()
      .post("/api/auth/login")
      .send({ email: user.email, password: "nouveaumdp" });
    assert.equal(login.status, 200);
  });
});
