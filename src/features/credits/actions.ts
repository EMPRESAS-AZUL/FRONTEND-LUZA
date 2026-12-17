"use server";

import { apiMutation } from "@/core/api/mutation";
import type { ActionResult } from "@/core/errors/action-result";

export async function requestCreditPurchaseAction(packageId: string): Promise<ActionResult<{ id: string; number: number }>> {
  return apiMutation("/credits/orders", {
    body: { packageId },
    successMessage: "Pedido registrado. Os créditos entram após a confirmação do pagamento.",
    revalidate: ["/ia/creditos"],
  });
}

export async function cancelOwnCreditOrderAction(orderId: string): Promise<ActionResult<null>> {
  return apiMutation(`/credits/orders/${orderId}/cancel`, { successMessage: "Pedido cancelado.", revalidate: ["/ia/creditos"] });
}
