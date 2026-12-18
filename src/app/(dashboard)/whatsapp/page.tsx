import type { Metadata } from "next";
import Link from "next/link";
import { Info, MessageCircle } from "lucide-react";
import { AccessDenied } from "@/components/feedback/access-denied";
import { PageHeader } from "@/components/feedback/page-header";
import { ActionButton } from "@/components/forms/action-button";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { authorizePage } from "@/core/auth/current-user";
import { can } from "@/core/permissions/access";
import { setAgentWhatsappAction } from "@/features/org-agents/actions";
import { AgentOrb } from "@/features/org-agents/components/agent-orb";
import { ORG_AGENT_STATUS } from "@/features/org-agents/labels";
import { cancelWhatsAppRequestAction } from "@/features/whatsapp/actions";
import { WhatsAppRequestForm } from "@/features/whatsapp/components/whatsapp-request-form";
import { getWhatsAppChannel } from "@/features/whatsapp/queries";
import type { WhatsAppStatus } from "@/core/domain/enums";
import { formatDateTime } from "@/lib/format";
import { formatPhone as formatBrPhone } from "@/lib/br-documents";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "WhatsApp" };

const STATUS: Record<WhatsAppStatus, { label: string; tone: BadgeTone; description: string }> = {
  NOT_CONNECTED: { label: "Não conectado", tone: "neutral", description: "Nenhum número está ligado às agentes." },
  SETUP_REQUESTED: { label: "Conexão solicitada", tone: "warning", description: "A equipe Azul recebeu o pedido e vai orientar os próximos passos pelo Suporte." },
  CONNECTED: { label: "Conectado", tone: "success", description: "As agentes habilitadas atendem por este número." },
  DISCONNECTED: { label: "Desconectado", tone: "danger", description: "A conexão caiu. Abra um chamado para restabelecer." },
};

const TILE: Record<BadgeTone, string> = {
  neutral: "bg-field text-ink-2",
  info: "bg-info-soft text-info",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
  gold: "bg-gold-soft text-gold",
};

export default async function WhatsAppPage() {
  const auth = await authorizePage("whatsapp:read");
  if (!auth.allowed) return <AccessDenied permission="whatsapp:read" />;
  const { user } = auth;
  const { channel, agents, providerConnected } = await getWhatsAppChannel();
  const status = STATUS[channel?.status ?? "NOT_CONNECTED"];
  const canManage = can(user, "whatsapp:manage");
  const requestable = !channel || channel.status === "NOT_CONNECTED" || channel.status === "DISCONNECTED";

  return (
    <>
      <PageHeader
        title="WhatsApp"
        breadcrumbs={[{ label: "WhatsApp" }, { label: "Canal" }]}
        meta={<Badge tone={status.tone}>{status.label}</Badge>}
        description="Número da sua empresa em que as agentes vão atender os clientes."
      />
      <div className="flex max-w-4xl flex-col gap-4">
        <Card className="flex flex-col gap-4 p-5 text-sm">
          <div className="flex items-center gap-4">
            <span className={cn("relative flex size-12 shrink-0 items-center justify-center rounded-2xl sm:size-14", TILE[status.tone])}>
              {channel?.status === "CONNECTED" ? (
                <span className="absolute inset-0 animate-ping rounded-2xl bg-success/25 motion-reduce:hidden" aria-hidden />
              ) : null}
              <MessageCircle className="relative size-6" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="text-xs text-ink-3">Status do canal</p>
              <h2 className="text-lg font-semibold text-ink">{status.label}</h2>
              <p className="text-ink-2">{status.description}</p>
            </div>
          </div>
          <div className="flex flex-col gap-3 empty:hidden">
            {channel?.phoneNumber ? (
              <p className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-field px-3 py-1 font-medium tabular text-ink">{formatBrPhone(channel.phoneNumber)}</span>
                <span className="text-ink-2">{channel.displayName}</span>
              </p>
            ) : null}
            {channel?.requestedAt ? (
              <p className="text-ink-2">
                Pedido feito por {channel.requestedBy?.name ?? "—"} em {formatDateTime(channel.requestedAt)}.{" "}
                <Link href="/suporte" className="font-medium text-ink underline underline-offset-2">
                  Acompanhar no Suporte
                </Link>
              </p>
            ) : null}
            {!providerConnected ? (
              <p className="flex gap-2 rounded-2xl bg-panel-2 p-3 text-xs text-ink-2">
                <Info className="mt-px size-3.5 shrink-0 text-ink-3" aria-hidden />
                <span>
                  A integração com o provedor do WhatsApp ainda não foi ativada na plataforma. Por isso o status só muda para
                  “Conectado” quando a conexão real existir — nenhuma mensagem é enviada ou recebida por enquanto.
                </span>
              </p>
            ) : null}
            {canManage && channel?.status === "SETUP_REQUESTED" ? (
              <div>
                <ActionButton
                  action={cancelWhatsAppRequestAction}
                  confirm={{ title: "Cancelar o pedido de conexão?", description: "O chamado já aberto continua no Suporte.", confirmLabel: "Cancelar pedido" }}
                >
                  Cancelar pedido
                </ActionButton>
              </div>
            ) : null}
          </div>
        </Card>

        {canManage && requestable ? (
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Pedir conexão</CardTitle>
                <CardDescription>Registra o pedido e abre um chamado para a equipe Azul configurar o número.</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <WhatsAppRequestForm
                defaults={{ phoneNumber: channel?.phoneNumber ?? "", displayName: channel?.displayName ?? user.organization.tradeName ?? user.organization.name }}
              />
            </CardContent>
          </Card>
        ) : null}

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Agentes no WhatsApp</CardTitle>
              <CardDescription>Escolha quais agentes vão atender pelo WhatsApp quando o canal estiver conectado.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {agents.length === 0 ? (
              <p className="p-4 text-sm text-ink-3">Nenhuma agente contratada.</p>
            ) : (
              <ul className="rows-enter flex flex-col p-2">
                {agents.map((agent) => (
                  <li key={agent.id} className="flex flex-wrap items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors hover:bg-panel-2">
                    <AgentOrb name={agent.displayName} status={agent.status} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-ink">{agent.displayName}</p>
                      <p className="text-xs text-ink-3">{ORG_AGENT_STATUS[agent.status].label}</p>
                    </div>
                    {agent.whatsappEnabled ? <Badge tone="success">Habilitada</Badge> : <Badge>Desabilitada</Badge>}
                    {canManage ? (
                      <ActionButton variant="ghost" action={setAgentWhatsappAction.bind(null, agent.id, !agent.whatsappEnabled)}>
                        {agent.whatsappEnabled ? "Desabilitar" : "Habilitar"}
                      </ActionButton>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
