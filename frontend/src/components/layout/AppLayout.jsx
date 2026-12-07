import { useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import {
  FolderKanban,
  GraduationCap,
  Inbox,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import cx from "../../lib/cx.js";
import { useAuth } from "../../features/auth/authContext.js";
import ThemeToggle from "../../features/theme/ThemeToggle.jsx";
import Avatar from "../ui/Avatar.jsx";
import Brand from "./Brand.jsx";

const mainLinks = [
  { to: "/dashboard", label: "Tableau de bord", icon: LayoutDashboard },
  { to: "/projects", label: "Projets", icon: FolderKanban },
  { to: "/tasks", label: "Mes tâches", icon: ListChecks },
  { to: "/invitations", label: "Invitations", icon: Inbox },
  { to: "/supervised", label: "Encadrement", icon: GraduationCap },
];

const adminLinks = [{ to: "/admin", label: "Administration", icon: ShieldCheck }];

function NavItem({ to, label, icon: Icon }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        cx(
          "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors",
          isActive
            ? "bg-accent-soft text-accent"
            : "text-fg-muted hover:bg-surface-muted hover:text-fg"
        )
      }
    >
      <Icon className="size-4 shrink-0" aria-hidden="true" />
      {label}
    </NavLink>
  );
}

function Sidebar() {
  const { user, logout } = useAuth();

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3 py-4" aria-label="Navigation principale">
        {mainLinks.map((link) => (
          <NavItem key={link.to} {...link} />
        ))}
        {user.role === "admin" && (
          <>
            <p className="mt-5 mb-1 px-2.5 text-2xs font-semibold tracking-wider text-fg-subtle uppercase">
              Administration
            </p>
            {adminLinks.map((link) => (
              <NavItem key={link.to} {...link} />
            ))}
          </>
        )}
      </nav>

      <div className="border-t border-line p-3">
        <NavLink
          to="/profile"
          className={({ isActive }) =>
            cx(
              "flex items-center gap-2.5 rounded-md px-2 py-2 transition-colors",
              isActive ? "bg-surface-muted" : "hover:bg-surface-muted"
            )
          }
        >
          <Avatar name={user.nom} size="md" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-fg">{user.nom}</span>
            <span className="block truncate text-xs text-fg-muted">{user.email}</span>
          </span>
          <UserRound className="size-4 text-fg-subtle" aria-hidden="true" />
        </NavLink>
        <div className="mt-2 flex items-center justify-between px-1">
          <ThemeToggle />
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium text-fg-muted hover:bg-surface-muted hover:text-fg"
          >
            <LogOut className="size-3.5" aria-hidden="true" />
            Déconnexion
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AppLayout() {
  const { pathname } = useLocation();
  const [menuOpenedAt, setMenuOpenedAt] = useState(null);
  const menuOpen = menuOpenedAt === pathname;
  const setMenuOpen = (open) => setMenuOpenedAt(open ? pathname : null);

  return (
    <div className="flex min-h-dvh">
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-line bg-surface lg:flex">
        <div className="flex h-14 items-center border-b border-line px-5">
          <Brand to="/dashboard" />
        </div>
        <Sidebar />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-surface/90 px-4 backdrop-blur lg:hidden">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="-ml-1 rounded-md p-1.5 text-fg-muted hover:bg-surface-muted"
            aria-label="Ouvrir le menu"
            aria-expanded={menuOpen}
          >
            <Menu className="size-5" />
          </button>
          <Brand to="/dashboard" />
        </header>

        {menuOpen && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div className="absolute inset-0 bg-black/40" onClick={() => setMenuOpen(false)} />
            <aside className="absolute inset-y-0 left-0 flex w-72 flex-col bg-surface shadow-overlay">
              <div className="flex h-14 items-center justify-between border-b border-line px-5">
                <Brand to="/dashboard" />
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-md p-1.5 text-fg-muted hover:bg-surface-muted"
                  aria-label="Fermer le menu"
                >
                  <X className="size-5" />
                </button>
              </div>
              <Sidebar />
            </aside>
          </div>
        )}

        <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
