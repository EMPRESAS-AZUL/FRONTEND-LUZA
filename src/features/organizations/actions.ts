"use server";

import { apiMutation } from "@/core/api/mutation";
import type { ActionResult } from "@/core/errors/action-result";
import type { CreatedCredentials } from "./types";

export async function createCustomerOrganizationAction(
  input: unknown,
): Promise<ActionResult<{ organizationId: string; credentials: CreatedCredentials }>> {
  return apiMutation("/admin/organizations", { body: input, revalidate: ["/admin/clientes"] });
}

export async function updateCustomerOrganizationAction(organizationId: string, input: unknown): Promise<ActionResult<null>> {
  return apiMutation(`/admin/organizations/${organizationId}`, {
    method: "PATCH",
    body: input,
    successMessage: "Empresa atualizada.",
    revalidate: [`/admin/clientes/${organizationId}`],
  });
}

export async function setCustomerOrganizationStatusAction(organizationId: string, status: "ACTIVE" | "SUSPENDED"): Promise<ActionResult<null>> {
  return apiMutation(`/admin/organizations/${organizationId}/status`, {
    body: { status },
    successMessage: status === "SUSPENDED" ? "Empresa suspensa e sessões encerradas." : "Empresa reativada.",
    revalidate: ["/admin/clientes"],
    layout: true,
  });
}

export async function addCustomerUserAction(organizationId: string, input: unknown): Promise<ActionResult<CreatedCredentials>> {
  return apiMutation(`/admin/organizations/${organizationId}/users`, { body: input, revalidate: [`/admin/clientes/${organizationId}`] });
}

export async function resetCustomerUserPasswordAction(organizationId: string, userId: string): Promise<ActionResult<CreatedCredentials>> {
  return apiMutation(`/admin/organizations/${organizationId}/users/${userId}/password`, { revalidate: [`/admin/clientes/${organizationId}`] });
}

export async function setCustomerUserStatusAction(
  organizationId: string,
  userId: string,
  status: "ACTIVE" | "INACTIVE",
): Promise<ActionResult<null>> {
  return apiMutation(`/admin/organizations/${organizationId}/users/${userId}/status`, {
    body: { status },
    successMessage: status === "ACTIVE" ? "Usuário reativado." : "Usuário desativado.",
    revalidate: [`/admin/clientes/${organizationId}`],
  });
}
