"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { AppShell, Crumb, CrumbSep } from "@/components/shell/app-shell"
import {
  Badge,
  Btn,
  Callout,
  DataCard,
  Dot,
  FilterChip,
  PageHeader,
  Progress,
  Stat,
  Tabs,
} from "@/components/outage/atoms"
import { executionRows, OUTAGE_ID, RUN_ID } from "@/lib/mock-data"
import { AlertTriangle, Clock, Pause, RotateCcw } from "lucide-react"

function StatusBadge({ status }: { status: string }) {
  if (status === "success")
    return (
      <Badge tone="green">
        <Dot tone="green" />
        Success
      </Badge>
    )
  if (status === "in_flight")
    return (
      <Badge tone="orange">
        <Dot tone="orange" />
        In-flight
      </Badge>
    )
  if (status === "retry")
    return (
      <Badge tone="red">
        <Dot tone="red" />
        Retry 1/3
      </Badge>
    )
  return (
    <Badge tone="gray">
      <Dot tone="gray" />
      Queued
    </Badge>
  )
}

export default function ExecutePage() {
  const router = useRouter()
  const [tab, setTab] = useState(0)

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
          <Crumb href={`/outage/scenarios`}>Execute</Crumb>
          <CrumbSep />
          <Crumb active>Monitor</Crumb>
        </>
      }
    >
      <PageHeader
        title="TABS Execution Monitor"
        badge={<Badge tone="blue">EXE-52044 · Scenario B</Badge>}
        actions={
          <Btn variant="ai" onClick={() => router.push(`/outage/live/${RUN_ID}`)}>
            View Live Dashboard →
          </Btn>
        }
        filters={
          <>
            <FilterChip label="Started:" value="2:48:12 PM CT" />
            <FilterChip label="Operations:" value="42 writes" />
            <FilterChip label="Target:" value="TABS Production · us-east-1" />
          </>
        }
      />

      <div className="px-6 pt-3">
        <div className="bg-[#f0f6ff] border border-[#b3d4ff] rounded-lg px-[18px] py-3 flex gap-6 items-center text-xs flex-wrap">
          <div>
            <span className="text-[#5a6b80]">Scenario:</span> <strong>B · Branded + Unbranded</strong>
          </div>
          <div>
            <span className="text-[#5a6b80]">Target:</span> <strong>Whiting, IN</strong>
          </div>
          <div>
            <span className="text-[#5a6b80]">CGs:</span> <strong>14</strong>
          </div>
          <div>
            <span className="text-[#5a6b80]">Est. Recovery:</span> <strong>775K gal (92%)</strong>
          </div>
          <div>
            <span className="text-[#5a6b80]">Margin:</span> <strong>$27,200</strong>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-px bg-[#e3e8ef] border-b border-[#e3e8ef] mt-4">
        <Stat k="Completed" v="34 / 42" valueColor="#137a3f">
          <div className="mt-2">
            <Progress value={81} tone="green" />
          </div>
        </Stat>
        <Stat k="In-Flight" v="5" valueColor="#b25d00" d="Avg 2.1 sec/write" />
        <Stat k="Failed · Retrying" v="2" valueColor="#c1272d" d="Backoff 3s / 9s" dTone="up" />
        <Stat k="Queued" v="1" valueColor="#5a6b80" d="Awaiting upstream" />
        <Stat k="Rollback Available" v="✓ Yes" valueColor="#137a3f" d="Snapshot T-2s" />
      </div>

      <Tabs tabs={["Writes (42)", "Payload JSON", "Deny Codes", "Audit Log"]} active={tab} onChange={setTab} />

      <div className="px-6 py-5 space-y-4">
        <DataCard
          title="Per-row write status · Consignee × Product × Channel"
          right={
            <div className="flex gap-2 items-center">
              <Btn variant="secondary" size="sm">
                <Pause className="w-3 h-3" /> Pause All
              </Btn>
              <Btn variant="danger" size="sm">
                <RotateCcw className="w-3 h-3" /> Rollback All
              </Btn>
            </div>
          }
        >
          <table className="w-full text-xs">
            <thead>
              <tr>
                {[
                  "#",
                  "CG#",
                  "Consignee",
                  "Product",
                  "Channel",
                  "From Terminal",
                  "To Terminal",
                  "Gal",
                  "Status",
                  "Latency",
                  "Deny",
                  "Actions",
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
              {executionRows.map((r) => (
                <tr key={r.seq} className="hover:bg-[#f9fbfe]">
                  <td className="px-3.5 py-3 border-b border-[#eef1f5] font-mono text-[11px]">
                    {String(r.seq).padStart(2, "0")}
                  </td>
                  <td className="px-3.5 py-3 border-b border-[#eef1f5] font-mono text-[11px]">{r.cg}</td>
                  <td className="px-3.5 py-3 border-b border-[#eef1f5]">{r.consignee}</td>
                  <td className="px-3.5 py-3 border-b border-[#eef1f5]">{r.product}</td>
                  <td className="px-3.5 py-3 border-b border-[#eef1f5]">{r.channel}</td>
                  <td className="px-3.5 py-3 border-b border-[#eef1f5]">{r.from}</td>
                  <td className="px-3.5 py-3 border-b border-[#eef1f5]">{r.to}</td>
                  <td className="px-3.5 py-3 border-b border-[#eef1f5]">{r.gal.toLocaleString()}</td>
                  <td className="px-3.5 py-3 border-b border-[#eef1f5]">
                    <StatusBadge status={r.status} />
                  </td>
                  <td className="px-3.5 py-3 border-b border-[#eef1f5]">{r.latency}</td>
                  <td className="px-3.5 py-3 border-b border-[#eef1f5] font-mono text-[11px]">{r.deny}</td>
                  <td className="px-3.5 py-3 border-b border-[#eef1f5]">
                    {r.status === "queued" ? (
                      <span className="text-[#8897ad] text-[10px]">—</span>
                    ) : r.status === "in_flight" ? (
                      <Btn variant="secondary" size="xs">
                        Pause
                      </Btn>
                    ) : r.status === "success" ? (
                      <Btn variant="ghost" size="xs" disabled>
                        Rollback
                      </Btn>
                    ) : (
                      <Btn variant="secondary" size="xs">
                        Rollback
                      </Btn>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </DataCard>

        <div className="grid grid-cols-2 gap-4">
          <Callout
            icon={<AlertTriangle className="w-4 h-4" />}
            t="2 retries · Deny Code 05"
            v="CG-11823 — missing Pre-Approved GPO for Whiting, IN"
            d="FOH will auto-create GPO and retry · resolution ETA 12s · confidence 94%"
          />
          <Callout
            tone="green"
            icon={<Clock className="w-4 h-4" />}
            t="End-to-end SLA"
            v="On track · 1 min 38 sec"
            d={
              <>
                Target &lt; 2 min. 775K gal rerouted when complete. <strong>View Live Dashboard →</strong>
              </>
            }
            onClick={() => router.push(`/outage/live/${RUN_ID}`)}
          />
        </div>
      </div>
    </AppShell>
  )
}
