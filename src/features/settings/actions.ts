"use server";

import { apiMutation } from "@/core/api/mutation";
import type { ActionResult } from "@/core/errors/action-result";

// Etapas e catálogos aparecem no pipeline, nos formulários do CRM e no painel inicial.
const CRM_PAGES = { revalidate: ["/"], layout: true };

export async function updateCompanyProfileAction(input: unknown): Promise<ActionResult<null>> {
  return apiMutation("/settings/company", {
    method: "PATCH",
    body: input,
    successMessage: "Dados da empresa salvos.",
    revalidate: ["/configuracoes/empresa"],
  });
}

export async function createCatalogItemAction(catalog: string, input: unknown): Promise<ActionResult<{ id: string }>> {
  return apiMutation(`/settings/catalogs/${catalog}`, { body: input, successMessage: "Item criado.", ...CRM_PAGES });
}

export async function updateCatalogItemAction(catalog: string, itemId: string, input: unknown): Promise<ActionResult<null>> {
  return apiMutation(`/settings/catalogs/${catalog}/${itemId}`, { method: "PATCH", body: input, successMessage: "Alterações salvas.", ...CRM_PAGES });
}

export async function deleteCatalogItemAction(catalog: string, itemId: string): Promise<ActionResult<null>> {
  return apiMutation(`/settings/catalogs/${catalog}/${itemId}`, { method: "DELETE", successMessage: "Item excluído.", ...CRM_PAGES });
}

export async function createStageAction(pipelineId: string, input: unknown): Promise<ActionResult<{ id: string }>> {
  return apiMutation(`/settings/pipelines/${pipelineId}/stages`, { body: input, successMessage: "Etapa criada.", ...CRM_PAGES });
}

export async function updateStageAction(stageId: string, input: unknown): Promise<ActionResult<null>> {
  return apiMutation(`/settings/stages/${stageId}`, { method: "PATCH", body: input, successMessage: "Etapa atualizada.", ...CRM_PAGES });
}

export async function moveStageAction(stageId: string, direction: "up" | "down"): Promise<ActionResult<null>> {
  return apiMutation(`/settings/stages/${stageId}/move`, { body: { direction }, ...CRM_PAGES });
}

export async function deleteStageAction(stageId: string): Promise<ActionResult<null>> {
  return apiMutation(`/settings/stages/${stageId}`, { method: "DELETE", successMessage: "Etapa excluída.", ...CRM_PAGES });
}
