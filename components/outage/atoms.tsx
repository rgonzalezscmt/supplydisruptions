"use client"

import type { ReactNode } from "react"
import { Sparkles, ChevronDown } from "lucide-react"

/* ---------- Buttons ---------- */
export function Btn({
  variant = "secondary",
  children,
  onClick,
  className = "",
  disabled,
  size = "md",
}: {
  variant?: "primary" | "secondary" | "ai" | "danger" | "ghost"
  children: ReactNode
  onClick?: (e: React.MouseEvent) => void
  className?: string
  disabled?: boolean
  size?: "sm" | "md" | "xs"
}) {
  const base =
    "inline-flex items-center gap-1.5 font-medium rounded-md transition-all border disabled:opacity-50 disabled:cursor-not-allowed select-none"
  const sizes = {
    xs: "px-2 h-6 text-[11px]",
    sm: "px-2.5 h-7 text-[11.5px]",
    md: "px-3 h-8 text-[12.5px]",
  }
  const variants = {
    primary:
      "bg-ink-900 text-white border-ink-900 hover:bg-ink-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]",
    secondary:
      "bg-surface text-ink-700 border-line hover:bg-surface-sunken hover:border-line-strong hover:text-ink-900",
    ai: "text-white border-transparent shadow-[0_1px_2px_rgba(37,99,235,0.25)] hover:shadow-[0_4px_12px_rgba(37,99,235,0.35)]",
    danger: "bg-danger-600 text-white border-danger-600 hover:bg-danger-700",
    ghost: "bg-transparent text-ink-500 border-transparent hover:bg-surface-sunken hover:text-ink-900",
  }
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
      style={
        variant === "ai"
          ? { background: "linear-gradient(135deg,#2563eb 0%,#7c3aed 100%)" }
          : undefined
      }
    >
      {variant === "ai" && <Sparkles className="w-3 h-3" />}
      {children}
    </button>
  )
}

/* ---------- Badges ---------- */
const badgeMap: Record<string, string> = {
  green: "bg-success-50 text-success-700 ring-success-100",
  yellow: "bg-warn-50 text-warn-700 ring-warn-100",
  orange: "bg-warn-50 text-warn-700 ring-warn-100",
  red: "bg-danger-50 text-danger-700 ring-danger-100",
  blue: "bg-brand-50 text-brand-700 ring-brand-100",
  gray: "bg-surface-sunken text-ink-500 ring-line",
  purple: "bg-violet-50 text-violet-600 ring-violet-50",
}
export function Badge({
  tone = "blue",
  children,
  className = "",
}: {
  tone?: keyof typeof badgeMap | string
  children: ReactNode
  className?: string
}) {
  const cls = badgeMap[tone] ?? badgeMap.blue
  return (
    <span
      className={`inline-flex items-center px-1.5 h-[20px] rounded text-[10.5px] font-medium ring-1 ring-inset ${cls} ${className}`}
    >
      {children}
    </span>
  )
}

export function Dot({ tone }: { tone: "red" | "green" | "yellow" | "orange" | "blue" | "gray" }) {
  const colors: Record<string, string> = {
    red: "var(--color-danger-600)",
    green: "var(--color-success-600)",
    yellow: "var(--color-warn-600)",
    orange: "var(--color-warn-600)",
    blue: "var(--color-brand-600)",
    gray: "var(--color-ink-300)",
  }
  return (
    <span
      className="inline-block w-1.5 h-1.5 rounded-full mr-1.5 align-middle"
      style={{ background: colors[tone] }}
    />
  )
}

/* ---------- Filter chip ---------- */
export function FilterChip({ label, value }: { label: string; value: string }) {
  return (
    <button className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md border border-line bg-surface text-[11.5px] text-ink-700 hover:border-line-strong hover:bg-surface-sunken transition-colors">
      <span className="text-ink-400">{label}</span>
      <span className="font-medium text-ink-900">{value}</span>
      <ChevronDown className="w-3 h-3 text-ink-300" />
    </button>
  )
}

/* ---------- Status bar stat ---------- */
export function Stat({
  k,
  v,
  d,
  dTone = "neutral",
  valueColor,
  children,
}: {
  k: string
  v: ReactNode
  d?: ReactNode
  dTone?: "up" | "down" | "neutral"
  valueColor?: string
  children?: ReactNode
}) {
  const dColors = {
    up: "text-danger-600",
    down: "text-success-600",
    neutral: "text-ink-400",
  }
  return (
    <div className="px-5 py-3.5">
      <div className="text-[10.5px] text-ink-400 uppercase tracking-[0.06em] font-semibold">
        {k}
      </div>
      <div
        className="text-[22px] font-semibold mt-1 tracking-tight tabular-nums leading-none"
        style={{ color: valueColor ?? "var(--color-ink-900)" }}
      >
        {v}
      </div>
      {d && <div className={`text-[11px] mt-1.5 ${dColors[dTone]}`}>{d}</div>}
      {children}
    </div>
  )
}

/* ---------- Page header ---------- */
export function PageHeader({
  title,
  badge,
  actions,
  filters,
  subtitle,
}: {
  title: ReactNode
  badge?: ReactNode
  actions?: ReactNode
  filters?: ReactNode
  subtitle?: ReactNode
}) {
  return (
    <div className="bg-surface px-6 pt-5 pb-4 border-b border-line">
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-[20px] font-semibold text-ink-900 tracking-tight">{title}</h1>
            {badge}
          </div>
          {subtitle && (
            <div className="text-[12.5px] text-ink-400 mt-1">{subtitle}</div>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">{actions}</div>
      </div>
      {filters && <div className="flex gap-2 items-center flex-wrap">{filters}</div>}
    </div>
  )
}

/* ---------- Tabs ---------- */
export function Tabs({
  tabs,
  active,
  onChange,
}: {
  tabs: string[]
  active: number
  onChange: (i: number) => void
}) {
  return (
    <div className="bg-surface px-6 flex gap-1 border-b border-line">
      {tabs.map((t, i) => (
        <button
          key={i}
          onClick={() => onChange(i)}
          className={`relative px-3 py-2.5 text-[12.5px] cursor-pointer transition-colors ${
            i === active
              ? "text-ink-900 font-medium"
              : "text-ink-400 font-medium hover:text-ink-700"
          }`}
        >
          {t}
          {i === active && (
            <span className="absolute left-2.5 right-2.5 bottom-0 h-[2px] rounded-t bg-ink-900" />
          )}
        </button>
      ))}
    </div>
  )
}

/* ---------- Card / DataCard ---------- */
export function DataCard({
  title,
  meta,
  right,
  children,
  className = "",
}: {
  title?: ReactNode
  meta?: ReactNode
  right?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={`bg-surface border border-line rounded-lg overflow-hidden shadow-[0_1px_0_rgba(15,23,42,0.02)] ${className}`}
    >
      {(title || meta) && (
        <div className="px-4 py-3 border-b border-line flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[13px] font-semibold text-ink-900 tracking-tight">{title}</div>
            {meta && <div className="text-[11.5px] text-ink-400 mt-0.5">{meta}</div>}
          </div>
          {right}
        </div>
      )}
      {children}
    </div>
  )
}

/* ---------- Callout ---------- */
export function Callout({
  icon,
  t,
  v,
  d,
  tone = "blue",
  onClick,
}: {
  icon: ReactNode
  t: ReactNode
  v: ReactNode
  d: ReactNode
  tone?: "blue" | "green"
  onClick?: () => void
}) {
  const icoCls =
    tone === "green"
      ? "bg-success-50 text-success-700 ring-success-100"
      : "bg-brand-50 text-brand-700 ring-brand-100"
  return (
    <div
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      className={`bg-surface border border-line rounded-lg p-3.5 flex gap-3 items-center transition-all ${
        onClick
          ? "cursor-pointer hover:border-line-strong hover:shadow-[0_2px_8px_rgba(15,23,42,0.06)]"
          : ""
      }`}
    >
      <div
        className={`w-9 h-9 rounded-md ring-1 ring-inset ${icoCls} font-bold flex items-center justify-center flex-shrink-0`}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <div className="text-[10.5px] text-ink-400 uppercase font-semibold tracking-[0.06em]">
          {t}
        </div>
        <div className="text-[15px] font-semibold text-ink-900 mt-0.5 tabular-nums tracking-tight">
          {v}
        </div>
        <div className="text-[11px] text-ink-400 mt-0.5">{d}</div>
      </div>
    </div>
  )
}

/* ---------- Banner ---------- */
export function Banner({
  tone = "warning",
  icon,
  title,
  children,
  time,
  onClick,
}: {
  tone?: "warning" | "critical" | "ok"
  icon: ReactNode
  title: ReactNode
  children: ReactNode
  time?: string
  onClick?: () => void
}) {
  const tones = {
    warning:
      "bg-warn-50 border-warn-600 text-warn-700",
    critical:
      "bg-danger-50 border-danger-600 text-danger-700",
    ok: "bg-success-50 border-success-600 text-success-700",
  }
  return (
    <div
      onClick={onClick}
      role={onClick ? "button" : undefined}
      className={`border-l-[3px] px-4 py-2.5 flex gap-3 items-center text-[12.5px] rounded-r-md ${tones[tone]} ${
        onClick ? "cursor-pointer hover:brightness-[0.98] transition" : ""
      }`}
    >
      <span className="text-[15px] leading-none">{icon}</span>
      <span className="font-semibold whitespace-nowrap">{title}</span>
      <span className="min-w-0 text-ink-700">{children}</span>
      {time && (
        <span className="ml-auto text-[11px] text-ink-400 whitespace-nowrap tabular-nums">
          {time}
        </span>
      )}
    </div>
  )
}

/* ---------- Progress ---------- */
export function Progress({
  value,
  tone = "blue",
  className = "",
}: {
  value: number
  tone?: "blue" | "green" | "red" | "yellow"
  className?: string
}) {
  const tones = {
    blue: "bg-brand-600",
    green: "bg-success-600",
    red: "bg-danger-600",
    yellow: "bg-warn-600",
  }
  return (
    <div className={`h-1.5 bg-surface-sunken rounded-full overflow-hidden ${className}`}>
      <div
        className={`h-full rounded-full transition-[width] duration-700 ${tones[tone]}`}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  )
}

/* ---------- KV grid ---------- */
export function KVGrid({ rows }: { rows: { k: ReactNode; v: ReactNode }[] }) {
  return (
    <div className="grid grid-cols-[180px_1fr] gap-x-4 gap-y-2 text-[12.5px]">
      {rows.map((r, i) => (
        <div key={i} className="contents">
          <div className="text-ink-400">{r.k}</div>
          <div className="text-ink-900 font-medium">{r.v}</div>
        </div>
      ))}
    </div>
  )
}

/* ---------- Section heading ---------- */
export function SectionH({
  children,
  className = "",
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <h4
      className={`text-[10.5px] uppercase text-ink-400 font-semibold tracking-[0.08em] mb-2 ${className}`}
    >
      {children}
    </h4>
  )
}
