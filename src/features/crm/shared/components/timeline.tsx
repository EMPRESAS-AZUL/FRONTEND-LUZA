import { History } from "lucide-react";
import { EmptyState } from "@/components/feedback/empty-state";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { TimelineEvent } from "../../types";

/** Histórico do registro, montado a partir da trilha de auditoria (somente leitura). */
export function Timeline({ events }: { events: TimelineEvent[] }) {
  if (events.length === 0) {
    return <EmptyState compact icon={History} title="Sem histórico" description="Nenhum evento registrado ainda." />;
  }
  return (
    <ol className="rows-enter relative flex flex-col gap-4 px-5 py-4 before:absolute before:top-6 before:bottom-6 before:left-[25px] before:w-0.5 before:rounded-full before:bg-field">
      {events.map((event, index) => (
        <li key={event.id} className="relative flex gap-3">
          <span
            aria-hidden
            className={cn(
              "relative z-10 mt-1 size-3 shrink-0 rounded-full ring-4 ring-panel",
              index === 0 ? "bg-navy shadow-[0_0_12px_var(--gold-mark)]" : "bg-gold-mark/60",
            )}
          />
          <div className="min-w-0">
            <p className="text-sm text-ink">{event.summary}</p>
            <p className="mt-0.5 text-xs text-ink-3">
              {event.actor?.name ?? "Sistema"} · <time dateTime={event.createdAt}>{formatDateTime(event.createdAt)}</time>
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
