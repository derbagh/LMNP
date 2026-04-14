/**
 * Numeric input with "€" suffix.
 * Stores the raw string value to let the user type freely.
 */
export default function EuroInput({ id, value, onChange, placeholder = '0,00', ...props }) {
  return (
    <div className="relative">
      <input
        id={id}
        type="text"
        inputMode="decimal"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="form-input pr-8"
        {...props}
      />
      <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-slate-400 text-sm">
        €
      </span>
    </div>
  )
}
