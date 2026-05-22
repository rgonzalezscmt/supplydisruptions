import { AppShell, Crumb, CrumbSep } from "@/components/shell/app-shell"
import { Settings as SettingsIcon } from "lucide-react"

export default function SettingsPage() {
  return (
    <AppShell
      crumbs={
        <>
          <Crumb href="/">Fuel Ops</Crumb>
          <CrumbSep />
          <Crumb active>Settings</Crumb>
        </>
      }
    >
      <div className="p-6">
        <div className="bg-white rounded-lg border border-[#e3e8ef] p-10 flex flex-col items-center justify-center text-center min-h-[480px]">
          <div className="w-14 h-14 rounded-full bg-[#edf2f9] flex items-center justify-center mb-4">
            <SettingsIcon className="w-7 h-7 text-[#0b3d91]" />
          </div>
          <h2 className="text-xl font-semibold text-[#0d1b2a] mb-1.5">Settings</h2>
          <p className="text-sm text-[#5a6b80] max-w-md">
            Workspace preferences, region defaults, notification routing, and integrations. Not
            part of the outage management demo flow.
          </p>
        </div>
      </div>
    </AppShell>
  )
}
