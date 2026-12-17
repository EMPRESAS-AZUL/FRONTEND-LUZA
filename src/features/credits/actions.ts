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

// Equipe Azul (administração dos créditos da plataforma).

export async function confirmCreditOrderAction(orderId: string, input: unknown): Promise<ActionResult<null>> {
  return apiMutation(`/admin/credits/orders/${orderId}/confirm`, {
    body: input,
    successMessage: "Pagamento confirmado e créditos lançados.",
    revalidate: ["/admin"],
    layout: true,
  });
}

export async function rejectCreditOrderAction(orderId: string, input: unknown): Promise<ActionResult<null>> {
  return apiMutation(`/admin/credits/orders/${orderId}/reject`, { body: input, successMessage: "Pedido cancelado.", revalidate: ["/admin"], layout: true });
}

export async function grantCreditsAction(organizationId: string, input: unknown): Promise<ActionResult<{ balance: number }>> {
  return apiMutation(`/admin/organizations/${organizationId}/credits`, {
    body: input,
    successMessage: "Créditos lançados.",
    revalidate: [`/admin/clientes/${organizationId}`],
  });
}

export async function saveCreditPackageAction(packageId: string | null, input: unknown): Promise<ActionResult<{ id: string }>> {
  return apiMutation(packageId ? `/admin/credits/packages/${packageId}` : "/admin/credits/packages", {
    method: packageId ? "PATCH" : "POST",
    body: input,
    successMessage: "Pacote salvo.",
    revalidate: ["/admin/creditos"],
  });
}

export async function updateAiEditPolicyAction(input: unknown): Promise<ActionResult<null>> {
  return apiMutation("/admin/credits/policy", {
    method: "PUT",
    body: input,
    successMessage: "Regra de cobrança atualizada.",
    revalidate: ["/admin/creditos"],
  });
}
