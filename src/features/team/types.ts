import type { UserStatus } from "@/core/domain/enums";

/** Formato JSON das respostas de `/api/v1/team` e `/api/v1/me/sessions` (datas em ISO). */

type RoleRef = { role: { id: string; key: string; name: string } };

export type TeamUserListItem = {
  id: string;
  name: string;
  email: string;
  jobTitle: string | null;
  status: UserStatus;
  lastLoginAt: string | null;
  department: { name: string } | null;
  roles: RoleRef[];
};

export type TeamUserDetail = {
  id: string;
  name: string;
  email: string;
  jobTitle: string | null;
  phone: string | null;
  status: UserStatus;
  departmentId: string | null;
  lastLoginAt: string | null;
  passwordChangedAt: string | null;
  createdAt: string;
  department: { name: string } | null;
  roles: RoleRef[];
};

export type ActiveSession = {
  id: string;
  createdAt: string;
  lastSeenAt: string;
  expiresAt: string;
  userAgent: string | null;
  ipAddress: string | null;
  /** Sessão desta requisição. */
  current: boolean;
};

export type RoleOption = { id: string; key: string; name: string; description: string | null };

export type RoleListItem = {
  id: string;
  key: string;
  name: string;
  description: string | null;
  isSystem: boolean;
  _count: { users: number; permissions: number };
};

export type RoleDetail = {
  id: string;
  key: string;
  name: string;
  description: string | null;
  isSystem: boolean;
  permissions: { permission: { key: string } }[];
  users: { user: { id: string; name: string; status: UserStatus } }[];
};
