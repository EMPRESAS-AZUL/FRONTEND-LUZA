"use server";

import { apiMutation } from "@/core/api/mutation";
import type { ActionResult } from "@/core/errors/action-result";

export async function setAgentStatusAction(agentId: string, status: "ACTIVE" | "PAUSED"): Promise<ActionResult<null>> {
  return apiMutation(`/org-agents/${agentId}/status`, {
    body: { status },
    successMessage: status === "ACTIVE" ? "Agente ativada." : "Agente pausada.",
    revalidate: ["/agentes"],
    layout: true,
  });
}

export async function setAgentWhatsappAction(agentId: string, enabled: boolean): Promise<ActionResult<null>> {
  return apiMutation(`/org-agents/${agentId}/whatsapp`, { body: { enabled }, revalidate: ["/whatsapp", "/agentes"], layout: true });
}

export async function contractAgentAction(organizationId: string, input: unknown): Promise<ActionResult<{ id: string }>> {
  return apiMutation(`/admin/organizations/${organizationId}/agents`, {
    body: input,
    successMessage: "Agente contratada para a empresa.",
    revalidate: [`/admin/clientes/${organizationId}`],
  });
}
