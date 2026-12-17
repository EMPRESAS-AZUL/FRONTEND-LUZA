import "server-only";
import { apiGet, apiGetOrNull } from "@/core/api/client";
import type { LeadStatus } from "@/core/domain/enums";
import type { LeadDetail, LeadListItem, LeadOption, Paged } from "../types";

export type LeadFilters = { q?: string; status?: LeadStatus; ownerId?: string; sourceId?: string; page: number };

export async function listLeads(filters: LeadFilters) {
  return apiGet<Paged<LeadListItem>>("/crm/leads", filters);
}

/** Detalhe do lead; `null` quando não existe ou está fora do escopo do usuário. */
export async function getLeadDetail(id: string) {
  return apiGetOrNull<LeadDetail>(`/crm/leads/${id}`);
}

export async function listOpenLeadOptions() {
  return apiGet<LeadOption[]>("/crm/leads/options");
}
