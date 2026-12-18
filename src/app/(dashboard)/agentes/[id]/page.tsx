import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, MessageCircle, Pause, Play, Sparkles } from "lucide-react";
import { AccessDenied } from "@/components/feedback/access-denied";
import { ActionButton } from "@/components/forms/action-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { authorizePage } from "@/core/auth/current-user";
import { can } from "@/core/permissions/access";
import { setAgentStatusAction } from "@/features/org-agents/actions";
import { AgentOrb } from "@/features/org-agents/components/agent-orb";
import { AgentConfigView } from "@/features/org-agents/components/agent-config-view";
import { EDIT_KIND_LABEL, ORG_AGENT_STATUS } from "@/features/org-agents/labels";
import { getOrganizationAgent } from "@/features/org-agents/queries";
import { formatDate, formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { isUuid } from "@/lib/search-params";

export const metadata: Metadata = { title: "Agente" };

export default async function OrganizationAgentPage({ params }: PageProps<"/agentes/[id]">) {
  const auth = await authorizePage("org_agents:read");
  if (!auth.allowed) return <AccessDenied permission="org_agents:read" />;
  const { user } = auth;
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const agent = await getOrganizationAgent(id);
  if (!agent) notFound();
  const status = ORG_AGENT_STATUS[agent.status];
  const canConfigure = can(user, "org_agents:configure");

  const actions = (
    <div className="flex flex-wrap gap-2">
      {canConfigure ? (
        agent.status === "ACTIVE" ? (
          <ActionButton action={setAgentStatusAction.bind(null, agent.id, "PAUSED")}>
            <Pause /> Pausar
          </ActionButton>
        ) : (
          <ActionButton variant="primary" action={setAgentStatusAction.bind(null, agent.id, "ACTIVE")}>
            <Play /> Ativar
          </ActionButton>
        )
      ) : null}
      {can(user, "ai_chat:use") ? (
        <Button asChild size="sm" variant="primary">
          <Link href={`/ia?agente=${agent.id}`}>
            <Sparkles /> Editar no chat
          </Link>
        </Button>
      ) : null}
    </div>
  );

  return (
    <>
      <nav aria-label="Trilha de navegação" className="mb-3">
        <ol className="flex flex-wrap items-center gap-1 text-[13px] text-ink-3">
          <li>
            <Link href="/agentes" className="hover:text-ink hover:underline">
              Agentes
            </Link>
          </li>
          <li className="flex items-center gap-1">
            <ChevronRight className="size-3" aria-hidden />
            <span aria-current="page">{agent.displayName}</span>
          </li>
        </ol>
      </nav>

      {/* Ficha da agente: o mesmo painel verde do Início, com tema escuro para os controles. */}
      <section data-theme="dark" className="hero-surface relative mb-4 overflow-hidden rounded-[28px] p-5 shadow-surface sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex min-w-0 flex-col items-start gap-4 sm:flex-row">
            <AgentOrb name={agent.displayName} status={agent.status} size="lg" className="float-soft" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-2xl leading-[1.1] font-bold tracking-[-0.04em] text-white sm:text-[2.25rem]">
                  {agent.displayName}
                </h1>
                <Badge tone={status.tone}>{status.label}</Badge>
              </div>
              <p className="mt-1 text-sm text-white/75">
                Baseada em <span className="font-accent text-[#a7e3b0] italic">{agent.baseAgent.name}</span>
                {agent.baseAgent.area ? ` · ${agent.baseAgent.area}` : ""}
              </p>
              {agent.purpose ? <p className="mt-2 max-w-2xl text-sm text-white/85">{agent.purpose}</p> : null}
              <p className="mt-1 max-w-2xl text-xs text-white/60">{status.description}</p>
              <div className="mt-3 flex flex-wrap gap-1.5 text-xs text-white/85">
                <span className="rounded-full bg-white/10 px-2.5 py-1 tabular">Versão {agent.version}</span>
                <span className="rounded-full bg-white/10 px-2.5 py-1">Contratada em {formatDate(agent.contractedAt)}</span>
                {agent.whatsappEnabled ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1">
                    <MessageCircle className="size-3" aria-hidden /> WhatsApp
                  </span>
                ) : null}
              </div>
            </div>
          </div>
          {actions}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,400px)]">
        <Card>
          <CardHeader>
            <CardTitle>Configuração atual</CardTitle>
            <span className="text-xs text-ink-3 tabular">versão {agent.version}</span>
          </CardHeader>
          <CardContent>
            <AgentConfigView config={agent.config} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Histórico de versões</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="rows-enter relative flex flex-col gap-4 before:absolute before:top-2 before:bottom-2 before:left-[15px] before:w-0.5 before:rounded-full before:bg-field">
              {agent.revisions.map((revision, index) => (
                <li key={revision.id} className="relative flex gap-3">
                  <span
                    className={cn(
                      "relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold tabular",
                      index === 0 ? "bg-navy text-on-navy shadow-[0_8px_20px_-8px_var(--navy)]" : "bg-field text-ink-2",
                    )}
                  >
                    v{revision.version}
                  </span>
                  <div className="min-w-0 flex-1 pt-1">
                    <p className="text-sm text-ink">{revision.summary}</p>
                    <p className="text-xs text-ink-3">
                      {EDIT_KIND_LABEL[revision.kind]} · {revision.actor?.name ?? "Sistema"} · {formatDateTime(revision.createdAt)}
                    </p>
                    {revision.creditsSpent ? (
                      <span className="mt-1 inline-block rounded-full bg-gold-soft px-2 py-0.5 text-[11px] font-medium text-gold tabular">
                        {revision.creditsSpent} crédito(s)
                      </span>
                    ) : null}
                  </div>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
