import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { CalendarDays, List, Plus, Search } from 'lucide-react'
import { stageColor } from '../../api/labels'
import { byId, counterpartOf, moveDeal, useCrm, userName } from '../../api/store'
import type { CrmData, Deal, PipelineStage } from '../../api/types'
import { Avatar, Dot, PageHeader, SampleNote } from '../../components/ui'
import { daysSince, formatCode, formatCurrency, formatDateOnly, formatNumber, parseDateOnly } from '../../lib/format'

function DealCard({ deal, data, overlay = false }: { deal: Deal; data: CrmData; overlay?: boolean }) {
  const cp = counterpartOf(data, deal)
  const owner = userName(data, deal.ownerId)
  const overdue = deal.status === 'OPEN' && deal.expectedCloseDate && parseDateOnly(deal.expectedCloseDate).getTime() < new Date().setHours(0, 0, 0, 0)
  const stale = deal.status === 'OPEN' ? daysSince(deal.stageEnteredAt) : 0
  return (
    <div className={`k-card p-3.5 ${overlay ? 'rotate-2 border-gold/50 shadow-[0_30px_60px_-20px_rgba(0,0,0,.9)]' : ''}`}>
      <p className="text-[12px] text-faint">{formatCode('OP', deal.number)}{cp?.kind === 'lead' ? ' · lead' : ''}</p>
      <Link to={`/crm/oportunidades?op=${deal.id}`} className="mt-0.5 block text-[14px] font-bold leading-snug hover:underline" draggable={false} onPointerDown={(e) => e.stopPropagation()}>
        {deal.title}
      </Link>
      {deal.productInterest ? <p className="mt-1 truncate text-[12.5px] text-mute">{deal.productInterest}</p> : null}
      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="text-[15px] font-bold tabular-nums tracking-[-0.02em]">
          {formatCurrency(deal.value)}
          <span className="text-[11.5px] font-medium text-faint">/mês</span>
        </span>
        <span className="flex items-center gap-1.5" title={owner}>
          <Avatar name={owner} size={24} />
        </span>
      </div>
      {deal.expectedCloseDate || stale > 0 ? (
        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line-soft pt-2.5 text-[12px]">
          {deal.expectedCloseDate ? (
            <span className={`inline-flex items-center gap-1 ${overdue ? 'text-amber' : 'text-faint'}`}>
              <CalendarDays size={13} aria-hidden="true" /> {overdue ? 'Venceu ' : ''}{formatDateOnly(deal.expectedCloseDate)}
            </span>
          ) : null}
          {stale > 0 ? <span className="text-faint">{stale} {stale === 1 ? 'dia' : 'dias'} na etapa</span> : null}
        </div>
      ) : null}
    </div>
  )
}

function Draggable({ deal, data }: { deal: Deal; data: CrmData }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: deal.id })
  return (
    <li ref={setNodeRef} {...attributes} {...listeners} className={`cursor-grab touch-manipulation list-none active:cursor-grabbing ${isDragging ? 'opacity-30' : ''}`} aria-roledescription="cartão arrastável">
      <DealCard deal={deal} data={data} />
    </li>
  )
}

function Column({ stage, deals, data }: { stage: PipelineStage; deals: Deal[]; data: CrmData }) {
  const { setNodeRef, isOver } = useDroppable({ id: stage.id })
  const total = deals.reduce((s, d) => s + d.value, 0)
  const color = stageColor(stage.color)
  return (
    <section ref={setNodeRef} aria-label={stage.name} className={`k-col flex w-[284px] shrink-0 flex-col transition-colors ${isOver ? 'k-over' : ''} ${stage.kind !== 'OPEN' ? 'opacity-90' : ''}`}>
      <header className="sticky top-0 px-3.5 pb-3 pt-3.5">
        <div className="flex items-center gap-2">
          <Dot color={color} />
          <h2 className="truncate text-[14px] font-bold">{stage.name}</h2>
          <span className="ml-auto rounded-full bg-white/[.06] px-2 py-0.5 text-[12px] font-bold text-mute">{deals.length}</span>
        </div>
        <p className="mt-1.5 flex justify-between text-[12.5px] text-faint">
          <span className="tabular-nums">{formatCurrency(total)}</span>
          <span>{stage.probability}%</span>
        </p>
        <span aria-hidden="true" className="mt-3 block h-[2px] rounded-full" style={{ background: `linear-gradient(90deg, ${color}, transparent)` }} />
      </header>
      <ul className="flex min-h-[120px] flex-1 flex-col gap-2 px-2.5 pb-3">
        {deals.map((d) => (
          <Draggable key={d.id} deal={d} data={data} />
        ))}
        {deals.length === 0 ? <li className="grid flex-1 place-items-center rounded-xl border border-dashed border-line py-8 text-[12.5px] text-faint">Solte um cartão aqui</li> : null}
      </ul>
    </section>
  )
}

export default function Pipeline() {
  const data = useCrm()
  const [q, setQ] = useState('')
  const [owner, setOwner] = useState('')
  const [activeId, setActiveId] = useState<string | null>(null)
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 6 } }),
    useSensor(KeyboardSensor),
  )

  const stages = [...data.pipeline.stages].sort((a, b) => a.position - b.position)
  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase()
    return data.deals.filter((d) => {
      if (owner && d.ownerId !== owner) return false
      if (!term) return true
      const cp = counterpartOf(data, d)?.name ?? ''
      return `${d.title} ${cp} op-${d.number}`.toLowerCase().includes(term)
    })
  }, [data, q, owner])

  const open = filtered.filter((d) => d.status === 'OPEN')
  const stageName = (id: string | number | undefined) => stages.find((s) => s.id === id)?.name ?? ''
  const dealTitle = (id: string | number) => byId(data.deals, String(id))?.title ?? ''
  const announcements: Announcements = {
    onDragStart: ({ active }) => `Pegou ${dealTitle(active.id)}.`,
    onDragOver: ({ active, over }) => (over ? `${dealTitle(active.id)} sobre ${stageName(over.id)}.` : `${dealTitle(active.id)} fora das etapas.`),
    onDragEnd: ({ active, over }) => (over ? `${dealTitle(active.id)} movida para ${stageName(over.id)}.` : 'Movimento cancelado.'),
    onDragCancel: ({ active }) => `Movimento de ${dealTitle(active.id)} cancelado.`,
  }

  const onStart = (e: DragStartEvent) => setActiveId(String(e.active.id))
  const onEnd = (e: DragEndEvent) => {
    setActiveId(null)
    if (e.over) moveDeal(String(e.active.id), String(e.over.id))
  }
  const active = activeId ? byId(data.deals, activeId) : undefined

  return (
    <>
      <PageHeader
        title="Pipeline"
        description={`${data.pipeline.name} · ${formatNumber(open.length)} em andamento · ${formatCurrency(open.reduce((s, d) => s + d.value, 0))} por mês`}
        crumbs={[{ label: 'CRM', to: '/crm' }, { label: 'Pipeline' }]}
        actions={
          <>
            <Link className="btn btn-ghost" to="/crm/oportunidades"><List /> Ver em lista</Link>
            <Link className="btn btn-gold" to="/crm/oportunidades?nova=1"><Plus /> Nova oportunidade</Link>
          </>
        }
      />

      <div className="panel mb-4 flex flex-wrap items-center gap-3 p-3">
        <label className="relative min-w-[220px] flex-1">
          <span className="sr-only">Buscar</span>
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-faint" />
          <input className="input !rounded-full !pl-10" placeholder="Buscar por título, cliente, lead ou OP-123" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <label className="w-full sm:w-[220px]">
          <span className="sr-only">Responsável</span>
          <select className="input !rounded-full" value={owner} onChange={(e) => setOwner(e.target.value)}>
            <option value="">Todos os responsáveis</option>
            {data.users.map((u) => (
              <option key={u.id} value={u.id}>{u.name}</option>
            ))}
          </select>
        </label>
      </div>

      <p className="mb-3 text-[13px] text-faint">Arraste os cartões entre as etapas. No teclado: Tab até o cartão, Espaço para pegar, setas para mover e Espaço para soltar.</p>

      <DndContext sensors={sensors} onDragStart={onStart} onDragEnd={onEnd} onDragCancel={() => setActiveId(null)} accessibility={{ announcements }}>
        <div className="scroll-x -mx-4 px-4 pb-4 md:-mx-8 md:px-8">
          <div className="flex items-stretch gap-3">
            {stages.map((s) => (
              <Column key={s.id} stage={s} data={data} deals={filtered.filter((d) => d.stageId === s.id).sort((a, b) => a.position - b.position)} />
            ))}
          </div>
        </div>
        <DragOverlay dropAnimation={{ duration: 260, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }}>{active ? <DealCard deal={active} data={data} overlay /> : null}</DragOverlay>
      </DndContext>
      <SampleNote />
    </>
  )
}
