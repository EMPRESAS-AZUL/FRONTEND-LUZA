import "server-only";
import { apiGet, apiGetOrNull } from "@/core/api/client";
import type { UserStatus } from "@/core/domain/enums";
import type { ActiveSession, RoleDetail, RoleListItem, RoleOption, TeamUserDetail, TeamUserListItem } from "./types";

export type UserListFilters = { q?: string; status?: UserStatus; roleId?: string; page: number };

export async function listUsers(filters: UserListFilters) {
  return apiGet<{ items: TeamUserListItem[]; total: number }>("/team/users", filters);
}

/** Usuário e, quando o leitor pode vê-las (o próprio ou quem administra), as sessões ativas. */
export async function getUserDetail(id: string) {
  return apiGetOrNull<{ user: TeamUserDetail; sessions: ActiveSession[] | null }>(`/team/users/${id}`);
}

export async function listTeamOptions() {
  return apiGet<{ roles: RoleOption[]; departments: { id: string; name: string }[] }>("/team/users/options");
}

export async function listRoles() {
  return apiGet<RoleListItem[]>("/team/roles");
}

export async function getRoleDetail(id: string) {
  return apiGetOrNull<RoleDetail>(`/team/roles/${id}`);
}

/** Sessões ativas do próprio usuário. */
export async function listOwnSessions() {
  return apiGet<ActiveSession[]>("/me/sessions");
}
