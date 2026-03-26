import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
  Legend,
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

export function VerticalBarChart({ data, dataKey = "value", nameKey = "name", color = CHART_COLORS[0], gradient }) {
  if (!data?.length) return <span style={{ color: "var(--text-muted)" }}>No data</span>;
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
        <defs>
          <linearGradient id={`barGrad-${color.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={gradient?.start || color} stopOpacity={1} />
            <stop offset="100%" stopColor={gradient?.end || color} stopOpacity={0.6} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,179,237,0.06)" vertical={false} />
        <XAxis dataKey={nameKey} tick={axisStyle} axisLine={false} tickLine={false} interval={0} angle={-35} textAnchor="end" height={60} />
        <YAxis tick={axisStyle} axisLine={false} tickLine={false} width={45} />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(56,189,248,0.05)" }} />
        <Bar dataKey={dataKey} fill={`url(#barGrad-${color.replace("#", "")})`} radius={[4, 4, 0, 0]} animationDuration={800} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function HorizontalBarChart({ data, dataKey = "value", nameKey = "name" }) {
  if (!data?.length) return <span style={{ color: "var(--text-muted)" }}>No data</span>;
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} layout="vertical" margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,179,237,0.06)" horizontal={false} />
        <XAxis type="number" tick={axisStyle} axisLine={false} tickLine={false} />
        <YAxis type="category" dataKey={nameKey} tick={axisStyle} axisLine={false} tickLine={false} width={100} />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(56,189,248,0.05)" }} />
        <Bar dataKey={dataKey} radius={[0, 4, 4, 0]} animationDuration={800}>
          {data.map((_, i) => (
            <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function StackedBarChart({ data, keys, nameKey = "year", colors }) {
  if (!data?.length) return <span style={{ color: "var(--text-muted)" }}>No data</span>;
  const usedColors = colors || CHART_COLORS;
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,179,237,0.06)" vertical={false} />
        <XAxis dataKey={nameKey} tick={axisStyle} axisLine={false} tickLine={false} />
        <YAxis tick={axisStyle} axisLine={false} tickLine={false} width={45} />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(56,189,248,0.05)" }} />
        <Legend
          verticalAlign="top"
          height={30}
          formatter={(value) => <span style={{ color: "#94a3b8", fontSize: 11 }}>{value}</span>}
        />
        {keys.map((key, i) => (
          <Bar
            key={key}
            dataKey={key}
            stackId="stack"
            fill={usedColors[i % usedColors.length]}
            radius={i === keys.length - 1 ? [4, 4, 0, 0] : [0, 0, 0, 0]}
            animationDuration={800}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

export function ColoredBarChart({ data, dataKey = "count", nameKey = "month" }) {
  if (!data?.length) return <span style={{ color: "var(--text-muted)" }}>No data</span>;
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,179,237,0.06)" vertical={false} />
        <XAxis dataKey={nameKey} tick={axisStyle} axisLine={false} tickLine={false} />
        <YAxis tick={axisStyle} axisLine={false} tickLine={false} width={45} />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(56,189,248,0.05)" }} />
        <Bar dataKey={dataKey} radius={[4, 4, 0, 0]} animationDuration={800}>
          {data.map((_, i) => (
            <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
