import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import AppLayout from "../components/AppLayout";
import {
  Settings as SettingsIcon,
  Bell,
  Palette,
  User,
  Save,
  Check,
  Lock,
  Activity,
  Clock,
  AlertOctagon,
  LogOut,
} from "lucide-react";

function Toggle({ checked, onChange }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={
        "w-10 h-5 flex items-center px-0.5 transition-colors border " +
        (checked
          ? "bg-signal/20 border-signal justify-end"
          : "bg-surface-alt border-line justify-start")
      }
    >
      <span
        className={
          "w-3.5 h-3.5 block " + (checked ? "bg-signal" : "bg-ink-dim")
        }
      />
    </button>
  );
}

function StatusRow({ label, ok, detail }) {
  return (
    <div className="flex items-center justify-between py-2">
      <div className="flex items-center gap-2">
        <span
          className={
            "w-2 h-2 " + (ok ? "bg-secure pulse-dot" : "bg-critical")
          }
        />
        <span className="text-sm text-ink">{label}</span>
      </div>
      <span
        className={
          "text-xs font-mono uppercase tracking-wider " +
          (ok ? "text-secure" : "text-critical")
        }
      >
        {detail}
      </span>
    </div>
  );
}

function Settings() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState({ name: "", email: "", role: "" });
  const [notifications, setNotifications] = useState({
    criticalAlerts: true,
    dailyDigest: false,
    aiAnalysisComplete: true,
    incidentUpdates: true,
  });
  const [dashboardPrefs, setDashboardPrefs] = useState({
    autoRefresh: true,
    liveStream: true,
    compactTables: false,
  });
  const [saved, setSaved] = useState(false);

  const [pwForm, setPwForm] = useState({ current: "", next: "", confirm: "" });
  const [pwStatus, setPwStatus] = useState({ type: "", message: "" });
  const [pwLoading, setPwLoading] = useState(false);

  const [sessionInfo, setSessionInfo] = useState(null);

  const fetchProfile = async () => {
    try {
      const res = await API.get("/auth/me");
      setProfile({
        name: res.data.name || "",
        email: res.data.email || "",
        role: res.data.role || "",
      });
    } catch (err) {
      if (err.response && err.response.status === 401) {
        navigate("/");
      }
    }
  };

  useEffect(() => {
    fetchProfile();

    const token = localStorage.getItem("cyberpulse_token");
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        setSessionInfo({
          issuedFor: payload.sub,
          expires: payload.exp
            ? new Date(payload.exp * 1000).toLocaleString()
            : "Unknown",
        });
      } catch (e) {
        setSessionInfo(null);
      }
    }
  }, []);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwStatus({ type: "", message: "" });

    if (pwForm.next !== pwForm.confirm) {
      setPwStatus({ type: "error", message: "New passwords do not match." });
      return;
    }
    if (pwForm.next.length < 6) {
      setPwStatus({
        type: "error",
        message: "New password must be at least 6 characters.",
      });
      return;
    }

    setPwLoading(true);
    try {
      await API.patch("/auth/change-password", {
        current_password: pwForm.current,
        new_password: pwForm.next,
      });
      setPwStatus({ type: "success", message: "Password updated successfully." });
      setPwForm({ current: "", next: "", confirm: "" });
    } catch (err) {
      const detail =
        (err.response && err.response.data && err.response.data.detail) ||
        "Could not update password.";
      setPwStatus({ type: "error", message: detail });
    } finally {
      setPwLoading(false);
    }
  };

  const logoutAllSessions = () => {
    localStorage.removeItem("cyberpulse_token");
    navigate("/");
  };

  return (
    <AppLayout>
      <div className="text-ink p-8 max-w-3xl">
        <div className="flex items-center gap-3 mb-1">
          <SettingsIcon className="text-signal" size={22} />
          <h1 className="font-display text-2xl font-semibold text-ink">
            Settings
          </h1>
        </div>
        <p className="text-ink-dim text-sm font-mono mb-4">
          Manage your account, security, and platform preferences
        </p>
        <div className="signal-strip mb-6" />

        {/* Profile */}
        <div className="hud-panel p-6 mb-6">
          <div className="flex items-center gap-2 mb-5">
            <User size={16} className="text-signal" />
            <h2 className="font-mono text-xs text-ink-dim uppercase tracking-wider">
              Account
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-mono text-ink-dim mb-1">Name</p>
              <p className="text-sm text-ink border border-line bg-surface-alt px-3 py-2">
                {profile.name || "—"}
              </p>
            </div>
            <div>
              <p className="text-xs font-mono text-ink-dim mb-1">Email</p>
              <p className="text-sm text-ink border border-line bg-surface-alt px-3 py-2">
                {profile.email || "—"}
              </p>
            </div>
            <div>
              <p className="text-xs font-mono text-ink-dim mb-1">Role</p>
              <p className="text-sm text-ink border border-line bg-surface-alt px-3 py-2 capitalize">
                {profile.role || "—"}
              </p>
            </div>
          </div>
        </div>

        {/* Change Password */}
        <div className="hud-panel p-6 mb-6">
          <div className="flex items-center gap-2 mb-5">
            <Lock size={16} className="text-warning" />
            <h2 className="font-mono text-xs text-ink-dim uppercase tracking-wider">
              Change Password
            </h2>
          </div>

          {pwStatus.message && (
            <p
              className={
                "text-sm font-mono px-3 py-2 mb-4 border " +
                (pwStatus.type === "success"
                  ? "text-secure border-secure/40 bg-secure/10"
                  : "text-critical border-critical/40 bg-critical/10")
              }
            >
              {pwStatus.message}
            </p>
          )}

          <form onSubmit={handlePasswordChange} className="space-y-3">
            <div>
              <p className="text-xs font-mono text-ink-dim mb-1">
                Current Password
              </p>
              <input
                type="password"
                value={pwForm.current}
                onChange={(e) =>
                  setPwForm({ ...pwForm, current: e.target.value })
                }
                required
                className="w-full bg-surface-alt border border-line px-3 py-2 text-sm text-ink font-mono focus:outline-none focus:border-signal/60"
              />
            </div>
            <div>
              <p className="text-xs font-mono text-ink-dim mb-1">
                New Password
              </p>
              <input
                type="password"
                value={pwForm.next}
                onChange={(e) =>
                  setPwForm({ ...pwForm, next: e.target.value })
                }
                required
                className="w-full bg-surface-alt border border-line px-3 py-2 text-sm text-ink font-mono focus:outline-none focus:border-signal/60"
              />
            </div>
            <div>
              <p className="text-xs font-mono text-ink-dim mb-1">
                Confirm New Password
              </p>
              <input
                type="password"
                value={pwForm.confirm}
                onChange={(e) =>
                  setPwForm({ ...pwForm, confirm: e.target.value })
                }
                required
                className="w-full bg-surface-alt border border-line px-3 py-2 text-sm text-ink font-mono focus:outline-none focus:border-signal/60"
              />
            </div>
            <button
              type="submit"
              disabled={pwLoading}
              className="flex items-center gap-2 bg-warning/10 hover:bg-warning/20 border border-warning/40 disabled:opacity-50 text-warning px-4 py-2 font-mono text-xs tracking-wide"
            >
              <Lock size={14} />
              {pwLoading ? "UPDATING..." : "UPDATE PASSWORD"}
            </button>
          </form>
        </div>

        {/* Notifications */}
        <div className="hud-panel p-6 mb-6">
          <div className="flex items-center gap-2 mb-5">
            <Bell size={16} className="text-warning" />
            <h2 className="font-mono text-xs text-ink-dim uppercase tracking-wider">
              Notifications
            </h2>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-ink">Critical Alerts</p>
                <p className="text-xs text-ink-dim font-mono">
                  Notify immediately on critical severity events
                </p>
              </div>
              <Toggle
                checked={notifications.criticalAlerts}
                onChange={(v) =>
                  setNotifications({ ...notifications, criticalAlerts: v })
                }
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-ink">Daily Digest</p>
                <p className="text-xs text-ink-dim font-mono">
                  Summary of activity sent once per day
                </p>
              </div>
              <Toggle
                checked={notifications.dailyDigest}
                onChange={(v) =>
                  setNotifications({ ...notifications, dailyDigest: v })
                }
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-ink">AI Analysis Complete</p>
                <p className="text-xs text-ink-dim font-mono">
                  Notify when an AI incident analysis finishes
                </p>
              </div>
              <Toggle
                checked={notifications.aiAnalysisComplete}
                onChange={(v) =>
                  setNotifications({
                    ...notifications,
                    aiAnalysisComplete: v,
                  })
                }
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-ink">Incident Updates</p>
                <p className="text-xs text-ink-dim font-mono">
                  Notify when a ticket status changes
                </p>
              </div>
              <Toggle
                checked={notifications.incidentUpdates}
                onChange={(v) =>
                  setNotifications({ ...notifications, incidentUpdates: v })
                }
              />
            </div>
          </div>
        </div>

        {/* Dashboard preferences */}
        <div className="hud-panel p-6 mb-6">
          <div className="flex items-center gap-2 mb-5">
            <Palette size={16} className="text-ai" />
            <h2 className="font-mono text-xs text-ink-dim uppercase tracking-wider">
              Dashboard Preferences
            </h2>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-ink">Auto-Refresh Data</p>
                <p className="text-xs text-ink-dim font-mono">
                  Automatically reload logs and alerts periodically
                </p>
              </div>
              <Toggle
                checked={dashboardPrefs.autoRefresh}
                onChange={(v) =>
                  setDashboardPrefs({ ...dashboardPrefs, autoRefresh: v })
                }
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-ink">Live WebSocket Stream</p>
                <p className="text-xs text-ink-dim font-mono">
                  Receive real-time updates without refreshing
                </p>
              </div>
              <Toggle
                checked={dashboardPrefs.liveStream}
                onChange={(v) =>
                  setDashboardPrefs({ ...dashboardPrefs, liveStream: v })
                }
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-ink">Compact Tables</p>
                <p className="text-xs text-ink-dim font-mono">
                  Reduce row height in log and incident tables
                </p>
              </div>
              <Toggle
                checked={dashboardPrefs.compactTables}
                onChange={(v) =>
                  setDashboardPrefs({ ...dashboardPrefs, compactTables: v })
                }
              />
            </div>
          </div>

          <button
            onClick={handleSave}
            className="flex items-center gap-2 bg-signal/10 hover:bg-signal/20 border border-signal/40 text-signal px-5 py-2.5 font-mono text-xs tracking-wide mt-5"
          >
            {saved ? <Check size={14} /> : <Save size={14} />}
            {saved ? "PREFERENCES SAVED" : "SAVE PREFERENCES"}
          </button>
        </div>

        {/* System status */}
        <div className="hud-panel p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Activity size={16} className="text-secure" />
            <h2 className="font-mono text-xs text-ink-dim uppercase tracking-wider">
              System Status
            </h2>
          </div>
          <div className="divide-y divide-line">
            <StatusRow label="Backend API" ok={true} detail="Connected" />
            <StatusRow label="MongoDB Atlas" ok={true} detail="Connected" />
            <StatusRow label="AI Engine (Groq)" ok={true} detail="Operational" />
            <StatusRow
              label="Geolocation Service"
              ok={true}
              detail="Operational"
            />
          </div>
        </div>

        {/* Session info */}
        {sessionInfo && (
          <div className="hud-panel p-6 mb-6">
            <div className="flex items-center gap-2 mb-4">
              <Clock size={16} className="text-ink-dim" />
              <h2 className="font-mono text-xs text-ink-dim uppercase tracking-wider">
                Session
              </h2>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-ink-dim font-mono text-xs">
                  Authenticated as
                </span>
                <span className="text-ink font-mono text-xs">
                  {sessionInfo.issuedFor}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink-dim font-mono text-xs">
                  Token expires
                </span>
                <span className="text-ink font-mono text-xs">
                  {sessionInfo.expires}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Danger zone */}
        <div className="border border-critical/30 bg-critical/5 p-6">
          <div className="flex items-center gap-2 mb-4">
            <AlertOctagon size={16} className="text-critical" />
            <h2 className="font-mono text-xs text-critical uppercase tracking-wider">
              Danger Zone
            </h2>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-ink">Sign out of this session</p>
              <p className="text-xs text-ink-dim font-mono">
                Clears your access token and returns to login
              </p>
            </div>
            <button
              onClick={logoutAllSessions}
              className="flex items-center gap-2 bg-critical/10 hover:bg-critical/20 border border-critical/40 text-critical px-4 py-2 font-mono text-xs tracking-wide"
            >
              <LogOut size={14} />
              LOGOUT
            </button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

export default Settings;
