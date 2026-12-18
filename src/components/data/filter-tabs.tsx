"use client";

import Link from "next/link";
import { useId } from "react";
import { motion } from "motion/react";
import { SPRING } from "@/components/motion/motion";
import { cn } from "@/lib/utils";

export type FilterTab = { key: string; label: string; href: string; active: boolean };

/**
 * Abas de filtro em pílula (visões e status). O destaque da aba ativa desliza entre as
 * opções (Motion). No celular, a fileira rola na horizontal em vez de quebrar linhas.
 */
export function FilterTabs({ items, label, className }: { items: FilterTab[]; label: string; className?: string }) {
  const layoutId = useId();
  return (
    <nav aria-label={label} className={cn(
        "scrollbar-none -mx-1 mb-3 overflow-x-auto px-1",
        // No celular, um esmaecimento à direita indica que há mais abas ao rolar.
        "max-sm:[mask-image:linear-gradient(90deg,#000_85%,transparent)] max-sm:pr-8",
        className,
      )}>
      <ul className="inline-flex min-w-max items-center gap-1 rounded-full bg-field p-1">
        {items.map((item) => (
          <li key={item.key}>
            <Link
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              className={cn(
                "relative flex h-8 items-center rounded-full px-3.5 text-[13px] whitespace-nowrap transition-colors",
                item.active ? "font-medium text-ink" : "text-ink-2 hover:text-ink",
              )}
            >
              {item.active ? (
                <motion.span layoutId={layoutId} transition={SPRING} aria-hidden className="absolute inset-0 rounded-full bg-panel shadow-surface" />
              ) : null}
              <span className="relative">{item.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
