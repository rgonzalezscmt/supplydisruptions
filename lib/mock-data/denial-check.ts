import type { DenialCheck } from "@/lib/types"

export const MOCK_DENIAL: DenialCheck = {
  id: "DEN-2026-05-22-014",
  sourceEventId: "DEN-2026-04-24-004", // FedEx T018 DENY 11
  timestamp: "2026-05-22T14:14:00Z",
  carrier: "Pilot Logistics",
  driver: "T. Ramirez",
  truck: "PIL-4421",
  terminal: "KM Phoenix",
  product: "ULSD",
  customerId: "fedex",
  customer: "FedEx Freight",
  denyCode: "DENY 11",
  denyLabel: "DENY 11 - Pre-Authorization Already Used",
  rootCause: "Pilot Logistics not in KM Phoenix carrier list",
  diagnosedInSec: 28,
  similar7d: 12,
  predictedResponsibility: "Allocation Setup",
  checklist: [
    { id: "c1", step: 1, label: "Customer is active in TABS", detail: "Verified against master record", status: "pass", evidence: "Active since 2018-04-12" },
    { id: "c2", step: 2, label: "Customer has billing setup", detail: "Net terms on file", status: "pass", evidence: "Net 15" },
    { id: "c3", step: 3, label: "Product is authorized for customer", detail: "Customer product matrix", status: "pass", evidence: "ULSD" },
    { id: "c4", step: 4, label: "Terminal supports product", detail: "Terminal product list", status: "pass", evidence: "KM Phoenix · ULSD active" },
    { id: "c5", step: 5, label: "Customer has supplier block in place", detail: "Active supplier block check", status: "pass", evidence: "BP supplier block" },
    {
      id: "c6",
      step: 6,
      label: "Carrier is linked to terminal/supplier-block",
      detail: "Carrier authorization check failed",
      status: "fail",
      evidence: "Pilot Logistics not in KM Phoenix carrier list",
      fixAction: { label: "Add Pilot Logistics to KM Phoenix carrier list", writesResponsibility: "Allocation Setup" },
    },
    { id: "c7", step: 7, label: "Driver/Truck on approved roster", detail: "Skipped — gated by step 6", status: "skip" },
    { id: "c8", step: 8, label: "Customer credit status OK", detail: "Skipped — gated by step 6", status: "skip" },
    { id: "c9", step: 9, label: "No active load holds", detail: "Skipped — gated by step 6", status: "skip" },
  ],
}

export const RECENT_PATTERN = [
  { terminal: "KM Phoenix", customer: "FedEx Freight", ago: "12 min ago" },
  { terminal: "KM Tucson", customer: "FedEx Freight", ago: "47 min ago" },
  { terminal: "KM Phoenix", customer: "FedEx Freight", ago: "1h ago" },
  // +9 more
]
