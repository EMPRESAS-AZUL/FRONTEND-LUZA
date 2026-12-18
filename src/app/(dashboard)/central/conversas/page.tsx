import type { Metadata } from "next";
import Link from "next/link";
import { MessagesSquare, Phone } from "lucide-react";
import { FilterTabs } from "@/components/data/filter-tabs";
import { ListToolbar, SearchFilter, SelectFilter } from "@/components/data/list-toolbar";
import { Pagination } from "@/components/data/pagination";
import { AccessDenied } from "@/components/feedback/access-denied";
import { EmptyState } from "@/components/feedback/empty-state";
import { PageHeader } from "@/components/feedback/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { authorizePage } from "@/core/auth/current-user";
import { LiveRefresh } from "@/features/agent-center/components/conversation-composer";
import { CONVERSATION_HANDLER, CONVERSATION_STATUS, FILTER_LABEL } from "@/features/agent-center/labels";
import { CONVERSATION_FILTERS, listAgentConversations } from "@/features/agent-center/queries";
import { formatPhone } from "@/lib/br-documents";
import { formatNumber, formatRelative } from "@/lib/format";
import { PAGE_SIZE, buildHref, enumParam, pageParam, stringParam, uuidParam } from "@/lib/search-params";
import { cn, initials } from "@/lib/utils";

export const metadata: Metadata = { title: "Conversas das agentes" };

export default async function AgentConversationsPage({ searchParams }: PageProps<"/central/conversas">) {
  const auth = await authorizePage("agent_center:read");
  if (!auth.allowed) return <AccessDenied permission="agent_center:read" />;
  const params = await searchParams;
  const page = pageParam(params);
  const filter = enumParam(params, "filtro", CONVERSATION_FILTERS) ?? "abertas";
  const agentId = uuidParam(params, "agente");
  const q = stringParam(params, "q", 80);
  const { items, total, counts, agents } = await listAgentConversations({ filter, agentId, q, page });
  const now = new Date();

  return (
    <>
      <LiveRefresh />
      <PageHeader
        title="Conversas"
        breadcrumbs={[{ label: "Central", href: "/central" }, { label: "Conversas" }]}
        description="Todas as conversas do WhatsApp atendidas pelas agentes. Abra uma para ler, assumir ou devolver à agente."
      />
      <FilterTabs
        label="Filtro de conversas"
        items={CONVERSATION_FILTERS.map((key) => ({
          key,
          label: `${FILTER_LABEL[key]} · ${formatNumber(counts[key])}`,
          href: buildHref("/central/conversas", params, { filtro: key === "abertas" ? undefined : key, pagina: undefined }),
          active: filter === key,
        }))}
      />
      <ListToolbar>
        <SearchFilter placeholder="Buscar por nome ou telefone…" grow />
        {agents.length > 1 ? (
          <SelectFilter param="agente" label="Agente" allLabel="Todas" options={agents.map((agent) => ({ value: agent.id, label: agent.displayName }))} />
        ) : null}
      </ListToolbar>
      {items.length === 0 ? (
        <EmptyState
          icon={MessagesSquare}
          title={q || agentId ? "Nenhuma conversa encontrada" : "Nenhuma conversa neste filtro"}
          description={
            q || agentId
              ? "Tente outro nome, telefone ou agente."
              : "Quando as agentes atenderem pelo WhatsApp, as conversas aparecem aqui em tempo real."
          }
        />
      ) : (
        <Card>
          <CardContent className="p-0">
            <ul className="rows-enter flex flex-col divide-y divide-line-soft">
              {items.map((conversation) => {
                const name = conversation.contactName || formatPhone(conversation.contactPhone);
                const unread = conversation.unreadCount > 0;
                return (
                  <li key={conversation.id}>
                    <Link
                      href={`/central/conversas/${conversation.id}`}
                      className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-panel-2"
                    >
                      <span
                        aria-hidden
                        className={cn(
                          "flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold",
                          conversation.status === "WAITING_HUMAN" ? "bg-warning-soft text-warning" : "bg-field text-ink-2",
                        )}
                      >
                        {conversation.contactName ? initials(conversation.contactName) : <Phone className="size-4" />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline gap-2">
                          <p className={cn("truncate text-sm text-ink", unread ? "font-semibold" : "font-medium")}>{name}</p>
                          {conversation.contactName ? (
                            <span className="hidden truncate text-xs text-ink-3 sm:inline">{formatPhone(conversation.contactPhone)}</span>
                          ) : null}
                          <span className="ml-auto shrink-0 text-xs text-ink-3">
                            {conversation.lastMessageAt ? formatRelative(conversation.lastMessageAt, now) : "—"}
                          </span>
                        </div>
                        <div className="mt-0.5 flex items-center gap-2">
                          <p className={cn("min-w-0 flex-1 truncate text-xs", unread ? "text-ink" : "text-ink-3")}>
                            {conversation.lastMessagePreview ?? "Sem mensagens"}
                          </p>
                          {unread ? (
                            <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-success px-1.5 text-[11px] font-semibold text-white">
                              {conversation.unreadCount}
                            </span>
                          ) : null}
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          {conversation.status !== "OPEN" ? (
                            <Badge tone={CONVERSATION_STATUS[conversation.status].tone}>{CONVERSATION_STATUS[conversation.status].label}</Badge>
                          ) : null}
                          {conversation.status === "OPEN" ? (
                            <Badge tone={CONVERSATION_HANDLER[conversation.handler].tone}>
                              {conversation.handler === "HUMAN" && conversation.assignedUser
                                ? `Com ${conversation.assignedUser.name}`
                                : CONVERSATION_HANDLER[conversation.handler].label}
                            </Badge>
                          ) : null}
                          {conversation.agent ? <span className="text-xs text-ink-3">{conversation.agent.displayName}</span> : null}
                        </div>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>
      )}
      <Pagination path="/central/conversas" params={params} page={page} pageSize={PAGE_SIZE} total={total} />
    </>
  );
}
