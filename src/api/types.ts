/**
 * Tipos do CRM espelhados do schema Prisma do backend
 * (EMPRESAS-AZUL/BACKEND-LUZA-, prisma/schema.prisma). Datas em ISO string.
 */
export type LeadStatus = 'NEW' | 'IN_CONTACT' | 'QUALIFIED' | 'UNQUALIFIED' | 'CONVERTED' | 'DISCARDED'
export type ClientStatus = 'ACTIVE' | 'INACTIVE'
export type PersonType = 'INDIVIDUAL' | 'COMPANY'
export type StageKind = 'OPEN' | 'WON' | 'LOST'
export type DealStatus = 'OPEN' | 'WON' | 'LOST'
export type ActivityType = 'CALL' | 'MEETING' | 'EMAIL' | 'FOLLOW_UP' | 'CALLBACK' | 'TASK'
export type ActivityStatus = 'PENDING' | 'DONE' | 'CANCELED'

export type User = { id: string; name: string }
export type Option = { id: string; name: string }

export type Lead = {
  id: string
  number: number
  name: string
  companyName: string | null
  email: string | null
  phone: string | null
  whatsapp: string | null
  sourceId: string | null
  segmentId: string | null
  interest: string | null
  ownerId: string | null
  status: LeadStatus
  receivedAt: string
  notes: string | null
  discardReason: string | null
  convertedAt: string | null
  clientId: string | null
}

export type Client = {
  id: string
  number: number
  type: PersonType
  name: string
  tradeName: string | null
  document: string | null
  email: string | null
  phone: string | null
  whatsapp: string | null
  segmentId: string | null
  sourceId: string | null
  ownerId: string | null
  status: ClientStatus
  createdAt: string
}

export type PipelineStage = {
  id: string
  name: string
  position: number
  kind: StageKind
  probability: number
  color: string | null
}

export type Pipeline = { id: string; name: string; stages: PipelineStage[] }

export type Deal = {
  id: string
  number: number
  title: string
  stageId: string
  clientId: string | null
  leadId: string | null
  ownerId: string | null
  productInterest: string | null
  value: number
  probability: number
  expectedCloseDate: string | null
  status: DealStatus
  position: number
  stageEnteredAt: string
  closedAt: string | null
  lostReason: string | null
}

export type Activity = {
  id: string
  type: ActivityType
  subject: string
  description: string | null
  dueAt: string | null
  status: ActivityStatus
  completedAt: string | null
  ownerId: string
  leadId: string | null
  clientId: string | null
  dealId: string | null
  createdAt: string
}

export type Note = {
  id: string
  body: string
  authorId: string
  leadId: string | null
  clientId: string | null
  dealId: string | null
  createdAt: string
}

export type CrmData = {
  version: number
  users: User[]
  sources: Option[]
  segments: Option[]
  pipeline: Pipeline
  leads: Lead[]
  clients: Client[]
  deals: Deal[]
  activities: Activity[]
  notes: Note[]
}
