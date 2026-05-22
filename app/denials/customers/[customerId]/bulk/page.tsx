"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, use, useEffect, useMemo, useState } from "react"
import { AlertTriangle, Check, CheckCircle2, ChevronDown, Mail, Sparkles, X } from "lucide-react"
import { AppShell, Crumb, CrumbSep } from "@/components/shell/app-shell"
import { Badge, Btn, DataCard, PageHeader, SectionH } from "@/components/outage/atoms"
import { useDenials, denialsStore } from "@/lib/stores/denials-store"
import { getFedExBulkDiagnosis } from "@/lib/mock-data/bulk-diagnose"
import { BY_CUSTOMER_ROWS } from "@/lib/mock-data/denials-analytics"
import type { BulkCluster } from "@/lib/types"

function clusterColor(tone: BulkCluster["tone"]) {
  switch (tone) {
    case "purple":
      return "#7c3aed"
    case "red":
      return "#dc2626"
    case "orange":
      return "#d97706"
    default:
      return "#94a3b8"
  }
}

function ClusterBar({ clusters, total }: { clusters: BulkCluster[]; total: number }) {
  return (
    <div className="relative">
      <div className="flex h-6 w-full rounded-md overflow-hidden border border-line">
        {clusters.map((c, i) => {
          const pct = (c.count / total) * 100
          return (
            <div
              key={i}
              style={{ width: `${pct}%`, background: clusterColor(c.tone) }}
              className="relative group flex items-center justify-center text-[10px] text-white font-semibold"
              title={`${c.count} · ${c.rootCause}`}
            >
              {pct > 10 ? c.count : null}
            </div>
          )
        })}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-2 text-[11px] text-ink-500">
        {clusters.map((c, i) => (
          <div key={i} className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-sm" style={{ background: clusterColor(c.tone) }} />
            <span className="tabular-nums font-semibold text-ink-900">{c.count}</span>
            <span className="text-ink-500">{c.rootCause.split(" — ")[0]}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function ClusterCard({
  cluster,
  customerId,
  onFix,
  resolvedIds,
}: {
  cluster: BulkCluster
  customerId: string
  onFix?: () => void
  resolvedIds: Set<string>
}) {
  const [open, setOpen] = useState(false)
  const allResolved = cluster.eventIds.every((id) => resolvedIds.has(id))
  return (
    <div className="bg-surface border border-line rounded-lg overflow-hidden">
      <div className="p-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ background: clusterColor(cluster.tone) }}
            />
            <div className="text-[14px] font-semibold text-ink-900">
              {cluster.count} · {cluster.rootCause}
            </div>
            <Badge tone={cluster.responsibility === "Customer Deny" ? "blue" : cluster.responsibility === "Allocation Setup" ? "purple" : "orange"}>
              {cluster.responsibility}
            </Badge>
          </div>
          {cluster.bulkFixable ? (
            cluster.fixAction && (
              <div className="text-[12px] text-ink-500 mt-1 leading-relaxed">{cluster.fixAction.impact}</div>
            )
          ) : (
            <div className="mt-2 text-[12px] rounded-md border border-warn-100 bg-warn-50/60 px-3 py-2 text-warn-700">
              These {cluster.count} need
              {cluster.responsibility === "Customer Deny"
                ? " customer credit team intervention."
                : " manual review."}{" "}
              <button className="underline ml-1">Email customer</button> ·{" "}
              <button className="underline">Email credit team</button>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {cluster.bulkFixable && !allResolved && cluster.count > 1 && (
            <Btn variant="ai" size="sm" onClick={onFix}>
              <Sparkles className="w-3 h-3" /> Fix all {cluster.count}
            </Btn>
          )}
          {allResolved && (
            <Badge tone="green">
              <Check className="w-3 h-3 mr-0.5" />
              Resolved
            </Badge>
          )}
          <button
            onClick={() => setOpen((v) => !v)}
            className="flex items-center gap-1 text-[11.5px] text-ink-500 hover:text-ink-900 px-2 h-7 rounded hover:bg-surface-sunken"
          >
            {open ? "Collapse" : `+${cluster.count - 3} more`}
            <ChevronDown className={`w-3 h-3 transition-transform ${open ? "rotate-180" : ""}`} />
          </button>
        </div>
      </div>
      <div className="border-t border-line">
        <ul className="divide-y divide-line text-[12px]">
          {cluster.eventIds.slice(0, open ? cluster.eventIds.length : 3).map((id) => (
            <li
              key={id}
              className={`px-4 py-2 flex items-center justify-between ${
                resolvedIds.has(id) ? "text-ink-400 line-through" : "text-ink-700"
              }`}
            >
              <span className="font-mono text-[11px]">{id}</span>
              {resolvedIds.has(id) ? (
                <Badge tone="green">
                  <Check className="w-2.5 h-2.5 mr-0.5" />
                </Badge>
              ) : (
                <a href={`/denials/${id}`} className="text-brand-600 hover:underline text-[11.5px]">
                  Diagnose →
                </a>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function BulkInner({ customerId }: { customerId: string }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const isDemoMode = searchParams.get("demo") === "1"
  const denials = useDenials()
  const summary = BY_CUSTOMER_ROWS.find((c) => c.customerId === customerId)
  const customerName = summary?.name ?? customerId

  // Re-derive diagnosis each render so resolved events drop out
  const diagnosis = useMemo(() => getFedExBulkDiagnosis(), [denials])

  const [diagnosing, setDiagnosing] = useState(true)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [applying, setApplying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [toast, setToast] = useState<string | null>(null)
  const resolvedIds = useMemo(() => {
    const set = new Set<string>()
    denials.forEach((e) => {
      if (e.resolved) set.add(e.id)
    })
    return set
  }, [denials])

  useEffect(() => {
    const t = setTimeout(() => setDiagnosing(false), isDemoMode ? 200 : 1400)
    return () => clearTimeout(t)
  }, [isDemoMode])

  function applyAll() {
    if (applying) return
    setConfirmOpen(false)
    setApplying(true)
    const ids = diagnosis.topCluster.eventIds
    let count = 0
    const interval = setInterval(() => {
      count += 1
      setProgress(count)
      if (count >= ids.length) {
        clearInterval(interval)
        denialsStore.resolveMany(ids, "bulk")
        setApplying(false)
        setToast(
          `${ids.length} denials cleared · FedEx denial rate dropped from 15.9% to 4.5% over selected window.`,
        )
        setTimeout(() => setToast(null), 4000)
      }
    }, Math.max(40, 2400 / Math.max(1, ids.length)))
  }

  const topResolved = diagnosis.topCluster.eventIds.every((id) => resolvedIds.has(id))
  const remainingTotal = diagnosis.totalEvents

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
          <Crumb href={`/denials/customers/${customerId}`}>{customerName}</Crumb>
          <CrumbSep />
          <Crumb active>Bulk Diagnose</Crumb>
        </>
      }
    >
      <PageHeader
        title={`Bulk Diagnose — ${customerName}`}
        subtitle={
          diagnosing
            ? `${remainingTotal} denials in the selected window · diagnosing…`
            : `${remainingTotal} denials in selected window · 1 dominant pattern detected`
        }
        actions={
          <>
            <Btn variant="secondary" onClick={() => router.push(`/denials/customers/${customerId}`)}>
              Change selection
            </Btn>
            <Btn
              variant="ai"
              onClick={() => setConfirmOpen(true)}
              disabled={diagnosing || topResolved || applying}
            >
              <Sparkles className="w-3 h-3" />
              Apply All Fixes
            </Btn>
          </>
        }
      />

      <div className="px-6 py-5 space-y-4">
        {/* Hero card */}
        <div
          className="rounded-lg border border-line bg-violet-50/40 p-5 border-l-[3px]"
          style={{ borderLeftColor: "var(--color-violet-600)" }}
        >
          {diagnosing ? (
            <div className="text-[13px] text-ink-500 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-violet-600 animate-pulse" />
              Diagnosing {remainingTotal} denials across {Math.min(4, remainingTotal)} terminals…
            </div>
          ) : (
            <div className="flex items-center justify-between gap-6">
              <div className="min-w-0">
                <div className="text-[10.5px] text-violet-600 uppercase font-semibold tracking-[0.06em]">
                  Cluster summary
                </div>
                <div className="text-[28px] font-bold text-ink-900 tabular-nums leading-none mt-1.5 tracking-tight">
                  {diagnosis.topCluster.count} of {diagnosis.totalEvents} denials share one root cause
                </div>
                <div className="text-[13px] text-ink-500 mt-2 leading-relaxed max-w-[640px]">
                  {diagnosis.topCluster.fixAction?.label}. Fixing this once resolves{" "}
                  {diagnosis.topCluster.count} denials across 4 terminals.
                </div>
                <div className="flex items-center gap-2 mt-4">
                  <Btn
                    variant="ai"
                    size="md"
                    onClick={() => setConfirmOpen(true)}
                    disabled={topResolved || applying}
                  >
                    <Sparkles className="w-3 h-3" />
                    {topResolved
                      ? `${diagnosis.topCluster.count} resolved`
                      : `Fix all ${diagnosis.topCluster.count}`}
                  </Btn>
                  <Btn variant="secondary">Review per-denial</Btn>
                  <Btn variant="ghost">Dismiss pattern</Btn>
                </div>
              </div>
              <div className="shrink-0 flex flex-col items-center gap-1">
                <div className="relative w-20 h-20">
                  <svg viewBox="0 0 36 36" className="w-20 h-20 -rotate-90">
                    <circle cx="18" cy="18" r="15.5" fill="none" stroke="#e9d5ff" strokeWidth="2.5" />
                    <circle
                      cx="18"
                      cy="18"
                      r="15.5"
                      fill="none"
                      stroke="#7c3aed"
                      strokeWidth="2.5"
                      strokeDasharray={`${(92 / 100) * (Math.PI * 2 * 15.5)} 999`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center text-[16px] font-bold text-ink-900 tabular-nums">
                    92%
                  </div>
                </div>
                <div className="text-[10.5px] text-ink-400 text-center max-w-[120px] leading-tight">
                  11 of 12 similar bulk fixes in 30d succeeded
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Apply progress */}
        {applying && (
          <div className="rounded-md border border-brand-100 bg-brand-50/40 px-4 py-3 flex items-center gap-3 text-[12.5px]">
            <Sparkles className="w-4 h-4 text-brand-600 animate-pulse" />
            <div className="flex-1">
              <div className="font-semibold text-ink-900">
                Resolving {progress} of {diagnosis.topCluster.count}…
              </div>
            </div>
            <div className="w-32 h-1.5 bg-surface-sunken rounded-full overflow-hidden">
              <div
                className="h-full bg-brand-600 transition-[width] duration-200"
                style={{ width: `${(progress / diagnosis.topCluster.count) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* Cluster bar */}
        {!diagnosing && (
          <DataCard title="Cluster breakdown" meta="Hover any segment for sample row and responsibility classification">
            <div className="p-4">
              <ClusterBar clusters={diagnosis.clusters} total={diagnosis.totalEvents} />
            </div>
          </DataCard>
        )}

        {/* Per-cluster cards */}
        {!diagnosing && (
          <div className="space-y-3">
            <SectionH>Clusters · sorted by count</SectionH>
            {diagnosis.clusters.map((c, i) => (
              <ClusterCard
                key={i}
                cluster={c}
                customerId={customerId}
                onFix={c === diagnosis.topCluster ? () => setConfirmOpen(true) : undefined}
                resolvedIds={resolvedIds}
              />
            ))}
          </div>
        )}
      </div>

      {/* Confirm dialog */}
      {confirmOpen && (
        <div
          className="fixed inset-0 z-[9998] bg-black/40 flex items-start justify-center pt-24 px-4"
          onClick={() => setConfirmOpen(false)}
        >
          <div
            className="bg-white rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.18)] max-w-[520px] w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-line flex items-start justify-between gap-3">
              <div>
                <div className="text-[14px] font-semibold text-ink-900">Confirm bulk fix</div>
                <div className="text-[12px] text-ink-500 mt-0.5">
                  {diagnosis.topCluster.eventIds.length} denials across 4 terminals
                </div>
              </div>
              <button onClick={() => setConfirmOpen(false)} className="p-1 -m-1 text-ink-400 hover:text-ink-900">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="px-5 py-4 text-[12.5px] text-ink-700 leading-relaxed">
              Add <strong>Pilot Logistics</strong> to <strong>KM Phoenix</strong> carrier list and propagate
              to 3 other terminals? This will resolve {diagnosis.topCluster.count} of {diagnosis.totalEvents}{" "}
              denials.
            </div>
            <div className="px-5 py-3 border-t border-line flex items-center justify-end gap-2">
              <Btn variant="ghost" onClick={() => setConfirmOpen(false)}>
                Cancel
              </Btn>
              <Btn variant="ai" onClick={applyAll}>
                Confirm fix
              </Btn>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-6 right-6 z-50 max-w-[420px] bg-ink-900 text-white rounded-md shadow-lg px-4 py-3 text-[12.5px] flex items-start gap-2.5 animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-success-600 shrink-0 mt-0.5" />
          <div>{toast}</div>
        </div>
      )}
    </AppShell>
  )
}

export default function BulkPage({ params }: { params: Promise<{ customerId: string }> }) {
  const { customerId } = use(params)
  return (
    <Suspense fallback={null}>
      <BulkInner customerId={customerId} />
    </Suspense>
  )
}
