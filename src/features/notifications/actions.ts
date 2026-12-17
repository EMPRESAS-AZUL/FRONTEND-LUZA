"use server";

import { apiRequest } from "@/core/api/client";
import type { ActionResult } from "@/core/errors/action-result";
import type { NotificationView } from "./types";

export async function fetchNotificationsAction(): Promise<ActionResult<{ items: NotificationView[]; unread: number }>> {
  return apiRequest("/notifications");
}

/** Marca notificações como lidas (todas, ou as `ids` informadas). Só as do próprio usuário. */
export async function markNotificationsReadAction(input: { ids?: string[] }): Promise<ActionResult<null>> {
  return apiRequest<null>("/notifications/read", { method: "POST", body: input });
}
