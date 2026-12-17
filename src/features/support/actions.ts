"use server";

import { apiMutation } from "@/core/api/mutation";
import type { ActionResult } from "@/core/errors/action-result";

function ticketPages(ticketId?: string) {
  return [...(ticketId ? [`/suporte/${ticketId}`] : []), "/suporte"];
}

export async function createTicketAction(input: unknown): Promise<ActionResult<{ id: string; number: number }>> {
  return apiMutation("/support/tickets", {
    body: input,
    successMessage: "Chamado aberto. A equipe Azul vai responder por aqui.",
    revalidate: ticketPages(),
  });
}

export async function replyToTicketAction(ticketId: string, input: unknown): Promise<ActionResult<null>> {
  return apiMutation(`/support/tickets/${ticketId}/replies`, { body: input, revalidate: ticketPages(ticketId) });
}

export async function updateTicketAction(ticketId: string, input: unknown): Promise<ActionResult<null>> {
  return apiMutation(`/support/tickets/${ticketId}`, { method: "PATCH", body: input, successMessage: "Chamado atualizado.", revalidate: ticketPages(ticketId) });
}

export async function setOwnTicketOpenAction(ticketId: string, open: boolean): Promise<ActionResult<null>> {
  return apiMutation(`/support/tickets/${ticketId}/open`, {
    body: { open },
    successMessage: open ? "Chamado reaberto." : "Chamado encerrado.",
    revalidate: ticketPages(ticketId),
  });
}
