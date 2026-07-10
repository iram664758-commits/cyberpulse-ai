import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";

const SEVERITY_COLORS = {
  low: "#2DD4C8",
  medium: "#FBBF24",
  high: "#F0546B99",
  critical: "#F0546B",
};

function ThreatCharts({ logs }) {
  const severityData = ["low", "medium", "high", "critical"].map((sev) => ({
    severity: sev.toUpperCase(),
    count: logs.filter((l) => l.severity === sev).length,
    fill: SEVERITY_COLORS[sev],
  }));

  const hourBuckets = {};
  logs.forEach((log) => {
    const hour = new Date(log.timestamp).getHours();
    const label = `${hour}:00`;
    hourBuckets[label] = (hourBuckets[label] || 0) + 1;
  });

  const activityData = Object.entries(hourBuckets)
    .map(([hour, count]) => ({ hour, count }))
    .sort((a, b) => parseInt(a.hour) - parseInt(b.hour));

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
      <div className="hud-panel p-4">
        <h3 className="text-ink-dim text-xs font-mono uppercase tracking-wider mb-3">
          Severity Distribution
        </h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={severityData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1C2836" />
            <XAxis
              dataKey="severity"
              stroke="#7C8BA0"
              fontSize={11}
              fontFamily="IBM Plex Mono"
            />
            <YAxis stroke="#7C8BA0" fontSize={11} allowDecimals={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: "#0E141D",
                border: "1px solid #1C2836",
                borderRadius: "0px",
                color: "#E7ECF3",
                fontFamily: "IBM Plex Mono",
                fontSize: "12px",
              }}
            />
            <Bar dataKey="count" radius={[0, 0, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="hud-panel p-4">
        <h3 className="text-ink-dim text-xs font-mono uppercase tracking-wider mb-3">
          Attack Activity (by hour)
        </h3>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={activityData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1C2836" />
            <XAxis
              dataKey="hour"
              stroke="#7C8BA0"
              fontSize={11}
              fontFamily="IBM Plex Mono"
            />
            <YAxis stroke="#7C8BA0" fontSize={11} allowDecimals={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: "#0E141D",
                border: "1px solid #1C2836",
                borderRadius: "0px",
                color: "#E7ECF3",
                fontFamily: "IBM Plex Mono",
                fontSize: "12px",
              }}
            />
            <Line
              type="monotone"
              dataKey="count"
              stroke="#2DD4C8"
              strokeWidth={2}
              dot={{ fill: "#2DD4C8", r: 3 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default ThreatCharts;