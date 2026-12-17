import type { AccessSubject } from "@/core/permissions/access";

export type ThemePreference = "LIGHT" | "DARK" | "SYSTEM";
export type DensityPreference = "COMFORTABLE" | "COMPACT";
export type OrganizationKind = "INTERNAL" | "CUSTOMER";

export type UserPreferences = {
  theme: ThemePreference;
  density: DensityPreference;
  navCollapsed: boolean;
};

/** Usuário da sessão, como a API devolve em `GET /api/v1/me` (datas em ISO 8601). */
export type AuthUser = AccessSubject & {
  name: string;
  email: string;
  jobTitle: string | null;
  roles: { key: string; name: string }[];
  organization: {
    id: string;
    name: string;
    tradeName: string | null;
    kind: OrganizationKind;
    onboardingCompletedAt: string | null;
  };
  preferences: UserPreferences;
  mustChangePassword: boolean;
  /** Primeiro acesso ainda não concluído (troca de senha e, em empresa cliente, o Quiz). */
  onboardingPending: boolean;
  unreadNotifications: number;
};
