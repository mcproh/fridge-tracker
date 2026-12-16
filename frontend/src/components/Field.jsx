// Универсальное текстовое поле с подписью и передачей событий родительской форме.
export default function Field({
  label,
  name,
  value,
  onChange,
  type = 'text',
  className,
  autoComplete,
  ...rest
}) {
  return (
    <label className={className}>
      {label}
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        {...rest}
      />
    </label>
  )
}
