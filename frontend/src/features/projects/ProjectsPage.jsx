import { useCallback, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { FolderKanban, Plus, Search } from "lucide-react";
import {
  ButtonLink,
  EmptyState,
  ErrorState,
  Input,
  PageHeader,
  PageLoader,
  Tabs,
} from "../../components/ui/index.js";
import useAsync from "../../lib/useAsync.js";
import useDebouncedValue from "../../lib/useDebouncedValue.js";
import ProjectCard, { ProjectGrid } from "./components/ProjectCard.jsx";
import { projectsApi } from "./projectsApi.js";

const FILTERS = [
  { value: "all", label: "Tous" },
  { value: "mine", label: "Mes projets" },
  { value: "joined", label: "Rejoints" },
  { value: "public", label: "Publics" },
];

const EMPTY = {
  all: "Aucun projet visible pour le moment. Créez le premier.",
  mine: "Vous n'avez encore créé aucun projet.",
  joined: "Vous n'avez rejoint aucun projet. Parcourez les projets publics ou attendez une invitation.",
  public: "Aucun projet public pour le moment.",
};

export default function ProjectsPage() {
  const [params, setParams] = useSearchParams();
  const filter = FILTERS.some((f) => f.value === params.get("filter")) ? params.get("filter") : "all";
  const [query, setQuery] = useState("");
  const q = useDebouncedValue(query.trim());

  const load = useCallback(() => projectsApi.list({ filter, q }), [filter, q]);
  const { data: projects, error, loading, reload } = useAsync(load);

  const changeFilter = (value) => setParams(value === "all" ? {} : { filter: value });

  return (
    <>
      <PageHeader
        title="Projets"
        description="Les projets publics de la plateforme et ceux dont vous faites partie."
        actions={
          <ButtonLink to="/projects/new" icon={Plus}>
            Nouveau projet
          </ButtonLink>
        }
      />

      <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <Tabs tabs={FILTERS} value={filter} onChange={changeFilter} label="Filtrer les projets" className="md:flex-1" />
        <div className="relative md:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-subtle" aria-hidden="true" />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Titre ou catégorie"
            aria-label="Rechercher un projet"
            className="w-full pl-9"
          />
        </div>
      </div>

      {loading && !projects ? (
        <PageLoader />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title={q ? "Aucun résultat" : "Aucun projet"}
          description={q ? `Aucun projet ne correspond à « ${q} ».` : EMPTY[filter]}
          action={
            !q &&
            filter !== "joined" && (
              <ButtonLink to="/projects/new" variant="secondary" icon={Plus}>
                Créer un projet
              </ButtonLink>
            )
          }
        />
      ) : (
        <ProjectGrid>
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </ProjectGrid>
      )}
    </>
  );
}
