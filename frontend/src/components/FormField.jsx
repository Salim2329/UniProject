import { fieldErrorClass, inputClass, inputErrorClass, labelClass } from "../styles.js";

export default function FormField({
  label,
  name,
  type = "text",
  value,
  onChange,
  error = "",
  autoComplete,
  placeholder,
  multiline = false,
}) {
  const hasError = error !== "";

  const commonProps = {
    id: name,
    name,
    value,
    onChange,
    placeholder,
    "aria-invalid": hasError,
    "aria-describedby": hasError ? `${name}-error` : undefined,
    className: hasError ? inputErrorClass : inputClass,
  };

  return (
    <div className="mb-4">
      <label htmlFor={name} className={labelClass}>
        {label}
      </label>

      {multiline ? (
        <textarea rows={4} {...commonProps} />
      ) : (
        <input type={type} autoComplete={autoComplete} {...commonProps} />
      )}

      {hasError && (
        <p id={`${name}-error`} className={fieldErrorClass}>
          {error}
        </p>
      )}
    </div>
  );
}