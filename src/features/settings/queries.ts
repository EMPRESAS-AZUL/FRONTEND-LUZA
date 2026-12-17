import "server-only";
import { apiGet } from "@/core/api/client";
import type { AuditLogItem, CompanyProfileData, CrmSettings } from "./types";

export async function getCompanyProfile() {
  return apiGet<CompanyProfileData>("/settings/company");
}

/** Etapas do pipeline padrão, origens e segmentos. */
export async function getCrmSettings() {
  return apiGet<CrmSettings>("/settings/crm");
}

export type AuditFilters = { entityType?: string; actorId?: string; action?: string; sinceDays?: number; page: number };

export async function listAuditLogs({ action, ...filters }: AuditFilters) {
  return apiGet<{ items: AuditLogItem[]; total: number }>("/audit", { ...filters, q: action });
}

export async function listAuditFilters() {
  return apiGet<{ entityTypes: string[]; actors: { id: string; name: string }[] }>("/audit/filters");
}
