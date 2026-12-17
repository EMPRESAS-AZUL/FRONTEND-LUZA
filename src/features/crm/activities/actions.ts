"use server";

import { apiMutation } from "@/core/api/mutation";
import type { ActionResult } from "@/core/errors/action-result";

/** Atividades e anotações aparecem em várias telas (listas, detalhes e painel inicial). */
const everywhere = { revalidate: ["/"], layout: true };

export async function createActivityAction(input: unknown): Promise<ActionResult<{ id: string }>> {
  return apiMutation("/crm/activities", { body: input, successMessage: "Atividade registrada.", ...everywhere });
}

export async function updateActivityAction(activityId: string, input: unknown): Promise<ActionResult<null>> {
  return apiMutation(`/crm/activities/${activityId}`, { method: "PATCH", body: input, successMessage: "Atividade atualizada.", ...everywhere });
}

export async function setActivityStatusAction(activityId: string, status: string): Promise<ActionResult<null>> {
  return apiMutation(`/crm/activities/${activityId}/status`, { body: { status }, ...everywhere });
}

export async function deleteActivityAction(activityId: string): Promise<ActionResult<null>> {
  return apiMutation(`/crm/activities/${activityId}`, { method: "DELETE", successMessage: "Atividade excluída.", ...everywhere });
}

export async function createNoteAction(input: unknown): Promise<ActionResult<{ id: string }>> {
  return apiMutation("/crm/notes", { body: input, successMessage: "Anotação registrada.", ...everywhere });
}

export async function deleteNoteAction(noteId: string): Promise<ActionResult<null>> {
  return apiMutation(`/crm/notes/${noteId}`, { method: "DELETE", successMessage: "Anotação excluída.", ...everywhere });
}
