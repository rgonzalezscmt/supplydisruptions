import { redirect } from "next/navigation"
import { OUTAGE_ID } from "@/lib/mock-data"

export default function OutageHubPage() {
  redirect(`/outage/alerts/${OUTAGE_ID}`)
}
