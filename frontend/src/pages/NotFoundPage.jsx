import { Link } from "react-router-dom";
import { cardClass, linkClass, pageClass, titleClass } from "../styles.js";

export default function NotFoundPage() {
  return (
    <div className={pageClass}>
      <div className={cardClass}>
        <h1 className={titleClass}>404</h1>
        <p className="mb-4">Cette page n'existe pas.</p>
        <Link to="/" className={linkClass}>
          Retour à l'accueil
        </Link>
      </div>
    </div>
  );
}