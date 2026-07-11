import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import AppLayout from "../components/AppLayout";
import {
  BarChart3,
  Download,
  PieChart as PieIcon,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

const TACTIC_COLORS = ["#2DD4C8", "#A78BFA", "#FBBF24", "#F0546B", "#34D399", "#6B7C93"];

function Reports() {
  const [logs, setLogs] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [logsRes, alertsRes, incidentsRes] = await Promise.all([
        API.get("/logs/"),
        API.get("/logs/detect"),
        API.get("/logs/incidents"),
      ]);
      setLogs(logsRes.data);
      setAlerts(alertsRes.data);
      setIncidents(incidentsRes.data);
    } catch (err) {
      if (err.response?.status === 401) navigate("/");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const tacticData = useMemo(() => {
    const counts = {};
    alerts.forEach((a) => {
      const tactic = a.mitre_tactic || "Unclassified";
      counts[tactic] = (counts[tactic] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [alerts]);

  const topIps = useMemo(() => {
    const counts = {};
    logs.forEach((l) => {
      counts[l.ip] = (counts[l.ip] || 0) + 1;
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([ip, count]) => ({ ip, count }));
  }, [logs]);

  const statusData = useMemo(() => {
    const counts = { Open: 0, Investigating: 0, Resolved: 0 };
    incidents.forEach((i) => {
      counts[i.status] = (counts[i.status] || 0) + 1;
    });
    return counts;
  }, [incidents]);

  const downloadReport = () => {
    const report = {
      generated_at: new Date().toISOString(),
      total_logs: logs.length,
      total_alerts: alerts.length,
      total_incidents: incidents.length,
      severity_breakdown: {
        low: logs.filter((l) => l.severity === "low").length,
        medium: logs.filter((l) => l.severity === "medium").length,
        high: logs.filter((l) => l.severity === "high").length,
        critical: logs.filter((l) => l.severity === "critical").length,
      },
      incident_status: statusData,
      top_source_ips: topIps,
      mitre_tactics: tacticData,
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cyberpulse-report-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppLayout>
      <div className="text-ink p-8">
        <div className="flex justify-between items-start mb-1">
          <div className="flex items-center gap-3">
            <BarChart3 className="text-signal" size={22} />
            <h1 className="font-display text-2xl font-semibold text-ink">
              Reports &amp; Analytics
            </h1>
          </div>
          <button
            onClick={downloadReport}
            className="flex items-center gap-2 bg-signal/10 hover:bg-signal/20 border border-signal/40 text-signal px-4 py-2 font-mono text-xs tracking-wide"
          >
            <Download size={14} />
            EXPORT JSON REPORT
          </button>
        </div>
        <p className="text-ink-dim text-sm font-mono mb-4">
          Aggregated statistics across {logs.length} logs and {incidents.length} incidents
        </p>
        <div className="signal-strip mb-6" />

        {loading ? (
          <p className="text-ink-dim text-sm font-mono">Loading analytics...</p>
        ) : (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
              {/* Incident status summary */}
              <div className="hud-panel p-5">
                <p className="text-ink-dim text-xs font-mono uppercase tracking-wider mb-4">
                  Incident Status
                </p>
                <div className="space-y-3">
                  {Object.entries(statusData).map(([status, count]) => {
                    const colorMap = {
                      Open: "text-critical",
                      Investigating: "text-warning",
                      Resolved: "text-secure",
                    };
                    return (
                      <div key={status} className="flex items-center justify-between">
                        <span className="text-sm text-ink-dim font-mono">{status}</span>
                        <span className={`font-display text-xl font-semibold ${colorMap[status]}`}>
                          {count}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Top targeted IPs */}
              <div className="lg:col-span-2 hud-panel p-5">
                <p className="text-ink-dim text-xs font-mono uppercase tracking-wider mb-4">
                  Most Frequent Source IPs
                </p>
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={topIps} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#1C2836" horizontal={false} />
                    <XAxis type="number" stroke="#7C8BA0" fontSize={11} allowDecimals={false} />
                    <YAxis
                      type="category"
                      dataKey="ip"
                      stroke="#7C8BA0"
                      fontSize={10}
                      width={110}
                      fontFamily="IBM Plex Mono"
                    />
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
                    <Bar dataKey="count" fill="#2DD4C8" radius={[0, 0, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* MITRE tactic breakdown */}
            <div className="hud-panel p-5">
              <div className="flex items-center gap-2 mb-4">
                <PieIcon size={16} className="text-ai" />
                <p className="text-ink-dim text-xs font-mono uppercase tracking-wider">
                  MITRE ATT&CK Tactic Breakdown
                </p>
              </div>
              <div className="flex flex-col md:flex-row items-center gap-6">
                <ResponsiveContainer width="100%" height={240} className="md:max-w-sm">
                  <PieChart>
                    <Pie
                      data={tacticData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      stroke="#070B12"
                      strokeWidth={2}
                    >
                      {tacticData.map((entry, idx) => (
                        <Cell key={idx} fill={TACTIC_COLORS[idx % TACTIC_COLORS.length]} />
                      ))}
                    </Pie>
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
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2 flex-1">
                  {tacticData.map((entry, idx) => (
                    <div key={entry.name} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 inline-block"
                          style={{
                            backgroundColor: TACTIC_COLORS[idx % TACTIC_COLORS.length],
                          }}
                        />
                        <span className="text-ink">{entry.name}</span>
                      </div>
                      <span className="font-mono text-ink-dim">{entry.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}

export default Reports;