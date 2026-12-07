import { GraduationCap, ListChecks, Users } from "lucide-react";
import { Badge, ButtonLink, ProgressBar } from "../../components/ui/index.js";
import { homePathFor, useAuth } from "../auth/authContext.js";

const FEATURES = [
  {
    icon: Users,
    title: "Des équipes constituées simplement",
    text: "Invitez vos camarades par nom ou e-mail, ou ouvrez votre projet aux demandes d'adhésion.",
  },
  {
    icon: ListChecks,
    title: "Un travail réparti et suivi",
    text: "Chaque tâche a une priorité, une échéance et une personne assignée. Les retards se voient tout de suite.",
  },
  {
    icon: GraduationCap,
    title: "Un encadrant qui suit l'avancement",
    text: "L'enseignant désigné consulte les tâches et la progression du projet, sans pouvoir les modifier.",
  },
];

const PREVIEW_TASKS = [
  { titre: "Modéliser la base de données", statut: "Terminée", tone: "success" },
  { titre: "Page de recherche d'ouvrages", statut: "En cours", tone: "accent" },
  { titre: "Rédiger le cahier de tests", statut: "À faire", tone: "neutral" },
];

function Preview() {
  return (
    <div aria-hidden="true" className="rounded-xl border border-line bg-surface p-5 shadow-overlay">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-fg-muted">Développement web</span>
        <Badge tone="accent">En cours</Badge>
      </div>
      <p className="mt-2 text-sm font-semibold">Application de gestion de bibliothèque</p>
      <div className="mt-4 flex items-center justify-between text-xs text-fg-muted">
        <span>Avancement</span>
        <span className="tabular-nums">1/3 · 33 %</span>
      </div>
      <ProgressBar value={33} className="mt-1.5" />
      <ul className="mt-5 divide-y divide-line rounded-md border border-line">
        {PREVIEW_TASKS.map((task) => (
          <li key={task.titre} className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm">
            <span className="truncate">{task.titre}</span>
            <Badge tone={task.tone}>{task.statut}</Badge>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function HomePage() {
  const { user } = useAuth();

  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      <section className="grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
        <div>
          <p className="text-xs font-semibold tracking-wider text-accent uppercase">Projets universitaires</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Organisez vos projets de groupe, de la formation de l'équipe au rendu final.
          </h1>
          <p className="mt-4 max-w-xl text-base text-fg-muted">
            UniProject réunit au même endroit les projets, les membres, les tâches et leurs échéances,
            pour les étudiants comme pour les enseignants qui les encadrent.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {user ? (
              <ButtonLink to={homePathFor(user)} size="lg">
                Ouvrir mon espace
              </ButtonLink>
            ) : (
              <>
                <ButtonLink to="/signup" size="lg">
                  Créer un compte
                </ButtonLink>
                <ButtonLink to="/login" size="lg" variant="secondary">
                  Se connecter
                </ButtonLink>
              </>
            )}
          </div>
        </div>
        <Preview />
      </section>

      <section className="grid gap-8 border-t border-line py-14 md:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, text }) => (
          <div key={title}>
            <Icon className="size-5 text-accent" aria-hidden="true" />
            <h2 className="mt-3 text-sm font-semibold">{title}</h2>
            <p className="mt-1.5 text-sm text-fg-muted">{text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
