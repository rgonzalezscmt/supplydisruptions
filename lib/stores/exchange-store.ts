"use client"

// Exchange allocations store. Follows the same useSyncExternalStore
// pattern as denials-store for consistency. Holds the master list and
// allows mutations from the dashboard, drill-down sheet, and bulk dialog.

import { useSyncExternalStore } from "react"
import {
  SEED_ALLOCATIONS,
  type ExchangeAllocation,
  type ExchangeChannel,
} from "@/lib/mock-data/exchange-allocations"

type State = {
  allocations: ExchangeAllocation[]
  sessionNotifications: number // notifications sent in current session (used to bump KPI)
}

let state: State = {
  allocations: SEED_ALLOCATIONS,
  sessionNotifications: 0,
}
const listeners = new Set<() => void>()
function emit() {
  listeners.forEach((l) => l())
}

export const exchangeStore = {
  getState: () => state,
  subscribe(l: () => void) {
    listeners.add(l)
    return () => listeners.delete(l)
  },
  recordNotification(
    ids: string[],
    options: { sentBy: string; channel: ExchangeChannel; summary?: string },
  ) {
    const now = new Date().toISOString()
    const set = new Set(ids)
    state = {
      ...state,
      allocations: state.allocations.map((a) => {
        if (!set.has(a.id)) return a
        const summary =
          options.summary ??
          `Notice: ${a.product} utilization at ${a.utilizationPct.toFixed(1)}% with ${a.ruleHorizonDays} days remaining in cycle`
        return {
          ...a,
          lastEmailedAt: now,
          notifications: [
            ...a.notifications,
            { sentAt: now, sentBy: options.sentBy, channel: options.channel, summary },
          ],
        }
      }),
      sessionNotifications: state.sessionNotifications + ids.length,
    }
    emit()
  },
  setKnownIssue(id: string, value: boolean) {
    state = {
      ...state,
      allocations: state.allocations.map((a) =>
        a.id === id ? { ...a, knownIssue: value } : a,
      ),
    }
    emit()
  },
  reset() {
    state = { allocations: SEED_ALLOCATIONS, sessionNotifications: 0 }
    emit()
  },
}

export function useAllocations(): ExchangeAllocation[] {
  return useSyncExternalStore(
    exchangeStore.subscribe,
    () => exchangeStore.getState().allocations,
    () => SEED_ALLOCATIONS,
  )
}

export function useSessionNotifications(): number {
  return useSyncExternalStore(
    exchangeStore.subscribe,
    () => exchangeStore.getState().sessionNotifications,
    () => 0,
  )
}
