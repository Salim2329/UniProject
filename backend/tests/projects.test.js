import { describe, it } from "node:test";
import assert from "node:assert/strict";
import Task from "../src/models/Task.js";
import Membership from "../src/models/Membership.js";
import { addMember, api, createProject, createUser } from "./setup.js";

describe("projets", () => {
  it("crée un projet dont le propriétaire vient du token", async () => {
    const owner = await createUser();
    const other = await createUser();
    const project = await createProject(owner, { owner: other.id });
    assert.equal(project.owner.id, owner.id);
    assert.equal(project.visibility, "private");
  });

  it("valide les champs et l'ordre des dates", async () => {
    const owner = await createUser();
    const missing = await api()
      .post("/api/projects")
      .set("Authorization", owner.auth)
      .send({ titre: "X" });
    assert.equal(missing.status, 400);

    const reversed = await api().post("/api/projects").set("Authorization", owner.auth).send({
      titre: "X",
      description: "Y",
      categorie: "Z",
      dateDebut: "2026-05-01",
      deadline: "2026-04-01",
    });
    assert.equal(reversed.status, 400);
  });

  it("cache un projet privé aux personnes extérieures", async () => {
    const owner = await createUser();
    const outsider = await createUser();
    const project = await createProject(owner);

    const detail = await api()
      .get(`/api/projects/${project.id}`)
      .set("Authorization", outsider.auth);
    assert.equal(detail.status, 404);

    const list = await api().get("/api/projects").set("Authorization", outsider.auth);
    assert.equal(list.body.projects.length, 0);
  });

  it("filtre la liste : publics, les miens, rejoints, recherche", async () => {
    const owner = await createUser();
    const member = await createUser();
    const pub = await createProject(owner, { titre: "Robotique", visibility: "public" });
    const priv = await createProject(owner, { titre: "Compilateur" });
    await createProject(member, { titre: "Perso" });
    await addMember(owner, member, priv.id);

    const get = (query) =>
      api().get(`/api/projects?${query}`).set("Authorization", member.auth);

    assert.deepEqual(
      (await get("filter=public")).body.projects.map((p) => p.id),
      [pub.id]
    );
    assert.deepEqual(
      (await get("filter=joined")).body.projects.map((p) => p.id),
      [priv.id]
    );
    assert.equal((await get("filter=mine")).body.projects.length, 1);
    assert.equal((await get("filter=all")).body.projects.length, 3);
    assert.equal((await get("q=robot")).body.projects[0].id, pub.id);
    assert.equal((await get("filter=autre")).status, 400);
  });

  it("donne les membres et le rôle du visiteur dans le détail", async () => {
    const owner = await createUser();
    const member = await createUser();
    const project = await createProject(owner);
    await addMember(owner, member, project.id);

    const res = await api()
      .get(`/api/projects/${project.id}`)
      .set("Authorization", member.auth);
    assert.equal(res.status, 200);
    assert.equal(res.body.members.length, 1);
    assert.equal(res.body.members[0].user.id, member.id);
    assert.equal(res.body.viewer.isMember, true);
    assert.equal(res.body.viewer.canManage, false);
    assert.equal(res.body.project.owner.email, undefined);
  });

  it("réserve la modification et la suppression au propriétaire et à l'admin", async () => {
    const owner = await createUser();
    const member = await createUser();
    const admin = await createUser({ role: "admin" });
    const project = await createProject(owner);
    await addMember(owner, member, project.id);

    const byMember = await api()
      .patch(`/api/projects/${project.id}`)
      .set("Authorization", member.auth)
      .send({ titre: "Piraté" });
    assert.equal(byMember.status, 403);

    const byOwner = await api()
      .patch(`/api/projects/${project.id}`)
      .set("Authorization", owner.auth)
      .send({ titre: "Nouveau titre", statut: "en_cours" });
    assert.equal(byOwner.status, 200);
    assert.equal(byOwner.body.project.titre, "Nouveau titre");

    const badDates = await api()
      .patch(`/api/projects/${project.id}`)
      .set("Authorization", owner.auth)
      .send({ deadline: "2025-01-01" });
    assert.equal(badDates.status, 400);

    const byAdmin = await api()
      .delete(`/api/projects/${project.id}`)
      .set("Authorization", admin.auth);
    assert.equal(byAdmin.status, 200);
    assert.equal(await Membership.countDocuments({ projectId: project.id }), 0);
  });

  it("supprime les tâches et adhésions avec le projet", async () => {
    const owner = await createUser();
    const member = await createUser();
    const project = await createProject(owner);
    await addMember(owner, member, project.id);
    await api()
      .post("/api/tasks")
      .set("Authorization", owner.auth)
      .send({ projectId: project.id, titre: "T" });

    await api().delete(`/api/projects/${project.id}`).set("Authorization", owner.auth);
    assert.equal(await Task.countDocuments({ projectId: project.id }), 0);
    assert.equal(await Membership.countDocuments({ projectId: project.id }), 0);
  });

  it("permet au propriétaire de retirer un membre et au membre de partir", async () => {
    const owner = await createUser();
    const a = await createUser();
    const b = await createUser();
    const project = await createProject(owner);
    await addMember(owner, a, project.id);
    await addMember(owner, b, project.id);

    const task = await api()
      .post("/api/tasks")
      .set("Authorization", owner.auth)
      .send({ projectId: project.id, titre: "T", assignedTo: a.id });

    const byOther = await api()
      .delete(`/api/projects/${project.id}/members/${a.id}`)
      .set("Authorization", b.auth);
    assert.equal(byOther.status, 403);

    const removed = await api()
      .delete(`/api/projects/${project.id}/members/${a.id}`)
      .set("Authorization", owner.auth);
    assert.equal(removed.status, 200);
    const after = await Task.findById(task.body.task.id);
    assert.equal(after.assignedTo, null);

    const left = await api()
      .delete(`/api/projects/${project.id}/members/${b.id}`)
      .set("Authorization", b.auth);
    assert.equal(left.status, 200);

    const ownerLeaves = await api()
      .delete(`/api/projects/${project.id}/members/${owner.id}`)
      .set("Authorization", owner.auth);
    assert.equal(ownerLeaves.status, 400);
  });

  it("gère l'encadrant : admin seulement, lecture seule ensuite", async () => {
    const owner = await createUser();
    const prof = await createUser();
    const admin = await createUser({ role: "admin" });
    const project = await createProject(owner);

    const byOwner = await api()
      .put(`/api/projects/${project.id}/supervisor`)
      .set("Authorization", owner.auth)
      .send({ supervisorId: prof.id });
    assert.equal(byOwner.status, 403);

    const byAdmin = await api()
      .put(`/api/projects/${project.id}/supervisor`)
      .set("Authorization", admin.auth)
      .send({ supervisorId: prof.id });
    assert.equal(byAdmin.status, 200);
    assert.equal(byAdmin.body.project.supervisorId.id, prof.id);

    const supervised = await api()
      .get("/api/projects/supervised")
      .set("Authorization", prof.auth);
    assert.equal(supervised.body.projects.length, 1);

    const tasks = await api()
      .get(`/api/tasks?projectId=${project.id}`)
      .set("Authorization", prof.auth);
    assert.equal(tasks.status, 200);

    const createTask = await api()
      .post("/api/tasks")
      .set("Authorization", prof.auth)
      .send({ projectId: project.id, titre: "T" });
    assert.equal(createTask.status, 403);

    const cleared = await api()
      .put(`/api/projects/${project.id}/supervisor`)
      .set("Authorization", admin.auth)
      .send({ supervisorId: null });
    assert.equal(cleared.body.project.supervisorId, null);
  });

  it("répond 400 sur un identifiant mal formé", async () => {
    const user = await createUser();
    const res = await api().get("/api/projects/abc").set("Authorization", user.auth);
    assert.equal(res.status, 400);
  });
});
