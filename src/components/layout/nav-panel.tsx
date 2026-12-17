"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { findActiveModule, isItemActive, type NavModule } from "@/navigation/modules";

export function NavLinks({ navModule, onNavigate }: { navModule: NavModule; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <div className="flex flex-col gap-4">
      {navModule.groups.map((group, index) => (
        <div key={group.label ?? index}>
          {group.label ? (
            <p className="mb-1.5 px-3 text-xs font-medium text-ink-3">{group.label}</p>
          ) : null}
          <ul className="flex flex-col gap-0.5">
            {group.items.map((item) => {
              const active = isItemActive(item, pathname);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex h-9 items-center justify-between gap-2 rounded-lg px-3 text-[15px] transition-colors",
                      active ? "bg-gold-soft font-medium text-ink" : "text-ink-2 hover:bg-panel-2 hover:text-ink",
                    )}
                  >
                    <span className="truncate">{item.label}</span>
                    {active && item.status !== "planned" ? <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-gold-mark shadow-[0_0_8px_var(--gold-mark)]" /> : null}
                    {item.status === "planned" ? (
                      <span className="shrink-0 rounded px-1.5 py-px text-[10px] font-medium text-ink-3 ring-1 ring-line">
                        Fase {item.phase}
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** Painel de navegação do módulo ativo (desktop, ocultável com Ctrl+B). */
export function NavPanel({ modules, collapsed }: { modules: NavModule[]; collapsed: boolean }) {
  const pathname = usePathname();
  const navModule = findActiveModule(modules, pathname);
  if (!navModule) return null;

  return (
    <nav
      aria-label={`Navegação: ${navModule.label}`}
      className={cn("hidden w-navpanel shrink-0 flex-col overflow-y-auto pr-2 pb-3 lg:flex", collapsed && "lg:hidden")}
    >
      <p className="px-3 pt-2 pb-3 text-[15px] font-bold tracking-[-0.02em] text-ink">{navModule.label}</p>
      <NavLinks navModule={navModule} />
    </nav>
  );
}
