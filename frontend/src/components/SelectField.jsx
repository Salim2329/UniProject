import { inputClass, labelClass, mutedClass } from "../styles.js";

export default function SelectField({ label, name, value, onChange, options, hint = "" }) {
  return (
    <div className="mb-4">
      <label htmlFor={name} className={labelClass}>
        {label}
      </label>
      <select id={name} name={name} value={value} onChange={onChange} className={inputClass}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {hint !== "" && <p className={`mt-1 ${mutedClass}`}>{hint}</p>}
    </div>
  );
}