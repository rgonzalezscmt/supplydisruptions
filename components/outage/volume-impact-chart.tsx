"use client"

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from "recharts"
import { scenarioVolumeData } from "@/lib/mock-data"

type Scenario = "playbook" | "a" | "b" | "c"

export function VolumeImpactChart({ scenario = "b" }: { scenario?: Scenario }) {
  const cfg = scenarioVolumeData[scenario]
  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={cfg.rows} margin={{ top: 8, right: 24, left: -8, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#eef1f5" vertical={false} />
          <XAxis dataKey="time" tick={{ fontSize: 11, fill: "#8897ad" }} axisLine={false} tickLine={false} />
          <YAxis
            tick={{ fontSize: 11, fill: "#8897ad" }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `${v}k`}
          />
          <Tooltip contentStyle={{ fontSize: 12, borderRadius: 6, border: "1px solid #e3e8ef" }} />
          <Legend wrapperStyle={{ fontSize: 11 }} iconType="line" />
          <Line
            type="monotone"
            dataKey="planned"
            name="Planned"
            stroke="#0b3d91"
            strokeWidth={2}
            strokeDasharray="4 3"
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="atRisk"
            name="At Risk w/o action"
            stroke="#c1272d"
            strokeWidth={2}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="recovered"
            name={cfg.label}
            stroke={cfg.accent}
            strokeWidth={2.5}
            dot={{ r: 3, fill: cfg.accent }}
          />
          <Line
            type="monotone"
            dataKey="residual"
            name="Residual gap"
            stroke="#eab308"
            strokeWidth={2}
            strokeDasharray="2 2"
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
