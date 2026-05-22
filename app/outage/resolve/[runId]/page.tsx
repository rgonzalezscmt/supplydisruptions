"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { AppShell, Crumb, CrumbSep } from "@/components/shell/app-shell"
import {
  Badge,
  Btn,
  DataCard,
  Dot,
  FilterChip,
  PageHeader,
  SectionH,
  Stat,
} from "@/components/outage/atoms"
import { OUTAGE_ID } from "@/lib/mock-data"
import { denialsStore } from "@/lib/stores/denials-store"
import { ArrowLeftRight, CheckCircle2, Lock, Mail, Truck, X } from "lucide-react"

const consigneeBreakdown = [
  ["CG-11823", "BP #4421 — Joliet IL", "T1·Branded", "85,000", "82,400", "97%", "$2,891", "$28", "On-time"],
  ["CG-11848", "BP #4503 — Aurora IL", "T1·Branded", "72,000", "68,200", "95%", "$2,387", "$24", "On-time"],
  ["CG-12010", "BP #998 — Naperville IL", "T1·Branded", "64,000", "62,100", "97%", "$2,174", "$22", "On-time"],
  ["CG-11765", "7-Eleven #221 — Hammond IN", "T2·Unbranded", "58,000", "54,600", "94%", "$1,911", "$19", "On-time"],
  ["CG-12442", "Costco Gas #18 — Gurnee IL", "T1·Unbranded", "94,000", "82,000", "87%", "$2,870", "$31", "1 trip late"],
  ["CG-12889", "Indep. Trucking — Joliet IL", "T2·Unbranded", "48,000", "44,200", "92%", "$1,547", "$16", "On-time"],
  ["CG-11991", "BP #3320 — Plainfield IL", "T2·Branded", "55,000", "50,800", "92%", "$1,778", "$18", "On-time"],
  ["CG-11530", "BP #88 — Lockport IL", "T1·Branded", "68,000", "63,400", "93%", "$2,219", "$23", "On-time"],
]

type Step = "part1" | "part2" | "customers" | "carriers" | "done"

function StepDot({ n, active, done }: { n: number; active: boolean; done: boolean }) {
  return (
    <div
      className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-semibold ${
        done
          ? "bg-success-600 text-white"
          : active
            ? "bg-ink-900 text-white"
            : "bg-surface-sunken text-ink-400 ring-1 ring-inset ring-line"
      }`}
    >
      {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : n}
    </div>
  )
}

function ReversalModal({ onClose }: { onClose: () => void }) {
  const router = useRouter()
  const [step, setStep] = useState<Step>("part1")
  const steps: { id: Step; label: string }[] = [
    { id: "part1", label: "Part 1 — Attribute lifted volume back to Chicago" },
    { id: "part2", label: "Part 2 — Cleanup at Whiting + restore locks" },
    { id: "customers", label: "Customer messaging" },
    { id: "carriers", label: "Carrier messaging" },
  ]
  const idx = steps.findIndex((s) => s.id === step)
  const next = () => {
    if (step === "part1") setStep("part2")
    else if (step === "part2") setStep("customers")
    else if (step === "customers") setStep("carriers")
    else if (step === "carriers") {
      denialsStore.setOutageResolved(true)
      setStep("done")
      setTimeout(() => router.push("/"), 1100)
    }
  }
  const back = () => {
    if (step === "part2") setStep("part1")
    else if (step === "customers") setStep("part2")
    else if (step === "carriers") setStep("customers")
  }

  return (
    <div
      className="fixed inset-0 z-[9998] bg-black/40 flex items-start justify-center pt-16 px-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.18)] max-w-[720px] w-full"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-line flex items-start justify-between gap-3">
          <div>
            <div className="text-[15px] font-semibold text-ink-900">End-of-Outage · Reversal</div>
            <div className="text-[12px] text-ink-500 mt-0.5">
              Chicago restored at 7:52 PM CT · 4-step close-out
            </div>
          </div>
          <button onClick={onClose} className="p-1 -m-1 text-ink-400 hover:text-ink-900">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Stepper */}
        <div className="px-5 pt-4 pb-3 flex items-center gap-2 border-b border-line">
          {steps.map((s, i) => (
            <div key={s.id} className="flex items-center gap-2 flex-1 min-w-0">
              <StepDot n={i + 1} active={step === s.id} done={i < idx || step === "done"} />
              <div
                className={`text-[11.5px] truncate ${
                  step === s.id ? "text-ink-900 font-medium" : "text-ink-400"
                }`}
              >
                {s.label}
              </div>
              {i < steps.length - 1 && <div className="h-px flex-1 bg-line" />}
            </div>
          ))}
        </div>

        <div className="px-5 py-5">
          {step === "part1" && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-[13px] font-semibold text-ink-900">
                <ArrowLeftRight className="w-4 h-4 text-brand-600" />
                Attribute lifted volume back to source terminal
              </div>
              <p className="text-[12.5px] text-ink-500 leading-relaxed">
                During the outage we diverted 14 consignees to Whiting (IN) and 4 spot-lifts to Mt
                Vernon (IN). For accurate margin attribution and contract reporting, those gallons
                are now reattributed to BP Chicago as the originally-allocated source.
              </p>
              <div className="rounded-md border border-line bg-surface-sunken/60 p-3 text-[12px] grid grid-cols-3 gap-3">
                <div>
                  <div className="text-ink-400">Branded reattributed</div>
                  <div className="text-ink-900 font-semibold tabular-nums">540,000 gal</div>
                </div>
                <div>
                  <div className="text-ink-400">Unbranded reattributed</div>
                  <div className="text-ink-900 font-semibold tabular-nums">235,000 gal</div>
                </div>
                <div>
                  <div className="text-ink-400">Spot lifts (Mt Vernon)</div>
                  <div className="text-ink-900 font-semibold tabular-nums">38,400 gal</div>
                </div>
              </div>
              <div className="text-[11.5px] text-ink-400">
                Reversible until 11:59 PM CT · writes to TABS audit log only, not BOLs.
              </div>
            </div>
          )}

          {step === "part2" && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-[13px] font-semibold text-ink-900">
                <Lock className="w-4 h-4 text-brand-600" />
                Cleanup at Whiting + restore pre-outage locks
              </div>
              <p className="text-[12.5px] text-ink-500 leading-relaxed">
                The allocation locks we applied at Whiting (unbranded rack → 0%) are removed, and
                the pre-outage state is restored from the snapshot captured before Execute.
              </p>
              <ul className="text-[12.5px] text-ink-900 space-y-2">
                {[
                  ["Remove Whiting → unbranded rack lock", "Restored to 100% (pre-outage)"],
                  ["Cancel temporary GPO #GPO-882414", "Prevents duplicate allocation"],
                  ["Restore Chicago consignee allocations", "14 CGs · 2:42 PM snapshot"],
                  ["Release temporary spot-lift authorizations", "4 Mt Vernon authorizations"],
                ].map(([k, v]) => (
                  <li key={k} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-success-600 mt-0.5 shrink-0" />
                    <div className="flex-1">
                      <div>{k}</div>
                      <div className="text-[11px] text-ink-400">{v}</div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {step === "customers" && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-[13px] font-semibold text-ink-900">
                <Mail className="w-4 h-4 text-brand-600" />
                Customer messaging — 14 recipients
              </div>
              <div className="rounded-md border border-line bg-surface-sunken/60 p-3 text-[12px] text-ink-900 leading-relaxed">
                &quot;[Customer], Chicago has been restored. Your remaining allocation tonight will
                load from BP Chicago. The diverted volume earlier today at Whiting (IN) has been
                reattributed for accurate billing. No further action needed — thanks for your
                flexibility today.&quot;
              </div>
              <div className="grid grid-cols-3 gap-2 text-[11.5px]">
                <div className="rounded-md border border-line px-2.5 py-2">
                  <div className="text-ink-400">Email</div>
                  <div className="text-ink-900 font-semibold">12 recipients</div>
                </div>
                <div className="rounded-md border border-line px-2.5 py-2">
                  <div className="text-ink-400">SMS + Email</div>
                  <div className="text-ink-900 font-semibold">2 recipients</div>
                </div>
                <div className="rounded-md border border-line px-2.5 py-2">
                  <div className="text-ink-400">Personalized</div>
                  <div className="text-ink-900 font-semibold">14 / 14</div>
                </div>
              </div>
            </div>
          )}

          {step === "carriers" && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-[13px] font-semibold text-ink-900">
                <Truck className="w-4 h-4 text-brand-600" />
                Carrier messaging — 9 dispatch feeds
              </div>
              <div className="rounded-md border border-line bg-surface-sunken/60 p-3 text-[12px] text-ink-900 leading-relaxed">
                &quot;Chicago restored 7:52 PM CT. Resume normal BOL routing. Whiting diversions
                are cleared; tandem dispatch screens updated automatically via S&amp;M feed.&quot;
              </div>
              <div className="text-[11.5px] text-ink-400">
                Sends to: Pilot Logistics, Highway 1, Penske Bulk, Schneider, JB Hunt, Werner, GP
                Trans, Tandem Express, Rocky Mountain Tankers.
              </div>
            </div>
          )}

          {step === "done" && (
            <div className="flex flex-col items-center text-center py-5">
              <div className="w-12 h-12 rounded-full bg-success-50 text-success-600 flex items-center justify-center mb-3">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="text-[15px] font-semibold text-ink-900">Outage closed</div>
              <div className="text-[12.5px] text-ink-500 mt-1">
                14 consignees served · 775K gal recovered · $27,180 margin protected
              </div>
            </div>
          )}
        </div>

        {step !== "done" && (
          <div className="px-5 py-3 border-t border-line flex items-center justify-between">
            <Btn variant="ghost" onClick={back} disabled={step === "part1"}>
              Back
            </Btn>
            <div className="flex items-center gap-2">
              <Btn variant="ghost" onClick={onClose}>
                Save draft
              </Btn>
              <Btn variant="ai" onClick={next}>
                {step === "carriers" ? "Send messages and close outage" : "Continue"}
              </Btn>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function ResolvePage() {
  const router = useRouter()
  const [modal, setModal] = useState(false)

  return (
    <AppShell
      crumbs={
        <>
          <Crumb href="/">Fuel Ops Hub</Crumb>
          <CrumbSep />
          <Crumb href={`/outage/alerts/${OUTAGE_ID}`}>Outage</Crumb>
          <CrumbSep />
          <Crumb href={`/outage/alerts/${OUTAGE_ID}`}>{OUTAGE_ID}</Crumb>
          <CrumbSep />
          <Crumb active>Resolve</Crumb>
        </>
      }
    >
      <PageHeader
        title="End-of-outage — BP Chicago Terminal"
        badge={
          <Badge tone="green">
            <Dot tone="green" /> Chicago restored 7:52 PM CT
          </Badge>
        }
        actions={
          <>
            <Btn variant="secondary" onClick={() => router.push(`/outage/live/CHI-RUN-001`)}>
              Back to Live
            </Btn>
            <Btn variant="ai" onClick={() => setModal(true)}>
              Begin Reversal
            </Btn>
          </>
        }
        filters={
          <>
            <FilterChip label="Outage ID:" value={OUTAGE_ID} />
            <FilterChip label="Detected:" value="2:43 PM CT" />
            <FilterChip label="Resolved:" value="7:52 PM CT" />
            <FilterChip label="Duration:" value="5h 9m" />
          </>
        }
      />

      <div className="grid grid-cols-5 gap-px bg-[#e3e8ef] border-b border-[#e3e8ef]">
        <Stat k="Gal recovered" v="775,200" valueColor="#137a3f" d="92% of at-risk · target 90%" dTone="up" />
        <Stat k="Margin protected" v="$27,180" valueColor="#137a3f" d="Net of freight uplift" dTone="up" />
        <Stat k="Stockouts" v="0" valueColor="#137a3f" d="Zero outages at retail" dTone="up" />
        <Stat k="Time to first action" v="48 sec" d="Detect → Execute (industry avg ~25 min)" dTone="up" />
        <Stat k="Post-event denials" v="8" valueColor="#b25d00" d="Whiting · likely carrier links" dTone="up" />
      </div>

      <div className="px-6 py-5 space-y-4">
        <div className="rounded-md border border-line bg-violet-50/60 border-l-[3px] flex items-start gap-3 px-4 py-3"
          style={{ borderLeftColor: "var(--color-violet-600)" }}>
          <ArrowLeftRight className="w-4 h-4 text-violet-600 mt-0.5 shrink-0" />
          <div className="min-w-0 flex-1">
            <div className="text-[13.5px] font-semibold text-ink-900">Ready to close out</div>
            <div className="text-[12px] text-ink-500 mt-0.5 leading-relaxed">
              Run the 4-step reversal: attribute lifted volume back to Chicago, restore pre-outage
              locks at Whiting, then send customer and carrier messages. The original allocations
              are restored automatically.
            </div>
          </div>
          <Btn variant="ai" onClick={() => setModal(true)}>
            Begin Reversal
          </Btn>
        </div>

        <DataCard title="Timeline of events">
          <div className="p-[18px] grid grid-cols-[110px_1fr] gap-y-3 text-xs">
            {[
              ["2:43:08 PM", "Outage detected", "23 denied BOLs in 8 min @ BP Chicago · deny codes ZZZ/07"],
              ["2:43:54 PM", "Triage complete", "FOH classified as P1 unplanned outage · 14 consignees identified"],
              ["2:45:30 PM", "Scenarios modeled", "3 candidate diversions ranked by recovery × risk"],
              ["2:47:11 PM", "Operator chose Scenario B", "Mary J. approved · 1 click to Execute"],
              ["2:48:12 PM", "Notifications sent", "14 customers + 9 carriers acknowledged via Email/SMS/S&M"],
              ["2:48:38 PM", "TABS writes started", "42 operations queued"],
              ["2:50:21 PM", "TABS writes complete", "40 success · 2 auto-resolved via GPO creation"],
              ["3:04:00 PM", "First BOL @ Whiting, IN", "BP #4421 loaded 8,400 gal"],
              ["7:52 PM", "Chicago restored", "Terminal back online · ready for reversal"],
            ].map(([t, h, d], i) => (
              <div key={i} className="contents">
                <div className="font-mono text-[11px] text-[#5a6b80] pt-0.5">{t}</div>
                <div>
                  <div className="font-semibold text-[#0d1b2a]">{h}</div>
                  <div className="text-[#5a6b80] text-[11px] mt-0.5">{d}</div>
                </div>
              </div>
            ))}
          </div>
        </DataCard>

        <DataCard title="Per-consignee outcome (sample · 8 of 14)" meta="Sorted by recovery %">
          <table className="w-full text-xs">
            <thead>
              <tr>
                {["CG#", "Consignee", "Tier·Channel", "Planned", "Loaded", "Recovery", "Margin", "Freight Δ", "Service"].map(
                  (h) => (
                    <th
                      key={h}
                      className="text-left px-3.5 py-2.5 bg-[#f7f9fc] text-[#5a6b80] uppercase text-[10px] tracking-wider font-semibold border-b border-[#e3e8ef]"
                    >
                      {h}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {consigneeBreakdown.map((row, i) => (
                <tr key={i} className="hover:bg-[#f9fbfe]">
                  {row.map((cell, j) => (
                    <td key={j} className="px-3.5 py-3 border-b border-[#eef1f5]">
                      {j === 5 ? (
                        <Badge tone={Number.parseInt(cell) >= 95 ? "green" : Number.parseInt(cell) >= 90 ? "blue" : "orange"}>
                          {cell}
                        </Badge>
                      ) : j === 8 ? (
                        <Badge tone={cell === "On-time" ? "green" : "orange"}>{cell}</Badge>
                      ) : j === 0 ? (
                        <span className="font-mono text-[11px]">{cell}</span>
                      ) : (
                        cell
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </DataCard>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white border border-[#e3e8ef] rounded-lg p-[18px]">
            <SectionH>What worked</SectionH>
            <ul className="text-xs text-[#0d1b2a] leading-relaxed list-disc pl-4 space-y-1.5">
              <li>FOH detected outage in &lt; 8 min from first denial — vs. typical 25–30 min manual triage</li>
              <li>Pre-defined &quot;Lose Chicago&quot; playbook constraints made Scenario B model in 12 sec</li>
              <li>Auto-applied allocation locks at Whiting prevented unbranded volume from being claimed</li>
              <li>Carrier dispatch screens updated in real time — zero re-routing calls</li>
            </ul>
          </div>
          <div className="bg-white border border-[#e3e8ef] rounded-lg p-[18px]">
            <SectionH>Recommended improvements</SectionH>
            <ul className="text-xs text-[#0d1b2a] leading-relaxed list-disc pl-4 space-y-1.5">
              <li>Add CG-12442 (Costco Gurnee) to pre-approved GPO list for Whiting — would save 12s next event</li>
              <li>Increase Whiting bay-2 dwell threshold from 10 to 12 min in monitor</li>
              <li>Promote &quot;Lose Chicago + Whiting + Milwaukee split&quot; as primary playbook</li>
            </ul>
          </div>
        </div>
      </div>

      {modal && <ReversalModal onClose={() => setModal(false)} />}
    </AppShell>
  )
}
