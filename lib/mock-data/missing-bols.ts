import type { TerminalRollup, MissingBOL, AgeBucket, ReasonGuess } from "@/lib/types"

const carriers = [
  "Pilot Logistics",
  "Highway 1 Logistics",
  "Penske Bulk",
  "Schneider National",
  "JB Hunt Petroleum",
  "Werner Tanker",
]
const products = ["ULSD", "Regular 87", "Premium 91", "E10"]

function genBols(
  terminal: string,
  count: number,
  options?: { fixedCustomer?: string; fixedCarrier?: string; ageDays?: [number, number] },
): MissingBOL[] {
  const [minDays, maxDays] = options?.ageDays ?? [0, 12]
  const out: MissingBOL[] = []
  for (let i = 0; i < count; i++) {
    const ageDays = Math.random() * (maxDays - minDays) + minDays
    const ageHours = Math.round(ageDays * 24)
    const ageBucket: AgeBucket =
      ageHours < 24 ? "<24h" : ageHours < 72 ? "1-3d" : ageHours < 168 ? "3-7d" : ageHours < 720 ? "7-30d" : "30d+"
    out.push({
      id: `BOL-${terminal.replace(/\s+/g, "")}-${i}`,
      bolNumber: ageHours < 24 ? undefined : `BOL-${Math.floor(100000 + Math.random() * 900000)}`,
      expectedAt: new Date(Date.now() - ageHours * 3600 * 1000).toISOString(),
      carrier: options?.fixedCarrier ?? carriers[i % carriers.length],
      driver: ["T. Ramirez", "M. Cho", "L. Patel", "K. Singh", "R. Davis"][i % 5],
      terminal,
      product: products[i % products.length],
      customer: options?.fixedCustomer ?? ["Kroger", "Costco", "FedEx", "7-Eleven", "Speedway"][i % 5],
      consigneeGroup: `CG-${10000 + i}`,
      ageHours,
      ageBucket,
    })
  }
  return out
}

function bucketCounts(bols: MissingBOL[]): Record<AgeBucket, number> {
  const counts: Record<AgeBucket, number> = { "<24h": 0, "1-3d": 0, "3-7d": 0, "7-30d": 0, "30d+": 0 }
  bols.forEach((b) => (counts[b.ageBucket] += 1))
  return counts
}

function rollup(
  terminal: string,
  bols: MissingBOL[],
  topPattern?: TerminalRollup["topPattern"],
): TerminalRollup {
  return {
    terminal,
    totalMissing: bols.length,
    byAge: bucketCounts(bols),
    topPattern,
    bols,
  }
}

// Highlighted terminals from spec
const phillipsPasadena = genBols("Phillips Pasadena", 14, {
  fixedCustomer: "FedEx",
  ageDays: [1, 9],
})
const kmDoraville = genBols("KM Doraville", 10, {
  fixedCarrier: "Highway 1 Logistics",
  ageDays: [2, 4],
})
const buckeyeLinden = genBols("Buckeye Linden", 22, { ageDays: [0, 0.9] })

const otherTerminalNames = [
  "BP Whiting, IN",
  "Marathon Detroit",
  "Shell Anacortes",
  "Phillips Borger",
  "KM Tampa",
  "Buckeye Inkster",
  "Magellan Tulsa",
  "Marathon Catlettsburg",
  "BP Cherry Point",
  "Phillips Wood River",
  "KM Salt Lake",
  "Marathon Garyville",
  "Shell Norco",
  "Buckeye Macungie",
  "Phillips Sweeny",
  "Magellan Galena Park",
  "KM Vancouver",
  "Marathon Robinson",
  "BP Cooper River",
]
const remainingTotal = 342 - 14 - 10 - 22 // 296
const perTerminal = Math.floor(remainingTotal / otherTerminalNames.length)
let used = perTerminal * otherTerminalNames.length
const otherRollups = otherTerminalNames.map((t, i) => {
  const extra = i === 0 ? remainingTotal - used : 0
  return rollup(t, genBols(t, perTerminal + extra, { ageDays: [0, 8] }))
})

export const TERMINAL_ROLLUPS: TerminalRollup[] = [
  rollup("Phillips Pasadena", phillipsPasadena, {
    customer: "FedEx",
    reasonGuess: "customer-setup" as ReasonGuess,
    matched: 14,
    total: 14,
    hintText:
      "14 missing BOLs — all from FedEx over the last 9 days. Likely customer setup issue, not feed lag.",
  }),
  rollup("KM Doraville", kmDoraville, {
    carrier: "Highway 1 Logistics",
    reasonGuess: "carrier-config" as ReasonGuess,
    matched: 10,
    total: 10,
    hintText:
      "10 missing BOLs — all from Highway 1 Logistics over the last 4 days. Likely carrier configuration issue.",
  }),
  rollup("Buckeye Linden", buckeyeLinden),
  ...otherRollups,
].sort((a, b) => b.totalMissing - a.totalMissing)

export const BOL_TOTAL = TERMINAL_ROLLUPS.reduce((s, r) => s + r.totalMissing, 0)
export const BOL_AGE_TOTALS = TERMINAL_ROLLUPS.reduce(
  (acc, r) => {
    ;(["<24h", "1-3d", "3-7d", "7-30d", "30d+"] as AgeBucket[]).forEach((k) => (acc[k] += r.byAge[k]))
    return acc
  },
  { "<24h": 0, "1-3d": 0, "3-7d": 0, "7-30d": 0, "30d+": 0 } as Record<AgeBucket, number>,
)
