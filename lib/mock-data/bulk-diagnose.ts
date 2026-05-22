import type { BulkDiagnosis, BulkCluster } from "@/lib/types"
import { SEED_DENIALS } from "./denials-events"

// Build FedEx Freight's clusters from seed events. The pattern: 18 of 25 share
// "carrier link missing" (DENY 11, Allocation Setup at KM terminals).
export function getFedExBulkDiagnosis(): BulkDiagnosis {
  const events = SEED_DENIALS.filter((e) => e.customerId === "fedex" && !e.resolved)
  const carrierLink = events.filter(
    (e) => e.denyCode === "DENY 11" && e.responsibility === "Allocation Setup",
  )
  const credit = events.filter((e) => e.denyLabel.includes("Credit Limit"))
  const allocation = events.filter((e) => e.denyLabel.includes("Product Allocation Exhausted"))
  const transmission = events.filter((e) => e.responsibility === "Terminal Transmission")

  const carrierCluster = {
    rootCause: "Carrier link missing — Pilot Logistics not in KM Phoenix carrier list",
    responsibility: "Allocation Setup",
    count: carrierLink.length,
    eventIds: carrierLink.map((e) => e.id),
    bulkFixable: true,
    fixAction: {
      label: "Add Pilot Logistics to KM Phoenix carrier list and propagate to 3 other terminals",
      impact: `Resolves ${carrierLink.length} of ${events.length} denials across 4 terminals`,
    },
    confidencePct: 92,
    tone: "purple",
  }

  const clusters: BulkCluster[] = ([
    carrierCluster,
    {
      rootCause: "Credit limit exceeded",
      responsibility: "Customer Deny",
      count: credit.length,
      eventIds: credit.map((e) => e.id),
      bulkFixable: false,
      tone: "red",
    },
    {
      rootCause: "Product allocation exhausted",
      responsibility: "Allocation Setup",
      count: allocation.length,
      eventIds: allocation.map((e) => e.id),
      bulkFixable: false,
      tone: "orange",
    },
    {
      rootCause: "Terminal transmission failure",
      responsibility: "Terminal Transmission",
      count: transmission.length,
      eventIds: transmission.map((e) => e.id),
      bulkFixable: false,
      tone: "gray",
    },
  ] as BulkCluster[]).filter((c) => c.count > 0)

  return {
    customerId: "fedex",
    customerName: "FedEx Freight",
    windowStart: "2026-04-22",
    windowEnd: "2026-05-22",
    totalEvents: events.length,
    clusters,
    topCluster: carrierCluster as BulkCluster,
  }
}
