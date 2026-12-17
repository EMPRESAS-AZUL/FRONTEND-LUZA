import type { StageKind } from "@/core/domain/enums";
import type { CompanyProfile } from "./schemas";

export type CompanyProfileData = { profile: CompanyProfile; updatedAt: string | null; updatedBy: string | null };

export type CatalogItem = { id: string; name: string; description: string | null; active: boolean; usage: number };

export type SettingsStage = {
  id: string;
  name: string;
  kind: StageKind;
  probability: number;
  color: string | null;
  active: boolean;
  dealCount: number;
};

export type CrmSettings = {
  pipeline: { id: string; name: string; description: string | null; stages: SettingsStage[] } | null;
  sources: CatalogItem[];
  segments: CatalogItem[];
};

export type AuditLogItem = {
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  summary: string | null;
  changes: unknown;
  metadata: unknown;
  ipAddress: string | null;
  createdAt: string;
  actor: { id: string; name: string } | null;
};
