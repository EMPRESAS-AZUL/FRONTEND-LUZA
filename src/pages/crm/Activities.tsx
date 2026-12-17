import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { CalendarCheck, Check } from 'lucide-react'
import { ACTIVITY_STATUS, ACTIVITY_TYPE } from '../../api/labels'
import { byId, setActivityDone, useCrm, userName } from '../../api/store'
import type { Activity } from '../../api/types'
import { Badge, Empty, PageHeader, SampleNote } from '../../components/ui'
import { formatTime, relativeDay, todayKey } from '../../lib/format'

type Group = { id: string; label: string; items: Activity[]; tone?: 'late' }

export default function Activities() {
  const data = useCrm()
  const [view, setView] = useState<'pending' | 'done' | 'all'>('pending')
  const [owner, setOwner] = useState('')

  const groups = useMemo<Group[]>(() => {
    const list = data.activities
      .filter((a) => (view === 'all' ? true : view === 'pending' ? a.status === 'PENDING' : a.status !== 'PENDING'))
      .filter((a) => !owner || a.ownerId === owner)
      .sort((a, b) => (a.dueAt ?? '9').localeCompare(b.dueAt ?? '9'))
    if (view !== 'pending') return [{ id: 'all', label: view === 'done' ? 'Concluídas e canceladas' : 'Todas', items: view === 'done' ? list.reverse() : list }]
    const today = todayKey()
    const late: Activity[] = [], now: Activity[] = [], next: Activity[] = [], none: Activity[] = []
    for (const a of list) {
      if (!a.dueAt) none.push(a)
      else if (todayKey(new Date(a.dueAt)) === today) now.push(a)
      else if (a.dueAt < new Date().toISOString()) late.push(a)
      else next.push(a)
    }
    return [
      { id: 'late', label: 'Atrasadas', items: late, tone: 'late' as const },
      { id: 'today', label: 'Hoje', items: now },
      { id: 'next', label: 'Próximas', items: next },
      { id: 'none', label: 'Sem data', items: none },
    ].filter((g) => g.items.length)
  }, [data, view, owner])

  const where = (a: Activity) => {
    const lead = byId(data.leads, a.leadId)
    const client = byId(data.clients, a.clientId)
    const deal = byId(data.deals, a.dealId)
    if (deal) return { to: `/crm/oportunidades?op=${deal.id}`, label: deal.title }
    if (lead) return { to: `/crm/leads/${lead.id}`, label: lead.companyName ?? lead.name }
    if (client) return { to: `/crm/clientes?c=${client.id}`, label: client.tradeName ?? client.name }
    return null
  }

  return (
    <>
      <PageHeader title="Atividades" description="Ligações, reuniões, e-mails e tarefas do time comercial." crumbs={[{ label: 'CRM', to: '/crm' }, { label: 'Atividades' }]} />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {([['pending', 'Pendentes'], ['done', 'Concluídas'], ['all', 'Todas']] as const).map(([id, label]) => (
          <button key={id} aria-pressed={view === id} onClick={() => setView(id)} className={`btn btn-sm ${view === id ? 'bg-gold/[.12] text-ink ring-1 ring-gold/40' : 'btn-ghost text-mute'}`}>{label}</button>
        ))}
        <label className="ml-auto w-full sm:w-[220px]">
          <span className="sr-only">Responsável</span>
          <select className="input !rounded-full" value={owner} onChange={(e) => setOwner(e.target.value)}>
            <option value="">Todos os responsáveis</option>
            {data.users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </label>
      </div>

      {groups.length === 0 ? (
        <div className="panel"><Empty icon={CalendarCheck} title="Nada por aqui">Nenhuma atividade com estes filtros.</Empty></div>
      ) : (
        <div className="grid gap-3">
          {groups.map((g) => (
            <section key={g.id} className="panel p-2 md:p-3" aria-labelledby={`g-${g.id}`}>
              <h2 id={`g-${g.id}`} className={`flex items-center gap-2 px-3 pb-1 pt-2 text-[15px] font-bold ${g.tone === 'late' ? 'text-amber' : ''}`}>
                {g.label}<span className="rounded-full bg-white/[.06] px-2 text-[12px] text-mute">{g.items.length}</span>
              </h2>
              <ul>
                {g.items.map((a) => {
                  const done = a.status === 'DONE'
                  const w = where(a)
                  return (
                    <li key={a.id} className="flex items-center gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-white/[.025]">
                      <button
                        onClick={() => setActivityDone(a.id, !done)}
                        disabled={a.status === 'CANCELED'}
                        aria-label={done ? `Reabrir ${a.subject}` : `Concluir ${a.subject}`}
                        aria-pressed={done}
                        className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border transition-colors ${done ? 'border-gold bg-gold text-night' : 'border-white/25 hover:border-gold'}`}
                      >
                        {done ? <Check size={15} strokeWidth={3} /> : null}
                      </button>
                      <span className="min-w-0 flex-1">
                        <span className={`block truncate text-[15px] font-medium ${done ? 'text-faint line-through' : ''}`}>{a.subject}</span>
                        <span className="block truncate text-[13px] text-faint">
                          {ACTIVITY_TYPE[a.type].label}
                          {w ? <> · <Link className="text-mute hover:text-gold hover:underline" to={w.to}>{w.label}</Link></> : null}
                          {' · '}{userName(data, a.ownerId)}
                        </span>
                      </span>
                      {a.status !== 'PENDING' ? <Badge tone={ACTIVITY_STATUS[a.status].tone}>{ACTIVITY_STATUS[a.status].label}</Badge> : null}
                      {a.dueAt ? (
                        <span className={`hidden w-[96px] shrink-0 text-right text-[13px] sm:block ${g.tone === 'late' ? 'font-bold text-amber' : 'text-mute'}`}>
                          {relativeDay(a.dueAt)}<span className="block text-faint">{formatTime(a.dueAt)}</span>
                        </span>
                      ) : null}
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
      <SampleNote />
    </>
  )
}
