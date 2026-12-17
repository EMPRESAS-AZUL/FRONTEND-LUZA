import "server-only";
import { apiGet, apiGetOrNull } from "@/core/api/client";
import type { ContractableAgent, CustomerOrganization, CustomerOrganizationListItem, PlatformOverview } from "./types";

export type OrganizationFilters = { q?: string; status?: "ACTIVE" | "SUSPENDED"; onboarding?: "pendente" | "concluido"; page: number };

export async function listCustomerOrganizations(filters: OrganizationFilters) {
  return apiGet<{ items: CustomerOrganizationListItem[]; total: number }>("/admin/organizations", filters);
}

export async function getPlatformOverview() {
  return apiGet<PlatformOverview>("/admin/overview");
}

/** Empresa cliente e as agentes-base que ela ainda pode contratar. */
export async function getCustomerOrganization(id: string) {
  return apiGetOrNull<{ organization: CustomerOrganization; contractable: ContractableAgent[] }>(`/admin/organizations/${id}`);
}
