import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";
import cx from "../../lib/cx.js";

const tones = {
  info: { className: "border-accent/30 bg-accent-soft text-fg", icon: Info, iconClass: "text-accent" },
  success: { className: "border-success/30 bg-success-soft text-fg", icon: CircleCheck, iconClass: "text-success" },
  warning: { className: "border-warning/30 bg-warning-soft text-fg", icon: TriangleAlert, iconClass: "text-warning" },
  danger: { className: "border-danger/30 bg-danger-soft text-fg", icon: CircleAlert, iconClass: "text-danger" },
};

export default function Alert({ tone = "info", title, children, action, className }) {
  const { className: toneClass, icon: Icon, iconClass } = tones[tone];
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={cx("flex items-start gap-3 rounded-md border px-3.5 py-3 text-sm", toneClass, className)}
    >
      <Icon className={cx("mt-0.5 size-4 shrink-0", iconClass)} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {title && <p className="font-medium">{title}</p>}
        {children && <div className={cx(title && "mt-0.5 text-fg-muted")}>{children}</div>}
      </div>
      {action}
    </div>
  );
}
