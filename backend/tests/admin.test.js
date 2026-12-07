import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { api, createProject, createUser } from "./setup.js";

describe("administration", () => {
  it("refuse l'accès aux non-admins", async () => {
    const user = await createUser();
    for (const path of ["/api/admin/stats", "/api/admin/users", "/api/admin/projects"]) {
      assert.equal((await api().get(path).set("Authorization", user.auth)).status, 403);
    }
  });

  it("donne les statistiques et la liste des utilisateurs", async () => {
    const admin = await createUser({ role: "admin" });
    const owner = await createUser({ nom: "Rania" });
    await createProject(owner, { visibility: "public" });
    await createProject(owner);

    const stats = await api().get("/api/admin/stats").set("Authorization", admin.auth);
    assert.equal(stats.status, 200);
    assert.equal(stats.body.stats.totalUsers, 2);
    assert.equal(stats.body.stats.publicProjects, 1);
    assert.equal(stats.body.stats.privateProjects, 1);

    const users = await api().get("/api/admin/users?q=rania").set("Authorization", admin.auth);
    assert.equal(users.body.users.length, 1);
    assert.equal(users.body.users[0].projects, 2);
    assert.equal(users.body.users[0].password, undefined);

    const projects = await api().get("/api/admin/projects").set("Authorization", admin.auth);
    assert.equal(projects.body.projects.length, 2);
  });

  it("change le rôle d'un autre utilisateur, pas le sien", async () => {
    const admin = await createUser({ role: "admin" });
    const user = await createUser();

    const promote = await api()
      .patch(`/api/admin/users/${user.id}/role`)
      .set("Authorization", admin.auth)
      .send({ role: "admin" });
    assert.equal(promote.status, 200);
    assert.equal(promote.body.user.role, "admin");

    const self = await api()
      .patch(`/api/admin/users/${admin.id}/role`)
      .set("Authorization", admin.auth)
      .send({ role: "user" });
    assert.equal(self.status, 400);

    const invalid = await api()
      .patch(`/api/admin/users/${user.id}/role`)
      .set("Authorization", admin.auth)
      .send({ role: "prof" });
    assert.equal(invalid.status, 400);
  });
});
