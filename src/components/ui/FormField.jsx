/**
 * Reusable form field wrapper.
 * Props:
 *   label      - visible label text
 *   htmlFor    - id of the input
 *   required   - shows asterisk
 *   helpText   - small hint below the input
 *   children   - the actual input/select element
 *   error      - error message string
 */
export default function FormField({ label, htmlFor, required, helpText, children, error }) {
  return (
    <div>
      {label && (
        <label htmlFor={htmlFor} className="form-label">
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}
      {children}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      {helpText && !error && <p className="help-text">{helpText}</p>}
    </div>
  )
}
