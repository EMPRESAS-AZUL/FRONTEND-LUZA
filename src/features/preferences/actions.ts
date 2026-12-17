"use server";

import { apiRequest } from "@/core/api/client";
import type { ActionResult } from "@/core/errors/action-result";
import type { UserPreferences } from "@/core/auth/types";

/** Salva preferências de interface do usuário (tema, densidade, painel recolhido). */
export async function updatePreferencesAction(input: Partial<UserPreferences>): Promise<ActionResult<null>> {
  return apiRequest<null>("/me/preferences", { method: "PATCH", body: input });
}
