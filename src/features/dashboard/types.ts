import type { ActivityType, LeadStatus, WhatsAppStatus } from "@/core/domain/enums";

/** Resposta de `GET /api/v1/dashboard`. Cada bloco é `null` quando o usuário não tem a permissão. */
export type DashboardData = {
  leads: {
    open: number;
    new: number;
    last30: number;
    total: number;
    converted: number;
    conversionRate: number | null;
    recent: {
      id: string;
      number: number;
      name: string;
      companyName: string | null;
      status: LeadStatus;
      receivedAt: string;
      owner: { name: string } | null;
    }[];
  } | null;
  clients: { active: number } | null;
  deals: {
    openCount: number;
    openValue: number;
    wonMonthCount: number;
    wonMonthValue: number;
    stages: { id: string; name: string; color: string | null; count: number; value: number }[];
  } | null;
  activities: {
    overdue: number;
    today: number;
    upcoming: {
      id: string;
      type: ActivityType;
      subject: string;
      dueAt: string | null;
      lead: { id: string; name: string } | null;
      client: { id: string; name: string } | null;
      deal: { id: string; title: string } | null;
    }[];
  } | null;
  /** Só para empresas clientes; `null` para a equipe interna. */
  organizationSummary: OrganizationSummaryData | null;
};

export type OrganizationSummaryData = {
  agents: { total: number; active: number } | null;
  credits: { balance: number; freeRemaining: number } | null;
  openTickets: number | null;
  whatsappStatus: WhatsAppStatus | null;
  knowledgeEntries: number | null;
};
