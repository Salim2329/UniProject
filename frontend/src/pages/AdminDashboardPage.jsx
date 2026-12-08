import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../api.js";
import Badge from "../components/Badge.jsx";
import Loading from "../components/Loading.jsx";
import StatCard from "../components/StatCard.jsx";
import { formatDate } from "../format.js";
import {
  badgeClass,
  contentClass,
  errorClass,
  filterButtonActiveClass,
  filterButtonClass,
  inputClass,
  linkClass,
  mutedClass,
  outlineButtonClass,
  panelClass,
  serverErrorClass,
  smallButtonClass,
  smallDangerButtonClass,
  supervisorSelectClass,
  tableClass,
  tableWrapClass,
  tdClass,
  thClass,
  titleClass,
} from "../styles.js";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [userSearch, setUserSearch] = useState("");
  const [projectSearch, setProjectSearch] = useState("");
  const [onlyUnsupervised, setOnlyUnsupervised] = useState(false);

  const [busyId, setBusyId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setErreur("");
      try {
        const statsJson = await apiFetch("/admin/stats");
        const usersJson = await apiFetch("/admin/users");
        const projectsJson = await apiFetch("/projects");
        if (!cancelled) {
          setStats(statsJson.stats);
          setUsers(usersJson.users);
          setProjects(projectsJson.projects);
        }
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
  }, [reloadKey]);

  // Après une suppression, on recharge les chiffres depuis le serveur
  const refreshStats = async () => {
    try {
      const json = await apiFetch("/admin/stats");
      setStats(json.stats);
    } catch (err) {
      // On garde les anciens chiffres si le rechargement échoue
    }
  };

  const handleSupervisorChange = async (project, value) => {
    setBusyId(project._id);
    setActionError("");
    try {
      const json = await apiFetch(`/projects/${project._id}/supervisor`, {
        method: "PUT",
        body: { supervisorId: value === "" ? null : value },
      });
      setProjects((current) =>
        current.map((p) =>
          p._id === project._id ? { ...p, supervisorId: json.project.supervisorId } : p
        )
      );
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (project) => {
    setBusyId(project._id);
    setActionError("");
    try {
      await apiFetch(`/projects/${project._id}`, { method: "DELETE" });
      setProjects((current) => current.filter((p) => p._id !== project._id));
      setConfirmDeleteId(null);
      await refreshStats();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <Loading message="Chargement de l'administration…" />;

  if (erreur !== "") {
    return (
      <div className={contentClass}>
        <h1 className={titleClass}>Administration</h1>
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

  if (stats === null) return null;

  // Valeurs dérivées, calculées directement (R8.8)
  const userName = (id) => {
    const found = users.find((u) => u.id === id);
    return found !== undefined ? found.nom : "Utilisateur supprimé";
  };

  const supervisorOptions = [
    { value: "", label: "Aucun encadrant" },
    ...users.map((u) => ({ value: u.id, label: `${u.nom} (${u.email})` })),
  ];

  const userQuery = userSearch.trim().toLowerCase();
  const visibleUsers = users.filter(
    (u) =>
      userQuery === "" ||
      u.nom.toLowerCase().includes(userQuery) ||
      u.email.toLowerCase().includes(userQuery)
  );

  const projectQuery = projectSearch.trim().toLowerCase();
  const visibleProjects = projects.filter((p) => {
    if (onlyUnsupervised && p.supervisorId) return false;
    return (
      projectQuery === "" ||
      p.titre.toLowerCase().includes(projectQuery) ||
      userName(p.owner).toLowerCase().includes(projectQuery)
    );
  });

  return (
    <div className={contentClass}>
      <h1 className="text-2xl font-bold">Administration</h1>
      <p className="mb-6 mt-1">Vue d'ensemble de la plateforme.</p>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Utilisateurs" value={stats.totalUsers} tone="info" />
        <StatCard label="Projets" value={stats.totalProjects} tone="info" />
        <StatCard label="Projets publics" value={stats.publicProjects} tone="success" />
        <StatCard label="Projets privés" value={stats.privateProjects} />
      </section>

      {actionError !== "" && <p className={serverErrorClass}>{actionError}</p>}

      <section className={`${panelClass} mt-6`}>
        <h2 className="mb-3 text-lg font-semibold">Projets</h2>

        <div className="mb-3 flex flex-wrap items-center gap-3">
          <input
            type="search"
            value={projectSearch}
            onChange={(e) => setProjectSearch(e.target.value)}
            placeholder="Rechercher par titre ou créateur"
            aria-label="Rechercher un projet"
            className={`${inputClass} sm:max-w-sm`}
          />
          <button
            onClick={() => setOnlyUnsupervised(!onlyUnsupervised)}
            className={onlyUnsupervised ? filterButtonActiveClass : filterButtonClass}
          >
            Sans encadrant
          </button>
        </div>

        <p className={`mb-3 ${mutedClass}`}>
          {visibleProjects.length} projet(s) affiché(s) sur {projects.length}
        </p>

        {visibleProjects.length === 0 ? (
          <p className={mutedClass}>Aucun projet ne correspond.</p>
        ) : (
          <div className={tableWrapClass}>
            <table className={tableClass}>
              <thead>
                <tr>
                  <th className={thClass}>Projet</th>
                  <th className={thClass}>Créateur</th>
                  <th className={thClass}>Encadrant</th>
                  <th className={thClass}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleProjects.map((project) => {
                  const busy = busyId === project._id;
                  return (
                    <tr key={project._id}>
                      <td className={tdClass}>
                        <Link to={`/projects/${project._id}`} className={linkClass}>
                          {project.titre}
                        </Link>
                        <div className="mt-1 flex flex-wrap gap-1">
                          <Badge kind="visibility" value={project.visibility} />
                          <Badge kind="projet" value={project.statut} />
                        </div>
                      </td>
                      <td className={tdClass}>{userName(project.owner)}</td>
                      <td className={tdClass}>
                        <select
                          value={project.supervisorId ?? ""}
                          onChange={(e) => handleSupervisorChange(project, e.target.value)}
                          disabled={busy}
                          aria-label={`Encadrant du projet ${project.titre}`}
                          className={supervisorSelectClass}
                        >
                          {supervisorOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className={tdClass}>
                        {confirmDeleteId === project._id ? (
                          <div className="flex flex-wrap items-center gap-2">
                            <span>Supprimer ce projet et ses données ?</span>
                            <button
                              onClick={() => handleDelete(project)}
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
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              setActionError("");
                              setConfirmDeleteId(project._id);
                            }}
                            disabled={busy}
                            className={smallButtonClass}
                          >
                            Supprimer
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className={`${panelClass} mt-6`}>
        <h2 className="mb-3 text-lg font-semibold">Utilisateurs</h2>

        <input
          type="search"
          value={userSearch}
          onChange={(e) => setUserSearch(e.target.value)}
          placeholder="Rechercher par nom ou e-mail"
          aria-label="Rechercher un utilisateur"
          className={`${inputClass} mb-3 sm:max-w-sm`}
        />

        <p className={`mb-3 ${mutedClass}`}>
          {visibleUsers.length} utilisateur(s) affiché(s) sur {users.length}
        </p>

        {visibleUsers.length === 0 ? (
          <p className={mutedClass}>Aucun utilisateur ne correspond.</p>
        ) : (
          <div className={tableWrapClass}>
            <table className={tableClass}>
              <thead>
                <tr>
                  <th className={thClass}>Nom</th>
                  <th className={thClass}>E-mail</th>
                  <th className={thClass}>Rôle</th>
                  <th className={thClass}>Inscrit le</th>
                </tr>
              </thead>
              <tbody>
                {visibleUsers.map((u) => (
                  <tr key={u.id}>
                    <td className={tdClass}>{u.nom}</td>
                    <td className={tdClass}>{u.email}</td>
                    <td className={tdClass}>
                      {u.role === "admin" ? (
                        <span className={badgeClass}>Admin</span>
                      ) : (
                        "Utilisateur"
                      )}
                    </td>
                    <td className={tdClass}>{formatDate(u.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}