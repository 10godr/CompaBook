import { useId } from 'react'

interface Option<T extends string> {
  value: T
  label: string
}

interface Props<T extends string> {
  label: string
  /** Oculta la etiqueta (cuando ya hay una visible al lado, enlazada con labelledBy). */
  labelledBy?: string
  value: T
  options: Option<T>[]
  onChange: (value: T) => void
  small?: boolean
}

// Selector segmentado de vidrio (design.md §8): sustituye al <select> nativo, que en el iPhone
// abre la rueda del sistema. Son radios nativos, así que el teclado y los lectores funcionan solos.
export default function Segmented<T extends string>({ label, labelledBy, value, options, onChange, small }: Props<T>) {
  const name = useId()
  const index = Math.max(0, options.findIndex((option) => option.value === value))

  return (
    <div
      role="radiogroup"
      aria-label={labelledBy ? undefined : label}
      aria-labelledby={labelledBy}
      className={`segmented${small ? ' segmented-small' : ''}`}
      style={{ '--count': options.length, '--index': index } as React.CSSProperties}
    >
      <span className="segmented-thumb" aria-hidden="true" />
      {options.map((option) => (
        <label key={option.value} className="segmented-option">
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
          />
          <span>{option.label}</span>
        </label>
      ))}
    </div>
  )
}
