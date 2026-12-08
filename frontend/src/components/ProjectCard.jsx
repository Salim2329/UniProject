import { Link } from "react-router-dom";
import { formatDate } from "../format.js";
import { linkClass, mutedClass, projectCardClass } from "../styles.js";
import Badge from "./Badge.jsx";

export default function ProjectCard({ project, isOwner = false }) {
  return (
    <article className={projectCardClass}>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <Badge kind="visibility" value={project.visibility} />
        <Badge kind="projet" value={project.statut} />
        {isOwner && <span className={mutedClass}>Créé par vous</span>}
      </div>

      <h2 className="text-lg font-semibold">
        <Link to={`/projects/${project._id}`} className="hover:underline">
          {project.titre}
        </Link>
      </h2>
      <p className={mutedClass}>{project.categorie}</p>

      <p className="mt-2 line-clamp-3 flex-1 text-sm">{project.description}</p>

      <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
        {formatDate(project.dateDebut)} → {formatDate(project.deadline)}
      </p>

      <p className="mt-3 text-sm">
        <Link to={`/projects/${project._id}`} className={linkClass}>
          Voir le projet
        </Link>
      </p>
    </article>
  );
}