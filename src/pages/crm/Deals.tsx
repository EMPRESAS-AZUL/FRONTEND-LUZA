import { useCallback, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router'
import { KanbanSquare, Plus, Search, Users } from 'lucide-react'
import { DEAL_STATUS, stageColor } from '../../api/labels'
import { CURRENT_USER_ID, byId, counterpartOf, createDeal, moveDeal, useCrm, userName } from '../../api/store'
import type { DealStatus } from '../../api/types'
import Drawer from '../../components/Drawer'
import RecordPanels from '../../components/RecordPanels'
import { Avatar, Badge, Dot, Empty, Field, PageHeader, SampleNote } from '../../components/ui'
import { daysSince, formatCode, formatCurrency, formatDateOnly } from '../../lib/format'

function DealDetail({ id, onClose }: { id: string; onClose: () => void }) {
  const data = useCrm()
  const deal = byId(data.deals, id)
  if (!deal) return <Drawer title="Oportunidade não encontrada" onClose={onClose}><p className="text-mute">Ela pode ter sido removida.</p></Drawer>
  const cp = counterpartOf(data, deal)
  const stage = byId(data.pipeline.stages, deal.stageId)
  const rows: [string, ReactNode][] = [
    [cp?.kind === 'lead' ? 'Lead' : 'Cliente', cp ? <Link className="text-gold hover:underline" to={cp.kind === 'lead' ? `/crm/leads/${cp.id}` : `/crm/clientes?c=${cp.id}`}>{cp.name}</Link> : '—'],
    ['Interesse', deal.productInterest ?? '—'],
    ['Responsável', userName(data, deal.ownerId)],
    ['Probabilidade', `${deal.probability}%`],
    ['Previsão', deal.expectedCloseDate ? formatDateOnly(deal.expectedCloseDate) : '—'],
    ['Na etapa há', `${daysSince(deal.stageEnteredAt)} dias`],
  ]
  if (deal.lostReason) rows.push(['Motivo da perda', deal.lostReason])

  return (
    <Drawer
      wide
      title={deal.title}
      onClose={onClose}
      subtitle={<span className="flex flex-wrap items-center gap-2">{formatCode('OP', deal.number)}<Badge tone={DEAL_STATUS[deal.status].tone}>{DEAL_STATUS[deal.status].label}</Badge></span>}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="panel p-5">
          <p className="text-[13px] text-faint">Valor mensal</p>
          <p className="mt-1 text-[34px] font-bold leading-none tracking-[-0.04em]">{formatCurrency(deal.value)}</p>
          <p className="mt-2 text-[13px] text-mute">Ponderado: {formatCurrency((deal.value * deal.probability) / 100)}</p>
        </div>
        <label className="panel field p-5">
          <span>Etapa do funil</span>
          <span className="flex items-center gap-2">
            <Dot color={stageColor(stage?.color)} />
            <select id="op-etapa" className="input" value={deal.stageId} onChange={(e) => moveDeal(deal.id, e.target.value)}>
              {data.pipeline.stages.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </span>
        </label>
      </div>
      <dl className="mt-4 grid">
        {rows.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[130px_minmax(0,1fr)] gap-3 border-t border-line-soft py-2.5 text-[14px]">
            <dt className="text-faint">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-5"><RecordPanels link={{ dealId: deal.id }} /></div>
    </Drawer>
  )
}

function NewDeal({ leadId, onClose }: { leadId: string | null; onClose: (id?: string) => void }) {
  const data = useCrm()
  const lead = byId(data.leads, leadId)
  const [f, setF] = useState({
    title: lead ? `${lead.companyName ?? lead.name}: ` : '',
    who: lead ? `l:${lead.id}` : '',
    stageId: data.pipeline.stages[0].id,
    ownerId: lead?.ownerId ?? CURRENT_USER_ID,
    productInterest: '',
    value: '',
    expectedCloseDate: '',
  })
  const [error, setError] = useState('')
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((p) => ({ ...p, [k]: e.target.value }))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (f.title.trim().length < 3) return setError('Dê um título à oportunidade.')
    if (!f.who) return setError('Escolha o cliente ou lead.')
    const value = Number(f.value.replace(/\./g, '').replace(',', '.'))
    if (!Number.isFinite(value) || value < 0) return setError('Valor inválido.')
    const [kind, id] = f.who.split(':')
    const deal = createDeal({
      title: f.title.trim(),
      stageId: f.stageId,
      clientId: kind === 'c' ? id : null,
      leadId: kind === 'l' ? id : null,
      ownerId: f.ownerId || null,
      productInterest: f.productInterest.trim() || null,
      value,
      expectedCloseDate: f.expectedCloseDate || null,
    })
    onClose(deal.id)
  }

  const openLeads = data.leads.filter((l) => l.status !== 'CONVERTED' && l.status !== 'DISCARDED')
  return (
    <Drawer title="Nova oportunidade" subtitle="Ligada a um cliente ou, antes da conversão, a um lead." onClose={() => onClose()}>
      <form onSubmit={submit} className="grid gap-4" noValidate>
        <Field label="Título *"><input id="op-titulo" className="input" value={f.title} onChange={set('title')} autoFocus /></Field>
        <Field label="Cliente ou lead *">
          <select id="op-quem" className="input" value={f.who} onChange={set('who')}>
            <option value="">Selecione</option>
            <optgroup label="Clientes">
              {data.clients.map((c) => <option key={c.id} value={`c:${c.id}`}>{c.tradeName ?? c.name}</option>)}
            </optgroup>
            <optgroup label="Leads">
              {openLeads.map((l) => <option key={l.id} value={`l:${l.id}`}>{l.companyName ?? l.name}</option>)}
            </optgroup>
          </select>
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Valor mensal (R$)"><input id="op-valor" className="input" inputMode="decimal" value={f.value} onChange={set('value')} placeholder="1.890" /></Field>
          <Field label="Previsão de fechamento"><input id="op-previsao" className="input" type="date" value={f.expectedCloseDate} onChange={set('expectedCloseDate')} /></Field>
          <Field label="Etapa">
            <select id="op-etapa-nova" className="input" value={f.stageId} onChange={set('stageId')}>
              {data.pipeline.stages.filter((s) => s.kind === 'OPEN').map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </Field>
          <Field label="Responsável">
            <select id="op-responsavel" className="input" value={f.ownerId} onChange={set('ownerId')}>
              <option value="">Sem responsável</option>
              {data.users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </Field>
        </div>
        <Field label="Agentes de interesse"><input id="op-interesse" className="input" value={f.productInterest} onChange={set('productInterest')} placeholder="Ex.: Lia + Nina" /></Field>
        {error ? <p role="alert" className="text-[14px] text-[#ff8f85]">{error}</p> : null}
        <div className="flex gap-2.5">
          <button className="btn btn-gold">Criar oportunidade</button>
          <button type="button" className="btn btn-ghost" onClick={() => onClose()}>Cancelar</button>
        </div>
      </form>
    </Drawer>
  )
}

export default function Deals() {
  const data = useCrm()
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState('')
  const [status, setStatus] = useState<DealStatus | ''>('OPEN')
  const [stageId, setStageId] = useState('')
  const openId = params.get('op')
  const isNew = params.get('nova') === '1'
  const close = useCallback(() => setParams({}, { replace: true }), [setParams])

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase()
    return data.deals
      .filter((d) => !status || d.status === status)
      .filter((d) => !stageId || d.stageId === stageId)
      .filter((d) => !term || `${d.title} ${counterpartOf(data, d)?.name ?? ''} op-${d.number}`.toLowerCase().includes(term))
      .sort((a, b) => (a.expectedCloseDate ?? '9').localeCompare(b.expectedCloseDate ?? '9'))
  }, [data, q, status, stageId])
  const total = rows.reduce((s, d) => s + d.value, 0)

  return (
    <>
      <PageHeader
        title="Oportunidades"
        description={`${rows.length} na lista · ${formatCurrency(total)} por mês`}
        crumbs={[{ label: 'CRM', to: '/crm' }, { label: 'Oportunidades' }]}
        actions={
          <>
            <Link className="btn btn-ghost" to="/crm/pipeline"><KanbanSquare /> Ver no pipeline</Link>
            <button className="btn btn-gold" onClick={() => setParams({ nova: '1' })}><Plus /> Nova oportunidade</button>
          </>
        }
      />

      <div className="panel overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 border-b border-line p-3">
          <label className="relative min-w-[220px] flex-1">
            <span className="sr-only">Buscar</span>
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-faint" />
            <input className="input !rounded-full !pl-10" placeholder="Buscar por título, cliente, lead ou OP-201" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          <label className="w-full sm:w-[190px]">
            <span className="sr-only">Situação</span>
            <select className="input !rounded-full" value={status} onChange={(e) => setStatus(e.target.value as DealStatus | '')}>
              <option value="">Todas as situações</option>
              {Object.entries(DEAL_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </label>
          <label className="w-full sm:w-[220px]">
            <span className="sr-only">Etapa</span>
            <select className="input !rounded-full" value={stageId} onChange={(e) => setStageId(e.target.value)}>
              <option value="">Todas as etapas</option>
              {data.pipeline.stages.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </label>
        </div>
        {rows.length === 0 ? (
          <Empty icon={Users} title="Nenhuma oportunidade encontrada">Ajuste os filtros ou crie uma nova oportunidade.</Empty>
        ) : (
          <table className="tbl">
            <thead>
              <tr><th>Oportunidade</th><th>Etapa</th><th>Valor</th><th>Previsão</th><th>Responsável</th></tr>
            </thead>
            <tbody>
              {rows.map((d) => {
                const st = byId(data.pipeline.stages, d.stageId)
                const cp = counterpartOf(data, d)
                const owner = userName(data, d.ownerId)
                return (
                  <tr key={d.id} className="cursor-pointer" onClick={() => setParams({ op: d.id })}>
                    <td>
                      <button className="block max-w-full truncate text-left font-bold hover:underline" onClick={(e) => { e.stopPropagation(); setParams({ op: d.id }) }}>{d.title}</button>
                      <span className="block truncate text-[12.5px] text-faint">{formatCode('OP', d.number)}{cp ? ` · ${cp.name}${cp.kind === 'lead' ? ' (lead)' : ''}` : ''}</span>
                    </td>
                    <td data-hide-sm><span className="flex items-center gap-2 whitespace-nowrap text-mute"><Dot color={stageColor(st?.color)} />{st?.name}</span></td>
                    <td className="whitespace-nowrap text-right font-bold tabular-nums md:text-left">{formatCurrency(d.value)}</td>
                    <td data-hide-sm className="whitespace-nowrap text-mute">{d.expectedCloseDate ? formatDateOnly(d.expectedCloseDate) : '—'}</td>
                    <td data-hide-sm><span className="flex items-center gap-2 whitespace-nowrap text-mute"><Avatar name={owner} size={24} />{owner}</span></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
      <SampleNote />

      {openId ? <DealDetail id={openId} onClose={close} /> : null}
      {isNew ? <NewDeal leadId={params.get('lead')} onClose={(id) => setParams(id ? { op: id } : {}, { replace: true })} /> : null}
    </>
  )
}
