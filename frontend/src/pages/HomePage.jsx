import { Link } from "react-router-dom";
import { getHomePath } from "../context/AuthContext.jsx";
import useAuth from "../hooks/useAuth.js";
import {
  contentClass,
  featureCardClass,
  primaryLinkClass,
  secondaryLinkClass,
} from "../styles.js";

const features = [
  {
    title: "Projets",
    text: "Créez des projets publics ou privés, avec description, catégorie et dates.",
  },
  {
    title: "Équipes",
    text: "Invitez vos camarades ou demandez à rejoindre un projet public.",
  },
  {
    title: "Tâches",
    text: "Répartissez le travail, fixez priorités et échéances, suivez l'avancement.",
  },
];

export default function HomePage() {
  const { user } = useAuth();

  return (
    <div className={contentClass}>
      <section className="py-12 text-center">
        <h1 className="text-4xl font-bold">UniProject</h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg">
          La plateforme collaborative des étudiants et des enseignants : créez vos
          projets universitaires, constituez vos équipes, répartissez les tâches et
          suivez l'avancement au même endroit.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {user === null ? (
            <>
              <Link to="/signup" className={primaryLinkClass}>
                Créer un compte
              </Link>
              <Link to="/login" className={secondaryLinkClass}>
                Se connecter
              </Link>
            </>
          ) : (
            <Link to={getHomePath(user)} className={primaryLinkClass}>
              Aller à mon espace
            </Link>
          )}
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {features.map((feature) => (
          <div key={feature.title} className={featureCardClass}>
            <h2 className="mb-2 text-lg font-semibold">{feature.title}</h2>
            <p className="text-sm">{feature.text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}