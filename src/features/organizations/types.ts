import type { CreditTransactionType, OrganizationAgentStatus, OrganizationStatus, UserStatus, WhatsAppStatus } from "@/core/domain/enums";

export type CreatedCredentials = { userId: string; email: string; temporaryPassword: string };

export type CustomerOrganizationListItem = {
  id: string;
  name: string;
  tradeName: string | null;
  document: string | null;
  status: OrganizationStatus;
  creditBalance: number;
  onboardingCompletedAt: string | null;
  createdAt: string;
  _count: { users: number; agents: number };
  whatsappChannel: { status: WhatsAppStatus } | null;
};

export type PlatformOverview = { customers: number; pendingOnboarding: number; pendingOrders: number; openTickets: number };

export type CustomerOrganization = {
  id: string;
  slug: string;
  name: string;
  tradeName: string | null;
  document: string | null;
  email: string | null;
  phone: string | null;
  status: OrganizationStatus;
  creditBalance: number;
  freeEditsPerMonth: number | null;
  onboardingCompletedAt: string | null;
  onboardingCompletedBy: { name: string } | null;
  createdAt: string;
  whatsappChannel: { status: WhatsAppStatus; phoneNumber: string | null; requestedAt: string | null } | null;
  users: {
    id: string;
    name: string;
    email: string;
    status: UserStatus;
    mustChangePassword: boolean;
    lastLoginAt: string | null;
    roles: { role: { key: string; name: string } }[];
  }[];
  agents: { id: string; displayName: string; status: OrganizationAgentStatus; version: number; baseAgent: { name: string } }[];
  transactions: { id: string; type: CreditTransactionType; amount: number; balanceAfter: number; description: string | null; createdAt: string }[];
  knowledgeCount: number;
  openTickets: number;
};

export type ContractableAgent = { id: string; name: string; area: string };
