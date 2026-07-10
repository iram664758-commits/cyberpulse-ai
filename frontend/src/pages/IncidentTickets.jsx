import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import AppLayout from "../components/AppLayout";
import { Ticket, Zap, Loader2 } from "lucide-react";

const severityColor = {
  low: "text-signal border-signal/40",
  medium: "text-warning border-warning/40",
  high: "text-warning border-warning/40",
  critical: "text-critical border-critical/40",
};

const statusColor = {
  Open: "bg-critical/15 text-critical border-critical/30",
  Investigating: "bg-warning/15 text-warning border-warning/30",
  Resolved: "bg-secure/15 text-secure border-secure/30",
};

function IncidentTickets() {
  const [incidents, setIncidents] = useState([]);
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
    } finally {
      setLoading(false);
    }
  };

  const runResponse = async () => {
    setRunning(true);
    try {
      const res = await API.post("/logs/respond");
      setLastActions(res.data.actions_taken || []);
      await fetchIncidents();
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
    fetchIncidents();
  }, []);

  return (
    <AppLayout>
      <div className="text-ink p-8">
        <div className="flex justify-between items-start mb-1">
          <div className="flex items-center gap-3">
            <Ticket className="text-signal" size={22} />
            <h1 className="font-display text-2xl font-semibold text-ink">
              Incident Tickets
            </h1>
          </div>
          <button
            onClick={runResponse}
            disabled={running}
            className="flex items-center gap-2 bg-signal/10 hover:bg-signal/20 border border-signal/40 disabled:opacity-50 text-signal px-4 py-2 font-mono text-xs tracking-wide"
          >
            {running ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Zap size={14} />
            )}
            {running ? "RUNNING..." : "RUN AUTONOMOUS RESPONSE"}
          </button>
        </div>
        <p className="text-ink-dim text-sm font-mono mb-4">
          {incidents.length} total tickets tracked
        </p>
        <div className="signal-strip mb-6" />

        {lastActions.length > 0 && (
          <div className="hud-panel p-4 mb-6">
            <h3 className="text-xs font-mono font-semibold text-signal mb-2 tracking-wider uppercase">
              Last Run · {lastActions.length} Actions
            </h3>
            <ul className="text-sm text-ink-dim font-mono space-y-1 max-h-32 overflow-y-auto">
              {lastActions.map((action, idx) => (
                <li key={idx}>› {action}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="hud-panel">
          {loading ? (
            <p className="p-6 text-ink-dim text-sm font-mono">Loading...</p>
          ) : incidents.length === 0 ? (
            <p className="p-6 text-ink-dim text-sm font-mono">
              No incidents yet. Run autonomous response to generate tickets from active alerts.
            </p>
          ) : (
            <div className="divide-y divide-line max-h-[36rem] overflow-y-auto">
              {incidents.map((incident, idx) => (
                <div key={idx} className="p-4 hover:bg-surface-alt transition-colors">
                  <div className="flex justify-between items-start gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ink">{incident.message}</p>
                      <p className="text-xs font-mono text-ink-dim mt-1">{incident.ip}</p>
                      {incident.mitre_id && (
                        <p className="text-xs font-mono text-signal mt-1">
                          {incident.mitre_id} — {incident.mitre_name}
                        </p>
                      )}
                    </div>
                    <span
                      className={`shrink-0 px-2 py-0.5 border font-mono text-[10px] tracking-wider uppercase ${severityColor[incident.severity]}`}
                    >
                      {incident.severity}
                    </span>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <span
                      className={`px-2 py-0.5 border font-mono text-[10px] tracking-wider uppercase ${statusColor[incident.status]}`}
                    >
                      {incident.status}
                    </span>
                    <select
                      value={incident.status}
                      onChange={(e) => updateStatus(incident.ip, e.target.value)}
                      className="bg-void border border-line text-xs font-mono px-2 py-1 text-ink"
                    >
                      <option value="Open">Open</option>
                      <option value="Investigating">Investigating</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}

export default IncidentTickets;