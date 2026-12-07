import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../api.js";
import Loading from "../components/Loading.jsx";
import ProjectCard from "../components/ProjectCard.jsx";
import useAuth from "../hooks/useAuth.js";
import {
  contentClass,
  errorClass,
  filterButtonActiveClass,
  filterButtonClass,
  inputClass,
  mutedClass,
  outlineButtonClass,
  primaryLinkClass,
  titleClass,
} from "../styles.js";

const FILTERS = [
  { value: "all", label: "Tous" },
  { value: "public", label: "Publics" },
  { value: "private", label: "Privés" },
  { value: "mine", label: "Créés par moi" },
];

export default function ProjectsPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setErreur("");
      try {
        const json = await apiFetch("/projects");
        if (!cancelled) setProjects(json.projects);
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

  // Valeur dérivée : calculée directement, sans état supplémentaire (R8.8)
  const query = search.trim().toLowerCase();
  const visibleProjects = projects.filter((project) => {
    if (filter === "public" && project.visibility !== "public") return false;
    if (filter === "private" && project.visibility !== "private") return false;
    if (filter === "mine" && project.owner !== user.id) return false;
    if (query === "") return true;
    return (
      project.titre.toLowerCase().includes(query) ||
      project.categorie.toLowerCase().includes(query) ||
      project.description.toLowerCase().includes(query)
    );
  });

  const resetFilters = () => {
    setSearch("");
    setFilter("all");
  };

  if (loading) return <Loading message="Chargement des projets…" />;

  if (erreur !== "") {
    return (
      <div className={contentClass}>
        <h1 className={titleClass}>Projets</h1>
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

  return (
    <div className={contentClass}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Projets</h1>
        <Link to="/projects/new" className={primaryLinkClass}>
          Nouveau projet
        </Link>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher par titre, catégorie ou description"
          aria-label="Rechercher un projet"
          className={`${inputClass} sm:max-w-sm`}
        />

        <div className="flex flex-wrap gap-2">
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
      </div>

      <p className={`mb-4 ${mutedClass}`}>
        {visibleProjects.length} projet(s) affiché(s) sur {projects.length}
      </p>

      {projects.length === 0 ? (
        <p>Aucun projet pour le moment. Créez le premier !</p>
      ) : visibleProjects.length === 0 ? (
        <div>
          <p className="mb-3">Aucun projet ne correspond à votre recherche.</p>
          <button onClick={resetFilters} className={outlineButtonClass}>
            Réinitialiser la recherche
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleProjects.map((project) => (
            <ProjectCard
              key={project._id}
              project={project}
              isOwner={project.owner === user.id}
            />
          ))}
        </div>
      )}
    </div>
  );
}