import { useId } from "react";
import cx from "../../lib/cx.js";

const control =
  "rounded-md border bg-surface px-3 text-fg shadow-xs transition-colors placeholder:text-fg-subtle focus:border-accent focus:ring-2 focus:ring-accent/20 focus:outline-none disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-fg-muted";

const controlClass = (invalid, className) =>
  cx(control, invalid ? "border-danger" : "border-line-strong", className);

export function Field({ label, hint, error, required, children, className }) {
  const id = useId();
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div className={cx("flex flex-col gap-1.5", className)}>
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-fg">
          {label}
          {required && <span className="ml-0.5 text-danger" aria-hidden="true">*</span>}
        </label>
      )}
      {children({ id, "aria-describedby": describedBy, "aria-invalid": error ? true : undefined })}
      {error ? (
        <p id={`${id}-error`} className="text-xs text-danger">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="text-xs text-fg-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

const heights = { sm: "h-8 text-xs", md: "h-9 text-sm" };

export function Input({ invalid, size = "md", className, ...props }) {
  return <input className={controlClass(invalid, cx(heights[size], className))} {...props} />;
}

export function Textarea({ invalid, className, rows = 4, ...props }) {
  return <textarea rows={rows} className={controlClass(invalid, cx("py-2 text-sm", className))} {...props} />;
}

export function Select({ invalid, size = "md", options, placeholder, className, ...props }) {
  return (
    <select className={controlClass(invalid, cx(heights[size], "pr-8", className))} {...props}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

export function TextField({ label, hint, error, required, className, ...props }) {
  return (
    <Field label={label} hint={hint} error={error} required={required} className={className}>
      {(a11y) => <Input invalid={Boolean(error)} className="w-full" required={required} {...a11y} {...props} />}
    </Field>
  );
}

export function TextareaField({ label, hint, error, required, className, ...props }) {
  return (
    <Field label={label} hint={hint} error={error} required={required} className={className}>
      {(a11y) => <Textarea invalid={Boolean(error)} className="w-full" required={required} {...a11y} {...props} />}
    </Field>
  );
}

export function SelectField({ label, hint, error, required, className, ...props }) {
  return (
    <Field label={label} hint={hint} error={error} required={required} className={className}>
      {(a11y) => <Select invalid={Boolean(error)} className="w-full" required={required} {...a11y} {...props} />}
    </Field>
  );
}
