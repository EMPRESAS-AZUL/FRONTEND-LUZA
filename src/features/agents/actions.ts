"use server";

import { apiMutation } from "@/core/api/mutation";
import type { ActionResult } from "@/core/errors/action-result";
import type { AgentSyncResult } from "./types";

export async function syncAgentsAction(): Promise<ActionResult<AgentSyncResult>> {
  return apiMutation("/admin/agents/sync", { revalidate: ["/admin/agentes"], layout: true });
}
