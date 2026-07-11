import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import AppLayout from "../components/AppLayout";
import { Sparkles, Loader2, AlertTriangle, ChevronRight } from "lucide-react";

const severityBadge = {
  low: "text-signal border-signal/40 bg-signal/10",
  medium: "text-warning border-warning/30 bg-warning/5",
  high: "text-warning border-warning/50 bg-warning/15",
  critical: "text-critical border-critical/50 bg-critical/15",
};

function AIAnalysisCenter() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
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

  const runAnalysis = async (alert) => {
    setSelected(alert);
    setResult(null);
    setAnalyzing(true);
    try {
      const res = await API.post("/logs/analyze", alert);
      setResult(res.data);
    } catch (err) {
      if (err.response?.status === 401) {
        navigate("/");
        return;
      }
      setResult({
        summary: "Analysis failed",
        risk_explanation: "Could not reach AI service. Try again.",
        remediation_steps: [],
      });
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <AppLayout>
      <div className="text-ink p-8">
        <div className="flex items-center gap-3 mb-1">
          <Sparkles className="text-ai" size={22} />
          <h1 className="font-display text-2xl font-semibold text-ink">
            AI Analysis Center
          </h1>
        </div>
        <p className="text-ink-dim text-sm font-mono mb-4">
          Select an alert to generate an AI-powered incident briefing
        </p>
        <div className="signal-strip mb-6" />

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Alert list */}
          <div className="lg:col-span-2 hud-panel">
            <div className="p-4 border-b border-line">
              <h2 className="font-mono text-xs text-ink-dim uppercase tracking-wider">
                Select Alert · {alerts.length} available
              </h2>
            </div>
            <div className="divide-y divide-line max-h-[36rem] overflow-y-auto">
              {loading ? (
                <p className="p-4 text-ink-dim text-sm font-mono">Loading...</p>
              ) : alerts.length === 0 ? (
                <p className="p-4 text-ink-dim text-sm font-mono">
                  No alerts to analyze yet.
                </p>
              ) : (
                alerts.map((alert, idx) => (
                  <button
                    key={idx}
                    onClick={() => runAnalysis(alert)}
                    className={`w-full text-left p-3 flex items-center justify-between gap-2 transition-colors ${
                      selected?.message === alert.message
                        ? "bg-ai/10 border-l-2 border-ai"
                        : "hover:bg-surface-alt border-l-2 border-transparent"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm text-ink truncate">{alert.message}</p>
                      <p className="text-xs font-mono text-ink-dim">{alert.ip}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`px-2 py-0.5 border font-mono text-[10px] uppercase ${severityBadge[alert.severity]}`}
                      >
                        {alert.severity}
                      </span>
                      <ChevronRight size={14} className="text-ink-dim" />
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Analysis result */}
          <div className="lg:col-span-3 hud-panel p-6">
            {!selected ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-16">
                <Sparkles size={32} className="text-ink-dim mb-3" />
                <p className="text-ink-dim text-sm font-mono">
                  Select an alert from the left to generate an AI briefing.
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-start gap-3 mb-4 pb-4 border-b border-line">
                  <AlertTriangle
                    className={
                      selected.severity === "critical" ? "text-critical" : "text-warning"
                    }
                    size={20}
                  />
                  <div>
                    <p className="text-ink font-medium">{selected.message}</p>
                    {selected.mitre_id && (
                      <p className="text-xs font-mono text-signal mt-1">
                        {selected.mitre_id} — {selected.mitre_name}{" "}
                        <span className="text-ink-dim">({selected.mitre_tactic})</span>
                      </p>
                    )}
                  </div>
                </div>

                {analyzing ? (
                  <div className="flex items-center gap-2 py-12 justify-center">
                    <Loader2 size={18} className="animate-spin text-ai" />
                    <span className="text-sm text-ink-dim font-mono">
                      Running AI analysis...
                    </span>
                  </div>
                ) : result ? (
                  <div className="space-y-5">
                    <div>
                      <p className="text-xs text-ai font-mono uppercase tracking-wider mb-2">
                        Summary
                      </p>
                      <p className="text-sm text-ink leading-relaxed">{result.summary}</p>
                    </div>
                    <div>
                      <p className="text-xs text-ai font-mono uppercase tracking-wider mb-2">
                        Risk Explanation
                      </p>
                      <p className="text-sm text-ink-dim leading-relaxed">
                        {result.risk_explanation}
                      </p>
                    </div>
                    {result.remediation_steps?.length > 0 && (
                      <div>
                        <p className="text-xs text-ai font-mono uppercase tracking-wider mb-2">
                          Recommended Remediation
                        </p>
                        <ul className="space-y-1.5">
                          {result.remediation_steps.map((step, i) => (
                            <li
                              key={i}
                              className="text-sm text-ink flex items-start gap-2"
                            >
                              <span className="text-ai font-mono text-xs mt-0.5">
                                {String(i + 1).padStart(2, "0")}
                              </span>
                              {step}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ) : null}
              </>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

export default AIAnalysisCenter;