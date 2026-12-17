import type {
  ActivityStatus,
  ActivityType,
  ClientStatus,
  DealStatus,
  LeadStatus,
  PersonType,
  StageKind,
} from "@/core/domain/enums";

/**
 * Formato JSON das respostas de `/api/v1/crm/*`.
 * Datas chegam como texto ISO 8601; valores monetários (Decimal) como texto ou número.
 */
export type Option = { id: string; name: string };
export type Money = string | number;
type Named = { name: string };
type Ref = { id: string; name: string };

export type Paged<T> = { items: T[]; total: number };

export type LeadListItem = {
  id: string;
  number: number;
  name: string;
  companyName: string | null;
  email: string | null;
  phone: string | null;
  status: LeadStatus;
  receivedAt: string;
  owner: Named | null;
  source: Named | null;
};

export type RecordDeal = { id: string; number: number; title: string; value: Money; status: DealStatus; stage: Named };

export type LeadDetail = {
  id: string;
  number: number;
  name: string;
  companyName: string | null;
  document: string | null;
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  sourceId: string | null;
  segmentId: string | null;
  interest: string | null;
  ownerId: string | null;
  status: LeadStatus;
  receivedAt: string;
  notes: string | null;
  discardReason: string | null;
  convertedAt: string | null;
  clientId: string | null;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  owner: Ref | null;
  source: Ref | null;
  segment: Ref | null;
  client: { id: string; name: string; number: number } | null;
  createdBy: Named;
  convertedBy: Named | null;
  deals: RecordDeal[];
};

export type LeadOption = { id: string; name: string; number: number; companyName: string | null };

export type ClientListItem = {
  id: string;
  number: number;
  type: PersonType;
  name: string;
  tradeName: string | null;
  document: string | null;
  email: string | null;
  phone: string | null;
  status: ClientStatus;
  segment: Named | null;
  owner: Named | null;
};

export type ClientContact = {
  id: string;
  clientId: string;
  name: string;
  position: string | null;
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  isPrimary: boolean;
  isDecisionMaker: boolean;
  notes: string | null;
};

export type ClientAddress = {
  id: string;
  clientId: string;
  label: string;
  zipCode: string;
  street: string;
  number: string;
  complement: string | null;
  district: string;
  city: string;
  state: string;
  country: string;
  isPrimary: boolean;
};

export type ClientDetail = {
  id: string;
  number: number;
  type: PersonType;
  name: string;
  tradeName: string | null;
  document: string | null;
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  website: string | null;
  segmentId: string | null;
  sourceId: string | null;
  ownerId: string | null;
  status: ClientStatus;
  notes: string | null;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  owner: Ref | null;
  source: Ref | null;
  segment: Ref | null;
  createdBy: Named;
  contacts: ClientContact[];
  addresses: ClientAddress[];
  deals: RecordDeal[];
  originLeads: { id: string; number: number; name: string; convertedAt: string | null }[];
};

export type ClientOption = { id: string; name: string; number: number };

export type DealListItem = {
  id: string;
  number: number;
  title: string;
  value: Money;
  probability: number;
  status: DealStatus;
  expectedCloseDate: string | null;
  stageEnteredAt: string;
  closedAt: string | null;
  stage: { id: string; name: string; color: string | null };
  client: Ref | null;
  lead: Ref | null;
  owner: Ref | null;
};

export type DealDetail = {
  id: string;
  number: number;
  title: string;
  pipelineId: string;
  stageId: string;
  clientId: string | null;
  leadId: string | null;
  ownerId: string | null;
  productInterest: string | null;
  value: Money;
  probability: number;
  expectedCloseDate: string | null;
  status: DealStatus;
  stageEnteredAt: string;
  closedAt: string | null;
  lostReason: string | null;
  description: string | null;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  stage: { id: string; name: string; kind: StageKind; color: string | null };
  pipeline: Ref;
  client: { id: string; name: string; number: number } | null;
  lead: { id: string; name: string; number: number } | null;
  owner: Ref | null;
  createdBy: Named;
  stageChanges: {
    id: string;
    changedAt: string;
    fromStage: Named | null;
    toStage: Named;
    changedBy: Named | null;
  }[];
};

export type DealOption = { id: string; title: string; number: number };

export type KanbanData = {
  id: string;
  name: string;
  closedColumnDays: number;
  columns: {
    id: string;
    name: string;
    kind: StageKind;
    probability: number;
    color: string | null;
    total: number;
    deals: (Omit<DealListItem, "value"> & { value: number })[];
  }[];
};

export type PipelineData = {
  id: string;
  name: string;
  stages: { id: string; name: string; kind: StageKind; probability: number; color: string | null }[];
};

export type ActivityItem = {
  id: string;
  type: ActivityType;
  subject: string;
  description: string | null;
  dueAt: string | null;
  status: ActivityStatus;
  completedAt: string | null;
  ownerId: string;
  createdById: string;
  owner: Ref;
  lead: Ref | null;
  client: Ref | null;
  deal: { id: string; title: string } | null;
  overdue: boolean;
};

export type NoteItem = { id: string; body: string; createdAt: string; authorId: string; author: Named };

export type TimelineEvent = { id: string; action: string; summary: string | null; createdAt: string; actor: Named | null };

export type RecordTarget = { leadId?: string; clientId?: string; dealId?: string };
