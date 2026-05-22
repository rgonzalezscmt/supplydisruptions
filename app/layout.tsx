import type { Metadata } from "next"
import { Inter, JetBrains_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
})
const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
})

export const metadata: Metadata = {
  title: "FOH · Supply Outage Management",
  description:
    "DTN Fuel Operations Hub — terminal outage detection, modeling, execution, and resolution.",
  generator: "v0.app",
}

export const viewport = {
  themeColor: "#0b1220",
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable} bg-canvas`}>
      <body className="font-sans antialiased bg-canvas text-ink-900 selection:bg-brand-100 selection:text-brand-900">
        {children}
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  )
}
