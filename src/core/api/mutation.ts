import "server-only";
import { revalidatePath } from "next/cache";
import type { ActionResult } from "@/core/errors/action-result";
import { apiRequest } from "./client";

type MutationOptions = {
  method?: "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  /** Mensagem de sucesso exibida pelo formulário (mesmo texto das antigas Server Actions). */
  successMessage?: string;
  /** Páginas do frontend a atualizar depois do sucesso (`"/"` com `layout: true` atualiza todas). */
  revalidate?: string[];
  layout?: boolean;
};

/** Escrita na API para Server Actions: devolve `ActionResult` e revalida as telas afetadas. */
export async function apiMutation<T>(path: string, options: MutationOptions = {}): Promise<ActionResult<T>> {
  const result = await apiRequest<T>(path, { method: options.method ?? "POST", body: options.body ?? (options.method === "DELETE" ? undefined : {}) });
  if (!result.ok) return result;
  for (const page of options.revalidate ?? []) revalidatePath(page, options.layout ? "layout" : undefined);
  return options.successMessage ? { ...result, message: options.successMessage } : result;
}
