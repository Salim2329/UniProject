import { Link } from "react-router-dom";
import { CalendarDays, Lock } from "lucide-react";
import { LabelBadge } from "../../../components/ui/index.js";
import { formatDate } from "../../../lib/format.js";
import { PROJECT_STATUTS } from "../../../lib/labels.js";

export default function ProjectCard({ project, footer }) {
  return (
    <article className="group relative flex flex-col rounded-lg border border-line bg-surface p-4 shadow-card transition-colors hover:border-line-strong">
      <div className="mb-3 flex items-center gap-2">
        <span className="truncate text-xs font-medium text-fg-muted">{project.categorie}</span>
        {project.visibility === "private" && (
          <Lock className="size-3 shrink-0 text-fg-subtle" aria-label="Projet privé" />
        )}
        <span className="ml-auto">
          <LabelBadge map={PROJECT_STATUTS} value={project.statut} />
        </span>
      </div>

      <h3 className="text-sm font-semibold text-fg">
        <Link to={`/projects/${project.id}`} className="after:absolute after:inset-0 focus-visible:outline-none group-focus-within:underline">
          {project.titre}
        </Link>
      </h3>
      <p className="mt-1.5 line-clamp-2 flex-1 text-sm text-fg-muted">{project.description}</p>

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-3 text-xs text-fg-muted">
        <span className="truncate">{project.owner?.nom}</span>
        <span className="inline-flex shrink-0 items-center gap-1 tabular-nums">
          <CalendarDays className="size-3.5" aria-hidden="true" />
          {formatDate(project.deadline)}
        </span>
      </div>
      {footer && <div className="relative z-10 mt-3">{footer}</div>}
    </article>
  );
}

export function ProjectGrid({ children }) {
  return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{children}</div>;
}
