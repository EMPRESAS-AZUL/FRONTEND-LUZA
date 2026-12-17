import "server-only";
import { apiGet } from "@/core/api/client";
import type { TimelineEvent } from "../types";

export type { TimelineEvent };

type TimelineTarget = { entityType: "lead" | "client" | "deal"; entityId: string };

/** Histórico do registro (trilha de auditoria), já filtrado pelo escopo do usuário. */
export async function listEntityTimeline(target: TimelineTarget) {
  return apiGet<TimelineEvent[]>("/crm/timeline", { [`${target.entityType}Id`]: target.entityId });
}
