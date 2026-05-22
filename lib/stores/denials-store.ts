"use client"

// Module-level mutable store with useSyncExternalStore subscription.
// Holds DenialEvent[] used across Dashboard, By Customer, Customer Detail,
// Pre-Flight, and Bulk Diagnose. Resolutions write back here.

import { useSyncExternalStore } from "react"
import type { DenialEvent, Responsibility } from "@/lib/types"
import { SEED_DENIALS } from "@/lib/mock-data/denials-events"

type State = { events: DenialEvent[]; outageResolved: boolean }

let state: State = { events: SEED_DENIALS, outageResolved: false }
const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((l) => l())
}

export const denialsStore = {
  getState: () => state,
  subscribe(l: () => void) {
    listeners.add(l)
    return () => listeners.delete(l)
  },
  resolveOne(id: string, via: "pre-flight" | "bulk" | "manual", responsibility?: Responsibility) {
    state = {
      ...state,
      events: state.events.map((e) =>
        e.id === id
          ? {
              ...e,
              resolved: { at: new Date().toISOString(), via },
              responsibility: responsibility ?? e.responsibility,
            }
          : e,
      ),
    }
    emit()
  },
  resolveMany(ids: string[], via: "pre-flight" | "bulk" | "manual") {
    const now = new Date().toISOString()
    const set = new Set(ids)
    state = {
      ...state,
      events: state.events.map((e) =>
        set.has(e.id) ? { ...e, resolved: { at: now, via } } : e,
      ),
    }
    emit()
  },
  reset() {
    state = { events: SEED_DENIALS, outageResolved: false }
    emit()
  },
  setOutageResolved(v: boolean) {
    state = { ...state, outageResolved: v }
    emit()
  },
}

export function useDenials(): DenialEvent[] {
  return useSyncExternalStore(
    denialsStore.subscribe,
    () => denialsStore.getState().events,
    () => SEED_DENIALS,
  )
}

export function useOutageResolved(): boolean {
  return useSyncExternalStore(
    denialsStore.subscribe,
    () => denialsStore.getState().outageResolved,
    () => false,
  )
}
