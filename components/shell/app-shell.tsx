"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, type ReactNode } from "react"
import {
  Search,
  Bell,
  ChevronRight,
  ChevronDown,
  Command,
  LayoutDashboard,
  AlertOctagon,
  ShieldAlert,
  FileWarning,
  Repeat,
  Settings,
} from "lucide-react"
import { OUTAGE_ID, RUN_ID } from "@/lib/mock-data"

type NavItem = {
  label: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  matchPrefix: string | string[]
  badge?: string
}

const primaryNav: NavItem[] = [
  { label: "Home", href: "/", icon: LayoutDashboard, matchPrefix: ["/exact:/"] },
  {
    label: "Outage Management",
    href: `/outage/alerts/${OUTAGE_ID}`,
    icon: AlertOctagon,
    matchPrefix: "/outage",
    badge: "1",
  },
  { label: "Denied Authorizations", href: "/denials", icon: ShieldAlert, matchPrefix: "/denials" },
  { label: "BOL Reconciliation", href: "/bol-recon", icon: FileWarning, matchPrefix: "/bol-recon" },
  { label: "Exchange Allocations", href: "/exchange-allocations", icon: Repeat, matchPrefix: "/exchange-allocations" },
]

const secondaryNav: NavItem[] = [
  { label: "Settings", href: "/settings", icon: Settings, matchPrefix: "/settings" },
]

function isActive(pathname: string, matchPrefix: string | string[]): boolean {
  const list = Array.isArray(matchPrefix) ? matchPrefix : [matchPrefix]
  return list.some((m) => {
    if (m.startsWith("/exact:")) return pathname === m.slice(7)
    return pathname === m || pathname.startsWith(m + "/")
  })
}

// Sub-nav per active section
function getSubNav(pathname: string): { label: string; href: string; active: boolean }[] | null {
  if (pathname.startsWith("/outage")) {
    return [
      { label: "Alert Detail", href: `/outage/alerts/${OUTAGE_ID}`, active: pathname.startsWith("/outage/alerts") },
      { label: "Scenarios", href: "/outage/scenarios", active: pathname.startsWith("/outage/scenarios") },
      { label: "Execute", href: `/outage/execute/${RUN_ID}`, active: pathname.startsWith("/outage/execute") },
      { label: "Live Volume", href: `/outage/live/${RUN_ID}`, active: pathname.startsWith("/outage/live") },
      { label: "Resolve", href: `/outage/resolve/${RUN_ID}`, active: pathname.startsWith("/outage/resolve") },
    ]
  }
  if (pathname.startsWith("/denials")) {
    return [
      { label: "Dashboard", href: "/denials", active: pathname === "/denials" },
      { label: "By Customer", href: "/denials/customers", active: pathname.startsWith("/denials/customers") },
      {
        label: "Denials Checklist",
        href: "/denials/D-001",
        active: /^\/denials\/(?!customers)[^/]+$/.test(pathname),
      },
    ]
  }
  return null
}

function Rail({ pathname }: { pathname: string }) {
  const subNav = getSubNav(pathname)
  return (
    <aside className="hidden md:flex flex-col w-[232px] shrink-0 bg-[var(--color-rail)] border-r border-[var(--color-rail-border)] text-[var(--color-rail-ink)]">
      <div className="h-14 px-4 flex items-center gap-2.5 border-b border-[var(--color-rail-border)]">
        <div
          className="w-7 h-7 rounded-md flex items-center justify-center font-bold text-[11px] text-[var(--color-rail)]"
          style={{ background: "linear-gradient(135deg,#00a651,#ffd400)" }}
        >
          BP
        </div>
        <div className="flex flex-col leading-tight">
          <span className="text-[12px] font-semibold text-white tracking-tight">Fuel Ops Hub</span>
          <span className="text-[10.5px] text-[var(--color-rail-ink-muted)] tracking-wide">DTN · Production</span>
        </div>
      </div>

      <button className="mx-3 mt-3 mb-2 flex items-center justify-between gap-2 px-2.5 h-9 rounded-md border border-[var(--color-rail-border)] hover:bg-[var(--color-rail-hover)] transition-colors text-left">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-5 h-5 rounded bg-[var(--color-brand-600)] flex items-center justify-center text-[10px] font-bold text-white">
            BP
          </div>
          <span className="text-[12px] text-white truncate">BP North America</span>
        </div>
        <ChevronDown className="w-3.5 h-3.5 text-[var(--color-rail-ink-muted)]" />
      </button>

      <nav className="px-2 pt-2 flex-1 overflow-y-auto">
        <div className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--color-rail-ink-muted)]">
          Workspace
        </div>
        <ul className="space-y-0.5">
          {primaryNav.map((it) => {
            const active = isActive(pathname, it.matchPrefix)
            const Icon = it.icon
            return (
              <li key={it.href}>
                <Link
                  href={it.href}
                  className={`relative flex items-center gap-2 h-8 px-2.5 rounded-md text-[12.5px] transition-colors ${
                    active
                      ? "bg-[var(--color-rail-active)] text-white font-medium"
                      : "text-[var(--color-rail-ink)] hover:bg-[var(--color-rail-hover)] hover:text-white"
                  }`}
                >
                  {active && (
                    <span className="absolute left-0 top-1.5 bottom-1.5 w-[2px] rounded-r bg-[var(--color-brand-500)]" />
                  )}
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="flex-1 truncate">{it.label}</span>
                  {it.badge && (
                    <span className="text-[10px] font-semibold px-1.5 h-[18px] inline-flex items-center justify-center rounded bg-[var(--color-danger-600)] text-white tabular-nums">
                      {it.badge}
                    </span>
                  )}
                </Link>
              </li>
            )
          })}
        </ul>

        {subNav && (
          <>
            <div className="mt-4 px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--color-rail-ink-muted)]">
              Section
            </div>
            <ul className="space-y-0.5">
              {subNav.map((s) => (
                <li key={s.href}>
                  <Link
                    href={s.href}
                    className={`flex items-center gap-2 h-7 pl-7 pr-2.5 rounded-md text-[12px] transition-colors ${
                      s.active
                        ? "text-white bg-[var(--color-rail-hover)]"
                        : "text-[var(--color-rail-ink-muted)] hover:text-white hover:bg-[var(--color-rail-hover)]"
                    }`}
                  >
                    {s.label}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </nav>

      <div className="px-2 pb-3 border-t border-[var(--color-rail-border)] pt-2 mt-2">
        <ul className="space-y-0.5">
          {secondaryNav.map((it) => {
            const active = isActive(pathname, it.matchPrefix)
            const Icon = it.icon
            return (
              <li key={it.href}>
                <Link
                  href={it.href}
                  className={`flex items-center gap-2 h-8 px-2.5 rounded-md text-[12.5px] transition-colors ${
                    active
                      ? "bg-[var(--color-rail-active)] text-white"
                      : "text-[var(--color-rail-ink)] hover:bg-[var(--color-rail-hover)] hover:text-white"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  {it.label}
                </Link>
              </li>
            )
          })}
        </ul>

        <div className="mt-3 flex items-center gap-2 px-2 py-2 rounded-md border border-[var(--color-rail-border)]">
          <div className="w-7 h-7 rounded-full bg-[var(--color-brand-600)] text-white text-[11px] font-semibold flex items-center justify-center">
            MJ
          </div>
          <div className="flex-1 min-w-0 leading-tight">
            <div className="text-[12px] text-white truncate">Mary Johnson</div>
          </div>
        </div>
      </div>
    </aside>
  )
}

function TopBar({ crumbs, showQueue }: { crumbs: ReactNode; showQueue?: boolean }) {
  return (
    <header className="h-14 bg-surface border-b border-line flex items-center px-5 gap-4 shrink-0">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 min-w-0 text-[12.5px]">
        {crumbs}
      </nav>
      <div className="flex-1" />
      <div className="hidden lg:flex items-center gap-2 w-[320px] h-9 px-3 rounded-md border border-line bg-surface-sunken text-ink-400 hover:border-line-strong transition-colors cursor-pointer">
        <Search className="w-3.5 h-3.5" />
        <span className="text-[12.5px] flex-1">Search outages, terminals, customers…</span>
        <kbd className="inline-flex items-center gap-0.5 px-1.5 h-[18px] rounded border border-line bg-surface text-ink-500 text-[10px] font-medium">
          <Command className="w-2.5 h-2.5" />K
        </kbd>
      </div>
      {showQueue && (
        <Link
          href="/"
          className="hidden md:inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md border border-line bg-surface text-ink-700 hover:bg-surface-sunken text-[11.5px] font-medium transition-colors"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-danger-600" />
          Queue · 3
        </Link>
      )}
      <div className="hidden md:inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full bg-success-50 border border-success-100 text-success-700 text-[10.5px] font-semibold uppercase tracking-wider">
        <span className="w-1.5 h-1.5 rounded-full bg-success-600" />
        Live
      </div>
      <button
        aria-label="Notifications"
        className="relative w-9 h-9 rounded-md hover:bg-surface-sunken flex items-center justify-center text-ink-500 hover:text-ink-900 transition-colors"
      >
        <Bell className="w-[17px] h-[17px]" />
        <span className="absolute top-1.5 right-2 w-1.5 h-1.5 rounded-full bg-danger-600 ring-2 ring-surface" />
      </button>
      <div
        className="w-8 h-8 rounded-full bg-brand-600 text-white font-semibold flex items-center justify-center text-[11px] cursor-pointer"
        aria-label="Account"
      >
        MJ
      </div>
    </header>
  )
}

export function AppShell({
  crumbs,
  children,
  showQueue,
}: {
  crumbs: ReactNode
  children: ReactNode
  showQueue?: boolean
}) {
  const pathname = usePathname() ?? "/"
  const router = useRouter()

  // Keyboard shortcuts: g+letter combo navigation + ← → on outage flow
  useEffect(() => {
    let gMode = false
    let gTimer: ReturnType<typeof setTimeout> | null = null
    const outageOrder = [
      `/outage/alerts/${OUTAGE_ID}`,
      "/outage/scenarios",
      `/outage/execute/${RUN_ID}`,
      `/outage/live/${RUN_ID}`,
      `/outage/resolve/${RUN_ID}`,
    ]
    const handler = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t && ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName)) return
      if (e.metaKey || e.ctrlKey || e.altKey) return

      if (gMode) {
        gMode = false
        if (gTimer) clearTimeout(gTimer)
        if (e.key === "h") router.push("/")
        else if (e.key === "o") router.push(`/outage/alerts/${OUTAGE_ID}`)
        else if (e.key === "d") router.push("/denials")
        else if (e.key === "c") router.push("/denials/customers")
        else if (e.key === "b") router.push("/bol-recon")
        return
      }
      if (e.key === "g") {
        gMode = true
        gTimer = setTimeout(() => (gMode = false), 800)
        return
      }
      // Outage flow arrow navigation
      if (pathname.startsWith("/outage")) {
        const idx = outageOrder.findIndex((p) => pathname.startsWith(p))
        if (idx >= 0) {
          if (e.key === "ArrowRight" && idx < outageOrder.length - 1) router.push(outageOrder[idx + 1])
          if (e.key === "ArrowLeft" && idx > 0) router.push(outageOrder[idx - 1])
        }
      }
    }
    window.addEventListener("keydown", handler)
    return () => {
      window.removeEventListener("keydown", handler)
      if (gTimer) clearTimeout(gTimer)
    }
  }, [router, pathname])

  return (
    <div className="flex h-screen overflow-hidden bg-canvas">
      <Rail pathname={pathname} />
      <div className="flex flex-col flex-1 min-w-0">
        <TopBar crumbs={crumbs} showQueue={showQueue} />
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  )
}

export function Crumb({
  children,
  href,
  active,
}: {
  children: ReactNode
  href?: string
  active?: boolean
}) {
  if (active) return <span className="text-ink-900 font-medium truncate">{children}</span>
  if (href)
    return (
      <Link href={href} className="text-ink-500 hover:text-ink-900 transition-colors truncate">
        {children}
      </Link>
    )
  return <span className="text-ink-500 truncate">{children}</span>
}

export function CrumbSep() {
  return <ChevronRight className="w-3.5 h-3.5 text-ink-300 shrink-0" />
}
