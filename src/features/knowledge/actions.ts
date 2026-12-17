"use server";

import { apiMutation } from "@/core/api/mutation";
import type { ActionResult } from "@/core/errors/action-result";

const pages = { revalidate: ["/ia/conhecimento"] };

export async function saveKnowledgeEntryAction(entryId: string | null, input: unknown): Promise<ActionResult<{ id: string }>> {
  return apiMutation(entryId ? `/knowledge/${entryId}` : "/knowledge", {
    method: entryId ? "PATCH" : "POST",
    body: input,
    successMessage: "Base de conhecimento atualizada.",
    ...pages,
  });
}

export async function setKnowledgeEntryActiveAction(entryId: string, active: boolean): Promise<ActionResult<null>> {
  return apiMutation(`/knowledge/${entryId}/active`, { body: { active }, ...pages });
}

export async function deleteKnowledgeEntryAction(entryId: string): Promise<ActionResult<null>> {
  return apiMutation(`/knowledge/${entryId}`, { method: "DELETE", successMessage: "Entrada excluída.", ...pages });
}
