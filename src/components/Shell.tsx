import { useEffect, useState, type ReactNode } from 'react'
import { NavLink, useLocation } from 'react-router'
import { Bot, CalendarCheck, Contact, Gauge, Headset, KanbanSquare, Menu, MessageCircle, Sparkles, Target, Users, X } from 'lucide-react'
import Logo from './Logo'
import { Avatar } from './ui'
import { CURRENT_USER_ID, useCrm, userName } from '../api/store'

const CRM_NAV = [
  { to: '/crm', label: 'Visão geral', icon: Gauge, end: true },
  { to: '/crm/pipeline', label: 'Pipeline', icon: KanbanSquare },
  { to: '/crm/leads', label: 'Leads', icon: Target },
  { to: '/crm/clientes', label: 'Clientes', icon: Contact },
  { to: '/crm/oportunidades', label: 'Oportunidades', icon: Users },
  { to: '/crm/atividades', label: 'Atividades', icon: CalendarCheck },
]

/** Módulos que o backend já tem e que ainda não foram trazidos para este frontend. */
const NEXT_NAV = [
  { label: 'Agentes', icon: Bot },
  { label: 'IA', icon: Sparkles },
  { label: 'WhatsApp', icon: MessageCircle },
  { label: 'Suporte', icon: Headset },
]

function Nav({ onNavigate }: { onNavigate?: () => void }) {
  const data = useCrm()
  const me = userName(data, CURRENT_USER_ID)
  return (
    <div className="flex h-full flex-col">
      <div className="px-5 pb-6 pt-6">
        <Logo subtitle="CRM" />
      </div>
      <nav aria-label="CRM" className="grid gap-1 px-3">
        <p className="px-3 pb-2 text-[12px] font-medium text-faint">CRM</p>
        {CRM_NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `group flex min-h-[42px] items-center gap-3 rounded-xl px-3 text-[14.5px] font-medium transition-colors ${
                isActive ? 'bg-gold/[.1] text-ink' : 'text-mute hover:bg-white/[.04] hover:text-ink'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={18} strokeWidth={1.8} className={isActive ? 'text-gold' : ''} />
                {label}
                {isActive ? <span aria-hidden="true" className="ml-auto h-1.5 w-1.5 rounded-full bg-gold shadow-[0_0_10px_2px_rgba(95,191,110,.6)]" /> : null}
              </>
            )}
          </NavLink>
        ))}
        <p className="mt-6 px-3 pb-2 text-[12px] font-medium text-faint">Em seguida</p>
        {NEXT_NAV.map(({ label, icon: Icon }) => (
          <span key={label} className="flex min-h-[38px] items-center gap-3 rounded-xl px-3 text-[14px] text-faint/70" title="Ainda não trazido para este frontend">
            <Icon size={17} strokeWidth={1.7} />
            {label}
          </span>
        ))}
      </nav>
      <div className="mt-auto flex items-center gap-3 border-t border-line px-5 py-4">
        <Avatar name={me} size={34} />
        <div className="leading-tight">
          <p className="text-[14px] font-bold">{me}</p>
          <p className="text-[12px] text-faint">Comercial</p>
        </div>
      </div>
    </div>
  )
}

export default function Shell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => window.scrollTo(0, 0), [pathname])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [open])

  return (
    <div className="glow min-h-svh">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-gold focus:px-4 focus:py-2 focus:text-night">
        Pular para o conteúdo
      </a>

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] border-r border-line bg-night/80 backdrop-blur-xl lg:block">
        <Nav />
      </aside>

      <div className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-night/85 px-4 backdrop-blur-xl lg:hidden">
        <Logo subtitle="CRM" />
        <button className="grid h-11 w-11 place-items-center rounded-full border border-line" onClick={() => setOpen(true)} aria-label="Abrir menu">
          <Menu size={20} />
        </button>
      </div>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button className="absolute inset-0 bg-black/60" aria-label="Fechar menu" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-[min(300px,86vw)] border-r border-line bg-panel">
            <button className="absolute right-3 top-5 grid h-10 w-10 place-items-center rounded-full text-mute hover:text-ink" onClick={() => setOpen(false)} aria-label="Fechar menu">
              <X size={20} />
            </button>
            <Nav onNavigate={() => setOpen(false)} />
          </div>
        </div>
      ) : null}

      <main id="conteudo" className="lg:pl-[248px]">
        <div className="mx-auto w-full max-w-[1400px] px-4 py-8 md:px-8 md:py-10">{children}</div>
      </main>
    </div>
  )
}
