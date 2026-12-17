import "server-only";
import { apiGet, apiGetOrNull } from "@/core/api/client";
import type { AgentCompany, AgentStatus } from "@/core/domain/enums";
import type { IntegrationPoint, IntegrationStatus } from "./integrations/contracts";
import type { AgentDetail, AgentListItem, AgentSyncItem } from "./types";

export type AgentListFilters = { q?: string; status?: AgentStatus; company?: AgentCompany; showRemoved?: boolean };

/** Catálogo, última sincronização e se o cofre está configurado no backend. */
export async function listAgents({ showRemoved, ...filters }: AgentListFilters = {}) {
  return apiGet<{ agents: AgentListItem[]; lastSync: AgentSyncItem | null; vaultConfigured: boolean }>("/admin/agents", {
    ...filters,
    showRemoved: showRemoved ? "1" : undefined,
  });
}

export async function getAgentBySlug(slug: string) {
  return apiGetOrNull<AgentDetail>(`/admin/agents/${slug}`);
}

export async function listIntegrationsWithStatus() {
  return apiGet<(IntegrationPoint & { status: IntegrationStatus; statusDetail: string })[]>("/admin/agents/integrations");
}
