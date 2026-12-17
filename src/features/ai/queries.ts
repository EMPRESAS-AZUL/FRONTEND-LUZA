import "server-only";
import { apiGetOrNull } from "@/core/api/client";
import type { AiMessageRole, OrganizationAgentStatus } from "@/core/domain/enums";
import type { AgentConfig } from "@/features/org-agents/config";

export type ChatData = {
  agent: {
    id: string;
    displayName: string;
    purpose: string | null;
    status: OrganizationAgentStatus;
    version: number;
    config: AgentConfig;
    baseAgent: { name: string; area: string | null };
  };
  messages: { id: string; role: AiMessageRole; content: string; meta: unknown; createdAt: string }[];
};

/** Conversa do usuário com a agente; `null` quando a agente não existe na empresa. */
export async function getChat(agentId: string) {
  return apiGetOrNull<ChatData>(`/ai/chat/${agentId}`);
}
