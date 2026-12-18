"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { CountUp, Lift, type CountFormat } from "@/components/motion/motion";
import { cn } from "@/lib/utils";

/**
 * Cartão de indicador usado em todas as telas: ícone, número que conta até o valor real
 * (Motion) e dica. Com `href`, vira link e sobe levemente no hover.
 * Recebe só números já calculados pela API; `display` serve para valores não numéricos.
 */
export function StatCard({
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
  hint?: ReactNode;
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
