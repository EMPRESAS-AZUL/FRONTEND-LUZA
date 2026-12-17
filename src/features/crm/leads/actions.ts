"use server";

import { apiMutation } from "@/core/api/mutation";
import type { ActionResult } from "@/core/errors/action-result";

function leadPages(leadId?: string) {
  return ["/crm/leads", ...(leadId ? [`/crm/leads/${leadId}`] : []), "/"];
}

export async function createLeadAction(input: unknown): Promise<ActionResult<{ id: string }>> {
  return apiMutation("/crm/leads", { body: input, successMessage: "Lead cadastrado.", revalidate: leadPages() });
}

export async function updateLeadAction(leadId: string, input: unknown): Promise<ActionResult<null>> {
  return apiMutation(`/crm/leads/${leadId}`, { method: "PATCH", body: input, successMessage: "Alterações salvas.", revalidate: leadPages(leadId) });
}

export async function assignLeadAction(leadId: string, input: unknown): Promise<ActionResult<null>> {
  return apiMutation(`/crm/leads/${leadId}/assign`, { body: input, successMessage: "Responsável atualizado.", revalidate: leadPages(leadId) });
}

export async function discardLeadAction(leadId: string, input: unknown): Promise<ActionResult<null>> {
  return apiMutation(`/crm/leads/${leadId}/discard`, { body: input, successMessage: "Lead descartado.", revalidate: leadPages(leadId) });
}

export async function deleteLeadAction(leadId: string): Promise<ActionResult<null>> {
  return apiMutation(`/crm/leads/${leadId}`, { method: "DELETE", successMessage: "Lead excluído.", revalidate: leadPages() });
}

export async function convertLeadAction(leadId: string, input: unknown): Promise<ActionResult<{ clientId: string; dealId: string | null }>> {
  return apiMutation(`/crm/leads/${leadId}/convert`, {
    body: input,
    successMessage: "Lead convertido em cliente.",
    revalidate: [...leadPages(leadId), "/crm/clientes", "/crm/pipeline"],
  });
}
