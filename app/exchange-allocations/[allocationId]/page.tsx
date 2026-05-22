"use client"

import { Suspense, use } from "react"
import { ExchangeDashboard } from "@/components/exchange/dashboard"

export default function ExchangeAllocationDetailPage({
  params,
}: {
  params: Promise<{ allocationId: string }>
}) {
  const { allocationId } = use(params)
  return (
    <Suspense fallback={null}>
      <ExchangeDashboard initialOpenAllocationId={decodeURIComponent(allocationId)} />
    </Suspense>
  )
}
