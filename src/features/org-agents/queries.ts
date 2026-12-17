import "server-only";
import { apiGet, apiGetOrNull } from "@/core/api/client";
import type { OrganizationAgent, OrganizationAgentDetail } from "./types";

/** Agentes contratadas pela empresa do usuário. */
export async function listOrganizationAgents() {
  return apiGet<OrganizationAgent[]>("/org-agents");
}

export async function getOrganizationAgent(id: string) {
  return apiGetOrNull<OrganizationAgentDetail>(`/org-agents/${id}`);
}
