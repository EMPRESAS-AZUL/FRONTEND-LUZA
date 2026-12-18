"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Copy, KeyRound } from "lucide-react";
import { toast } from "sonner";
import { ActionButton } from "@/components/forms/action-button";
import { handleActionResult } from "@/components/forms/action-form";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { formatDateTime, formatRelative } from "@/lib/format";
import { generateRuntimeKeyAction, revokeRuntimeKeyAction } from "../actions";

export type RuntimeKeyStatus = {
  active: { prefix: string; createdAt: string; lastUsedAt: string | null; createdBy: string | null } | null;
};

/**
 * Chave do runtime das agentes desta empresa (equipe Azul). A chave aparece uma única vez,
 * logo depois de gerada; o servidor guarda só o hash.
 */
export function RuntimeKeyCard({ organizationId, status }: { organizationId: string; status: RuntimeKeyStatus }) {
  const router = useRouter();
  const [revealed, setRevealed] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function generate(): Promise<boolean> {
    setPending(true);
    const result = await generateRuntimeKeyAction(organizationId);
    setPending(false);
    if (!handleActionResult(result)) return false;
    setRevealed(result.data.key);
    router.refresh();
    return true;
  }

  async function copy(key: string) {
    await navigator.clipboard.writeText(key);
    toast.success("Chave copiada.");
  }

  return (
    <div className="flex flex-col gap-3 text-sm">
      {revealed ? (
        <div className="flex flex-col gap-2 rounded-surface border border-warning/40 bg-warning-soft/40 p-3">
          <p className="flex items-center gap-1.5 font-semibold text-ink">
            <KeyRound className="size-4" aria-hidden /> Chave gerada
          </p>
          <code className="rounded bg-panel px-2 py-1 font-mono text-xs break-all text-ink">{revealed}</code>
          <p className="text-xs text-ink-2">
            Aparece só agora. Configure-a no runtime das agentes desta empresa (cabeçalho Authorization: Bearer). A chave anterior,
            se havia, deixou de funcionar.
          </p>
          <div className="flex gap-2">
            <Button size="sm" onClick={() => copy(revealed)}>
              <Copy /> Copiar
            </Button>
            <Button size="sm" variant="primary" onClick={() => setRevealed(null)}>
              Concluir
            </Button>
          </div>
        </div>
      ) : null}
      {status.active ? (
        <p className="text-ink-2">
          Chave ativa <code className="rounded bg-field px-1.5 py-0.5 font-mono text-xs text-ink">{status.active.prefix}…</code>, gerada em{" "}
          {formatDateTime(status.active.createdAt)}
          {status.active.createdBy ? ` por ${status.active.createdBy}` : ""}.{" "}
          {status.active.lastUsedAt ? `Último uso ${formatRelative(status.active.lastUsedAt)}.` : "Ainda não foi usada."}
        </p>
      ) : (
        <p className="text-ink-2">Nenhuma chave ativa: o runtime das agentes não consegue gravar conversas desta empresa.</p>
      )}
      <div className="flex flex-wrap gap-2">
        {status.active ? (
          <ConfirmDialog
            trigger={
              <Button size="sm">
                <KeyRound /> Gerar nova chave
              </Button>
            }
            title="Gerar uma nova chave?"
            description="A chave atual deixa de funcionar imediatamente. Atualize o runtime com a nova chave."
            confirmLabel="Gerar nova chave"
            tone="primary"
            onConfirm={generate}
          />
        ) : (
          <Button size="sm" variant="primary" loading={pending} onClick={() => void generate()}>
            <KeyRound /> Gerar chave
          </Button>
        )}
        {status.active ? (
          <ActionButton
            variant="danger-ghost"
            action={revokeRuntimeKeyAction.bind(null, organizationId)}
            confirm={{ title: "Revogar a chave?", description: "O runtime perde o acesso na hora.", confirmLabel: "Revogar", tone: "danger" }}
          >
            Revogar
          </ActionButton>
        ) : null}
      </div>
    </div>
  );
}
