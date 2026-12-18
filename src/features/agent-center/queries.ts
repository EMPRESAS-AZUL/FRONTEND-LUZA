import "server-only";
import { apiGet, apiGetOrNull } from "@/core/api/client";
import type { RuntimeKeyStatus } from "./components/runtime-key-card";
import type {
  AgentEventType,
  ConversationHandler,
  ConversationMessageAuthor,
  ConversationStatus,
  LeadStatus,
  MessageDeliveryStatus,
  OrganizationAgentStatus,
  WhatsAppStatus,
} from "@/core/domain/enums";

export const CONVERSATION_FILTERS = ["abertas", "aguardando", "humano", "encerradas", "todas"] as const;
export type ConversationFilter = (typeof CONVERSATION_FILTERS)[number];

export type AgentCenterEvent = {
  id: string;
  type: AgentEventType;
  summary: string;
  createdAt: string;
  agent: { id: string; displayName: string } | null;
  conversation: { id: string; contactName: string | null; contactPhone: string } | null;
  actorUser: { name: string } | null;
};

export type AgentCenterOverview = {
  stats: {
    open: number;
    waitingHuman: number;
    withHuman: number;
    started24h: number;
    agentMessages24h: number;
    leads30d: number;
    pendingOutbox: number;
  };
  agents: {
    id: string;
    displayName: string;
    purpose: string | null;
    status: OrganizationAgentStatus;
    whatsappEnabled: boolean;
    openConversations: number;
    lastActivityAt: string | null;
  }[];
  events: AgentCenterEvent[];
  whatsapp: { status: WhatsAppStatus; phoneNumber: string | null; displayName: string | null };
};

export type ConversationListItem = {
  id: string;
  contactName: string | null;
  contactPhone: string;
  status: ConversationStatus;
  handler: ConversationHandler;
  unreadCount: number;
  lastMessageAt: string | null;
  lastMessagePreview: string | null;
  agent: { id: string; displayName: string } | null;
  assignedUser: { name: string } | null;
};

export type ConversationList = {
  items: ConversationListItem[];
  total: number;
  counts: Record<ConversationFilter, number>;
  agents: { id: string; displayName: string }[];
};

export type ConversationDetail = {
  id: string;
  channel: "WHATSAPP";
  contactName: string | null;
  contactPhone: string;
  status: ConversationStatus;
  handler: ConversationHandler;
  summary: string | null;
  unreadCount: number;
  lastMessageAt: string | null;
  closedAt: string | null;
  createdAt: string;
  agent: { id: string; displayName: string; status: OrganizationAgentStatus; whatsappEnabled: boolean } | null;
  assignedUser: { id: string; name: string } | null;
  lead: { id: string; number: number; name: string; status: LeadStatus } | null;
  messages: {
    id: string;
    author: ConversationMessageAuthor;
    body: string;
    deliveryStatus: MessageDeliveryStatus;
    createdAt: string;
    authorUser: { name: string } | null;
  }[];
  events: { id: string; type: AgentEventType; summary: string; createdAt: string; actorUser: { name: string } | null }[];
};

export async function getAgentCenterOverview() {
  return apiGet<AgentCenterOverview>("/agent-center");
}

export async function listAgentConversations(query: { filter: ConversationFilter; agentId?: string; q?: string; page: number }) {
  return apiGet<ConversationList>("/agent-center/conversations", query);
}

export async function getAgentConversation(id: string) {
  return apiGetOrNull<ConversationDetail>(`/agent-center/conversations/${id}`);
}

/** Estado da chave do runtime de uma empresa cliente (equipe Azul). */
export async function getRuntimeKeyStatus(organizationId: string) {
  return apiGet<RuntimeKeyStatus>(`/admin/organizations/${organizationId}/runtime-key`);
}
