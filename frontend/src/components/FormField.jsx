import { fieldErrorClass, inputClass, inputErrorClass, labelClass } from "../styles.js";

export default function FormField({
  label,
  name,
  type = "text",
  value,
  onChange,
  error = "",
  autoComplete,
}) {
  const hasError = error !== "";

  return (
    <div className="mb-4">
      <label htmlFor={name} className={labelClass}>
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        aria-invalid={hasError}
        aria-describedby={hasError ? `${name}-error` : undefined}
        className={hasError ? inputErrorClass : inputClass}
      />
      {hasError && (
        <p id={`${name}-error`} className={fieldErrorClass}>
          {error}
        </p>
      )}
    </div>
  );
}