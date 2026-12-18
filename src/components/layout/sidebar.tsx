"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PanelLeft, Search } from "lucide-react";
import { Logo, LogoMark } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/misc";
import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { findActiveModule, isItemActive, moduleHref, type NavItem, type NavModule } from "@/navigation/modules";
import { NotificationsMenu } from "./notifications-menu";
import { QuickActionsMenu } from "./quick-actions-menu";
import { UserMenu } from "./user-menu";

/** Link da barra lateral; recolhida, mostra só o ícone com o nome na dica. */
function SidebarLink({
  href,
  label,
  icon: Icon,
  active = false,
  muted = false,
  collapsed,
  badge,
}: {
  href: string;
  label: string;
  icon: NavItem["icon"];
  active?: boolean;
  muted?: boolean;
  collapsed: boolean;
  badge?: string;
}) {
  const link = (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      aria-label={collapsed ? label : undefined}
      className={cn(
        "flex h-10 items-center gap-3 rounded-xl text-[15px] transition-colors",
        collapsed ? "w-10 justify-center" : "px-3",
        active ? "bg-gold-soft font-medium text-ink" : muted ? "text-ink-3 hover:bg-panel-2 hover:text-ink" : "text-ink-2 hover:bg-panel-2 hover:text-ink",
      )}
    >
      <Icon className={cn("size-[18px] shrink-0", active && "text-gold")} aria-hidden />
      {collapsed ? null : <span className="flex-1 truncate">{label}</span>}
      {!collapsed && active ? <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-gold-mark shadow-[0_0_8px_var(--gold-mark)]" /> : null}
      {!collapsed && badge ? <span className="shrink-0 rounded px-1.5 py-px text-[10px] font-medium text-ink-3 ring-1 ring-line">{badge}</span> : null}
    </Link>
  );
  return collapsed ? (
    <Tooltip content={label} side="right">
      {link}
    </Tooltip>
  ) : (
    link
  );
}

function SectionLabel({ children, collapsed }: { children: string; collapsed: boolean }) {
  if (collapsed) return <div aria-hidden className="mx-auto my-2 h-px w-6 bg-line" />;
  return <p className="mt-5 mb-1.5 px-3 text-[13px] font-medium text-ink-3 first:mt-1">{children}</p>;
}

/**
 * Barra lateral única (desktop): marca e módulo atual, busca e ações, os itens do
 * módulo aberto com ícones, os demais módulos e o usuário no rodapé.
 * Recolhida (Ctrl+B), vira uma coluna de ícones com dicas.
 */
export function Sidebar({
  modules,
  collapsed,
  onToggle,
  onOpenSearch,
  unreadNotifications,
}: {
  modules: NavModule[];
  collapsed: boolean;
  onToggle: () => void;
  onOpenSearch: () => void;
  unreadNotifications: number;
}) {
  const pathname = usePathname();
  const active = findActiveModule(modules, pathname);
  const others = modules.filter((navModule) => navModule.id !== active?.id);

  return (
    <aside
      className={cn(
        "hidden shrink-0 flex-col border-r border-line bg-ground md:flex",
        collapsed ? "w-[72px] items-center" : "w-[256px]",
      )}
    >
      <div className={cn("flex items-center pt-4 pb-3", collapsed ? "flex-col gap-3" : "gap-1 pr-3 pl-5")}>
        <Link href="/" aria-label="LuzaIA: início" className={cn("rounded-md", !collapsed && "mr-auto")}>
          {collapsed ? <LogoMark /> : <Logo subtitle={active?.label} />}
        </Link>
        {collapsed ? null : <NotificationsMenu initialUnread={unreadNotifications} />}
        <Tooltip content={collapsed ? "Expandir menu (Ctrl+B)" : "Recolher menu (Ctrl+B)"} side="right">
          <Button variant="ghost" size="icon-sm" onClick={onToggle} aria-label={collapsed ? "Expandir menu" : "Recolher menu"} aria-pressed={!collapsed}>
            <PanelLeft />
          </Button>
        </Tooltip>
      </div>

      <div className={cn("flex gap-2 pb-3", collapsed ? "flex-col items-center" : "items-center px-3")}>
        {collapsed ? (
          <>
            <Tooltip content="Buscar (Ctrl+K)" side="right">
              <Button variant="ghost" size="icon" onClick={onOpenSearch} aria-label="Abrir busca global" aria-keyshortcuts="Control+K">
                <Search />
              </Button>
            </Tooltip>
            <NotificationsMenu initialUnread={unreadNotifications} />
          </>
        ) : (
          <button
            type="button"
            onClick={onOpenSearch}
            className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-full border border-line bg-panel px-3 text-sm text-ink-3 transition-colors hover:border-ink-3/40"
            aria-label="Abrir busca global"
            aria-keyshortcuts="Control+K"
          >
            <Search className="size-4 shrink-0" aria-hidden />
            <span className="truncate">Buscar…</span>
            <span className="ml-auto flex items-center gap-0.5">
              <Kbd>Ctrl</Kbd>
              <Kbd>K</Kbd>
            </span>
          </button>
        )}
        <QuickActionsMenu compact />
      </div>

      <nav aria-label="Navegação principal" className={cn("min-h-0 w-full flex-1 overflow-y-auto pb-3", collapsed ? "px-0" : "px-3")}>
        {active ? (
          <>
            <SectionLabel collapsed={collapsed}>{active.label}</SectionLabel>
            {active.groups.map((group, index) => (
              <div key={group.label ?? index}>
                {group.label && active.groups.length > 1 && !collapsed ? (
                  <p className="mt-3 mb-1 px-3 text-xs text-ink-3/80">{group.label}</p>
                ) : null}
                <ul className={cn("flex flex-col gap-0.5", collapsed && "items-center")}>
                  {group.items.map((item) => (
                    <li key={item.href}>
                      <SidebarLink
                        href={item.href}
                        label={item.label}
                        icon={item.icon}
                        active={isItemActive(item, pathname)}
                        collapsed={collapsed}
                        badge={item.status === "planned" ? `Fase ${item.phase}` : undefined}
                      />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </>
        ) : null}
        {others.length > 0 ? (
          <>
            <SectionLabel collapsed={collapsed}>Módulos</SectionLabel>
            <ul className={cn("flex flex-col gap-0.5", collapsed && "items-center")}>
              {others.map((navModule) => (
                <li key={navModule.id}>
                  <SidebarLink href={moduleHref(navModule)} label={navModule.label} icon={navModule.icon} muted collapsed={collapsed} />
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </nav>

      <div className={cn("w-full border-t border-line p-3", collapsed && "flex justify-center")}>
        <UserMenu variant={collapsed ? "avatar" : "sidebar"} />
      </div>
    </aside>
  );
}
