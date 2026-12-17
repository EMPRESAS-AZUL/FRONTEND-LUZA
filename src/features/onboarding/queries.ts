import "server-only";
import { apiGet } from "@/core/api/client";
import type { QuizAnswers } from "./quiz";

export async function getOnboardingState() {
  return apiGet<{ answers: QuizAnswers; currentStep: number; completed: boolean; totalSteps: number }>("/onboarding");
}
