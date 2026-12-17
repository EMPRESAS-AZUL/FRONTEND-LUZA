import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getEnv } from "@/config/env";
import { LOGIN_PATH, PATHNAME_HEADER } from "@/core/auth/constants";
import { getSessionCookie } from "@/core/auth/session-cookie";
import type { ActionError, ActionResult } from "@/core/errors/action-result";
import { AppError } from "@/core/errors/app-error";

/**
 * Cliente da API REST v1 do BACKEND-LUZA. Roda só no servidor do frontend: o navegador
 * nunca fala com o backend nem vê o token. Toda resposta segue `{ ok, data }` / `{ ok, error }`.
 */

type Query = Record<string, string | number | boolean | null | undefined | readonly string[]>;

export type ApiRequest = {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  query?: Query;
  /** Token explícito; por padrão, o do cookie de sessão. `null` envia sem sessão (login). */
  token?: string | null;
};

const UNREACHABLE: ActionError = {
  code: "INTERNAL",
  message: "Não foi possível falar com o servidor da LuzaIA. Tente novamente em instantes.",
};

const SAFE_PATH = /^(\/[A-Za-z0-9_-]+)+$/;

function buildUrl(path: string, query?: Query): string {
  const url = new URL(`/api/v1${path}`, getEnv().BACKEND_API_URL);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value === null || value === undefined || value === "") continue;
    if (Array.isArray(value)) value.forEach((item) => url.searchParams.append(key, item));
    else url.searchParams.set(key, String(value));
  }
  return url.toString();
}

/** Repassa ao backend o IP e o navegador de quem acessou (auditoria e limite de tentativas). */
async function forwardedHeaders(): Promise<Record<string, string>> {
  const incoming = await headers();
  const forwarded: Record<string, string> = {};
  const userAgent = incoming.get("user-agent");
  const forwardedFor = incoming.get("x-forwarded-for") ?? incoming.get("x-real-ip");
  if (userAgent) forwarded["user-agent"] = userAgent;
  if (forwardedFor) forwarded["x-forwarded-for"] = forwardedFor;
  return forwarded;
}

/** Chamada à API que nunca lança: devolve `ActionResult` (para Server Actions e rotas). */
export async function apiRequest<T>(path: string, request: ApiRequest = {}): Promise<ActionResult<T>> {
  // Ids vindos do navegador entram no caminho: só segmentos simples (sem "..", barras ou query).
  if (!SAFE_PATH.test(path)) return { ok: false, error: { code: "NOT_FOUND", message: "Registro não encontrado." } };
  const token = request.token === undefined ? await getSessionCookie() : request.token;
  const init: RequestInit = {
    method: request.method ?? "GET",
    cache: "no-store",
    headers: {
      accept: "application/json",
      ...(await forwardedHeaders()),
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...(request.body !== undefined ? { "content-type": "application/json" } : {}),
    },
    body: request.body !== undefined ? JSON.stringify(request.body) : undefined,
  };

  let response: Response;
  try {
    response = await fetch(buildUrl(path, request.query), init);
  } catch (error) {
    console.error("[luzia-frontend] API inacessível", path, error);
    return { ok: false, error: UNREACHABLE };
  }

  try {
    const payload = (await response.json()) as ActionResult<T>;
    if (typeof payload === "object" && payload !== null && "ok" in payload) return payload;
  } catch {
    // corpo não é JSON: tratado abaixo
  }
  console.error("[luzia-frontend] resposta inesperada da API", path, response.status);
  return { ok: false, error: UNREACHABLE };
}

async function loginRedirect(): Promise<never> {
  const pathname = (await headers()).get(PATHNAME_HEADER);
  const next = pathname && pathname !== "/" && !pathname.startsWith(LOGIN_PATH) ? `?next=${encodeURIComponent(pathname)}` : "";
  redirect(`${LOGIN_PATH}${next}`);
}

/**
 * Leitura para páginas (Server Components): devolve os dados ou interrompe a renderização.
 * Sessão expirada leva ao login; demais erros sobem para a fronteira de erro da página.
 */
export async function apiGet<T>(path: string, query?: Query): Promise<T> {
  const result = await apiRequest<T>(path, { query });
  if (result.ok) return result.data;
  if (result.error.code === "UNAUTHENTICATED") return loginRedirect();
  throw new AppError(result.error.code, result.error.message, result.error.fieldErrors);
}

/** Como `apiGet`, para telas de detalhe: 404 (inexistente ou fora do escopo) vira `null` e a página chama `notFound()`. */
export async function apiGetOrNull<T>(path: string, query?: Query): Promise<T | null> {
  const result = await apiRequest<T>(path, { query });
  if (result.ok) return result.data;
  if (result.error.code === "NOT_FOUND") return null;
  if (result.error.code === "UNAUTHENTICATED") return loginRedirect();
  throw new AppError(result.error.code, result.error.message, result.error.fieldErrors);
}
