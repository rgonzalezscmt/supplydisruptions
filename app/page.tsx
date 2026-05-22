"use client"

import { useRouter } from "next/navigation"
import { AppShell, Crumb } from "@/components/shell/app-shell"
import { Badge, Banner, Btn, Callout, DataCard, FilterChip, PageHeader, Stat } from "@/components/outage/atoms"
import { OUTAGE_ID } from "@/lib/mock-data"
import { useOutageResolved } from "@/lib/stores/denials-store"
import { Zap, DollarSign, TriangleAlert, CheckCircle2 } from "lucide-react"

export default function HomePage() {
  const router = useRouter()
  const resolved = useOutageResolved()
  const alertHref = `/outage/alerts/${OUTAGE_ID}`

  const td = "px-3.5 py-3 border-b border-[#eef1f5]"
  const th =
    "text-left px-3.5 py-2.5 bg-[#f7f9fc] text-[#5a6b80] uppercase text-[10px] tracking-wider font-semibold border-b border-[#e3e8ef]"

  return (
    <AppShell crumbs={<Crumb active>Fuel Ops Hub</Crumb>}>
      <PageHeader
        title="Good afternoon, Mary"
        actions={
          <>
            <Btn variant="secondary">Export</Btn>
            <Btn variant="ai" onClick={() => router.push(alertHref)}>
              Ask FOH Agent
            </Btn>
          </>
        }
        filters={
          <>
            <FilterChip label="Region:" value="North America" />
            <FilterChip label="Channel:" value="All (Branded + Unbranded)" />
            <FilterChip label="Window:" value="Today" />
          </>
        }
      />

      <div className="px-6 pt-4">
        {resolved ? (
          <Banner
            tone="ok"
            icon={<CheckCircle2 className="w-4 h-4" />}
            title="Chicago outage resolved at 7:52 PM CT —"
            time="closed by Mary J."
            onClick={() =>
              router.push(`/denials/customers?outageRun=${OUTAGE_ID}`)
            }
          >
            14 consignees served · 775K gal recovered · 8 post-event denials open at Whiting. Click to review.
          </Banner>
        ) : (
          <Banner
            tone="critical"
            icon={<TriangleAlert className="w-4 h-4" />}
            title="BP Chicago Terminal — Outage Detected"
            time="2:43 PM CT"
            onClick={() => router.push(alertHref)}
          >
            14 consignees affected · 842K gal at risk over the next 6 hours · First denial 3 min ago. Click to open alert.
          </Banner>
        )}
      </div>

      <div className="grid grid-cols-5 gap-px bg-[#e3e8ef] border-b border-[#e3e8ef] mt-4">
        <Stat k="Active Outages" v={resolved ? "0" : "1"} d={resolved ? "Resolved 7:52 PM" : "▲ vs. 0 at 9 AM"} dTone={resolved ? "down" : "up"} />
        <Stat k="Affected Consignees" v="14" d="Branded: 9 · Unbranded: 5" />
        <Stat k="Gallons at Risk (24h)" v="842,500" d="~$29.5K margin" dTone="up" />
        <Stat k="Allocations Loaded Today" v="96.1%" d="▼ 2.3% vs. plan" dTone="down" />
        <Stat k="Open FOH Actions" v={resolved ? "1" : "3"} d={resolved ? "8 post-event denials" : "2 need approval"} />
      </div>

      <div className="px-6 py-5 space-y-4">
        <DataCard title="Priority queue" meta="FOH agent ranked by gallons-at-risk × customer tier">
          <table className="w-full text-xs">
            <thead>
              <tr>
                {["Priority", "Event", "Terminal", "Product", "Consignees", "Gal @ Risk", "Status", "Action"].map(
                  (h) => (
                    <th key={h} className={th}>
                      {h}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              <tr className="bg-[#e6f0ff] cursor-pointer hover:bg-[#dbe8ff]" onClick={() => router.push(alertHref)}>
                <td className={td}>
                  <Badge tone={resolved ? "green" : "red"}>{resolved ? "RES" : "P1"}</Badge>
                </td>
                <td className={td}>
                  <strong>{resolved ? "Outage — Resolved" : "Outage — Unplanned"}</strong>
                  <br />
                  <span className="text-[#5a6b80] text-[11px]">BP Chicago Terminal #08712</span>
                </td>
                <td className={td}>CHICAGO, IL</td>
                <td className={td}>Regular 87, Premium 91</td>
                <td className={td}>14</td>
                <td className={td}>
                  <strong>842,500</strong>
                </td>
                <td className={td}>
                  <Badge tone={resolved ? "green" : "orange"}>{resolved ? "Resolved" : "Awaiting triage"}</Badge>
                </td>
                <td className={td}>
                  <Btn
                    variant="ai"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation()
                      router.push(alertHref)
                    }}
                  >
                    {resolved ? "Review" : "Take Action"}
                  </Btn>
                </td>
              </tr>
              <tr className="hover:bg-[#f9fbfe] cursor-pointer">
                <td className={td}>
                  <Badge tone="yellow">P3</Badge>
                </td>
                <td className={td}>Pending GPO change</td>
                <td className={td}>HOUSTON, TX</td>
                <td className={td}>DSL</td>
                <td className={td}>3</td>
                <td className={td}>48,200</td>
                <td className={td}>
                  <Badge tone="blue">Queued</Badge>
                </td>
                <td className={td}>
                  <a className="text-[#0b3d91] font-semibold cursor-pointer">Review</a>
                </td>
              </tr>
              <tr className="hover:bg-[#f9fbfe] cursor-pointer">
                <td className="px-3.5 py-3">
                  <Badge tone="gray">P4</Badge>
                </td>
                <td className="px-3.5 py-3">Master data gap — missing CG</td>
                <td className="px-3.5 py-3">RENO, NV</td>
                <td className="px-3.5 py-3">E10</td>
                <td className="px-3.5 py-3">1</td>
                <td className="px-3.5 py-3">12,000</td>
                <td className="px-3.5 py-3">
                  <Badge tone="gray">Low</Badge>
                </td>
                <td className="px-3.5 py-3">
                  <a className="text-[#0b3d91] font-semibold cursor-pointer">View</a>
                </td>
              </tr>
            </tbody>
          </table>
        </DataCard>

        <div className="grid grid-cols-2 gap-4">
          <Callout
            icon={<Zap className="w-4 h-4" />}
            t="FOH Agent Next Action"
            v={resolved ? "Resolve 8 post-event denials at Whiting" : "Model 3 move-allocation scenarios for Chicago outage"}
            d={
              resolved
                ? "Likely carrier-link propagation · Bulk Diagnose can clear all 8 in one action"
                : "Ready in ~45 sec · Expected recovery: 92% of at-risk gallons"
            }
            onClick={() =>
              resolved ? router.push(`/denials/customers?outageRun=${OUTAGE_ID}`) : router.push("/outage/scenarios")
            }
          />
          <Callout
            tone="green"
            icon={<DollarSign className="w-4 h-4" />}
            t="Estimated Margin Protected (MTD)"
            v={resolved ? "$440,060" : "$412,880"}
            d={resolved ? "Includes today's Chicago response: $27,180" : "Across 6 events auto-resolved by FOH"}
          />
        </div>
      </div>
    </AppShell>
  )
}
