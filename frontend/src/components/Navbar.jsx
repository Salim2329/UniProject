import { Link, NavLink, useNavigate } from "react-router-dom";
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

// Les prochaines étapes ajouteront ici : l'espace enseignant.
const userLinks = [
  { to: "/dashboard", label: "Tableau de bord" },
  { to: "/projects", label: "Projets" },
  { to: "/invitations", label: "Invitations" },
];

const adminLinks = [{ to: "/admin", label: "Administration" }];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  let links = publicLinks;
  if (user !== null) {
    links = user.role === "admin" ? [...userLinks, ...adminLinks] : userLinks;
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