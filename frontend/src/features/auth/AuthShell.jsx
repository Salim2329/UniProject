import { Link } from "react-router-dom";
import Card from "../../components/ui/Card.jsx";

export default function AuthShell({ title, description, footer, children }) {
  return (
    <div className="flex flex-1 items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-1 text-sm text-fg-muted">{description}</p>
        </div>
        <Card className="p-6">{children}</Card>
        <p className="mt-5 text-center text-sm text-fg-muted">{footer}</p>
      </div>
    </div>
  );
}

export function AuthLink({ to, children }) {
  return (
    <Link to={to} className="font-medium text-accent hover:underline">
      {children}
    </Link>
  );
}
