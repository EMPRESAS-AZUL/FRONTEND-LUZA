import { useSyncExternalStore } from 'react'
import { buildSample } from './sample'
import type { Activity, ActivityType, Client, CrmData, Deal, Lead, LeadStatus, Note } from './types'

/**
 * Store local do CRM. Mantém os dados no navegador (localStorage) e expõe ações com os mesmos
 * nomes das server actions do backend (createLead, moveDeal, convertLead...). Quando o backend
 * publicar uma API HTTP, só este arquivo troca de implementação: as telas continuam iguais.
 */

const KEY = 'luza.crm.v1'
export const CURRENT_USER_ID = 'u-1'

function load(): CrmData {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as CrmData
      if (parsed.version === 1) return parsed
    }
  } catch {
    /* sem armazenamento: segue com os dados de exemplo */
  }
  return buildSample()
}

let state: CrmData = load()
const listeners = new Set<() => void>()

function commit(next: CrmData) {
  state = next
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* armazenamento indisponível: mantém só em memória */
  }
  listeners.forEach((l) => l())
}

export function useCrm(): CrmData {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => state,
  )
}

const uid = (p: string) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
const nextNumber = (items: { number: number }[]) => Math.max(0, ...items.map((i) => i.number)) + 1
const now = () => new Date().toISOString()

// ---- consultas --------------------------------------------------------------------------------

export const byId = <T extends { id: string }>(items: T[], id: string | null | undefined) => (id ? items.find((i) => i.id === id) : undefined)
export const userName = (d: CrmData, id: string | null | undefined) => byId(d.users, id)?.name ?? 'Sem responsável'
export const counterpartOf = (d: CrmData, deal: Deal) => {
  const client = byId(d.clients, deal.clientId)
  if (client) return { kind: 'client' as const, id: client.id, name: client.tradeName ?? client.name }
  const lead = byId(d.leads, deal.leadId)
  if (lead) return { kind: 'lead' as const, id: lead.id, name: lead.companyName ?? lead.name }
  return null
}

// ---- leads ------------------------------------------------------------------------------------

export type LeadInput = Pick<Lead, 'name' | 'companyName' | 'email' | 'phone' | 'whatsapp' | 'sourceId' | 'segmentId' | 'interest' | 'ownerId' | 'notes'>

export function createLead(input: LeadInput): Lead {
  const lead: Lead = {
    ...input,
    id: uid('ld'),
    number: nextNumber(state.leads),
    status: 'NEW',
    receivedAt: now(),
    discardReason: null,
    convertedAt: null,
    clientId: null,
  }
  commit({ ...state, leads: [lead, ...state.leads] })
  return lead
}

export function updateLeadStatus(id: string, status: LeadStatus, discardReason?: string) {
  commit({
    ...state,
    leads: state.leads.map((l) => (l.id === id ? { ...l, status, discardReason: status === 'DISCARDED' ? discardReason ?? l.discardReason : null } : l)),
  })
}

/** Converte o lead em cliente e transfere as oportunidades dele (como no backend). */
export function convertLead(id: string): Client | undefined {
  const lead = byId(state.leads, id)
  if (!lead || lead.status === 'CONVERTED') return undefined
  const client: Client = {
    id: uid('cl'),
    number: nextNumber(state.clients),
    type: lead.companyName ? 'COMPANY' : 'INDIVIDUAL',
    name: lead.companyName ?? lead.name,
    tradeName: lead.companyName,
    document: null,
    email: lead.email,
    phone: lead.phone,
    whatsapp: lead.whatsapp,
    segmentId: lead.segmentId,
    sourceId: lead.sourceId,
    ownerId: lead.ownerId,
    status: 'ACTIVE',
    createdAt: now(),
  }
  commit({
    ...state,
    clients: [client, ...state.clients],
    leads: state.leads.map((l) => (l.id === id ? { ...l, status: 'CONVERTED', convertedAt: now(), clientId: client.id } : l)),
    deals: state.deals.map((d) => (d.leadId === id ? { ...d, clientId: client.id } : d)),
  })
  return client
}

// ---- oportunidades ----------------------------------------------------------------------------

export function moveDeal(dealId: string, stageId: string) {
  const stage = state.pipeline.stages.find((s) => s.id === stageId)
  const deal = byId(state.deals, dealId)
  if (!stage || !deal || deal.stageId === stageId) return
  const position = Math.max(-1, ...state.deals.filter((d) => d.stageId === stageId).map((d) => d.position)) + 1
  commit({
    ...state,
    deals: state.deals.map((d) =>
      d.id === dealId
        ? {
            ...d,
            stageId,
            position,
            probability: stage.probability,
            status: stage.kind,
            stageEnteredAt: now(),
            closedAt: stage.kind === 'OPEN' ? null : now(),
          }
        : d,
    ),
  })
}

export type DealInput = Pick<Deal, 'title' | 'stageId' | 'clientId' | 'leadId' | 'ownerId' | 'productInterest' | 'value' | 'expectedCloseDate'>

export function createDeal(input: DealInput): Deal {
  const stage = state.pipeline.stages.find((s) => s.id === input.stageId) ?? state.pipeline.stages[0]
  const deal: Deal = {
    ...input,
    id: uid('dl'),
    number: nextNumber(state.deals),
    stageId: stage.id,
    probability: stage.probability,
    status: stage.kind,
    position: Math.max(-1, ...state.deals.filter((d) => d.stageId === stage.id).map((d) => d.position)) + 1,
    stageEnteredAt: now(),
    closedAt: stage.kind === 'OPEN' ? null : now(),
    lostReason: null,
  }
  commit({ ...state, deals: [...state.deals, deal] })
  return deal
}

// ---- atividades e anotações -------------------------------------------------------------------

export type ActivityInput = { type: ActivityType; subject: string; dueAt: string | null; ownerId: string; leadId?: string | null; clientId?: string | null; dealId?: string | null }

export function createActivity(input: ActivityInput): Activity {
  const activity: Activity = {
    id: uid('ac'),
    type: input.type,
    subject: input.subject,
    description: null,
    dueAt: input.dueAt,
    status: 'PENDING',
    completedAt: null,
    ownerId: input.ownerId,
    leadId: input.leadId ?? null,
    clientId: input.clientId ?? null,
    dealId: input.dealId ?? null,
    createdAt: now(),
  }
  commit({ ...state, activities: [activity, ...state.activities] })
  return activity
}

export function setActivityDone(id: string, done: boolean) {
  commit({
    ...state,
    activities: state.activities.map((a) => (a.id === id ? { ...a, status: done ? 'DONE' : 'PENDING', completedAt: done ? now() : null } : a)),
  })
}

export function addNote(body: string, link: Pick<Note, 'leadId' | 'clientId' | 'dealId'>): Note {
  const note: Note = { id: uid('nt'), body, authorId: CURRENT_USER_ID, createdAt: now(), ...link }
  commit({ ...state, notes: [note, ...state.notes] })
  return note
}

/** Volta aos dados de exemplo originais. */
export function resetSample() {
  commit(buildSample())
}
