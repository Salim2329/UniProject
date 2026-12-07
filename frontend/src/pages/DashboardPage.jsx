import { useEffect, useState } from "react";
import { apiFetch } from "../api.js";
import Badge from "../components/Badge.jsx";
import Loading from "../components/Loading.jsx";
import StatCard from "../components/StatCard.jsx";
import { formatDate } from "../format.js";
import useAuth from "../hooks/useAuth.js";
import {
  contentClass,
  errorClass,
  mutedClass,
  outlineButtonClass,
  panelClass,
  progressBarClass,
  progressTrackClass,
  titleClass,
} from "../styles.js";

function TaskRows({ tasks, emptyText }) {
  if (tasks.length === 0) {
    return <p className={mutedClass}>{emptyText}</p>;
  }

  return (
    <ul className="divide-y divide-slate-200 dark:divide-slate-700">
      {tasks.map((task) => (
        <li key={task._id} className="flex flex-wrap items-center gap-2 py-2">
          <span className="font-medium">{task.titre}</span>
          <Badge kind="priorite" value={task.priorite} />
          <span className="ml-auto text-sm">{formatDate(task.deadline)}</span>
        </li>
      ))}
    </ul>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setErreur("");
      try {
        const json = await apiFetch("/dashboard");
        if (!cancelled) setData(json.dashboard);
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

  if (loading) return <Loading message="Chargement du tableau de bord…" />;

  if (erreur !== "") {
    return (
      <div className={contentClass}>
        <h1 className={titleClass}>Tableau de bord</h1>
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

  const stats = [
    { label: "Projets créés", value: data.projectsCreated, tone: "info" },
    { label: "Projets rejoints", value: data.projectsJoined, tone: "info" },
    { label: "Tâches à faire", value: data.tasks.aFaire, tone: "default" },
    { label: "Tâches en cours", value: data.tasks.enCours, tone: "warning" },
    { label: "Tâches terminées", value: data.tasks.terminees, tone: "success" },
    { label: "Échéances proches", value: data.tasks.dueSoon, tone: "warning" },
    { label: "Tâches en retard", value: data.tasks.overdue, tone: "danger" },
  ];

  return (
    <div className={contentClass}>
      <h1 className="text-2xl font-bold">Tableau de bord</h1>
      <p className="mb-6 mt-1">
        Bonjour {user.nom}, voici un résumé de votre activité.
      </p>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <StatCard
            key={stat.label}
            label={stat.label}
            value={stat.value}
            tone={stat.tone}
          />
        ))}
      </section>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section className={panelClass}>
          <h2 className="mb-2 text-lg font-semibold">Tâches en retard</h2>
          <TaskRows tasks={data.overdueTasks} emptyText="Aucune tâche en retard." />
        </section>

        <section className={panelClass}>
          <h2 className="mb-2 text-lg font-semibold">Échéances des 7 prochains jours</h2>
          <TaskRows
            tasks={data.dueSoonTasks}
            emptyText="Aucune échéance dans les 7 prochains jours."
          />
        </section>
      </div>

      <div className="mt-6">
        <section className={panelClass}>
          <h2 className="mb-3 text-lg font-semibold">Progression des projets</h2>

          {data.projectsProgress.length === 0 ? (
            <p className={mutedClass}>Vous n'avez encore aucun projet.</p>
          ) : (
            <ul className="space-y-4">
              {data.projectsProgress.map((project) => (
                <li key={project.projectId}>
                  <div className="mb-1 flex flex-wrap justify-between gap-2 text-sm">
                    <span className="font-medium">{project.titre}</span>
                    <span>
                      {project.doneTasks}/{project.totalTasks} tâches · {project.progress} %
                    </span>
                  </div>
                  <div
                    className={progressTrackClass}
                    role="progressbar"
                    aria-valuenow={project.progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`Progression de ${project.titre}`}
                  >
                    <div
                      className={progressBarClass}
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}