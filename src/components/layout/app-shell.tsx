"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Search } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { updatePreferencesAction } from "@/features/preferences/actions";
import { visibleModules } from "@/navigation/modules";
import { CommandPalette } from "./command-palette";
import { MobileNav } from "./mobile-nav";
import { NotificationsMenu } from "./notifications-menu";
import { QuickActionsMenu } from "./quick-actions-menu";
import { ShellUserProvider, type ShellUser } from "./shell-context";
import { Sidebar } from "./sidebar";
import { UserMenu } from "./user-menu";

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
}

/**
 * Estrutura principal da área autenticada: barra lateral única (marca, busca, ações,
 * navegação e usuário) e a área de conteúdo. No celular, topo com menu em gaveta.
 *
 * Atalhos: Ctrl/⌘+K busca global · Ctrl/⌘+B painel · "/" busca da tela · Esc fecha/limpa.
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
  const [navCollapsed, setNavCollapsed] = useState(user.preferences.navCollapsed);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const navCollapsedRef = useRef(navCollapsed);

  const toggleNav = useCallback(() => {
    const next = !navCollapsedRef.current;
    navCollapsedRef.current = next;
    setNavCollapsed(next);
    void updatePreferencesAction({ navCollapsed: next });
  }, []);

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
        toggleNav();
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
  }, [toggleNav]);

  return (
    <ShellUserProvider user={user}>
      <a
        href="#conteudo"
        className="sr-only z-50 rounded-md bg-navy px-3 py-2 text-on-navy focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Pular para o conteúdo
      </a>
      <div className="flex h-dvh bg-ground">
        <Sidebar
          modules={modules}
          collapsed={navCollapsed}
          onToggle={toggleNav}
          onOpenSearch={() => setPaletteOpen(true)}
          unreadNotifications={unreadNotifications}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Celular: topo com menu em gaveta, marca, busca e ações. */}
          <header className="flex h-topbar shrink-0 items-center gap-1.5 border-b border-line px-2 md:hidden">
            <MobileNav modules={modules} />
            <Link href="/" className="flex items-center rounded-md px-1.5" aria-label="LuzaIA: início">
              <Logo />
            </Link>
            <div className="ml-auto flex items-center gap-1">
              <Button variant="ghost" size="icon-sm" onClick={() => setPaletteOpen(true)} aria-label="Abrir busca global">
                <Search />
              </Button>
              <QuickActionsMenu />
              <NotificationsMenu initialUnread={unreadNotifications} />
              <UserMenu />
            </div>
          </header>
          <main id="conteudo" tabIndex={-1} className="min-w-0 flex-1 overflow-y-auto bg-panel outline-none">
            <div className="mx-auto w-full max-w-[1560px] p-page md:px-8 md:py-7">{children}</div>
          </main>
        </div>
      </div>
      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} modules={modules} />
    </ShellUserProvider>
  );
}
