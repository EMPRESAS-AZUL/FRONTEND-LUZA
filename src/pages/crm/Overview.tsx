import { Link } from 'react-router'
import { ArrowRight, Plus } from 'lucide-react'
import { ACTIVITY_TYPE, LEAD_OPEN_STATUSES, LEAD_STATUS, stageColor } from '../../api/labels'
import { byId, counterpartOf, useCrm, userName } from '../../api/store'
import { Avatar, Badge, Dot, PageHeader, SampleNote, Stat } from '../../components/ui'
import { formatCurrency, formatNumber, formatTime, relativeDay, todayKey } from '../../lib/format'

export default function Overview() {
  const data = useCrm()
  const { stages } = data.pipeline
  const openStages = stages.filter((s) => s.kind === 'OPEN')
  const openDeals = data.deals.filter((d) => d.status === 'OPEN')
  const openTotal = openDeals.reduce((s, d) => s + d.value, 0)
  const weighted = openDeals.reduce((s, d) => s + (d.value * d.probability) / 100, 0)
  const openLeads = data.leads.filter((l) => LEAD_OPEN_STATUSES.includes(l.status))
  const newToday = data.leads.filter((l) => todayKey(new Date(l.receivedAt)) === todayKey()).length
  const pending = data.activities.filter((a) => a.status === 'PENDING' && a.dueAt)
  const late = pending.filter((a) => new Date(a.dueAt!).getTime() < Date.now() && todayKey(new Date(a.dueAt!)) !== todayKey())
  const today = pending.filter((a) => todayKey(new Date(a.dueAt!)) === todayKey())
  const won = data.deals.filter((d) => d.status === 'WON')

  const funnel = openStages.map((s) => {
    const deals = openDeals.filter((d) => d.stageId === s.id)
    return { stage: s, count: deals.length, total: deals.reduce((a, d) => a + d.value, 0) }
  })
  const maxTotal = Math.max(1, ...funnel.map((f) => f.total))

  const upcoming = [...pending].sort((a, b) => a.dueAt!.localeCompare(b.dueAt!)).slice(0, 6)
  const recentLeads = [...openLeads].sort((a, b) => b.receivedAt.localeCompare(a.receivedAt)).slice(0, 5)

  return (
    <>
      <PageHeader
        title={`${formatCurrency(openTotal)} em negociação`}
        description={`${formatNumber(openDeals.length)} oportunidades abertas no ${data.pipeline.name.toLowerCase()}. Previsão ponderada pela probabilidade de cada etapa: ${formatCurrency(weighted)}.`}
        crumbs={[{ label: 'CRM' }, { label: 'Visão geral' }]}
        actions={
          <>
            <Link className="btn btn-ghost" to="/crm/pipeline">Abrir pipeline</Link>
            <Link className="btn btn-gold" to="/crm/leads/novo"><Plus /> Novo lead</Link>
          </>
        }
      />

      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4" aria-label="Indicadores">
        <Stat label="Leads em aberto" value={formatNumber(openLeads.length)} hint={newToday ? `${newToday} chegaram hoje` : 'Nenhum novo hoje'} />
        <Stat label="Previsão ponderada" value={formatCurrency(weighted)} hint="Valor × probabilidade da etapa" accent />
        <Stat label="Atividades para hoje" value={formatNumber(today.length)} hint={late.length ? <span className="text-amber">{late.length} atrasadas</span> : 'Nada atrasado'} />
        <Stat label="Negócios ganhos" value={formatNumber(won.length)} hint={formatCurrency(won.reduce((s, d) => s + d.value, 0)) + ' por mês'} />
      </section>

      <div className="mt-3 grid gap-3 xl:grid-cols-[1.35fr_1fr]">
        <section className="panel p-5 md:p-6" aria-labelledby="funil">
          <div className="flex items-center justify-between gap-4">
            <h2 id="funil" className="text-[18px] font-bold tracking-[-0.02em]">Funil por etapa</h2>
            <Link to="/crm/pipeline" className="flex items-center gap-1 text-[13.5px] font-bold text-gold hover:underline">Pipeline <ArrowRight size={15} /></Link>
          </div>
          <ol className="mt-5 grid gap-3.5">
            {funnel.map(({ stage, count, total }) => (
              <li key={stage.id} className="grid grid-cols-[minmax(0,150px)_minmax(0,1fr)_auto] items-center gap-3 text-[14px] max-sm:grid-cols-[minmax(0,1fr)_auto]">
                <span className="flex items-center gap-2 truncate text-mute"><Dot color={stageColor(stage.color)} />{stage.name}</span>
                <span className="h-7 overflow-hidden rounded-full bg-white/[.04] max-sm:col-span-2 max-sm:row-start-2">
                  <span
                    className="flex h-full items-center rounded-full pl-3 text-[12px] font-bold text-night transition-[width] duration-700"
                    style={{ width: `${Math.max(count ? 8 : 0, (total / maxTotal) * 100)}%`, background: stageColor(stage.color) }}
                  >
                    {count || ''}
                  </span>
                </span>
                <span className="text-right font-bold tabular-nums">{formatCurrency(total)}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="panel p-5 md:p-6" aria-labelledby="agenda">
          <div className="flex items-center justify-between gap-4">
            <h2 id="agenda" className="text-[18px] font-bold tracking-[-0.02em]">Próximas atividades</h2>
            <Link to="/crm/atividades" className="flex items-center gap-1 text-[13.5px] font-bold text-gold hover:underline">Todas <ArrowRight size={15} /></Link>
          </div>
          <ul className="mt-4 grid">
            {upcoming.map((a) => {
              const isLate = late.includes(a)
              const deal = byId(data.deals, a.dealId)
              const who = deal ? counterpartOf(data, deal)?.name : byId(data.leads, a.leadId)?.name ?? byId(data.clients, a.clientId)?.tradeName
              return (
                <li key={a.id} className="flex items-start gap-3 border-t border-line-soft py-3 first:border-0">
                  <span className={`mt-0.5 w-[62px] shrink-0 text-[12.5px] font-bold ${isLate ? 'text-amber' : 'text-gold'}`}>
                    {relativeDay(a.dueAt!)}
                    <span className="block font-medium text-faint">{formatTime(a.dueAt!)}</span>
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[14.5px] font-medium">{a.subject}</span>
                    <span className="block truncate text-[13px] text-faint">{ACTIVITY_TYPE[a.type].label}{who ? ` · ${who}` : ''}</span>
                  </span>
                </li>
              )
            })}
          </ul>
        </section>
      </div>

      <section className="panel mt-3 p-5 md:p-6" aria-labelledby="recentes">
        <div className="flex items-center justify-between gap-4">
          <h2 id="recentes" className="text-[18px] font-bold tracking-[-0.02em]">Leads mais recentes</h2>
          <Link to="/crm/leads" className="flex items-center gap-1 text-[13.5px] font-bold text-gold hover:underline">Ver leads <ArrowRight size={15} /></Link>
        </div>
        <ul className="mt-4 grid gap-2 md:grid-cols-2 xl:grid-cols-5">
          {recentLeads.map((l) => (
            <li key={l.id}>
              <Link to={`/crm/leads/${l.id}`} className="k-card flex h-full flex-col gap-2 p-4">
                <span className="flex items-center gap-2.5">
                  <Avatar name={l.name} />
                  <span className="min-w-0">
                    <b className="block truncate text-[14px]">{l.companyName ?? l.name}</b>
                    <span className="block truncate text-[12.5px] text-faint">{l.name}</span>
                  </span>
                </span>
                <span className="line-clamp-2 text-[13px] text-mute">{l.interest}</span>
                <span className="mt-auto flex items-center justify-between gap-2 pt-1">
                  <Badge tone={LEAD_STATUS[l.status].tone}>{LEAD_STATUS[l.status].label}</Badge>
                  <span className="truncate text-[12px] text-faint">{relativeDay(l.receivedAt)} · {userName(data, l.ownerId).split(' ')[0]}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <SampleNote />
    </>
  )
}
