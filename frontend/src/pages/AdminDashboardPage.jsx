import { Link } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";
import { cardClass, linkClass, pageClass, titleClass } from "../styles.js";

export default function AdminDashboardPage() {
  const { user } = useAuth();

  return (
    <div className={pageClass}>
      <div className={cardClass}>
        <h1 className={titleClass}>Espace admin (temporaire)</h1>
        <p className="mb-4">Bienvenue {user.nom}.</p>
        <Link to="/dashboard" className={linkClass}>
          Retour au dashboard
        </Link>
      </div>
    </div>
  );
}