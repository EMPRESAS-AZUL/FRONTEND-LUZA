import "server-only";
import { apiGet, apiGetOrNull } from "@/core/api/client";
import type { TicketCategory, TicketPriority, TicketStatus } from "@/core/domain/enums";

export type TicketListItem = {
  id: string;
  number: number;
  subject: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  createdAt: string;
  updatedAt: string;
  firstResponseDueAt: string;
  resolutionDueAt: string;
  firstRespondedAt: string | null;
  resolvedAt: string | null;
  organization: { name: string; tradeName: string | null };
  requester: { name: string };
  assignee: { name: string } | null;
};

export type TicketDetail = {
  id: string;
  number: number;
  subject: string;
  description: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  createdAt: string;
  firstResponseDueAt: string;
  resolutionDueAt: string;
  firstRespondedAt: string | null;
  resolvedAt: string | null;
  closedAt: string | null;
  assigneeId: string | null;
  organization: { id: string; name: string; tradeName: string | null };
  requester: { name: string; email: string };
  assignee: { name: string } | null;
  agent: { displayName: string } | null;
  messages: { id: string; body: string; internal: boolean; createdAt: string; author: { name: string; organizationId: string }; fromTeam: boolean }[];
  /** O usuário é da equipe Azul (vê notas internas e controla o chamado). */
  staff: boolean;
};

/** Filtro `status`: `abertos` (padrão), um status específico ou `undefined` para todos. */
export async function listTickets(filters: { status?: TicketStatus | "abertos"; q?: string; page: number }) {
  return apiGet<{ items: TicketListItem[]; total: number; staff: boolean }>("/support/tickets", {
    ...filters,
    status: filters.status ?? "todos",
  });
}

export async function getTicket(ticketId: string) {
  return apiGetOrNull<TicketDetail>(`/support/tickets/${ticketId}`);
}

/** Equipe Azul que pode assumir chamados. */
export async function listSupportStaff() {
  return apiGet<{ id: string; name: string }[]>("/support/staff");
}
