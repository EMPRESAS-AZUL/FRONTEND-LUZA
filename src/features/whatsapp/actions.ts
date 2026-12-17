"use server";

import { apiMutation } from "@/core/api/mutation";
import type { ActionResult } from "@/core/errors/action-result";

export async function requestWhatsAppConnectionAction(input: unknown): Promise<ActionResult<{ ticketId: string }>> {
  return apiMutation("/whatsapp/request", {
    body: input,
    successMessage: "Pedido registrado. Um chamado foi aberto para a equipe Azul.",
    revalidate: ["/whatsapp", "/suporte"],
  });
}

export async function cancelWhatsAppRequestAction(): Promise<ActionResult<null>> {
  return apiMutation("/whatsapp/request", { method: "DELETE", successMessage: "Pedido cancelado.", revalidate: ["/whatsapp"] });
}
