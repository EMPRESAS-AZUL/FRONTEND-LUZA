"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { Pin, PinOff, Search } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { SPRING } from "@/components/motion/motion";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/misc";
import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { findActiveModule, isItemActive, moduleHref, type NavItem, type NavModule } from "@/navigation/modules";
import { NotificationsMenu } from "./notifications-menu";
import { QuickActionsMenu } from "./quick-actions-menu";
import { UserMenu } from "./user-menu";

/** Largura da barra lateral flutuante e o espaço que ela ocupa quando fixada. */
const SIDEBAR_WIDTH = 264;
const DOCK_WIDTH = SIDEBAR_WIDTH + 24;
/** Tempo até recolher depois que o mouse sai (evita fechar num movimento acidental). */
const CLOSE_DELAY_MS = 320;

function SidebarLink({
  href,
  label,
  icon: Icon,
  active = false,
  muted = false,
  badge,
}: {
  href: string;
  label: string;
  icon: NavItem["icon"];
  active?: boolean;
  muted?: boolean;
  badge?: string;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative flex h-10 items-center gap-3 rounded-2xl px-3 text-[15px] transition-colors",
        active ? "font-medium text-ink" : muted ? "text-ink-3 hover:bg-panel-2 hover:text-ink" : "text-ink-2 hover:bg-panel-2 hover:text-ink",
      )}
    >
      {active ? (
        <motion.span layoutId="sidebar-active" transition={SPRING} aria-hidden className="absolute inset-0 rounded-2xl bg-gold-soft" />
      ) : null}
      <Icon className={cn("relative size-[18px] shrink-0", active && "text-gold")} aria-hidden />
      <span className="relative flex-1 truncate">{label}</span>
      {active ? <span aria-hidden className="relative size-1.5 shrink-0 rounded-full bg-gold-mark shadow-[0_0_8px_var(--gold-mark)]" /> : null}
      {badge ? <span className="relative shrink-0 rounded px-1.5 py-px text-[10px] font-medium text-ink-3 ring-1 ring-line">{badge}</span> : null}
    </Link>
  );
}

function SectionLabel({ children }: { children: string }) {
  return <p className="mt-5 mb-1.5 px-3 text-[13px] font-medium text-ink-3 first:mt-1">{children}</p>;
}

/**
 * Barra lateral do desktop (com mouse). Fica escondida e desliza para dentro quando o
 * ponteiro chega à borda esquerda da tela; recolhe sozinha quando o mouse sai.
 * "Fixar" (ou Ctrl+B) a mantém aberta, ocupando espaço ao lado do conteúdo.
 * Pelo teclado, o puxador da borda recebe foco e abre a barra.
 * Em celulares e tablets ela não aparece: ali o shell usa topo, barra inferior e gaveta.
 */
export function Sidebar({
  modules,
  pinned,
  onTogglePin,
  onOpenSearch,
  unreadNotifications,
}: {
  modules: NavModule[];
  pinned: boolean;
  onTogglePin: () => void;
  onOpenSearch: () => void;
  unreadNotifications: number;
}) {
  const pathname = usePathname();
  const active = findActiveModule(modules, pathname);
  const others = modules.filter((navModule) => navModule.id !== active?.id);

  const [open, setOpen] = useState(false);
  const visible = pinned || open;
  const asideRef = useRef<HTMLElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);

  const cancelClose = useCallback(() => {
    window.clearTimeout(closeTimer.current);
  }, []);

  const show = useCallback(() => {
    cancelClose();
    setOpen(true);
  }, [cancelClose]);

  const scheduleClose = useCallback(() => {
    cancelClose();
    const attempt = () => {
      // Um menu aberto a partir da barra (usuário, notificações, ações) a mantém visível.
      if (asideRef.current?.querySelector('[aria-expanded="true"]')) {
        closeTimer.current = window.setTimeout(attempt, 400);
        return;
      }
      setOpen(false);
    };
    closeTimer.current = window.setTimeout(attempt, CLOSE_DELAY_MS);
  }, [cancelClose]);

  useEffect(() => cancelClose, [cancelClose]);

  useEffect(() => {
    if (!open || pinned) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !document.querySelector('[role="menu"], [role="dialog"]')) setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, pinned]);

  function openSearch() {
    if (!pinned) setOpen(false);
    onOpenSearch();
  }

  return (
    <>
      {/* Espaço reservado quando a barra está fixada. */}
      <motion.div
        aria-hidden
        className="hidden shrink-0 desk:block"
        initial={false}
        animate={{ width: pinned ? DOCK_WIDTH : 0 }}
        transition={SPRING}
      />

      {/* Zona sensível na borda esquerda + puxador visível (e focável pelo teclado). */}
      {!pinned ? (
        <button
          type="button"
          onPointerEnter={show}
          onFocus={show}
          onClick={show}
          aria-label="Mostrar menu de navegação"
          className="group fixed inset-y-0 left-0 z-40 hidden w-3 cursor-e-resize items-center outline-none desk:flex"
        >
          <motion.span
            aria-hidden
            initial={false}
            animate={{ opacity: open ? 0 : 1, x: open ? -8 : 0 }}
            className="ml-1 h-14 w-1 rounded-full bg-ink-3/35 shadow-[0_0_12px_var(--gold-mark)] transition-colors group-hover:bg-gold-mark group-focus-visible:bg-gold-mark"
          />
        </button>
      ) : null}

      <motion.aside
        ref={asideRef}
        aria-label="Barra lateral"
        inert={!visible}
        initial={false}
        animate={visible ? { x: 0, opacity: 1, scale: 1 } : { x: -(SIDEBAR_WIDTH + 32), opacity: 0, scale: 0.98 }}
        transition={SPRING}
        onPointerEnter={pinned ? undefined : cancelClose}
        onPointerLeave={pinned ? undefined : scheduleClose}
        onBlurCapture={(event) => {
          if (!pinned && !event.currentTarget.contains(event.relatedTarget as Node | null)) scheduleClose();
        }}
        style={{ width: SIDEBAR_WIDTH }}
        className="fixed top-3 bottom-3 left-3 z-50 hidden flex-col overflow-hidden rounded-[28px] bg-panel shadow-pop desk:flex"
      >
        <div className="flex items-center gap-1 pt-4 pr-3 pb-3 pl-5">
          <Link href="/" aria-label="LuzaIA: início" className="mr-auto rounded-md">
            <Logo subtitle={active?.label} />
          </Link>
          <NotificationsMenu initialUnread={unreadNotifications} />
          <Tooltip content={pinned ? "Soltar menu (Ctrl+B)" : "Fixar menu (Ctrl+B)"} side="right">
            <Button variant="ghost" size="icon-sm" onClick={onTogglePin} aria-label={pinned ? "Soltar menu" : "Fixar menu"} aria-pressed={pinned}>
              {pinned ? <PinOff /> : <Pin />}
            </Button>
          </Tooltip>
        </div>

        <div className="flex items-center gap-2 px-3 pb-3">
          <button
            type="button"
            onClick={openSearch}
            className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-full bg-field px-3 text-sm text-ink-3 transition-colors hover:bg-field-hover"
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
          <QuickActionsMenu compact />
        </div>

        <nav aria-label="Navegação principal" className="min-h-0 w-full flex-1 overflow-y-auto px-3 pb-3">
          {active ? (
            <>
              <SectionLabel>{active.label}</SectionLabel>
              {active.groups.map((group, index) => (
                <div key={group.label ?? index}>
                  {group.label && active.groups.length > 1 ? <p className="mt-3 mb-1 px-3 text-xs text-ink-3/80">{group.label}</p> : null}
                  <ul className="flex flex-col gap-0.5">
                    {group.items.map((item) => (
                      <li key={item.href}>
                        <SidebarLink
                          href={item.href}
                          label={item.label}
                          icon={item.icon}
                          active={isItemActive(item, pathname)}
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
              <SectionLabel>Módulos</SectionLabel>
              <ul className="flex flex-col gap-0.5">
                {others.map((navModule) => (
                  <li key={navModule.id}>
                    <SidebarLink href={moduleHref(navModule)} label={navModule.label} icon={navModule.icon} muted />
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </nav>

        <div className="w-full p-3">
          <UserMenu variant="sidebar" />
        </div>
      </motion.aside>
    </>
  );
}
