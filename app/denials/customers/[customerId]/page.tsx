"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { use, useEffect, useMemo, useState } from "react"
import { ArrowLeft, ChevronDown, Sparkles } from "lucide-react"
import { AppShell, Crumb, CrumbSep } from "@/components/shell/app-shell"
import { Badge, Btn, DataCard, PageHeader, SectionH } from "@/components/outage/atoms"
import { useDenials } from "@/lib/stores/denials-store"
import { BY_CUSTOMER_ROWS } from "@/lib/mock-data/denials-analytics"
import { MOCK_DENIAL } from "@/lib/mock-data/denial-check"
import type { Responsibility } from "@/lib/types"

function respTone(r: Responsibility): "blue" | "purple" | "orange" | "gray" {
  switch (r) {
    case "Customer Deny":
      return "blue"
    case "Allocation Setup":
      return "purple"
    case "Terminal Transmission":
      return "orange"
    default:
      return "gray"
  }
}

function OverviewCard({ label, value, sub }: { label: string; value: string; sub?: React.ReactNode }) {
  return (
    <div className="border border-line bg-surface rounded-md px-3 py-2.5">
      <div className="text-[10.5px] text-ink-400 uppercase font-semibold tracking-[0.06em]">{label}</div>
      <div className="text-[18px] font-semibold text-ink-900 mt-0.5 tabular-nums leading-none">{value}</div>
      {sub && <div className="text-[11px] text-ink-500 mt-1">{sub}</div>}
    </div>
  )
}

const fmtDate = (iso: string) => {
  const d = new Date(iso)
  return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()} ${d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })}`
}

export default function CustomerDetailPage({ params }: { params: Promise<{ customerId: string }> }) {
  const { customerId } = use(params)
  const router = useRouter()
  const allDenials = useDenials()

  const summary = BY_CUSTOMER_ROWS.find((c) => c.customerId === customerId)
  const customerName = summary?.name ?? customerId

  const events = useMemo(
    () => allDenials.filter((e) => e.customerId === customerId).sort((a, b) => a.timestamp.localeCompare(b.timestamp)),
    [allDenials, customerId],
  )
  const unresolved = events.filter((e) => !e.resolved).length
  const [demoOpen, setDemoOpen] = useState(false)

  return (
    <AppShell
      crumbs={
        <>
          <Crumb href="/">Fuel Ops Hub</Crumb>
          <CrumbSep />
          <Crumb href="/denials">Denied Authorizations Dashboard</Crumb>
          <CrumbSep />
          <Crumb href="/denials/customers">Denied Authorizations Customer</Crumb>
          <CrumbSep />
          <Crumb active>{customerName}</Crumb>
        </>
      }
    >
      <PageHeader
        title={
          <button
            onClick={() => router.push("/denials/customers")}
            className="flex items-center gap-2 hover:opacity-80 text-left"
          >
            <ArrowLeft className="w-4 h-4 text-ink-400" /> {customerName} Denied Loads
          </button>
        }
        actions={
          <>
            <Btn variant="secondary">Export</Btn>
            <Btn
              variant="ai"
              onClick={() => router.push(`/denials/customers/${customerId}/bulk`)}
            >
              <Sparkles className="w-3 h-3" />
              Bulk Diagnose {unresolved} denials
            </Btn>
          </>
        }
      />

      <div className="px-6 py-5 grid grid-cols-[280px_1fr_280px] gap-4">
        {/* Filter pane */}
        <aside className="space-y-4">
          <DataCard title="Filters">
            <div className="p-4 space-y-3 text-[12px]">
              {[
                { label: "Terminal", value: "All terminals" },
                { label: "Denial Code", value: "All codes" },
                { label: "Responsibility", value: "All" },
                { label: "Date Range", value: "04/22 – 05/22/2026" },
              ].map((f) => (
                <div key={f.label}>
                  <div className="text-[11px] text-ink-500 font-medium">{f.label}</div>
                  <div className="mt-1.5 flex items-center justify-between h-8 px-2.5 rounded-md border border-line bg-surface text-ink-900">
                    {f.value}
                    <ChevronDown className="w-3 h-3 text-ink-400" />
                  </div>
                </div>
              ))}
              <Btn variant="ghost">Clear filters</Btn>
            </div>
          </DataCard>
        </aside>

        {/* Events table */}
        <DataCard
          title="Denied loads"
          meta={`${events.length} events · ${unresolved} unresolved`}
        >
          <table className="w-full text-[12.5px]">
            <thead>
              <tr>
                {["Terminal", "Date & Time", "Deny Code", "Responsibility", "Action"].map((h) => (
                  <th
                    key={h}
                    className="text-left px-3.5 py-2.5 bg-surface-sunken text-ink-500 uppercase text-[10px] tracking-wider font-semibold border-b border-line"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {events.map((e) => {
                const resolved = !!e.resolved
                return (
                  <tr key={e.id} className={`hover:bg-[#e6f0ff] transition-colors ${resolved ? "opacity-60" : ""}`}>
                    <td className="px-3.5 py-3 border-b border-line">
                      <div className={`text-ink-900 ${resolved ? "line-through" : ""}`}>{e.terminal}</div>
                      <div className="text-[11px] text-ink-400">{e.terminalGroup}</div>
                    </td>
                    <td className="px-3.5 py-3 border-b border-line text-ink-700 tabular-nums">{fmtDate(e.timestamp)}</td>
                    <td className="px-3.5 py-3 border-b border-line">
                      <div className="font-mono text-[11px] text-ink-500">{e.denyCode}</div>
                      <div className="text-ink-900 text-[12px]">{e.denyLabel.replace(/^DENY \d+\s*-\s*/, "")}</div>
                    </td>
                    <td className="px-3.5 py-3 border-b border-line">
                      <Badge tone={respTone(e.responsibility)}>{e.responsibility}</Badge>
                    </td>
                    <td className="px-3.5 py-3 border-b border-line">
                      {resolved ? (
                        <Badge tone="green">✓ Resolved</Badge>
                      ) : (
                        <Link
                          href={`/denials/${e.id === MOCK_DENIAL.sourceEventId ? MOCK_DENIAL.id : e.id}`}
                          className="text-brand-600 hover:underline text-[12px] font-medium"
                        >
                          Diagnose →
                        </Link>
                      )}
                    </td>
                  </tr>
                )
              })}
              {events.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-3.5 py-6 text-center text-ink-500 text-[12px]">
                    No denial events for this customer.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </DataCard>

        {/* Overview pane */}
        <aside className="space-y-3">
          <SectionH>Overview · {customerName}</SectionH>
          <OverviewCard label="Total Auths" value={String(summary?.total ?? 157)} />
          <OverviewCard label="Denied" value={String(summary?.denied ?? events.length)} />
          <OverviewCard
            label="Denial Rate"
            value={`${(summary?.ratePct ?? 15.9).toFixed(2)}%`}
            sub={unresolved < events.length ? <span className="text-success-700 font-medium">{events.length - unresolved} resolved this window</span> : undefined}
          />
          <OverviewCard label="Credit Limit Exceeded" value="3" />
          <OverviewCard label="Product Allocation Exhausted" value="3" />
        </aside>
      </div>
    </AppShell>
  )
}
