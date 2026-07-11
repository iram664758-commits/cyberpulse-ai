import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import AppLayout from "../components/AppLayout";
import { ShieldAlert, Search, Filter } from "lucide-react";

const severityBadge = {
  low: "text-signal border-signal/40 bg-signal/10",
  medium: "text-warning border-warning/30 bg-warning/5",
  high: "text-warning border-warning/50 bg-warning/15",
  critical: "text-critical border-critical/50 bg-critical/15",
};

const SEVERITIES = ["all", "low", "medium", "high", "critical"];

function ThreatDetection() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [severityFilter, setSeverityFilter] = useState("all");
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  const fetchAlerts = async () => {
    setLoading(true);
    try {
      const res = await API.get("/logs/detect");
      setAlerts(res.data);
    } catch (err) {
      if (err.response?.status === 401) navigate("/");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const filtered = useMemo(() => {
    return alerts.filter((a) => {
      const matchesSeverity = severityFilter === "all" || a.severity === severityFilter;
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        a.ip?.toLowerCase().includes(q) ||
        a.message?.toLowerCase().includes(q) ||
        a.mitre_id?.toLowerCase().includes(q) ||
        a.mitre_name?.toLowerCase().includes(q);
      return matchesSeverity && matchesSearch;
    });
  }, [alerts, severityFilter, search]);

  const counts = {
    all: alerts.length,
    low: alerts.filter((a) => a.severity === "low").length,
    medium: alerts.filter((a) => a.severity === "medium").length,
    high: alerts.filter((a) => a.severity === "high").length,
    critical: alerts.filter((a) => a.severity === "critical").length,
  };

  return (
    <AppLayout>
      <div className="text-ink p-8">
        <div className="flex items-center gap-3 mb-1">
          <ShieldAlert className="text-critical" size={22} />
          <h1 className="font-display text-2xl font-semibold text-ink">
            Threat Detection
          </h1>
        </div>
        <p className="text-ink-dim text-sm font-mono mb-4">
          {filtered.length} of {alerts.length} detected threats shown
        </p>
        <div className="signal-strip mb-6" />

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-3 mb-6">
          <div className="flex items-center gap-2 bg-surface border border-line px-3 py-2 flex-1">
            <Search size={14} className="text-ink-dim shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by IP, event, or MITRE technique..."
              className="bg-transparent text-sm text-ink font-mono focus:outline-none w-full"
            />
          </div>

          <div className="flex items-center gap-1 bg-surface border border-line px-2 py-1">
            <Filter size={14} className="text-ink-dim ml-1" />
            {SEVERITIES.map((sev) => (
              <button
                key={sev}
                onClick={() => setSeverityFilter(sev)}
                className={`px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider transition-colors ${
                  severityFilter === sev
                    ? "bg-signal/15 text-signal border border-signal/40"
                    : "text-ink-dim hover:text-ink border border-transparent"
                }`}
              >
                {sev} ({counts[sev]})
              </button>
            ))}
          </div>
        </div>

        {/* Alert list */}
        <div className="hud-panel">
          {loading ? (
            <p className="p-6 text-ink-dim text-sm font-mono">Loading...</p>
          ) : filtered.length === 0 ? (
            <p className="p-6 text-ink-dim text-sm font-mono">
              No threats match this filter.
            </p>
          ) : (
            <div className="divide-y divide-line max-h-[40rem] overflow-y-auto">
              {filtered.map((alert, idx) => (
                <div key={idx} className="p-4 hover:bg-surface-alt transition-colors">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm text-ink">{alert.message}</p>
                      <div className="flex items-center gap-3 mt-1 flex-wrap">
                        <span className="text-xs font-mono text-ink-dim">
                          {alert.type} · {alert.source}
                        </span>
                        <span className="text-xs font-mono text-ink-dim">
                          {alert.ip}
                        </span>
                      </div>
                      {alert.mitre_id && (
                        <p className="text-xs font-mono text-signal mt-1">
                          {alert.mitre_id} — {alert.mitre_name}{" "}
                          <span className="text-ink-dim">({alert.mitre_tactic})</span>
                        </p>
                      )}
                    </div>
                    <span
                      className={`shrink-0 px-2 py-0.5 border font-mono text-[10px] tracking-wider uppercase ${severityBadge[alert.severity]}`}
                    >
                      {alert.severity}
                    </span>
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

export default ThreatDetection;