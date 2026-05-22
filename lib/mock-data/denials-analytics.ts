export interface KPI {
  label: string
  value: number | string
  deltaPct?: number
  deltaLabel?: string
  tone?: "danger" | "warning" | "neutral"
}
export interface PriorityCustomer {
  customerId: string
  name: string
  denialRatePct: number
  allocationExhausted: number
  creditExhausted: number
}
export interface DenialTrendPoint {
  date: string
  total: number
  topCodes: { code: string; count: number }[]
}
export interface DenialReasonComparison {
  code: string
  label: string
  mar: number
  apr: number
  pctChange: number
}

export const PRIORITY_CUSTOMERS: PriorityCustomer[] = [
  { customerId: "kroger", name: "Kroger Logistics", denialRatePct: 12.97, allocationExhausted: 1, creditExhausted: 5 },
  { customerId: "costco", name: "Costco Wholesale", denialRatePct: 10.84, allocationExhausted: 1, creditExhausted: 0 },
  { customerId: "fedex", name: "FedEx Freight", denialRatePct: 15.92, allocationExhausted: 3, creditExhausted: 3 },
  { customerId: "seven-eleven", name: "7-Eleven Inc", denialRatePct: 8.44, allocationExhausted: 1, creditExhausted: 0 },
  { customerId: "speedway", name: "Speedway LLC", denialRatePct: 10.0, allocationExhausted: 5, creditExhausted: 2 },
]

export const BY_CUSTOMER_ROWS = [
  { customerId: "fedex", name: "FedEx Freight", total: 157, denied: 25, ratePct: 15.92 },
  { customerId: "kroger", name: "Kroger Logistics", total: 185, denied: 24, ratePct: 12.97 },
  { customerId: "costco", name: "Costco Wholesale", total: 166, denied: 18, ratePct: 10.84 },
  { customerId: "kroger-mw", name: "Kroger Distribution — Midwest", total: 134, denied: 18, ratePct: 13.43 },
  { customerId: "fedex-ground", name: "FedEx Ground", total: 113, denied: 17, ratePct: 15.04 },
  { customerId: "speedway-south", name: "Speedway — South Region", total: 108, denied: 17, ratePct: 15.74 },
  { customerId: "costco-north", name: "Costco Fuel — North", total: 128, denied: 16, ratePct: 12.5 },
  { customerId: "seven-eleven-hi", name: "7-Eleven Hawaii", total: 112, denied: 15, ratePct: 13.39 },
  { customerId: "kroger-fleet", name: "Kroger Fleet Services", total: 98, denied: 15, ratePct: 15.31 },
  { customerId: "speedway", name: "Speedway LLC", total: 150, denied: 15, ratePct: 10.0 },
]

// 30 daily data points for the trend chart
export const TREND_DAILY: DenialTrendPoint[] = Array.from({ length: 30 }, (_, i) => {
  const date = new Date(2026, 3, 22 + i) // April 22 → May 21
  const base = 10 + Math.sin(i / 3) * 4 + (i > 20 ? 4 : 0)
  return {
    date: date.toISOString().slice(0, 10),
    total: Math.round(base + (i % 4)),
    topCodes: [
      { code: "DENY 09", count: Math.round(base * 0.4) },
      { code: "DENY 11", count: Math.round(base * 0.3) },
      { code: "DENY 12", count: Math.round(base * 0.2) },
    ],
  }
})

export const REASON_COMPARISON: DenialReasonComparison[] = [
  { code: "DENY 09", label: "Credit Limit Exceeded", mar: 48, apr: 61, pctChange: 27.1 },
  { code: "DENY 11", label: "Pre-Authorization Already Used", mar: 56, apr: 71, pctChange: 26.8 },
  { code: "DENY 12", label: "Product Allocation Exhausted", mar: 41, apr: 47, pctChange: 14.6 },
  { code: "DENY 15", label: "Terminal Transmission", mar: 38, apr: 33, pctChange: -13.2 },
  { code: "DENY 07", label: "No Credit Record", mar: 22, apr: 28, pctChange: 27.3 },
  { code: "DENY 80", label: "Other", mar: 116, apr: 154, pctChange: 32.8 },
]

export const MAR_APR_TOTALS = {
  marRatePct: 11.0,
  aprRatePct: 13.1,
  changePct: 19.1,
  marDenied: 321,
  marTotal: 2917,
  aprDenied: 394,
  aprTotal: 3006,
}
