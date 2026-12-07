import cx from "../../lib/cx.js";

const tones = {
  neutral: "bg-surface-muted text-fg-muted ring-line-strong/60",
  accent: "bg-accent-soft text-accent ring-accent/25",
  success: "bg-success-soft text-success ring-success/25",
  warning: "bg-warning-soft text-warning ring-warning/25",
  danger: "bg-danger-soft text-danger ring-danger/25",
};

export default function Badge({ tone = "neutral", className, children }) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1 rounded-sm px-1.5 py-0.5 text-2xs font-medium whitespace-nowrap ring-1 ring-inset",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export function LabelBadge({ map, value }) {
  const entry = map[value];
  if (!entry) return null;
  return <Badge tone={entry.tone}>{entry.label}</Badge>;
}
