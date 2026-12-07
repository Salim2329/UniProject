import { ButtonLink } from "../components/ui/index.js";

export default function NotFoundPage() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-20 text-center">
      <p className="text-sm font-semibold text-accent tabular-nums">404</p>
      <h1 className="mt-2 text-xl font-semibold tracking-tight">Page introuvable</h1>
      <p className="mt-2 max-w-sm text-sm text-fg-muted">
        Cette page n'existe pas, ou vous n'avez pas accès à son contenu.
      </p>
      <ButtonLink to="/" variant="secondary" className="mt-6">
        Retour à l'accueil
      </ButtonLink>
    </div>
  );
}
