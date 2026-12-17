import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ArrowRightLeft, Mail, MessageCircle, Phone, Plus, Target } from 'lucide-react'
import { DEAL_STATUS, LEAD_EDITABLE_STATUSES, LEAD_STATUS, stageColor } from '../../api/labels'
import { byId, convertLead, updateLeadStatus, useCrm, userName } from '../../api/store'
import type { LeadStatus } from '../../api/types'
import RecordPanels from '../../components/RecordPanels'
import { Avatar, Badge, Dot, Empty, PageHeader, SampleNote } from '../../components/ui'
import { formatCode, formatCurrency, formatDate, formatTime, onlyDigits } from '../../lib/format'

export default function LeadDetail() {
  const { id } = useParams()
  const data = useCrm()
  const navigate = useNavigate()
  const lead = byId(data.leads, id)
  const [confirm, setConfirm] = useState(false)

  if (!lead) {
    return (
      <div className="panel">
        <Empty icon={Target} title="Lead não encontrado">
          <Link className="text-gold hover:underline" to="/crm/leads">Voltar para leads</Link>
        </Empty>
      </div>
    )
  }

  const deals = data.deals.filter((d) => d.leadId === lead.id)
  const client = byId(data.clients, lead.clientId)
  const converted = lead.status === 'CONVERTED'
  const info: [string, string | null][] = [
    ['Empresa', lead.companyName],
    ['E-mail', lead.email],
    ['Telefone', lead.phone],
    ['WhatsApp', lead.whatsapp],
    ['Origem', byId(data.sources, lead.sourceId)?.name ?? null],
    ['Segmento', byId(data.segments, lead.segmentId)?.name ?? null],
    ['Responsável', userName(data, lead.ownerId)],
    ['Chegou em', `${formatDate(lead.receivedAt)}, ${formatTime(lead.receivedAt)}`],
  ]

  return (
    <>
      <PageHeader
        title={lead.companyName ?? lead.name}
        description={
          <span className="flex flex-wrap items-center gap-2">
            {formatCode('LD', lead.number)} · {lead.name}
            <Badge tone={LEAD_STATUS[lead.status].tone}>{LEAD_STATUS[lead.status].label}</Badge>
          </span>
        }
        crumbs={[{ label: 'CRM', to: '/crm' }, { label: 'Leads', to: '/crm/leads' }, { label: formatCode('LD', lead.number) }]}
        actions={
          converted ? (
            client ? <Link className="btn btn-ghost" to={`/crm/clientes?c=${client.id}`}>Ver cliente</Link> : undefined
          ) : (
            <>
              <Link className="btn btn-ghost" to={`/crm/oportunidades?nova=1&lead=${lead.id}`}><Plus /> Oportunidade</Link>
              <button className="btn btn-gold" onClick={() => setConfirm(true)}><ArrowRightLeft /> Converter em cliente</button>
            </>
          )
        }
      />

      {confirm ? (
        <div className="panel mb-3 flex flex-wrap items-center justify-between gap-4 border-gold/40 bg-gold/[.05] p-5" role="alertdialog" aria-labelledby="conv-t">
          <div>
            <p id="conv-t" className="font-bold">Converter {lead.companyName ?? lead.name} em cliente?</p>
            <p className="text-[14px] text-mute">O cadastro de cliente é criado com estes dados e as {deals.length} oportunidades do lead passam para ele.</p>
          </div>
          <div className="flex gap-2">
            <button className="btn btn-ghost" onClick={() => setConfirm(false)}>Cancelar</button>
            <button
              className="btn btn-gold"
              onClick={() => {
                const c = convertLead(lead.id)
                setConfirm(false)
                if (c) navigate(`/crm/clientes?c=${c.id}`)
              }}
            >
              Converter
            </button>
          </div>
        </div>
      ) : null}

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        <section className="panel p-5 md:p-6" aria-label="Dados do lead">
          <div className="flex items-center gap-3.5">
            <Avatar name={lead.name} size={52} />
            <div className="min-w-0">
              <p className="truncate text-[18px] font-bold tracking-[-0.02em]">{lead.name}</p>
              <p className="truncate text-[13.5px] text-faint">{lead.companyName ?? 'Pessoa física'}</p>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {lead.whatsapp ? (
              <a className="btn btn-sm btn-ghost" href={`https://wa.me/55${onlyDigits(lead.whatsapp)}`} target="_blank" rel="noreferrer"><MessageCircle /> WhatsApp</a>
            ) : null}
            {lead.phone ? <a className="btn btn-sm btn-ghost" href={`tel:${onlyDigits(lead.phone)}`}><Phone /> Ligar</a> : null}
            {lead.email ? <a className="btn btn-sm btn-ghost" href={`mailto:${lead.email}`}><Mail /> E-mail</a> : null}
          </div>

          {lead.interest ? (
            <div className="mt-5 rounded-xl bg-white/[.03] p-4">
              <p className="text-[12.5px] text-faint">Interesse</p>
              <p className="mt-1 text-[15px]">{lead.interest}</p>
            </div>
          ) : null}

          <dl className="mt-5 grid">
            {info.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[110px_minmax(0,1fr)] gap-3 border-t border-line-soft py-2.5 text-[14px]">
                <dt className="text-faint">{k}</dt>
                <dd className="break-words">{v ?? '—'}</dd>
              </div>
            ))}
          </dl>

          {!converted ? (
            <label className="field mt-5">
              <span>Situação</span>
              <select
                id="lead-situacao"
                className="input"
                value={lead.status}
                onChange={(e) => {
                  const s = e.target.value as LeadStatus
                  updateLeadStatus(lead.id, s, s === 'DISCARDED' ? 'Descartado pela equipe' : undefined)
                }}
              >
                {LEAD_EDITABLE_STATUSES.map((s) => <option key={s} value={s}>{LEAD_STATUS[s].label}</option>)}
              </select>
            </label>
          ) : (
            <p className="mt-5 rounded-xl bg-gold/[.08] p-4 text-[14px] text-mute">Convertido em {formatDate(lead.convertedAt!)}. Este lead agora é o cliente <b className="text-ink">{client?.tradeName ?? client?.name}</b>.</p>
          )}
          {lead.status === 'DISCARDED' && lead.discardReason ? <p className="mt-3 text-[13.5px] text-[#ff8f85]">Motivo: {lead.discardReason}</p> : null}
        </section>

        <div className="grid content-start gap-3">
          <section className="panel p-5" aria-labelledby="ops">
            <h2 id="ops" className="text-[17px] font-bold tracking-[-0.02em]">Oportunidades</h2>
            {deals.length === 0 ? (
              <p className="py-6 text-center text-[13.5px] text-faint">Nenhuma oportunidade para este lead.</p>
            ) : (
              <ul className="mt-3 grid gap-2">
                {deals.map((d) => {
                  const st = byId(data.pipeline.stages, d.stageId)
                  return (
                    <li key={d.id}>
                      <Link to={`/crm/oportunidades?op=${d.id}`} className="k-card flex flex-wrap items-center gap-x-4 gap-y-1 p-4">
                        <span className="min-w-0 flex-1">
                          <b className="block truncate text-[14.5px]">{d.title}</b>
                          <span className="flex items-center gap-1.5 text-[12.5px] text-faint"><Dot color={stageColor(st?.color)} />{st?.name} · {formatCode('OP', d.number)}</span>
                        </span>
                        <span className="font-bold tabular-nums">{formatCurrency(d.value)}<span className="text-[11.5px] font-medium text-faint">/mês</span></span>
                        <Badge tone={DEAL_STATUS[d.status].tone}>{DEAL_STATUS[d.status].label}</Badge>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
          <RecordPanels link={{ leadId: lead.id }} />
        </div>
      </div>
      <SampleNote />
    </>
  )
}
