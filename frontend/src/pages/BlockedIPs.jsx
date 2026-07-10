import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import AppLayout from "../components/AppLayout";
import { Ban } from "lucide-react";

function BlockedIPs() {
  const [blockedIps, setBlockedIps] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchBlockedIps = async () => {
    try {
      const res = await API.get("/logs/blocked-ips");
      setBlockedIps(res.data);
    } catch (err) {
      if (err.response?.status === 401) navigate("/");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlockedIps();
  }, []);

  return (
    <AppLayout>
      <div className="text-ink p-8">
        <div className="flex items-center gap-3 mb-1">
          <Ban className="text-critical" size={22} />
          <h1 className="font-display text-2xl font-semibold text-ink">
            Blocked IPs
          </h1>
        </div>
        <p className="text-ink-dim text-sm font-mono mb-4">
          {blockedIps.length} IP addresses currently blocked
        </p>
        <div className="signal-strip mb-6" />

        <div className="hud-panel">
          {loading ? (
            <p className="p-6 text-ink-dim text-sm font-mono">Loading...</p>
          ) : blockedIps.length === 0 ? (
            <p className="p-6 text-ink-dim text-sm font-mono">
              No IPs blocked yet. Blocks are created automatically from critical severity incidents.
            </p>
          ) : (
            <div className="divide-y divide-line max-h-[40rem] overflow-y-auto">
              {blockedIps.map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 hover:bg-surface-alt transition-colors flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-mono font-semibold text-critical">
                      {item.ip}
                    </p>
                    <p className="text-xs text-ink-dim mt-1">{item.reason}</p>
                  </div>
                  <p className="text-xs font-mono text-ink-dim shrink-0">
                    {new Date(item.blocked_at).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}

export default BlockedIPs;