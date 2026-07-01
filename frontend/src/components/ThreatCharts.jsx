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
  low: "#3B82F6",
  medium: "#EAB308",
  high: "#F97316",
  critical: "#DC2626",
};

function ThreatCharts({ logs }) {
  // Build severity distribution data
  const severityData = ["low", "medium", "high", "critical"].map((sev) => ({
    severity: sev.toUpperCase(),
    count: logs.filter((l) => l.severity === sev).length,
    fill: SEVERITY_COLORS[sev],
  }));

  // Build hourly activity data (last 24 hours, grouped by hour)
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
      {/* Severity Distribution */}
      <div className="bg-[#0F2A4A] p-4 rounded-xl border border-blue-900">
        <h3 className="text-gray-300 text-sm font-semibold mb-3">
          Severity Distribution
        </h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={severityData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f" />
            <XAxis dataKey="severity" stroke="#94a3b8" fontSize={12} />
            <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: "#0B1729",
                border: "1px solid #1e3a5f",
                borderRadius: "8px",
                color: "#fff",
              }}
            />
            <Bar dataKey="count" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Activity Over Time */}
      <div className="bg-[#0F2A4A] p-4 rounded-xl border border-blue-900">
        <h3 className="text-gray-300 text-sm font-semibold mb-3">
          Attack Activity (by hour)
        </h3>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={activityData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e3a5f" />
            <XAxis dataKey="hour" stroke="#94a3b8" fontSize={12} />
            <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: "#0B1729",
                border: "1px solid #1e3a5f",
                borderRadius: "8px",
                color: "#fff",
              }}
            />
            <Line
              type="monotone"
              dataKey="count"
              stroke="#22D3EE"
              strokeWidth={2}
              dot={{ fill: "#22D3EE", r: 3 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default ThreatCharts;