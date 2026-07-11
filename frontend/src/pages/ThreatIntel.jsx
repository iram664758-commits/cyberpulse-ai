import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import AppLayout from "../components/AppLayout";
import { Radio, ExternalLink, RefreshCw, Loader2 } from "lucide-react";

const severityBadge = {
  LOW: "text-signal border-signal/40 bg-signal/10",
  MEDIUM: "text-warning border-warning/30 bg-warning/5",
  HIGH: "text-warning border-warning/50 bg-warning/15",
  CRITICAL: "text-critical border-critical/50 bg-critical/15",
  UNKNOWN: "text-ink-dim border-line bg-surface-alt",
};

function ThreatIntel() {
  const [cves, setCves] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchCves = async () => {
    setLoading(true);
    try {
      const res = await API.get("/intel/cves");
      setCves(res.data);
    } catch (err) {
      if (err.response && err.response.status === 401) {
        navigate("/");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(function () {
    fetchCves();
  }, []);

  function renderCveRow(cve, idx) {
    const nvdLink = "https://nvd.nist.gov/vuln/detail/" + cve.cve_id;
    const publishedDate = cve.published
      ? new Date(cve.published).toLocaleDateString()
      : "Unknown";
    const badgeClass = severityBadge[cve.severity] || severityBadge.UNKNOWN;
    const fullBadgeClass =
      "shrink-0 px-2 py-0.5 border font-mono text-[10px] tracking-wider uppercase " +
      badgeClass;

    return (
      <div key={idx} className="p-4 hover:bg-surface-alt transition-colors">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <a
                href={nvdLink}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-sm text-signal hover:underline flex items-center gap-1"
              >
                {cve.cve_id}
                <ExternalLink size={11} />
              </a>
              {cve.score ? (
                <span className="text-xs font-mono text-ink-dim">
                  CVSS {cve.score}
                </span>
              ) : null}
            </div>
            <p className="text-sm text-ink-dim mt-2 leading-relaxed">
              {cve.description}
            </p>
            <p className="text-xs font-mono text-ink-dim mt-2">
              Published: {publishedDate}
            </p>
          </div>
          <span className={fullBadgeClass}>{cve.severity}</span>
        </div>
      </div>
    );
  }

  return (
    <AppLayout>
      <div className="text-ink p-8">
        <div className="flex justify-between items-start mb-1">
          <div className="flex items-center gap-3">
            <Radio className="text-signal" size={22} />
            <h1 className="font-display text-2xl font-semibold text-ink">
              Threat Intelligence Feed
            </h1>
          </div>
          <button
            onClick={fetchCves}
            disabled={loading}
            className="flex items-center gap-2 bg-signal/10 hover:bg-signal/20 border border-signal/40 disabled:opacity-50 text-signal px-4 py-2 font-mono text-xs tracking-wide"
          >
            {loading ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <RefreshCw size={14} />
            )}
            REFRESH FEED
          </button>
        </div>
        <p className="text-ink-dim text-sm font-mono mb-4">
          Live vulnerability disclosures from the National Vulnerability Database
        </p>
        <div className="signal-strip mb-6" />

        <div className="hud-panel">
          {loading ? (
            <p className="p-6 text-ink-dim text-sm font-mono">
              Fetching live vulnerability data...
            </p>
          ) : cves.length === 0 ? (
            <p className="p-6 text-ink-dim text-sm font-mono">
              No data available right now. Try refreshing shortly.
            </p>
          ) : (
            <div className="divide-y divide-line">
              {cves.map(renderCveRow)}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}

export default ThreatIntel;
