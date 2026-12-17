import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Image from "next/image";
import { Logo } from "@/components/brand/logo";
import { getCurrentUser, sanitizeNextPath } from "@/core/auth/current-user";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Entrar" };

const TEAM = ["Lia", "Caio", "Nina", "Theo", "Vera", "Davi", "Carla"];

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const params = await searchParams;
  const next = sanitizeNextPath(typeof params.next === "string" ? params.next : undefined);

  if (await getCurrentUser()) redirect(next);

  return (
    <div className="grid min-h-dvh bg-ground lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <aside data-theme="dark" className="relative hidden overflow-hidden border-r border-line bg-ground p-10 text-ink lg:flex lg:flex-col">
        <Logo />
        {/* Mascote da LuzaIA fundido ao fundo, como no site da marca. */}
        <div className="flex min-h-0 flex-1 items-center justify-center py-6">
          <Image
            src="/brand/luzaia-center.webp"
            alt=""
            aria-hidden
            width={420}
            height={420}
            priority
            className="pointer-events-none h-auto max-h-full w-[min(420px,90%)] object-contain [mask-image:radial-gradient(closest-side,#000_62%,transparent_100%)]"
          />
        </div>
        <div className="max-w-md">
          <p className="text-[2rem] leading-[1.05] font-bold tracking-[-0.045em] text-balance">
            Um time de agentes de IA trabalhando pela sua empresa.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-ink-2">
            Agentes treinadas com o conhecimento do seu negócio, junto com CRM, suporte e WhatsApp.
          </p>
          <ul className="mt-6 flex -space-x-2.5" aria-label="Time de agentes">
            {TEAM.map((name) => (
              <li key={name}>
                <Image
                  src={`/brand/agent-${name.toLowerCase()}.webp`}
                  alt={name}
                  title={name}
                  width={40}
                  height={40}
                  className="size-10 rounded-full object-cover ring-2 ring-ground"
                />
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-8 text-xs text-ink-3">Acesso para empresas clientes e equipe Azul.</p>
      </aside>

      <main className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <h1 className="text-[1.75rem] leading-tight font-bold tracking-[-0.04em] text-ink">Entrar na plataforma</h1>
          <p className="mt-1 text-sm text-ink-2">Use o e-mail e a senha que você recebeu.</p>
          <div className="mt-6 rounded-surface border border-line bg-panel p-5 shadow-surface">
            <LoginForm next={next} />
          </div>
          <p className="mt-6 text-xs leading-relaxed text-ink-3">
            Esqueceu a senha? Peça uma nova senha provisória à equipe Azul.
          </p>
        </div>
      </main>
    </div>
  );
}
