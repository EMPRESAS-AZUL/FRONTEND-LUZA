import type { OrganizationAgentStatus } from "@/core/domain/enums";
import { cn, initials } from "@/lib/utils";

const DOT: Record<OrganizationAgentStatus, string> = {
  ACTIVE: "bg-success",
  SETUP: "bg-warning",
  PAUSED: "bg-ink-3",
};

/**
 * Identidade visual de uma agente: esfera verde (a mesma linguagem do logo) com as iniciais.
 * Com `status`, mostra um ponto de estado; o ponto da agente ativa pulsa.
 */
export function AgentOrb({
  name,
  status,
  size = "md",
  className,
}: {
  name: string;
  status?: OrganizationAgentStatus;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white",
        "bg-[radial-gradient(circle_at_32%_28%,#b9f0c2_0%,#5fbf6e_34%,#2e6c35_78%)] shadow-[0_10px_28px_-10px_#2e6c35]",
        size === "sm" && "size-8 text-[11px]",
        size === "md" && "size-11 text-sm",
        size === "lg" && "size-14 text-base",
        className,
      )}
    >
      <span className="drop-shadow-[0_1px_1px_rgb(0_0_0/0.25)]">{initials(name)}</span>
      {status ? (
        <span className="absolute -right-0.5 -bottom-0.5 flex size-3.5 items-center justify-center rounded-full bg-panel">
          {status === "ACTIVE" ? <span className={cn("absolute size-2 animate-ping rounded-full opacity-60 motion-reduce:hidden", DOT[status])} /> : null}
          <span className={cn("relative size-2 rounded-full", DOT[status])} />
        </span>
      ) : null}
    </span>
  );
}
