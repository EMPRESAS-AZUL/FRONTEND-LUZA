import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Hourglass } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { requireUser } from "@/core/auth/current-user";

export const metadata: Metadata = { title: "Boas-vindas" };

/**
 * Primeiro acesso (troca de senha e Quiz). Ainda não migrado para o frontend separado
 * — chega na etapa de equipe e configurações. Até lá, a página informa o status real.
 */
export default async function WelcomePage() {
  const user = await requireUser();
  if (!user.onboardingPending) redirect("/");

  return (
    <Card>
      <CardContent className="flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-panel-2 text-ink-3 ring-1 ring-line-soft">
          <Hourglass className="size-4" aria-hidden />
        </span>
        <div>
          <h1 className="text-base font-semibold text-ink">Primeiro acesso em migração</h1>
          <p className="mt-1 text-sm text-ink-2">
            A troca da senha provisória{user.organization.kind === "CUSTOMER" ? " e o Quiz da empresa" : ""} ainda estão sendo
            levados para o novo frontend. Por enquanto, conclua o primeiro acesso pelo endereço atual da plataforma.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
