import type { DenialEvent, Responsibility } from "@/lib/types"

// Verbatim seed rows from spec, then generated rows to fill 25 for FedEx Freight
// and small clusters for the other priority customers.

const epsilonSeed: Omit<DenialEvent, "customerId" | "customerName">[] = [
  {
    id: "DEN-2026-04-22-001",
    terminal: "FedEx Freight - T014",
    terminalGroup: "T014",
    timestamp: "2026-04-22T13:02:18Z",
    denyCode: "80",
    denyLabel: "DENY 80 - Other",
    responsibility: "Other",
  },
  {
    id: "DEN-2026-04-22-002",
    terminal: "FedEx Freight - T005",
    terminalGroup: "T005",
    timestamp: "2026-04-23T01:28:42Z",
    denyCode: "15",
    denyLabel: "DENY 15 - Terminal Transmission",
    responsibility: "Terminal Transmission",
  },
  {
    id: "DEN-2026-04-23-003",
    terminal: "FedEx Freight - T006",
    terminalGroup: "T006",
    timestamp: "2026-04-24T01:27:02Z",
    denyCode: "80",
    denyLabel: "DENY 80 - Other",
    responsibility: "Other",
  },
  {
    id: "DEN-2026-04-24-004",
    terminal: "FedEx Freight - T018",
    terminalGroup: "T018",
    timestamp: "2026-04-24T15:25:15Z",
    denyCode: "DENY 11",
    denyLabel: "DENY 11 - Pre-Authorization Already Used",
    responsibility: "Customer Deny",
  },
  {
    id: "DEN-2026-04-24-005",
    terminal: "FedEx Freight - T018",
    terminalGroup: "T018",
    timestamp: "2026-04-24T20:31:44Z",
    denyCode: "DENY 07",
    denyLabel: "DENY 07 - No Credit Record",
    responsibility: "Allocation Setup",
  },
  {
    id: "DEN-2026-04-24-006",
    terminal: "FedEx Freight - T013",
    terminalGroup: "T013",
    timestamp: "2026-04-25T00:30:00Z",
    denyCode: "99",
    denyLabel: "DENY 99 - Other",
    responsibility: "Other",
  },
  {
    id: "DEN-2026-04-24-007",
    terminal: "FedEx Freight - T004",
    terminalGroup: "T004",
    timestamp: "2026-04-25T01:26:50Z",
    denyCode: "DENY 09",
    denyLabel: "DENY 09 - Credit Limit Exceeded",
    responsibility: "Customer Deny",
  },
]

// Generate remaining 18 FedEx Freight denials — most are carrier-link (root cause)
// at KM Phoenix. This is what Pre-Flight and Bulk Diagnose target.
const epsilonGenerated: Omit<DenialEvent, "customerId" | "customerName">[] = []
const km = ["KM Phoenix", "KM Tucson", "KM Albuquerque", "KM El Paso"]
const dates = [
  "2026-04-26",
  "2026-04-28",
  "2026-04-30",
  "2026-05-02",
  "2026-05-04",
  "2026-05-06",
  "2026-05-08",
  "2026-05-10",
  "2026-05-12",
  "2026-05-14",
  "2026-05-15",
  "2026-05-16",
  "2026-05-18",
  "2026-05-19",
  "2026-05-20",
  "2026-05-21",
  "2026-05-21",
  "2026-05-22",
]
for (let i = 0; i < 18; i++) {
  const terminal = km[i % km.length]
  const day = dates[i]
  // 14 of the 18 are the carrier-link pattern, others are non-bulk
  let denyCode = "DENY 11"
  let denyLabel = "DENY 11 - Pre-Authorization Already Used"
  let responsibility: Responsibility = "Allocation Setup"
  if (i === 7) {
    denyCode = "DENY 09"
    denyLabel = "DENY 09 - Credit Limit Exceeded"
    responsibility = "Customer Deny"
  } else if (i === 11) {
    denyCode = "DENY 09"
    denyLabel = "DENY 09 - Credit Limit Exceeded"
    responsibility = "Customer Deny"
  } else if (i === 13) {
    denyCode = "DENY 12"
    denyLabel = "DENY 12 - Product Allocation Exhausted"
    responsibility = "Allocation Setup"
  } else if (i === 16) {
    denyCode = "DENY 12"
    denyLabel = "DENY 12 - Product Allocation Exhausted"
    responsibility = "Allocation Setup"
  }
  epsilonGenerated.push({
    id: `DEN-${day}-${String(20 + i).padStart(3, "0")}`,
    terminal: `FedEx Freight - T${String(1 + (i % 20)).padStart(3, "0")}`,
    terminalGroup: terminal,
    timestamp: `${day}T${String(8 + (i % 10)).padStart(2, "0")}:${String((i * 7) % 60).padStart(2, "0")}:00Z`,
    denyCode,
    denyLabel,
    responsibility,
  })
}

const epsilon = [...epsilonSeed, ...epsilonGenerated].map((e) => ({
  ...e,
  customerId: "fedex",
  customerName: "FedEx Freight",
}))

// Bridge denials: 8 post-Chicago-execute denials at Whiting attributed to the outage run
// These show up when ?outageRun=CHI-OUT-2026-05-22 filter is applied
const whitingBridge: DenialEvent[] = Array.from({ length: 8 }, (_, i) => ({
  id: `DEN-CHI-${String(i + 1).padStart(3, "0")}`,
  customerId: "various-bridge",
  customerName: ["BP #4421", "BP #4503", "BP #998", "7-Eleven #221", "Costco #18", "BP #3320", "Indep. Trucking", "BP #1104"][i],
  terminal: "BP Whiting, IN",
  terminalGroup: "Whiting",
  timestamp: `2026-05-22T${20 + Math.floor(i / 4)}:${String(i * 7).padStart(2, "0")}:00Z`,
  denyCode: "05",
  denyLabel: "DENY 05 - Carrier link missing",
  responsibility: "Allocation Setup",
}))

// Other priority customers — small clusters for the dashboard
const other: DenialEvent[] = []
const otherCustomers = [
  { id: "kroger", name: "Kroger Logistics", count: 24 },
  { id: "costco", name: "Costco Wholesale", count: 18 },
  { id: "seven-eleven", name: "7-Eleven Inc", count: 9 },
  { id: "speedway", name: "Speedway LLC", count: 15 },
  { id: "kroger-mw", name: "Kroger Distribution — Midwest", count: 18 },
  { id: "fedex-ground", name: "FedEx Ground", count: 17 },
  { id: "speedway-south", name: "Speedway — South Region", count: 17 },
  { id: "costco-north", name: "Costco Fuel — North", count: 16 },
  { id: "seven-eleven-hi", name: "7-Eleven Hawaii", count: 15 },
  { id: "kroger-fleet", name: "Kroger Fleet Services", count: 15 },
]
otherCustomers.forEach((c) => {
  for (let i = 0; i < c.count; i++) {
    other.push({
      id: `DEN-${c.id.slice(0, 3).toUpperCase()}-${String(i + 1).padStart(3, "0")}`,
      customerId: c.id,
      customerName: c.name,
      terminal: `${c.name} - T${String(1 + (i % 20)).padStart(3, "0")}`,
      terminalGroup: `T${String(1 + (i % 20)).padStart(3, "0")}`,
      timestamp: `2026-05-${String(1 + (i % 21)).padStart(2, "0")}T${String(8 + (i % 12)).padStart(2, "0")}:${String((i * 13) % 60).padStart(2, "0")}:00Z`,
      denyCode: i % 4 === 0 ? "DENY 09" : i % 4 === 1 ? "DENY 11" : i % 4 === 2 ? "DENY 12" : "DENY 15",
      denyLabel:
        i % 4 === 0
          ? "DENY 09 - Credit Limit Exceeded"
          : i % 4 === 1
            ? "DENY 11 - Pre-Authorization Already Used"
            : i % 4 === 2
              ? "DENY 12 - Product Allocation Exhausted"
              : "DENY 15 - Terminal Transmission",
      responsibility: (
        i % 4 === 0 ? "Customer Deny" : i % 4 === 1 ? "Allocation Setup" : i % 4 === 2 ? "Allocation Setup" : "Terminal Transmission"
      ) as Responsibility,
    })
  }
})

export const SEED_DENIALS: DenialEvent[] = [...epsilon, ...whitingBridge, ...other]

// Aggregate KPIs derived from seed (used by dashboard if needed)
export const DENIALS_KPI = {
  total: 3187,
  denied: 376,
  rate: 11.8,
  yoyChange: 9,
  creditLimitExceeded: 53,
  productAllocationExhausted: 47,
}
