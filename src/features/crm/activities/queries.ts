import "server-only";
import { apiGet, apiGetOrNull } from "@/core/api/client";
import type { ActivityType } from "@/core/domain/enums";
import type { ActivityItem, NoteItem, Paged, RecordTarget } from "../types";

export const ACTIVITY_VIEWS = ["pendentes", "atrasadas", "hoje", "concluidas", "todas"] as const;
export type ActivityView = (typeof ACTIVITY_VIEWS)[number];

export async function listActivities(filters: { view: ActivityView; type?: ActivityType; ownerId?: string; q?: string; page: number }) {
  return apiGet<Paged<ActivityItem>>("/crm/activities", filters);
}

export async function getActivity(id: string) {
  return apiGetOrNull<ActivityItem>(`/crm/activities/${id}`);
}

/** Atividades e anotações de um registro (lead, cliente ou oportunidade). */
export async function getRecordActivity(target: RecordTarget) {
  return apiGet<{ activities: ActivityItem[]; notes: NoteItem[] }>("/crm/activities/record", target);
}
