"use server";

import { redirect } from "next/navigation";
import { apiRequest } from "@/core/api/client";
import { sanitizeNextPath } from "@/core/auth/current-user";
import { LOGIN_PATH } from "@/core/auth/constants";
import { loginSchema } from "@/core/auth/login-schema";
import { deleteSessionCookie, getSessionCookie, setSessionCookie } from "@/core/auth/session-cookie";
import type { ActionResult } from "@/core/errors/action-result";

/**
 * Login: o backend valida as credenciais (limite de tentativas, auditoria, mensagem genérica)
 * e devolve o token, que fica só no cookie HttpOnly deste frontend. Server Actions têm
 * verificação de Origin nativa do Next.js (proteção CSRF).
 */
export async function loginAction(input: unknown, nextPath?: string): Promise<ActionResult<null>> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: { code: "VALIDATION", message: "Verifique os campos destacados." } };
  }
  const result = await apiRequest<{ token: string; expiresAt: string }>("/auth/login", {
    method: "POST",
    body: parsed.data,
    token: null,
  });
  if (!result.ok) return result;
  await setSessionCookie(result.data.token, new Date(result.data.expiresAt));
  redirect(sanitizeNextPath(nextPath));
}

/** Encerra a sessão: revoga no backend (com auditoria) e remove o cookie. */
export async function logoutAction(): Promise<void> {
  if (await getSessionCookie()) await apiRequest("/auth/logout", { method: "POST" });
  await deleteSessionCookie();
  redirect(LOGIN_PATH);
}
