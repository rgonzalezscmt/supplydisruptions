"use client"

import { Suspense, useMemo, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { ArrowLeft, ChevronDown, Search } from "lucide-react"
import { AppShell, Crumb, CrumbSep } from "@/components/shell/app-shell"
import { Badge, Btn, DataCard, PageHeader, SectionH } from "@/components/outage/atoms"
import { BY_CUSTOMER_ROWS } from "@/lib/mock-data/denials-analytics"
import { useDenials } from "@/lib/stores/denials-store"

function OverviewCard({ label, value, sub }: { label: string; value: string; sub?: React.ReactNode }) {
  return (
    <div className="border border-line bg-surface rounded-md px-3 py-2.5">
      <div className="text-[10.5px] text-ink-400 uppercase font-semibold tracking-[0.06em]">{label}</div>
      <div className="text-[18px] font-semibold text-ink-900 mt-0.5 tabular-nums leading-none">{value}</div>
      {sub && <div className="text-[11px] text-ink-500 mt-1">{sub}</div>}
    </div>
  )
}

function CustomersInner() {
  const router = useRouter()
  const params = useSearchParams()
  const outageRun = params.get("outageRun")
  const unresolvedOnly = params.get("unresolved") === "true"

  const denials = useDenials()
  const [search, setSearch] = useState("")
  const [minDenied, setMinDenied] = useState(0)
  const [sort, setSort] = useState<"rate" | "denied">("rate")

  const rows = useMemo(() => {
    let r = BY_CUSTOMER_ROWS.map((row) => {
      const unresolved = denials.filter((e) => e.customerId === row.customerId && !e.resolved).length
      const adjustedDenied = unresolvedOnly ? unresolved : row.denied
      return { ...row, unresolved, displayDenied: adjustedDenied }
    })
    if (search) r = r.filter((x) => x.name.toLowerCase().includes(search.toLowerCase()))
    r = r.filter((x) => x.displayDenied >= minDenied)
    r.sort((a, b) => (sort === "rate" ? b.ratePct - a.ratePct : b.displayDenied - a.displayDenied))
    return r
  }, [denials, search, minDenied, sort, unresolvedOnly])

  return (
    <AppShell
      crumbs={
        <>
          <Crumb href="/">Fuel Ops Hub</Crumb>
          <CrumbSep />
          <Crumb href="/denials">Denied Authorizations Dashboard</Crumb>
          <CrumbSep />
          <Crumb active>Denied Authorizations Customer</Crumb>
        </>
      }
    >
      <PageHeader
        title={
          <button
            onClick={() => router.push("/denials")}
            className="flex items-center gap-2 hover:opacity-80"
          >
            <ArrowLeft className="w-4 h-4 text-ink-400" /> Denied Authorizations by Customer
          </button>
        }
        actions={
          outageRun ? (
            <Badge tone="purple">
              Filter: outageRun = {outageRun}
              {unresolvedOnly ? " · unresolved" : ""}
            </Badge>
          ) : null
        }
      />

      <div className="px-6 py-5 grid grid-cols-[280px_1fr_280px] gap-4">
        {/* Filter pane */}
        <aside className="space-y-4">
          <DataCard title="Filters">
            <div className="p-4 space-y-4">
              <div>
                <label className="text-[11px] text-ink-500 font-medium">Customer</label>
                <div className="mt-1.5 flex items-center gap-2 h-8 px-2.5 rounded-md border border-line bg-surface">
                  <Search className="w-3.5 h-3.5 text-ink-400" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search customers…"
                    className="flex-1 text-[12px] text-ink-900 placeholder:text-ink-400 outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="text-[11px] text-ink-500 font-medium">Minimum Denied Authorizations</label>
                <input
                  type="number"
                  value={minDenied}
                  min={0}
                  onChange={(e) => setMinDenied(Number(e.target.value) || 0)}
                  className="mt-1.5 w-full h-8 px-2.5 rounded-md border border-line bg-surface text-[12px] outline-none focus:border-line-strong"
                />
              </div>
              <div>
                <label className="text-[11px] text-ink-500 font-medium">Date Range</label>
                <div className="mt-1.5 flex items-center gap-2 h-8 px-2.5 rounded-md border border-line bg-surface text-[12px] text-ink-900">
                  04/21/2026 – 05/21/2026
                  <ChevronDown className="w-3 h-3 text-ink-400 ml-auto" />
                </div>
              </div>
              <Btn
                variant="ghost"
                onClick={() => {
                  setSearch("")
                  setMinDenied(0)
                }}
              >
                Clear filters
              </Btn>
            </div>
          </DataCard>
        </aside>

        {/* Table */}
        <DataCard
          title={`${rows.length} total results`}
          right={
            <div className="flex items-center gap-2 text-[11.5px] text-ink-500">
              Sort:
              <button
                onClick={() => setSort("rate")}
                className={`px-2 h-6 rounded ${sort === "rate" ? "bg-surface-sunken text-ink-900 font-medium" : "hover:text-ink-900"}`}
              >
                Rate
              </button>
              <button
                onClick={() => setSort("denied")}
                className={`px-2 h-6 rounded ${sort === "denied" ? "bg-surface-sunken text-ink-900 font-medium" : "hover:text-ink-900"}`}
              >
                Denied
              </button>
            </div>
          }
        >
          <table className="w-full text-[12.5px]">
            <thead>
              <tr>
                {["Customer", "Total Auths", "Denied Auths", "Denial Rate"].map((h) => (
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
              {rows.map((r) => (
                <tr
                  key={r.customerId}
                  className="hover:bg-[#e6f0ff] cursor-pointer transition-colors"
                  onClick={() => router.push(`/denials/customers/${r.customerId}`)}
                >
                  <td className="px-3.5 py-3 border-b border-line text-ink-900">{r.name}</td>
                  <td className="px-3.5 py-3 border-b border-line tabular-nums">{r.total}</td>
                  <td className="px-3.5 py-3 border-b border-line tabular-nums">
                    {unresolvedOnly ? r.unresolved : r.denied}
                    {unresolvedOnly && r.unresolved < r.denied && (
                      <span className="text-ink-400 text-[11px]"> /{r.denied}</span>
                    )}
                  </td>
                  <td className="px-3.5 py-3 border-b border-line">
                    <Badge tone={r.ratePct >= 15 ? "red" : r.ratePct >= 12 ? "orange" : "yellow"}>
                      {r.ratePct.toFixed(2)}%
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="px-3.5 py-2.5 text-[11.5px] text-ink-400 border-t border-line flex items-center justify-between">
            <span>
              {rows.length} total results · Page 1 of 1
            </span>
            <div className="flex gap-1">
              <button className="px-2 h-6 rounded hover:bg-surface-sunken" disabled>
                ‹
              </button>
              <button className="px-2 h-6 rounded hover:bg-surface-sunken" disabled>
                ›
              </button>
            </div>
          </div>
        </DataCard>

        {/* Overview pane */}
        <aside className="space-y-3">
          <SectionH>Overview</SectionH>
          <OverviewCard label="Total Auths" value="3,187" />
          <OverviewCard label="Denied" value="376" />
          <OverviewCard
            label="Denial Rate"
            value="11.8%"
            sub={<span className="text-danger-600 font-medium">↑ 9% YoY</span>}
          />
          <OverviewCard label="Credit Limit Exceeded" value="53" />
          <OverviewCard label="Product Allocation Exhausted" value="47" />
        </aside>
      </div>
    </AppShell>
  )
}

export default function CustomersPage() {
  return (
    <Suspense fallback={null}>
      <CustomersInner />
    </Suspense>
  )
}
