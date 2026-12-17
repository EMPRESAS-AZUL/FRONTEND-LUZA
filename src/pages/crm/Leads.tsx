import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Plus, Search, Target } from 'lucide-react'
import { LEAD_OPEN_STATUSES, LEAD_STATUS } from '../../api/labels'
import { byId, useCrm, userName } from '../../api/store'
import type { LeadStatus } from '../../api/types'
import { Avatar, Badge, Empty, PageHeader, SampleNote } from '../../components/ui'
import { formatCode, relativeDay } from '../../lib/format'

type Tab = 'open' | LeadStatus | 'all'
const TABS: { id: Tab; label: string }[] = [
  { id: 'open', label: 'Em aberto' },
  { id: 'NEW', label: 'Novos' },
  { id: 'IN_CONTACT', label: 'Em contato' },
  { id: 'QUALIFIED', label: 'Qualificados' },
  { id: 'CONVERTED', label: 'Convertidos' },
  { id: 'all', label: 'Todos' },
]

export default function Leads() {
  const data = useCrm()
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>('open')
  const [q, setQ] = useState('')
  const [owner, setOwner] = useState('')

  const count = (t: Tab) => data.leads.filter((l) => (t === 'all' ? true : t === 'open' ? LEAD_OPEN_STATUSES.includes(l.status) : l.status === t)).length

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase()
    return data.leads
      .filter((l) => (tab === 'all' ? true : tab === 'open' ? LEAD_OPEN_STATUSES.includes(l.status) : l.status === tab))
      .filter((l) => !owner || l.ownerId === owner)
      .filter((l) => !term || `${l.name} ${l.companyName ?? ''} ${l.email ?? ''} ${l.phone ?? ''} ld-${l.number}`.toLowerCase().includes(term))
      .sort((a, b) => b.receivedAt.localeCompare(a.receivedAt))
  }, [data, tab, q, owner])

  return (
    <>
      <PageHeader
        title="Leads"
        description="Contatos que chegaram e ainda não viraram clientes. Qualifique, registre o contato e converta."
        crumbs={[{ label: 'CRM', to: '/crm' }, { label: 'Leads' }]}
        actions={<Link className="btn btn-gold" to="/crm/leads/novo"><Plus /> Novo lead</Link>}
      />

      <div className="scroll-x mb-4 flex gap-2 pb-1" role="tablist" aria-label="Situação do lead">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`btn btn-sm shrink-0 ${tab === t.id ? 'bg-gold/[.12] text-ink ring-1 ring-gold/40' : 'btn-ghost text-mute'}`}
          >
            {t.label}
            <span className={`rounded-full px-1.5 text-[11.5px] ${tab === t.id ? 'bg-gold/20 text-gold' : 'bg-white/[.06]'}`}>{count(t.id)}</span>
          </button>
        ))}
      </div>

      <div className="panel overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 border-b border-line p-3">
          <label className="relative min-w-[220px] flex-1">
            <span className="sr-only">Buscar</span>
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-faint" />
            <input className="input !rounded-full !pl-10" placeholder="Buscar por nome, empresa, e-mail, telefone ou LD-101" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          <label className="w-full sm:w-[220px]">
            <span className="sr-only">Responsável</span>
            <select className="input !rounded-full" value={owner} onChange={(e) => setOwner(e.target.value)}>
              <option value="">Todos os responsáveis</option>
              {data.users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </label>
        </div>

        {rows.length === 0 ? (
          <Empty icon={Target} title="Nenhum lead encontrado">Ajuste a busca ou os filtros, ou cadastre um novo lead.</Empty>
        ) : (
          <table className="tbl">
            <thead>
              <tr>
                <th>Lead</th>
                <th>Interesse</th>
                <th>Origem</th>
                <th>Situação</th>
                <th>Responsável</th>
                <th>Chegou</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((l) => (
                <tr key={l.id} className="cursor-pointer" onClick={() => navigate(`/crm/leads/${l.id}`)}>
                  <td>
                    <span className="flex items-center gap-3">
                      <Avatar name={l.name} size={34} />
                      <span className="min-w-0">
                        <Link to={`/crm/leads/${l.id}`} className="block truncate font-bold hover:underline" onClick={(e) => e.stopPropagation()}>
                          {l.companyName ?? l.name}
                        </Link>
                        <span className="block truncate text-[12.5px] text-faint">{formatCode('LD', l.number)} · {l.companyName ? l.name : l.email}</span>
                      </span>
                    </span>
                  </td>
                  <td data-hide-sm className="max-w-[260px] truncate text-mute">{l.interest ?? '—'}</td>
                  <td data-hide-sm className="text-mute">{byId(data.sources, l.sourceId)?.name ?? '—'}</td>
                  <td><Badge tone={LEAD_STATUS[l.status].tone}>{LEAD_STATUS[l.status].label}</Badge></td>
                  <td data-hide-sm className="whitespace-nowrap text-mute">{userName(data, l.ownerId)}</td>
                  <td data-hide-sm className="whitespace-nowrap text-mute">{relativeDay(l.receivedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <SampleNote />
    </>
  )
}
