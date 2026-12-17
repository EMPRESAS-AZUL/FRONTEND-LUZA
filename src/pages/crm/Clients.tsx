import { useCallback, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Contact, Mail, MessageCircle, Phone, Search } from 'lucide-react'
import { CLIENT_STATUS, DEAL_STATUS, PERSON_TYPE, stageColor } from '../../api/labels'
import { byId, useCrm, userName } from '../../api/store'
import Drawer from '../../components/Drawer'
import RecordPanels from '../../components/RecordPanels'
import { Avatar, Badge, Dot, Empty, PageHeader, SampleNote } from '../../components/ui'
import { formatCode, formatCurrency, formatDate, formatDocument, onlyDigits } from '../../lib/format'

function ClientDetail({ id, onClose }: { id: string; onClose: () => void }) {
  const data = useCrm()
  const c = byId(data.clients, id)
  if (!c) return <Drawer title="Cliente não encontrado" onClose={onClose}><p className="text-mute">Ele pode ter sido removido.</p></Drawer>
  const deals = data.deals.filter((d) => d.clientId === c.id)
  const won = deals.filter((d) => d.status === 'WON').reduce((s, d) => s + d.value, 0)
  const origin = data.leads.find((l) => l.clientId === c.id)
  const rows: [string, string][] = [
    ['Razão social', c.name],
    [c.type === 'COMPANY' ? 'CNPJ' : 'CPF', formatDocument(c.document)],
    ['E-mail', c.email ?? '—'],
    ['Telefone', c.phone ?? '—'],
    ['Segmento', byId(data.segments, c.segmentId)?.name ?? '—'],
    ['Origem', byId(data.sources, c.sourceId)?.name ?? '—'],
    ['Responsável', userName(data, c.ownerId)],
    ['Cliente desde', formatDate(c.createdAt)],
  ]
  return (
    <Drawer
      wide
      title={c.tradeName ?? c.name}
      onClose={onClose}
      subtitle={<span className="flex flex-wrap items-center gap-2">{formatCode('CL', c.number)} · {PERSON_TYPE[c.type].label}<Badge tone={CLIENT_STATUS[c.status].tone}>{CLIENT_STATUS[c.status].label}</Badge></span>}
    >
      <div className="flex flex-wrap gap-2">
        {c.whatsapp ? <a className="btn btn-sm btn-ghost" href={`https://wa.me/55${onlyDigits(c.whatsapp)}`} target="_blank" rel="noreferrer"><MessageCircle /> WhatsApp</a> : null}
        {c.phone ? <a className="btn btn-sm btn-ghost" href={`tel:${onlyDigits(c.phone)}`}><Phone /> Ligar</a> : null}
        {c.email ? <a className="btn btn-sm btn-ghost" href={`mailto:${c.email}`}><Mail /> E-mail</a> : null}
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="panel p-5"><p className="text-[13px] text-faint">Contratado</p><p className="mt-1 text-[30px] font-bold leading-none tracking-[-0.04em] text-gold">{formatCurrency(won)}<span className="text-[14px] font-medium text-faint">/mês</span></p></div>
        <div className="panel p-5"><p className="text-[13px] text-faint">Oportunidades</p><p className="mt-1 text-[30px] font-bold leading-none tracking-[-0.04em]">{deals.length}</p></div>
      </div>
      <dl className="mt-4 grid">
        {rows.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[130px_minmax(0,1fr)] gap-3 border-t border-line-soft py-2.5 text-[14px]">
            <dt className="text-faint">{k}</dt>
            <dd className="break-words">{v}</dd>
          </div>
        ))}
        {origin ? (
          <div className="grid grid-cols-[130px_minmax(0,1fr)] gap-3 border-t border-line-soft py-2.5 text-[14px]">
            <dt className="text-faint">Lead de origem</dt>
            <dd><Link className="text-gold hover:underline" to={`/crm/leads/${origin.id}`}>{formatCode('LD', origin.number)} · {origin.name}</Link></dd>
          </div>
        ) : null}
      </dl>
      {deals.length ? (
        <ul className="mt-4 grid gap-2">
          {deals.map((d) => {
            const st = byId(data.pipeline.stages, d.stageId)
            return (
              <li key={d.id}>
                <Link to={`/crm/oportunidades?op=${d.id}`} className="k-card flex flex-wrap items-center gap-x-4 gap-y-1 p-4">
                  <span className="min-w-0 flex-1">
                    <b className="block truncate text-[14.5px]">{d.title}</b>
                    <span className="flex items-center gap-1.5 text-[12.5px] text-faint"><Dot color={stageColor(st?.color)} />{st?.name}</span>
                  </span>
                  <span className="font-bold tabular-nums">{formatCurrency(d.value)}</span>
                  <Badge tone={DEAL_STATUS[d.status].tone}>{DEAL_STATUS[d.status].label}</Badge>
                </Link>
              </li>
            )
          })}
        </ul>
      ) : null}
      <div className="mt-5"><RecordPanels link={{ clientId: c.id }} /></div>
    </Drawer>
  )
}

export default function Clients() {
  const data = useCrm()
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState('')
  const [type, setType] = useState('')
  const openId = params.get('c')
  const close = useCallback(() => setParams({}, { replace: true }), [setParams])

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase()
    return data.clients
      .filter((c) => !type || c.type === type)
      .filter((c) => !term || `${c.name} ${c.tradeName ?? ''} ${c.email ?? ''} ${c.document ?? ''} cl-${c.number}`.toLowerCase().includes(term))
      .sort((a, b) => (a.tradeName ?? a.name).localeCompare(b.tradeName ?? b.name, 'pt-BR'))
  }, [data, q, type])

  return (
    <>
      <PageHeader title="Clientes" description="Empresas e pessoas que já contrataram. Converta um lead para criar um cliente." crumbs={[{ label: 'CRM', to: '/crm' }, { label: 'Clientes' }]} />
      <div className="panel overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 border-b border-line p-3">
          <label className="relative min-w-[220px] flex-1">
            <span className="sr-only">Buscar</span>
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-faint" />
            <input className="input !rounded-full !pl-10" placeholder="Buscar por nome, e-mail, CNPJ/CPF ou CL-41" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          <label className="w-full sm:w-[200px]">
            <span className="sr-only">Tipo</span>
            <select className="input !rounded-full" value={type} onChange={(e) => setType(e.target.value)}>
              <option value="">PF e PJ</option>
              <option value="COMPANY">Pessoa jurídica</option>
              <option value="INDIVIDUAL">Pessoa física</option>
            </select>
          </label>
        </div>
        {rows.length === 0 ? (
          <Empty icon={Contact} title="Nenhum cliente encontrado">Ajuste a busca ou converta um lead qualificado.</Empty>
        ) : (
          <table className="tbl">
            <thead>
              <tr><th>Cliente</th><th>Tipo</th><th>Segmento</th><th>Contratado</th><th>Situação</th><th>Responsável</th></tr>
            </thead>
            <tbody>
              {rows.map((c) => {
                const won = data.deals.filter((d) => d.clientId === c.id && d.status === 'WON').reduce((s, d) => s + d.value, 0)
                return (
                  <tr key={c.id} className="cursor-pointer" onClick={() => setParams({ c: c.id })}>
                    <td>
                      <span className="flex items-center gap-3">
                        <Avatar name={c.tradeName ?? c.name} size={34} />
                        <span className="min-w-0">
                          <button className="block max-w-full truncate text-left font-bold hover:underline" onClick={(e) => { e.stopPropagation(); setParams({ c: c.id }) }}>{c.tradeName ?? c.name}</button>
                          <span className="block truncate text-[12.5px] text-faint">{formatCode('CL', c.number)} · {c.email}</span>
                        </span>
                      </span>
                    </td>
                    <td data-hide-sm className="text-mute">{PERSON_TYPE[c.type].short}</td>
                    <td data-hide-sm className="text-mute">{byId(data.segments, c.segmentId)?.name ?? '—'}</td>
                    <td data-hide-sm className="whitespace-nowrap font-bold tabular-nums">{won ? formatCurrency(won) : <span className="font-normal text-faint">—</span>}</td>
                    <td><Badge tone={CLIENT_STATUS[c.status].tone}>{CLIENT_STATUS[c.status].label}</Badge></td>
                    <td data-hide-sm className="whitespace-nowrap text-mute">{userName(data, c.ownerId)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
      <SampleNote />
      {openId ? <ClientDetail id={openId} onClose={close} /> : null}
    </>
  )
}
