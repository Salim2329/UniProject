import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { api, createProject, createUser } from "./setup.js";

const invite = (owner, projectId, recipientId) =>
  api()
    .post("/api/memberships")
    .set("Authorization", owner.auth)
    .send({ projectId, type: "invitation", recipientId });

const requestToJoin = (user, projectId) =>
  api()
    .post("/api/memberships")
    .set("Authorization", user.auth)
    .send({ projectId, type: "demande" });

describe("invitations et demandes", () => {
  it("seul le propriétaire invite, une seule invitation en attente à la fois", async () => {
    const owner = await createUser();
    const guest = await createUser();
    const other = await createUser();
    const project = await createProject(owner);

    assert.equal((await invite(other, project.id, guest.id)).status, 404);

    const first = await invite(owner, project.id, guest.id);
    assert.equal(first.status, 201);
    assert.equal(first.body.membership.member.id, guest.id);
    assert.equal(first.body.membership.projectId.titre, "Projet test");

    assert.equal((await invite(owner, project.id, guest.id)).status, 409);
    assert.equal((await invite(owner, project.id, owner.id)).status, 400);
  });

  it("l'invité accepte et devient membre ; il ne peut plus être réinvité", async () => {
    const owner = await createUser();
    const guest = await createUser();
    const project = await createProject(owner);
    const { body } = await invite(owner, project.id, guest.id);

    const byOwner = await api()
      .patch(`/api/memberships/${body.membership.id}`)
      .set("Authorization", owner.auth)
      .send({ statut: "accepted" });
    assert.equal(byOwner.status, 403);

    const accepted = await api()
      .patch(`/api/memberships/${body.membership.id}`)
      .set("Authorization", guest.auth)
      .send({ statut: "accepted" });
    assert.equal(accepted.status, 200);

    const again = await api()
      .patch(`/api/memberships/${body.membership.id}`)
      .set("Authorization", guest.auth)
      .send({ statut: "rejected" });
    assert.equal(again.status, 409);

    assert.equal((await invite(owner, project.id, guest.id)).status, 409);

    const detail = await api()
      .get(`/api/projects/${project.id}`)
      .set("Authorization", guest.auth);
    assert.equal(detail.status, 200);
  });

  it("les demandes d'adhésion ne visent que les projets publics", async () => {
    const owner = await createUser();
    const student = await createUser();
    const privateProject = await createProject(owner);
    const publicProject = await createProject(owner, { visibility: "public" });

    assert.equal((await requestToJoin(student, privateProject.id)).status, 404);
    assert.equal((await requestToJoin(owner, publicProject.id)).status, 400);

    const res = await requestToJoin(student, publicProject.id);
    assert.equal(res.status, 201);
    assert.equal(res.body.membership.recipient.id, owner.id);

    const requests = await api()
      .get(`/api/projects/${publicProject.id}/requests`)
      .set("Authorization", owner.auth);
    assert.equal(requests.body.memberships.length, 1);

    const forbidden = await api()
      .get(`/api/projects/${publicProject.id}/requests`)
      .set("Authorization", student.auth);
    assert.equal(forbidden.status, 403);
  });

  it("sépare les boîtes reçues et envoyées", async () => {
    const owner = await createUser();
    const guest = await createUser();
    const project = await createProject(owner);
    await invite(owner, project.id, guest.id);

    const received = await api()
      .get("/api/memberships?box=received")
      .set("Authorization", guest.auth);
    assert.equal(received.body.memberships.length, 1);

    const sent = await api()
      .get("/api/memberships?box=sent")
      .set("Authorization", guest.auth);
    assert.equal(sent.body.memberships.length, 0);

    const ownerSent = await api()
      .get("/api/memberships?box=sent&statut=pending")
      .set("Authorization", owner.auth);
    assert.equal(ownerSent.body.memberships.length, 1);
  });

  it("l'expéditeur annule une demande en attente, pas le destinataire", async () => {
    const owner = await createUser();
    const guest = await createUser();
    const project = await createProject(owner);
    const { body } = await invite(owner, project.id, guest.id);

    const byGuest = await api()
      .delete(`/api/memberships/${body.membership.id}`)
      .set("Authorization", guest.auth);
    assert.equal(byGuest.status, 403);

    const byOwner = await api()
      .delete(`/api/memberships/${body.membership.id}`)
      .set("Authorization", owner.auth);
    assert.equal(byOwner.status, 200);

    assert.equal((await invite(owner, project.id, guest.id)).status, 201);
  });

  it("une invitation refusée permet d'en renvoyer une nouvelle", async () => {
    const owner = await createUser();
    const guest = await createUser();
    const project = await createProject(owner);
    const { body } = await invite(owner, project.id, guest.id);
    await api()
      .patch(`/api/memberships/${body.membership.id}`)
      .set("Authorization", guest.auth)
      .send({ statut: "rejected" });

    assert.equal((await invite(owner, project.id, guest.id)).status, 201);
  });
});

describe("recherche d'utilisateurs", () => {
  it("renvoie des champs sûrs et exclut les membres déjà présents", async () => {
    const owner = await createUser({ nom: "Propriétaire" });
    const alice = await createUser({ nom: "Alice Martin" });
    await createUser({ nom: "Alain Martel" });
    const project = await createProject(owner);
    await invite(owner, project.id, alice.id);

    const res = await api()
      .get(`/api/users/search?q=mar&projectId=${project.id}`)
      .set("Authorization", owner.auth);
    assert.equal(res.status, 200);
    assert.deepEqual(
      res.body.users.map((u) => u.nom),
      ["Alain Martel"]
    );
    assert.deepEqual(Object.keys(res.body.users[0]).sort(), ["email", "id", "nom"]);

    const short = await api().get("/api/users/search?q=a").set("Authorization", owner.auth);
    assert.deepEqual(short.body.users, []);

    const regex = await api()
      .get("/api/users/search?q=.*")
      .set("Authorization", owner.auth);
    assert.deepEqual(regex.body.users, []);
  });
});
