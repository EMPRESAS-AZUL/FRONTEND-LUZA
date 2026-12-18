import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CalendarDays,
  CircleDollarSign,
  Contact,
  ListChecks,
  Percent,
  Target,
  Trophy,
  UserRoundPlus,
  UsersRound,
} from "lucide-react";
import { AccessDenied } from "@/components/feedback/access-denied";
import { StatCard } from "@/components/data/stat-card";
import { EmptyState } from "@/components/feedback/empty-state";
import { CountUp, Stagger, StaggerItem } from "@/components/motion/motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { authorizePage } from "@/core/auth/current-user";
import { can } from "@/core/permissions/access";
import { apiGet } from "@/core/api/client";
import { OrganizationSummary } from "@/features/dashboard/organization-summary";
import type { DashboardData } from "@/features/dashboard/types";
import { ConversionGauge, StageColumns } from "@/features/dashboard/widgets";
import { ACTIVITY_TYPE, LEAD_STATUS } from "@/features/crm/shared/labels";
import { APP_TIME_ZONE, formatCode, formatCurrency, formatDateTime, formatNumber, formatRelative } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Visão geral" };

function greeting(now: Date): string {
  const hour = Number(new Intl.DateTimeFormat("pt-BR", { hour: "numeric", hour12: false, timeZone: APP_TIME_ZONE }).format(now));
  if (hour < 12) return "Bom dia";
  if (hour < 18) return "Boa tarde";
  return "Boa noite";
}

/** Data no fuso de referência, no formato AAAA-MM-DD (para agrupar por dia). */
const dayKeyFormatter = new Intl.DateTimeFormat("en-CA", { timeZone: APP_TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" });
const weekdayShort = new Intl.DateTimeFormat("pt-BR", { weekday: "short", timeZone: "UTC" });
const todayLong = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long", timeZone: APP_TIME_ZONE });

/**
 * Semana atual (segunda a domingo) no fuso de Brasília, com a quantidade de atividades
 * pendentes do usuário que vencem em cada dia (a partir da lista que a API já devolve).
 */
function currentWeek(now: Date, dueDates: (string | null)[]) {
  const todayKey = dayKeyFormatter.format(now);
  const [year, month, day] = todayKey.split("-").map(Number) as [number, number, number];
  const today = new Date(Date.UTC(year, month - 1, day, 12));
  const mondayOffset = (today.getUTCDay() + 6) % 7;
  const counts = new Map<string, number>();
  for (const due of dueDates) {
    if (!due) continue;
    const key = dayKeyFormatter.format(new Date(due));
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setUTCDate(today.getUTCDate() - mondayOffset + index);
    const key = date.toISOString().slice(0, 10);
    return {
      key,
      weekday: weekdayShort.format(date).replace(".", ""),
      day: date.getUTCDate(),
      isToday: key === todayKey,
      count: counts.get(key) ?? 0,
    };
  });
}

export default async function DashboardPage() {
  const auth = await authorizePage("dashboard:read");
  if (!auth.allowed) return <AccessDenied permission="dashboard:read" />;
  const { user } = auth;
  const data = await apiGet<DashboardData>("/dashboard");
  const now = new Date();
  const firstName = user.name.split(" ")[0];
  const organizationName = user.organization.tradeName ?? user.organization.name;
  const week = data.activities ? currentWeek(now, data.activities.upcoming.map((activity) => activity.dueAt)) : [];

  const heroStats = [
    data.activities && { label: "Atividades hoje", value: data.activities.today, href: "/crm/atividades?filtro=hoje" },
    data.activities && { label: "Atrasadas", value: data.activities.overdue, href: "/crm/atividades?filtro=atrasadas", alert: data.activities.overdue > 0 },
    data.leads && { label: "Leads novos", value: data.leads.new, href: "/crm/leads" },
  ].filter(Boolean) as { label: string; value: number; href: string; alert?: boolean }[];

  return (
    <Stagger className="flex flex-col gap-4 sm:gap-5">
      {/* Destaque: saudação, empresa e os números do dia. */}
      <StaggerItem>
        <section aria-labelledby="saudacao" className="hero-surface relative overflow-hidden rounded-[28px] px-5 py-6 sm:px-8 sm:py-8">
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <p className="text-[13px] font-medium text-white/60 first-letter:uppercase">{todayLong.format(now)}</p>
              <h1 id="saudacao" className="mt-1 text-[1.9rem] leading-[1.05] font-bold tracking-[-0.04em] sm:text-[2.6rem]">
                {greeting(now)},{" "}
                <span className="font-accent font-normal tracking-[-0.02em] text-[#a7e3b0] italic">{firstName}</span>
              </h1>
              <p className="mt-2 text-sm text-white/70 sm:hidden">{organizationName}</p>
              <p className="mt-2 hidden max-w-xl text-[15px] text-white/70 sm:block">
                {organizationName} · indicadores calculados a partir dos registros da empresa, de acordo com o seu nível de acesso.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {can(user, "leads:create") ? (
                  <Link
                    href="/crm/leads/novo"
                    className="inline-flex h-10 items-center gap-2 rounded-full bg-[#f4f1ea] px-4 text-sm font-semibold text-[#0a1f14] transition-transform hover:-translate-y-0.5 active:translate-y-0 [&_svg]:size-4"
                  >
                    <UserRoundPlus aria-hidden /> Novo lead
                  </Link>
                ) : null}
                {data.deals ? (
                  <Link
                    href="/crm/pipeline"
                    className="inline-flex h-10 items-center gap-2 rounded-full bg-white/10 px-4 text-sm font-medium text-white backdrop-blur transition-colors hover:bg-white/15 [&_svg]:size-4"
                  >
                    Abrir pipeline <ArrowRight aria-hidden />
                  </Link>
                ) : null}
              </div>
            </div>
            {heroStats.length > 0 ? (
              <ul className="grid shrink-0 grid-cols-3 gap-2 sm:gap-3 lg:w-[400px]">
                {heroStats.map((stat) => (
                  <li key={stat.label}>
                    <Link
                      href={stat.href}
                      className="flex h-full flex-col gap-1 rounded-2xl bg-white/[0.07] p-3 backdrop-blur transition-colors hover:bg-white/[0.12] sm:p-4"
                    >
                      <span className={cn("text-2xl font-bold tracking-tight sm:text-3xl", stat.alert ? "text-[#ffb4a8]" : "text-white")}>
                        <CountUp value={stat.value} />
                      </span>
                      <span className="text-[11px] leading-tight text-white/60 sm:text-xs">{stat.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </section>
      </StaggerItem>

      <OrganizationSummary summary={data.organizationSummary} />

      {/* Indicadores principais. */}
      <StaggerItem>
        <section aria-label="Indicadores" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          {data.leads ? (
            <StatCard
              label="Leads em aberto"
              value={data.leads.open}
              hint={`${formatNumber(data.leads.last30)} recebidos nos últimos 30 dias`}
              href="/crm/leads"
              icon={<Contact />}
            />
          ) : null}
          {data.deals ? (
            <StatCard
              label="Pipeline em aberto"
              value={data.deals.openValue}
              format="currency"
              hint={`${formatNumber(data.deals.openCount)} oportunidades em andamento`}
              href="/crm/pipeline"
              icon={<CircleDollarSign />}
            />
          ) : null}
          {data.deals ? (
            <StatCard
              label="Ganhos no mês"
              value={data.deals.wonMonthValue}
              format="currency"
              hint={`${formatNumber(data.deals.wonMonthCount)} oportunidades ganhas`}
              href="/crm/oportunidades?status=WON"
              icon={<Trophy />}
            />
          ) : null}
          {data.clients ? (
            <StatCard label="Clientes ativos" value={data.clients.active} hint="Pessoas físicas e jurídicas" href="/crm/clientes" icon={<UsersRound />} />
          ) : null}
          {data.leads ? (
            data.leads.conversionRate === null ? (
              <StatCard label="Taxa de conversão de leads" display="—" hint="Sem leads registrados para calcular" icon={<Percent />} />
            ) : (
              <StatCard
                label="Taxa de conversão de leads"
                value={data.leads.conversionRate * 100}
                format="percent"
                hint={`${formatNumber(data.leads.converted)} de ${formatNumber(data.leads.total)} leads convertidos`}
                icon={<Percent />}
              />
            )
          ) : null}
          {data.activities ? (
            <StatCard
              label="Minhas atividades atrasadas"
              value={data.activities.overdue}
              hint={`${formatNumber(data.activities.today)} vencem ainda hoje`}
              href="/crm/atividades?filtro=atrasadas"
              icon={<AlertTriangle />}
              tone={data.activities.overdue > 0 ? "danger" : undefined}
            />
          ) : null}
        </section>
      </StaggerItem>

      {/* Funil e conversão. */}
      {data.deals || data.leads ? (
        <StaggerItem className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          {data.deals ? (
            <Card>
              <CardHeader className="items-center">
                <div>
                  <CardTitle className="text-base">Oportunidades por etapa</CardTitle>
                  <CardDescription>Em andamento no funil padrão.</CardDescription>
                </div>
                <Button asChild variant="ghost" size="sm">
                  <Link href="/crm/pipeline">Abrir pipeline</Link>
                </Button>
              </CardHeader>
              <CardContent className="pt-2">
                {data.deals.stages.length === 0 ? (
                  <EmptyState compact icon={Target} title="Nenhum funil padrão configurado" description="Configure as etapas em Configurações › CRM." />
                ) : data.deals.openCount === 0 ? (
                  <EmptyState
                    compact
                    icon={Target}
                    title="Nenhuma oportunidade em andamento"
                    description="As oportunidades criadas aparecerão distribuídas pelas etapas do funil."
                  />
                ) : (
                  <>
                    <StageColumns stages={data.deals.stages} />
                    <p className="mt-4 flex flex-wrap items-baseline justify-between gap-2 text-sm text-ink-2">
                      <span>{formatNumber(data.deals.openCount)} oportunidades em andamento</span>
                      <span className="tabular font-semibold text-ink">{formatCurrency(data.deals.openValue)}</span>
                    </p>
                  </>
                )}
              </CardContent>
            </Card>
          ) : null}

          {data.leads ? (
            <Card>
              <CardHeader className="items-center">
                <div>
                  <CardTitle className="text-base">Conversão de leads</CardTitle>
                  <CardDescription>Leads convertidos em clientes.</CardDescription>
                </div>
                <Button asChild variant="ghost" size="sm">
                  <Link href="/crm/leads">Ver leads</Link>
                </Button>
              </CardHeader>
              <CardContent className="pt-2">
                {data.leads.conversionRate === null ? (
                  <EmptyState compact icon={Percent} title="Ainda não há leads" description="A taxa aparece quando houver leads registrados." />
                ) : (
                  <div className="flex items-center gap-6">
                    <ConversionGauge rate={data.leads.conversionRate} />
                    <div className="min-w-0 flex-1">
                      <p className="text-4xl font-bold tracking-[-0.04em] text-ink">
                        <CountUp value={data.leads.conversionRate * 100} format="percent" />
                      </p>
                      <p className="mt-1 text-sm text-ink-2">
                        {formatNumber(data.leads.converted)} de {formatNumber(data.leads.total)} leads convertidos
                      </p>
                      <dl className="mt-4 grid grid-cols-2 gap-2">
                        <div className="rounded-2xl bg-panel-2 p-3">
                          <dt className="text-xs text-ink-3">Em aberto</dt>
                          <dd className="tabular text-lg font-semibold text-ink">{formatNumber(data.leads.open)}</dd>
                        </div>
                        <div className="rounded-2xl bg-panel-2 p-3">
                          <dt className="text-xs text-ink-3">Últimos 30 dias</dt>
                          <dd className="tabular text-lg font-semibold text-ink">{formatNumber(data.leads.last30)}</dd>
                        </div>
                      </dl>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ) : null}
        </StaggerItem>
      ) : null}

      {/* Agenda e leads recentes. */}
      {data.activities || data.leads ? (
        <StaggerItem className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {data.activities ? (
            <Card>
              <CardHeader className="items-center">
                <div>
                  <CardTitle className="text-base">Minhas próximas atividades</CardTitle>
                  <CardDescription>Pendências sob sua responsabilidade, por prazo.</CardDescription>
                </div>
                <Button asChild variant="ghost" size="sm">
                  <Link href="/crm/atividades">Ver todas</Link>
                </Button>
              </CardHeader>
              <CardContent className="pt-1 pb-3">
                <ol aria-label="Semana atual" className="grid grid-cols-7 gap-1 sm:gap-1.5">
                  {week.map((day) => (
                    <li
                      key={day.key}
                      aria-current={day.isToday ? "date" : undefined}
                      className={cn(
                        "flex flex-col items-center gap-0.5 rounded-2xl py-2 text-center",
                        day.isToday ? "bg-navy text-on-navy" : "bg-panel-2 text-ink-2",
                      )}
                    >
                      <span className={cn("text-[11px] capitalize", day.isToday ? "text-on-navy/80" : "text-ink-3")}>{day.weekday}</span>
                      <span className="tabular text-sm font-semibold">{day.day}</span>
                      <span className="flex h-1.5 items-center gap-0.5">
                        {day.count > 0 ? <span className="sr-only">{`${day.count} atividades`}</span> : null}
                        {Array.from({ length: Math.min(3, day.count) }, (_, index) => (
                          <span key={index} aria-hidden className={cn("size-1 rounded-full", day.isToday ? "bg-on-navy" : "bg-gold-mark")} />
                        ))}
                      </span>
                    </li>
                  ))}
                </ol>
              </CardContent>
              <div className="px-2 pb-2">
                {data.activities.upcoming.length === 0 ? (
                  <EmptyState compact icon={ListChecks} title="Nenhuma atividade pendente" description="Ligações, reuniões e follow-ups atribuídos a você aparecerão aqui." />
                ) : (
                  <ul className="flex flex-col gap-1">
                    {data.activities.upcoming.map((activity) => {
                      const overdue = activity.dueAt !== null && new Date(activity.dueAt) < now;
                      const related = activity.deal?.title ?? activity.client?.name ?? activity.lead?.name;
                      return (
                        <li key={activity.id}>
                          <Link href={`/crm/atividades?atividade=${activity.id}`} className="flex items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors hover:bg-panel-2">
                            <span
                              className={cn(
                                "flex size-9 shrink-0 items-center justify-center rounded-xl",
                                overdue ? "bg-danger-soft text-danger" : "bg-gold-soft text-gold",
                              )}
                            >
                              {overdue ? <AlertTriangle className="size-4" aria-label="Atrasada" /> : <CalendarClock className="size-4" aria-hidden />}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm text-ink">{activity.subject}</span>
                              <span className="block truncate text-xs text-ink-3">
                                {ACTIVITY_TYPE[activity.type].label}
                                {related ? ` · ${related}` : ""}
                              </span>
                            </span>
                            <span className={cn("shrink-0 text-right text-xs", overdue ? "font-medium text-danger" : "text-ink-2")}>
                              {activity.dueAt ? formatDateTime(activity.dueAt) : "Sem prazo"}
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </Card>
          ) : null}

          {data.leads ? (
            <Card>
              <CardHeader className="items-center">
                <div>
                  <CardTitle className="text-base">Leads recentes em aberto</CardTitle>
                  <CardDescription>Últimos leads que ainda aguardam tratamento.</CardDescription>
                </div>
                <Button asChild variant="ghost" size="sm">
                  <Link href="/crm/leads">Ver leads</Link>
                </Button>
              </CardHeader>
              <div className="px-2 pb-2">
                {data.leads.recent.length === 0 ? (
                  <EmptyState compact icon={CalendarDays} title="Nenhum lead em aberto" description="Cadastre um lead para iniciar o acompanhamento comercial." />
                ) : (
                  <ul className="flex flex-col gap-1">
                    {data.leads.recent.map((lead) => (
                      <li key={lead.id}>
                        <Link href={`/crm/leads/${lead.id}`} className="flex items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors hover:bg-panel-2">
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-panel-2 text-xs font-semibold text-ink-2" aria-hidden>
                            {lead.name.trim().charAt(0).toUpperCase()}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm text-ink">{lead.name}</span>
                            <span className="block truncate text-xs text-ink-3">
                              <span className="tabular font-mono">{formatCode("LD", lead.number)}</span> · {lead.companyName ?? "Sem empresa"} ·{" "}
                              {lead.owner?.name ?? "Sem responsável"}
                            </span>
                          </span>
                          <span className="flex shrink-0 flex-col items-end gap-1">
                            <Badge tone={LEAD_STATUS[lead.status].tone}>{LEAD_STATUS[lead.status].label}</Badge>
                            <span className="hidden text-[11px] text-ink-3 sm:block">{formatRelative(lead.receivedAt)}</span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </Card>
          ) : null}
        </StaggerItem>
      ) : null}
    </Stagger>
  );
}
