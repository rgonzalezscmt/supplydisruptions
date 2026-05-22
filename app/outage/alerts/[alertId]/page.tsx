"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { AppShell, Crumb, CrumbSep } from "@/components/shell/app-shell"
import {
  Badge,
  Btn,
  Callout,
  DataCard,
  FilterChip,
  PageHeader,
  Stat,
  Tabs,
} from "@/components/outage/atoms"
import { consignees, OUTAGE_ID, RUN_ID } from "@/lib/mock-data"
import { Check, Zap } from "lucide-react"

export default function AlertDetailPage() {
  const router = useRouter()
  const [tab, setTab] = useState(0)

  return (
    <AppShell
      crumbs={
        <>
          <Crumb href="/">Fuel Ops Hub</Crumb>
          <CrumbSep />
          <Crumb>Alerts</Crumb>
          <CrumbSep />
          <Crumb active>{OUTAGE_ID} · BP Chicago Terminal</Crumb>
        </>
      }
    >
      <PageHeader
        title={<>Terminal Outage — Chicago, IL</>}
        badge={<Badge tone="red">P1 · UNPLANNED</Badge>}
        actions={
          <>
            <Btn variant="secondary">Snooze</Btn>
            <Btn variant="secondary">Escalate</Btn>
            <Btn variant="ai" onClick={() => router.push(`/outage/scenarios`)}>
              Take Action · Model Scenarios
            </Btn>
          </>
        }
        filters={
          <>
            <FilterChip label="Terminal:" value="BP Chicago #08712" />
            <FilterChip label="Products:" value="Regular 87, Premium 91" />
            <FilterChip label="Channel:" value="Branded + Unbranded" />
            <FilterChip label="Detected:" value="2:43 PM CT" />
            <FilterChip label="Est. Duration:" value="5–6 hrs" />
          </>
        }
      />

      <div className="grid grid-cols-5 gap-px bg-[#e3e8ef] border-b border-[#e3e8ef]">
        <Stat k="Deny Codes Seen" v={<span className="font-mono">ZZZ · 07</span>} d="Terminal-offline, no allocation" />
        <Stat k="BOL Attempts Denied" v="23" d="Last 8 min" dTone="up" />
        <Stat k="Consignees Affected" v="14" d="9 branded, 5 unbranded" />
        <Stat k="Gal @ Risk (remaining day)" v="842,500" d="$29.5K margin" dTone="up" />
        <Stat k="Nearest Alt Terminals" v="3" d="Whiting, Milwaukee, Kankakee" dTone="down" />
      </div>

      <Tabs
        tabs={["Overview", "Affected Consignees (14)", "Denied BOLs (23)", "Timeline", "Related Allocations"]}
        active={tab}
        onChange={setTab}
      />

      <div className="px-6 py-5 space-y-4">
        <DataCard
          title="Affected consignees"
          meta={
            <>
              Sort: <strong>Gallons at risk ▾</strong> · 14 rows
            </>
          }
        >
          <table className="w-full text-xs">
            <thead>
              <tr>
                {[
                  "CG#",
                  "Consignee",
                  "Tier",
                  "Channel",
                  "Product",
                  "Planned Gal (24h)",
                  "Loaded So Far",
                  "Gap",
                  "Deny Code",
                  "Alt Avail.",
                ].map((h) => (
                  <th
                    key={h}
                    className="text-left px-3.5 py-2.5 bg-[#f7f9fc] text-[#5a6b80] uppercase text-[10px] tracking-wider font-semibold border-b border-[#e3e8ef]"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {consignees.map((c) => (
                <tr key={c.cg} className="hover:bg-[#f9fbfe]">
                  <td className="px-3.5 py-3 border-b border-[#eef1f5] font-mono text-[11px]">{c.cg}</td>
                  <td className="px-3.5 py-3 border-b border-[#eef1f5]">{c.name}</td>
                  <td className="px-3.5 py-3 border-b border-[#eef1f5]">
                    <Badge tone={c.tier === "T1" ? "purple" : "yellow"}>{c.tier}</Badge>
                  </td>
                  <td className="px-3.5 py-3 border-b border-[#eef1f5]">
                    <Badge tone={c.channel === "Branded" ? "blue" : "gray"}>{c.channel}</Badge>
                  </td>
                  <td className="px-3.5 py-3 border-b border-[#eef1f5]">{c.products}</td>
                  <td className="px-3.5 py-3 border-b border-[#eef1f5]">{c.planned.toLocaleString()}</td>
                  <td className="px-3.5 py-3 border-b border-[#eef1f5]">{c.loaded.toLocaleString()}</td>
                  <td className="px-3.5 py-3 border-b border-[#eef1f5]">
                    <strong>{c.gap.toLocaleString()}</strong>
                  </td>
                  <td className="px-3.5 py-3 border-b border-[#eef1f5] font-mono text-[11px]">{c.deny}</td>
                  <td className="px-3.5 py-3 border-b border-[#eef1f5]">
                    <Badge tone={c.alt === "Partial" ? "orange" : "green"}>{c.alt}</Badge>
                  </td>
                </tr>
              ))}
              <tr>
                <td colSpan={10} className="text-center text-[#5a6b80] italic px-3.5 py-3">
                  + 7 more consignees · 447,000 gal gap
                </td>
              </tr>
            </tbody>
          </table>
        </DataCard>

        <div className="grid grid-cols-2 gap-4">
          <Callout
            icon={<Zap className="w-4 h-4" />}
            t="FOH Agent Recommendation"
            v="3 move-allocation scenarios ready"
            d={
              <>
                Best recovery: <strong>Scenario B</strong> (Branded + Unbranded to Whiting, IN) · 92% gal recovery ·
                $27.2K margin preserved
              </>
            }
            onClick={() => router.push(`/outage/scenarios`)}
          />
          <Callout
            tone="green"
            icon={<Check className="w-4 h-4" />}
            t="Auto-detected signals"
            v="Terminal offline · No allocation"
            d="23 denied BOLs in 8 min matched pattern · Confidence 96%"
          />
        </div>
      </div>
    </AppShell>
  )
}
