import "server-only";
import { apiGet, apiGetOrNull } from "@/core/api/client";
import type { DealDetail, DealListItem, DealOption, KanbanData, Paged } from "../types";

export type DealFilters = { q?: string; status?: "OPEN" | "WON" | "LOST"; stageId?: string; ownerId?: string; page: number };

export async function listDeals(filters: DealFilters) {
  return apiGet<Paged<DealListItem> & { totalValue: number }>("/crm/deals", filters);
}

export async function getDealDetail(id: string) {
  return apiGetOrNull<DealDetail>(`/crm/deals/${id}`);
}

export async function getKanban(filters: { ownerId?: string; q?: string }) {
  return apiGet<KanbanData | null>("/crm/deals/kanban", filters);
}

export async function listOpenDealOptions() {
  return apiGet<DealOption[]>("/crm/deals/options");
}
