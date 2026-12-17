/** Marca do site LuzaIA: o ponto de luz verde e o nome. */
export default function Logo({ className = '', subtitle }: { className?: string; subtitle?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 font-bold tracking-[-0.03em] ${className}`}>
      <span
        aria-hidden="true"
        className="h-5 w-5 shrink-0 rounded-full"
        style={{
          background: 'radial-gradient(circle at 38% 35%, #fff 0%, #5FBF6E 38%, rgba(95,191,110,0) 72%)',
          boxShadow: '0 0 22px 2px rgba(95,191,110,.55)',
        }}
      />
      <span className="flex flex-col leading-none">
        <span className="text-[19px]">LuzaIA</span>
        {subtitle ? <span className="mt-1 text-[11px] font-medium tracking-normal text-faint">{subtitle}</span> : null}
      </span>
    </span>
  )
}
