"use server";

import { apiMutation } from "@/core/api/mutation";
import type { ActionResult } from "@/core/errors/action-result";

export async function saveOnboardingStepAction(stepId: string, input: unknown): Promise<ActionResult<{ nextStep: number }>> {
  return apiMutation(`/onboarding/steps/${stepId}`, { body: input });
}

export async function completeOnboardingAction(): Promise<ActionResult<{ knowledgeEntries: number; agentsUpdated: number }>> {
  return apiMutation("/onboarding/complete", { revalidate: ["/"], layout: true });
}
