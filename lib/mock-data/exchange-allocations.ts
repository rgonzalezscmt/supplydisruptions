// Mock data for Exchange Customer Allocations
// 47 active agreements across 18 partners, cycle ending May 31, 2026

export type ExchangePartnerType = "stockholder" | "consignee"
export type ExchangeStatus = "on-track" | "at-risk" | "over" | "under"
export type ExchangeProduct = "Gas" | "Premium" | "ULSD" | "Jet"
export type ExchangeChannel = "email" | "phone" | "portal"

export interface ExchangeLift {
  date: string // ISO
  bolNumber: string
  carrier: string
  volumeBbl: number
  runningTotalBbl: number
}

export interface ExchangeNotification {
  sentAt: string
  sentBy: string
  channel: ExchangeChannel
  summary: string
}

export interface ExchangeAllocation {
  id: string
  partner: string
  partnerType: ExchangePartnerType
  terminal: string
  terminalId: string
  product: ExchangeProduct
  monthlyAllotmentBbl: number
  drawnBbl: number
  utilizationPct: number
  ruleHorizonDays: number
  rulPct: number
  status: ExchangeStatus
  lastEmailedAt?: string
  nextActionAt?: string
  contractEndsAt: string
  lifts: ExchangeLift[]
  notifications: ExchangeNotification[]
  knownIssue?: boolean
}

export interface ExchangeKPIs {
  active: number
  atRisk: number
  over: number
  under: number
  notifiedLast7d: number
}

// Cycle reference: May 1 → May 31, 2026; "today" = May 22, 2026 (day 22 of 31)
export const CYCLE_START = "2026-05-01"
export const CYCLE_END = "2026-05-31"
export const CYCLE_DAYS_TOTAL = 31
export const CYCLE_DAYS_ELAPSED = 22
export const CYCLE_EXPECTED_PCT = (CYCLE_DAYS_ELAPSED / CYCLE_DAYS_TOTAL) * 100 // ~71%

function isoDaysAgo(days: number): string {
  const d = new Date("2026-05-22T14:30:00Z")
  d.setUTCDate(d.getUTCDate() - days)
  return d.toISOString()
}

function isoDay(day: number): string {
  // day is 1..31 of May 2026
  return new Date(Date.UTC(2026, 4, day, 9, 0, 0)).toISOString()
}

// ---------- Lifts builders ----------

function genLifts(
  partnerSeed: string,
  drawn: number,
  carrierSet: string[],
): ExchangeLift[] {
  // produce 8 most recent lifts that sum approximately near `drawn`
  const lifts: ExchangeLift[] = []
  const avg = Math.round(drawn / 12)
  let running = drawn
  for (let i = 0; i < 8; i++) {
    const day = CYCLE_DAYS_ELAPSED - i
    const variance = Math.round(avg * 0.15 * (i % 2 === 0 ? 1 : -1))
    const volume = Math.max(60, avg + variance)
    lifts.push({
      date: isoDay(day),
      bolNumber: `BOL-${partnerSeed}-${(2600000 + i * 137).toString().slice(-6)}`,
      carrier: carrierSet[i % carrierSet.length],
      volumeBbl: volume,
      runningTotalBbl: running,
    })
    running -= volume
  }
  return lifts
}

// ---------- Hand-curated highlight rows ----------

const HIGHLIGHTS: Omit<ExchangeAllocation, "lifts" | "notifications">[] = [
  {
    id: "EX-2026-05-MGL-T04-ULSD",
    partner: "Magellan",
    partnerType: "stockholder",
    terminal: "Tulsa",
    terminalId: "T-04",
    product: "ULSD",
    monthlyAllotmentBbl: 3000,
    drawnBbl: 2829,
    utilizationPct: 94.3,
    ruleHorizonDays: 4,
    rulPct: ((CYCLE_DAYS_TOTAL - 4) / CYCLE_DAYS_TOTAL) * 100,
    status: "at-risk",
    lastEmailedAt: isoDaysAgo(6),
    contractEndsAt: isoDay(31),
  },
  {
    id: "EX-2026-05-P66-T12-PREM",
    partner: "Phillips 66",
    partnerType: "consignee",
    terminal: "Pasadena",
    terminalId: "T-12",
    product: "Premium",
    monthlyAllotmentBbl: 2500,
    drawnBbl: 2550,
    utilizationPct: 102,
    ruleHorizonDays: 4,
    rulPct: ((CYCLE_DAYS_TOTAL - 4) / CYCLE_DAYS_TOTAL) * 100,
    status: "over",
    contractEndsAt: isoDay(31),
  },
  {
    id: "EX-2026-05-MRO-T07-GAS",
    partner: "Marathon",
    partnerType: "stockholder",
    terminal: "Detroit",
    terminalId: "T-07",
    product: "Gas",
    monthlyAllotmentBbl: 5000,
    drawnBbl: 1900,
    utilizationPct: 38,
    ruleHorizonDays: 9,
    rulPct: ((CYCLE_DAYS_TOTAL - 9) / CYCLE_DAYS_TOTAL) * 100,
    status: "under",
    lastEmailedAt: isoDaysAgo(12),
    contractEndsAt: isoDay(31),
  },
  {
    id: "EX-2026-05-BCK-T02-JET",
    partner: "Buckeye",
    partnerType: "consignee",
    terminal: "Linden",
    terminalId: "T-02",
    product: "Jet",
    monthlyAllotmentBbl: 1800,
    drawnBbl: 1710,
    utilizationPct: 95,
    ruleHorizonDays: 6,
    rulPct: ((CYCLE_DAYS_TOTAL - 6) / CYCLE_DAYS_TOTAL) * 100,
    status: "at-risk",
    lastEmailedAt: isoDaysAgo(2),
    contractEndsAt: isoDay(31),
  },
  {
    id: "EX-2026-05-COL-T09-ULSD",
    partner: "Colonial",
    partnerType: "stockholder",
    terminal: "Greensboro",
    terminalId: "T-09",
    product: "ULSD",
    monthlyAllotmentBbl: 4200,
    drawnBbl: 4005,
    utilizationPct: 95.4,
    ruleHorizonDays: 5,
    rulPct: ((CYCLE_DAYS_TOTAL - 5) / CYCLE_DAYS_TOTAL) * 100,
    status: "at-risk",
    contractEndsAt: isoDay(31),
  },
  {
    id: "EX-2026-05-NST-T03-PREM",
    partner: "NuStar",
    partnerType: "consignee",
    terminal: "Galena Park",
    terminalId: "T-03",
    product: "Premium",
    monthlyAllotmentBbl: 2200,
    drawnBbl: 2090,
    utilizationPct: 95,
    ruleHorizonDays: 7,
    rulPct: ((CYCLE_DAYS_TOTAL - 7) / CYCLE_DAYS_TOTAL) * 100,
    status: "at-risk",
    lastEmailedAt: isoDaysAgo(8),
    contractEndsAt: isoDay(31),
  },
]

// ---------- Procedural fill (41 more rows) ----------

const FILL_PARTNERS = [
  "Magellan",
  "Phillips 66",
  "Marathon",
  "Buckeye",
  "Colonial",
  "NuStar",
  "Valero",
  "Shell",
  "ExxonMobil",
  "Sunoco",
  "Kinder Morgan",
  "Enterprise",
  "PBF Energy",
  "HollyFrontier",
  "CITGO",
  "Chevron",
  "Plains",
  "Williams",
]

const TERMINALS: { name: string; id: string }[] = [
  { name: "Tulsa", id: "T-04" },
  { name: "Pasadena", id: "T-12" },
  { name: "Detroit", id: "T-07" },
  { name: "Linden", id: "T-02" },
  { name: "Greensboro", id: "T-09" },
  { name: "Galena Park", id: "T-03" },
  { name: "Pensacola", id: "T-11" },
  { name: "Selma", id: "T-15" },
  { name: "Wichita", id: "T-21" },
  { name: "Doraville", id: "T-08" },
  { name: "Albany", id: "T-19" },
  { name: "Chattanooga", id: "T-22" },
  { name: "Birmingham", id: "T-17" },
  { name: "Jacksonville", id: "T-25" },
  { name: "Charlotte", id: "T-18" },
]

const PRODUCTS: ExchangeProduct[] = ["Gas", "Premium", "ULSD", "Jet"]

function pseudoRandom(seed: number): () => number {
  let s = seed
  return () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
}

function buildFillRows(): Omit<ExchangeAllocation, "lifts" | "notifications">[] {
  const rng = pseudoRandom(42)
  const rows: Omit<ExchangeAllocation, "lifts" | "notifications">[] = []
  // We need 41 more rows: 7 more under-cycle, rest on-track
  let underCount = 0
  const underTarget = 7
  for (let i = 0; i < 41; i++) {
    const partner = FILL_PARTNERS[Math.floor(rng() * FILL_PARTNERS.length)]
    const term = TERMINALS[Math.floor(rng() * TERMINALS.length)]
    const product = PRODUCTS[Math.floor(rng() * PRODUCTS.length)]
    const partnerType: ExchangePartnerType = rng() > 0.5 ? "stockholder" : "consignee"
    const allotment = 1500 + Math.floor(rng() * 4500) // 1500..6000, rounded
    const roundedAllotment = Math.round(allotment / 100) * 100

    let utilization: number
    let status: ExchangeStatus
    if (underCount < underTarget && rng() < 0.4) {
      utilization = 25 + rng() * 30 // 25..55%
      status = "under"
      underCount++
    } else {
      // on-track: 55% to 78%
      utilization = 55 + rng() * 23
      status = "on-track"
    }

    const drawn = Math.round((utilization / 100) * roundedAllotment)
    const ruleHorizonDays = CYCLE_DAYS_TOTAL - CYCLE_DAYS_ELAPSED
    const lastEmailed = rng() > 0.7 ? isoDaysAgo(Math.floor(rng() * 25) + 1) : undefined

    rows.push({
      id: `EX-2026-05-${partner.slice(0, 3).toUpperCase()}-${term.id}-${product.slice(0, 3).toUpperCase()}-${i}`,
      partner,
      partnerType,
      terminal: term.name,
      terminalId: term.id,
      product,
      monthlyAllotmentBbl: roundedAllotment,
      drawnBbl: drawn,
      utilizationPct: Math.round(utilization * 10) / 10,
      ruleHorizonDays,
      rulPct: ((CYCLE_DAYS_TOTAL - ruleHorizonDays) / CYCLE_DAYS_TOTAL) * 100,
      status,
      lastEmailedAt: lastEmailed,
      contractEndsAt: isoDay(31),
    })
  }
  return rows
}

// ---------- Notifications seed for highlight rows ----------

function notesForHighlight(
  id: string,
  base: Omit<ExchangeAllocation, "lifts" | "notifications">,
): ExchangeNotification[] {
  if (!base.lastEmailedAt) return []
  return [
    {
      sentAt: base.lastEmailedAt,
      sentBy: "Mary Johnson",
      channel: "email",
      summary: `Notice: ${base.product} utilization at ${base.utilizationPct.toFixed(1)}% with ${base.ruleHorizonDays} days remaining in cycle`,
    },
  ]
}

const CARRIERS = ["Knight-Swift", "Schneider", "JB Hunt", "Werner", "Saia", "USA Truck"]

// ---------- Final export ----------

export const SEED_ALLOCATIONS: ExchangeAllocation[] = [
  ...HIGHLIGHTS.map((h) => ({
    ...h,
    lifts: genLifts(h.partner.slice(0, 3).toUpperCase(), h.drawnBbl, CARRIERS),
    notifications: notesForHighlight(h.id, h),
  })),
  ...buildFillRows().map((r) => ({
    ...r,
    lifts: genLifts(r.partner.slice(0, 3).toUpperCase(), r.drawnBbl, CARRIERS),
    notifications: [],
  })),
]

// Build daily cumulative draw series for the highlight Magellan row
export function buildDrawTrend(allocation: ExchangeAllocation): {
  day: number
  date: string
  actual: number
  expected: number
}[] {
  const series: { day: number; date: string; actual: number; expected: number }[] = []
  const total = allocation.monthlyAllotmentBbl
  const drawn = allocation.drawnBbl
  const elapsed = CYCLE_DAYS_ELAPSED
  // Actual: front-loaded, parabolic to current drawn at day elapsed
  for (let d = 1; d <= CYCLE_DAYS_TOTAL; d++) {
    const expected = (total / CYCLE_DAYS_TOTAL) * d
    let actual = 0
    if (d <= elapsed) {
      // ease-in curve to reach `drawn` at day elapsed, slightly front-loaded for over-pacing partners
      const t = d / elapsed
      const skew = allocation.status === "under" ? 1.6 : allocation.status === "over" || allocation.status === "at-risk" ? 0.75 : 1
      actual = drawn * Math.pow(t, skew)
    } else {
      actual = NaN as unknown as number // unknown for future days
    }
    series.push({
      day: d,
      date: `May ${d}`,
      actual: isNaN(actual) ? (null as unknown as number) : Math.round(actual),
      expected: Math.round(expected),
    })
  }
  return series
}

export function computeKPIs(rows: ExchangeAllocation[]): ExchangeKPIs {
  return {
    active: rows.length,
    atRisk: rows.filter((r) => r.status === "at-risk").length,
    over: rows.filter((r) => r.status === "over").length,
    under: rows.filter((r) => r.status === "under").length,
    notifiedLast7d: rows.reduce(
      (acc, r) =>
        acc +
        r.notifications.filter((n) => {
          const sent = new Date(n.sentAt).getTime()
          const sevenDays = 7 * 24 * 60 * 60 * 1000
          return Date.now() - sent < sevenDays || new Date("2026-05-22").getTime() - sent < sevenDays
        }).length,
      0,
    ) + 22, // baseline 22 historic + any new this session ≈ 23
  }
}
