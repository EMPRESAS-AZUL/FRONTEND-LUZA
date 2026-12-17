import { NextResponse } from "next/server";
import { getEnv } from "@/config/env";

/** Saúde do frontend e da conexão com a API do backend (sem dados sensíveis). */
export async function GET() {
  let backend = "unreachable";
  try {
    const response = await fetch(new URL("/api/health", getEnv().BACKEND_API_URL), { cache: "no-store" });
    backend = response.ok ? "ok" : "error";
  } catch {
    // backend fora do ar
  }
  return NextResponse.json({ status: "ok", backend }, { status: backend === "ok" ? 200 : 503 });
}
