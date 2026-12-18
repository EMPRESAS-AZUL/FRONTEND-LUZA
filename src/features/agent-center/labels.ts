import type { BadgeTone } from "@/components/ui/badge";
import type { AgentEventType, ConversationHandler, ConversationStatus, MessageDeliveryStatus } from "@/core/domain/enums";

export const CONVERSATION_STATUS: Record<ConversationStatus, { label: string; tone: BadgeTone }> = {
  OPEN: { label: "Em andamento", tone: "info" },
  WAITING_HUMAN: { label: "Aguardando humano", tone: "warning" },
  CLOSED: { label: "Encerrada", tone: "neutral" },
};

export const CONVERSATION_HANDLER: Record<ConversationHandler, { label: string; tone: BadgeTone }> = {
  AGENT: { label: "Com a agente", tone: "success" },
  HUMAN: { label: "Com humano", tone: "gold" },
};

export const FILTER_LABEL = {
  abertas: "Em aberto",
  aguardando: "Aguardando humano",
  humano: "Com humano",
  encerradas: "Encerradas",
  todas: "Todas",
} as const;

export const AGENT_EVENT: Record<AgentEventType, { label: string; tone: BadgeTone }> = {
  CONVERSATION_STARTED: { label: "Nova conversa", tone: "info" },
  CONVERSATION_CLOSED: { label: "Encerrada", tone: "neutral" },
  HANDOFF_REQUESTED: { label: "Pediu humano", tone: "warning" },
  HUMAN_TOOK_OVER: { label: "Humano assumiu", tone: "gold" },
  RETURNED_TO_AGENT: { label: "Voltou à agente", tone: "success" },
  LEAD_CREATED: { label: "Lead criado", tone: "success" },
  ACTIVITY_SCHEDULED: { label: "Atividade agendada", tone: "info" },
  ERROR: { label: "Erro", tone: "danger" },
  NOTE: { label: "Registro", tone: "neutral" },
};

export const DELIVERY_STATUS: Record<MessageDeliveryStatus, string> = {
  RECEIVED: "Recebida",
  PENDING: "Aguardando envio",
  SENT: "Enviada",
  DELIVERED: "Entregue",
  READ: "Lida",
  FAILED: "Falhou",
};
