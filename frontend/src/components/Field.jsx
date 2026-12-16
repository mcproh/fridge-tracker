// MUI TextField переиспользуется в login/register и обеих рабочих формах.
// Родитель контролирует value и получает change-событие через onChange.
import TextField from '@mui/material/TextField'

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
    <TextField
      className={className}
      label={label}
      name={name}
      value={value}
      onChange={onChange}
      type={type}
      size="small"
      autoComplete={autoComplete}
      {...rest}
    />
  )
}
