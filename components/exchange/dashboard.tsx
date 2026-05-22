"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  ChevronDown,
  Download,
  Mail,
  Sparkles,
  X,
} from "lucide-react"
import { AppShell, Crumb, CrumbSep } from "@/components/shell/app-shell"
import { Btn, PageHeader, Stat } from "@/components/outage/atoms"
import { useAllocations, useSessionNotifications, exchangeStore } from "@/lib/stores/exchange-store"
import {
  CYCLE_DAYS_TOTAL,
  type ExchangeAllocation,
  type ExchangeProduct,
  type ExchangeStatus,
} from "@/lib/mock-data/exchange-allocations"
import { PartnerTypeChip, ProductChip, StatusChip, fmt } from "./chips"
import { PartnerSheet } from "./partner-sheet"
import { BulkEmailDialog } from "./bulk-email-dialog"

// -------------------------------------------------
// Helpers
// -------------------------------------------------

const STATUS_RANK: Record<ExchangeStatus, number> = {
  over: 0,
  "at-risk": 1,
  under: 2,
  "on-track": 3,
}

const NOW = new Date("2026-05-22T14:30:00Z").getTime()
function relTimestamp(iso?: string): string {
  if (!iso) return "—"
  const days = Math.round((NOW - new Date(iso).getTime()) / 86400000)
  if (days <= 0) return "today"
  if (days === 1) return "1d ago"
  return `${days}d ago`
}

type SortKey =
  | "default"
  | "partner"
  | "utilization"
  | "drawn"
  | "allotment"
  | "rul"
  | "status"
  | "lastEmailed"

type SortDir = "asc" | "desc"

function sortAllocations(
  rows: ExchangeAllocation[],
  key: SortKey,
  dir: SortDir,
): ExchangeAllocation[] {
  const sorted = [...rows]
  if (key === "default") {
    sorted.sort((a, b) => {
      const r = STATUS_RANK[a.status] - STATUS_RANK[b.status]
      if (r !== 0) return r
      return b.utilizationPct - a.utilizationPct
    })
    return sorted
  }
  const mul = dir === "asc" ? 1 : -1
  sorted.sort((a, b) => {
    switch (key) {
      case "partner":
        return a.partner.localeCompare(b.partner) * mul
      case "utilization":
        return (a.utilizationPct - b.utilizationPct) * mul
      case "drawn":
        return (a.drawnBbl - b.drawnBbl) * mul
      case "allotment":
        return (a.monthlyAllotmentBbl - b.monthlyAllotmentBbl) * mul
      case "rul":
        return (a.ruleHorizonDays - b.ruleHorizonDays) * mul
      case "status":
        return (STATUS_RANK[a.status] - STATUS_RANK[b.status]) * mul
      case "lastEmailed": {
        const av = a.lastEmailedAt ? new Date(a.lastEmailedAt).getTime() : 0
        const bv = b.lastEmailedAt ? new Date(b.lastEmailedAt).getTime() : 0
        return (av - bv) * mul
      }
      default:
        return 0
    }
  })
  return sorted
}

// -------------------------------------------------
// Utilization bar (table cell)
// -------------------------------------------------

function UtilizationBar({
  pct,
  status,
  animate,
}: {
  pct: number
  status: ExchangeStatus
  animate: boolean
}) {
  const color =
    status === "over"
      ? "var(--color-danger-600)"
      : pct >= 95
        ? "var(--color-danger-600)"
        : pct >= 80
          ? "var(--color-warn-600)"
          : status === "under"
            ? "var(--color-warn-600)"
            : "var(--color-success-600)"
  return (
    <div className="w-[120px]">
      <div className="text-[11px] font-semibold text-ink-900 tabular-nums mb-1">
        {pct.toFixed(1)}%
      </div>
      <div className="h-1.5 rounded-full bg-surface-sunken overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{
            width: animate ? `${Math.min(100, pct)}%` : "0%",
            background: color,
          }}
        />
      </div>
    </div>
  )
}

// -------------------------------------------------
// Multi-select combobox (lightweight)
// -------------------------------------------------

function MultiSelect({
  label,
  options,
  selected,
  onChange,
  searchable = true,
}: {
  label: string
  options: string[]
  selected: string[]
  onChange: (next: string[]) => void
  searchable?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const filtered = options.filter((o) =>
    query.trim().length === 0 ? true : o.toLowerCase().includes(query.toLowerCase()),
  )
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md border border-line bg-surface text-[11.5px] text-ink-700 hover:border-line-strong hover:bg-surface-sunken transition-colors"
      >
        <span className="text-ink-400">{label}</span>
        <span className="font-medium text-ink-900">
          {selected.length === 0 ? "All" : `${selected.length} selected`}
        </span>
        <ChevronDown className="w-3 h-3 text-ink-300" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-9 z-40 w-[240px] bg-surface border border-line rounded-md shadow-[0_8px_24px_rgba(15,23,42,0.12)] py-1">
            {searchable && (
              <div className="px-2 pt-1 pb-2">
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={`Search ${label.toLowerCase()}…`}
                  className="w-full h-7 px-2 text-[11.5px] bg-surface-sunken border border-line rounded outline-none focus:border-brand-500 placeholder:text-ink-400"
                />
              </div>
            )}
            <div className="max-h-[220px] overflow-y-auto">
              {filtered.length === 0 ? (
                <div className="px-3 py-2 text-[11.5px] text-ink-400">No matches</div>
              ) : (
                filtered.map((o) => {
                  const checked = selected.includes(o)
                  return (
                    <button
                      key={o}
                      onClick={() =>
                        onChange(checked ? selected.filter((s) => s !== o) : [...selected, o])
                      }
                      className="w-full text-left px-2.5 py-1.5 flex items-center gap-2 hover:bg-surface-sunken text-[12px] text-ink-700"
                    >
                      <span
                        className={`w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 ${
                          checked
                            ? "bg-brand-600 border-brand-600 text-white"
                            : "border-line"
                        }`}
                      >
                        {checked && <Check className="w-2.5 h-2.5" />}
                      </span>
                      <span className="truncate">{o}</span>
                    </button>
                  )
                })
              )}
            </div>
            {selected.length > 0 && (
              <div className="border-t border-line px-2 py-1.5">
                <button
                  onClick={() => onChange([])}
                  className="text-[11px] text-ink-500 hover:text-ink-900"
                >
                  Clear selection
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}

// -------------------------------------------------
// Sortable header
// -------------------------------------------------

function SortHeader({
  label,
  k,
  currentKey,
  currentDir,
  onSort,
  align = "left",
}: {
  label: string
  k: SortKey
  currentKey: SortKey
  currentDir: SortDir
  onSort: (k: SortKey) => void
  align?: "left" | "right"
}) {
  const active = currentKey === k
  return (
    <th
      className={`px-3 py-2 bg-surface-sunken text-ink-500 uppercase text-[10px] tracking-wider font-semibold border-b border-line select-none ${
        align === "right" ? "text-right" : "text-left"
      }`}
    >
      <button
        onClick={() => onSort(k)}
        className={`inline-flex items-center gap-1 hover:text-ink-900 transition-colors ${
          active ? "text-ink-900" : ""
        }`}
      >
        {label}
        {active ? (
          currentDir === "asc" ? (
            <ArrowUp className="w-2.5 h-2.5" />
          ) : (
            <ArrowDown className="w-2.5 h-2.5" />
          )
        ) : (
          <ArrowUpDown className="w-2.5 h-2.5 opacity-30" />
        )}
      </button>
    </th>
  )
}

// -------------------------------------------------
// Right rail callout card
// -------------------------------------------------

function CalloutCard({
  allocation,
  onSend,
  onClick,
}: {
  allocation: ExchangeAllocation
  onSend: () => void
  onClick: () => void
}) {
  const isOver = allocation.status === "over"
  const overBy = allocation.drawnBbl - allocation.monthlyAllotmentBbl
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      className="bg-surface border border-line rounded-lg p-3 hover:border-line-strong hover:shadow-[0_2px_8px_rgba(15,23,42,0.06)] transition-all cursor-pointer"
    >
      <div className="flex items-start justify-between gap-2 mb-1.5">
        <div className="text-[12.5px] font-semibold text-ink-900 truncate">
          {allocation.partner}
        </div>
        <StatusChip status={allocation.status} />
      </div>
      <div className="text-[10.5px] text-ink-500 mb-2 truncate flex items-center gap-1.5">
        <ProductChip product={allocation.product} />
        <span>·</span>
        <span>{allocation.terminal}</span>
      </div>
      <div
        className={`text-[12.5px] font-semibold tabular-nums leading-tight mb-2.5 ${
          isOver ? "text-danger-700" : "text-ink-900"
        }`}
      >
        {isOver ? (
          <>
            {allocation.utilizationPct.toFixed(0)}% — over by {fmt(overBy)} bbl
          </>
        ) : (
          <>
            {allocation.utilizationPct.toFixed(1)}% utilization
            <span className="text-ink-500 font-normal"> · {allocation.ruleHorizonDays} days remaining</span>
          </>
        )}
      </div>
      <button
        onClick={(e) => {
          e.stopPropagation()
          onSend()
        }}
        className="text-[11px] text-brand-600 hover:text-brand-700 font-medium inline-flex items-center gap-1"
      >
        <Mail className="w-3 h-3" />
        Send notification
      </button>
    </div>
  )
}

// -------------------------------------------------
// Main dashboard
// -------------------------------------------------

export function ExchangeDashboard({
  initialOpenAllocationId,
}: {
  initialOpenAllocationId?: string
}) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const demoMode = searchParams.get("demo") === "1"

  const allocations = useAllocations()
  const sessionNotificationsCount = useSessionNotifications()

  // Filters
  const [partners, setPartners] = useState<string[]>([])
  const [terminals, setTerminals] = useState<string[]>([])
  const [products, setProducts] = useState<ExchangeProduct[]>([])
  const [statusFilter, setStatusFilter] = useState<
    "All" | "At Risk" | "Over" | "Under" | "On Track" | "Stockholder" | "Consignee"
  >("All")

  // Sort
  const [sortKey, setSortKey] = useState<SortKey>("default")
  const [sortDir, setSortDir] = useState<SortDir>("desc")

  // Sheet + dialog
  const [openAllocationId, setOpenAllocationId] = useState<string | null>(
    initialOpenAllocationId ?? null,
  )
  const [dialogMode, setDialogMode] = useState<"closed" | "bulk" | "single">("closed")
  const [singleRecipient, setSingleRecipient] = useState<ExchangeAllocation | null>(null)
  const [kpiPulse, setKpiPulse] = useState(false)
  const [animateBars, setAnimateBars] = useState(false)

  // Page
  const [page, setPage] = useState(1)
  const PAGE_SIZE = 25

  // Animate progress bars on first render
  useEffect(() => {
    const t = setTimeout(() => setAnimateBars(true), 80)
    return () => clearTimeout(t)
  }, [])

  // Demo mode auto-pulse + auto-open
  const [demoPulse, setDemoPulse] = useState(false)
  useEffect(() => {
    if (!demoMode) return
    const t1 = setTimeout(() => setDemoPulse(true), 1200)
    const t2 = setTimeout(() => {
      const magellan = allocations.find((a) => a.partner === "Magellan" && a.status === "at-risk")
      if (magellan) setOpenAllocationId(magellan.id)
    }, 2000)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demoMode])

  // Filter options
  const partnerOptions = useMemo(
    () => Array.from(new Set(allocations.map((a) => a.partner))).sort(),
    [allocations],
  )
  const terminalOptions = useMemo(
    () =>
      Array.from(new Set(allocations.map((a) => `${a.terminal} ${a.terminalId}`))).sort(),
    [allocations],
  )

  // Apply filters
  const filtered = useMemo(() => {
    return allocations.filter((a) => {
      if (partners.length && !partners.includes(a.partner)) return false
      if (terminals.length && !terminals.includes(`${a.terminal} ${a.terminalId}`)) return false
      if (products.length && !products.includes(a.product)) return false
      if (statusFilter === "All") return true
      if (statusFilter === "At Risk") return a.status === "at-risk"
      if (statusFilter === "Over") return a.status === "over"
      if (statusFilter === "Under") return a.status === "under"
      if (statusFilter === "On Track") return a.status === "on-track"
      if (statusFilter === "Stockholder") return a.partnerType === "stockholder"
      if (statusFilter === "Consignee") return a.partnerType === "consignee"
      return true
    })
  }, [allocations, partners, terminals, products, statusFilter])

  const sorted = useMemo(
    () => sortAllocations(filtered, sortKey, sortDir),
    [filtered, sortKey, sortDir],
  )

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE))
  const pageRows = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  // KPIs based on full unfiltered list (cycle-wide)
  const atRiskList = useMemo(
    () => allocations.filter((a) => a.status === "at-risk" && !a.knownIssue),
    [allocations],
  )
  const overCount = allocations.filter((a) => a.status === "over").length
  const underCount = allocations.filter((a) => a.status === "under").length
  const allAtRiskNotifiedThisSession = atRiskList.every((a) => {
    const last = a.lastEmailedAt ? new Date(a.lastEmailedAt).getTime() : 0
    return NOW - last < 24 * 60 * 60 * 1000 // within last 24h
  }) && atRiskList.length > 0

  // Sort handler
  const handleSort = useCallback(
    (k: SortKey) => {
      if (sortKey === k) {
        setSortDir((d) => (d === "asc" ? "desc" : "asc"))
      } else {
        setSortKey(k)
        setSortDir(k === "partner" ? "asc" : "desc")
      }
    },
    [sortKey],
  )

  // Reset page when filters change
  useEffect(() => {
    setPage(1)
  }, [partners, terminals, products, statusFilter])

  // Open URL when sheet opens
  useEffect(() => {
    if (openAllocationId && typeof window !== "undefined") {
      const desired = `/exchange-allocations/${encodeURIComponent(openAllocationId)}`
      if (window.location.pathname !== desired) {
        window.history.replaceState(null, "", desired)
      }
    } else if (!openAllocationId && typeof window !== "undefined") {
      if (window.location.pathname !== "/exchange-allocations") {
        window.history.replaceState(null, "", "/exchange-allocations")
      }
    }
  }, [openAllocationId])

  const openAllocation = openAllocationId
    ? allocations.find((a) => a.id === openAllocationId) ?? null
    : null

  // Keyboard: `b` opens bulk dialog; Esc handled by Sheet/Dialog
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t && ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName)) return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === "b" && dialogMode === "closed" && !openAllocationId) {
        setDialogMode("bulk")
      }
    }
    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [dialogMode, openAllocationId])

  const clearFilters = () => {
    setPartners([])
    setTerminals([])
    setProducts([])
    setStatusFilter("All")
  }

  const exportCsv = () => {
    const header = [
      "id",
      "partner",
      "partnerType",
      "terminal",
      "terminalId",
      "product",
      "allotmentBbl",
      "drawnBbl",
      "utilizationPct",
      "rulDays",
      "status",
      "lastEmailedAt",
    ]
    const rows = sorted.map((a) =>
      [
        a.id,
        a.partner,
        a.partnerType,
        a.terminal,
        a.terminalId,
        a.product,
        a.monthlyAllotmentBbl,
        a.drawnBbl,
        a.utilizationPct,
        a.ruleHorizonDays,
        a.status,
        a.lastEmailedAt ?? "",
      ].join(","),
    )
    const blob = new Blob([[header.join(","), ...rows].join("\n")], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `exchange-allocations-${Date.now()}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const openBulkDialog = () => setDialogMode("bulk")
  const openSingleDialog = (a: ExchangeAllocation) => {
    setSingleRecipient(a)
    setDialogMode("single")
  }

  const handleSent = (count: number) => {
    setKpiPulse(true)
    setTimeout(() => setKpiPulse(false), 1500)
  }

  return (
    <AppShell
      crumbs={
        <>
          <Crumb href="/">Operations</Crumb>
          <CrumbSep />
          <Crumb>Exchange</Crumb>
          <CrumbSep />
          <Crumb active>Active Allocations</Crumb>
        </>
      }
    >
      <PageHeader
        title="Exchange Customer Allocations"
        subtitle={
          <span>
            <span className="font-semibold text-ink-700 tabular-nums">{allocations.length}</span>{" "}
            active agreements across{" "}
            <span className="font-semibold text-ink-700 tabular-nums">
              {new Set(allocations.map((a) => a.partner)).size}
            </span>{" "}
            partners · cycle ending May 31, 2026
          </span>
        }
        actions={
          <>
            <Btn variant="secondary" onClick={exportCsv}>
              <Download className="w-3 h-3" />
              Export CSV
            </Btn>
            <button
              onClick={openBulkDialog}
              disabled={atRiskList.length === 0 && !allAtRiskNotifiedThisSession}
              className={`inline-flex items-center gap-1.5 font-medium rounded-md transition-all border px-3 h-8 text-[12.5px] text-white border-transparent shadow-[0_1px_2px_rgba(124,58,237,0.25)] hover:shadow-[0_4px_12px_rgba(124,58,237,0.35)] disabled:opacity-50 disabled:cursor-not-allowed ${
                demoPulse ? "exch-pulse-button" : ""
              }`}
              style={{
                background: "linear-gradient(135deg,#7c3aed 0%,#2563eb 100%)",
              }}
            >
              <Sparkles className="w-3 h-3" />
              {allAtRiskNotifiedThisSession
                ? "All at-risk partners notified"
                : `Email all ${atRiskList.length} at-risk partners`}
            </button>
          </>
        }
      />

      {/* Status bar */}
      <div className="grid grid-cols-5 gap-px bg-[#e3e8ef] border-b border-[#e3e8ef]">
        <Stat k="Active Allocations" v={String(allocations.length)} d="across cycle" />
        <Stat
          k="At Risk"
          v={<span className="text-danger-700">{atRiskList.length}</span>}
          d={<span className="text-danger-600 font-medium">approaching cycle limits</span>}
        />
        <Stat
          k="Over Cycle"
          v={<span className="text-danger-700">{overCount}</span>}
          d={<span className="text-danger-600 font-medium">exceeded contracted draw</span>}
        />
        <Stat
          k="Under Cycle"
          v={<span className="text-warn-700">{underCount}</span>}
          d={<span className="text-warn-700 font-medium">tracking below contract</span>}
        />
        <Stat
          k="Notifications Sent (7d)"
          v={
            <span className={kpiPulse ? "exch-kpi-pulse text-ink-900" : "text-ink-900"}>
              {23 + sessionNotificationsCount}
            </span>
          }
          d="email channel"
        />
      </div>

      <div className="px-6 py-5 space-y-4">
        {/* Filter row */}
        <div className="bg-surface border border-line rounded-lg px-3 py-2.5 flex items-center gap-2 flex-wrap">
          <MultiSelect
            label="Partner"
            options={partnerOptions}
            selected={partners}
            onChange={setPartners}
          />
          <MultiSelect
            label="Terminal"
            options={terminalOptions}
            selected={terminals}
            onChange={setTerminals}
          />
          {/* Product chips */}
          <div className="flex items-center gap-1">
            <span className="text-[11.5px] text-ink-400 mr-1">Product</span>
            {(["Gas", "Premium", "ULSD", "Jet"] as ExchangeProduct[]).map((p) => {
              const on = products.includes(p)
              return (
                <button
                  key={p}
                  onClick={() =>
                    setProducts(on ? products.filter((x) => x !== p) : [...products, p])
                  }
                  className={`h-7 px-2 rounded text-[11px] font-medium ring-1 ring-inset transition-colors ${
                    on
                      ? "bg-ink-900 text-white ring-ink-900"
                      : "bg-surface text-ink-700 ring-line hover:bg-surface-sunken"
                  }`}
                >
                  {p}
                </button>
              )
            })}
          </div>
          <div className="h-5 w-px bg-line mx-1" />
          {/* Status chips */}
          <div className="flex items-center gap-1">
            {(["All", "At Risk", "Over", "Under", "On Track", "Stockholder", "Consignee"] as const).map(
              (s) => {
                const on = statusFilter === s
                return (
                  <button
                    key={s}
                    onClick={() => setStatusFilter(s)}
                    className={`h-7 px-2.5 rounded text-[11px] font-medium ring-1 ring-inset transition-colors ${
                      on
                        ? "bg-brand-600 text-white ring-brand-600"
                        : "bg-surface text-ink-700 ring-line hover:bg-surface-sunken"
                    }`}
                  >
                    {s}
                  </button>
                )
              },
            )}
          </div>
          <div className="flex-1" />
          {(partners.length > 0 ||
            terminals.length > 0 ||
            products.length > 0 ||
            statusFilter !== "All") && (
            <button
              onClick={clearFilters}
              className="text-[11.5px] text-ink-500 hover:text-ink-900 flex items-center gap-1"
            >
              <X className="w-3 h-3" />
              Clear filters
            </button>
          )}
        </div>

        {/* Main two-column area */}
        <div className="grid grid-cols-[1fr_280px] gap-4 items-start">
          {/* Table */}
          <div className="bg-surface border border-line rounded-lg overflow-hidden">
            {sorted.length === 0 ? (
              <div className="py-16 flex flex-col items-center justify-center text-center">
                <div className="text-[13px] font-semibold text-ink-900">No allocations match your filters</div>
                <p className="text-[12px] text-ink-500 mt-1">
                  Try widening the partner, terminal, or status filters.
                </p>
                <button
                  onClick={clearFilters}
                  className="mt-3 inline-flex items-center gap-1.5 font-medium rounded-md transition-colors border px-3 h-8 text-[12.5px] bg-surface text-ink-700 border-line hover:bg-surface-sunken"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-[11.5px]">
                    <thead>
                      <tr>
                        <SortHeader label="Partner" k="partner" currentKey={sortKey} currentDir={sortDir} onSort={handleSort} />
                        <th className="text-left px-3 py-2 bg-surface-sunken text-ink-500 uppercase text-[10px] tracking-wider font-semibold border-b border-line">
                          Terminal
                        </th>
                        <th className="text-left px-3 py-2 bg-surface-sunken text-ink-500 uppercase text-[10px] tracking-wider font-semibold border-b border-line">
                          Product
                        </th>
                        <SortHeader label="Allotment (bbl)" k="allotment" currentKey={sortKey} currentDir={sortDir} onSort={handleSort} align="right" />
                        <SortHeader label="Drawn (bbl)" k="drawn" currentKey={sortKey} currentDir={sortDir} onSort={handleSort} align="right" />
                        <SortHeader label="Utilization" k="utilization" currentKey={sortKey} currentDir={sortDir} onSort={handleSort} />
                        <SortHeader label="Cycle RUL" k="rul" currentKey={sortKey} currentDir={sortDir} onSort={handleSort} />
                        <SortHeader label="Status" k="status" currentKey={sortKey} currentDir={sortDir} onSort={handleSort} />
                        <SortHeader label="Last Emailed" k="lastEmailed" currentKey={sortKey} currentDir={sortDir} onSort={handleSort} />
                        <th className="px-3 py-2 bg-surface-sunken border-b border-line w-[120px]" />
                      </tr>
                    </thead>
                    <tbody>
                      {pageRows.map((a) => {
                        const actionable = a.status === "at-risk" || a.status === "over"
                        return (
                          <tr
                            key={a.id}
                            onClick={() => setOpenAllocationId(a.id)}
                            className="cursor-pointer hover:bg-brand-50/30 transition-colors"
                          >
                            <td className="px-3 py-2.5 border-b border-line align-top">
                              <div className="text-[12.5px] font-semibold text-ink-900">{a.partner}</div>
                              <div className="mt-0.5">
                                <PartnerTypeChip type={a.partnerType} />
                              </div>
                            </td>
                            <td className="px-3 py-2.5 border-b border-line align-top">
                              <div className="text-ink-900">{a.terminal}</div>
                              <div className="text-[10.5px] text-ink-400 font-mono mt-0.5">
                                {a.terminalId}
                              </div>
                            </td>
                            <td className="px-3 py-2.5 border-b border-line align-middle">
                              <ProductChip product={a.product} />
                            </td>
                            <td className="px-3 py-2.5 border-b border-line text-right tabular-nums text-ink-900 align-middle">
                              {fmt(a.monthlyAllotmentBbl)}
                            </td>
                            <td className="px-3 py-2.5 border-b border-line text-right tabular-nums text-ink-900 align-middle">
                              {fmt(a.drawnBbl)}
                            </td>
                            <td className="px-3 py-2.5 border-b border-line align-middle">
                              <UtilizationBar
                                pct={a.utilizationPct}
                                status={a.status}
                                animate={animateBars}
                              />
                            </td>
                            <td className="px-3 py-2.5 border-b border-line align-middle">
                              <div className="text-ink-900 tabular-nums">{a.ruleHorizonDays}</div>
                              <div className="text-[10.5px] text-ink-400">of {CYCLE_DAYS_TOTAL} days</div>
                            </td>
                            <td className="px-3 py-2.5 border-b border-line align-middle">
                              <StatusChip status={a.status} />
                            </td>
                            <td className="px-3 py-2.5 border-b border-line tabular-nums text-ink-500 align-middle">
                              {relTimestamp(a.lastEmailedAt)}
                            </td>
                            <td className="px-3 py-2.5 border-b border-line text-right align-middle">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  if (actionable) openSingleDialog(a)
                                  else setOpenAllocationId(a.id)
                                }}
                                className="text-[11px] text-brand-600 hover:text-brand-700 font-medium"
                              >
                                {actionable ? "Email Partner" : "View detail"}
                              </button>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
                {/* Pagination footer */}
                <div className="px-4 py-2.5 border-t border-line flex items-center justify-between text-[11.5px] text-ink-500">
                  <div>
                    <span className="tabular-nums font-semibold text-ink-700">{sorted.length}</span>{" "}
                    results
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="w-7 h-7 rounded border border-line text-ink-500 hover:bg-surface-sunken disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center"
                      aria-label="Previous page"
                    >
                      ‹
                    </button>
                    <span className="tabular-nums">
                      Page {page} of {totalPages}
                    </span>
                    <button
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                      className="w-7 h-7 rounded border border-line text-ink-500 hover:bg-surface-sunken disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center"
                      aria-label="Next page"
                    >
                      ›
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Right rail */}
          <aside className="sticky top-2 space-y-2.5">
            <div className="bg-surface border border-line rounded-lg p-3">
              <div className="text-[10.5px] uppercase tracking-[0.06em] font-semibold text-ink-400 mb-1">
                At-Risk Callouts
              </div>
              <div className="text-[12px] text-ink-500 mb-2.5 leading-relaxed">
                Partners approaching or past their contracted draw for this cycle.
              </div>
              {allAtRiskNotifiedThisSession ? (
                <div className="bg-success-50 border border-success-100 rounded-md px-3 py-3 text-[11.5px] text-success-700 flex items-center gap-2">
                  <Check className="w-3.5 h-3.5" />
                  All at-risk partners notified this cycle
                </div>
              ) : (
                <button
                  onClick={openBulkDialog}
                  className={`w-full inline-flex items-center justify-center gap-1.5 font-medium rounded-md transition-all border h-8 text-[11.5px] text-white border-transparent shadow-[0_1px_2px_rgba(124,58,237,0.25)] hover:shadow-[0_4px_12px_rgba(124,58,237,0.35)] ${
                    demoPulse ? "exch-pulse-button" : ""
                  }`}
                  style={{
                    background: "linear-gradient(135deg,#7c3aed 0%,#2563eb 100%)",
                  }}
                >
                  <Sparkles className="w-3 h-3" />
                  Email all {atRiskList.length} at-risk
                </button>
              )}
            </div>

            {atRiskList.slice(0, 5).map((a) => (
              <CalloutCard
                key={a.id}
                allocation={a}
                onSend={() => openSingleDialog(a)}
                onClick={() => setOpenAllocationId(a.id)}
              />
            ))}

            {overCount > 0 && (
              <div className="bg-danger-50 border border-danger-100 rounded-lg p-3">
                <div className="text-[10.5px] uppercase tracking-[0.06em] font-semibold text-danger-700 mb-1">
                  Over Cycle
                </div>
                {allocations
                  .filter((a) => a.status === "over")
                  .map((a) => (
                    <div key={a.id} className="text-[11.5px] text-danger-700">
                      <span className="font-semibold">{a.partner}</span> · {a.product} ·{" "}
                      <span className="tabular-nums">
                        {(a.drawnBbl - a.monthlyAllotmentBbl).toLocaleString()} bbl over
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </aside>
        </div>
      </div>

      {/* Sheet */}
      <PartnerSheet
        allocation={openAllocation}
        open={openAllocationId !== null}
        onClose={() => setOpenAllocationId(null)}
        onSendNotification={(a) => {
          openSingleDialog(a)
        }}
        demoMode={demoMode}
      />

      {/* Bulk / single dialog */}
      <BulkEmailDialog
        open={dialogMode !== "closed"}
        onClose={() => {
          setDialogMode("closed")
          setSingleRecipient(null)
        }}
        recipients={
          dialogMode === "bulk"
            ? atRiskList
            : singleRecipient
              ? [singleRecipient]
              : []
        }
        allAllocations={allocations}
        mode={dialogMode === "single" ? "single" : "bulk"}
        onSent={handleSent}
      />
    </AppShell>
  )
}
