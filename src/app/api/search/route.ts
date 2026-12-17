import { NextResponse, type NextRequest } from "next/server";
import { getEnv } from "@/config/env";
import { getSessionCookie } from "@/core/auth/session-cookie";

/**
 * Busca global (Ctrl+K) chamada pelo navegador. Repassa à API do backend com o token da
 * sessão, que nunca sai do servidor do frontend. Permissões e escopo são aplicados no backend.
 */
export async function GET(request: NextRequest) {
  const token = await getSessionCookie();
  if (!token) {
    return NextResponse.json({ ok: false, error: { code: "UNAUTHENTICATED", message: "Autenticação necessária." } }, { status: 401 });
  }
  const term = (request.nextUrl.searchParams.get("q") ?? "").slice(0, 100);
  const url = new URL("/api/v1/search", getEnv().BACKEND_API_URL);
  url.searchParams.set("q", term);
  try {
    const response = await fetch(url, { cache: "no-store", headers: { authorization: `Bearer ${token}`, accept: "application/json" } });
    return NextResponse.json(await response.json(), { status: response.status });
  } catch {
    return NextResponse.json({ results: [] }, { status: 502 });
  }
}
