// Shared types for Denied Authorizations + BOL Recon
export type Responsibility =
  | "Customer Deny"
  | "Allocation Setup"
  | "Terminal Transmission"
  | "Other"

export interface DenialEvent {
  id: string
  customerId: string
  customerName: string
  terminal: string
  terminalGroup: string
  timestamp: string
  denyCode: string
  denyLabel: string
  responsibility: Responsibility
  resolved?: { at: string; via: "pre-flight" | "bulk" | "manual" }
}

export type ChecklistStatus = "pass" | "fail" | "warn" | "skip" | "pending"

export interface ChecklistItem {
  id: string
  step: number
  label: string
  detail: string
  status: ChecklistStatus
  evidence?: string
  fixAction?: { label: string; writesResponsibility?: Responsibility }
}

export interface DenialCheck {
  id: string
  sourceEventId: string
  timestamp: string
  carrier: string
  driver: string
  truck: string
  terminal: string
  product: string
  customerId: string
  customer: string
  denyCode: string
  denyLabel: string
  rootCause: string
  diagnosedInSec: number
  similar7d: number
  predictedResponsibility: Responsibility
  checklist: ChecklistItem[]
}

export interface BulkCluster {
  rootCause: string
  responsibility: Responsibility
  count: number
  eventIds: string[]
  bulkFixable: boolean
  fixAction?: { label: string; impact: string }
  confidencePct?: number
  tone: "purple" | "red" | "orange" | "gray"
}

export interface BulkDiagnosis {
  customerId: string
  customerName: string
  windowStart: string
  windowEnd: string
  totalEvents: number
  clusters: BulkCluster[]
  topCluster: BulkCluster
}

// BOL Reconciliation
export type AgeBucket = "<24h" | "1-3d" | "3-7d" | "7-30d" | "30d+"
export type ReasonGuess = "feed-lag" | "customer-setup" | "carrier-config" | "unknown"

export interface MissingBOL {
  id: string
  bolNumber?: string
  expectedAt: string
  carrier: string
  driver?: string
  terminal: string
  product: string
  customer: string
  consigneeGroup: string
  ageHours: number
  ageBucket: AgeBucket
}

export interface TerminalRollup {
  terminal: string
  totalMissing: number
  byAge: Record<AgeBucket, number>
  topPattern?: {
    customer?: string
    carrier?: string
    reasonGuess: ReasonGuess
    matched: number
    total: number
    hintText: string
  }
  bols: MissingBOL[]
}
