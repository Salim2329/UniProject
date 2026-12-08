import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiFetch } from "../api.js";
import Badge from "../components/Badge.jsx";
import Loading from "../components/Loading.jsx";
import ProjectForm from "../components/ProjectForm.jsx";
import { formatDate } from "../format.js";
import useAuth from "../hooks/useAuth.js";
import {
  contentClass,
  dangerButtonClass,
  errorClass,
  linkClass,
  mutedClass,
  outlineButtonClass,
  panelClass,
  primaryButtonClass,
  serverErrorClass,
  successClass,
} from "../styles.js";
import TasksSection from "../components/TasksSection.jsx";
import InviteMember from "../components/InviteMember.jsx";

// Les dates sont lues en UTC ("aaaa-mm-jj"), comme le serveur les enregistre
const toFormValues = (project) => ({
  titre: project.titre,
  description: project.description,
  categorie: project.categorie,
  dateDebut: project.dateDebut.slice(0, 10),
  deadline: project.deadline.slice(0, 10),
  visibility: project.visibility,
  statut: project.statut,
});

export default function ProjectDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [requestStatus, setRequestStatus] = useState("idle"); // idle | sending | sent
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setErreur("");
      try {
        const json = await apiFetch(`/projects/${id}`);
        if (!cancelled) setData(json);
      } catch (err) {
        if (!cancelled) setErreur(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [id, reloadKey]);

  const handleUpdate = async (payload) => {
    const json = await apiFetch(`/projects/${id}`, { method: "PUT", body: payload });
    setData({ ...data, project: json.project });
    setEditing(false);
  };

  const handleDelete = async () => {
    setDeleting(true);
    setActionError("");
    try {
      await apiFetch(`/projects/${id}`, { method: "DELETE" });
      navigate("/projects");
    } catch (err) {
      setActionError(err.message);
      setDeleting(false);
    }
  };

  const handleJoinRequest = async () => {
    setRequestStatus("sending");
    setActionError("");
    try {
      await apiFetch("/memberships", {
        method: "POST",
        body: { projectId: id, type: "demande" },
      });
      setRequestStatus("sent");
    } catch (err) {
      setActionError(err.message);
      setRequestStatus("idle");
    }
  };

  if (loading) return <Loading message="Chargement du projet…" />;

  if (erreur !== "") {
    return (
      <div className={contentClass}>
        <p className="mb-3 text-sm">
          <Link to="/projects" className={linkClass}>
            ← Retour aux projets
          </Link>
        </p>
        <p className={errorClass}>{erreur}</p>
        <button
          onClick={() => setReloadKey(reloadKey + 1)}
          className={outlineButtonClass}
        >
          Réessayer
        </button>
      </div>
    );
  }

  if (data === null) return null;

  const { project, owner, supervisor, members } = data;

  const isAdmin = user.role === "admin";
  const isOwner = project.owner === user.id;
  const isMember = members.some((member) => member.id === user.id);
  const isSupervisor = supervisor !== null && supervisor.id === user.id;
  const canManage = isOwner || isAdmin;
  const canRequest =
    project.visibility === "public" && !isOwner && !isMember && !isSupervisor && !isAdmin;

  let roleLabel = "";
  if (isOwner) roleLabel = "Vous êtes le créateur de ce projet.";
  else if (isMember) roleLabel = "Vous êtes membre de ce projet.";
  else if (isSupervisor) roleLabel = "Vous encadrez ce projet.";
  else if (isAdmin) roleLabel = "Vous consultez ce projet en tant qu'administrateur.";

  return (
    <div className={contentClass}>
      <p className="mb-3 text-sm">
        <Link to="/projects" className={linkClass}>
          ← Retour aux projets
        </Link>
      </p>

      {editing ? (
        <section className={panelClass}>
          <h1 className="mb-4 text-2xl font-bold">Modifier le projet</h1>
          <ProjectForm
            initialValues={toFormValues(project)}
            showStatut
            submitLabel="Enregistrer"
            loadingLabel="Enregistrement…"
            onSubmit={handleUpdate}
            onCancel={() => setEditing(false)}
          />
        </section>
      ) : (
        <>
          <section className={panelClass}>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <Badge kind="visibility" value={project.visibility} />
              <Badge kind="projet" value={project.statut} />
            </div>
            <h1 className="text-2xl font-bold">{project.titre}</h1>
            <p className={mutedClass}>{project.categorie}</p>
            <p className="mt-4 whitespace-pre-line">{project.description}</p>
            <p className="mt-4 text-sm">
              Du {formatDate(project.dateDebut)} au {formatDate(project.deadline)}
            </p>
          </section>

          <div className="mt-4">
            <section className={panelClass}>
              <h2 className="mb-3 text-lg font-semibold">Équipe</h2>
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className={mutedClass}>Créateur</dt>
                  <dd>{owner !== null ? owner.nom : "Utilisateur supprimé"}</dd>
                </div>
                <div>
                  <dt className={mutedClass}>Encadrant</dt>
                  <dd>{supervisor !== null ? supervisor.nom : "Aucun encadrant"}</dd>
                </div>
                <div>
                  <dt className={mutedClass}>Membres</dt>
                  <dd>
                    {members.length === 0 ? (
                      "Aucun membre pour le moment."
                    ) : (
                      <ul className="list-disc pl-5">
                        {members.map((member) => (
                          <li key={member.id}>{member.nom}</li>
                        ))}
                      </ul>
                    )}
                  </dd>
                </div>
              </dl>
            </section>
          </div>
          {isOwner && (
            <div className="mt-4">
              <InviteMember projectId={project._id} members={members} />
            </div>
          )}
          {(roleLabel !== "" || canManage || canRequest) && (
            
            <div className="mt-4">
              <section className={panelClass}>
                {roleLabel !== "" && <p className="mb-3 text-sm">{roleLabel}</p>}

                {canManage &&
                  (confirmingDelete ? (
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-sm">
                        Supprimer définitivement ce projet, ses tâches et ses adhésions ?
                      </span>
                      <button
                        onClick={handleDelete}
                        disabled={deleting}
                        className={dangerButtonClass}
                      >
                        {deleting ? "Suppression…" : "Oui, supprimer"}
                      </button>
                      <button
                        onClick={() => setConfirmingDelete(false)}
                        disabled={deleting}
                        className={outlineButtonClass}
                      >
                        Annuler
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-3">
                      <button
                        onClick={() => setEditing(true)}
                        className={primaryButtonClass}
                      >
                        Modifier
                      </button>
                      <button
                        onClick={() => setConfirmingDelete(true)}
                        className={outlineButtonClass}
                      >
                        Supprimer
                      </button>
                    </div>
                  ))}

                {canRequest &&
                  (requestStatus === "sent" ? (
                    <p className={successClass}>
                      Demande envoyée. Elle est en attente de la réponse du créateur du projet.
                    </p>
                  ) : (
                    <button
                      onClick={handleJoinRequest}
                      disabled={requestStatus === "sending"}
                      className={primaryButtonClass}
                    >
                      {requestStatus === "sending" ? "Envoi…" : "Demander à rejoindre"}
                    </button>
                  ))}

                {actionError !== "" && <p className={serverErrorClass}>{actionError}</p>}
              </section>
            </div>
          )}
            <div className="mt-4">
            <TasksSection
              project={project}
              owner={owner}
              members={members}
              isOwner={isOwner}
              isMember={isMember}
              isSupervisor={isSupervisor}
              isAdmin={isAdmin}
            />
          </div>
        </>
      )}
    </div>
  );
}