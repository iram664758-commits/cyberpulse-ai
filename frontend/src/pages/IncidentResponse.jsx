import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import { ArrowLeft, ShieldCheck, Ban, Zap, Loader2 } from "lucide-react";

const severityColor = {
  low: "bg-blue-500",
  medium: "bg-yellow-500",
  high: "bg-orange-500",
  critical: "bg-red-600",
};

const statusColor = {
  Open: "bg-red-600",
  Investigating: "bg-yellow-500",
  Resolved: "bg-green-600",
};

function IncidentResponse() {
  const [incidents, setIncidents] = useState([]);
  const [blockedIps, setBlockedIps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [lastActions, setLastActions] = useState([]);
  const navigate = useNavigate();

  const fetchIncidents = async () => {
    try {
      const res = await API.get("/logs/incidents");
      setIncidents(res.data);
    } catch (err) {
      if (err.response?.status === 401) navigate("/");
    }
  };

  const fetchBlockedIps = async () => {
    try {
      const res = await API.get("/logs/blocked-ips");
      setBlockedIps(res.data);
    } catch (err) {
      if (err.response?.status === 401) navigate("/");
    }
  };

  const loadAll = async () => {
    setLoading(true);
    await Promise.all([fetchIncidents(), fetchBlockedIps()]);
    setLoading(false);
  };

  const runResponse = async () => {
    setRunning(true);
    try {
      const res = await API.post("/logs/respond");
      setLastActions(res.data.actions_taken || []);
      await loadAll();
    } catch (err) {
      if (err.response?.status === 401) navigate("/");
    } finally {
      setRunning(false);
    }
  };

  const updateStatus = async (ip, newStatus) => {
    try {
      await API.patch(`/logs/incidents/${ip}/status`, { status: newStatus });
      await fetchIncidents();
    } catch (err) {
      if (err.response?.status === 401) navigate("/");
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  return (
    <div className="min-h-screen bg-[#081B33] text-white p-6">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/dashboard")}
            className="p-2 bg-[#0F2A4A] hover:bg-[#123156] rounded-lg border border-blue-900"
          >
            <ArrowLeft size={18} />
          </button>
          <h1 className="text-3xl font-bold text-blue-400">
            Incident Response
          </h1>
        </div>

        <button
          onClick={runResponse}
          disabled={running}
          className="flex items-center gap-2 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 px-4 py-2 rounded font-semibold"
        >
          {running ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <Zap size={16} />
          )}
          {running ? "Running..." : "Run Autonomous Response"}
        </button>
      </div>

      {lastActions.length > 0 && (
        <div className="bg-[#0F2A4A] border border-cyan-800 rounded-xl p-4 mb-6">
          <h3 className="text-sm font-semibold text-cyan-400 mb-2">
            Last Run — Actions Taken ({lastActions.length})
          </h3>
          <ul className="text-sm text-gray-300 space-y-1 max-h-32 overflow-y-auto">
            {lastActions.map((action, idx) => (
              <li key={idx}>• {action}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Incident Tickets */}
        <div className="bg-[#0F2A4A] rounded-xl border border-blue-900 overflow-hidden">
          <div className="flex items-center gap-2 p-4 border-b border-blue-900">
            <ShieldCheck className="text-cyan-400" size={20} />
            <h2 className="font-bold text-cyan-400">
              Incident Tickets ({incidents.length})
            </h2>
          </div>
          <div className="max-h-[32rem] overflow-y-auto">
            {loading ? (
              <p className="p-4 text-gray-400 text-sm">Loading...</p>
            ) : incidents.length === 0 ? (
              <p className="p-4 text-gray-400 text-sm">
                No incidents yet — click "Run Autonomous Response".
              </p>
            ) : (
              incidents.map((incident, idx) => (
                <div
                  key={idx}
                  className="border-b border-blue-900 p-3 hover:bg-[#123156]"
                >
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <p className="text-sm font-semibold">{incident.message}</p>
                      <p className="text-xs text-gray-500 font-mono">{incident.ip}</p>
                      {incident.mitre_id && (
                        <p className="text-xs text-cyan-400 font-mono mt-1">
                          {incident.mitre_id} — {incident.mitre_name}
                        </p>
                      )}
                    </div>
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold whitespace-nowrap ${severityColor[incident.severity]}`}
                    >
                      {incident.severity.toUpperCase()}
                    </span>
                  </div>

                  <div className="flex items-center justify-between mt-2">
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-semibold ${statusColor[incident.status]}`}
                    >
                      {incident.status}
                    </span>
                    <select
                      value={incident.status}
                      onChange={(e) => updateStatus(incident.ip, e.target.value)}
                      className="bg-[#081B33] border border-blue-900 text-xs rounded px-2 py-1 text-white"
                    >
                      <option value="Open">Open</option>
                      <option value="Investigating">Investigating</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Blocked IPs */}
        <div className="bg-[#0F2A4A] rounded-xl border border-blue-900 overflow-hidden">
          <div className="flex items-center gap-2 p-4 border-b border-blue-900">
            <Ban className="text-red-500" size={20} />
            <h2 className="font-bold text-red-400">
              Blocked IPs ({blockedIps.length})
            </h2>
          </div>
          <div className="max-h-[32rem] overflow-y-auto">
            {loading ? (
              <p className="p-4 text-gray-400 text-sm">Loading...</p>
            ) : blockedIps.length === 0 ? (
              <p className="p-4 text-gray-400 text-sm">
                No IPs blocked yet.
              </p>
            ) : (
              blockedIps.map((item, idx) => (
                <div
                  key={idx}
                  className="border-b border-blue-900 p-3 hover:bg-[#123156]"
                >
                  <p className="text-sm font-mono font-semibold text-red-400">
                    {item.ip}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">{item.reason}</p>
                  <p className="text-xs text-gray-600 mt-1">
                    Blocked: {new Date(item.blocked_at).toLocaleString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default IncidentResponse;