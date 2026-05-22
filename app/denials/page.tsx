"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useMemo, useState } from "react"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"
import { MoreVertical } from "lucide-react"
import { AppShell, Crumb, CrumbSep } from "@/components/shell/app-shell"
import { Badge, Btn, DataCard, Dot, PageHeader, SectionH, Stat } from "@/components/outage/atoms"
import {
  PRIORITY_CUSTOMERS,
  TREND_DAILY,
  REASON_COMPARISON,
  MAR_APR_TOTALS,
} from "@/lib/mock-data/denials-analytics"
import { useDenials } from "@/lib/stores/denials-store"

function KpiCell({
  label,
  value,
  delta,
  tone,
}: {
  label: string
  value: string
  delta?: string
  tone?: "danger" | "neutral"
}) {
  return (
    <Stat
      k={label}
      v={value}
      d={
        delta ? (
          <span className={tone === "danger" ? "text-danger-600 font-medium" : "text-ink-400"}>{delta}</span>
        ) : undefined
      }
    />
  )
}

function PriorityCard({
  customer,
  unresolvedCount,
}: {
  customer: (typeof PRIORITY_CUSTOMERS)[number]
  unresolvedCount: number
}) {
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)
  return (
    <div
      className="bg-surface border border-line rounded-lg p-3.5 hover:border-line-strong hover:shadow-[0_2px_8px_rgba(15,23,42,0.04)] transition-all cursor-pointer relative"
      onClick={() => router.push(`/denials/customers/${customer.customerId}`)}
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="text-[13px] font-semibold text-ink-900 truncate">{customer.name}</div>
        <button
          aria-label="Open menu"
          onClick={(e) => {
            e.stopPropagation()
            setMenuOpen((v) => !v)
          }}
          className="w-6 h-6 -m-1 rounded hover:bg-surface-sunken text-ink-400 hover:text-ink-900 flex items-center justify-center"
        >
          <MoreVertical className="w-3.5 h-3.5" />
        </button>
        {menuOpen && (
          <>
            <div className="fixed inset-0 z-10" onClick={(e) => { e.stopPropagation(); setMenuOpen(false) }} />
            <div
              className="absolute right-2 top-8 z-20 w-[200px] bg-surface border border-line rounded-md shadow-[0_4px_16px_rgba(15,23,42,0.1)] py-1"
              onClick={(e) => e.stopPropagation()}
            >
              {[
                { label: "View customer denials", href: `/denials/customers/${customer.customerId}` },
                { label: "Bulk Diagnose", href: `/denials/customers/${customer.customerId}/bulk` },
                { label: "Email customer", href: `/denials/customers/${customer.customerId}` },
              ].map((it) => (
                <button
                  key={it.label}
                  onClick={() => router.push(it.href)}
                  className="w-full text-left px-3 py-1.5 text-[12px] text-ink-700 hover:bg-surface-sunken"
                >
                  {it.label}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
      <div className="text-[28px] font-bold text-ink-900 tabular-nums leading-none tracking-tight">
        {customer.denialRatePct.toFixed(2)}
        <span className="text-[16px] font-semibold text-ink-500">%</span>
      </div>
      <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-line">
        <div>
          <div className="text-[10.5px] text-ink-400 uppercase font-semibold tracking-[0.06em]">Alloc Exh.</div>
          <div className="text-[13px] font-semibold text-ink-900 tabular-nums">{customer.allocationExhausted}</div>
        </div>
        <div>
          <div className="text-[10.5px] text-ink-400 uppercase font-semibold tracking-[0.06em]">Credit Exh.</div>
          <div className="text-[13px] font-semibold text-ink-900 tabular-nums">{customer.creditExhausted}</div>
        </div>
      </div>
      {unresolvedCount > 0 && customer.customerId === "fedex" && (
        <div className="mt-2 text-[10.5px] text-violet-600 font-medium">
          Bulk Diagnose: pattern detected →
        </div>
      )}
    </div>
  )
}

function TrendTooltip({ active, payload, label }: any) {
  if (!active || !payload || !payload.length) return null
  const d = payload[0].payload as (typeof TREND_DAILY)[number]
  return (
    <div className="bg-surface border border-line rounded-md shadow-[0_4px_16px_rgba(15,23,42,0.1)] px-3 py-2 text-[11.5px]">
      <div className="font-semibold text-ink-900 mb-1.5">{label}</div>
      <div className="text-ink-500 mb-1">
        Total denials: <span className="text-ink-900 font-semibold tabular-nums">{d.total}</span>
      </div>
      <div className="text-[10.5px] text-ink-400 uppercase font-semibold tracking-wider mt-1.5 mb-1">Top codes</div>
      {d.topCodes.map((c) => (
        <div key={c.code} className="flex justify-between gap-3 text-ink-700">
          <span className="font-mono">{c.code}</span>
          <span className="tabular-nums">{c.count}</span>
        </div>
      ))}
    </div>
  )
}

export default function DenialsDashboard() {
  const router = useRouter()
  const [trendMode, setTrendMode] = useState<"daily" | "weekly" | "monthly">("daily")
  const denials = useDenials()
  const unresolvedByCustomer = useMemo(() => {
    const map = new Map<string, number>()
    denials.forEach((e) => {
      if (!e.resolved) map.set(e.customerId, (map.get(e.customerId) ?? 0) + 1)
    })
    return map
  }, [denials])

  return (
    <AppShell
      crumbs={
        <>
          <Crumb href="/">Fuel Ops Hub</Crumb>
          <CrumbSep />
          <Crumb active>Denied Authorizations Dashboard</Crumb>
        </>
      }
    >
      <PageHeader
        title={
          <span className="flex items-center gap-2">
            Denied Authorizations Dashboard
            <span className="w-1.5 h-1.5 rounded-full bg-success-600" />
          </span>
        }
        actions={
          <>
            <Btn variant="secondary" onClick={() => router.push("/denials/customers")}>
              View All Auths
            </Btn>
            <Btn variant="ai" onClick={() => router.push("/denials/DEN-2026-05-22-014")}>
              Diagnose Recent Denials
            </Btn>
          </>
        }
      />

      {/* Section 1 — KPI strip */}
      <div className="grid grid-cols-5 gap-px bg-[#e3e8ef] border-b border-[#e3e8ef]">
        <KpiCell label="Total Authorizations" value="3,187" delta="last 30 days" />
        <KpiCell label="Denied Authorizations" value="376" delta="last 30 days" />
        <Stat k="Denial Rate" v={<>11.8%</>} d={<span className="text-danger-600 font-medium">↑ 9% YoY</span>} />
        <KpiCell label="Credit Limit Exceeded" value="53" delta="DENY 09" />
        <KpiCell label="Product Allocation Exhausted" value="47" delta="DENY 12" />
      </div>

      <div className="px-6 py-5 space-y-5">
        {/* Section 2 — Priority cards */}
        <div>
          <SectionH>Priority Customer Denial Rates</SectionH>
          <div className="grid grid-cols-5 gap-3">
            {PRIORITY_CUSTOMERS.map((c) => (
              <PriorityCard
                key={c.customerId}
                customer={c}
                unresolvedCount={unresolvedByCustomer.get(c.customerId) ?? 0}
              />
            ))}
          </div>
        </div>

        {/* Section 3 — two-column body */}
        <div className="grid grid-cols-5 gap-4">
          <DataCard
            className="col-span-3"
            title="Denial Count Over Time (Daily)"
            meta="Hover over any data point to show top denial codes for that time period."
            right={
              <div className="flex bg-surface-sunken border border-line rounded-md p-0.5 text-[11.5px]">
                {(["daily", "weekly", "monthly"] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setTrendMode(m)}
                    className={`px-2.5 h-6 rounded transition-colors capitalize ${
                      trendMode === m ? "bg-surface text-ink-900 font-medium shadow-sm" : "text-ink-500 hover:text-ink-900"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            }
          >
            <div className="p-[18px] h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={TREND_DAILY} margin={{ top: 8, right: 12, bottom: 8, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e9ef" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 10, fill: "#64748b" }}
                    tickFormatter={(d) => d.slice(5)}
                    interval={4}
                  />
                  <YAxis tick={{ fontSize: 10, fill: "#64748b" }} label={{ value: "Code Count", angle: -90, position: "insideLeft", style: { fontSize: 10, fill: "#64748b" } }} />
                  <Tooltip content={<TrendTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="total"
                    stroke="#16a34a"
                    strokeWidth={2}
                    dot={{ r: 2.5, fill: "#16a34a" }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </DataCard>

          <div className="col-span-2 space-y-4">
            <div className="bg-surface border border-line rounded-lg p-4">
              <SectionH>Mar vs Apr Denied Auths Comparison</SectionH>
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 mt-1">
                <div>
                  <div className="text-[10.5px] text-ink-400 uppercase font-semibold tracking-[0.06em]">Mar</div>
                  <div className="text-[24px] font-bold text-ink-900 tabular-nums leading-none mt-0.5">
                    {MAR_APR_TOTALS.marRatePct.toFixed(1)}%
                  </div>
                  <div className="text-[11px] text-ink-500 mt-1 tabular-nums">
                    {MAR_APR_TOTALS.marDenied} / {MAR_APR_TOTALS.marTotal}
                  </div>
                </div>
                <Badge tone="red">↑ {MAR_APR_TOTALS.changePct.toFixed(1)}%</Badge>
                <div className="text-right">
                  <div className="text-[10.5px] text-ink-400 uppercase font-semibold tracking-[0.06em]">Apr</div>
                  <div className="text-[24px] font-bold text-ink-900 tabular-nums leading-none mt-0.5">
                    {MAR_APR_TOTALS.aprRatePct.toFixed(1)}%
                  </div>
                  <div className="text-[11px] text-ink-500 mt-1 tabular-nums">
                    {MAR_APR_TOTALS.aprDenied} / {MAR_APR_TOTALS.aprTotal}
                  </div>
                </div>
              </div>
            </div>

            <DataCard>
              <table className="w-full text-[11.5px]">
                <thead>
                  <tr>
                    {["Denial Reason", "Mar", "Apr", "% Change"].map((h) => (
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
                  {REASON_COMPARISON.map((r) => (
                    <tr key={r.code} className="hover:bg-surface-sunken/40">
                      <td className="px-3 py-2 border-b border-line">
                        <div className="font-mono text-[10.5px] text-ink-500">{r.code}</div>
                        <div className="text-ink-900">{r.label}</div>
                      </td>
                      <td className="px-3 py-2 border-b border-line tabular-nums">{r.mar}</td>
                      <td className="px-3 py-2 border-b border-line tabular-nums">{r.apr}</td>
                      <td className="px-3 py-2 border-b border-line tabular-nums font-medium">
                        <span className={r.pctChange >= 0 ? "text-danger-600" : "text-success-600"}>
                          {r.pctChange >= 0 ? "+" : ""}
                          {r.pctChange.toFixed(1)}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </DataCard>
          </div>
        </div>
      </div>
    </AppShell>
  )
}
