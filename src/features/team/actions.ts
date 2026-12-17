"use server";

import { apiMutation } from "@/core/api/mutation";
import type { ActionResult } from "@/core/errors/action-result";

export async function createUserAction(input: unknown): Promise<ActionResult<{ id: string }>> {
  return apiMutation("/team/users", { body: input, successMessage: "Usuário criado.", revalidate: ["/equipe/usuarios"] });
}

export async function updateUserAction(userId: string, input: unknown): Promise<ActionResult<null>> {
  return apiMutation(`/team/users/${userId}`, { method: "PATCH", body: input, successMessage: "Alterações salvas.", revalidate: ["/equipe/usuarios"], layout: true });
}

export async function setUserStatusAction(userId: string, status: "ACTIVE" | "INACTIVE"): Promise<ActionResult<null>> {
  return apiMutation(`/team/users/${userId}/status`, {
    body: { status },
    successMessage: status === "ACTIVE" ? "Usuário reativado." : "Usuário desativado e sessões encerradas.",
    revalidate: ["/equipe/usuarios"],
    layout: true,
  });
}

export async function resetUserPasswordAction(userId: string, input: unknown): Promise<ActionResult<null>> {
  return apiMutation(`/team/users/${userId}/password`, { body: input, successMessage: "Senha redefinida. As sessões do usuário foram encerradas." });
}

export async function revokeUserSessionsAction(userId: string): Promise<ActionResult<number>> {
  return apiMutation(`/team/users/${userId}/sessions`, { method: "DELETE", revalidate: [`/equipe/usuarios/${userId}`, "/configuracoes/preferencias"] });
}

export async function changeOwnPasswordAction(input: unknown): Promise<ActionResult<null>> {
  return apiMutation("/me/password", { body: input, successMessage: "Senha alterada. As demais sessões foram encerradas.", revalidate: ["/"], layout: true });
}

export async function createRoleAction(input: unknown): Promise<ActionResult<{ id: string }>> {
  return apiMutation("/team/roles", { body: input, successMessage: "Função criada.", revalidate: ["/equipe/funcoes"] });
}

export async function updateRoleAction(roleId: string, input: unknown): Promise<ActionResult<null>> {
  return apiMutation(`/team/roles/${roleId}`, {
    method: "PATCH",
    body: input,
    successMessage: "Permissões atualizadas. Elas valem a partir da próxima requisição de cada usuário.",
    revalidate: ["/equipe/funcoes"],
    layout: true,
  });
}

export async function deleteRoleAction(roleId: string): Promise<ActionResult<null>> {
  return apiMutation(`/team/roles/${roleId}`, { method: "DELETE", successMessage: "Função excluída.", revalidate: ["/equipe/funcoes"], layout: true });
}
