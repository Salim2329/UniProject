import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { addMember, api, createProject, createUser } from "./setup.js";

const setup = async () => {
  const owner = await createUser();
  const member = await createUser();
  const outsider = await createUser();
  const project = await createProject(owner, { visibility: "public" });
  await addMember(owner, member, project.id);
  return { owner, member, outsider, project };
};

const createTask = (user, body) =>
  api().post("/api/tasks").set("Authorization", user.auth).send(body);

describe("tâches", () => {
  it("création réservée au propriétaire et aux membres", async () => {
    const { owner, member, outsider, project } = await setup();

    const byOwner = await createTask(owner, {
      projectId: project.id,
      titre: "Maquettes",
      priorite: "elevee",
      deadline: "2026-03-01",
      assignedTo: member.id,
    });
    assert.equal(byOwner.status, 201);
    assert.equal(byOwner.body.task.assignedTo.nom, member.nom);
    assert.equal(byOwner.body.task.projectId.titre, project.titre);

    assert.equal((await createTask(member, { projectId: project.id, titre: "T" })).status, 201);
    assert.equal((await createTask(outsider, { projectId: project.id, titre: "T" })).status, 403);
    assert.equal((await createTask(owner, { projectId: project.id, titre: " " })).status, 400);
    assert.equal(
      (await createTask(owner, { projectId: project.id, titre: "T", priorite: "urgente" })).status,
      400
    );
  });

  it("refuse d'assigner quelqu'un d'extérieur au projet", async () => {
    const { owner, outsider, project } = await setup();
    const res = await createTask(owner, {
      projectId: project.id,
      titre: "T",
      assignedTo: outsider.id,
    });
    assert.equal(res.status, 400);
  });

  it("liste les tâches de l'équipe avec filtres", async () => {
    const { owner, member, outsider, project } = await setup();
    await createTask(owner, { projectId: project.id, titre: "A", assignedTo: member.id });
    await createTask(owner, { projectId: project.id, titre: "B", statut: "terminee" });

    const all = await api()
      .get(`/api/tasks?projectId=${project.id}`)
      .set("Authorization", member.auth);
    assert.equal(all.body.tasks.length, 2);

    const mine = await api()
      .get("/api/tasks?assignedTo=me")
      .set("Authorization", member.auth);
    assert.deepEqual(
      mine.body.tasks.map((t) => t.titre),
      ["A"]
    );

    const done = await api()
      .get(`/api/tasks?projectId=${project.id}&statut=terminee`)
      .set("Authorization", owner.auth);
    assert.deepEqual(
      done.body.tasks.map((t) => t.titre),
      ["B"]
    );

    const forbidden = await api()
      .get(`/api/tasks?projectId=${project.id}`)
      .set("Authorization", outsider.auth);
    assert.equal(forbidden.status, 403);

    const outsiderAll = await api().get("/api/tasks").set("Authorization", outsider.auth);
    assert.equal(outsiderAll.body.tasks.length, 0);
  });

  it("l'assigné peut seulement changer le statut", async () => {
    const { owner, member, project } = await setup();
    const { body } = await createTask(owner, {
      projectId: project.id,
      titre: "T",
      assignedTo: member.id,
    });
    const url = `/api/tasks/${body.task.id}`;

    const status = await api()
      .patch(url)
      .set("Authorization", member.auth)
      .send({ statut: "en_cours" });
    assert.equal(status.status, 200);
    assert.equal(status.body.task.statut, "en_cours");

    const title = await api()
      .patch(url)
      .set("Authorization", member.auth)
      .send({ titre: "Autre" });
    assert.equal(title.status, 403);

    const del = await api().delete(url).set("Authorization", member.auth);
    assert.equal(del.status, 403);
  });

  it("le créateur, le propriétaire et l'admin gèrent la tâche", async () => {
    const { owner, member, project } = await setup();
    const admin = await createUser({ role: "admin" });
    const { body } = await createTask(member, { projectId: project.id, titre: "T" });
    const url = `/api/tasks/${body.task.id}`;

    const byCreator = await api()
      .patch(url)
      .set("Authorization", member.auth)
      .send({ titre: "Renommée", assignedTo: owner.id, deadline: null });
    assert.equal(byCreator.status, 200);
    assert.equal(byCreator.body.task.assignedTo.id, owner.id);

    const byOwner = await api()
      .patch(url)
      .set("Authorization", owner.auth)
      .send({ priorite: "faible" });
    assert.equal(byOwner.status, 200);

    const empty = await api().patch(url).set("Authorization", owner.auth).send({});
    assert.equal(empty.status, 400);

    const byAdmin = await api().delete(url).set("Authorization", admin.auth);
    assert.equal(byAdmin.status, 200);
  });

  it("un ancien membre perd ses droits sur ses tâches", async () => {
    const { owner, member, project } = await setup();
    const { body } = await createTask(member, { projectId: project.id, titre: "T" });
    await api()
      .delete(`/api/projects/${project.id}/members/${member.id}`)
      .set("Authorization", member.auth);

    const res = await api()
      .patch(`/api/tasks/${body.task.id}`)
      .set("Authorization", member.auth)
      .send({ titre: "X" });
    assert.equal(res.status, 404);

    const byOwner = await api()
      .delete(`/api/tasks/${body.task.id}`)
      .set("Authorization", owner.auth);
    assert.equal(byOwner.status, 200);
  });
});

describe("tableau de bord", () => {
  it("compte les tâches assignées et la progression", async () => {
    const { owner, member, project } = await setup();
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    const inThreeDays = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);
    await createTask(owner, { projectId: project.id, titre: "Retard", assignedTo: member.id, deadline: yesterday });
    await createTask(owner, { projectId: project.id, titre: "Bientôt", assignedTo: member.id, deadline: inThreeDays });
    await createTask(owner, { projectId: project.id, titre: "Fini", assignedTo: member.id, statut: "terminee" });

    const res = await api().get("/api/dashboard").set("Authorization", member.auth);
    assert.equal(res.status, 200);
    const { dashboard } = res.body;
    assert.equal(dashboard.projectsJoined, 1);
    assert.equal(dashboard.tasks.aFaire, 2);
    assert.equal(dashboard.tasks.terminees, 1);
    assert.equal(dashboard.tasks.overdue, 1);
    assert.equal(dashboard.tasks.dueSoon, 1);
    assert.equal(dashboard.overdueTasks[0].titre, "Retard");
    assert.equal(dashboard.projectsProgress[0].progress, 33);
  });
});
