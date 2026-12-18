"use client";

import { animate, MotionConfig, motion, useInView, useMotionValue, useReducedMotion, useTransform, type Variants } from "motion/react";
import { useEffect, useRef, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Animações da interface (biblioteca Motion). Todas respeitam a preferência de
 * redução de movimento do sistema: com ela ativa, os elementos aparecem sem deslocamento
 * e os números já surgem no valor final.
 */

/** Curva padrão: saída rápida e chegada suave. */
export const EASE_OUT = [0.22, 1, 0.36, 1] as const;
export const SPRING = { type: "spring", stiffness: 420, damping: 38, mass: 0.9 } as const;

export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

const containerVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.04 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 14, filter: "blur(4px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.5, ease: EASE_OUT } },
};

/** Contêiner que revela os filhos `StaggerItem` em cascata. */
export function Stagger({ className, children, ...props }: ComponentProps<typeof motion.div>) {
  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className={className} {...props}>
      {children}
    </motion.div>
  );
}

export function StaggerItem({ className, children, ...props }: ComponentProps<typeof motion.div>) {
  return (
    <motion.div variants={itemVariants} className={className} {...props}>
      {children}
    </motion.div>
  );
}

/** Elemento que sobe levemente ao passar o mouse (cartões clicáveis). */
export function Lift({ className, children, ...props }: ComponentProps<typeof motion.div>) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.985 }}
      transition={{ type: "spring", stiffness: 380, damping: 26 }}
      className={cn("h-full", className)}
      {...props}
    >
      {children}
    </motion.div>
  );
}

const FORMATTERS = {
  number: new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 }),
  currency: new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }),
  percent: new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
} as const;

export type CountFormat = keyof typeof FORMATTERS;

function formatCount(value: number, format: CountFormat): string {
  if (format === "percent") return `${FORMATTERS.percent.format(value)}%`;
  return FORMATTERS[format].format(value);
}

/**
 * Número que conta de 0 até o valor real quando entra na tela. O texto final (para
 * leitores de tela e para quem prefere menos movimento) é sempre o valor exato.
 */
export function CountUp({
  value,
  format = "number",
  duration = 1.1,
  className,
}: {
  value: number;
  format?: CountFormat;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduce = useReducedMotion();
  const count = useMotionValue(0);
  const text = useTransform(count, (latest) => formatCount(format === "number" ? Math.round(latest) : latest, format));

  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      count.set(value);
      return;
    }
    const controls = animate(count, value, { duration, ease: EASE_OUT });
    return () => controls.stop();
  }, [inView, reduce, value, duration, count]);

  return (
    <span ref={ref} className={cn("tabular", className)}>
      <motion.span aria-hidden>{text}</motion.span>
      <span className="sr-only">{formatCount(value, format)}</span>
    </span>
  );
}
