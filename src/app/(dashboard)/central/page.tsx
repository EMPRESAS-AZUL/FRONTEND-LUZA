import type { Metadata } from "next";
import Link from "next/link";
import { Activity, Bot, Hand, Hourglass, Info, MessageCircle, MessagesSquare, Send, UserPlus } from "lucide-react";
import { StatCard } from "@/components/data/stat-card";
import { AccessDenied } from "@/components/feedback/access-denied";
import { EmptyState } from "@/components/feedback/empty-state";
import { PageHeader } from "@/components/feedback/page-header";
import { ActionButton } from "@/components/forms/action-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { authorizePage } from "@/core/auth/current-user";
import { can } from "@/core/permissions/access";
import { setAgentPausedAction } from "@/features/agent-center/actions";
import { LiveRefresh } from "@/features/agent-center/components/conversation-composer";
import { AGENT_EVENT } from "@/features/agent-center/labels";
import { getAgentCenterOverview } from "@/features/agent-center/queries";
import { AgentOrb } from "@/features/org-agents/components/agent-orb";
import { ORG_AGENT_STATUS } from "@/features/org-agents/labels";
import { formatPhone } from "@/lib/br-documents";
import { formatRelative } from "@/lib/format";

export const metadata: Metadata = { title: "Central de agentes" };

export default async function AgentCenterPage() {
  const auth = await authorizePage("agent_center:read");
  if (!auth.allowed) return <AccessDenied permission="agent_center:read" />;
  const { user } = auth;
  const { stats, agents, events, whatsapp } = await getAgentCenterOverview();
  const canConfigure = can(user, "org_agents:configure");
  const now = new Date();

  return (
    <>
      <LiveRefresh />
      <PageHeader
        title="Central de agentes"
        breadcrumbs={[{ label: "Central" }, { label: "Visão geral" }]}
        description="Acompanhe o que suas agentes estão fazendo pela empresa e assuma qualquer conversa do WhatsApp quando quiser."
        actions={
          <Button asChild variant="primary">
            <Link href="/central/conversas">
              <MessagesSquare /> Conversas
            </Link>
          </Button>
        }
      />

      {whatsapp.status !== "CONNECTED" ? (
        <p className="mb-4 flex gap-2 rounded-2xl bg-panel-2 p-3 text-xs text-ink-2">
          <Info className="mt-px size-3.5 shrink-0 text-ink-3" aria-hidden />
          <span>
            O WhatsApp da empresa ainda não está conectado. As conversas aparecem aqui assim que o canal e as agentes estiverem
            atendendo de verdade — nada nesta tela é simulado.{" "}
            <Link href="/whatsapp" className="font-medium text-ink underline underline-offset-2">
              Ver o canal
            </Link>
          </span>
        </p>
      ) : null}

      <section aria-label="Indicadores" className="mb-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 2xl:grid-cols-6">
        <StatCard label="Conversas em aberto" value={stats.open} icon={<MessageCircle />} href="/central/conversas" />
        <StatCard
          label="Aguardando humano"
          value={stats.waitingHuman}
          icon={<Hourglass />}
          href="/central/conversas?filtro=aguardando"
          tone={stats.waitingHuman > 0 ? "danger" : undefined}
          hint={stats.waitingHuman > 0 ? "a agente pediu ajuda" : "ninguém esperando"}
        />
        <StatCard label="Com humano" value={stats.withHuman} icon={<Hand />} href="/central/conversas?filtro=humano" hint="assumidas pela equipe" />
        <StatCard label="Novas em 24 h" value={stats.started24h} icon={<Activity />} hint="conversas iniciadas" />
        <StatCard label="Respostas das agentes" value={stats.agentMessages24h} icon={<Bot />} hint="nas últimas 24 h" />
        <StatCard label="Leads criados" value={stats.leads30d} icon={<UserPlus />} hint="pelas agentes em 30 dias" href="/crm/leads" />
      </section>

      {stats.pendingOutbox > 0 ? (
        <p className="mb-4 flex items-center gap-2 rounded-2xl bg-warning-soft/60 p-3 text-xs text-ink-2">
          <Send className="size-3.5 shrink-0 text-warning" aria-hidden />
          {stats.pendingOutbox === 1 ? "1 mensagem da equipe aguarda" : `${stats.pendingOutbox} mensagens da equipe aguardam`} envio pelo
          runtime das agentes.
        </p>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Agentes</CardTitle>
              <CardDescription>Pausar uma agente faz ela parar de responder em todas as conversas.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {agents.length === 0 ? (
              <EmptyState compact icon={Bot} title="Nenhuma agente contratada" description="Fale com a equipe Azul pelo Suporte para contratar." />
            ) : (
              <ul className="rows-enter flex flex-col p-2">
                {agents.map((agent) => (
                  <li key={agent.id} className="flex flex-wrap items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors hover:bg-panel-2">
                    <AgentOrb name={agent.displayName} status={agent.status} size="sm" />
                    <div className="min-w-0 flex-1">
                      <Link href={`/central/conversas?agente=${agent.id}`} className="block truncate font-medium text-ink hover:underline">
                        {agent.displayName}
                      </Link>
                      <p className="text-xs text-ink-3">
                        {ORG_AGENT_STATUS[agent.status].label}
                        {agent.whatsappEnabled ? " · no WhatsApp" : " · fora do WhatsApp"} ·{" "}
                        {agent.lastActivityAt ? `ativa ${formatRelative(agent.lastActivityAt, now)}` : "sem atividade"}
                      </p>
                    </div>
                    <Badge tone={agent.openConversations > 0 ? "info" : "neutral"}>
                      {agent.openConversations} {agent.openConversations === 1 ? "conversa" : "conversas"}
                    </Badge>
                    {canConfigure && agent.status !== "SETUP" ? (
                      <ActionButton
                        variant="ghost"
                        action={setAgentPausedAction.bind(null, agent.id, agent.status === "ACTIVE")}
                        confirm={
                          agent.status === "ACTIVE"
                            ? {
                                title: `Pausar ${agent.displayName}?`,
                                description: "Ela para de responder no WhatsApp até ser reativada. As conversas continuam aqui para a equipe assumir.",
                                confirmLabel: "Pausar",
                              }
                            : undefined
                        }
                      >
                        {agent.status === "ACTIVE" ? "Pausar" : "Ativar"}
                      </ActionButton>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>O que as agentes fizeram</CardTitle>
              <CardDescription>Últimos acontecimentos, atualizados automaticamente.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {events.length === 0 ? (
              <EmptyState
                compact
                icon={Activity}
                title="Nenhuma atividade ainda"
                description="Quando as agentes começarem a atender, cada conversa, lead criado e pedido de ajuda aparece aqui."
              />
            ) : (
              <ol className="rows-enter flex flex-col p-2">
                {events.map((event) => {
                  const contact = event.conversation ? event.conversation.contactName || formatPhone(event.conversation.contactPhone) : null;
                  const body = (
                    <>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone={AGENT_EVENT[event.type].tone}>{AGENT_EVENT[event.type].label}</Badge>
                        <span className="text-xs text-ink-3">
                          {event.agent?.displayName ?? event.actorUser?.name ?? "Sistema"}
                          {contact ? ` · ${contact}` : ""} · {formatRelative(event.createdAt, now)}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-ink">{event.summary}</p>
                    </>
                  );
                  return (
                    <li key={event.id}>
                      {event.conversation ? (
                        <Link href={`/central/conversas/${event.conversation.id}`} className="block rounded-2xl px-3 py-2.5 transition-colors hover:bg-panel-2">
                          {body}
                        </Link>
                      ) : (
                        <div className="rounded-2xl px-3 py-2.5">{body}</div>
                      )}
                    </li>
                  );
                })}
              </ol>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
