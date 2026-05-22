"use client"

import { useRouter } from "next/navigation"
import { AppShell, Crumb, CrumbSep } from "@/components/shell/app-shell"
import {
  Badge,
  Btn,
  Callout,
  DataCard,
  Dot,
  FilterChip,
  PageHeader,
  Stat,
} from "@/components/outage/atoms"
import { LiveVolumeChart } from "@/components/outage/live-volume-chart"
import { liveLoadingRows, OUTAGE_ID, RUN_ID } from "@/lib/mock-data"
import { CheckCircle2, Sparkles, AlertTriangle } from "lucide-react"
import Link from "next/link"

export default function LivePage() {
  const router = useRouter()

  return (
    <AppShell
      crumbs={
        <>
          <Crumb href="/">Fuel Ops Hub</Crumb>
          <CrumbSep />
          <Crumb href={`/outage/alerts/${OUTAGE_ID}`}>Alerts</Crumb>
          <CrumbSep />
          <Crumb href={`/outage/alerts/${OUTAGE_ID}`}>OUT-...001</Crumb>
          <CrumbSep />
          <Crumb active>Live Volume Dashboard</Crumb>
        </>
      }
    >
      <PageHeader
        title="Live volume — Chicago outage response"
        badge={
          <Badge tone="orange">
            <Dot tone="orange" />
            Outage in progress
          </Badge>
        }
        actions={
          <>
            <Btn variant="secondary">Export Snapshot</Btn>
            <Btn variant="ai" onClick={() => router.push(`/outage/resolve/${RUN_ID}`)}>
              View Post-Outage Report →
            </Btn>
          </>
        }
        filters={
          <>
            <FilterChip label="Refresh:" value="Live · 5s" />
            <FilterChip label="View:" value="By Terminal" />
            <FilterChip label="Window:" value="Last 90 min" />
          </>
        }
      />

      <div className="grid grid-cols-5 gap-px bg-[#e3e8ef] border-b border-[#e3e8ef]">
        <Stat k="Loaded (since execute)" v="612,300" valueColor="#137a3f" d="73% of expected · on pace" dTone="up" />
        <Stat k="BOLs Issued" v="58" d="vs. 0 in prior 8 min" dTone="up" />
        <Stat k="Truck Dwell @ Whiting, IN" v="11.2 min" d="+2.1 min vs. 7-day avg" dTone="down" />
        <Stat k="Spot-Lift Conversion" v="4 / 14" valueColor="#137a3f" d="Mt Vernon, IN backfill captured" />
        <Stat k="Confidence vs. Plan" v="94%" valueColor="#137a3f" d="Within target band" />
      </div>

      <div className="px-6 py-5 space-y-4">
        <DataCard
          title="Volume curve — planned vs actual"
          right={
            <Badge tone="green">
              <Dot tone="green" />
              Tracking +92% recovery
            </Badge>
          }
        >
          <div className="p-[18px]">
            <LiveVolumeChart />
          </div>
        </DataCard>

        <DataCard title="Loading by consignee · live" meta="Auto-refresh every 5s · sort by recovery">
          <table className="w-full text-xs">
            <thead>
              <tr>
                {[
                  "CG#",
                  "Consignee",
                  "Terminal",
                  "Product",
                  "Planned",
                  "Loaded",
                  "Recovery %",
                  "Last BOL",
                  "Status",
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
              {liveLoadingRows.map((r) => (
                <tr key={r.cg} className="hover:bg-[#f9fbfe]">
                  <td className="px-3.5 py-3 border-b border-[#eef1f5] font-mono text-[11px]">{r.cg}</td>
                  <td className="px-3.5 py-3 border-b border-[#eef1f5]">{r.name}</td>
                  <td className="px-3.5 py-3 border-b border-[#eef1f5]">{r.terminal}</td>
                  <td className="px-3.5 py-3 border-b border-[#eef1f5]">{r.product}</td>
                  <td className="px-3.5 py-3 border-b border-[#eef1f5]">{r.planned.toLocaleString()}</td>
                  <td className="px-3.5 py-3 border-b border-[#eef1f5]">
                    <strong>{r.loaded.toLocaleString()}</strong>
                  </td>
                  <td className="px-3.5 py-3 border-b border-[#eef1f5]">
                    <Badge tone={r.recovery >= 95 ? "green" : r.recovery >= 85 ? "blue" : "orange"}>
                      {r.recovery}%
                    </Badge>
                  </td>
                  <td className="px-3.5 py-3 border-b border-[#eef1f5]">{r.lastBol}</td>
                  <td className="px-3.5 py-3 border-b border-[#eef1f5]">
                    <Badge tone={r.statusTone as "green" | "orange" | "blue"}>
                      <Dot tone={r.statusTone as "green" | "orange" | "blue"} />
                      {r.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </DataCard>

        <div className="grid grid-cols-2 gap-4">
          <Callout
            tone="green"
            icon={<CheckCircle2 className="w-4 h-4" />}
            t="FOH outcome — so far"
            v="$24,180 margin protected · 612K gal recovered"
            d="92% of at-risk gallons rerouted within 4 min of execute. 0 stockouts so far."
          />
          <Callout
            icon={<Sparkles className="w-4 h-4" />}
            t="Spot lift opportunity"
            v="Mt Vernon, IN — 4 unbranded CGs filled at +$0.012/gal"
            d="FOH detected open spot bids and captured them automatically · +$1,840 incremental"
          />
        </div>

        {/* Bridge callout — non-blocking, conversational hand-off to Denied Authorizations */}
        <div
          className="rounded-md border border-line bg-violet-50/60 border-l-[3px] flex items-start gap-3 px-4 py-3"
          style={{ borderLeftColor: "var(--color-violet-600)" }}
        >
          <AlertTriangle className="w-4 h-4 text-violet-600 mt-0.5 shrink-0" />
          <div className="min-w-0 flex-1">
            <div className="text-[13.5px] font-semibold text-ink-900">
              8 post-execution denials at Whiting
            </div>
            <div className="text-[12px] text-ink-500 mt-0.5 leading-relaxed">
              Likely cause: carrier links not yet propagated to the diverted terminals. These can be
              cleared in 28 seconds via Pre-Flight Check, or in one bulk action via Bulk Diagnose.
            </div>
          </div>
          <Link
            href={`/denials/customers?outageRun=${OUTAGE_ID}&unresolved=true`}
            className="shrink-0 inline-flex items-center h-7 px-2.5 rounded-md text-[11.5px] font-medium text-violet-600 hover:bg-violet-50 hover:text-violet-600 border border-transparent hover:border-violet-50 transition-colors"
          >
            View in Denied Authorizations →
          </Link>
        </div>
      </div>
    </AppShell>
  )
}
