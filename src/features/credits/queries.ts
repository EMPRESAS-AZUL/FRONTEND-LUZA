import "server-only";
import { apiGet } from "@/core/api/client";
import type { CreditOrderStatus, CreditTransactionType } from "@/core/domain/enums";

export type CreditOverview = {
  balance: number;
  policy: { freeBasicEditsPerMonth: number; basicEditCost: number; advancedEditCost: number };
  freeLimit: number;
  freeUsed: number;
  freeRemaining: number;
  nextBasicCost: number;
  advancedCost: number;
};

export async function getCreditOverview() {
  return apiGet<CreditOverview>("/credits");
}

export async function listCreditTransactions(page = 1) {
  return apiGet<{
    items: { id: string; type: CreditTransactionType; amount: number; balanceAfter: number; description: string; createdAt: string; actor: { name: string } | null }[];
    total: number;
  }>("/credits/transactions", { page });
}

/** Pacotes à venda (só os ativos). */
export async function listCreditPackages() {
  return apiGet<{ id: string; name: string; credits: number; priceCents: number; active: boolean }[]>("/credits/packages");
}

export async function listOwnCreditOrders() {
  return apiGet<
    {
      id: string;
      number: number;
      packageName: string;
      credits: number;
      priceCents: number;
      status: CreditOrderStatus;
      createdAt: string;
      decidedAt: string | null;
      decisionNote: string | null;
      requestedBy: { name: string } | null;
    }[]
  >("/credits/orders");
}

export type AdminCreditOrder = {
  id: string;
  number: number;
  packageName: string;
  credits: number;
  priceCents: number;
  status: CreditOrderStatus;
  createdAt: string;
  decidedAt: string | null;
  decisionNote: string | null;
  organization: { id: string; name: string; tradeName: string | null };
  requestedBy: { name: string; email: string };
  decidedBy: { name: string } | null;
};

/** Equipe Azul: pedidos de todas as empresas, todos os pacotes (inclusive inativos) e a regra de cobrança. */
export async function getAdminCredits() {
  return apiGet<{
    orders: AdminCreditOrder[];
    packages: { id: string; name: string; credits: number; priceCents: number; active: boolean }[];
    policy: CreditOverview["policy"];
  }>("/admin/credits");
}
