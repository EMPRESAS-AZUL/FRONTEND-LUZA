import "server-only";
import { apiGet } from "@/core/api/client";
import type { Option, PipelineData } from "../types";

/** Usuários ativos da empresa (responsáveis). */
export async function listOwnerOptions() {
  return apiGet<Option[]>("/crm/lookups/owners");
}

/** Origens ativas; `selectedId` mantém a atual mesmo se desativada. */
export async function listSourceOptions(selectedId?: string | null) {
  return apiGet<Option[]>("/crm/lookups/sources", { selectedId });
}

export async function listSegmentOptions(selectedId?: string | null) {
  return apiGet<Option[]>("/crm/lookups/segments", { selectedId });
}

/** Pipeline padrão com as etapas ativas, na ordem do Kanban. */
export async function getDefaultPipelineOf() {
  return apiGet<PipelineData | null>("/crm/lookups/pipeline");
}
