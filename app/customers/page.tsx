"use client"

import { useState } from "react"
import { AppShell, Crumb, CrumbSep } from "@/components/shell/app-shell"
import {
  Badge,
  Btn,
  DataCard,
  FilterChip,
  PageHeader,
  SectionH,
} from "@/components/outage/atoms"
import { OUTAGE_ID, RUN_ID } from "@/lib/mock-data"

type MsgStatus = "review" | "approved" | "flag"
type MsgRow = {
  id: string
  consignee: string
  channel: "Email" | "SMS+Email" | "SMS"
  draft: string
  status: MsgStatus
  defaultChecked: boolean
}

const messages: MsgRow[] = [
  {
    id: "m1",
    consignee: "BP #4412",
    channel: "Email",
    draft:
      '"Chicago is back online. Tonight\'s remaining allocation (19.8K gal Regular 87) restores at Chicago at 8 PM. Your BOLs at Whiting, IN are unchanged."',
    status: "review",
    defaultChecked: true,
  },
  {
    id: "m2",
    consignee: "BP #3291",
    channel: "Email",
    draft:
      '"Chicago is back online. 18.2K gal Regular 87 restores at Chicago at 8 PM. No action needed."',
    status: "review",
    defaultChecked: true,
  },
  {
    id: "m3",
    consignee: "BP #22180",
    channel: "SMS+Email",
    draft:
      '"Chicago online. Your remaining Regular 87 allocation restores 8 PM. Thanks for your patience."',
    status: "review",
    defaultChecked: true,
  },
  {
    id: "m4",
    consignee: "7-Eleven #31005",
    channel: "Email",
    draft: '"Service restored at Chicago. Tonight\'s remaining allocation is back."',
    status: "approved",
    defaultChecked: true,
  },
  {
    id: "m5",
    consignee: "Costco #77821",
    channel: "Email",
    draft:
      '"Chicago online. Costco carrier: recommend pausing Whiting, IN pickups after 8:15 PM."',
    status: "flag",
    defaultChecked: false,
  },
]

const statusBadge: Record<MsgStatus, { tone: "yellow" | "green" | "orange"; label: string }> = {
  review: { tone: "yellow", label: "Review" },
  approved: { tone: "green", label: "Approved" },
  flag: { tone: "orange", label: "Needs review · pacing flag" },
}

export default function MergeBackPage() {
  const [checked, setChecked] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(messages.map((m) => [m.id, m.defaultChecked])),
  )

  const toggle = (id: string) =>
    setChecked((s) => ({ ...s, [id]: !s[id] }))

  return (
    <AppShell
      crumbs={
        <>
          <Crumb href="/">Fuel Ops Hub</Crumb>
          <CrumbSep />
          <Crumb href={`/outage/alerts/${OUTAGE_ID}`}>Alerts</Crumb>
          <CrumbSep />
          <Crumb href={`/outage/alerts/${OUTAGE_ID}`}>OUT-…001</Crumb>
          <CrumbSep />
          <Crumb>End-of-Outage</Crumb>
        </>
      }
    >
      <PageHeader
        title="End-of-Outage · Merge Back"
        subtitle="CHICAGO BACK ONLINE · 7:52 PM CT"
        actions={
          <>
            <Btn variant="secondary">Defer 30 min</Btn>
            <Btn variant="ai">Execute Reverse Move + Send All</Btn>
          </>
        }
        filters={
          <>
            <FilterChip label="Event:" value="OUT-2026-04-15-001" />
            <FilterChip label="Duration:" value="5 hr 9 min" />
            <FilterChip label="Gal diverted:" value="775,000" />
            <FilterChip label="Margin protected:" value="$27,200" />
          </>
        }
      />

      <div className="px-6 py-5">
        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-5 items-start">
          {/* LEFT — Reverse Move Allocation Preview */}
          <DataCard
            title="Reverse Move Allocation · Preview"
            right={
              <Badge tone="blue" className="!h-[22px] !px-2 whitespace-nowrap">
                14 CGs · 2 products · 2 channels
              </Badge>
            }
          >
            <div className="p-4 space-y-5">
              <section>
                <SectionH>Part 1 · Volume attribution (Whiting → Chicago)</SectionH>
                <KvRows
                  rows={[
                    {
                      k: "Lifted at Whiting during outage",
                      v: (
                        <>
                          <span className="font-semibold">512,800 gal</span>
                          <span className="text-ink-400"> (66% of 775K moved)</span>
                        </>
                      ),
                    },
                    {
                      k: "Action",
                      v: (
                        <>
                          Add <span className="font-semibold">512,800 gal</span> lifted to original
                          Chicago allocations <span className="text-ink-400">(per CG)</span>
                        </>
                      ),
                    },
                    {
                      k: "Un-lifted residual",
                      v: (
                        <>
                          <span className="font-semibold">262,200 gal</span> — remove from Whiting
                          allocations{" "}
                          <span className="text-ink-400">(no double-count)</span>
                        </>
                      ),
                    },
                  ]}
                />
              </section>

              <div className="border-t border-line" />

              <section>
                <SectionH>Part 2 · Allocation lock &amp; GPO cleanup</SectionH>
                <KvRows
                  rows={[
                    {
                      k: "Restore Whiting locks",
                      v: (
                        <div className="space-y-1">
                          <div>
                            Unbranded rack <span className="text-ink-400">0%</span> →{" "}
                            <span className="font-semibold">150% (pre-outage)</span>
                          </div>
                          <div>
                            Unbranded contract <span className="text-ink-400">100%</span> →{" "}
                            <span className="font-semibold">100% (pre-outage)</span>
                          </div>
                        </div>
                      ),
                    },
                    {
                      k: "Cancel emergency GPOs",
                      v: (
                        <>
                          <span className="font-semibold">3</span> emergency GPOs
                        </>
                      ),
                    },
                  ]}
                />
              </section>
            </div>
          </DataCard>

          {/* RIGHT — Messaging queue + KPI cards */}
          <div className="space-y-5">
            <DataCard
              title="Customer messaging queue"
              right={
                <div className="text-[11.5px] text-ink-400">
                  Auto-drafted · approve to send ·{" "}
                  <span className="text-ink-700 font-medium">~2.5 hrs of manual calls saved</span>
                </div>
              }
            >
              <div className="overflow-x-auto">
                <table className="w-full text-[12.5px]">
                  <thead>
                    <tr className="text-left text-[10.5px] uppercase tracking-[0.06em] text-ink-400 font-semibold border-b border-line">
                      <th className="w-10 py-2.5 pl-4"></th>
                      <th className="py-2.5 pr-4 font-semibold">Consignee</th>
                      <th className="py-2.5 pr-4 font-semibold">Channel</th>
                      <th className="py-2.5 pr-4 font-semibold">Draft preview</th>
                      <th className="py-2.5 pr-4 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {messages.map((m) => {
                      const sb = statusBadge[m.status]
                      return (
                        <tr
                          key={m.id}
                          className="border-b border-line last:border-b-0 align-top hover:bg-surface-muted transition-colors"
                        >
                          <td className="py-3 pl-4">
                            <input
                              type="checkbox"
                              checked={!!checked[m.id]}
                              onChange={() => toggle(m.id)}
                              className="w-[15px] h-[15px] rounded border-line accent-[var(--color-brand-600)] cursor-pointer mt-0.5"
                              aria-label={`Approve message for ${m.consignee}`}
                            />
                          </td>
                          <td className="py-3 pr-4 font-medium text-ink-900 whitespace-nowrap">
                            {m.consignee}
                          </td>
                          <td className="py-3 pr-4 whitespace-nowrap">
                            <Badge tone={m.channel === "SMS+Email" ? "purple" : "blue"}>
                              {m.channel}
                            </Badge>
                          </td>
                          <td className="py-3 pr-4 text-ink-700 max-w-[520px]">{m.draft}</td>
                          <td className="py-3 pr-4 whitespace-nowrap">
                            <Badge tone={sb.tone}>{sb.label}</Badge>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
              <div className="px-4 py-2.5 text-center text-[11.5px] italic text-ink-400 border-t border-line">
                + 9 more consignees
              </div>
            </DataCard>

          </div>
        </div>
      </div>
    </AppShell>
  )
}

/* ---------- Local helpers ---------- */
function KvRows({
  rows,
}: {
  rows: { k: React.ReactNode; v: React.ReactNode }[]
}) {
  return (
    <div className="grid grid-cols-[150px_1fr] gap-x-4 gap-y-3 text-[12.5px]">
      {rows.map((r, i) => (
        <div key={i} className="contents">
          <div className="text-ink-500">{r.k}</div>
          <div className="text-ink-900">{r.v}</div>
        </div>
      ))}
    </div>
  )
}


