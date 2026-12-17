import type { ActivityStatus, ActivityType, ClientStatus, DealStatus, LeadStatus, PersonType, StageKind } from './types'

/** Rótulos iguais aos do backend (src/features/crm/shared/labels.ts). */
export type Tone = 'info' | 'gold' | 'success' | 'neutral' | 'danger' | 'warning'

export const LEAD_STATUS: Record<LeadStatus, { label: string; tone: Tone }> = {
  NEW: { label: 'Novo', tone: 'info' },
  IN_CONTACT: { label: 'Em contato', tone: 'warning' },
  QUALIFIED: { label: 'Qualificado', tone: 'success' },
  UNQUALIFIED: { label: 'Não qualificado', tone: 'neutral' },
  CONVERTED: { label: 'Convertido', tone: 'gold' },
  DISCARDED: { label: 'Descartado', tone: 'danger' },
}
export const LEAD_EDITABLE_STATUSES: LeadStatus[] = ['NEW', 'IN_CONTACT', 'QUALIFIED', 'UNQUALIFIED', 'DISCARDED']
export const LEAD_OPEN_STATUSES: LeadStatus[] = ['NEW', 'IN_CONTACT', 'QUALIFIED']

export const CLIENT_STATUS: Record<ClientStatus, { label: string; tone: Tone }> = {
  ACTIVE: { label: 'Ativo', tone: 'success' },
  INACTIVE: { label: 'Inativo', tone: 'neutral' },
}

export const PERSON_TYPE: Record<PersonType, { label: string; short: string }> = {
  INDIVIDUAL: { label: 'Pessoa física', short: 'PF' },
  COMPANY: { label: 'Pessoa jurídica', short: 'PJ' },
}

export const DEAL_STATUS: Record<DealStatus, { label: string; tone: Tone }> = {
  OPEN: { label: 'Em andamento', tone: 'info' },
  WON: { label: 'Ganha', tone: 'success' },
  LOST: { label: 'Perdida', tone: 'danger' },
}

export const ACTIVITY_TYPE: Record<ActivityType, { label: string }> = {
  CALL: { label: 'Ligação' },
  MEETING: { label: 'Reunião' },
  EMAIL: { label: 'E-mail' },
  FOLLOW_UP: { label: 'Follow-up' },
  CALLBACK: { label: 'Retorno' },
  TASK: { label: 'Tarefa' },
}

export const ACTIVITY_STATUS: Record<ActivityStatus, { label: string; tone: Tone }> = {
  PENDING: { label: 'Pendente', tone: 'warning' },
  DONE: { label: 'Concluída', tone: 'success' },
  CANCELED: { label: 'Cancelada', tone: 'neutral' },
}

export const STAGE_KIND: Record<StageKind, { label: string }> = {
  OPEN: { label: 'Em andamento' },
  WON: { label: 'Ganho' },
  LOST: { label: 'Perdido' },
}

/** Cores das etapas (mesmas chaves do backend), ajustadas ao fundo escuro do site. */
export const STAGE_COLOR: Record<string, string> = {
  slate: '#8a8ea0',
  blue: '#4c8dff',
  indigo: '#7c83ff',
  violet: '#a78bfa',
  amber: '#f5b14c',
  orange: '#ff8a3d',
  green: '#5fbf6e',
  red: '#ff6b5e',
  teal: '#3fd6bf',
}
export const stageColor = (c: string | null | undefined) => (c && STAGE_COLOR[c]) || '#8a8ea0'
