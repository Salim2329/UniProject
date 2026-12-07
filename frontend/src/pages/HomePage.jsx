import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { cardClass, errorClass, linkClass, pageClass, titleClass } from "../styles.js";

export default function HomePage() {
  const [apiMessage, setApiMessage] = useState("");
  const [erreur, setErreur] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const testApi = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/auth/me");
        const json = await res.json();
        setApiMessage(`${res.status} : ${json.message}`);
      } catch (err) {
        setErreur("Impossible de joindre l'API. Le backend est-il lancé ?");
      } finally {
        setLoading(false);
      }
    };
    testApi();
  }, []);

  return (
    <div className={pageClass}>
      <div className={cardClass}>
        <h1 className={titleClass}>UniProject</h1>
        <p className="mb-4">Le frontend est initialisé.</p>

        {loading && <p>Test de l'API en cours…</p>}
        {erreur !== "" && <p className={errorClass}>{erreur}</p>}
        {apiMessage !== "" && <p>Réponse de l'API : {apiMessage}</p>}

        <p className="mt-4 flex flex-wrap gap-4">
          <Link to="/login" className={linkClass}>
            Se connecter
          </Link>
          <Link to="/signup" className={linkClass}>
            S'inscrire
          </Link>
          <Link to="/introuvable" className={linkClass}>
            Page 404
          </Link>
        </p>
      </div>
    </div>
  );
}