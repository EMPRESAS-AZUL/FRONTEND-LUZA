"use server";

import { apiMutation } from "@/core/api/mutation";
import type { ActionResult } from "@/core/errors/action-result";

function clientPages(clientId?: string) {
  return ["/crm/clientes", ...(clientId ? [`/crm/clientes/${clientId}`] : [])];
}

export async function createClientAction(input: unknown): Promise<ActionResult<{ id: string }>> {
  return apiMutation("/crm/clients", { body: input, successMessage: "Cliente cadastrado.", revalidate: clientPages() });
}

export async function updateClientAction(clientId: string, input: unknown): Promise<ActionResult<null>> {
  return apiMutation(`/crm/clients/${clientId}`, { method: "PATCH", body: input, successMessage: "Alterações salvas.", revalidate: clientPages(clientId) });
}

export async function deleteClientAction(clientId: string): Promise<ActionResult<null>> {
  return apiMutation(`/crm/clients/${clientId}`, { method: "DELETE", successMessage: "Cliente excluído.", revalidate: clientPages() });
}

export async function saveContactAction(clientId: string, contactId: string | null, input: unknown): Promise<ActionResult<{ id: string }>> {
  return apiMutation(contactId ? `/crm/clients/${clientId}/contacts/${contactId}` : `/crm/clients/${clientId}/contacts`, {
    method: contactId ? "PATCH" : "POST",
    body: input,
    successMessage: "Contato salvo.",
    revalidate: clientPages(clientId),
  });
}

export async function deleteContactAction(clientId: string, contactId: string): Promise<ActionResult<null>> {
  return apiMutation(`/crm/clients/${clientId}/contacts/${contactId}`, { method: "DELETE", successMessage: "Contato removido.", revalidate: clientPages(clientId) });
}

export async function saveAddressAction(clientId: string, addressId: string | null, input: unknown): Promise<ActionResult<{ id: string }>> {
  return apiMutation(addressId ? `/crm/clients/${clientId}/addresses/${addressId}` : `/crm/clients/${clientId}/addresses`, {
    method: addressId ? "PATCH" : "POST",
    body: input,
    successMessage: "Endereço salvo.",
    revalidate: clientPages(clientId),
  });
}

export async function deleteAddressAction(clientId: string, addressId: string): Promise<ActionResult<null>> {
  return apiMutation(`/crm/clients/${clientId}/addresses/${addressId}`, { method: "DELETE", successMessage: "Endereço removido.", revalidate: clientPages(clientId) });
}
