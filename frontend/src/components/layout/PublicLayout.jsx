import { Link, Outlet } from "react-router-dom";
import { buttonClass } from "../ui/index.js";
import { homePathFor, useAuth } from "../../features/auth/authContext.js";
import ThemeToggle from "../../features/theme/ThemeToggle.jsx";
import Brand from "./Brand.jsx";

export default function PublicLayout() {
  const { user } = useAuth();

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-line bg-surface/80 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4 sm:px-6">
          <Brand />
          <nav className="ml-auto flex items-center gap-1.5" aria-label="Navigation principale">
            <ThemeToggle />
            {user ? (
              <Link to={homePathFor(user)} className={buttonClass({ size: "sm" })}>
                Mon espace
              </Link>
            ) : (
              <>
                <Link to="/login" className={buttonClass({ variant: "ghost", size: "sm" })}>
                  Connexion
                </Link>
                <Link to="/signup" className={buttonClass({ size: "sm" })}>
                  Inscription
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>
      <main className="flex flex-1 flex-col">
        <Outlet />
      </main>
      <footer className="border-t border-line">
        <div className="mx-auto max-w-6xl px-4 py-5 text-xs text-fg-subtle sm:px-6">
          UniProject — gestion de projets universitaires
        </div>
      </footer>
    </div>
  );
}
