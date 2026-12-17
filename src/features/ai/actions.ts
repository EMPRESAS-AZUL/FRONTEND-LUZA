"use server";

import { apiMutation } from "@/core/api/mutation";
import type { ActionResult } from "@/core/errors/action-result";
import type { AgentEditResult } from "@/features/org-agents/types";

export async function sendChatMessageAction(agentId: string, text: string): Promise<ActionResult<{ reply: string; suggestion: string | null }>> {
  return apiMutation(`/ai/chat/${agentId}/messages`, { body: { text }, revalidate: ["/ia"] });
}

export async function applyChatEditAction(agentId: string, edit: unknown): Promise<ActionResult<AgentEditResult>> {
  return apiMutation(`/ai/chat/${agentId}/edits`, { body: edit, revalidate: ["/ia", `/agentes/${agentId}`] });
}
