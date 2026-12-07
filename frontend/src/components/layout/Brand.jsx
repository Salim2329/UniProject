import { Link } from "react-router-dom";

export function BrandMark({ className = "size-7" }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="7" className="fill-accent" />
      <path
        d="M10 9v8.5a6 6 0 0 0 12 0V9"
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
        className="stroke-accent-fg"
      />
      <path d="M8 24h16" strokeWidth="2.5" strokeLinecap="round" className="stroke-accent-fg/70" />
    </svg>
  );
}

export default function Brand({ to = "/" }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5 font-semibold tracking-tight text-fg">
      <BrandMark />
      <span>UniProject</span>
    </Link>
  );
}
