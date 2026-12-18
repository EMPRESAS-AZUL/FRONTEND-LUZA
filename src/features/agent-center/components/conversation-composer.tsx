"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { SendHorizontal } from "lucide-react";
import { handleActionResult } from "@/components/forms/action-form";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { sendHumanMessageAction } from "../actions";

/**
 * Caixa de resposta humana. Enter envia; Shift+Enter quebra a linha.
 * A mensagem fica "aguardando envio" até o runtime das agentes mandá-la pelo WhatsApp.
 */
export function ConversationComposer({ conversationId }: { conversationId: string }) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [pending, startTransition] = useTransition();

  function send() {
    const text = body.trim();
    if (!text || pending) return;
    startTransition(async () => {
      const result = await sendHumanMessageAction(conversationId, text);
      if (handleActionResult(result)) {
        setBody("");
        router.refresh();
      }
    });
  }

  return (
    <form
      className="flex items-end gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        send();
      }}
    >
      <Textarea
        aria-label="Mensagem"
        placeholder="Escreva como a empresa…"
        rows={2}
        maxLength={4000}
        value={body}
        onChange={(event) => setBody(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            send();
          }
        }}
        className="min-h-11 flex-1 resize-none"
      />
      <Button type="submit" variant="primary" size="icon" loading={pending} disabled={!body.trim()} aria-label="Enviar">
        <SendHorizontal />
      </Button>
    </form>
  );
}

/**
 * Atualiza a tela periodicamente enquanto ela está visível, para acompanhar as conversas
 * quase em tempo real sem recarregar a página.
 */
export function LiveRefresh({ seconds = 15 }: { seconds?: number }) {
  const router = useRouter();
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, seconds * 1000);
    return () => window.clearInterval(timer);
  }, [router, seconds]);
  return null;
}
