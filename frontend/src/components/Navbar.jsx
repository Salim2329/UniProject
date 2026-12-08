import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { apiFetch } from "../api.js";
import useAuth from "../hooks/useAuth.js";
import useTheme from "../hooks/useTheme.js";
import {
  badgeClass,
  brandClass,
  logoutButtonClass,
  navClass,
  navLinkActiveClass,
  navLinkClass,
  themeButtonClass,
} from "../styles.js";

const publicLinks = [
  { to: "/login", label: "Connexion" },
  { to: "/signup", label: "Inscription" },
];

const userLinks = [
  { to: "/dashboard", label: "Tableau de bord" },
  { to: "/projects", label: "Projets" },
  { to: "/invitations", label: "Invitations" },
];

// Visible seulement pour un utilisateur qui encadre au moins un projet
const teacherLink = { to: "/teacher", label: "Espace enseignant" };

const adminLinks = [{ to: "/admin", label: "Administration" }];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [supervisedCount, setSupervisedCount] = useState(0);

  const userId = user === null ? null : user.id;

  // Combien de projets cet utilisateur encadre-t-il ?
  useEffect(() => {
    if (userId === null) {
      setSupervisedCount(0);
      return;
    }

    let cancelled = false;

    const load = async () => {
      try {
        const json = await apiFetch("/projects/supervised");
        if (!cancelled) setSupervisedCount(json.projects.length);
      } catch (err) {
        if (!cancelled) setSupervisedCount(0);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  let links = publicLinks;
  if (user !== null) {
    links = [...userLinks];
    if (supervisedCount > 0) links = [...links, teacherLink];
    if (user.role === "admin") links = [...links, ...adminLinks];
  }

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className={navClass}>
      <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-2 px-4 py-3">
        <Link to="/" className={brandClass}>
          UniProject
        </Link>

        <div className="flex flex-wrap items-center gap-1">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => (isActive ? navLinkActiveClass : navLinkClass)}
            >
              {link.label}
            </NavLink>
          ))}
        </div>

        <div className="ml-auto flex flex-wrap items-center gap-2">
          {user !== null && <span className="text-sm">{user.nom}</span>}
          {user !== null && user.role === "admin" && <span className={badgeClass}>Admin</span>}

          <button onClick={toggleTheme} className={themeButtonClass}>
            {theme === "dark" ? "Mode clair" : "Mode sombre"}
          </button>

          {user !== null && (
            <button onClick={handleLogout} className={logoutButtonClass}>
              Déconnexion
            </button>
          )}
        </div>
      </nav>
    </header>
  );
}