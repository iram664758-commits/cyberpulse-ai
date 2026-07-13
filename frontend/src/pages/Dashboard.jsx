import { useEffect, useState, useRef } from "react";
import API from "../api/axios";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, ShieldAlert, Sparkles, Loader2, Radio, LayoutDashboard } from "lucide-react";
import ThreatCharts from "../components/ThreatCharts";
import AppLayout from "../components/AppLayout";

const severityBadge = {
  low: "text-signal border-signal/40 bg-signal/10",
  medium: "text-warning border-warning/30 bg-warning/5",
  high: "text-warning border-warning/50 bg-warning/15",
  critical: "text-critical border-critical/50 bg-critical/15",
};

function getWsUrl() {
  const apiUrl = import.meta.env.VITE_API_URL;
  if (apiUrl) {
    const wsBase = apiUrl.replace(/^https:/, "wss:").replace(/^http:/, "ws:");
    return `${wsBase}/ws/logs`;
  }
  return "ws://127.0.0.1:8000/ws/logs";
}

function Dashboard() {
  const [logs, setLogs] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(null);
  const [analysisResults, setAnalysisResults] = useState({});
  const [liveConnected, setLiveConnected] = useState(false);
  const navigate = useNavigate();
  const wsRef = useRef(null);

  const fetchLogs = async () => {
    try {
      const res = await API.get("/logs/");
      setLogs(res.data);
    } catch (err) {
      if (err.response?.status === 401) navigate("/");
    }
  };

  const fetchAlerts = async () => {
    try {
      const res = await API.get("/logs/detect");
      setAlerts(res.data);
    } catch (err) {
      if (err.response?.status === 401) navigate("/");
    }
  };

  const loadAll = async () => {
    setLoading(true);
    await Promise.all([fetchLogs(), fetchAlerts()]);
    setLoading(false);
  };

  const generateLogs = async () => {
    setLoading(true);
    await API.post("/logs/generate?count=20");
    setAnalysisResults({});
    await loadAll();
  };

  const runAnalysis = async (alert, idx) => {
    setAnalyzing(idx);
    try {
      const res = await API.post("/logs/analyze", alert);
      setAnalysisResults((prev) => ({ ...prev, [idx]: res.data }));
    } catch (err) {
      setAnalysisResults((prev) => ({
        ...prev,
        [idx]: {
          summary: "Analysis failed",
          risk_explanation: "Could not reach AI service. Try again.",
          remediation_steps: [],
        },
      }));
    } finally {
      setAnalyzing(null);
    }
  };

  useEffect(() => {
    loadAll();

    const token = localStorage.getItem("cyberpulse_token");
    if (!token) return;

    const wsUrl = getWsUrl() + "?token=" + token;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => setLiveConnected(true);
    ws.onclose = () => setLiveConnected(false);
    ws.onerror = () => setLiveConnected(false);

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === "new_logs") {
        loadAll();
      }
    };

    return () => {
      ws.close();
    };
  }, []);

  return (
    <AppLayout>
      <div className="text-ink p-8">
        <div className="flex justify-between items-start mb-1">
          <div className="flex items-center gap-3">
            <LayoutDashboard className="text-signal" size={22} />
            <h1 className="font-display text-2xl font-semibold text-ink">
              SOC Dashboard
            </h1>
            <div className="flex items-center gap-1.5 ml-2">
              <Radio
                size={12}
                className={liveConnected ? "text-secure pulse-dot" : "text-ink-dim"}
              />
              <span
                className={`font-mono text-[10px] uppercase tracking-wider ${
                  liveConnected ? "text-secure" : "text-ink-dim"
                }`}
              >
                {liveConnected ? "Live" : "Offline"}
              </span>
            </div>
          </div>
          <button
            onClick={generateLogs}
            className="bg-signal/10 hover:bg-signal/20 border border-signal/40 text-signal px-4 py-2 font-mono text-xs tracking-wide"
          >
            GENERATE NEW LOGS
          </button>
        </div>
        <p className="text-ink-dim text-sm font-mono mb-4">
          Real-time security event monitoring
        </p>
        <div className="signal-strip mb-6" />

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          {["low", "medium", "high", "critical"].map((sev) => (
            <div key={sev} className="hud-panel p-4">
              <p className="text-ink-dim text-xs font-mono uppercase tracking-wider">
                {sev} severity
              </p>
              <p className="text-3xl font-display font-semibold text-ink mt-1">
                {logs.filter((l) => l.severity === sev).length}
              </p>
            </div>
          ))}
        </div>

        <ThreatCharts logs={logs} />

        {/* Active Alerts Panel */}
        <div className="hud-panel p-4 mb-6">
          <div className="flex items-center gap-2 mb-3">
            <ShieldAlert className="text-critical" size={18} />
            <h2 className="font-mono text-sm font-semibold text-critical uppercase tracking-wider">
              Active Threat Alerts · {alerts.length}
            </h2>
          </div>

          {alerts.length === 0 ? (
            <p className="text-ink-dim text-sm font-mono">No active threats detected.</p>
          ) : (
            <div className="space-y-2 max-h-[32rem] overflow-y-auto">
              {alerts.map((alert, idx) => (
                <div
                  key={idx}
                  className="border border-line bg-surface-alt p-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 min-w-0">
                      <AlertTriangle
                        className={
                          alert.severity === "critical" ? "text-critical" : "text-warning"
                        }
                        size={16}
                      />
                      <div className="min-w-0">
                        <p className="text-sm text-ink truncate">{alert.message}</p>
                        <p className="text-xs text-ink-dim font-mono">
                          {alert.type} · {alert.source}
                        </p>
                        {alert.mitre_id && (
                          <p className="text-xs text-signal font-mono mt-1">
                            {alert.mitre_id} — {alert.mitre_name}{" "}
                            <span className="text-ink-dim">({alert.mitre_tactic})</span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`px-2 py-0.5 border font-mono text-[10px] tracking-wider uppercase ${severityBadge[alert.severity]}`}
                      >
                        {alert.severity}
                      </span>
                      <button
                        onClick={() => runAnalysis(alert, idx)}
                        disabled={analyzing === idx}
                        className="flex items-center gap-1 bg-ai/10 hover:bg-ai/20 border border-ai/40 disabled:opacity-50 text-ai text-[10px] font-mono px-2 py-1 tracking-wide"
                      >
                        {analyzing === idx ? (
                          <Loader2 size={12} className="animate-spin" />
                        ) : (
                          <Sparkles size={12} />
                        )}
                        {analyzing === idx ? "ANALYZING" : "AI ANALYZE"}
                      </button>
                    </div>
                  </div>

                  {analysisResults[idx] && (
                    <div className="mt-3 pt-3 border-t border-line">
                      <p className="text-[10px] text-ai font-mono uppercase tracking-wider mb-1">
                        AI Summary
                      </p>
                      <p className="text-sm text-ink mb-2">
                        {analysisResults[idx].summary}
                      </p>

                      <p className="text-[10px] text-ai font-mono uppercase tracking-wider mb-1">
                        Risk Explanation
                      </p>
                      <p className="text-sm text-ink-dim mb-2">
                        {analysisResults[idx].risk_explanation}
                      </p>

                      {analysisResults[idx].remediation_steps?.length > 0 && (
                        <>
                          <p className="text-[10px] text-ai font-mono uppercase tracking-wider mb-1">
                            Recommended Remediation
                          </p>
                          <ul className="list-disc list-inside text-sm text-ink-dim space-y-0.5">
                            {analysisResults[idx].remediation_steps.map((step, i) => (
                              <li key={i}>{step}</li>
                            ))}
                          </ul>
                        </>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Logs Table */}
        <div className="hud-panel overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-surface-alt text-ink-dim font-mono text-[10px] uppercase tracking-wider">
              <tr>
                <th className="p-3 text-left">Severity</th>
                <th className="p-3 text-left">Event</th>
                <th className="p-3 text-left">Source</th>
                <th className="p-3 text-left">IP Address</th>
                <th className="p-3 text-left">Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="p-4 text-center text-ink-dim font-mono text-sm">
                    Loading logs...
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-4 text-center text-ink-dim font-mono text-sm">
                    No logs yet — click "Generate New Logs"
                  </td>
                </tr>
              ) : (
                logs.map((log, idx) => (
                  <tr key={idx} className="border-t border-line hover:bg-surface-alt">
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 border font-mono text-[10px] tracking-wider uppercase ${severityBadge[log.severity]}`}
                      >
                        {log.severity}
                      </span>
                    </td>
                    <td className="p-3 text-ink">{log.event}</td>
                    <td className="p-3 text-ink-dim font-mono text-xs">{log.source}</td>
                    <td className="p-3 text-ink-dim font-mono text-xs">{log.ip}</td>
                    <td className="p-3 text-ink-dim font-mono text-xs">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AppLayout>
  );
}

export default Dashboard;
