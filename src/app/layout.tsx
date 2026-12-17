import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { GeistMono } from "geist/font/mono";
import { Toaster } from "@/components/feedback/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getCurrentUser } from "@/core/auth/current-user";
import type { AuthUser } from "@/core/auth/types";
import "./globals.css";

/** Satoshi (Indian Type Foundry, licença ITF Free Font): a fonte da marca LuzaIA. */
const satoshi = localFont({
  src: [
    { path: "./fonts/satoshi-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/satoshi-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/satoshi-700.woff2", weight: "700", style: "normal" },
    { path: "./fonts/satoshi-900.woff2", weight: "900", style: "normal" },
  ],
  variable: "--font-satoshi",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "LuzaIA", template: "%s · LuzaIA" },
  description: "Plataforma de gestão da LuzaIA: CRM, operação e integração de agentes de IA.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F2F1EC" },
    { media: "(prefers-color-scheme: dark)", color: "#06070C" },
  ],
};

/**
 * O layout raiz lê a sessão para aplicar tema e densidade salvos do usuário já no HTML
 * do servidor (sem "piscar" de tema). Sem sessão (login, ou API fora do ar), usa o tema
 * escuro da marca LuzaIA e deixa a página mostrar o erro.
 */
export default async function RootLayout({ children }: LayoutProps<"/">) {
  let user: AuthUser | null = null;
  try {
    user = await getCurrentUser();
  } catch {
    user = null;
  }
  const theme = user?.preferences.theme.toLowerCase() ?? "dark";
  const density = user?.preferences.density.toLowerCase() ?? "comfortable";

  return (
    <html
      lang="pt-BR"
      data-theme={theme}
      data-density={density}
      className={`${satoshi.variable} ${GeistMono.variable}`}
      suppressHydrationWarning
    >
      <body>
        <TooltipProvider delayDuration={350} skipDelayDuration={150}>
          {children}
        </TooltipProvider>
        <Toaster />
      </body>
    </html>
  );
}
