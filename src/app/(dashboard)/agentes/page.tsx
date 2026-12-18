import type { Metadata } from "next";
import Link from "next/link";
import { Bot, MessageCircle, Sparkles } from "lucide-react";
import { AccessDenied } from "@/components/feedback/access-denied";
import { EmptyState } from "@/components/feedback/empty-state";
import { PageHeader } from "@/components/feedback/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Lift, Stagger, StaggerItem } from "@/components/motion/motion";
import { authorizePage } from "@/core/auth/current-user";
import { can } from "@/core/permissions/access";
import { AgentOrb } from "@/features/org-agents/components/agent-orb";
import { ORG_AGENT_STATUS } from "@/features/org-agents/labels";
import { listOrganizationAgents } from "@/features/org-agents/queries";
import { formatRelative } from "@/lib/format";

export const metadata: Metadata = { title: "Minhas agentes" };

export default async function OrganizationAgentsPage() {
  const auth = await authorizePage("org_agents:read");
  if (!auth.allowed) return <AccessDenied permission="org_agents:read" />;
  const { user } = auth;
  const agents = await listOrganizationAgents();
  const customer = user.organization.kind === "CUSTOMER";

  return (
    <>
      <PageHeader
        title="Minhas agentes"
        breadcrumbs={[{ label: "Agentes" }]}
        description="Agentes de IA contratadas pela sua empresa. Cada uma usa a base de conhecimento da empresa e a configuração definida por vocês."
      />
      {agents.length === 0 ? (
        <EmptyState
          icon={Bot}
          title="Nenhuma agente contratada ainda"
          description={
            customer
              ? "Fale com a equipe Azul pelo Suporte para contratar sua primeira agente."
              : "A equipe Azul contrata agentes para as empresas clientes em Administração > Empresas clientes."
          }
          action={
            customer && can(user, "support:create") ? (
              <Button asChild variant="primary">
                <Link href="/suporte/novo">Falar com o suporte</Link>
              </Button>
            ) : null
          }
        />
      ) : (
        <Stagger className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 xl:grid-cols-3">
          {agents.map((agent) => {
            const status = ORG_AGENT_STATUS[agent.status];
            return (
              <StaggerItem key={agent.id}>
                <Lift>
                  <Card className="flex h-full flex-col gap-4 p-5">
                    <div className="flex items-start gap-3">
                      <AgentOrb name={agent.displayName} status={agent.status} />
                      <div className="min-w-0 flex-1">
                        <h2 className="truncate text-base font-semibold text-ink">
                          <Link href={`/agentes/${agent.id}`} className="hover:underline">
                            {agent.displayName}
                          </Link>
                        </h2>
                        <p className="truncate text-xs text-ink-3">
                          {agent.baseAgent.name}
                          {agent.baseAgent.area ? ` · ${agent.baseAgent.area}` : ""}
                        </p>
                      </div>
                      <Badge tone={status.tone}>{status.label}</Badge>
                    </div>
                    {agent.purpose ? <p className="line-clamp-3 text-sm text-ink-2">{agent.purpose}</p> : null}
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-ink-2">
                      <span className="rounded-full bg-field px-2.5 py-1 tabular">Versão {agent.version}</span>
                      <span className="rounded-full bg-field px-2.5 py-1">Alterada {formatRelative(agent.updatedAt)}</span>
                      {agent.whatsappEnabled ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2.5 py-1 text-success">
                          <MessageCircle className="size-3" aria-hidden /> WhatsApp
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-auto flex flex-wrap gap-2 pt-1">
                      <Button asChild size="sm">
                        <Link href={`/agentes/${agent.id}`}>Detalhes</Link>
                      </Button>
                      {can(user, "ai_chat:use") ? (
                        <Button asChild size="sm" variant="primary">
                          <Link href={`/ia?agente=${agent.id}`}>
                            <Sparkles /> Editar no chat
                          </Link>
                        </Button>
                      ) : null}
                    </div>
                  </Card>
                </Lift>
              </StaggerItem>
            );
          })}
        </Stagger>
      )}
    </>
  );
}
