"use server";

import { apiMutation } from "@/core/api/mutation";
import type { ActionResult } from "@/core/errors/action-result";

function dealPages(dealId?: string) {
  return ["/crm/pipeline", "/crm/oportunidades", ...(dealId ? [`/crm/oportunidades/${dealId}`] : []), "/"];
}

export async function createDealAction(input: unknown): Promise<ActionResult<{ id: string }>> {
  return apiMutation("/crm/deals", { body: input, successMessage: "Oportunidade criada.", revalidate: dealPages() });
}

export async function updateDealAction(dealId: string, input: unknown): Promise<ActionResult<null>> {
  return apiMutation(`/crm/deals/${dealId}`, { method: "PATCH", body: input, successMessage: "Alterações salvas.", revalidate: dealPages(dealId) });
}

export async function moveDealAction(dealId: string, input: unknown): Promise<ActionResult<{ stageChanged: boolean }>> {
  return apiMutation(`/crm/deals/${dealId}/move`, { body: input, revalidate: dealPages(dealId) });
}

export async function deleteDealAction(dealId: string): Promise<ActionResult<null>> {
  return apiMutation(`/crm/deals/${dealId}`, { method: "DELETE", successMessage: "Oportunidade excluída.", revalidate: dealPages() });
}
