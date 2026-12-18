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

  const headline = (
    <>
      Um time de agentes de IA trabalhando{" "}
      <span className="font-accent font-normal tracking-[-0.02em] text-[#a7e3b0] italic">pela sua empresa.</span>
    </>
  );

  return (
    <div className="app-backdrop grid min-h-dvh gap-3 p-3 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <aside data-theme="dark" className="hero-surface relative hidden overflow-hidden rounded-[28px] p-10 lg:flex lg:flex-col">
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
            className="float-soft pointer-events-none h-auto max-h-full w-[min(420px,90%)] object-contain [mask-image:radial-gradient(closest-side,#000_62%,transparent_100%)]"
          />
        </div>
        <div className="max-w-md">
          <p className="text-[2.25rem] leading-[1.05] font-bold tracking-[-0.045em] text-balance text-white">{headline}</p>
          <p className="mt-3 text-sm leading-relaxed text-white/70">
            Agentes treinadas com o conhecimento do seu negócio, junto com CRM, suporte e WhatsApp.
          </p>
          <ul className="page-enter mt-6 flex -space-x-2.5" aria-label="Time de agentes">
            {TEAM.map((name) => (
              <li key={name} className="transition-transform duration-200 hover:z-10 hover:-translate-y-1">
                <Image
                  src={`/brand/agent-${name.toLowerCase()}.webp`}
                  alt={name}
                  title={name}
                  width={40}
                  height={40}
                  className="size-10 rounded-full object-cover ring-2 ring-[#0f2c1c]"
                />
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-8 text-xs text-white/55">Acesso para empresas clientes e equipe Azul.</p>
      </aside>

      <main className="flex items-center justify-center px-3 py-6 sm:p-6">
        <div className="page-enter w-full max-w-sm">
          {/* Celular e tablet: o painel da marca vira um cartão compacto acima do formulário. */}
          <div data-theme="dark" className="hero-surface mb-8 flex items-center gap-4 overflow-hidden rounded-[24px] p-5 lg:hidden">
            <div className="min-w-0 flex-1">
              <Logo />
              <p className="mt-3 text-lg leading-[1.15] font-bold tracking-[-0.03em] text-white">{headline}</p>
            </div>
            <Image
              src="/brand/luzaia-center.webp"
              alt=""
              aria-hidden
              width={96}
              height={96}
              priority
              className="float-soft pointer-events-none size-24 shrink-0 object-contain [mask-image:radial-gradient(closest-side,#000_62%,transparent_100%)]"
            />
          </div>
          <h1 className="text-[1.75rem] leading-tight font-bold tracking-[-0.04em] text-ink">Entrar na plataforma</h1>
          <p className="mt-1 text-sm text-ink-2">Use o e-mail e a senha que você recebeu.</p>
          <div className="mt-6 rounded-[24px] bg-panel p-5 shadow-lift sm:p-6">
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
