// Mock data for FOH Supply Outage Management demo
// Scenario: BP Chicago Terminal outage, divert to Whiting, IN

export const OUTAGE_ID = "CHI-OUT-2026-05-22"
export const RUN_ID = "CHI-RUN-001"

export const consignees = [
  { cg: "CG-10421", name: "BP #4412 Naperville", tier: "T1", channel: "Branded", marketer: "BP", products: "Regular 87, Premium 91", planned: 120000, loaded: 42000, gap: 78000, deny: "ZZZ", alt: "Yes · 3" },
  { cg: "CG-10477", name: "BP #3291 Whiting, IN", tier: "T1", channel: "Branded", marketer: "BP", products: "Regular 87, Premium 91", planned: 96000, loaded: 28500, gap: 67500, deny: "ZZZ", alt: "Yes · 3" },
  { cg: "CG-10512", name: "BP #22180 Schaumburg", tier: "T1", channel: "Branded", marketer: "BP", products: "Regular 87", planned: 84000, loaded: 18000, gap: 66000, deny: "07", alt: "Yes · 2" },
  { cg: "CG-11823", name: "7-Eleven #31005 Chicago", tier: "T2", channel: "Unbranded", marketer: "7-Eleven", products: "Regular 87, Premium 91", planned: 72000, loaded: 22000, gap: 50000, deny: "ZZZ", alt: "Yes · 2" },
  { cg: "CG-12900", name: "Costco #77821 Downers Grove", tier: "T2", channel: "Unbranded", marketer: "Costco", products: "Regular 87", planned: 68000, loaded: 20000, gap: 48000, deny: "ZZZ", alt: "Partial" },
  { cg: "CG-13004", name: "BP #1104 Aurora", tier: "T2", channel: "Branded", marketer: "BP", products: "Regular 87, Premium 91", planned: 60000, loaded: 15000, gap: 45000, deny: "07", alt: "Yes · 3" },
  { cg: "CG-13208", name: "BP #5510 Evanston", tier: "T2", channel: "Branded", marketer: "BP", products: "Regular 87", planned: 54000, loaded: 14000, gap: 40000, deny: "ZZZ", alt: "Yes · 3" },
]

export const executionRows = [
  { seq: 1, cg: "CG-10421", consignee: "BP #4412", product: "Regular 87", channel: "Branded", from: "Chicago", to: "Whiting, IN", gal: 42000, status: "success", latency: "1.8s", deny: "—" },
  { seq: 2, cg: "CG-10421", consignee: "BP #4412", product: "Premium 91", channel: "Branded", from: "Chicago", to: "Whiting, IN", gal: 36000, status: "success", latency: "2.0s", deny: "—" },
  { seq: 3, cg: "CG-10477", consignee: "BP #3291", product: "Regular 87", channel: "Branded", from: "Chicago", to: "Whiting, IN", gal: 36000, status: "success", latency: "1.6s", deny: "—" },
  { seq: 4, cg: "CG-10477", consignee: "BP #3291", product: "Premium 91", channel: "Branded", from: "Chicago", to: "Whiting, IN", gal: 31500, status: "success", latency: "2.1s", deny: "—" },
  { seq: 5, cg: "CG-10512", consignee: "BP #22180", product: "Regular 87", channel: "Branded", from: "Chicago", to: "Whiting, IN", gal: 66000, status: "in_flight", latency: "0.9s", deny: "—" },
  { seq: 6, cg: "CG-11823", consignee: "7-Eleven #31005", product: "Regular 87", channel: "Unbranded", from: "Chicago", to: "Whiting, IN", gal: 28000, status: "retry", latency: "3.0s", deny: "05" },
  { seq: 7, cg: "CG-11823", consignee: "7-Eleven #31005", product: "Premium 91", channel: "Unbranded", from: "Chicago", to: "Whiting, IN", gal: 22000, status: "retry", latency: "3.1s", deny: "05" },
  { seq: 8, cg: "CG-12900", consignee: "Costco #77821", product: "Regular 87", channel: "Unbranded", from: "Chicago", to: "Whiting, IN", gal: 48000, status: "in_flight", latency: "1.2s", deny: "—" },
  { seq: 9, cg: "CG-13004", consignee: "BP #1104", product: "Regular 87", channel: "Branded", from: "Chicago", to: "Whiting, IN", gal: 27000, status: "success", latency: "1.7s", deny: "—" },
  { seq: 10, cg: "CG-13004", consignee: "BP #1104", product: "Premium 91", channel: "Branded", from: "Chicago", to: "Whiting, IN", gal: 18000, status: "queued", latency: "—", deny: "—" },
]

export const pacingRows = [
  { cg: "CG-10421", name: "BP #4412", plan: 78000, whiting: 48200, chicago: 0, delta: -29800, pct: 62, color: "green", trend: "Above Trend", trendColor: "green" as const },
  { cg: "CG-10477", name: "BP #3291", plan: 67500, whiting: 39200, chicago: 0, delta: -28300, pct: 58, color: "green", trend: "On Track", trendColor: "yellow" as const },
  { cg: "CG-10512", name: "BP #22180", plan: 66000, whiting: 36300, chicago: 0, delta: -29700, pct: 55, color: "yellow", trend: "On Track", trendColor: "yellow" as const },
  { cg: "CG-11823", name: "7-Eleven #31005", plan: 50000, whiting: 26000, chicago: 0, delta: -24000, pct: 52, color: "yellow", trend: "On Track", trendColor: "yellow" as const },
  { cg: "CG-12900", name: "Costco #77821", plan: 48000, whiting: 14400, chicago: 0, delta: -33600, pct: 30, color: "red", trend: "At Risk", trendColor: "red" as const },
  { cg: "CG-13004", name: "BP #1104", plan: 45000, whiting: 27000, chicago: 0, delta: -18000, pct: 60, color: "green", trend: "Above Trend", trendColor: "green" as const },
]

export const customerMessages = [
  { consignee: "BP #4412", channel: "Email", channelColor: "blue", preview: '"Chicago is back online. Tonight\'s remaining allocation (19.8K gal Regular 87) restores at Chicago at 8 PM. Your BOLs at Whiting, IN are unchanged."', status: "Review", statusColor: "yellow" },
  { consignee: "BP #3291", channel: "Email", channelColor: "blue", preview: '"Chicago is back online. 18.2K gal Regular 87 restores at Chicago at 8 PM. No action needed."', status: "Review", statusColor: "yellow" },
  { consignee: "BP #22180", channel: "SMS+Email", channelColor: "purple", preview: '"Chicago online. Your remaining Regular 87 allocation restores 8 PM. Thanks for your patience."', status: "Review", statusColor: "yellow" },
  { consignee: "7-Eleven #31005", channel: "Email", channelColor: "blue", preview: '"Service restored at Chicago. Tonight\'s remaining allocation is back."', status: "Approved", statusColor: "green" },
  { consignee: "Costco #77821", channel: "Email", channelColor: "blue", preview: '"Chicago online. Costco carrier: recommend pausing Whiting, IN pickups after 8:15 PM."', status: "Needs review · pacing flag", statusColor: "orange" },
]

export const volumeImpactData = [
  { time: "3 PM", planned: 60, atRisk: 60, recovered: 60, residual: 5 },
  { time: "4 PM", planned: 80, atRisk: 40, recovered: 75, residual: 8 },
  { time: "5 PM", planned: 100, atRisk: 20, recovered: 90, residual: 12 },
  { time: "6 PM", planned: 130, atRisk: 12, recovered: 110, residual: 18 },
  { time: "7 PM", planned: 150, atRisk: 8, recovered: 135, residual: 22 },
  { time: "8 PM", planned: 170, atRisk: 6, recovered: 160, residual: 28 },
]

// Per-scenario volume curves (next 6 hrs, k gal cumulative)
// recovered + residual ≈ planned for each scenario
export const scenarioVolumeData: Record<
  "playbook" | "a" | "b" | "c",
  {
    label: string
    accent: string
    rows: { time: string; planned: number; atRisk: number; recovered: number; residual: number }[]
  }
> = {
  playbook: {
    label: "Recovered (Playbook · Lose Chicago)",
    accent: "#5b21b6",
    rows: [
      { time: "3 PM", planned: 60, atRisk: 60, recovered: 58, residual: 2 },
      { time: "4 PM", planned: 80, atRisk: 40, recovered: 70, residual: 10 },
      { time: "5 PM", planned: 100, atRisk: 20, recovered: 84, residual: 16 },
      { time: "6 PM", planned: 130, atRisk: 12, recovered: 102, residual: 28 },
      { time: "7 PM", planned: 150, atRisk: 8, recovered: 120, residual: 30 },
      { time: "8 PM", planned: 170, atRisk: 6, recovered: 140, residual: 30 },
    ],
  },
  a: {
    label: "Recovered (Scenario A · Branded only)",
    accent: "#137a3f",
    rows: [
      { time: "3 PM", planned: 60, atRisk: 60, recovered: 48, residual: 12 },
      { time: "4 PM", planned: 80, atRisk: 40, recovered: 58, residual: 22 },
      { time: "5 PM", planned: 100, atRisk: 20, recovered: 70, residual: 30 },
      { time: "6 PM", planned: 130, atRisk: 12, recovered: 85, residual: 45 },
      { time: "7 PM", planned: 150, atRisk: 8, recovered: 96, residual: 54 },
      { time: "8 PM", planned: 170, atRisk: 6, recovered: 110, residual: 60 },
    ],
  },
  b: {
    label: "Recovered (Scenario B · Branded + Unbranded)",
    accent: "#137a3f",
    rows: [
      { time: "3 PM", planned: 60, atRisk: 60, recovered: 60, residual: 5 },
      { time: "4 PM", planned: 80, atRisk: 40, recovered: 75, residual: 8 },
      { time: "5 PM", planned: 100, atRisk: 20, recovered: 90, residual: 12 },
      { time: "6 PM", planned: 130, atRisk: 12, recovered: 110, residual: 18 },
      { time: "7 PM", planned: 150, atRisk: 8, recovered: 135, residual: 22 },
      { time: "8 PM", planned: 170, atRisk: 6, recovered: 160, residual: 28 },
    ],
  },
  c: {
    label: "Recovered (Scenario C · All Gasoline split)",
    accent: "#0b3d91",
    rows: [
      { time: "3 PM", planned: 60, atRisk: 60, recovered: 62, residual: 2 },
      { time: "4 PM", planned: 80, atRisk: 40, recovered: 78, residual: 4 },
      { time: "5 PM", planned: 100, atRisk: 20, recovered: 96, residual: 6 },
      { time: "6 PM", planned: 130, atRisk: 12, recovered: 122, residual: 10 },
      { time: "7 PM", planned: 150, atRisk: 8, recovered: 144, residual: 12 },
      { time: "8 PM", planned: 170, atRisk: 6, recovered: 164, residual: 14 },
    ],
  },
}

export const liveLoadingRows = [
  { cg: "CG-10421", name: "BP #4412 Naperville", terminal: "Whiting, IN", product: "Reg 87 + Prem 91", planned: 78000, loaded: 76100, recovery: 98, lastBol: "3:48 PM", status: "On pace", statusTone: "green" },
  { cg: "CG-10477", name: "BP #3291 Whiting, IN", terminal: "Whiting, IN", product: "Reg 87 + Prem 91", planned: 67500, loaded: 64800, recovery: 96, lastBol: "3:46 PM", status: "On pace", statusTone: "green" },
  { cg: "CG-10512", name: "BP #22180 Schaumburg", terminal: "Whiting, IN", product: "Regular 87", planned: 66000, loaded: 61300, recovery: 93, lastBol: "3:44 PM", status: "On pace", statusTone: "green" },
  { cg: "CG-11823", name: "7-Eleven #31005 Chicago", terminal: "Whiting, IN", product: "Reg 87 + Prem 91", planned: 50000, loaded: 44200, recovery: 88, lastBol: "3:42 PM", status: "Catching up", statusTone: "blue" },
  { cg: "CG-12900", name: "Costco #77821 Downers Grove", terminal: "Whiting, IN", product: "Regular 87", planned: 48000, loaded: 38400, recovery: 80, lastBol: "3:31 PM", status: "Watch — dwell", statusTone: "orange" },
  { cg: "CG-13004", name: "BP #1104 Aurora", terminal: "Mt Vernon, IN (spot)", product: "Reg 87 + Prem 91", planned: 45000, loaded: 43800, recovery: 97, lastBol: "3:47 PM", status: "Spot lift", statusTone: "green" },
  { cg: "CG-13208", name: "BP #5510 Evanston", terminal: "Whiting, IN", product: "Regular 87", planned: 40000, loaded: 37200, recovery: 93, lastBol: "3:45 PM", status: "On pace", statusTone: "green" },
]

export const liveVolumeData = [
  { time: "T+0", plan: 0, whiting: 0, chicago: 0 },
  { time: "T+15", plan: 90, whiting: 75, chicago: 0 },
  { time: "T+30", plan: 200, whiting: 180, chicago: 0 },
  { time: "T+45", plan: 320, whiting: 290, chicago: 0 },
  { time: "T+60", plan: 440, whiting: 410, chicago: 0 },
  { time: "T+72", plan: 540, whiting: 512, chicago: 12 },
]
