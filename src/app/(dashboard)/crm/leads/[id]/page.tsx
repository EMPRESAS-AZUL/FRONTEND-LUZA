import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Mail, MessageCircle, Phone, Target } from "lucide-react";
import { DetailList } from "@/components/data/detail-list";
import { AccessDenied } from "@/components/feedback/access-denied";
import { EmptyState } from "@/components/feedback/empty-state";
import { PageHeader } from "@/components/feedback/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar } from "@/components/ui/misc";
import { authorizePage } from "@/core/auth/current-user";
import { can } from "@/core/permissions/access";
import { RecordActivityPanels } from "@/features/crm/activities/components/record-panels";
import { listClientOptions } from "@/features/crm/clients/queries";
import { LeadActions } from "@/features/crm/leads/components/lead-actions";
import { LeadForm } from "@/features/crm/leads/components/lead-form";
import { getLeadDetail } from "@/features/crm/leads/queries";
import { Timeline } from "@/features/crm/shared/components/timeline";
import { DEAL_STATUS, LEAD_STATUS } from "@/features/crm/shared/labels";
import { getDefaultPipelineOf, listOwnerOptions, listSegmentOptions, listSourceOptions } from "@/features/crm/shared/lookups";
import { listEntityTimeline } from "@/features/crm/shared/timeline";
import { formatDocument, formatPhone } from "@/lib/br-documents";
import { formatCode, formatCurrency, formatDateTime } from "@/lib/format";
import { isUuid } from "@/lib/search-params";

export const metadata: Metadata = { title: "Lead" };

export default async function LeadDetailPage({ params }: PageProps<"/crm/leads/[id]">) {
  const auth = await authorizePage("leads:read");
  if (!auth.allowed) return <AccessDenied permission="leads:read" />;
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const lead = await getLeadDetail(id);
  if (!lead) notFound();

  const converted = lead.status === "CONVERTED";
  const permissions = {
    canUpdate: can(auth.user, "leads:update"),
    canConvert: can(auth.user, "leads:convert"),
    canAssign: can(auth.user, "leads:assign"),
    canDelete: can(auth.user, "leads:delete"),
  };
  const canEdit = permissions.canUpdate && !converted;
  const needsConversionData = permissions.canConvert && !converted && lead.status !== "DISCARDED";

  const [owners, sources, segments, clients, pipeline, timeline] = await Promise.all([
    listOwnerOptions(),
    canEdit ? listSourceOptions(lead.sourceId) : Promise.resolve([]),
    canEdit ? listSegmentOptions(lead.segmentId) : Promise.resolve([]),
    needsConversionData ? listClientOptions() : Promise.resolve([]),
    needsConversionData ? getDefaultPipelineOf() : Promise.resolve(null),
    listEntityTimeline({ entityType: "lead", entityId: lead.id }),
  ]);
  const openStages = (pipeline?.stages ?? []).filter((stage) => stage.kind === "OPEN");
  const code = formatCode("LD", lead.number);
  // Número internacional para os links: telefones brasileiros sem DDI ganham o 55.
  const intl = (value: string) => {
    const digits = value.replace(/\D/g, "");
    return digits.length <= 11 ? `55${digits}` : digits;
  };
  // Atalhos de contato: só aparecem os canais que o lead informou.
  const contacts = [
    lead.whatsapp
      ? { label: "WhatsApp", href: `https://wa.me/${intl(lead.whatsapp)}`, external: true, icon: <MessageCircle className="size-3.5" aria-hidden /> }
      : null,
    lead.phone ? { label: "Ligar", href: `tel:+${intl(lead.phone)}`, external: false, icon: <Phone className="size-3.5" aria-hidden /> } : null,
    lead.email ? { label: "E-mail", href: `mailto:${lead.email}`, external: false, icon: <Mail className="size-3.5" aria-hidden /> } : null,
  ].filter((contact) => contact !== null);
  const contactCard =
    contacts.length > 0 ? (
      <section className="hero-surface rounded-surface p-5 shadow-surface">
        <div className="flex items-center gap-3">
          <Avatar name={lead.name} className="size-11 bg-white/12 text-sm text-white" />
          <div className="min-w-0">
            <p className="truncate font-semibold text-white">{lead.name}</p>
            <p className="truncate text-xs text-white/65">{lead.companyName ?? code}</p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {contacts.map((contact) => (
            <a
              key={contact.label}
              href={contact.href}
              {...(contact.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition-[background-color,transform] hover:-translate-y-px hover:bg-white/20"
            >
              {contact.icon}
              {contact.label}
            </a>
          ))}
        </div>
      </section>
    ) : null;

  return (
    <>
      <PageHeader
        title={lead.name}
        description={[code, lead.companyName].filter(Boolean).join(" · ")}
        breadcrumbs={[{ label: "CRM" }, { label: "Leads", href: "/crm/leads" }, { label: lead.name }]}
        meta={
          <Badge tone={LEAD_STATUS[lead.status].tone} dot>
            {LEAD_STATUS[lead.status].label}
          </Badge>
        }
        actions={
          <LeadActions
            lead={{ id: lead.id, name: lead.name, companyName: lead.companyName, document: lead.document, ownerId: lead.ownerId, status: lead.status }}
            permissions={permissions}
            owners={owners}
            clients={clients.map((client) => ({ id: client.id, name: `${client.name} (${formatCode("CL", client.number)})` }))}
            openStages={openStages}
          />
        }
      />

      {converted && lead.client ? (
        <div className="mb-4 flex items-start gap-3 rounded-2xl bg-success-soft px-4 py-3 text-sm">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
          <p className="text-ink-2">
            Convertido em {formatDateTime(lead.convertedAt)}
            {lead.convertedBy ? ` por ${lead.convertedBy.name}` : ""}. Cliente:{" "}
            <Link href={`/crm/clientes/${lead.client.id}`} className="font-medium text-info hover:underline">
              {lead.client.name}
            </Link>
            . Os dados do lead ficam preservados como histórico.
          </p>
        </div>
      ) : null}
      {lead.status === "DISCARDED" && lead.discardReason ? (
        <div className="mb-4 rounded-2xl bg-warning-soft px-4 py-3 text-sm text-ink-2">
          <span className="font-medium text-ink">Motivo do descarte:</span> {lead.discardReason}
        </div>
      ) : null}

      {/* No celular os atalhos de contato vêm antes do formulário. */}
      {contactCard ? <div className="mb-4 lg:hidden">{contactCard}</div> : null}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex min-w-0 flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Dados do lead</CardTitle>
            </CardHeader>
            <CardContent>
              {canEdit ? (
                <LeadForm
                  key={lead.updatedAt}
                  mode="edit"
                  leadId={lead.id}
                  owners={owners}
                  sources={sources}
                  segments={segments}
                  canAssign={permissions.canAssign}
                  defaults={{
                    name: lead.name,
                    companyName: lead.companyName ?? "",
                    document: lead.document ?? "",
                    email: lead.email ?? "",
                    phone: lead.phone ?? "",
                    whatsapp: lead.whatsapp ?? "",
                    sourceId: lead.sourceId ?? "",
                    segmentId: lead.segmentId ?? "",
                    interest: lead.interest ?? "",
                    ownerId: lead.ownerId ?? "",
                    status: lead.status === "CONVERTED" ? "QUALIFIED" : lead.status,
                    notes: lead.notes ?? "",
                  }}
                />
              ) : (
                <DetailList
                  columns={2}
                  items={[
                    { label: "Empresa", value: lead.companyName },
                    { label: "CPF/CNPJ", value: lead.document ? formatDocument(lead.document) : null },
                    { label: "E-mail", value: lead.email },
                    { label: "Telefone", value: lead.phone ? formatPhone(lead.phone) : null },
                    { label: "WhatsApp", value: lead.whatsapp ? formatPhone(lead.whatsapp) : null },
                    { label: "Segmento", value: lead.segment?.name },
                    { label: "Interesse", value: lead.interest, wide: true },
                    { label: "Observações", value: lead.notes, wide: true },
                  ]}
                />
              )}
            </CardContent>
          </Card>
          <RecordActivityPanels actor={auth.user} target={{ leadId: lead.id }} owners={owners} />
        </div>

        <aside className="flex min-w-0 flex-col gap-4">
          {contactCard ? <div className="hidden lg:block">{contactCard}</div> : null}
          <Card>
            <CardHeader>
              <CardTitle>Resumo</CardTitle>
            </CardHeader>
            <CardContent>
              <DetailList
                items={[
                  { label: "Responsável", value: lead.owner?.name ?? "Sem responsável" },
                  { label: "Origem", value: lead.source?.name },
                  { label: "Recebido em", value: formatDateTime(lead.receivedAt) },
                  { label: "Cadastrado por", value: lead.createdBy.name },
                ]}
              />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Oportunidades</CardTitle>
            </CardHeader>
            {lead.deals.length === 0 ? (
              <EmptyState compact icon={Target} title="Nenhuma oportunidade" description="Converta o lead para abrir uma oportunidade." />
            ) : (
              <ul className="rows-enter flex flex-col p-2">
                {lead.deals.map((deal) => (
                  <li key={deal.id}>
                    <Link href={`/crm/oportunidades/${deal.id}`} className="block rounded-2xl px-3 py-2.5 transition-colors hover:bg-panel-2">
                      <span className="block truncate text-sm font-medium text-ink">{deal.title}</span>
                      <span className="mt-0.5 flex items-center gap-2 text-xs text-ink-3">
                        {formatCurrency(deal.value.toString())} · {deal.stage.name}
                        <Badge tone={DEAL_STATUS[deal.status].tone}>{DEAL_STATUS[deal.status].label}</Badge>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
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
