import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  LineChart,
  Line,
} from "recharts";
import { CHART_COLORS } from "../constants";

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "rgba(16,23,41,0.95)",
      border: "1px solid rgba(99,179,237,0.2)",
      borderRadius: 8,
      padding: "10px 14px",
      fontSize: 12,
      color: "#e2e8f0",
    }}>
      <div style={{ fontWeight: 600, marginBottom: 4 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color, marginTop: 2 }}>
          {p.name}: {p.value.toLocaleString()}
        </div>
      ))}
    </div>
  );
};

const axisStyle = {
  fontSize: 11,
  fill: "#64748b",
  fontFamily: "Inter, sans-serif",
};

export function GradientAreaChart({ data, dataKey = "count", nameKey = "year", color = CHART_COLORS[0], id = "area1" }) {
  if (!data?.length) return <span style={{ color: "var(--text-muted)" }}>No data</span>;
  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
        <defs>
          <linearGradient id={`areaGrad-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.35} />
            <stop offset="100%" stopColor={color} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,179,237,0.06)" vertical={false} />
        <XAxis dataKey={nameKey} tick={axisStyle} axisLine={false} tickLine={false} />
        <YAxis tick={axisStyle} axisLine={false} tickLine={false} width={45} />
        <Tooltip content={<CustomTooltip />} />
        <Area
          type="monotone"
          dataKey={dataKey}
          stroke={color}
          strokeWidth={2.5}
          fill={`url(#areaGrad-${id})`}
          animationDuration={1000}
          dot={false}
          activeDot={{ r: 5, fill: color, stroke: "#0a0e1a", strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function GradientLineChart({ data, dataKey = "count", nameKey = "year", color = CHART_COLORS[2] }) {
  if (!data?.length) return <span style={{ color: "var(--text-muted)" }}>No data</span>;
  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,179,237,0.06)" vertical={false} />
        <XAxis dataKey={nameKey} tick={axisStyle} axisLine={false} tickLine={false} />
        <YAxis tick={axisStyle} axisLine={false} tickLine={false} width={45} />
        <Tooltip content={<CustomTooltip />} />
        <Line
          type="monotone"
          dataKey={dataKey}
          stroke={color}
          strokeWidth={2.5}
          dot={{ r: 3, fill: color, stroke: "#0a0e1a", strokeWidth: 2 }}
          activeDot={{ r: 6, fill: color, stroke: "#0a0e1a", strokeWidth: 2 }}
          animationDuration={1000}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
