import "server-only";
import { apiGet } from "@/core/api/client";
import type { KnowledgeKind, KnowledgeSource } from "@/core/domain/enums";

export type KnowledgeEntry = {
  id: string;
  kind: KnowledgeKind;
  title: string;
  content: string;
  source: KnowledgeSource;
  active: boolean;
  updatedAt: string;
};

/** Base de conhecimento da empresa e o limite de entradas definido pelo backend. */
export async function listKnowledge() {
  return apiGet<{ entries: KnowledgeEntry[]; max: number }>("/knowledge");
}
