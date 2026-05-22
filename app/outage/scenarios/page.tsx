"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { AppShell, Crumb, CrumbSep } from "@/components/shell/app-shell"
import { Badge, Btn, DataCard, FilterChip, PageHeader, SectionH } from "@/components/outage/atoms"
import { VolumeImpactChart } from "@/components/outage/volume-impact-chart"
import { OUTAGE_ID, RUN_ID } from "@/lib/mock-data"
import { Star } from "lucide-react"

type Sc = "playbook" | "a" | "b" | "c"

const scenarios: { id: Sc; title: string; sub: string; rows: [string, string][]; tone?: string }[] = [
  {
    id: "a",
    title: "A · Branded only",
    sub: "Move 9 branded CGs to Whiting, IN. Preserve tier-1 SLAs.",
    rows: [
      ["Gal recovered", "540,000 · 64%"],
      ["Margin protected", "$18,900"],
      ["Freight impact", "+$4,320"],
      ["Risk", "Low"],
    ],
    tone: "green",
  },
  {
    id: "b",
    title: "B · Branded + Unbranded ✨ Recommended",
    sub: "Move all 14 CGs to Whiting, IN. Full coverage, highest recovery.",
    rows: [
      ["Gal recovered", "775,000 · 92%"],
      ["Margin protected", "$27,200"],
      ["Freight impact", "+$6,200"],
      ["Risk", "Med"],
    ],
    tone: "yellow",
  },
  {
    id: "c",
    title: "C · All Gasoline (split)",
    sub: "Split across Whiting, IN, Milwaukee, WI, Kankakee, IL. Max dock throughput.",
    rows: [
      ["Gal recovered", "810,000 · 96%"],
      ["Margin protected", "$28,100"],
      ["Freight impact", "+$9,400"],
      ["Risk", "Med-High"],
    ],
    tone: "orange",
  },
]

function ScenarioCard({
  active,
  onClick,
  children,
  accent = false,
}: {
  active?: boolean
  onClick?: () => void
  children: React.ReactNode
  accent?: boolean
}) {
  return (
    <div
      onClick={onClick}
      className={`border rounded-md p-3 mb-2.5 cursor-pointer transition-all ${
        active
          ? "border-[#0b3d91] bg-[#e6f0ff] shadow-[inset_3px_0_0_#0b3d91]"
          : accent
            ? "border-[#dbe2ec] bg-[#f7f3ff]"
            : "border-[#dbe2ec] bg-[#f9fbfe] hover:border-[#0b3d91] hover:bg-[#f0f6ff]"
      }`}
      style={accent ? { borderLeft: "3px solid #5b21b6" } : undefined}
    >
      {children}
    </div>
  )
}

export default function ScenariosPage() {
  const router = useRouter()
  const [active, setActive] = useState<Sc>("b")
  const [showModal, setShowModal] = useState(false)

  const titleMap: Record<Sc, string> = {
    playbook: 'Volume impact — next 6 hours ("Lose Chicago" Playbook)',
    a: "Volume impact — next 6 hours (Scenario A)",
    b: "Volume impact — next 6 hours (Scenario B)",
    c: "Volume impact — next 6 hours (Scenario C)",
  }

  return (
    <AppShell
      showQueue
      crumbs={
        <>
          <Crumb href="/">Fuel Ops Hub</Crumb>
          <CrumbSep />
          <Crumb href={`/outage/alerts/${OUTAGE_ID}`}>Alerts</Crumb>
          <CrumbSep />
          <Crumb href={`/outage/alerts/${OUTAGE_ID}`}>{OUTAGE_ID}</Crumb>
          <CrumbSep />
          <Crumb active>Scenario Modeler</Crumb>
        </>
      }
    >
      <PageHeader
        title="Scenario Modeler"
        badge={<Badge tone="blue">Chicago, IL · Regular 87, Premium 91 · 14 CGs</Badge>}
        actions={
          <>
            <Btn variant="secondary">Customize</Btn>
            <Btn variant="ai" onClick={() => setShowModal(true)}>
              Execute Scenario B · Write to TABS
            </Btn>
          </>
        }
        filters={
          <>
            <FilterChip label="Alt Terminal:" value="BP Whiting" />
            <FilterChip label="Freight Adj:" value="+$0.008/gal" />
            <FilterChip label="Horizon:" value="Next 6 hrs" />
          </>
        }
      />

      <div className="px-6 py-5">
        <div className="grid grid-cols-[320px_1fr] gap-4">
          <div className="bg-white border border-[#e3e8ef] rounded-lg p-4 max-h-[820px] overflow-y-auto">
            <SectionH>Outage Playbooks · BP Pre-Defined</SectionH>
            <ScenarioCard accent active={active === "playbook"} onClick={() => setActive("playbook")}>
              <div className="text-[13px] font-semibold text-[#5b21b6] mb-1 flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-current" /> &quot;Lose Chicago&quot; · BP Standard Plan
              </div>
              <div className="text-[11px] text-[#5a6b80]">
                Per-marketer split: branded → Whiting (60%) + Milwaukee (40%); unbranded shut off at Whiting via lock.
              </div>
              <div className="flex justify-between mt-2 pt-2 border-t border-dashed border-[#dbe2ec] text-[11px]">
                <span className="text-[#5a6b80]">Last used</span>
                <span className="font-semibold text-[#0d1b2a]">Mar 2026 · 8h outage</span>
              </div>
              <div className="flex justify-between mt-2 text-[11px]">
                <span className="text-[#5a6b80]">Owner</span>
                <span className="font-semibold text-[#0d1b2a]">BP Supply — Chicagoland</span>
              </div>
              <div className="flex justify-between mt-2 text-[11px] items-center">
                <span className="text-[#5a6b80]">One-click execute</span>
                <Badge tone="purple">Skip modeling</Badge>
              </div>
            </ScenarioCard>
            <div className="text-[11px] text-[#5a6b80] mt-1 mb-4 leading-relaxed">Or model from scratch ↓</div>

            <SectionH>Modeled Scenarios</SectionH>
            {scenarios.map((s) => (
              <ScenarioCard key={s.id} active={active === s.id} onClick={() => setActive(s.id)}>
                <div className="text-[13px] font-semibold text-[#0d1b2a] mb-1">{s.title}</div>
                <div className="text-[11px] text-[#5a6b80]">{s.sub}</div>
                {s.rows.map(([k, v], i) => (
                  <div
                    key={i}
                    className={`flex justify-between text-[11px] ${
                      i === 0 ? "mt-2 pt-2 border-t border-dashed border-[#dbe2ec]" : "mt-1.5"
                    }`}
                  >
                    <span className="text-[#5a6b80]">{k}</span>
                    {k === "Risk" ? (
                      <Badge tone={(s.tone as string) || "gray"}>{v}</Badge>
                    ) : (
                      <span className="font-semibold text-[#0d1b2a]">{v}</span>
                    )}
                  </div>
                ))}
              </ScenarioCard>
            ))}

            <SectionH className="mt-5">Constraints</SectionH>
            <div className="text-xs text-[#5a6b80] leading-relaxed">
              · Whiting, IN nozzle capacity 24h: <strong>1.1M gal</strong>
              <br />· Milwaukee, WI throughput headroom: <strong>280K gal</strong>
              <br />· Kankakee, IL throughput headroom: <strong>210K gal</strong>
              <br />· Branded-channel contracts protected
            </div>

            <SectionH className="mt-5">Allocation Locks (auto-applied)</SectionH>
            <div className="text-xs text-[#5a6b80] leading-relaxed">
              At <strong>Whiting</strong> when branded volume arrives:
              <br />· Unbranded rack → <strong>0% (enforced)</strong>
              <br />· Unbranded contract → <strong>100% (enforced)</strong>
              <br />
              <span className="text-[#5b21b6]">Pre-outage state captured for restoration</span>
            </div>
          </div>

          <div>
            <div className="bg-white border border-[#e3e8ef] rounded-lg p-[18px] mb-4 relative">
              <div className="text-sm font-semibold text-[#0d1b2a] mb-3.5 flex items-center justify-between">
                {titleMap[active]}
                <Badge tone="green">+92% recovery</Badge>
              </div>
              <VolumeImpactChart scenario={active} />
            </div>

            <DataCard
              title="Recommendations — Scenario B"
              meta="Each line becomes a TABS Move Allocation on Execute"
              className="mb-4"
            >
              <div className="px-[18px] pb-3 pt-1">
                {[
                  {
                    n: 1,
                    title: "Move branded allocation — 9 CGs · 540K gal → BP Whiting",
                    desc: "BP-branded CGs (9) — across Kroger, Costco, FedEx, Speedway sites · effective 3:00 PM–8:00 PM CT · freight +$0.008/gal",
                  },
                  {
                    n: 2,
                    title: "Move unbranded allocation — 5 CGs · 235K gal → BP Whiting",
                    desc: "7-Eleven (1), Costco (1), independents (3) · effective 3:00 PM–8:00 PM CT · freight +$0.008/gal",
                  },
                  {
                    n: 3,
                    title: "Cancel pending GPO #GPO-882414 for Chicago (Regular 87)",
                    desc: "Prevents duplicate allocation when outage resolves · reversible",
                  },
                  {
                    n: 4,
                    title: "Draft customer messaging — 14 auto-generated emails/SMS",
                    desc: "Queued for your approval after Execute · est. save 2–3 hrs of calls",
                  },
                ].map((r) => (
                  <div
                    key={r.n}
                    className="py-3 border-b border-[#eef1f5] last:border-b-0 flex items-start gap-3"
                  >
                    <div className="w-7 h-7 rounded-full bg-[#e6f0ff] text-[#0b3d91] font-bold flex items-center justify-center text-xs flex-shrink-0">
                      {r.n}
                    </div>
                    <div className="flex-1">
                      <div className="text-[13px] font-semibold text-[#0d1b2a]">{r.title}</div>
                      <div className="text-xs text-[#5a6b80] mt-0.5">{r.desc}</div>
                    </div>
                    <a className="text-xs text-[#0b3d91] font-medium cursor-pointer hover:underline">Edit ▸</a>
                  </div>
                ))}
              </div>
            </DataCard>

            <div className="flex justify-end gap-2">
              <Btn variant="ghost" onClick={() => router.push(`/outage/alerts/${OUTAGE_ID}`)}>
                Cancel
              </Btn>
              <Btn variant="secondary">Save as Draft</Btn>
              <Btn variant="ai" onClick={() => setShowModal(true)}>
                Execute Scenario B · Write to TABS
              </Btn>
            </div>
          </div>
        </div>
      </div>

      {showModal && (
        <div
          className="fixed inset-0 z-[9998] bg-black/40 flex items-start justify-center pt-24"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-white rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.12)] max-w-[540px] w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[#e3e8ef]">
              <div className="text-base font-bold text-[#0d1b2a]">Send Outage Notification?</div>
            </div>
            <div className="px-5 py-5">
              <p className="text-[13px] text-[#5a6b80] mb-3.5">
                Acknowledge the outage to customers and carriers <em>before</em> allocation writes complete. This sets
                expectations and gets ahead of inbound calls.
              </p>
              <div className="bg-[#f7f9fc] border border-[#e3e8ef] rounded-lg p-3.5 text-xs text-[#0d1b2a] leading-relaxed mb-2.5">
                <strong>Customer message (Email/SMS):</strong>
                <br />
                &quot;[Customer], we are aware of the outage at <strong>BP Chicago Terminal</strong> and have begun
                monitoring. We are diverting your remaining allocation to <strong>Whiting, IN</strong>. We will keep you
                updated on resolution.&quot;
              </div>
              <div className="bg-[#f7f9fc] border border-[#e3e8ef] rounded-lg p-3.5 text-xs text-[#0d1b2a] leading-relaxed">
                <strong>Carrier dispatch message (via S&amp;M):</strong>
                <br />
                &quot;Diversion notice: Chicago is offline. Branded BOLs route to Whiting, IN; prioritize low-stores.
                Tandem dispatch screens updated.&quot;
              </div>
              <div className="mt-3 text-xs text-[#5a6b80]">
                <strong>Recipients:</strong> 14 consignees (9 branded + 5 unbranded) · 9 carriers via S&amp;M
                <br />
                <strong>Channels:</strong> Email (12), SMS+Email (2), S&amp;M dispatch feed (carriers)
              </div>
            </div>
            <div className="px-5 py-3.5 border-t border-[#e3e8ef] flex justify-end gap-2.5">
              <Btn
                variant="ghost"
                onClick={() => {
                  setShowModal(false)
                  router.push(`/outage/execute/${RUN_ID}`)
                }}
              >
                Skip — Execute Only
              </Btn>
              <Btn
                variant="ai"
                onClick={() => {
                  setShowModal(false)
                  router.push(`/outage/execute/${RUN_ID}`)
                }}
              >
                Send &amp; Execute
              </Btn>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  )
}
