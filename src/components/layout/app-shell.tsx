"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { motion } from "motion/react";
import { Search } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { EASE_OUT, MotionProvider } from "@/components/motion/motion";
import { Button } from "@/components/ui/button";
import { visibleModules } from "@/navigation/modules";
import { CommandPalette } from "./command-palette";
import { MobileNav } from "./mobile-nav";
import { MobileTabBar } from "./mobile-tab-bar";
import { NotificationsMenu } from "./notifications-menu";
import { QuickActionsMenu } from "./quick-actions-menu";
import { ShellUserProvider, type ShellUser } from "./shell-context";
import { Sidebar } from "./sidebar";
import { UserMenu } from "./user-menu";

/** Preferência local: barra lateral fixada (padrão: escondida, aparece pela borda). */
const PIN_STORAGE_KEY = "luzaia:nav-pinned";
const pinListeners = new Set<() => void>();

function subscribePin(listener: () => void) {
  pinListeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    pinListeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function readPin(): boolean {
  return window.localStorage.getItem(PIN_STORAGE_KEY) === "1";
}

function writePin(pinned: boolean) {
  window.localStorage.setItem(PIN_STORAGE_KEY, pinned ? "1" : "0");
  pinListeners.forEach((listener) => listener());
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
}

/**
 * Estrutura principal da área autenticada.
 *
 * - Desktop com mouse: conteúdo em tela cheia; a barra lateral flutuante aparece quando o
 *   ponteiro chega à borda esquerda (ou fica fixada pelo botão de alfinete / Ctrl+B).
 * - Celulares e tablets: topo com marca, busca e ações, barra inferior com os módulos
 *   principais e gaveta com a navegação completa.
 * - Transição suave entre telas (Motion), respeitando a redução de movimento do sistema.
 *
 * Atalhos: Ctrl/⌘+K busca global · Ctrl/⌘+B fixar menu · "/" busca da tela · Esc fecha/limpa.
 */
export function AppShell({
  user,
  unreadNotifications,
  children,
}: {
  user: ShellUser;
  unreadNotifications: number;
  children: ReactNode;
}) {
  const modules = useMemo(() => visibleModules(user), [user]);
  const pathname = usePathname();
  const pinned = useSyncExternalStore(subscribePin, readPin, () => false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const togglePin = useCallback(() => writePin(!readPin()), []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const mod = event.ctrlKey || event.metaKey;
      const key = event.key.toLowerCase();
      if (mod && key === "k") {
        event.preventDefault();
        setPaletteOpen((open) => !open);
        return;
      }
      if (mod && key === "b" && !event.shiftKey && !event.altKey) {
        event.preventDefault();
        togglePin();
        return;
      }
      if (event.key === "/" && !mod && !isTypingTarget(event.target)) {
        const pageSearch = document.querySelector<HTMLInputElement>("[data-page-search]");
        event.preventDefault();
        if (pageSearch) {
          pageSearch.focus();
          pageSearch.select();
        } else {
          setPaletteOpen(true);
        }
        return;
      }
      if (event.key === "Escape" && event.target instanceof HTMLInputElement && event.target.matches("[data-page-search]")) {
        event.target.blur();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [togglePin]);

  return (
    <ShellUserProvider user={user}>
      <MotionProvider>
        <a
          href="#conteudo"
          className="sr-only z-50 rounded-md bg-navy px-3 py-2 text-on-navy focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
        >
          Pular para o conteúdo
        </a>
        <div className="app-backdrop flex h-dvh">
          <Sidebar
            modules={modules}
            pinned={pinned}
            onTogglePin={togglePin}
            onOpenSearch={() => setPaletteOpen(true)}
            unreadNotifications={unreadNotifications}
          />
          <div className="flex min-w-0 flex-1 flex-col">
            {/* Celulares e tablets: topo com menu em gaveta, marca, busca e ações. */}
            <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-1.5 bg-ground/80 px-2 backdrop-blur-xl desk:hidden">
              <MobileNav modules={modules} open={mobileNavOpen} onOpenChange={setMobileNavOpen} />
              <Link href="/" className="flex items-center rounded-md px-1.5" aria-label="LuzaIA: início">
                <Logo />
              </Link>
              <div className="ml-auto flex items-center gap-1">
                <Button variant="ghost" size="icon-sm" onClick={() => setPaletteOpen(true)} aria-label="Abrir busca global">
                  <Search />
                </Button>
                <span className="hidden sm:inline-flex">
                  <QuickActionsMenu />
                </span>
                <NotificationsMenu initialUnread={unreadNotifications} />
                <UserMenu />
              </div>
            </header>
            <main id="conteudo" tabIndex={-1} className="min-w-0 flex-1 overflow-y-auto outline-none">
              <motion.div
                key={pathname}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: EASE_OUT }}
                className="mx-auto w-full max-w-[1560px] px-4 pt-4 pb-32 sm:px-6 md:px-8 md:pt-6 desk:px-10 desk:pt-8 desk:pb-10"
              >
                {children}
              </motion.div>
            </main>
          </div>
        </div>
        <MobileTabBar modules={modules} onOpenMenu={() => setMobileNavOpen(true)} />
        <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} modules={modules} />
      </MotionProvider>
    </ShellUserProvider>
  );
}
