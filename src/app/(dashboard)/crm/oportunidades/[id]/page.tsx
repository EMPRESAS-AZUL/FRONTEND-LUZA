import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2, XCircle } from "lucide-react";
import { CountUp } from "@/components/motion/motion";
import { DetailList } from "@/components/data/detail-list";
import { AccessDenied } from "@/components/feedback/access-denied";
import { PageHeader } from "@/components/feedback/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { authorizePage } from "@/core/auth/current-user";
import { can } from "@/core/permissions/access";
import { RecordActivityPanels } from "@/features/crm/activities/components/record-panels";
import { DealStageSelect, DeleteDealButton } from "@/features/crm/deals/components/deal-actions";
import { DealForm } from "@/features/crm/deals/components/deal-form";
import { getDealDetail } from "@/features/crm/deals/queries";
import { Timeline } from "@/features/crm/shared/components/timeline";
import { DEAL_STATUS } from "@/features/crm/shared/labels";
import { getDefaultPipelineOf, listOwnerOptions } from "@/features/crm/shared/lookups";
import { listEntityTimeline } from "@/features/crm/shared/timeline";
import { formatCode, formatCurrency, formatDateOnly, formatDateTime, toDateInputValue } from "@/lib/format";
import { isUuid } from "@/lib/search-params";

export const metadata: Metadata = { title: "Oportunidade" };

export default async function DealDetailPage({ params }: PageProps<"/crm/oportunidades/[id]">) {
  const auth = await authorizePage("deals:read");
  if (!auth.allowed) return <AccessDenied permission="deals:read" />;
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const deal = await getDealDetail(id);
  if (!deal) notFound();

  const canEdit = can(auth.user, "deals:update");
  const canAssign = can(auth.user, "deals:view_all");
  const [owners, pipeline, timeline] = await Promise.all([
    listOwnerOptions(),
    canEdit ? getDefaultPipelineOf() : Promise.resolve(null),
    listEntityTimeline({ entityType: "deal", entityId: deal.id }),
  ]);
  // A troca de etapa usa as etapas ativas do pipeline da própria oportunidade.
  // Os formulários de edição usam `key={updatedAt}` para recarregar os valores após mudanças feitas fora deles.
  const stages = pipeline && pipeline.id === deal.pipelineId ? pipeline.stages : [];
  const value = Number(deal.value);

  return (
    <>
      <PageHeader
        title={deal.title}
        description={[formatCode("OP", deal.number), deal.client?.name ?? (deal.lead ? `${deal.lead.name} (lead)` : null)].filter(Boolean).join(" · ")}
        breadcrumbs={[{ label: "CRM" }, { label: "Oportunidades", href: "/crm/oportunidades" }, { label: deal.title }]}
        meta={
          <Badge tone={DEAL_STATUS[deal.status].tone} dot>
            {DEAL_STATUS[deal.status].label}
          </Badge>
        }
        actions={
          <>
            {canEdit && stages.length > 0 ? <DealStageSelect dealId={deal.id} stageId={deal.stage.id} stages={stages} /> : null}
            {can(auth.user, "deals:delete") ? <DeleteDealButton dealId={deal.id} title={deal.title} /> : null}
          </>
        }
      />

      {deal.status === "WON" ? (
        <div className="mb-4 flex items-center gap-3 rounded-2xl bg-success-soft px-4 py-3 text-sm text-ink-2">
          <CheckCircle2 className="size-4 shrink-0 text-success" aria-hidden />
          Ganha em {formatDateTime(deal.closedAt)}.
        </div>
      ) : null}
      {deal.status === "LOST" ? (
        <div className="mb-4 flex items-start gap-3 rounded-2xl bg-danger-soft px-4 py-3 text-sm text-ink-2">
          <XCircle className="mt-0.5 size-4 shrink-0 text-danger" aria-hidden />
          <p>
            Perdida em {formatDateTime(deal.closedAt)}.{deal.lostReason ? <> Motivo: {deal.lostReason}</> : null}
          </p>
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex min-w-0 flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Dados da oportunidade</CardTitle>
            </CardHeader>
            <CardContent>
              {canEdit ? (
                <DealForm
                  key={deal.updatedAt}
                  mode="edit"
                  dealId={deal.id}
                  owners={owners}
                  canAssign={canAssign}
                  defaults={{
                    title: deal.title,
                    ownerId: deal.ownerId ?? "",
                    productInterest: deal.productInterest ?? "",
                    value: value.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
                    probability: String(deal.probability),
                    expectedCloseDate: toDateInputValue(deal.expectedCloseDate),
                    description: deal.description ?? "",
                  }}
                />
              ) : (
                <DetailList
                  columns={2}
                  items={[
                    { label: "Produto ou agente de interesse", value: deal.productInterest },
                    { label: "Valor estimado", value: formatCurrency(value) },
                    { label: "Probabilidade", value: `${deal.probability}%` },
                    { label: "Previsão de fechamento", value: formatDateOnly(deal.expectedCloseDate) },
                    { label: "Descrição", value: deal.description, wide: true },
                  ]}
                />
              )}
            </CardContent>
          </Card>
          <RecordActivityPanels actor={auth.user} target={{ dealId: deal.id }} owners={owners} />
        </div>

        <aside className="flex min-w-0 flex-col gap-4">
          {/* Valor em destaque, no painel verde do Início. */}
          <section className="hero-surface rounded-surface p-5 shadow-surface">
            <p className="text-xs text-white/65">Valor estimado</p>
            <CountUp value={value} format="currency" className="mt-1 block text-[1.75rem] leading-tight font-semibold text-white" />
            <div className="mt-4 flex items-center justify-between text-xs text-white/70">
              <span>Probabilidade</span>
              <span className="tabular font-medium text-white">{deal.probability}%</span>
            </div>
            <div aria-hidden className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-[linear-gradient(90deg,#5fbf6e,#a7e3b0)]" style={{ width: `${Math.max(deal.probability, 2)}%` }} />
            </div>
            <p className="mt-3 text-xs text-white/70">
              Valor ponderado <span className="font-medium text-[#a7e3b0] tabular">{formatCurrency((value * deal.probability) / 100)}</span>
            </p>
          </section>
          <Card>
            <CardHeader>
              <CardTitle>Resumo</CardTitle>
            </CardHeader>
            <CardContent>
              <DetailList
                items={[
                  {
                    label: deal.client ? "Cliente" : "Lead",
                    value: deal.client ? (
                      <Link href={`/crm/clientes/${deal.client.id}`} className="text-info hover:underline">
                        {deal.client.name}
                      </Link>
                    ) : deal.lead ? (
                      <Link href={`/crm/leads/${deal.lead.id}`} className="text-info hover:underline">
                        {deal.lead.name}
                      </Link>
                    ) : null,
                  },
                  { label: "Etapa", value: `${deal.stage.name} · desde ${formatDateTime(deal.stageEnteredAt)}` },
                  { label: "Responsável", value: deal.owner?.name ?? "Sem responsável" },
                  { label: "Criada por", value: `${deal.createdBy.name} em ${formatDateOnly(deal.createdAt)}` },
                ]}
              />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Movimentação no pipeline</CardTitle>
            </CardHeader>
            <ol className="rows-enter flex flex-col gap-3 px-5 py-4 text-sm">
              {deal.stageChanges.map((change) => (
                <li key={change.id}>
                  <p className="flex flex-wrap items-center gap-1.5 text-ink">
                    {change.fromStage ? (
                      <>
                        <span className="rounded-full bg-field px-2.5 py-0.5 text-xs text-ink-2">{change.fromStage.name}</span>
                        <ArrowRight className="size-3.5 text-ink-3" aria-hidden />
                        <span className="rounded-full bg-gold-soft px-2.5 py-0.5 text-xs font-medium text-gold">{change.toStage.name}</span>
                      </>
                    ) : (
                      <>
                        Entrada em <span className="rounded-full bg-gold-soft px-2.5 py-0.5 text-xs font-medium text-gold">{change.toStage.name}</span>
                      </>
                    )}
                  </p>
                  <p className="text-xs text-ink-3">
                    {change.changedBy?.name ?? "Sistema"} · {formatDateTime(change.changedAt)}
                  </p>
                </li>
              ))}
            </ol>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Histórico</CardTitle>
            </CardHeader>
            <Timeline events={timeline} />
          </Card>
        </aside>
      </div>
    </>
  );
}
