import { useId } from 'react'

// Logo de CompaBook: una C abierta en naranja que abraza a dos amigos en silueta,
// uno con el brazo sobre el hombro del otro (aprobado por Seven, 12/2026).
// Las siluetas toman el color del texto (`currentColor`).
export default function Logo({ size = 36, className }: { size?: number; className?: string }) {
  const gradient = useId()
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id={gradient} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--ember)" />
          <stop offset="1" stopColor="var(--accent)" />
        </linearGradient>
      </defs>
      <path d="M50 16 A24 24 0 1 0 50 48" fill="none" stroke={`url(#${gradient})`} strokeWidth="9" strokeLinecap="round" />
      <g fill="currentColor">
        <circle cx="28" cy="25" r="4.6" />
        <rect x="22" y="31" width="12" height="18" rx="6" />
        <circle cx="39.5" cy="28" r="4.2" />
        <rect x="34" y="34" width="11" height="15" rx="5.5" />
      </g>
      <path d="M29 37 Q36 31 43 36.5" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M33.2 34.2 Q36 32.6 38.6 33.4" fill="none" stroke="var(--bg-canvas)" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}
