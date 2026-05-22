"use client"

import { useEffect, useMemo, useState } from "react"
import { X, ExternalLink, FileText, CheckCircle2 } from "lucide-react"
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { Badge, Btn, SectionH } from "@/components/outage/atoms"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import {
  buildDrawTrend,
  CYCLE_DAYS_ELAPSED,
  CYCLE_DAYS_TOTAL,
  CYCLE_EXPECTED_PCT,
  type ExchangeAllocation,
} from "@/lib/mock-data/exchange-allocations"
import { exchangeStore } from "@/lib/stores/exchange-store"
import { toast } from "sonner"
import { ProductChip, PartnerTypeChip, fmt } from "./chips"

function relativeFromIso(iso?: string): string {
  if (!iso) return "Never"
  const now = new Date("2026-05-22T14:30:00Z").getTime()
  const diff = now - new Date(iso).getTime()
  const days = Math.round(diff / 86400000)
  if (days === 0) return "today"
  if (days === 1) return "1d ago"
  return `${days}d ago`
}

function TrendTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  const actual = payload.find((p: any) => p.dataKey === "actual")?.value
  const expected = payload.find((p: any) => p.dataKey === "expected")?.value
  const variance =
    typeof actual === "number" && typeof expected === "number" ? actual - expected : null
  return (
    <div className="bg-surface border border-line rounded-md shadow-[0_4px_16px_rgba(15,23,42,0.1)] px-3 py-2 text-[11.5px] min-w-[160px]">
      <div className="font-semibold text-ink-900 mb-1.5">{label}</div>
      <div className="flex justify-between text-ink-500">
        Cumulative drawn
        <span className="text-ink-900 font-semibold tabular-nums ml-3">
          {typeof actual === "number" ? `${actual.toLocaleString()} bbl` : "—"}
        </span>
      </div>
      <div className="flex justify-between text-ink-500">
        Expected
        <span className="text-ink-900 font-semibold tabular-nums ml-3">
          {expected?.toLocaleString()} bbl
        </span>
      </div>
      {variance !== null && (
        <div className="flex justify-between mt-1 pt-1 border-t border-line">
          <span className="text-ink-500">Variance</span>
          <span
            className={`tabular-nums font-semibold ${variance > 0 ? "text-danger-700" : "text-success-700"}`}
          >
            {variance > 0 ? "+" : ""}
            {variance.toLocaleString()} bbl
          </span>
        </div>
      )}
    </div>
  )
}

export function PartnerSheet({
  allocation,
  open,
  onClose,
  onSendNotification,
  demoMode = false,
}: {
  allocation: ExchangeAllocation | null
  open: boolean
  onClose: () => void
  onSendNotification: (a: ExchangeAllocation) => void
  demoMode?: boolean
}) {
  const trend = useMemo(
    () => (allocation ? buildDrawTrend(allocation) : []),
    [allocation],
  )
  const [animateProgress, setAnimateProgress] = useState(false)
  useEffect(() => {
    if (open && allocation) {
      setAnimateProgress(false)
      const t = setTimeout(() => setAnimateProgress(true), 50)
      return () => clearTimeout(t)
    }
  }, [open, allocation])

  if (!allocation) return null

  const remaining = allocation.monthlyAllotmentBbl - allocation.drawnBbl
  const variancePoints = allocation.utilizationPct - CYCLE_EXPECTED_PCT
  const isOverPacing = variancePoints > 5
  const isUnderPacing = variancePoints < -10

  let summary = ""
  if (isOverPacing) {
    const daysToExceed = Math.max(
      1,
      Math.round((allocation.monthlyAllotmentBbl / (allocation.drawnBbl / CYCLE_DAYS_ELAPSED)) - CYCLE_DAYS_ELAPSED),
    )
    const exceedDay = Math.min(CYCLE_DAYS_TOTAL, CYCLE_DAYS_ELAPSED + daysToExceed)
    summary = `Drawing ${Math.abs(variancePoints).toFixed(1)} percentage points faster than expected. At current rate, contract will be exceeded by May ${exceedDay} — ${CYCLE_DAYS_TOTAL - exceedDay} days before cycle end.`
  } else if (isUnderPacing) {
    summary = `Drawing ${Math.abs(variancePoints).toFixed(1)} percentage points slower than expected. Projected to finish cycle at ${Math.round((allocation.drawnBbl / CYCLE_DAYS_ELAPSED) * CYCLE_DAYS_TOTAL / allocation.monthlyAllotmentBbl * 100)}% utilization — well below contract.`
  } else {
    summary = `Tracking within ${Math.abs(variancePoints).toFixed(1)} percentage points of expected pace. On course for ~${Math.round((allocation.drawnBbl / CYCLE_DAYS_ELAPSED) * CYCLE_DAYS_TOTAL).toLocaleString()} bbl by cycle end.`
  }

  const utilColor =
    allocation.utilizationPct > 100
      ? "var(--color-danger-600)"
      : allocation.utilizationPct >= 95
        ? "var(--color-danger-600)"
        : allocation.utilizationPct >= 80
          ? "var(--color-warn-600)"
          : "var(--color-success-600)"

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent
        side="right"
        className="!w-[720px] !max-w-[720px] sm:!max-w-[720px] p-0 flex flex-col gap-0 bg-canvas"
      >
        {/* Header */}
        <div className="bg-surface border-b border-line px-5 py-4 flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-[18px] font-bold text-ink-900 tracking-tight">
                {allocation.partner}
              </h2>
              <PartnerTypeChip type={allocation.partnerType} />
              {allocation.knownIssue && <Badge tone="gray">Known issue</Badge>}
            </div>
            <div className="text-[12.5px] text-ink-500 mt-1 flex items-center gap-1.5 flex-wrap">
              <span>{allocation.terminal}</span>
              <span className="text-ink-300">·</span>
              <ProductChip product={allocation.product} />
              <span className="text-ink-300">·</span>
              <span className="font-mono text-[11px]">{allocation.terminalId}</span>
              <span className="text-ink-300">·</span>
              <span className="font-mono text-[11px]">{allocation.id}</span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2 shrink-0">
            <button
              aria-label="Close"
              onClick={onClose}
              className="w-7 h-7 rounded-md hover:bg-surface-sunken text-ink-500 hover:text-ink-900 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
            <button
              onClick={() =>
                toast("Coming in Phase 2", { description: "Partner contract viewer" })
              }
              className="text-[11.5px] text-ink-500 hover:text-ink-900 transition-colors flex items-center gap-1"
            >
              <FileText className="w-3 h-3" />
              View partner contract
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {/* Section 1 — Cycle snapshot */}
          <section className="px-5 py-5 bg-surface border-b border-line">
            <SectionH>Cycle Snapshot</SectionH>
            <div className="grid grid-cols-4 gap-px bg-line border border-line rounded-md overflow-hidden mb-4">
              {[
                { k: "Allotment", v: fmt(allocation.monthlyAllotmentBbl), sub: "bbl" },
                { k: "Drawn", v: fmt(allocation.drawnBbl), sub: "bbl" },
                {
                  k: "Remaining",
                  v: fmt(Math.abs(remaining)),
                  sub: remaining < 0 ? "bbl over" : "bbl",
                  tone: remaining < 0 ? "danger" : undefined,
                },
                { k: "RUL Days", v: String(allocation.ruleHorizonDays), sub: `of ${CYCLE_DAYS_TOTAL}` },
              ].map((c) => (
                <div key={c.k} className="bg-surface px-3 py-3">
                  <div className="text-[10.5px] text-ink-400 uppercase tracking-[0.06em] font-semibold">
                    {c.k}
                  </div>
                  <div
                    className="text-[20px] font-bold mt-1 tabular-nums leading-none tracking-tight"
                    style={{ color: c.tone === "danger" ? "var(--color-danger-700)" : "var(--color-ink-900)" }}
                  >
                    {c.v}
                  </div>
                  <div className="text-[10.5px] text-ink-400 mt-1">{c.sub}</div>
                </div>
              ))}
            </div>

            {/* Utilization bar with expected tick */}
            <div className="relative">
              <div className="h-4 rounded-full bg-surface-sunken overflow-hidden relative">
                <div
                  className="h-full rounded-full transition-all duration-700 ease-out"
                  style={{
                    width: animateProgress ? `${Math.min(100, allocation.utilizationPct)}%` : "0%",
                    background: utilColor,
                  }}
                />
                {/* Expected tick */}
                <div
                  className="absolute top-[-3px] bottom-[-3px] w-[2px] bg-ink-700"
                  style={{ left: `calc(${CYCLE_EXPECTED_PCT}% - 1px)` }}
                  aria-hidden
                />
              </div>
              <div className="flex justify-between mt-1.5 text-[10.5px]">
                <span className="font-semibold text-ink-900 tabular-nums">
                  {allocation.utilizationPct.toFixed(1)}% drawn
                </span>
                <span className="text-ink-500">
                  Expected: {CYCLE_EXPECTED_PCT.toFixed(0)}% based on elapsed days
                </span>
              </div>
            </div>

            <p className="text-[12.5px] text-ink-700 leading-relaxed mt-4 pl-3 border-l-2 border-ink-200">
              {summary}
            </p>
          </section>

          {/* Section 2 — Draw trend */}
          <section className="px-5 py-5 border-b border-line">
            <SectionH>Draw Trend — Cumulative bbl this Cycle</SectionH>
            <div className="bg-surface border border-line rounded-lg p-3 h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={trend} margin={{ top: 8, right: 12, bottom: 8, left: 0 }}>
                  <defs>
                    <linearGradient id="varianceGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#dc2626" stopOpacity={0.18} />
                      <stop offset="100%" stopColor="#dc2626" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e9ef" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 10, fill: "#64748b" }}
                    interval={4}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: "#64748b" }}
                    tickFormatter={(v) => `${(v / 1000).toFixed(1)}k`}
                  />
                  <Tooltip content={<TrendTooltip />} />
                  {/* Variance shading: actual minus expected, only when over */}
                  {isOverPacing && (
                    <Area
                      type="monotone"
                      dataKey="actual"
                      stroke="none"
                      fill="url(#varianceGrad)"
                      isAnimationActive={demoMode}
                      animationDuration={1400}
                    />
                  )}
                  <Line
                    type="monotone"
                    dataKey="expected"
                    stroke="#94a3b8"
                    strokeWidth={1.5}
                    strokeDasharray="5 4"
                    dot={false}
                    isAnimationActive={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="actual"
                    stroke="#2563eb"
                    strokeWidth={2.5}
                    dot={{ r: 2.5, fill: "#2563eb" }}
                    activeDot={{ r: 5 }}
                    isAnimationActive={demoMode}
                    animationDuration={1400}
                    connectNulls={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
            <div className="flex items-center gap-4 mt-2 text-[11px] text-ink-500">
              <span className="flex items-center gap-1.5">
                <span className="inline-block w-3 h-0.5 bg-brand-500" /> Actual
              </span>
              <span className="flex items-center gap-1.5">
                <span
                  className="inline-block w-3 h-0.5"
                  style={{ borderTop: "1.5px dashed #94a3b8" }}
                />{" "}
                Expected
              </span>
              {isOverPacing && (
                <span className="flex items-center gap-1.5">
                  <span className="inline-block w-3 h-2 rounded-sm bg-danger-100" />
                  Variance (over)
                </span>
              )}
            </div>
          </section>

          {/* Section 3 — Recent Lifts */}
          <section className="px-5 py-5 border-b border-line">
            <SectionH>Recent Lift Activity</SectionH>
            <div className="bg-surface border border-line rounded-lg overflow-hidden">
              <table className="w-full text-[11.5px]">
                <thead>
                  <tr>
                    {["Date", "BOL #", "Carrier", "Volume (bbl)", "Running Total"].map((h) => (
                      <th
                        key={h}
                        className="text-left px-3 py-2 bg-surface-sunken text-ink-500 uppercase text-[10px] tracking-wider font-semibold border-b border-line"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {allocation.lifts.map((l) => (
                    <tr key={l.bolNumber} className="hover:bg-surface-sunken/40">
                      <td className="px-3 py-2 border-b border-line tabular-nums text-ink-700">
                        {new Date(l.date).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })}
                      </td>
                      <td className="px-3 py-2 border-b border-line font-mono text-[10.5px] text-ink-700">
                        {l.bolNumber}
                      </td>
                      <td className="px-3 py-2 border-b border-line text-ink-700">{l.carrier}</td>
                      <td className="px-3 py-2 border-b border-line tabular-nums text-right">
                        {fmt(l.volumeBbl)}
                      </td>
                      <td className="px-3 py-2 border-b border-line tabular-nums text-right font-medium text-ink-900">
                        {fmt(l.runningTotalBbl)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Section 4 — Notification history */}
          <section className="px-5 py-5">
            <SectionH>Notification History</SectionH>
            {allocation.notifications.length === 0 ? (
              <div className="bg-surface border border-dashed border-line rounded-lg py-6 px-4 text-center">
                <div className="text-[12.5px] text-ink-500">
                  No notifications sent this cycle.
                </div>
              </div>
            ) : (
              <ol className="relative pl-5 space-y-3">
                <div className="absolute left-1.5 top-1 bottom-1 w-px bg-line" />
                {allocation.notifications
                  .slice()
                  .reverse()
                  .map((n, i) => (
                    <li key={i} className="relative">
                      <span className="absolute -left-[15px] top-1.5 w-2 h-2 rounded-full bg-brand-600 ring-2 ring-surface" />
                      <div className="text-[11.5px] text-ink-500">
                        <span className="font-semibold text-ink-900">
                          {new Date(n.sentAt).toLocaleString("en-US", {
                            month: "short",
                            day: "numeric",
                            hour: "numeric",
                            minute: "2-digit",
                          })}
                        </span>
                        <span className="mx-1.5">·</span>
                        {n.sentBy}
                        <span className="mx-1.5">·</span>
                        <span className="capitalize">{n.channel}</span>
                      </div>
                      <div className="text-[12.5px] text-ink-700 mt-0.5">{n.summary}</div>
                    </li>
                  ))}
              </ol>
            )}
          </section>
        </div>

        {/* Sticky bottom action bar */}
        <div className="bg-surface border-t border-line px-5 py-3 flex items-center justify-between gap-3 shrink-0">
          <div className="text-[11px] text-ink-400 tabular-nums">
            Last emailed: {relativeFromIso(allocation.lastEmailedAt)}
          </div>
          <div className="flex items-center gap-2">
            <Btn
              variant="ghost"
              onClick={() =>
                toast("Coming in Phase 2", { description: "TABS deep-link" })
              }
            >
              <ExternalLink className="w-3 h-3" />
              Open in TABS
            </Btn>
            <Btn
              variant="secondary"
              onClick={() => {
                exchangeStore.setKnownIssue(allocation.id, !allocation.knownIssue)
                toast(
                  allocation.knownIssue
                    ? "Removed known issue flag"
                    : "Marked as known issue",
                )
              }}
            >
              {allocation.knownIssue ? (
                <>
                  <CheckCircle2 className="w-3 h-3" />
                  Unmark known issue
                </>
              ) : (
                "Mark as known issue"
              )}
            </Btn>
            <Btn variant="primary" onClick={() => onSendNotification(allocation)}>
              Send notification to partner
            </Btn>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
