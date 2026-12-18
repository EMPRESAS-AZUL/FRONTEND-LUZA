"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useOptimistic, useRef, useState, useTransition } from "react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import { Coins, Send, Sparkles, User } from "lucide-react";
import { CountUp, EASE_OUT } from "@/components/motion/motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import { Input, Textarea } from "@/components/ui/input";
import { AgentOrb } from "@/features/org-agents/components/agent-orb";
import { NativeSelect } from "@/components/ui/native-select";
import { cn } from "@/lib/utils";
import {
  EDIT_CATALOG,
  EDIT_TYPES,
  EMOJIS,
  LIMITS,
  TONES,
  TREATMENTS,
  type AgentConfig,
  type AgentEditType,
} from "@/features/org-agents/config";
import { applyChatEditAction, sendChatMessageAction } from "../actions";

export type ChatMessage = { id: string; role: "USER" | "ASSISTANT" | "SYSTEM"; content: string; meta: unknown; createdAt: string };
export type CreditInfo = { balance: number; freeRemaining: number; nextBasicCost: number; advancedCost: number };

const options = (record: Record<string, string>) => Object.entries(record).map(([value, label]) => ({ value, label }));

function costLabel(type: AgentEditType, credits: CreditInfo): { text: string; paid: boolean } {
  if (EDIT_CATALOG[type].tier === "ADVANCED") return { text: `Avançada · ${credits.advancedCost} crédito(s)`, paid: true };
  if (credits.freeRemaining > 0) return { text: `Grátis · restam ${credits.freeRemaining} no mês`, paid: false };
  return { text: credits.nextBasicCost > 0 ? `${credits.nextBasicCost} crédito(s)` : "Grátis", paid: credits.nextBasicCost > 0 };
}

/** Campos de cada edição. Os valores iniciais vêm da configuração atual da agente. */
function EditForm({ type, config, onSubmit, pending }: { type: AgentEditType; config: AgentConfig; onSubmit: (edit: Record<string, unknown>) => void; pending: boolean }) {
  const initial: Record<AgentEditType, Record<string, string>> = {
    set_tone: { value: config.tone ?? "" },
    set_treatment: { value: config.treatment ?? "" },
    set_emojis: { value: config.emojis ?? "" },
    set_greeting: { value: config.greeting ?? "" },
    set_business_hours: { value: config.businessHours ?? "" },
    set_out_of_hours: { value: config.outOfHoursMessage ?? "" },
    set_escalation: { value: config.escalationContact ?? "" },
    set_signature: { value: config.signature ?? "" },
    add_faq: { question: "", answer: "" },
    remove_faq: { id: config.faq[0]?.id ?? "" },
    add_restriction: { value: "" },
    remove_restriction: { index: config.restrictions.length ? "0" : "" },
    set_custom_instructions: { value: config.customInstructions ?? "" },
  };
  const [values, setValues] = useState<Record<string, string>>(initial[type]);
  const set = (key: string) => (event: { target: { value: string } }) => setValues((current) => ({ ...current, [key]: event.target.value }));

  const field = () => {
    switch (type) {
      case "set_tone":
        return <NativeSelect options={options(TONES)} placeholder="Selecione…" value={values.value} onChange={set("value")} />;
      case "set_treatment":
        return <NativeSelect options={options(TREATMENTS)} placeholder="Selecione…" value={values.value} onChange={set("value")} />;
      case "set_emojis":
        return <NativeSelect options={options(EMOJIS)} placeholder="Selecione…" value={values.value} onChange={set("value")} />;
      case "add_faq":
        return (
          <div className="flex flex-col gap-2">
            <Input placeholder="Pergunta" maxLength={LIMITS.faqQuestion} value={values.question} onChange={set("question")} />
            <Textarea placeholder="Resposta" rows={3} maxLength={LIMITS.faqAnswer} value={values.answer} onChange={set("answer")} />
          </div>
        );
      case "remove_faq":
        return config.faq.length ? (
          <NativeSelect options={config.faq.map((item) => ({ value: item.id, label: item.question }))} value={values.id} onChange={set("id")} />
        ) : (
          <p className="text-sm text-ink-3">Não há perguntas frequentes cadastradas.</p>
        );
      case "remove_restriction":
        return config.restrictions.length ? (
          <NativeSelect
            options={config.restrictions.map((item, index) => ({ value: String(index), label: item }))}
            value={values.index}
            onChange={set("index")}
          />
        ) : (
          <p className="text-sm text-ink-3">Não há restrições cadastradas.</p>
        );
      case "set_custom_instructions":
      case "set_greeting":
      case "set_out_of_hours":
        return <Textarea rows={type === "set_custom_instructions" ? 6 : 3} value={values.value} onChange={set("value")} />;
      default:
        return <Input value={values.value} onChange={set("value")} />;
    }
  };

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit({ type, ...values });
      }}
    >
      <FormField label={EDIT_CATALOG[type].label} hint={EDIT_CATALOG[type].description}>
        {() => field()}
      </FormField>
      <div className="flex justify-end">
        <Button type="submit" variant="primary" size="sm" loading={pending}>
          Aplicar edição
        </Button>
      </div>
    </form>
  );
}

const STARTERS = [
  "Quero mudar a saudação",
  "Quero que ela fale de um jeito mais descontraído",
  "Mudar o horário de atendimento",
  "Adicionar uma pergunta frequente",
];

/** Três pontos que sobem e descem enquanto a resposta não chega. */
function TypingDots() {
  return (
    <span className="flex items-center gap-1 py-1" aria-label="Respondendo…" role="status">
      {[0, 1, 2].map((index) => (
        <motion.span
          key={index}
          className="size-1.5 rounded-full bg-ink-3"
          animate={{ y: [0, -4, 0], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: index * 0.15, ease: "easeInOut" }}
        />
      ))}
    </span>
  );
}

export function AgentChat({
  agents,
  agent,
  messages,
  credits,
  canBuy,
}: {
  agents: { id: string; displayName: string }[];
  agent: { id: string; displayName: string; baseName: string; version: number; config: AgentConfig };
  messages: ChatMessage[];
  credits: CreditInfo;
  canBuy: boolean;
}) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [editType, setEditType] = useState<AgentEditType>("set_tone");
  const [pending, startTransition] = useTransition();
  // Mensagem enviada que ainda não voltou do servidor: aparece na hora, com a agente "digitando".
  const [outgoing, setOutgoing] = useOptimistic<string | null>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  // Corpo em bloco: nos navegadores novos scrollIntoView devolve uma Promise, que o React tomaria por função de limpeza.
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [messages.length, outgoing]);

  function send() {
    const value = text.trim();
    if (!value) return;
    setText("");
    startTransition(async () => {
      setOutgoing(value);
      const result = await sendChatMessageAction(agent.id, value);
      if (!result.ok) {
        setText(value);
        return void toast.error(result.error.message);
      }
      if (result.data.suggestion) setEditType(result.data.suggestion as AgentEditType);
      router.refresh();
    });
  }

  function apply(edit: Record<string, unknown>) {
    startTransition(async () => {
      const result = await applyChatEditAction(agent.id, edit);
      if (!result.ok) return void toast.error(result.error.message);
      toast.success(result.data.summary);
      router.refresh();
    });
  }

  const cost = costLabel(editType, credits);
  const bubble = "max-w-[82%] rounded-[20px] px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line";

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
      <Card className="flex flex-col overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 px-4 pt-4 sm:px-5">
          <AgentOrb name={agent.displayName} size="sm" />
          <NativeSelect
            aria-label="Agente"
            className="w-auto max-w-56 rounded-full"
            options={agents.map((item) => ({ value: item.id, label: item.displayName }))}
            value={agent.id}
            onChange={(event) => router.push(`/ia?agente=${event.target.value}`)}
          />
          <span className="truncate rounded-full bg-field px-2.5 py-1 text-xs text-ink-2">
            {agent.baseName} · v{agent.version}
          </span>
        </div>

        <div className="flex h-[min(60dvh,520px)] flex-col gap-3 overflow-y-auto px-4 py-4 sm:px-5" aria-live="polite">
          {messages.length === 0 && !outgoing ? (
            <div className="m-auto flex max-w-md flex-col items-center gap-3 py-6 text-center">
              <AgentOrb name={agent.displayName} size="lg" className="float-soft" />
              <p className="text-base font-semibold text-ink">Converse com {agent.displayName}</p>
              <p className="text-sm text-ink-2">
                Diga o que quer ajustar ou escolha uma edição ao lado. As alterações valem para todos os atendimentos da agente.
              </p>
              <div className="mt-1 flex flex-wrap justify-center gap-2">
                {STARTERS.map((starter) => (
                  <button
                    key={starter}
                    type="button"
                    className="rounded-full bg-field px-3 py-1.5 text-xs text-ink-2 transition-colors hover:bg-gold-soft hover:text-ink"
                    onClick={() => {
                      setText(starter);
                      input.current?.focus();
                    }}
                  >
                    {starter}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
          <AnimatePresence initial={false}>
            {messages.map((message) => {
              const mine = message.role === "USER";
              const suggestion = (message.meta as { suggestion?: AgentEditType } | null)?.suggestion;
              return (
                <motion.div
                  key={message.id}
                  layout="position"
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.28, ease: EASE_OUT }}
                  className={cn("flex items-end gap-2", mine && "flex-row-reverse")}
                >
                  {mine ? (
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gold-soft text-gold">
                      <User className="size-3.5" aria-hidden />
                    </span>
                  ) : (
                    <AgentOrb name={agent.displayName} size="sm" />
                  )}
                  <div className={cn(bubble, mine ? "rounded-br-md bg-navy text-on-navy" : "rounded-bl-md bg-panel-2 text-ink")}>
                    {message.content}
                    {suggestion && EDIT_CATALOG[suggestion] ? (
                      <button
                        type="button"
                        className="mt-2 flex items-center gap-1 rounded-full bg-gold-soft px-2.5 py-1 text-xs font-medium text-gold transition-transform hover:-translate-y-px"
                        onClick={() => setEditType(suggestion)}
                      >
                        <Sparkles className="size-3" aria-hidden /> Abrir “{EDIT_CATALOG[suggestion].label}”
                      </button>
                    ) : null}
                  </div>
                </motion.div>
              );
            })}
            {outgoing ? (
              <motion.div key="outgoing" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-3">
                <div className="flex flex-row-reverse items-end gap-2">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gold-soft text-gold">
                    <User className="size-3.5" aria-hidden />
                  </span>
                  <div className={cn(bubble, "rounded-br-md bg-navy text-on-navy opacity-80")}>{outgoing}</div>
                </div>
                <div className="flex items-end gap-2">
                  <AgentOrb name={agent.displayName} size="sm" />
                  <div className={cn(bubble, "rounded-bl-md bg-panel-2")}>
                    <TypingDots />
                  </div>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
          <div ref={bottom} />
        </div>

        <div className="px-4 pb-4 sm:px-5">
          <form
            className="flex items-center gap-2 rounded-full bg-field p-1.5 pl-4 transition-shadow focus-within:shadow-[0_0_22px_-6px_var(--ring)]"
            onSubmit={(event) => {
              event.preventDefault();
              send();
            }}
          >
            <input
              ref={input}
              aria-label="Mensagem"
              placeholder="Ex.: quero que ela fale de um jeito mais descontraído"
              maxLength={2000}
              value={text}
              onChange={(event) => setText(event.target.value)}
              className="h-9 min-w-0 flex-1 bg-transparent text-sm text-ink placeholder:text-ink-3 focus:outline-none"
            />
            <Button type="submit" variant="primary" disabled={pending || !text.trim()} aria-label="Enviar" className="size-9 shrink-0 rounded-full p-0">
              <Send />
            </Button>
          </form>
          <p className="mt-2 px-2 text-xs text-ink-3">
            O provedor de IA ainda não está conectado: por enquanto o chat indica a edição certa a partir de palavras-chave e
            aplica as edições estruturadas ao lado.
          </p>
        </div>
      </Card>

      <div className="flex flex-col gap-4">
        <section className="hero-surface relative overflow-hidden rounded-surface p-5 shadow-surface">
          <div className="flex items-center justify-between gap-3">
            <p className="flex items-center gap-1.5 text-sm font-medium text-white/80">
              <Coins className="size-4" aria-hidden /> Créditos
            </p>
            {canBuy ? (
              <Link
                href="/ia/creditos"
                className="rounded-full bg-white/12 px-3 py-1 text-xs font-medium text-white backdrop-blur transition-colors hover:bg-white/20"
              >
                Comprar
              </Link>
            ) : null}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div>
              <CountUp value={credits.balance} className="block text-3xl font-semibold text-white" />
              <p className="text-xs text-white/65">saldo disponível</p>
            </div>
            <div>
              <CountUp value={credits.freeRemaining} className="block text-3xl font-semibold text-[#a7e3b0]" />
              <p className="text-xs text-white/65">edições básicas grátis</p>
            </div>
          </div>
        </section>
        <Card>
          <CardHeader>
            <CardTitle>Editar a agente</CardTitle>
            <Badge tone={cost.paid ? "gold" : "success"}>{cost.text}</Badge>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <NativeSelect
              aria-label="Tipo de edição"
              options={EDIT_TYPES.map((type) => ({
                value: type,
                label: `${EDIT_CATALOG[type].label}${EDIT_CATALOG[type].tier === "ADVANCED" ? " (avançada)" : ""}`,
              }))}
              value={editType}
              onChange={(event) => setEditType(event.target.value as AgentEditType)}
            />
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${editType}-${agent.version}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: EASE_OUT }}
              >
                {/* key: recomeça o formulário ao trocar a edição ou após aplicar (nova versão). */}
                <EditForm type={editType} config={agent.config} onSubmit={apply} pending={pending && !outgoing} />
              </motion.div>
            </AnimatePresence>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
