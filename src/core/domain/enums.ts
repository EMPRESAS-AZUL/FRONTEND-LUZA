/**
 * Valores dos enums do banco, copiados de BACKEND-LUZA (src/generated/prisma/enums.ts).
 * São o contrato de tipos com a API: ao mudar um enum no backend, copie este arquivo de novo.
 */

export const UserStatus = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  BLOCKED: 'BLOCKED'
} as const

export type UserStatus = (typeof UserStatus)[keyof typeof UserStatus]


export const ThemePreference = {
  LIGHT: 'LIGHT',
  DARK: 'DARK',
  SYSTEM: 'SYSTEM'
} as const

export type ThemePreference = (typeof ThemePreference)[keyof typeof ThemePreference]


export const DensityPreference = {
  COMFORTABLE: 'COMFORTABLE',
  COMPACT: 'COMPACT'
} as const

export type DensityPreference = (typeof DensityPreference)[keyof typeof DensityPreference]


export const PersonType = {
  INDIVIDUAL: 'INDIVIDUAL',
  COMPANY: 'COMPANY'
} as const

export type PersonType = (typeof PersonType)[keyof typeof PersonType]


export const LeadStatus = {
  NEW: 'NEW',
  IN_CONTACT: 'IN_CONTACT',
  QUALIFIED: 'QUALIFIED',
  UNQUALIFIED: 'UNQUALIFIED',
  CONVERTED: 'CONVERTED',
  DISCARDED: 'DISCARDED'
} as const

export type LeadStatus = (typeof LeadStatus)[keyof typeof LeadStatus]


export const ClientStatus = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE'
} as const

export type ClientStatus = (typeof ClientStatus)[keyof typeof ClientStatus]


export const StageKind = {
  OPEN: 'OPEN',
  WON: 'WON',
  LOST: 'LOST'
} as const

export type StageKind = (typeof StageKind)[keyof typeof StageKind]


export const DealStatus = {
  OPEN: 'OPEN',
  WON: 'WON',
  LOST: 'LOST'
} as const

export type DealStatus = (typeof DealStatus)[keyof typeof DealStatus]


export const ActivityType = {
  CALL: 'CALL',
  MEETING: 'MEETING',
  EMAIL: 'EMAIL',
  FOLLOW_UP: 'FOLLOW_UP',
  CALLBACK: 'CALLBACK',
  TASK: 'TASK'
} as const

export type ActivityType = (typeof ActivityType)[keyof typeof ActivityType]


export const ActivityStatus = {
  PENDING: 'PENDING',
  DONE: 'DONE',
  CANCELED: 'CANCELED'
} as const

export type ActivityStatus = (typeof ActivityStatus)[keyof typeof ActivityStatus]


export const AgentStatus = {
  ACTIVE: 'ACTIVE',
  SETUP_PENDING: 'SETUP_PENDING',
  RULES_ONLY: 'RULES_ONLY',
  DISCONTINUED: 'DISCONTINUED',
  UNKNOWN: 'UNKNOWN'
} as const

export type AgentStatus = (typeof AgentStatus)[keyof typeof AgentStatus]


export const AgentCompany = {
  AZUL360: 'AZUL360',
  CREDITO360: 'CREDITO360',
  BOTH: 'BOTH'
} as const

export type AgentCompany = (typeof AgentCompany)[keyof typeof AgentCompany]


export const AgentSyncStatus = {
  RUNNING: 'RUNNING',
  SUCCEEDED: 'SUCCEEDED',
  FAILED: 'FAILED'
} as const

export type AgentSyncStatus = (typeof AgentSyncStatus)[keyof typeof AgentSyncStatus]


export const OrganizationKind = {
  PLATFORM: 'PLATFORM',
  CUSTOMER: 'CUSTOMER'
} as const

export type OrganizationKind = (typeof OrganizationKind)[keyof typeof OrganizationKind]


export const OrganizationStatus = {
  ACTIVE: 'ACTIVE',
  SUSPENDED: 'SUSPENDED'
} as const

export type OrganizationStatus = (typeof OrganizationStatus)[keyof typeof OrganizationStatus]


export const KnowledgeKind = {
  COMPANY: 'COMPANY',
  PRODUCTS: 'PRODUCTS',
  AUDIENCE: 'AUDIENCE',
  SERVICE: 'SERVICE',
  TONE: 'TONE',
  GOALS: 'GOALS',
  FAQ: 'FAQ',
  POLICIES: 'POLICIES',
  RESTRICTIONS: 'RESTRICTIONS',
  CONTACT: 'CONTACT',
  OTHER: 'OTHER'
} as const

export type KnowledgeKind = (typeof KnowledgeKind)[keyof typeof KnowledgeKind]


export const KnowledgeSource = {
  ONBOARDING: 'ONBOARDING',
  MANUAL: 'MANUAL'
} as const

export type KnowledgeSource = (typeof KnowledgeSource)[keyof typeof KnowledgeSource]


export const OrganizationAgentStatus = {
  SETUP: 'SETUP',
  ACTIVE: 'ACTIVE',
  PAUSED: 'PAUSED'
} as const

export type OrganizationAgentStatus = (typeof OrganizationAgentStatus)[keyof typeof OrganizationAgentStatus]


export const AgentEditKind = {
  CONTRACT: 'CONTRACT',
  BASIC: 'BASIC',
  ADVANCED: 'ADVANCED',
  ADMIN: 'ADMIN'
} as const

export type AgentEditKind = (typeof AgentEditKind)[keyof typeof AgentEditKind]


export const AiMessageRole = {
  USER: 'USER',
  ASSISTANT: 'ASSISTANT'
} as const

export type AiMessageRole = (typeof AiMessageRole)[keyof typeof AiMessageRole]


export const CreditTransactionType = {
  GRANT: 'GRANT',
  PURCHASE: 'PURCHASE',
  CONSUMPTION: 'CONSUMPTION',
  REFUND: 'REFUND',
  ADJUSTMENT: 'ADJUSTMENT'
} as const

export type CreditTransactionType = (typeof CreditTransactionType)[keyof typeof CreditTransactionType]


export const CreditOrderStatus = {
  PENDING_PAYMENT: 'PENDING_PAYMENT',
  PAID: 'PAID',
  CANCELED: 'CANCELED'
} as const

export type CreditOrderStatus = (typeof CreditOrderStatus)[keyof typeof CreditOrderStatus]


export const TicketStatus = {
  OPEN: 'OPEN',
  IN_PROGRESS: 'IN_PROGRESS',
  WAITING_CUSTOMER: 'WAITING_CUSTOMER',
  RESOLVED: 'RESOLVED',
  CLOSED: 'CLOSED'
} as const

export type TicketStatus = (typeof TicketStatus)[keyof typeof TicketStatus]


export const TicketPriority = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  URGENT: 'URGENT'
} as const

export type TicketPriority = (typeof TicketPriority)[keyof typeof TicketPriority]


export const TicketCategory = {
  AGENT: 'AGENT',
  WHATSAPP: 'WHATSAPP',
  CRM: 'CRM',
  CREDITS: 'CREDITS',
  ACCESS: 'ACCESS',
  OTHER: 'OTHER'
} as const

export type TicketCategory = (typeof TicketCategory)[keyof typeof TicketCategory]


export const WhatsAppStatus = {
  NOT_CONNECTED: 'NOT_CONNECTED',
  SETUP_REQUESTED: 'SETUP_REQUESTED',
  CONNECTED: 'CONNECTED',
  DISCONNECTED: 'DISCONNECTED'
} as const

export type WhatsAppStatus = (typeof WhatsAppStatus)[keyof typeof WhatsAppStatus]


export const ConversationChannel = {
  WHATSAPP: 'WHATSAPP'
} as const

export type ConversationChannel = (typeof ConversationChannel)[keyof typeof ConversationChannel]


export const ConversationStatus = {
  OPEN: 'OPEN',
  WAITING_HUMAN: 'WAITING_HUMAN',
  CLOSED: 'CLOSED'
} as const

export type ConversationStatus = (typeof ConversationStatus)[keyof typeof ConversationStatus]


export const ConversationHandler = {
  AGENT: 'AGENT',
  HUMAN: 'HUMAN'
} as const

export type ConversationHandler = (typeof ConversationHandler)[keyof typeof ConversationHandler]


export const ConversationMessageAuthor = {
  CONTACT: 'CONTACT',
  AGENT: 'AGENT',
  HUMAN: 'HUMAN',
  SYSTEM: 'SYSTEM'
} as const

export type ConversationMessageAuthor = (typeof ConversationMessageAuthor)[keyof typeof ConversationMessageAuthor]


export const MessageDeliveryStatus = {
  RECEIVED: 'RECEIVED',
  PENDING: 'PENDING',
  SENT: 'SENT',
  DELIVERED: 'DELIVERED',
  READ: 'READ',
  FAILED: 'FAILED'
} as const

export type MessageDeliveryStatus = (typeof MessageDeliveryStatus)[keyof typeof MessageDeliveryStatus]


export const AgentEventType = {
  CONVERSATION_STARTED: 'CONVERSATION_STARTED',
  CONVERSATION_CLOSED: 'CONVERSATION_CLOSED',
  HANDOFF_REQUESTED: 'HANDOFF_REQUESTED',
  HUMAN_TOOK_OVER: 'HUMAN_TOOK_OVER',
  RETURNED_TO_AGENT: 'RETURNED_TO_AGENT',
  LEAD_CREATED: 'LEAD_CREATED',
  ACTIVITY_SCHEDULED: 'ACTIVITY_SCHEDULED',
  ERROR: 'ERROR',
  NOTE: 'NOTE'
} as const

export type AgentEventType = (typeof AgentEventType)[keyof typeof AgentEventType]
