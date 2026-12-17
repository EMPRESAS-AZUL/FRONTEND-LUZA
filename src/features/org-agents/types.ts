import type { AgentEditKind, OrganizationAgentStatus } from "@/core/domain/enums";
import type { AgentConfig } from "./config";

/** Formato JSON de `/api/v1/org-agents` (datas em ISO 8601). */
export type OrganizationAgent = {
  id: string;
  displayName: string;
  purpose: string | null;
  status: OrganizationAgentStatus;
  version: number;
  whatsappEnabled: boolean;
  contractedAt: string;
  updatedAt: string;
  config: AgentConfig;
  baseAgent: { id: string; slug: string; name: string; area: string | null; summary: string | null };
};

export type OrganizationAgentDetail = OrganizationAgent & {
  revisions: {
    id: string;
    version: number;
    kind: AgentEditKind;
    summary: string;
    creditsSpent: number;
    createdAt: string;
    actor: { name: string } | null;
  }[];
};

export type AgentEditResult = {
  version: number;
  summary: string;
  tier: "BASIC" | "ADVANCED";
  creditsSpent: number;
  balance: number;
  freeRemaining: number;
};
