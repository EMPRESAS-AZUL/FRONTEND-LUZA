import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CircleDashed, Hourglass, PlugZap } from "lucide-react";
import { PageHeader } from "@/components/feedback/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { requireUser } from "@/core/auth/current-user";
import { findActiveModule, findPlannedItem, NAV_MODULES } from "@/navigation/modules";

function pathFromSegments(segments: string[]): string {
  return `/${segments.map((segment) => decodeURIComponent(segment)).join("/")}`;
}

/** Tela que existe no produto mas ainda não foi levada para o frontend separado. */
function findMigratingModule(pathname: string) {
  return findActiveModule(NAV_MODULES, pathname);
}

export async function generateMetadata({ params }: PageProps<"/[...modulo]">): Promise<Metadata> {
  const pathname = pathFromSegments((await params).modulo);
  const planned = findPlannedItem(pathname);
  if (planned) return { title: planned.item.label };
  return { title: findMigratingModule(pathname)?.label ?? "Página não encontrada" };
}

/**
 * Duas situações, ambas sem dados simulados:
 * - módulo planejado (`status: "planned"` em `src/navigation/modules.ts`): documenta o escopo;
 * - tela já existente no produto que ainda não foi migrada para este frontend: informa a etapa.
 * Qualquer outro caminho é 404.
 */
export default async function PlannedModulePage({ params }: PageProps<"/[...modulo]">) {
  await requireUser();
  const pathname = pathFromSegments((await params).modulo);
  const planned = findPlannedItem(pathname);
  if (!planned) {
    const navModule = findMigratingModule(pathname);
    if (!navModule) notFound();
    return <MigratingPage moduleLabel={navModule.label} />;
  }
  const { navModule, item } = planned;

  return (
    <>
      <PageHeader
        title={item.label}
        breadcrumbs={[{ label: navModule.label }, { label: item.label }]}
        meta={<Badge tone="neutral">Planejado · Fase {item.phase}</Badge>}
        description="Este módulo ainda não foi implementado. Nenhum dado ou integração está ativo nesta área."
      />
      <Card className="max-w-3xl">
        <CardContent className="flex flex-col gap-5">
          <div className="flex items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-panel-2 text-ink-3 ring-1 ring-line-soft">
              <CircleDashed className="size-4" aria-hidden />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-ink">Escopo previsto</h2>
              <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm text-ink-2">
                {(item.scope ?? []).map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-md bg-panel-2 p-3 text-sm text-ink-2">
            <PlugZap className="mt-0.5 size-4 shrink-0 text-ink-3" aria-hidden />
            <p>
              Status atual: <strong className="font-medium text-ink">não implementado</strong>. O banco de dados, as
              permissões e as telas deste módulo serão criados na Fase {item.phase} do roadmap, conforme documentado em{" "}
              <code className="font-mono text-xs">docs/modules.md</code>.
            </p>
          </div>
        </CardContent>
      </Card>
    </>
  );
}

function MigratingPage({ moduleLabel }: { moduleLabel: string }) {
  return (
    <>
      <PageHeader
        title={moduleLabel}
        breadcrumbs={[{ label: moduleLabel }]}
        meta={<Badge tone="neutral">Em migração</Badge>}
        description="Esta tela já funciona na plataforma e está sendo levada para o novo frontend."
      />
      <Card className="max-w-3xl">
        <CardContent className="flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-panel-2 text-ink-3 ring-1 ring-line-soft">
            <Hourglass className="size-4" aria-hidden />
          </span>
          <p className="text-sm text-ink-2">
            A separação entre frontend e backend acontece por etapas: Início e sessão primeiro, depois CRM; agentes, IA,
            suporte e WhatsApp; e por fim administração, equipe e configurações. Nenhum dado é exibido aqui até a tela
            ser migrada.
          </p>
        </CardContent>
      </Card>
    </>
  );
}
