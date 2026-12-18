"use server";

import { apiMutation } from "@/core/api/mutation";
import type { ActionResult } from "@/core/errors/action-result";

export type ConversationAction = "take_over" | "return_to_agent" | "close" | "reopen";

const MESSAGES: Record<ConversationAction, string> = {
  take_over: "Você assumiu a conversa. A agente parou de responder.",
  return_to_agent: "Conversa devolvida à agente.",
  close: "Conversa encerrada.",
  reopen: "Conversa reaberta com a agente.",
};

export async function conversationAction(conversationId: string, action: ConversationAction): Promise<ActionResult<null>> {
  return apiMutation(`/agent-center/conversations/${conversationId}/actions`, {
    body: { action },
    successMessage: MESSAGES[action],
    revalidate: ["/central", "/central/conversas", `/central/conversas/${conversationId}`],
  });
}

export async function sendHumanMessageAction(conversationId: string, body: string): Promise<ActionResult<{ id: string }>> {
  return apiMutation(`/agent-center/conversations/${conversationId}/messages`, {
    body: { body },
    revalidate: ["/central/conversas", `/central/conversas/${conversationId}`],
  });
}

export async function setAgentPausedAction(agentId: string, paused: boolean): Promise<ActionResult<null>> {
  return apiMutation(`/org-agents/${agentId}/status`, {
    body: { status: paused ? "PAUSED" : "ACTIVE" },
    successMessage: paused ? "Agente pausada: ela para de responder em todas as conversas." : "Agente reativada.",
    revalidate: ["/central", "/agentes"],
  });
}

export async function generateRuntimeKeyAction(organizationId: string): Promise<ActionResult<{ key: string; prefix: string }>> {
  return apiMutation(`/admin/organizations/${organizationId}/runtime-key`, {
    revalidate: [`/admin/clientes/${organizationId}`],
  });
}

export async function revokeRuntimeKeyAction(organizationId: string): Promise<ActionResult<null>> {
  return apiMutation(`/admin/organizations/${organizationId}/runtime-key`, {
    method: "DELETE",
    successMessage: "Chave revogada. O runtime perde o acesso imediatamente.",
    revalidate: [`/admin/clientes/${organizationId}`],
  });
}
