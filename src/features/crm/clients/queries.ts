import "server-only";
import { apiGet, apiGetOrNull } from "@/core/api/client";
import type { ClientDetail, ClientListItem, ClientOption, Paged } from "../types";

export type ClientFilters = {
  q?: string;
  type?: "INDIVIDUAL" | "COMPANY";
  status?: "ACTIVE" | "INACTIVE";
  segmentId?: string;
  page: number;
};

export async function listClients(filters: ClientFilters) {
  return apiGet<Paged<ClientListItem>>("/crm/clients", filters);
}

export async function getClientDetail(id: string) {
  return apiGetOrNull<ClientDetail>(`/crm/clients/${id}`);
}

export async function listClientOptions() {
  return apiGet<ClientOption[]>("/crm/clients/options");
}
