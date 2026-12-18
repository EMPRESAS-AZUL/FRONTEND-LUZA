"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { CountUp, EASE_OUT, Lift, type CountFormat } from "@/components/motion/motion";
import { cn } from "@/lib/utils";

/**
 * Peças visuais do Início (cliente, por causa das animações). Recebem apenas números já
 * calculados pela API: nada aqui inventa ou completa dados.
 */

const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const integer = new Intl.NumberFormat("pt-BR");

/** Cartão de indicador: ícone, número que conta até o valor real e dica. Sobe no hover. */
export function KpiCard({
  label,
  value,
  format = "number",
  display,
  hint,
  href,
  icon,
  tone,
}: {
  label: string;
  /** Valor numérico (animado). Use `display` quando o valor não é um número (ex.: "—"). */
  value?: number;
  format?: CountFormat;
  display?: string;
  hint?: string;
  href?: string;
  icon: ReactNode;
  tone?: "danger";
}) {
  const body = (
    <div className="group flex h-full flex-col gap-3 rounded-surface bg-panel p-4 shadow-surface transition-shadow duration-300 hover:shadow-lift sm:p-5">
      <div className="flex items-center gap-2.5">
        <span
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-xl [&_svg]:size-[17px]",
            tone === "danger" ? "bg-danger-soft text-danger" : "bg-gold-soft text-gold",
          )}
          aria-hidden
        >
          {icon}
        </span>
        <p className="min-w-0 flex-1 text-[13px] leading-tight font-medium text-ink-2">{label}</p>
        {href ? (
          <span
            aria-hidden
            className="hidden size-7 shrink-0 items-center justify-center rounded-full bg-panel-2 text-ink-3 opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100 desk:flex"
          >
            <ArrowUpRight className="size-3.5" />
          </span>
        ) : null}
      </div>
      <div className="min-w-0">
        <p className={cn("truncate text-xl leading-tight font-bold tracking-[-0.03em] text-ink sm:text-[1.75rem]", tone === "danger" && "text-danger")}>
          {value !== undefined ? <CountUp value={value} format={format} /> : display}
        </p>
        {hint ? <p className="mt-1 line-clamp-2 text-xs text-ink-3">{hint}</p> : null}
      </div>
    </div>
  );
  return href ? (
    <Lift>
      <Link href={href} className="block h-full rounded-surface">
        {body}
      </Link>
    </Lift>
  ) : (
    body
  );
}

/**
 * Oportunidades por etapa em colunas de pílula (estilo do vídeo de referência): a etapa
 * com mais oportunidades fica em destaque; as alturas crescem do zero ao valor real.
 */
export function StageColumns({ stages }: { stages: { id: string; name: string; count: number; value: number }[] }) {
  const max = Math.max(1, ...stages.map((stage) => stage.count));
  const leaderCount = Math.max(...stages.map((stage) => stage.count));

  return (
    <div className="scrollbar-none -mx-1 overflow-x-auto px-1 pb-1">
      <ul className="flex min-w-full items-end gap-3" style={{ minWidth: `${stages.length * 64}px` }}>
        {stages.map((stage, index) => {
          const ratio = stage.count / max;
          const leader = stage.count > 0 && stage.count === leaderCount;
          const label = `${stage.name}: ${integer.format(stage.count)} ${stage.count === 1 ? "oportunidade" : "oportunidades"}, ${currency.format(stage.value)}`;
          return (
            <li key={stage.id} className="flex min-w-14 flex-1 flex-col items-center gap-2" title={label}>
              <span className="sr-only">{label}</span>
              <span
                aria-hidden
                className={cn(
                  "tabular rounded-full px-2 py-0.5 text-[11px] font-semibold",
                  leader ? "bg-navy text-on-navy" : "text-ink-2",
                )}
              >
                {integer.format(stage.count)}
              </span>
              <span aria-hidden className="relative flex h-44 w-full max-w-12 items-end overflow-hidden rounded-full bg-field">
                <motion.span
                  className={cn("w-full rounded-full", leader ? "bg-navy" : "bg-gold-mark/40")}
                  initial={{ height: "0%" }}
                  animate={{ height: `${stage.count === 0 ? 0 : Math.max(10, ratio * 100)}%` }}
                  transition={{ duration: 0.9, delay: 0.15 + index * 0.07, ease: EASE_OUT }}
                />
              </span>
              <span aria-hidden className="w-full truncate text-center text-xs text-ink-3">
                {stage.name}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Medidor vertical da taxa de conversão de leads (estilo "Impact" do vídeo). */
export function ConversionGauge({ rate }: { rate: number }) {
  const percent = Math.min(100, Math.max(0, rate * 100));
  return (
    <span aria-hidden className="relative flex h-40 w-14 shrink-0 items-end overflow-hidden rounded-full bg-field">
      <motion.span
        className="w-full rounded-full bg-gradient-to-t from-navy to-gold-mark"
        initial={{ height: "0%" }}
        animate={{ height: `${percent === 0 ? 0 : Math.max(8, percent)}%` }}
        transition={{ duration: 1.1, delay: 0.2, ease: EASE_OUT }}
      />
    </span>
  );
}
