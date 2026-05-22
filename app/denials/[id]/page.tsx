"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, use, useEffect, useMemo, useState } from "react"
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Loader2,
  Minus,
  Sparkles,
  X as XIcon,
} from "lucide-react"
import { AppShell, Crumb, CrumbSep } from "@/components/shell/app-shell"
import { Badge, Banner, Btn, DataCard, PageHeader, SectionH, Stat } from "@/components/outage/atoms"
import { MOCK_DENIAL, RECENT_PATTERN } from "@/lib/mock-data/denial-check"
import type { ChecklistStatus } from "@/lib/types"
import { denialsStore } from "@/lib/stores/denials-store"

function StepIcon({ status }: { status: ChecklistStatus }) {
  if (status === "pass")
    return (
      <div className="w-7 h-7 rounded-full bg-success-50 text-success-600 ring-1 ring-success-100 flex items-center justify-center shrink-0">
        <Check className="w-3.5 h-3.5" />
      </div>
    )
  if (status === "fail")
    return (
      <div className="w-7 h-7 rounded-full bg-danger-50 text-danger-600 ring-1 ring-danger-100 flex items-center justify-center shrink-0">
        <XIcon className="w-3.5 h-3.5" />
      </div>
    )
  if (status === "pending")
    return (
      <div className="w-7 h-7 rounded-full bg-brand-50 text-brand-600 ring-1 ring-brand-100 flex items-center justify-center shrink-0">
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      </div>
    )
  return (
    <div className="w-7 h-7 rounded-full bg-surface-sunken text-ink-300 ring-1 ring-line flex items-center justify-center shrink-0">
      <Minus className="w-3.5 h-3.5" />
    </div>
  )
}

function PreFlightInner({ id }: { id: string }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const isDemoMode = searchParams.get("demo") === "1"

  const denial = MOCK_DENIAL // Single seeded check

  type RowStatus = ChecklistStatus
  const [statuses, setStatuses] = useState<Record<string, RowStatus>>(() =>
    Object.fromEntries(denial.checklist.map((c) => [c.id, c.status])),
  )
  const [resolved, setResolved] = useState(false)
  const [applying, setApplying] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  function showToast(msg: string) {
    setToast(msg)
    setTimeout(() => setToast(null), 3500)
  }

  function applyFix() {
    if (applying || resolved) return
    setApplying(true)
    // Pending state for failed row
    setStatuses((s) => ({ ...s, c6: "pending" }))
    setTimeout(() => {
      // c6 becomes pass
      setStatuses((s) => ({ ...s, c6: "pass" }))
      // Sequentially flip skipped rows to pass (200ms stagger)
      const skipped = denial.checklist.filter((c) => c.status === "skip").map((c) => c.id)
      skipped.forEach((id, i) => {
        setTimeout(() => {
          setStatuses((s) => ({ ...s, [id]: "pass" }))
        }, (i + 1) * 200)
      })
      setTimeout(
        () => {
          setApplying(false)
          setResolved(true)
          // Write-back to store
          denialsStore.resolveOne(denial.sourceEventId, "pre-flight", denial.predictedResponsibility)
          showToast("Carrier link added · denial cleared. Customer Detail list updated.")
        },
        skipped.length * 200 + 400,
      )
    }, 1200)
  }

  // Demo mode: auto-trigger after 800ms
  useEffect(() => {
    if (isDemoMode && !resolved) {
      const t = setTimeout(applyFix, 800)
      return () => clearTimeout(t)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDemoMode])

  const passed = useMemo(() => Object.values(statuses).filter((s) => s === "pass").length, [statuses])
  const total = denial.checklist.length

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
          <Crumb href={`/denials/customers/${denial.customerId}`}>{denial.customer}</Crumb>
          <CrumbSep />
          <Crumb active>{id}</Crumb>
        </>
      }
    >
      <PageHeader
        title="Denial Pre-Flight Check"
        badge={
          resolved ? (
            <Badge tone="green">Resolved at 9:14 AM CT</Badge>
          ) : (
            <Badge tone="green">Diagnosed in {denial.diagnosedInSec} seconds</Badge>
          )
        }
        subtitle={
          <span className="font-mono text-[11.5px]">
            {denial.id} · May 22, 2026 · 9:14 AM CT
          </span>
        }
      />

      {/* Context card */}
      <div className="px-6 pt-5">
        <div className="bg-surface border border-line rounded-lg p-4 grid grid-cols-[1fr_360px] gap-5">
          <div className="grid grid-cols-3 gap-x-5 gap-y-3 text-[12.5px]">
            {[
              ["Carrier", denial.carrier],
              ["Driver", denial.driver],
              ["Truck", denial.truck],
              ["Terminal", denial.terminal],
              ["Product", denial.product],
              ["Customer", denial.customer],
            ].map(([k, v]) => (
              <div key={k}>
                <div className="text-[10.5px] text-ink-400 uppercase font-semibold tracking-[0.06em]">{k}</div>
                <div className="text-ink-900 font-medium mt-0.5">{v}</div>
              </div>
            ))}
          </div>
          <div className="space-y-2.5">
            <Banner tone="critical" icon={<AlertTriangle className="w-4 h-4" />} title="Denial reason:">
              Supplier Block — carrier link missing
            </Banner>
            <div className="rounded-md border border-line bg-surface-sunken/60 px-3 py-2 text-[11.5px]">
              <div className="font-mono text-ink-500">{denial.denyCode}</div>
              <div className="text-ink-900">{denial.denyLabel}</div>
              <div className="mt-1.5">
                <Badge tone="blue">Customer Deny</Badge>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* StatusBar */}
      <div className="grid grid-cols-5 gap-px bg-[#e3e8ef] border-y border-[#e3e8ef] mt-5">
        <Stat k="Checks Passed" v={`${passed} / ${total}`} valueColor={resolved ? "#137a3f" : undefined} />
        <Stat
          k="First Failed Step"
          v={resolved ? "—" : "#6 Carrier Auth"}
          valueColor={resolved ? "#137a3f" : "#c1272d"}
        />
        <Stat k="Time to Diagnose" v={`${denial.diagnosedInSec} sec`} />
        <Stat
          k="Similar Denials (7d)"
          v={denial.similar7d}
          d={<button className="text-brand-600 hover:underline">View pattern</button>}
        />
        <Stat
          k="Classification"
          v={
            resolved ? (
              <Badge tone="green">Resolved · Allocation Setup</Badge>
            ) : (
              <Badge tone="purple">{denial.predictedResponsibility}</Badge>
            )
          }
        />
      </div>

      {/* Body */}
      <div className="px-6 py-5 grid grid-cols-[1fr_360px] gap-4">
        <DataCard title="Pre-flight checklist" meta="Same checks a senior trader would walk · automated">
          <ol className="divide-y divide-line">
            {denial.checklist.map((c) => {
              const status = statuses[c.id]
              const isFail = status === "fail"
              return (
                <li
                  key={c.id}
                  className={`flex items-start gap-3 px-4 py-3 ${
                    isFail ? "border-l-[3px] border-l-danger-600 bg-danger-50/30" : ""
                  }`}
                >
                  <StepIcon status={status} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-2">
                      <span className="text-[11px] text-ink-400 font-mono">Step {c.step}</span>
                    </div>
                    <div className="text-[13px] font-medium text-ink-900 mt-0.5">{c.label}</div>
                    <div className="text-[11.5px] text-ink-500 mt-0.5">{c.detail}</div>
                    {isFail && c.fixAction && (
                      <div className="mt-3 rounded-md border border-danger-100 bg-surface p-3">
                        <div className="text-[11.5px] text-ink-500 mb-1.5">Root cause</div>
                        <div className="text-[12.5px] text-ink-900 mb-2.5">{denial.rootCause}</div>
                        <Btn variant="primary" size="sm" onClick={applyFix} disabled={applying}>
                          {applying ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />}
                          {c.fixAction.label}
                        </Btn>
                      </div>
                    )}
                  </div>
                  <div className="shrink-0 flex flex-col items-end gap-1">
                    <Badge
                      tone={
                        status === "pass"
                          ? "green"
                          : status === "fail"
                            ? "red"
                            : status === "pending"
                              ? "blue"
                              : "gray"
                      }
                    >
                      {status === "pass" ? "Pass" : status === "fail" ? "Fail" : status === "pending" ? "Applying…" : "Skipped"}
                    </Badge>
                    {c.evidence && (
                      <code className="text-[10.5px] text-ink-400 font-mono max-w-[180px] text-right">
                        {c.evidence}
                      </code>
                    )}
                  </div>
                </li>
              )
            })}
          </ol>
        </DataCard>

        {/* Right rail */}
        <div className="space-y-4">
          <DataCard title="Recent denials with this pattern" meta="DENY 11 · carrier link missing">
            <ul className="divide-y divide-line">
              {RECENT_PATTERN.map((p, i) => (
                <li key={i} className="px-3.5 py-2.5 text-[12px]">
                  <div className="text-ink-900 font-medium">{p.terminal}</div>
                  <div className="text-[11px] text-ink-500 flex items-center justify-between">
                    <span>{p.customer}</span>
                    <span className="tabular-nums">{p.ago}</span>
                  </div>
                </li>
              ))}
            </ul>
            <a
              href={`/denials/customers?denyCode=DENY-11&pattern=carrier-link`}
              className="block px-3.5 py-2 text-[11.5px] text-brand-600 hover:underline border-t border-line"
            >
              + 9 more in last 7d →
            </a>
          </DataCard>

          <DataCard title="This denial in context">
            <ul className="divide-y divide-line text-[12px]">
              {[
                { label: "View on Mar-vs-Apr trend", href: "/denials" },
                { label: "View FedEx Freight's 25 denials", href: "/denials/customers/fedex" },
                { label: "View carrier history", href: "#" },
              ].map((l) => (
                <li key={l.label}>
                  <a
                    href={l.href}
                    className="block px-3.5 py-2.5 text-brand-600 hover:bg-surface-sunken/40"
                  >
                    {l.label} →
                  </a>
                </li>
              ))}
            </ul>
          </DataCard>

          <div className="bg-surface border border-line rounded-lg p-4">
            <SectionH>Auto-resolve confidence</SectionH>
            <div className="flex items-center gap-3 mt-1">
              <div className="relative w-14 h-14">
                <svg viewBox="0 0 36 36" className="w-14 h-14 -rotate-90">
                  <circle cx="18" cy="18" r="15.5" fill="none" stroke="#e5e9ef" strokeWidth="3" />
                  <circle
                    cx="18"
                    cy="18"
                    r="15.5"
                    fill="none"
                    stroke="#7c3aed"
                    strokeWidth="3"
                    strokeDasharray={`${(87 / 100) * (Math.PI * 2 * 15.5)} 999`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center text-[13px] font-bold text-ink-900 tabular-nums">
                  87%
                </div>
              </div>
              <div className="text-[11.5px] text-ink-500 leading-relaxed">
                Based on 12 similar fixes in the last 7 days, 11 succeeded.
              </div>
            </div>
          </div>

          {/* Sticky-style action stack */}
          <div className="bg-surface border border-line rounded-lg p-3 space-y-2">
            <Btn variant="ai" className="w-full justify-center" onClick={applyFix} disabled={applying || resolved}>
              {resolved ? "Resolved" : "Apply Fix"}
            </Btn>
            <Btn variant="secondary" className="w-full justify-center">
              Re-test
            </Btn>
            <Btn variant="ghost" className="w-full justify-center">
              Escalate to TMS Ops
            </Btn>
          </div>
        </div>
      </div>

      {toast && (
        <div className="fixed bottom-6 right-6 z-50 max-w-[360px] bg-ink-900 text-white rounded-md shadow-lg px-4 py-3 text-[12.5px] flex items-start gap-2.5 animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-success-600 shrink-0 mt-0.5" />
          <div>{toast}</div>
        </div>
      )}
    </AppShell>
  )
}

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  return (
    <Suspense fallback={null}>
      <PreFlightInner id={id} />
    </Suspense>
  )
}
