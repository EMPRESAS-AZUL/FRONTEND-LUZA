import type { AgentCompany, AgentStatus, AgentSyncStatus } from "@/core/domain/enums";

export type AgentSyncResult = { syncId: string; commit: string | null; created: number; updated: number; unchanged: number; removed: number };

export type AgentListItem = {
  id: string;
  slug: string;
  name: string;
  area: string;
  company: AgentCompany | null;
  humanOwner: string | null;
  status: AgentStatus;
  statusNote: string | null;
  activeRules: number | null;
  version: number;
  removedFromSourceAt: string | null;
};

export type AgentSyncItem = {
  id: string;
  status: AgentSyncStatus;
  sourceCommit: string | null;
  created: number;
  updated: number;
  unchanged: number;
  removed: number;
  error: string | null;
  startedAt: string;
  finishedAt: string | null;
  actor: { name: string } | null;
};

export type AgentDetail = AgentListItem & {
  headerLine: string | null;
  whereActs: string | null;
  summary: string | null;
  handoffs: string[];
  sourcePath: string | null;
  sourceUpdatedAt: string | null;
  contentHash: string;
  lastSyncId: string | null;
  createdAt: string;
  updatedAt: string;
  lastSync: { id: string; finishedAt: string | null; sourceCommit: string | null } | null;
  revisions: { id: string; version: number; changes: unknown; createdAt: string; sync: { sourceCommit: string | null } | null }[];
};
