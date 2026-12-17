import { cn } from "@/lib/utils";

/** Marca da LuzaIA: ponto de luz verde com brilho (mesmo desenho do site da LuzaIA). */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("inline-block size-5 shrink-0 rounded-full", className)}
      style={{
        background: "radial-gradient(circle at 38% 35%, #fff 0%, #5fbf6e 38%, rgb(95 191 110 / 0) 72%)",
        boxShadow: "0 0 22px 2px rgb(95 191 110 / 0.55)",
      }}
    />
  );
}

export function Logo({ className, subtitle }: { className?: string; subtitle?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className="text-[18px] font-bold tracking-[-0.03em] text-ink">LuzaIA</span>
        {subtitle ? <span className="mt-1 text-[11px] font-medium text-ink-3">{subtitle}</span> : null}
      </span>
    </span>
  );
}
