import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Bot, Check, CheckCheck, Clock, Hand, Info, AlertTriangle } from "lucide-react";
import { AccessDenied } from "@/components/feedback/access-denied";
import { PageHeader } from "@/components/feedback/page-header";
import { ActionButton } from "@/components/forms/action-button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { authorizePage } from "@/core/auth/current-user";
import type { MessageDeliveryStatus } from "@/core/domain/enums";
import { can } from "@/core/permissions/access";
import { conversationAction } from "@/features/agent-center/actions";
import { ConversationComposer, LiveRefresh } from "@/features/agent-center/components/conversation-composer";
import { AGENT_EVENT, CONVERSATION_HANDLER, CONVERSATION_STATUS, DELIVERY_STATUS } from "@/features/agent-center/labels";
import { getAgentConversation } from "@/features/agent-center/queries";
import { LEAD_STATUS } from "@/features/crm/shared/labels";
import { AgentOrb } from "@/features/org-agents/components/agent-orb";
import { formatPhone } from "@/lib/br-documents";
import { formatCode, formatDateTime, formatRelative } from "@/lib/format";
import { isUuid } from "@/lib/search-params";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Conversa" };

const timeFormatter = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });
const dayFormatter = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "long", timeZone: "America/Sao_Paulo" });

function DeliveryIcon({ status }: { status: MessageDeliveryStatus }) {
  const label = DELIVERY_STATUS[status];
  if (status === "PENDING") return <Clock className="size-3" aria-label={label} />;
  if (status === "SENT") return <Check className="size-3" aria-label={label} />;
  if (status === "DELIVERED") return <CheckCheck className="size-3" aria-label={label} />;
  if (status === "READ") return <CheckCheck className="size-3 text-info" aria-label={label} />;
  if (status === "FAILED") return <AlertTriangle className="size-3 text-danger" aria-label={label} />;
  return null;
}

function Info2({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs text-ink-3">{label}</p>
      <div className="text-sm text-ink">{children}</div>
    </div>
  );
}

export default async function AgentConversationPage({ params }: PageProps<"/central/conversas/[id]">) {
  const auth = await authorizePage("agent_center:read");
  if (!auth.allowed) return <AccessDenied permission="agent_center:read" />;
  const { user } = auth;
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const conversation = await getAgentConversation(id);
  if (!conversation) notFound();

  const canReply = can(user, "agent_center:reply");
  const name = conversation.contactName || formatPhone(conversation.contactPhone);
  const closed = conversation.status === "CLOSED";
  const human = conversation.handler === "HUMAN";
  const mine = human && conversation.assignedUser?.id === user.id;
  const now = new Date();
  const days = conversation.messages.map((message) => dayFormatter.format(new Date(message.createdAt)));

  return (
    <>
      <LiveRefresh seconds={10} />
      <PageHeader
        title={name}
        breadcrumbs={[{ label: "Central", href: "/central" }, { label: "Conversas", href: "/central/conversas" }, { label: name }]}
        meta={
          <>
            <Badge tone={CONVERSATION_STATUS[conversation.status].tone}>{CONVERSATION_STATUS[conversation.status].label}</Badge>
            {conversation.status === "OPEN" ? <Badge tone={CONVERSATION_HANDLER[conversation.handler].tone}>{CONVERSATION_HANDLER[conversation.handler].label}</Badge> : null}
          </>
        }
        actions={
          canReply ? (
            <div className="flex flex-wrap gap-2">
              {closed ? (
                <ActionButton action={conversationAction.bind(null, conversation.id, "reopen")}>Reabrir</ActionButton>
              ) : (
                <>
                  {!human ? (
                    <ActionButton
                      variant="primary"
                      action={conversationAction.bind(null, conversation.id, "take_over")}
                      confirm={{
                        title: "Assumir a conversa?",
                        description: "A agente para de responder este contato até você devolver a conversa.",
                        confirmLabel: "Assumir",
                        tone: "primary",
                      }}
                    >
                      <Hand /> Assumir
                    </ActionButton>
                  ) : null}
                  {human || conversation.status === "WAITING_HUMAN" ? (
                    <ActionButton action={conversationAction.bind(null, conversation.id, "return_to_agent")}>
                      <Bot /> Devolver à agente
                    </ActionButton>
                  ) : null}
                  <ActionButton
                    variant="ghost"
                    action={conversationAction.bind(null, conversation.id, "close")}
                    confirm={{ title: "Encerrar a conversa?", description: "Se o contato escrever de novo, ela reabre com a agente.", confirmLabel: "Encerrar", tone: "primary" }}
                  >
                    Encerrar
                  </ActionButton>
                </>
              )}
            </div>
          ) : null
        }
      />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <Card className="flex min-h-[60vh] flex-col overflow-hidden">
          <div className="flex-1 bg-panel-2/60 px-3 py-4 sm:px-5">
            {conversation.messages.length === 0 ? (
              <p className="py-10 text-center text-sm text-ink-3">Nenhuma mensagem nesta conversa.</p>
            ) : (
              <ol className="flex flex-col gap-1.5">
                {conversation.messages.map((message, index) => {
                  const day = days[index];
                  const showDay = index === 0 || day !== days[index - 1];
                  const outgoing = message.author === "AGENT" || message.author === "HUMAN";
                  return (
                    <li key={message.id} className="flex flex-col">
                      {showDay ? (
                        <span className="mx-auto my-2 rounded-full bg-panel px-3 py-0.5 text-[11px] text-ink-3 shadow-surface">{day}</span>
                      ) : null}
                      {message.author === "SYSTEM" ? (
                        <p className="mx-auto max-w-md text-center text-xs text-ink-3">{message.body}</p>
                      ) : (
                        <div
                          className={cn(
                            "max-w-[85%] rounded-2xl px-3 py-2 text-sm shadow-surface sm:max-w-[70%]",
                            outgoing ? "self-end rounded-br-md" : "self-start rounded-bl-md bg-panel text-ink",
                            message.author === "AGENT" && "bg-success-soft text-ink",
                            message.author === "HUMAN" && "bg-info-soft text-ink",
                          )}
                        >
                          {outgoing ? (
                            <p className="mb-0.5 text-[11px] font-semibold text-ink-2">
                              {message.author === "AGENT" ? (conversation.agent?.displayName ?? "Agente") : (message.authorUser?.name ?? "Equipe")}
                            </p>
                          ) : null}
                          <p className="whitespace-pre-line">{message.body}</p>
                          <p className="mt-0.5 flex items-center justify-end gap-1 text-[11px] text-ink-3">
                            {timeFormatter.format(new Date(message.createdAt))}
                            {outgoing ? <DeliveryIcon status={message.deliveryStatus} /> : null}
                            {message.deliveryStatus === "PENDING" ? <span>aguardando envio</span> : null}
                          </p>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
          <div className="border-t border-line-soft bg-panel p-3">
            {!canReply ? (
              <p className="text-center text-xs text-ink-3">Você pode acompanhar, mas não responder conversas.</p>
            ) : closed ? (
              <p className="text-center text-xs text-ink-3">Conversa encerrada. Reabra para responder.</p>
            ) : human ? (
              <div className="flex flex-col gap-2">
                {!mine && conversation.assignedUser ? (
                  <p className="text-xs text-ink-3">{conversation.assignedUser.name} assumiu esta conversa.</p>
                ) : null}
                <ConversationComposer conversationId={conversation.id} />
              </div>
            ) : (
              <p className="flex items-center justify-center gap-1.5 text-center text-xs text-ink-3">
                <Bot className="size-3.5" aria-hidden />
                {conversation.status === "WAITING_HUMAN"
                  ? "A agente pediu um humano. Assuma a conversa para responder."
                  : "A agente está respondendo. Assuma a conversa para escrever."}
              </p>
            )}
          </div>
        </Card>

        <div className="flex flex-col gap-3">
          <Card>
            <CardContent className="grid grid-cols-2 gap-3">
              <Info2 label="Contato">{conversation.contactName ?? "—"}</Info2>
              <Info2 label="WhatsApp">
                <span className="whitespace-nowrap">{formatPhone(conversation.contactPhone)}</span>
              </Info2>
              <Info2 label="Agente">
                {conversation.agent ? (
                  <span className="inline-flex items-center gap-1.5">
                    <AgentOrb name={conversation.agent.displayName} status={conversation.agent.status} size="sm" className="size-5 text-[9px]" />
                    {conversation.agent.displayName}
                  </span>
                ) : (
                  "—"
                )}
              </Info2>
              <Info2 label="Responsável">{conversation.assignedUser?.name ?? (human ? "—" : "A agente")}</Info2>
              <Info2 label="Início">{formatDateTime(conversation.createdAt)}</Info2>
              <Info2 label="Última mensagem">{conversation.lastMessageAt ? formatRelative(conversation.lastMessageAt, now) : "—"}</Info2>
              {conversation.lead ? (
                <div className="col-span-2">
                  <Info2 label="Lead no CRM">
                    <Link href={`/crm/leads/${conversation.lead.id}`} className="font-medium hover:underline">
                      {formatCode("LD", conversation.lead.number)} · {conversation.lead.name}
                    </Link>{" "}
                    <Badge tone={LEAD_STATUS[conversation.lead.status].tone}>{LEAD_STATUS[conversation.lead.status].label}</Badge>
                  </Info2>
                </div>
              ) : null}
            </CardContent>
          </Card>
          {conversation.summary ? (
            <Card>
              <CardHeader>
                <CardTitle>Resumo da agente</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-line text-ink-2">{conversation.summary}</p>
              </CardContent>
            </Card>
          ) : null}
          <Card>
            <CardHeader>
              <CardTitle>Linha do tempo</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {conversation.events.length === 0 ? (
                <p className="p-4 text-sm text-ink-3">Sem eventos.</p>
              ) : (
                <ol className="flex flex-col p-2">
                  {conversation.events.map((event) => (
                    <li key={event.id} className="rounded-2xl px-3 py-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone={AGENT_EVENT[event.type].tone}>{AGENT_EVENT[event.type].label}</Badge>
                        <span className="text-xs text-ink-3">{formatRelative(event.createdAt, now)}</span>
                      </div>
                      <p className="mt-1 text-xs text-ink-2">{event.summary}</p>
                    </li>
                  ))}
                </ol>
              )}
            </CardContent>
          </Card>
          {conversation.agent && conversation.agent.status !== "ACTIVE" ? (
            <p className="flex gap-2 rounded-2xl bg-panel-2 p-3 text-xs text-ink-2">
              <Info className="mt-px size-3.5 shrink-0 text-ink-3" aria-hidden />
              {conversation.agent.displayName} está pausada: ela não responde até ser reativada.
            </p>
          ) : null}
        </div>
      </div>
    </>
  );
}
