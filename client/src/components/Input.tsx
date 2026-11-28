type InputProps = {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  type?: 'text' | 'search' | 'date' | 'time'
  placeholder?: string
  required?: boolean
  autoComplete?: string
}

export function Input({
  id,
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
  required = false,
  autoComplete = 'off',
}: InputProps) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        placeholder={placeholder}
        required={required}
        autoComplete={autoComplete}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  )
}
