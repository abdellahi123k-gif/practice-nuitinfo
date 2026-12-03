import type { ReactNode } from 'react'

export function PageTitle({ children, lead }: { children: ReactNode; lead?: ReactNode }) {
  return (
    <header className="mb-6">
      <h1 id="page-title" tabIndex={-1} className="text-3xl font-bold text-[#1E2A1F] outline-none">
        {children}
      </h1>
      {lead && <p className="mt-2 max-w-prose text-[#4A5548]">{lead}</p>}
    </header>
  )
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-[#D8CFB9] bg-[#FFFDF7] p-5 ${className}`}>
      {children}
    </section>
  )
}

/** La palissade du village : un pieu par point gagné ou par action réalisée. */
export function Palissade({
  filled,
  total,
  label,
}: {
  filled: number
  total: number
  label: string
}) {
  const w = 22
  return (
    <svg
      viewBox={`0 0 ${total * w + 10} 90`}
      className="h-24 w-full max-w-md"
      role="img"
      aria-label={`${label} : ${filled} sur ${total}`}
    >
      <rect x="0" y="80" width={total * w + 10} height="10" rx="3" fill="#B7A57E" />
      {Array.from({ length: total }, (_, i) => {
        const on = i < filled
        const x = 5 + i * w
        return (
          <path
            key={i}
            d={`M${x + 2} 82 V30 L${x + w / 2} 14 L${x + w - 2} 30 V82 Z`}
            fill={on ? '#8A5A2B' : 'none'}
            stroke={on ? '#5C3A18' : '#9C927C'}
            strokeWidth="2"
            strokeDasharray={on ? undefined : '4 3'}
          />
        )
      })}
    </svg>
  )
}
