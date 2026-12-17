import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { LucideIcon } from 'lucide-react'
import type { Tone } from '../api/labels'
import { initials } from '../lib/format'

const TONES: Record<Tone, string> = {
  info: 'bg-blue/15 text-[#8db6ff]',
  gold: 'bg-gold/15 text-gold',
  success: 'bg-gold/15 text-gold',
  neutral: 'bg-white/[.07] text-mute',
  danger: 'bg-red/15 text-[#ff8f85]',
  warning: 'bg-amber/15 text-amber',
}

export function Badge({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) {
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-[12px] font-bold ${TONES[tone]}`}>{children}</span>
}

export function Dot({ color }: { color: string }) {
  return <span aria-hidden="true" className="inline-block h-2 w-2 shrink-0 rounded-full" style={{ background: color, boxShadow: `0 0 10px ${color}66` }} />
}

const AVATAR_COLORS = ['#5fbf6e', '#4c8dff', '#a78bfa', '#f28ab3', '#ff8a3d', '#3fd6bf']
export function Avatar({ name, size = 28 }: { name: string; size?: number }) {
  const color = AVATAR_COLORS[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR_COLORS.length]
  return (
    <span
      aria-hidden="true"
      className="inline-grid shrink-0 place-items-center rounded-full font-bold"
      style={{ width: size, height: size, fontSize: size * 0.38, background: `${color}26`, color, boxShadow: `inset 0 0 0 1px ${color}40` }}
    >
      {initials(name)}
    </span>
  )
}

export function PageHeader({ title, description, crumbs, actions }: { title: string; description?: ReactNode; crumbs?: { label: string; to?: string }[]; actions?: ReactNode }) {
  return (
    <header className="mb-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div>
        {crumbs ? (
          <nav aria-label="Trilha" className="mb-2 flex flex-wrap items-center gap-1.5 text-[13px] text-faint">
            {crumbs.map((c, i) => (
              <span key={c.label} className="flex items-center gap-1.5">
                {i > 0 ? <span aria-hidden="true">/</span> : null}
                {c.to ? <Link className="hover:text-ink" to={c.to}>{c.label}</Link> : <span>{c.label}</span>}
              </span>
            ))}
          </nav>
        ) : null}
        <h1 className="display text-[clamp(30px,3.6vw,44px)]">{title}</h1>
        {description ? <p className="mt-2 text-[15px] text-mute">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2.5">{actions}</div> : null}
    </header>
  )
}

export function Empty({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children?: ReactNode }) {
  return (
    <div className="grid place-items-center gap-3 px-6 py-16 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-full bg-gold/10 text-gold"><Icon size={22} strokeWidth={1.7} /></span>
      <p className="text-[17px] font-bold">{title}</p>
      {children ? <div className="max-w-[44ch] text-[14px] text-mute">{children}</div> : null}
    </div>
  )
}

export function Stat({ label, value, hint, accent = false }: { label: string; value: ReactNode; hint?: ReactNode; accent?: boolean }) {
  return (
    <div className="panel p-5">
      <p className="text-[13px] text-faint">{label}</p>
      <p className={`mt-2 text-[clamp(28px,2.6vw,36px)] font-bold leading-none tracking-[-0.04em] ${accent ? 'text-gold' : ''}`}>{value}</p>
      {hint ? <p className="mt-2 text-[13px] text-mute">{hint}</p> : null}
    </div>
  )
}

export function Field({ label, children, className = '' }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={`field ${className}`}>
      <span>{label}</span>
      {children}
    </label>
  )
}

export function SampleNote() {
  return <p className="mt-10 text-[12.5px] text-faint">Dados de exemplo para a prévia. As telas passam a usar o banco do backend quando a API HTTP estiver disponível.</p>
}
