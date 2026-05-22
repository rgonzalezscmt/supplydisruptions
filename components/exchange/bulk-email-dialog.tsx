"use client"

import { useEffect, useMemo, useState } from "react"
import { CheckCircle2, Loader2, Plus, Search, X } from "lucide-react"
import { toast } from "sonner"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { Btn, SectionH } from "@/components/outage/atoms"
import { ProductChip, fmt } from "./chips"
import type { ExchangeAllocation } from "@/lib/mock-data/exchange-allocations"
import { CYCLE_END } from "@/lib/mock-data/exchange-allocations"
import { exchangeStore } from "@/lib/stores/exchange-store"

const FROM_EMAIL = "supply-ops@bp.example"
const CC_EMAIL = "trader@bp.example"
const BP_CONTACT = "Mary Johnson · supply-ops@bp.example"

type TabKey = "compose" | "preview" | "variables"

function defaultSubject(a: ExchangeAllocation): string {
  if (a.status === "over") {
    return `Notice: ${a.product} draw exceeded contracted volume at ${a.terminal}`
  }
  if (a.status === "under") {
    return `Notice: ${a.product} utilization tracking below contract at ${a.terminal}`
  }
  return `Notice: ${a.product} utilization at ${a.utilizationPct.toFixed(0)}% with ${a.ruleHorizonDays} days remaining in cycle`
}

function defaultBody(a: ExchangeAllocation): string {
  return `Hello {partner} team,

This is a courtesy notice regarding your exchange position for {product} at {terminal} terminal. As of today, your current cycle draw is at {utilization_pct}% of contracted monthly allotment.

Based on the elapsed days in this cycle, the expected utilization at this point is roughly 71%. Your current trajectory places you outside the expected range and we wanted to surface this proactively rather than wait for end-of-cycle reconciliation.

The current cycle closes on {cycle_end_date}. If your operations team anticipates a change in draw pace between now and cycle end, please reach out so we can update our planning accordingly.

If you would like to discuss adjusting volumes, swapping terminals, or exploring a temporary off-contract lift, the BP supply desk is happy to coordinate. Please let us know how we can best support your operations through the remainder of this cycle.

All exchange counters and lift histories are visible in your partner portal. For any questions or to escalate, contact {bp_contact}.

Best regards,
BP Supply Operations`
}

function resolveText(text: string, a: ExchangeAllocation): string {
  return text
    .replace(/\{partner\}/g, a.partner)
    .replace(/\{terminal\}/g, a.terminal)
    .replace(/\{product\}/g, a.product)
    .replace(/\{utilization_pct\}/g, a.utilizationPct.toFixed(1))
    .replace(/\{cycle_end_date\}/g, new Date(CYCLE_END).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }))
    .replace(/\{bp_contact\}/g, BP_CONTACT)
}

function renderBodyWithChips(body: string): React.ReactNode {
  const parts = body.split(/(\{[a-z_]+\})/g)
  return parts.map((p, i) =>
    /^\{[a-z_]+\}$/.test(p) ? (
      <span
        key={i}
        className="inline-flex items-center px-1.5 h-[18px] rounded text-[10.5px] font-mono font-medium bg-violet-50 text-violet-600 ring-1 ring-inset ring-violet-100 mx-0.5"
      >
        {p}
      </span>
    ) : (
      <span key={i}>{p}</span>
    ),
  )
}

function wordCount(s: string): number {
  return s.trim().split(/\s+/).filter(Boolean).length
}

type PerPartnerState = {
  subject: string
  body: string
  visited: boolean
}

export function BulkEmailDialog({
  open,
  onClose,
  recipients,
  allAllocations,
  mode,
  onSent,
}: {
  open: boolean
  onClose: () => void
  recipients: ExchangeAllocation[]
  allAllocations: ExchangeAllocation[]
  mode: "bulk" | "single"
  onSent?: (count: number) => void
}) {
  const [selected, setSelected] = useState<ExchangeAllocation[]>(recipients)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [tab, setTab] = useState<TabKey>("compose")
  const [perPartner, setPerPartner] = useState<Record<string, PerPartnerState>>({})
  const [auditOn, setAuditOn] = useState(true)
  const [ccAccountMgr, setCcAccountMgr] = useState(false)
  const [sending, setSending] = useState(false)
  const [sendingIds, setSendingIds] = useState<Set<string>>(new Set())
  const [showAddPicker, setShowAddPicker] = useState(false)
  const [addQuery, setAddQuery] = useState("")

  // Reset state when dialog opens
  useEffect(() => {
    if (open) {
      setSelected(recipients)
      const init: Record<string, PerPartnerState> = {}
      recipients.forEach((r) => {
        init[r.id] = {
          subject: resolveText(defaultSubject(r), r),
          body: defaultBody(r),
          visited: false,
        }
      })
      setPerPartner(init)
      setActiveId(recipients[0]?.id ?? null)
      setTab("compose")
      setSending(false)
      setSendingIds(new Set())
      setShowAddPicker(false)
      setAddQuery("")
    }
  }, [open, recipients])

  // Mark active partner as visited
  useEffect(() => {
    if (!activeId) return
    setPerPartner((prev) =>
      prev[activeId]?.visited
        ? prev
        : { ...prev, [activeId]: { ...prev[activeId], visited: true } },
    )
  }, [activeId])

  const active = selected.find((s) => s.id === activeId) ?? null
  const activeState = active ? perPartner[active.id] : null
  const visitedCount = selected.filter((s) => perPartner[s.id]?.visited).length
  const allVisited = visitedCount === selected.length && selected.length > 0

  const addableAllocations = useMemo(() => {
    const selectedIds = new Set(selected.map((s) => s.id))
    return allAllocations
      .filter((a) => !selectedIds.has(a.id))
      .filter((a) =>
        addQuery.trim().length === 0
          ? true
          : `${a.partner} ${a.terminal} ${a.product}`
              .toLowerCase()
              .includes(addQuery.toLowerCase()),
      )
      .slice(0, 12)
  }, [allAllocations, selected, addQuery])

  function toggleSelected(a: ExchangeAllocation) {
    setSelected((prev) => {
      const exists = prev.find((p) => p.id === a.id)
      if (exists) {
        const next = prev.filter((p) => p.id !== a.id)
        if (activeId === a.id) setActiveId(next[0]?.id ?? null)
        return next
      }
      return [...prev, a]
    })
  }

  function addAllocation(a: ExchangeAllocation) {
    if (selected.find((s) => s.id === a.id)) return
    setSelected((prev) => [...prev, a])
    setPerPartner((prev) => ({
      ...prev,
      [a.id]: {
        subject: resolveText(defaultSubject(a), a),
        body: defaultBody(a),
        visited: false,
      },
    }))
    setShowAddPicker(false)
    setAddQuery("")
  }

  function updateField(field: "subject" | "body", value: string) {
    if (!active) return
    setPerPartner((prev) => ({
      ...prev,
      [active.id]: { ...prev[active.id], [field]: value },
    }))
  }

  async function handleSend() {
    if (selected.length === 0 || sending) return
    setSending(true)
    const ids = selected.map((s) => s.id)
    // Per-partner staggered spinner cycle
    for (let i = 0; i < ids.length; i++) {
      setSendingIds((prev) => new Set([...prev, ids[i]]))
      await new Promise((r) => setTimeout(r, Math.max(200, 1800 / ids.length)))
    }
    exchangeStore.recordNotification(ids, {
      sentBy: "Mary Johnson",
      channel: "email",
    })
    setSending(false)
    onSent?.(ids.length)
    toast(
      ids.length === 1
        ? `Notification sent to ${selected[0].partner}`
        : `${ids.length} notifications sent`,
      { description: auditOn ? "Audit trail updated" : undefined },
    )
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && !sending && onClose()}>
      <DialogContent
        showCloseButton={false}
        className="!max-w-none w-[960px] h-[80vh] p-0 gap-0 flex flex-col overflow-hidden bg-canvas"
      >
        {/* Header */}
        <div className="bg-surface border-b border-line px-5 py-3.5 flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-[15px] font-semibold text-ink-900">
              {mode === "single" ? "Notify partner" : "Notify partners"}
            </h2>
            <div className="text-[11.5px] text-ink-500 mt-0.5">
              Sending from <span className="font-mono">{FROM_EMAIL}</span> · CC{" "}
              <span className="font-mono">{CC_EMAIL}</span>
            </div>
          </div>
          <button
            aria-label="Close"
            onClick={() => !sending && onClose()}
            className="w-7 h-7 rounded-md hover:bg-surface-sunken text-ink-500 hover:text-ink-900 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body — two columns */}
        <div className="flex-1 min-h-0 flex">
          {/* Left column — Recipients */}
          {mode === "bulk" && (
            <div className="w-[30%] min-w-[260px] border-r border-line bg-surface flex flex-col">
              <div className="px-4 py-3 border-b border-line flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <SectionH className="!mb-0">Recipients</SectionH>
                  <span className="text-[10.5px] font-semibold px-1.5 h-[18px] inline-flex items-center justify-center rounded bg-ink-900 text-white tabular-nums">
                    {selected.length}
                  </span>
                </div>
                <button
                  onClick={() => setShowAddPicker((v) => !v)}
                  className="text-[11.5px] text-brand-600 hover:text-brand-700 font-medium flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  Add partner
                </button>
              </div>

              {showAddPicker && (
                <div className="px-3 py-2 border-b border-line bg-surface-sunken">
                  <div className="flex items-center gap-2 h-8 px-2 bg-surface border border-line rounded-md">
                    <Search className="w-3 h-3 text-ink-400" />
                    <input
                      autoFocus
                      value={addQuery}
                      onChange={(e) => setAddQuery(e.target.value)}
                      placeholder="Search partner, terminal, product…"
                      className="flex-1 text-[11.5px] outline-none bg-transparent placeholder:text-ink-400"
                    />
                  </div>
                  <div className="max-h-[180px] overflow-y-auto mt-2 rounded-md border border-line bg-surface">
                    {addableAllocations.length === 0 ? (
                      <div className="px-3 py-3 text-[11.5px] text-ink-400 text-center">
                        No more allocations to add
                      </div>
                    ) : (
                      addableAllocations.map((a) => (
                        <button
                          key={a.id}
                          onClick={() => addAllocation(a)}
                          className="w-full text-left px-3 py-1.5 flex items-center gap-2 hover:bg-surface-sunken transition-colors"
                        >
                          <div className="flex-1 min-w-0">
                            <div className="text-[12px] font-medium text-ink-900 truncate">
                              {a.partner}
                            </div>
                            <div className="text-[10.5px] text-ink-500 truncate flex items-center gap-1.5">
                              <span>{a.terminal}</span>
                              <span className="text-ink-300">·</span>
                              <ProductChip product={a.product} />
                            </div>
                          </div>
                          <span className="text-[10.5px] tabular-nums text-ink-500">
                            {a.utilizationPct.toFixed(0)}%
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}

              <ul className="flex-1 overflow-y-auto py-1">
                {selected.map((s) => {
                  const state = perPartner[s.id]
                  const isActive = s.id === activeId
                  const isSending = sendingIds.has(s.id) && sending
                  const utilTone =
                    s.utilizationPct > 100
                      ? "bg-danger-600 text-white"
                      : s.utilizationPct >= 95
                        ? "bg-danger-50 text-danger-700 ring-1 ring-inset ring-danger-100"
                        : s.utilizationPct >= 80
                          ? "bg-warn-50 text-warn-700 ring-1 ring-inset ring-warn-100"
                          : "bg-success-50 text-success-700 ring-1 ring-inset ring-success-100"
                  return (
                    <li key={s.id}>
                      <button
                        onClick={() => setActiveId(s.id)}
                        className={`w-full text-left px-3 py-2 flex items-center gap-2.5 border-l-2 transition-colors ${
                          isActive
                            ? "bg-brand-50/40 border-brand-600"
                            : "border-transparent hover:bg-surface-sunken"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked
                          onClick={(e) => e.stopPropagation()}
                          onChange={() => toggleSelected(s)}
                          className="w-3.5 h-3.5 shrink-0 accent-brand-600"
                          aria-label={`Include ${s.partner}`}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="text-[12.5px] font-semibold text-ink-900 truncate flex items-center gap-1.5">
                            {s.partner}
                            {state?.visited && (
                              <CheckCircle2 className="w-3 h-3 text-success-600 shrink-0" />
                            )}
                          </div>
                          <div className="text-[10.5px] text-ink-500 truncate">
                            {s.terminal} · {s.product}
                          </div>
                        </div>
                        {isSending ? (
                          <Loader2 className="w-3.5 h-3.5 text-brand-600 animate-spin shrink-0" />
                        ) : (
                          <span
                            className={`text-[10px] font-semibold px-1.5 h-[18px] inline-flex items-center rounded tabular-nums shrink-0 ${utilTone}`}
                          >
                            {s.utilizationPct.toFixed(0)}%
                          </span>
                        )}
                      </button>
                    </li>
                  )
                })}
              </ul>

              <div className="px-3 py-2 border-t border-line text-[10.5px] text-ink-400 leading-relaxed">
                All emails sent from <span className="font-mono">{FROM_EMAIL}</span> and CC{" "}
                <span className="font-mono">{CC_EMAIL}</span>.
              </div>
            </div>
          )}

          {/* Right column — Editor */}
          <div className="flex-1 min-w-0 flex flex-col bg-canvas">
            {/* Tabs */}
            <div className="bg-surface px-5 flex gap-1 border-b border-line shrink-0">
              {(["compose", "preview", "variables"] as TabKey[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`relative px-3 py-2.5 text-[12.5px] capitalize transition-colors ${
                    tab === t
                      ? "text-ink-900 font-medium"
                      : "text-ink-400 hover:text-ink-700"
                  }`}
                >
                  {t}
                  {tab === t && (
                    <span className="absolute left-2.5 right-2.5 bottom-0 h-[2px] rounded-t bg-ink-900" />
                  )}
                </button>
              ))}
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto">
              {!active ? (
                <div className="h-full flex items-center justify-center text-[12.5px] text-ink-400">
                  No partner selected.
                </div>
              ) : tab === "compose" ? (
                <div className="p-5 space-y-3">
                  <div>
                    <label className="text-[10.5px] uppercase font-semibold tracking-[0.06em] text-ink-400">
                      Subject
                    </label>
                    <input
                      value={activeState?.subject ?? ""}
                      onChange={(e) => updateField("subject", e.target.value)}
                      className="w-full mt-1 h-9 px-3 text-[12.5px] bg-surface border border-line rounded-md focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-100"
                    />
                  </div>
                  <div>
                    <label className="text-[10.5px] uppercase font-semibold tracking-[0.06em] text-ink-400">
                      Body
                    </label>
                    <textarea
                      value={activeState?.body ?? ""}
                      onChange={(e) => updateField("body", e.target.value)}
                      rows={14}
                      className="w-full mt-1 px-3 py-2.5 text-[12.5px] leading-relaxed bg-surface border border-line rounded-md focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-100 font-mono"
                    />
                    <div className="text-[10.5px] text-ink-400 mt-1.5">
                      plain · {wordCount(activeState?.body ?? "")} words · merge fields render in preview
                    </div>
                  </div>
                  <div className="bg-surface border border-line rounded-md px-3 py-2.5 flex flex-col gap-2">
                    <label className="flex items-center gap-2 text-[12px] text-ink-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={auditOn}
                        onChange={(e) => setAuditOn(e.target.checked)}
                        className="w-3.5 h-3.5 accent-brand-600"
                      />
                      Mark notified in audit trail
                    </label>
                    <label className="flex items-center gap-2 text-[12px] text-ink-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={ccAccountMgr}
                        onChange={(e) => setCcAccountMgr(e.target.checked)}
                        className="w-3.5 h-3.5 accent-brand-600"
                      />
                      CC partner account manager
                    </label>
                  </div>
                </div>
              ) : tab === "preview" ? (
                <div className="p-5">
                  <div className="bg-surface border border-line rounded-lg overflow-hidden">
                    <div className="px-4 py-3 border-b border-line bg-surface-sunken/40 text-[11.5px] text-ink-500 space-y-0.5">
                      <div>
                        <span className="text-ink-400 inline-block w-14">From</span>
                        <span className="text-ink-900 font-mono">{FROM_EMAIL}</span>
                      </div>
                      <div>
                        <span className="text-ink-400 inline-block w-14">To</span>
                        <span className="text-ink-900">
                          {active.partner} &lt;ops@{active.partner.toLowerCase().replace(/\s/g, "")}.example&gt;
                        </span>
                      </div>
                      <div>
                        <span className="text-ink-400 inline-block w-14">CC</span>
                        <span className="text-ink-900 font-mono">{CC_EMAIL}</span>
                      </div>
                      <div>
                        <span className="text-ink-400 inline-block w-14">Subject</span>
                        <span className="text-ink-900 font-semibold">
                          {resolveText(activeState?.subject ?? "", active)}
                        </span>
                      </div>
                    </div>
                    <div className="px-5 py-5 font-serif text-[13.5px] text-ink-900 leading-relaxed whitespace-pre-wrap">
                      {resolveText(activeState?.body ?? "", active)}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-5">
                  <div className="bg-surface border border-line rounded-lg overflow-hidden">
                    <table className="w-full text-[11.5px]">
                      <thead>
                        <tr>
                          {[
                            "Partner",
                            "Terminal",
                            "Product",
                            "Utilization",
                            "Cycle End",
                            "BP Contact",
                          ].map((h) => (
                            <th
                              key={h}
                              className="text-left px-3 py-2 bg-surface-sunken text-ink-500 uppercase text-[10px] tracking-wider font-semibold border-b border-line"
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {selected.map((a) => (
                          <tr key={a.id} className="hover:bg-surface-sunken/40">
                            <td className="px-3 py-2 border-b border-line font-medium text-ink-900">
                              {a.partner}
                            </td>
                            <td className="px-3 py-2 border-b border-line text-ink-700">
                              {a.terminal}{" "}
                              <span className="font-mono text-[10.5px] text-ink-400">
                                ({a.terminalId})
                              </span>
                            </td>
                            <td className="px-3 py-2 border-b border-line">
                              <ProductChip product={a.product} />
                            </td>
                            <td className="px-3 py-2 border-b border-line tabular-nums text-ink-900 font-semibold">
                              {a.utilizationPct.toFixed(1)}%
                            </td>
                            <td className="px-3 py-2 border-b border-line tabular-nums text-ink-700">
                              {new Date(CYCLE_END).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })}
                            </td>
                            <td className="px-3 py-2 border-b border-line text-ink-700 font-mono text-[10.5px]">
                              {BP_CONTACT}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="mt-3 text-[11px] text-ink-400">
                    Values shown are merged into <span className="font-mono">{"{partner}"}</span>,{" "}
                    <span className="font-mono">{"{terminal}"}</span>,{" "}
                    <span className="font-mono">{"{product}"}</span>,{" "}
                    <span className="font-mono">{"{utilization_pct}"}</span>,{" "}
                    <span className="font-mono">{"{cycle_end_date}"}</span>,{" "}
                    <span className="font-mono">{"{bp_contact}"}</span> per partner.
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-surface border-t border-line px-5 py-3 flex items-center justify-between gap-3 shrink-0">
          <div className="text-[11.5px] text-ink-500 flex items-center gap-1.5">
            {mode === "bulk" && (
              <>
                <span
                  className={`tabular-nums font-semibold ${allVisited ? "text-success-700" : "text-ink-700"}`}
                >
                  {visitedCount} of {selected.length}
                </span>{" "}
                partners reviewed
                {allVisited && <CheckCircle2 className="w-3.5 h-3.5 text-success-600" />}
              </>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Btn variant="ghost" onClick={() => toast("Draft saved")} disabled={sending}>
              Save as draft
            </Btn>
            <Btn
              variant="secondary"
              onClick={() => toast("Test sent to you", { description: CC_EMAIL })}
              disabled={sending}
            >
              Send test to me
            </Btn>
            <Btn variant="primary" onClick={handleSend} disabled={sending || selected.length === 0}>
              {sending ? (
                <>
                  <Loader2 className="w-3 h-3 animate-spin" />
                  Sending…
                </>
              ) : mode === "single" && selected.length === 1 ? (
                <>Send to {selected[0].partner}</>
              ) : (
                <>Send to {selected.length} partners</>
              )}
            </Btn>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
