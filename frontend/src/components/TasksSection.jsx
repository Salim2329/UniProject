import { useEffect, useState } from "react";
import { apiFetch } from "../api.js";
import { formatDate, isOverdue } from "../format.js";
import useAuth from "../hooks/useAuth.js";
import {
  errorClass,
  filterButtonActiveClass,
  filterButtonClass,
  mutedClass,
  outlineButtonClass,
  overdueClass,
  panelClass,
  primaryButtonClass,
  serverErrorClass,
  smallButtonClass,
  smallDangerButtonClass,
  smallSelectClass,
  subPanelClass,
} from "../styles.js";
import Badge from "./Badge.jsx";
import TaskForm from "./TaskForm.jsx";

const STATUT_OPTIONS = [
  { value: "a_faire", label: "À faire" },
  { value: "en_cours", label: "En cours" },
  { value: "terminee", label: "Terminée" },
];

const FILTERS = [{ value: "all", label: "Toutes" }, ...STATUT_OPTIONS];

const emptyValues = {
  titre: "",
  description: "",
  priorite: "moyenne",
  statut: "a_faire",
  deadline: "",
  assignedTo: "",
};

const toFormValues = (task) => ({
  titre: task.titre,
  description: task.description ?? "",
  priorite: task.priorite,
  statut: task.statut,
  deadline: task.deadline ? task.deadline.slice(0, 10) : "",
  assignedTo: task.assignedTo ?? "",
});

export default function TasksSection({
  project,
  owner,
  members,
  isOwner,
  isMember,
  isSupervisor,
  isAdmin,
}) {
  const { user } = useAuth();
  const projectId = project._id;

  const inTeam = isOwner || isMember || isSupervisor || isAdmin;
  const canCreate = isOwner || isMember;

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(inTeam);
  const [erreur, setErreur] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [filter, setFilter] = useState("all");
  const [showCreate, setShowCreate] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    if (!inTeam) return;
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setErreur("");
      try {
        const json = await apiFetch(`/tasks?projectId=${projectId}`);
        if (!cancelled) setTasks(json.tasks);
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
  }, [projectId, inTeam, reloadKey]);

  // Le créateur du projet et ses membres peuvent être assignés
  const people = [owner, ...members].filter((person) => person !== null);
  const teamOptions = [
    { value: "", label: "Personne" },
    ...people.map((person) => ({ value: person.id, label: person.nom })),
  ];
  const nameOf = (id) => {
    const person = people.find((p) => p.id === id);
    return person !== undefined ? person.nom : "Membre inconnu";
  };

  const visibleTasks = filter === "all" ? tasks : tasks.filter((t) => t.statut === filter);

  const openCreate = () => {
    setEditingId(null);
    setConfirmDeleteId(null);
    setActionError("");
    setShowCreate(true);
  };

  const openEdit = (id) => {
    setShowCreate(false);
    setConfirmDeleteId(null);
    setActionError("");
    setEditingId(id);
  };

  const handleCreate = async (payload) => {
    const json = await apiFetch("/tasks", {
      method: "POST",
      body: { projectId, ...payload },
    });
    setTasks((current) => [json.task, ...current]);
    setShowCreate(false);
  };

  const handleUpdate = async (id, payload) => {
    const json = await apiFetch(`/tasks/${id}`, { method: "PUT", body: payload });
    setTasks((current) => current.map((t) => (t._id === id ? json.task : t)));
    setEditingId(null);
  };

  const handleStatusChange = async (task, statut) => {
    setBusyId(task._id);
    setActionError("");
    try {
      const json = await apiFetch(`/tasks/${task._id}`, {
        method: "PUT",
        body: { statut },
      });
      setTasks((current) => current.map((t) => (t._id === task._id ? json.task : t)));
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (task) => {
    setBusyId(task._id);
    setActionError("");
    try {
      await apiFetch(`/tasks/${task._id}`, { method: "DELETE" });
      setTasks((current) => current.filter((t) => t._id !== task._id));
      setConfirmDeleteId(null);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  if (!inTeam) {
    return (
      <section className={panelClass}>
        <h2 className="mb-2 text-lg font-semibold">Tâches</h2>
        <p className={mutedClass}>Les tâches sont réservées à l'équipe du projet.</p>
      </section>
    );
  }

  return (
    <section className={panelClass}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Tâches ({tasks.length})</h2>
        {canCreate && !showCreate && (
          <button onClick={openCreate} className={primaryButtonClass}>
            Nouvelle tâche
          </button>
        )}
      </div>

      {!canCreate && (
        <p className="mb-3 text-sm text-slate-500 dark:text-slate-400">
          Seuls le créateur du projet et ses membres peuvent créer des tâches.
        </p>
      )}

      {showCreate && (
        <div className={subPanelClass}>
          <h3 className="mb-3 font-semibold">Nouvelle tâche</h3>
          <TaskForm
            initialValues={emptyValues}
            teamOptions={teamOptions}
            submitLabel="Créer la tâche"
            loadingLabel="Création…"
            onSubmit={handleCreate}
            onCancel={() => setShowCreate(false)}
          />
        </div>
      )}

      {loading && <p>Chargement des tâches…</p>}

      {!loading && erreur !== "" && (
        <div>
          <p className={errorClass}>{erreur}</p>
          <button onClick={() => setReloadKey(reloadKey + 1)} className={outlineButtonClass}>
            Réessayer
          </button>
        </div>
      )}

      {!loading && erreur === "" && (
        <>
          <div className="mb-3 flex flex-wrap gap-2">
            {FILTERS.map((item) => (
              <button
                key={item.value}
                onClick={() => setFilter(item.value)}
                className={filter === item.value ? filterButtonActiveClass : filterButtonClass}
              >
                {item.label}
              </button>
            ))}
          </div>

          {actionError !== "" && <p className={serverErrorClass}>{actionError}</p>}

          {tasks.length === 0 ? (
            <p className={mutedClass}>
              Aucune tâche pour le moment.{canCreate ? " Créez la première !" : ""}
            </p>
          ) : visibleTasks.length === 0 ? (
            <p className={mutedClass}>Aucune tâche avec ce statut.</p>
          ) : (
            <ul className="divide-y divide-slate-200 dark:divide-slate-700">
              {visibleTasks.map((task) => {
                const canManage = isAdmin || isOwner || task.owner === user.id;
                const canChangeStatus = canManage || task.assignedTo === user.id;
                const busy = busyId === task._id;

                return (
                  <li key={task._id} className="py-3">
                    {editingId === task._id ? (
                      <TaskForm
                        initialValues={toFormValues(task)}
                        teamOptions={teamOptions}
                        submitLabel="Enregistrer"
                        loadingLabel="Enregistrement…"
                        onSubmit={(payload) => handleUpdate(task._id, payload)}
                        onCancel={() => setEditingId(null)}
                      />
                    ) : (
                      <>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium">{task.titre}</span>
                          <Badge kind="priorite" value={task.priorite} />
                          <Badge kind="statut" value={task.statut} />
                          {isOverdue(task) && <span className={overdueClass}>En retard</span>}
                        </div>

                        {(task.description ?? "") !== "" && (
                          <p className="mt-1 whitespace-pre-line text-sm">{task.description}</p>
                        )}

                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                          {task.assignedTo ? `Assignée à ${nameOf(task.assignedTo)}` : "Non assignée"}
                          {" · "}Échéance : {formatDate(task.deadline)}
                        </p>

                        {canChangeStatus && (
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <select
                              value={task.statut}
                              onChange={(e) => handleStatusChange(task, e.target.value)}
                              disabled={busy}
                              aria-label={`Statut de la tâche ${task.titre}`}
                              className={smallSelectClass}
                            >
                              {STATUT_OPTIONS.map((option) => (
                                <option key={option.value} value={option.value}>
                                  {option.label}
                                </option>
                              ))}
                            </select>

                            {canManage &&
                              (confirmDeleteId === task._id ? (
                                <>
                                  <span className="text-sm">Supprimer cette tâche ?</span>
                                  <button
                                    onClick={() => handleDelete(task)}
                                    disabled={busy}
                                    className={smallDangerButtonClass}
                                  >
                                    {busy ? "Suppression…" : "Oui, supprimer"}
                                  </button>
                                  <button
                                    onClick={() => setConfirmDeleteId(null)}
                                    disabled={busy}
                                    className={smallButtonClass}
                                  >
                                    Annuler
                                  </button>
                                </>
                              ) : (
                                <>
                                  <button
                                    onClick={() => openEdit(task._id)}
                                    className={smallButtonClass}
                                  >
                                    Modifier
                                  </button>
                                  <button
                                    onClick={() => {
                                      setActionError("");
                                      setConfirmDeleteId(task._id);
                                    }}
                                    className={smallButtonClass}
                                  >
                                    Supprimer
                                  </button>
                                </>
                              ))}
                          </div>
                        )}
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </section>
  );
}