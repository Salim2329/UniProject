import { useSearchParams } from "react-router-dom";
import { ErrorState, PageHeader, PageLoader, StatCard, Tabs } from "../../components/ui/index.js";
import useAsync from "../../lib/useAsync.js";
import { adminApi } from "./adminApi.js";
import ProjectsTable from "./components/ProjectsTable.jsx";
import UsersTable from "./components/UsersTable.jsx";

function Stats({ stats }) {
  return (
    <section aria-label="Statistiques" className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
      <StatCard label="Utilisateurs" value={stats.totalUsers} hint={`dont ${stats.admins} admin${stats.admins > 1 ? "s" : ""}`} />
      <StatCard label="Projets" value={stats.totalProjects} hint={`${stats.publicProjects} publics · ${stats.privateProjects} privés`} />
      <StatCard label="Projets en cours" value={stats.projectsByStatut.en_cours} hint={`${stats.projectsByStatut.termine} terminés`} />
      <StatCard label="Projets encadrés" value={stats.supervisedProjects} hint={`sur ${stats.totalProjects}`} />
      <StatCard label="Tâches" value={stats.totalTasks} hint={`${stats.tasksByStatut.terminee} terminées`} tone="neutral" />
      <StatCard label="Demandes en attente" value={stats.pendingMemberships} tone={stats.pendingMemberships ? "warning" : "neutral"} />
    </section>
  );
}

export default function AdminPage() {
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") === "projects" ? "projects" : "users";
  const { data: stats, error, loading, reload } = useAsync(adminApi.stats);

  return (
    <>
      <PageHeader
        title="Administration"
        description="Vue d'ensemble de la plateforme, rôles des utilisateurs et attribution des encadrants."
      />
      {loading && !stats ? <PageLoader /> : error ? <ErrorState error={error} onRetry={reload} className="mb-8" /> : <Stats stats={stats} />}

      <Tabs
        tabs={[
          { value: "users", label: "Utilisateurs", count: stats?.totalUsers },
          { value: "projects", label: "Projets et encadrants", count: stats?.totalProjects },
        ]}
        value={tab}
        onChange={(value) => setParams(value === "users" ? {} : { tab: value })}
        label="Sections"
        className="mb-4"
      />
      {tab === "users" ? <UsersTable onChange={reload} /> : <ProjectsTable onChange={reload} />}
    </>
  );
}
