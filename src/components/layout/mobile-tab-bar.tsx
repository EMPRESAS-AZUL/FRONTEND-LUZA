"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { Menu } from "lucide-react";
import { SPRING } from "@/components/motion/motion";
import { cn } from "@/lib/utils";
import { findActiveModule, moduleHref, type NavModule } from "@/navigation/modules";

/** Quantos módulos cabem na barra; os demais ficam no "Menu" (gaveta). */
const MAX_TABS = 4;

/**
 * Barra inferior flutuante para celulares e tablets: os principais módulos ao alcance do
 * polegar e "Menu" para a navegação completa. O destaque do módulo ativo desliza (Motion).
 */
export function MobileTabBar({ modules, onOpenMenu }: { modules: NavModule[]; onOpenMenu: () => void }) {
  const pathname = usePathname();
  const active = findActiveModule(modules, pathname);
  const tabs = modules.slice(0, MAX_TABS);

  return (
    <nav
      aria-label="Atalhos de navegação"
      className="fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] desk:hidden"
    >
      <ul className="flex w-full max-w-md items-stretch gap-1 rounded-[26px] bg-panel/85 p-1.5 shadow-pop backdrop-blur-xl">
        {tabs.map((navModule) => {
          const Icon = navModule.icon;
          const isActive = active?.id === navModule.id;
          return (
            <li key={navModule.id} className="min-w-0 flex-1">
              <Link
                href={moduleHref(navModule)}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative flex h-14 flex-col items-center justify-center gap-1 rounded-[20px] text-[11px] font-medium transition-colors",
                  isActive ? "text-ink" : "text-ink-3 active:text-ink",
                )}
              >
                {isActive ? (
                  <motion.span layoutId="tab-active" transition={SPRING} aria-hidden className="absolute inset-0 rounded-[20px] bg-gold-soft" />
                ) : null}
                <Icon className={cn("relative size-5", isActive && "text-gold")} aria-hidden />
                <span className="relative max-w-full truncate px-1">{navModule.label}</span>
              </Link>
            </li>
          );
        })}
        <li className="min-w-0 flex-1">
          <button
            type="button"
            onClick={onOpenMenu}
            className="flex h-14 w-full flex-col items-center justify-center gap-1 rounded-[20px] text-[11px] font-medium text-ink-3 transition-colors active:text-ink"
          >
            <Menu className="size-5" aria-hidden />
            Menu
          </button>
        </li>
      </ul>
    </nav>
  );
}
