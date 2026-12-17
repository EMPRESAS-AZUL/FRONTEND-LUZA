import "server-only";
import { z } from "zod";

/**
 * Variáveis de ambiente do frontend, validadas na primeira leitura (o build não exige backend no ar).
 * O frontend não guarda segredos nem acessa banco: só conhece o endereço da API do backend.
 */
const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  BACKEND_API_URL: z.url("BACKEND_API_URL deve ser uma URL (ex.: http://localhost:4000)").default("http://localhost:4000"),
  APP_URL: z.url().default("http://localhost:3000"),
});

export type AppEnv = z.infer<typeof envSchema>;

let cached: AppEnv | undefined;

export function getEnv(): AppEnv {
  if (cached) return cached;
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`).join("\n");
    throw new Error(`Configuração de ambiente inválida:\n${issues}\nConsulte o arquivo .env.example.`);
  }
  cached = parsed.data;
  return cached;
}

/** Usado apenas por testes para reavaliar o ambiente após alterações em process.env. */
export function resetEnvCache(): void {
  cached = undefined;
}
