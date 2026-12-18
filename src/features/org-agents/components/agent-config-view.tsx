import { cn } from "@/lib/utils";
import { EMOJIS, TONES, TREATMENTS, type AgentConfig } from "../config";

const TILE = "flex flex-col gap-1 rounded-2xl bg-panel-2 p-3.5";

function Row({ label, value, wide = false }: { label: string; value: string | null | undefined; wide?: boolean }) {
  return (
    <div className={cn(TILE, wide && "sm:col-span-2")}>
      <dt className="text-xs font-medium text-ink-3">{label}</dt>
      <dd className="text-sm whitespace-pre-line text-ink">{value || <span className="text-ink-3">Não definido</span>}</dd>
    </div>
  );
}

/** Configuração atual de uma agente contratada (somente leitura). */
export function AgentConfigView({ config }: { config: AgentConfig }) {
  return (
    <dl className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
      <Row label="Tom de voz" value={config.tone ? TONES[config.tone] : null} />
      <Row label="Tratamento" value={config.treatment ? TREATMENTS[config.treatment] : null} />
      <Row label="Emojis" value={config.emojis ? EMOJIS[config.emojis] : null} />
      <Row label="Horário de atendimento" value={config.businessHours} />
      <Row label="Quem assume" value={config.escalationContact} />
      <Row label="Assinatura" value={config.signature} />
      <Row wide label="Saudação" value={config.greeting} />
      <Row wide label="Fora do horário" value={config.outOfHoursMessage} />
      <div className={cn(TILE, "sm:col-span-2")}>
        <dt className="text-xs font-medium text-ink-3">Perguntas frequentes</dt>
        <dd className="text-sm text-ink">
          {config.faq.length === 0 ? (
            <span className="text-ink-3">Nenhuma</span>
          ) : (
            <ul className="flex flex-col gap-2">
              {config.faq.map((item) => (
                <li key={item.id}>
                  <p className="font-medium">{item.question}</p>
                  <p className="text-ink-2">{item.answer}</p>
                </li>
              ))}
            </ul>
          )}
        </dd>
      </div>
      <div className={cn(TILE, "sm:col-span-2")}>
        <dt className="text-xs font-medium text-ink-3">Restrições</dt>
        <dd className="text-sm text-ink">
          {config.restrictions.length === 0 ? (
            <span className="text-ink-3">Nenhuma</span>
          ) : (
            <ul className="list-disc pl-4">
              {config.restrictions.map((item, index) => (
                <li key={`${index}-${item}`}>{item}</li>
              ))}
            </ul>
          )}
        </dd>
      </div>
      <Row wide label="Instruções personalizadas" value={config.customInstructions} />
    </dl>
  );
}
