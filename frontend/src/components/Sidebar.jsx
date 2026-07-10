import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  ShieldCheck,
  LayoutDashboard,
  ShieldAlert,
  Sparkles,
  Ticket,
  Ban,
  Radio,
  Map,
  Bot,
  BarChart3,
  Settings,
  MessageCircle,
  ChevronLeft,
  ChevronRight,
  LogOut,
} from "lucide-react";

const navItems = [
  { label: "Home", icon: ShieldCheck, path: "/home" },
  { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
  { label: "Threat Detection", icon: ShieldAlert, path: "/threat-detection" },
  { label: "AI Analysis Center", icon: Sparkles, path: "/ai-analysis", accent: "ai" },
  { label: "Incident Tickets", icon: Ticket, path: "/incident-tickets" },
  { label: "Blocked IPs", icon: Ban, path: "/blocked-ips" },
  { label: "Threat Intelligence", icon: Radio, path: "/threat-intel" },
  { label: "Threat Map", icon: Map, path: "/threat-map" },
  { label: "SOC Assistant", icon: Bot, path: "/chat-assistant", accent: "ai" },
  { label: "Reports & Analytics", icon: BarChart3, path: "/reports" },
  { label: "Settings", icon: Settings, path: "/settings" },
  { label: "Contact & Support", icon: MessageCircle, path: "/support" },
];

function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const logout = () => {
    localStorage.removeItem("cyberpulse_token");
    navigate("/");
  };

  return (
    <div
      className={`h-screen bg-void border-r border-line flex flex-col transition-all duration-300 sticky top-0 ${
        collapsed ? "w-16" : "w-64"
      }`}
    >
      {/* Header */}
      <div className="p-4 border-b border-line">
        <div className="flex items-center gap-2.5">
          <div className="bg-surface p-2 border border-signal/30 shrink-0">
            <ShieldCheck className="text-signal" size={18} />
          </div>
          {!collapsed && (
            <div className="overflow-hidden">
              <p className="font-display font-semibold text-ink text-sm whitespace-nowrap tracking-tight">
                CyberPulse AI
              </p>
              <p className="font-mono text-ink-dim text-[10px] whitespace-nowrap tracking-wider uppercase">
                SOC Platform
              </p>
            </div>
          )}
        </div>
        {!collapsed && <div className="signal-strip mt-3" />}
      </div>

      {/* Nav items */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = location.pathname === item.path;
          const accentClass =
            item.accent === "ai"
              ? active
                ? "text-ai border-ai bg-ai/10"
                : "text-ink-dim hover:text-ai"
              : active
              ? "text-signal border-signal bg-signal/10"
              : "text-ink-dim hover:text-ink";

          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              title={collapsed ? item.label : undefined}
              className={`flex items-center gap-3 w-full px-3 py-2.5 text-sm font-mono transition-colors border-l-2 ${
                active ? accentClass : "border-transparent " + accentClass
              }`}
            >
              <Icon size={16} className="shrink-0" />
              {!collapsed && (
                <span className="whitespace-nowrap text-xs tracking-tight">
                  {item.label}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-2 border-t border-line space-y-1">
        <button
          onClick={logout}
          title={collapsed ? "Logout" : undefined}
          className="flex items-center gap-3 w-full px-3 py-2.5 text-sm font-mono text-critical/80 hover:text-critical hover:bg-critical/5"
        >
          <LogOut size={16} className="shrink-0" />
          {!collapsed && <span className="text-xs">Logout</span>}
        </button>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center gap-3 w-full px-3 py-2.5 text-sm font-mono text-ink-dim hover:text-ink hover:bg-surface"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          {!collapsed && <span className="text-xs">Collapse</span>}
        </button>
      </div>
    </div>
  );
}

export default Sidebar;