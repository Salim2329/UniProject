import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../api.js";
import Badge from "../components/Badge.jsx";
import Loading from "../components/Loading.jsx";
import StatCard from "../components/StatCard.jsx";
import { formatDate, isOverdue } from "../format.js";
import {
  contentClass,
  errorClass,
  mutedClass,
  outlineButtonClass,
  overdueClass,
  panelClass,
  progressBarClass,
  progressTrackClass,
  titleClass,
} from "../styles.js";

export default function TeacherPage() {
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setErreur("");
      try {
        const projectsJson = await apiFetch("/projects/supervised");
        const tasksJson = await apiFetch("/tasks");
        if (!cancelled) {
          setProjects(projectsJson.projects);
          setTasks(tasksJson.tasks);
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

  if (loading) return <Loading message="Chargement de l'espace enseignant…" />;

  if (erreur !== "") {
    return (
      <div className={contentClass}>
        <h1 className={titleClass}>Espace enseignant</h1>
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

  // Valeurs dérivées, calculées directement (R8.8)
  const summaries = projects.map((project) => {
    const own = tasks.filter((task) => task.projectId === project._id);
    const done = own.filter((task) => task.statut === "terminee").length;
    const inProgress = own.filter((task) => task.statut === "en_cours").length;
    const todo = own.filter((task) => task.statut === "a_faire").length;
    const overdue = own.filter((task) => isOverdue(task)).length;
    const progress = own.length === 0 ? 0 : Math.round((done / own.length) * 100);
    return { project, total: own.length, done, inProgress, todo, overdue, progress };
  });

  const totalTasks = summaries.reduce((sum, item) => sum + item.total, 0);
  const totalDone = summaries.reduce((sum, item) => sum + item.done, 0);
  const totalOverdue = summaries.reduce((sum, item) => sum + item.overdue, 0);

  return (
    <div className={contentClass}>
      <h1 className="text-2xl font-bold">Espace enseignant</h1>
      <p className="mb-6 mt-1">
        Les projets qui vous sont attribués, en lecture seule, avec l'avancement de leurs tâches.
      </p>

      {projects.length === 0 ? (
        <p className={mutedClass}>
          Aucun projet ne vous est attribué pour le moment. Un administrateur peut vous
          désigner comme encadrant.
        </p>
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Projets encadrés" value={projects.length} tone="info" />
            <StatCard label="Tâches" value={totalTasks} />
            <StatCard label="Tâches terminées" value={totalDone} tone="success" />
            <StatCard label="Tâches en retard" value={totalOverdue} tone="danger" />
          </section>

          <ul className="mt-6 space-y-4">
            {summaries.map((item) => (
              <li key={item.project._id} className={panelClass}>
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <Badge kind="visibility" value={item.project.visibility} />
                  <Badge kind="projet" value={item.project.statut} />
                  {item.overdue > 0 && (
                    <span className={overdueClass}>{item.overdue} en retard</span>
                  )}
                </div>

                <h2 className="text-lg font-semibold">
                  <Link to={`/projects/${item.project._id}`} className="hover:underline">
                    {item.project.titre}
                  </Link>
                </h2>
                <p className={mutedClass}>
                  {item.project.categorie} · du {formatDate(item.project.dateDebut)} au{" "}
                  {formatDate(item.project.deadline)}
                </p>

                <div className="mb-1 mt-4 flex flex-wrap justify-between gap-2 text-sm">
                  <span>
                    À faire {item.todo} · En cours {item.inProgress} · Terminées {item.done}
                  </span>
                  <span>
                    {item.done}/{item.total} tâches · {item.progress} %
                  </span>
                </div>
                <div
                  className={progressTrackClass}
                  role="progressbar"
                  aria-valuenow={item.progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`Progression de ${item.project.titre}`}
                >
                  <div
                    className={progressBarClass}
                    style={{ width: `${item.progress}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}