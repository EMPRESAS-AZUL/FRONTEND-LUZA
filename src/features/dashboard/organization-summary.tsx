import Link from "next/link";
import { Lift, StaggerItem } from "@/components/motion/motion";
import type { OrganizationSummaryData } from "./types";

const WHATSAPP_LABEL = {
  NOT_CONNECTED: "Não conectado",
  SETUP_REQUESTED: "Conexão solicitada",
  CONNECTED: "Conectado",
  DISCONNECTED: "Desconectado",
} as const;

/** Resumo da empresa cliente no Início: só números reais vindos da API, por permissão. */
export function OrganizationSummary({ summary }: { summary: OrganizationSummaryData | null }) {
  if (!summary) return null;
  const { agents, credits, openTickets, whatsappStatus, knowledgeEntries } = summary;
  const tiles = [
    agents && { label: "Agentes ativas", value: `${agents.active} de ${agents.total}`, href: "/agentes" },
    credits && { label: "Créditos", value: String(credits.balance), hint: `${credits.freeRemaining} edições grátis no mês`, href: "/ia/creditos" },
    openTickets !== null && { label: "Chamados em aberto", value: String(openTickets), href: "/suporte" },
    whatsappStatus && { label: "WhatsApp", value: WHATSAPP_LABEL[whatsappStatus], href: "/whatsapp" },
    knowledgeEntries !== null && { label: "Base de conhecimento", value: `${knowledgeEntries} informações`, href: "/ia/conhecimento" },
  ].filter(Boolean) as { label: string; value: string; hint?: string; href: string }[];
  if (tiles.length === 0) return null;

  return (
    <StaggerItem>
      <section aria-label="Sua empresa" className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
        {tiles.map((tile) => (
          <Lift key={tile.label}>
            <Link href={tile.href} className="block h-full rounded-surface">
              <div className="flex h-full flex-col gap-1 rounded-surface bg-panel p-4 shadow-surface transition-shadow duration-300 hover:shadow-lift">
                <p className="text-xs font-medium text-ink-2">{tile.label}</p>
                <p className="tabular text-lg font-semibold tracking-tight text-ink">{tile.value}</p>
                {tile.hint ? <p className="text-xs text-ink-3">{tile.hint}</p> : null}
              </div>
            </Link>
          </Lift>
        ))}
      </section>
    </StaggerItem>
  );
}
