import { useEffect, useState, useRef } from "react";
import API from "../api/axios";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, ShieldAlert, Sparkles, Loader2, Map, Bot, Zap, Radio } from "lucide-react";
import ThreatCharts from "../components/ThreatCharts";

const severityColor = {
  low: "bg-blue-500",
  medium: "bg-yellow-500",
  high: "bg-orange-500",
  critical: "bg-red-600",
};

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

    const ws = new WebSocket(`ws://127.0.0.1:8000/ws/logs?token=${token}`);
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

  const logout = () => {
    localStorage.removeItem("cyberpulse_token");
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-[#081B33] text-white p-6">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-bold text-blue-400">CyberPulse AI — SOC Dashboard</h1>
          <div className="flex items-center gap-1.5 text-xs">
            <Radio
              size={14}
              className={liveConnected ? "text-green-400 animate-pulse" : "text-gray-600"}
            />
            <span className={liveConnected ? "text-green-400" : "text-gray-600"}>
              {liveConnected ? "Live" : "Offline"}
            </span>
          </div>
        </div>
        <div className="flex gap-3 flex-wrap">
          <button
            onClick={() => navigate("/threat-map")}
            className="flex items-center gap-2 bg-cyan-700 hover:bg-cyan-600 px-4 py-2 rounded font-semibold"
          >
            <Map size={16} />
            Threat Map
          </button>
          <button
            onClick={() => navigate("/chat-assistant")}
            className="flex items-center gap-2 bg-cyan-700 hover:bg-cyan-600 px-4 py-2 rounded font-semibold"
          >
            <Bot size={16} />
            SOC Assistant
          </button>
          <button
            onClick={() => navigate("/incident-response")}
            className="flex items-center gap-2 bg-cyan-700 hover:bg-cyan-600 px-4 py-2 rounded font-semibold"
          >
            <Zap size={16} />
            Incident Response
          </button>
          <button
            onClick={generateLogs}
            className="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded font-semibold"
          >
            Generate New Logs
          </button>
          <button
            onClick={logout}
            className="bg-red-600 hover:bg-red-500 px-4 py-2 rounded font-semibold"
          >
            Logout
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        {["low", "medium", "high", "critical"].map((sev) => (
          <div key={sev} className="bg-[#0F2A4A] p-4 rounded-xl border border-blue-900">
            <p className="text-gray-400 text-sm capitalize">{sev} severity</p>
            <p className="text-2xl font-bold">
              {logs.filter((l) => l.severity === sev).length}
            </p>
          </div>
        ))}
      </div>

      <ThreatCharts logs={logs} />

      {/* Active Alerts Panel */}
      <div className="bg-[#1a0f0f] border border-red-900/50 rounded-xl p-4 mb-6">
        <div className="flex items-center gap-2 mb-3">
          <ShieldAlert className="text-red-500" size={20} />
          <h2 className="text-lg font-bold text-red-400">
            Active Threat Alerts ({alerts.length})
          </h2>
        </div>

        {alerts.length === 0 ? (
          <p className="text-gray-500 text-sm">No active threats detected.</p>
        ) : (
          <div className="space-y-2 max-h-[32rem] overflow-y-auto">
            {alerts.map((alert, idx) => (
              <div
                key={idx}
                className="bg-[#2a1414] border border-red-900/40 rounded p-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <AlertTriangle
                      className={
                        alert.severity === "critical" ? "text-red-500" : "text-orange-400"
                      }
                      size={18}
                    />
                    <div>
                      <p className="text-sm font-semibold">{alert.message}</p>
                      <p className="text-xs text-gray-500">
                        {alert.type} · {alert.source}
                      </p>
                      {alert.mitre_id && (
                        <p className="text-xs text-cyan-400 mt-1 font-mono">
                          {alert.mitre_id} — {alert.mitre_name}{" "}
                          <span className="text-gray-500">({alert.mitre_tactic})</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold ${severityColor[alert.severity]}`}
                    >
                      {alert.severity.toUpperCase()}
                    </span>
                    <button
                      onClick={() => runAnalysis(alert, idx)}
                      disabled={analyzing === idx}
                      className="flex items-center gap-1 bg-cyan-700 hover:bg-cyan-600 disabled:opacity-50 text-xs font-semibold px-3 py-1.5 rounded"
                    >
                      {analyzing === idx ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <Sparkles size={14} />
                      )}
                      {analyzing === idx ? "Analyzing..." : "AI Analyze"}
                    </button>
                  </div>
                </div>

                {analysisResults[idx] && (
                  <div className="mt-3 pt-3 border-t border-red-900/40 bg-[#1a0f0f] rounded p-3">
                    <p className="text-xs text-cyan-300 font-semibold uppercase mb-1">
                      AI Summary
                    </p>
                    <p className="text-sm text-gray-200 mb-2">
                      {analysisResults[idx].summary}
                    </p>

                    <p className="text-xs text-cyan-300 font-semibold uppercase mb-1">
                      Risk Explanation
                    </p>
                    <p className="text-sm text-gray-300 mb-2">
                      {analysisResults[idx].risk_explanation}
                    </p>

                    {analysisResults[idx].remediation_steps?.length > 0 && (
                      <>
                        <p className="text-xs text-cyan-300 font-semibold uppercase mb-1">
                          Recommended Remediation
                        </p>
                        <ul className="list-disc list-inside text-sm text-gray-300 space-y-0.5">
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
      <div className="bg-[#0F2A4A] rounded-xl border border-blue-900 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-[#123156] text-gray-300">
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
                <td colSpan="5" className="p-4 text-center text-gray-400">
                  Loading logs...
                </td>
              </tr>
            ) : logs.length === 0 ? (
              <tr>
                <td colSpan="5" className="p-4 text-center text-gray-400">
                  No logs yet — click "Generate New Logs"
                </td>
              </tr>
            ) : (
              logs.map((log, idx) => (
                <tr key={idx} className="border-t border-blue-900 hover:bg-[#123156]">
                  <td className="p-3">
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold ${severityColor[log.severity]}`}
                    >
                      {log.severity.toUpperCase()}
                    </span>
                  </td>
                  <td className="p-3">{log.event}</td>
                  <td className="p-3 text-gray-400">{log.source}</td>
                  <td className="p-3 text-gray-400">{log.ip}</td>
                  <td className="p-3 text-gray-400">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Dashboard;