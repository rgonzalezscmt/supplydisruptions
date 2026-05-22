"use client"

import type {
  ExchangePartnerType,
  ExchangeProduct,
  ExchangeStatus,
} from "@/lib/mock-data/exchange-allocations"

export function fmt(n: number): string {
  return n.toLocaleString("en-US")
}

const productStyles: Record<ExchangeProduct, string> = {
  Gas: "bg-amber-50 text-amber-800 ring-amber-100",
  Premium: "bg-emerald-50 text-emerald-800 ring-emerald-100",
  ULSD: "bg-sky-50 text-sky-800 ring-sky-100",
  Jet: "bg-slate-50 text-slate-700 ring-slate-200",
}

export function ProductChip({ product }: { product: ExchangeProduct }) {
  return (
    <span
      className={`inline-flex items-center px-1.5 h-[20px] rounded text-[10.5px] font-medium ring-1 ring-inset tabular-nums ${productStyles[product]}`}
    >
      {product}
    </span>
  )
}

export function PartnerTypeChip({ type }: { type: ExchangePartnerType }) {
  const cls =
    type === "stockholder"
      ? "bg-brand-50 text-brand-700 ring-brand-100"
      : "bg-violet-50 text-violet-600 ring-violet-50"
  return (
    <span
      className={`inline-flex items-center px-1.5 h-[18px] rounded text-[10px] font-semibold uppercase tracking-wider ring-1 ring-inset ${cls}`}
    >
      {type}
    </span>
  )
}

const statusStyles: Record<
  ExchangeStatus,
  { label: string; cls: string; pulse?: boolean }
> = {
  "on-track": {
    label: "On Track",
    cls: "bg-success-50 text-success-700 ring-success-100",
  },
  "at-risk": {
    label: "At Risk",
    cls: "bg-danger-50 text-danger-700 ring-danger-100",
  },
  over: {
    label: "Over",
    cls: "bg-danger-600 text-white ring-danger-700",
    pulse: true,
  },
  under: {
    label: "Under",
    cls: "bg-warn-50 text-warn-700 ring-warn-100",
  },
}

export function StatusChip({ status }: { status: ExchangeStatus }) {
  const s = statusStyles[status]
  return (
    <span
      className={`inline-flex items-center px-2 h-[20px] rounded text-[10.5px] font-semibold ring-1 ring-inset ${s.cls} ${s.pulse ? "exch-pulse" : ""}`}
    >
      {s.label}
    </span>
  )
}
