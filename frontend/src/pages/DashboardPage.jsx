import { Link, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";
import { buttonClass, cardClass, linkClass, pageClass, titleClass } from "../styles.js";

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className={pageClass}>
      <div className={cardClass}>
        <h1 className={titleClass}>Dashboard (temporaire)</h1>
        <p>
          Connecté : {user.nom} ({user.role})
        </p>
        <p className="mt-2">
          <Link to="/admin" className={linkClass}>
            Espace admin (test du rôle)
          </Link>
        </p>
        <button onClick={handleLogout} className={buttonClass}>
          Se déconnecter
        </button>
      </div>
    </div>
  );
}