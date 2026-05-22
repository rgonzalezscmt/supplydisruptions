"use client"

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { liveVolumeData } from "@/lib/mock-data"

export function LiveVolumeChart() {
  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={liveVolumeData} margin={{ top: 8, right: 24, left: -8, bottom: 0 }}>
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
            dataKey="plan"
            name="Plan (pre-outage)"
            stroke="#0b3d91"
            strokeWidth={2}
            strokeDasharray="4 3"
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="whiting"
            name="Actual @ Whiting, IN"
            stroke="#137a3f"
            strokeWidth={2.5}
            dot={{ r: 3, fill: "#137a3f" }}
          />
          <Line
            type="monotone"
            dataKey="chicago"
            name="Actual @ Chicago (orig)"
            stroke="#c1272d"
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
