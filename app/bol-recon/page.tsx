"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { FileWarning, RefreshCw, Sparkles, X } from "lucide-react"
import { AppShell, Crumb, CrumbSep } from "@/components/shell/app-shell"
import { Badge, Btn, DataCard, PageHeader, SectionH, Stat } from "@/components/outage/atoms"
import { TERMINAL_ROLLUPS, BOL_TOTAL, BOL_AGE_TOTALS } from "@/lib/mock-data/missing-bols"
import type { AgeBucket, ReasonGuess, TerminalRollup } from "@/lib/types"

const BUCKET_COLORS: Record<AgeBucket, string> = {
  "<24h": "#94a3b8",
  "1-3d": "#fbbf24",
  "3-7d": "#d97706",
  "7-30d": "#dc2626",
  "30d+": "#991b1b",
}

function AgeBar({ byAge, total, animate }: { byAge: Record<AgeBucket, number>; total: number; animate: boolean }) {
  const [w, setW] = useState(animate ? 0 : 100)
  useEffect(() => {
    if (animate) requestAnimationFrame(() => setW(100))
  }, [animate])
  return (
    <div className="flex h-1.5 w-full rounded-full overflow-hidden bg-surface-sunken">
      {(["<24h", "1-3d", "3-7d", "7-30d", "30d+"] as AgeBucket[]).map((b) => {
        const pct = total === 0 ? 0 : (byAge[b] / total) * 100
        return (
          <div
            key={b}
            title={`${byAge[b]} ${b}`}
            style={{ width: `${(pct * w) / 100}%`, background: BUCKET_COLORS[b], transition: "width 300ms ease" }}
          />
        )
      })}
    </div>
  )
}

function reasonBadge(g: ReasonGuess): { tone: "purple" | "blue" | "gray"; label: string } {
  switch (g) {
    case "customer-setup":
      return { tone: "purple", label: "customer-setup" }
    case "carrier-config":
      return { tone: "blue", label: "carrier-config" }
    case "feed-lag":
      return { tone: "gray", label: "feed-lag" }
    default:
      return { tone: "gray", label: "unknown" }
  }
}

function TerminalCard({
  rollup,
  onInvestigate,
  pulse,
}: {
  rollup: TerminalRollup
  onInvestigate: () => void
  pulse: boolean
}) {
  const flagged = !!rollup.topPattern
  return (
    <div
      className={`bg-surface border rounded-lg p-4 transition-all hover:border-brand-500 hover:shadow-[0_2px_8px_rgba(15,23,42,0.04)] ${
        flagged ? "border-violet-50" : "border-line"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[14px] font-semibold text-ink-900">{rollup.terminal}</div>
        </div>
        <Badge tone={flagged ? "purple" : "gray"}>{rollup.totalMissing}</Badge>
      </div>
      <div className="mt-3">
        <AgeBar byAge={rollup.byAge} total={rollup.totalMissing} animate />
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 text-[10.5px] text-ink-500">
        {(["<24h", "1-3d", "3-7d", "7-30d"] as AgeBucket[]).map(
          (b) =>
            rollup.byAge[b] > 0 && (
              <div key={b} className="flex items-center gap-1 tabular-nums">
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: BUCKET_COLORS[b] }} />
                {rollup.byAge[b]} {b}
              </div>
            ),
        )}
      </div>
      {flagged && (
        <div
          className={`mt-3 rounded-md border border-violet-50 bg-violet-50/50 px-3 py-2 text-[11.5px] text-ink-700 leading-relaxed ${
            pulse ? "animate-pulse" : ""
          }`}
        >
          <div className="text-[10.5px] text-violet-600 uppercase font-semibold tracking-[0.06em] mb-0.5">
            Pattern detected
          </div>
          {rollup.topPattern!.hintText}
        </div>
      )}
      <div className="mt-3 flex items-center justify-between">
        <Badge tone={flagged ? reasonBadge(rollup.topPattern!.reasonGuess).tone : "gray"}>
          {flagged ? reasonBadge(rollup.topPattern!.reasonGuess).label : "no pattern"}
        </Badge>
        <Btn variant="ghost" size="sm" onClick={onInvestigate}>
          {flagged ? "Investigate →" : "View list"}
        </Btn>
      </div>
    </div>
  )
}

function DrillSheet({ rollup, onClose }: { rollup: TerminalRollup; onClose: () => void }) {
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const toggle = (id: string) => {
    setSelected((s) => {
      const n = new Set(s)
      n.has(id) ? n.delete(id) : n.add(id)
      return n
    })
  }
  const reason = rollup.topPattern ? reasonBadge(rollup.topPattern.reasonGuess) : null
  return (
    <div className="fixed inset-0 z-[9998] flex justify-end" onClick={onClose}>
      <div className="absolute inset-0 bg-black/30" />
      <div
        className="relative w-full max-w-[720px] bg-surface h-full overflow-y-auto shadow-xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-line flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[14px] font-semibold text-ink-900">{rollup.terminal}</div>
            <div className="text-[11.5px] text-ink-500 mt-0.5 flex items-center gap-1.5">
              {rollup.topPattern?.customer ?? rollup.topPattern?.carrier ?? "Mixed"}
              {reason && <Badge tone={reason.tone}>{reason.label}</Badge>}
            </div>
          </div>
          <button onClick={onClose} className="p-1 -m-1 text-ink-400 hover:text-ink-900">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {rollup.topPattern && (
            <div className="m-4 rounded-lg border border-violet-50 bg-violet-50/40 p-4">
              <div className="text-[10.5px] text-violet-600 uppercase font-semibold tracking-[0.06em] flex items-center gap-1.5">
                <Sparkles className="w-3 h-3" />
                Recommended next steps
              </div>
              <ul className="mt-2 text-[12.5px] text-ink-900 list-disc pl-4 space-y-1.5 leading-relaxed">
                {rollup.topPattern.reasonGuess === "customer-setup" && (
                  <>
                    <li>
                      Customer{" "}
                      <strong>{rollup.topPattern.customer}</strong> has no active TABS
                      supplier-block at {rollup.terminal} — verify setup before re-pulling.
                    </li>
                    <li>If setup is correct, re-pull from terminal feed (likely transient).</li>
                  </>
                )}
                {rollup.topPattern.reasonGuess === "carrier-config" && (
                  <>
                    <li>
                      Carrier <strong>{rollup.topPattern.carrier}</strong> may be missing from the
                      carrier list at {rollup.terminal}. Open carrier setup.
                    </li>
                    <li>Re-pull from terminal feed after fix to confirm.</li>
                  </>
                )}
              </ul>
            </div>
          )}

          <div className="px-4 pb-24">
            <table className="w-full text-[12px]">
              <thead>
                <tr>
                  <th className="text-left px-2.5 py-2 bg-surface-sunken text-ink-500 uppercase text-[10px] tracking-wider font-semibold border-b border-line"></th>
                  {["BOL #", "Expected at", "Carrier", "Driver", "Product", "Age"].map((h) => (
                    <th
                      key={h}
                      className="text-left px-2.5 py-2 bg-surface-sunken text-ink-500 uppercase text-[10px] tracking-wider font-semibold border-b border-line"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rollup.bols.map((b) => (
                  <tr key={b.id} className="hover:bg-surface-sunken/40">
                    <td className="px-2.5 py-2 border-b border-line">
                      <input
                        type="checkbox"
                        checked={selected.has(b.id)}
                        onChange={() => toggle(b.id)}
                        className="accent-brand-600"
                      />
                    </td>
                    <td className="px-2.5 py-2 border-b border-line font-mono text-[11px]">
                      {b.bolNumber ?? <span className="text-ink-400">—</span>}
                    </td>
                    <td className="px-2.5 py-2 border-b border-line tabular-nums text-ink-700">
                      {new Date(b.expectedAt).toLocaleString("en-US", { month: "numeric", day: "numeric", hour: "numeric", minute: "2-digit" })}
                    </td>
                    <td className="px-2.5 py-2 border-b border-line">{b.carrier}</td>
                    <td className="px-2.5 py-2 border-b border-line text-ink-500">{b.driver}</td>
                    <td className="px-2.5 py-2 border-b border-line">{b.product}</td>
                    <td className="px-2.5 py-2 border-b border-line tabular-nums">
                      <Badge tone={b.ageBucket === "<24h" ? "gray" : b.ageBucket === "1-3d" ? "yellow" : b.ageBucket === "3-7d" ? "orange" : "red"}>
                        {b.ageBucket}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {selected.size > 0 && (
          <div className="border-t border-line bg-surface px-4 py-3 flex items-center gap-2 sticky bottom-0">
            <div className="text-[12px] text-ink-700 font-medium">{selected.size} selected</div>
            <div className="flex-1" />
            <Btn variant="ai" size="sm">
              <RefreshCw className="w-3 h-3" /> Re-pull from terminal feed
            </Btn>
            <Btn variant="secondary" size="sm">
              Open customer setup
            </Btn>
            <Btn variant="secondary" size="sm">
              Mark as known issue
            </Btn>
            <Btn variant="ghost" size="sm">
              Escalate to billing
            </Btn>
          </div>
        )}
      </div>
    </div>
  )
}

function BolReconInner() {
  const searchParams = useSearchParams()
  const isDemoMode = searchParams.get("demo") === "1"
  const [drillTerminal, setDrillTerminal] = useState<TerminalRollup | null>(null)
  const [tab, setTab] = useState<"terminal" | "customer" | "carrier" | "all">("terminal")
  const [pulse, setPulse] = useState(true)

  useEffect(() => {
    // Pulse-glow pattern banner once on first view
    const t = setTimeout(() => setPulse(false), 1600)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    if (isDemoMode) {
      // Pre-open Phillips Pasadena drill-down
      const phillips = TERMINAL_ROLLUPS.find((r) => r.terminal === "Phillips Pasadena")
      if (phillips) setDrillTerminal(phillips)
    }
  }, [isDemoMode])

  return (
    <AppShell
      crumbs={
        <>
          <Crumb href="/">Fuel Ops Hub</Crumb>
          <CrumbSep />
          <Crumb active>BOL Reconciliation</Crumb>
        </>
      }
    >
      <PageHeader
        title="BOL Reconciliation"
        subtitle={`${BOL_TOTAL} BOLs missing across ${TERMINAL_ROLLUPS.length} terminals · feed last refreshed 4 min ago`}
        actions={
          <>
            <Btn variant="ghost">Export CSV</Btn>
            <Btn variant="secondary">
              <RefreshCw className="w-3 h-3" /> Refresh feed
            </Btn>
          </>
        }
      />

      <div className="grid grid-cols-5 gap-px bg-[#e3e8ef] border-b border-[#e3e8ef]">
        <Stat k="Total Missing BOLs" v={BOL_TOTAL} />
        <Stat k="<24h" v={BOL_AGE_TOTALS["<24h"]} valueColor="#5a6b80" d="likely feed lag" />
        <Stat k="1–3 days" v={BOL_AGE_TOTALS["1-3d"]} valueColor="#d97706" />
        <Stat k="3–7 days" v={BOL_AGE_TOTALS["3-7d"]} valueColor="#d97706" />
        <Stat
          k="7+ days"
          v={BOL_AGE_TOTALS["7-30d"] + BOL_AGE_TOTALS["30d+"]}
          valueColor="#c1272d"
          d="likely setup issue"
          dTone="up"
        />
      </div>

      {/* Tabs */}
      <div className="bg-surface px-6 flex gap-1 border-b border-line">
        {(
          [
            { id: "terminal", label: "By Terminal" },
            { id: "customer", label: "By Customer" },
            { id: "carrier", label: "By Carrier" },
            { id: "all", label: "All BOLs" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`relative px-3 py-2.5 text-[12.5px] cursor-pointer transition-colors ${
              tab === t.id ? "text-ink-900 font-medium" : "text-ink-400 font-medium hover:text-ink-700"
            }`}
          >
            {t.label}
            {tab === t.id && (
              <span className="absolute left-2.5 right-2.5 bottom-0 h-[2px] rounded-t bg-ink-900" />
            )}
          </button>
        ))}
      </div>

      <div className="px-6 py-5">
        {tab === "terminal" ? (
          <div className="grid grid-cols-3 max-[1023px]:grid-cols-2 max-[639px]:grid-cols-1 gap-3">
            {TERMINAL_ROLLUPS.map((r) => (
              <TerminalCard
                key={r.terminal}
                rollup={r}
                pulse={pulse && !!r.topPattern}
                onInvestigate={() => setDrillTerminal(r)}
              />
            ))}
          </div>
        ) : (
          <div className="py-16 text-center text-ink-500">
            <div className="w-12 h-12 rounded-lg bg-surface-sunken flex items-center justify-center mx-auto mb-3 text-ink-400">
              <FileWarning className="w-5 h-5" />
            </div>
            <div className="text-[13px] font-semibold text-ink-900">Coming soon</div>
            <div className="text-[12px] mt-1">The {tab === "customer" ? "By Customer" : tab === "carrier" ? "By Carrier" : "All BOLs"} view ships next sprint.</div>
          </div>
        )}
      </div>

      {drillTerminal && <DrillSheet rollup={drillTerminal} onClose={() => setDrillTerminal(null)} />}
    </AppShell>
  )
}

export default function BolReconPage() {
  return (
    <Suspense fallback={null}>
      <BolReconInner />
    </Suspense>
  )
}
