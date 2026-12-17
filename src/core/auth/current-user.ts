import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { apiRequest } from "@/core/api/client";
import { AppError } from "@/core/errors/app-error";
import { can } from "@/core/permissions/access";
import type { PermissionKey } from "@/core/permissions/catalog";
import { LOGIN_PATH, PATHNAME_HEADER } from "./constants";
import { getSessionCookie } from "./session-cookie";
import type { AuthUser } from "./types";

/**
 * Usuário da sessão, lido da API (`GET /api/v1/me`) uma vez por requisição.
 * A autorização efetiva acontece sempre no backend; aqui ela só decide o que mostrar.
 */
export const getCurrentUser = cache(async (): Promise<AuthUser | null> => {
  if (!(await getSessionCookie())) return null;
  const result = await apiRequest<AuthUser>("/me");
  if (result.ok) return result.data;
  if (result.error.code === "UNAUTHENTICATED") return null;
  throw new AppError(result.error.code, result.error.message);
});

/** Caminho de retorno após o login, validado para evitar redirecionamento aberto. */
export function sanitizeNextPath(value: string | null | undefined): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return "/";
  if (value.startsWith(LOGIN_PATH)) return "/";
  return value;
}

async function loginRedirectPath(): Promise<string> {
  const next = sanitizeNextPath((await headers()).get(PATHNAME_HEADER));
  return next === "/" ? LOGIN_PATH : `${LOGIN_PATH}?next=${encodeURIComponent(next)}`;
}

/** Exige usuário autenticado; caso contrário, redireciona ao login. */
export async function requireUser(): Promise<AuthUser> {
  const user = await getCurrentUser();
  if (!user) redirect(await loginRedirectPath());
  return user;
}

/**
 * Verificação de permissão para páginas: a página mostra "acesso negado" mantendo a URL
 * e o layout. É só interface — o backend recusa a operação de qualquer forma.
 */
export async function authorizePage(
  permission: PermissionKey,
): Promise<{ allowed: true; user: AuthUser } | { allowed: false; user: AuthUser }> {
  const user = await requireUser();
  return can(user, permission) ? { allowed: true, user } : { allowed: false, user };
}
