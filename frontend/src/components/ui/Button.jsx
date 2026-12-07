import { Link } from "react-router-dom";
import { buttonClass } from "./buttonClass.js";
import Spinner from "./Spinner.jsx";

export default function Button({
  variant,
  size,
  loading = false,
  icon: Icon,
  className,
  children,
  type = "button",
  disabled,
  ...props
}) {
  return (
    <button
      type={type}
      className={buttonClass({ variant, size, className })}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Spinner size="sm" /> : Icon && <Icon className="size-4" aria-hidden="true" />}
      {children}
    </button>
  );
}

export function ButtonLink({ variant, size, icon: Icon, className, children, ...props }) {
  return (
    <Link className={buttonClass({ variant, size, className })} {...props}>
      {Icon && <Icon className="size-4" aria-hidden="true" />}
      {children}
    </Link>
  );
}
