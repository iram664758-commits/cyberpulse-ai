import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  Sparkles,
  Map,
  Zap,
  Bot,
  Radio,
  Ticket,
  ArrowRight,
} from "lucide-react";

function useCountUp(target, duration = 1200) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let start = null;
    const step = (ts) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      setValue(Math.floor(progress * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration]);
  return value;
}

const stats = [
  { label: "MITRE Techniques Mapped", value: 10 },
  { label: "Detection Rules Active", value: 24 },
  { label: "AI Analyses Available", value: 100 },
  { label: "Avg. Response Time (ms)", value: 340 },
];

const features = [
  {
    icon: ShieldCheck,
    accent: "signal",
    title: "Real-Time Detection",
    desc: "Continuous log monitoring flags brute-force patterns and high-severity events the moment they occur.",
  },
  {
    icon: Sparkles,
    accent: "ai",
    title: "AI Incident Analysis",
    desc: "Every alert can be sent to a live LLM for a plain-language summary, risk explanation, and remediation steps.",
  },
  {
    icon: Map,
    accent: "signal",
    title: "Geolocation Threat Map",
    desc: "Threat origins are plotted on a live world map using real IP geolocation data, refreshed automatically.",
  },
  {
    icon: Zap,
    accent: "warning",
    title: "Autonomous Response",
    desc: "Critical-severity sources are auto-blocked and logged as incident tickets without manual intervention.",
  },
  {
    icon: Bot,
    accent: "ai",
    title: "SOC Chat Assistant",
    desc: "Ask natural-language questions about current threats and get answers grounded in your live log data.",
  },
  {
    icon: Radio,
    accent: "signal",
    title: "Live WebSocket Streaming",
    desc: "New events push to every open session instantly — no manual refresh required.",
  },
];

const stack = [
  "React", "Vite", "Tailwind CSS", "FastAPI", "MongoDB Atlas", "Groq · Llama 3.3",
];

function Home() {
  const navigate = useNavigate();
  const isAuthed = !!localStorage.getItem("cyberpulse_token");

  return (
    <div className="min-h-screen bg-void grid-bg text-ink">
      {/* Top nav */}
      <div className="border-b border-line">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="bg-surface p-2 border border-signal/30">
              <ShieldCheck className="text-signal" size={18} />
            </div>
            <span className="font-display font-semibold tracking-tight">
              CyberPulse AI
            </span>
          </div>
          <div className="flex items-center gap-3">
            {isAuthed ? (
              <button
                onClick={() => navigate("/dashboard")}
                className="bg-signal/10 hover:bg-signal/20 border border-signal/40 text-signal px-4 py-2 font-mono text-xs tracking-wide"
              >
                GO TO DASHBOARD
              </button>
            ) : (
              <>
                <button
                  onClick={() => navigate("/")}
                  className="text-ink-dim hover:text-ink font-mono text-xs tracking-wide px-3 py-2"
                >
                  LOGIN
                </button>
                <button
                  onClick={() => navigate("/register")}
                  className="bg-signal/10 hover:bg-signal/20 border border-signal/40 text-signal px-4 py-2 font-mono text-xs tracking-wide"
                >
                  GET STARTED
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Hero */}
      <div className="max-w-6xl mx-auto px-6 pt-20 pb-16">
        <div className="flex items-center gap-2 mb-6 font-mono text-xs text-signal">
          <Radio size={12} className="pulse-dot" />
          <span className="tracking-widest uppercase">System Online · Monitoring Active</span>
        </div>

        <h1 className="font-display text-5xl md:text-6xl font-semibold tracking-tight leading-[1.05] max-w-3xl">
          Autonomous threat detection,{" "}
          <span className="text-signal">built for the modern SOC.</span>
        </h1>

        <p className="text-ink-dim text-lg mt-6 max-w-xl leading-relaxed">
          CyberPulse AI combines real-time log analysis, MITRE ATT&CK mapping,
          and live LLM-powered incident review into a single operations
          console — so nothing critical gets buried in noise.
        </p>

        <div className="flex items-center gap-4 mt-8">
          <button
            onClick={() => navigate(isAuthed ? "/dashboard" : "/register")}
            className="flex items-center gap-2 bg-signal text-void font-mono text-sm font-semibold px-5 py-3 hover:bg-signal/90 transition-colors"
          >
            {isAuthed ? "Open Dashboard" : "Start Monitoring"}
            <ArrowRight size={16} />
          </button>
          <button
            onClick={() => navigate("/")}
            className="border border-line text-ink-dim hover:text-ink font-mono text-sm px-5 py-3"
          >
            {isAuthed ? "Switch Account" : "Sign In"}
          </button>
        </div>

        <div className="signal-strip mt-16" />

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-line mt-8">
          {stats.map((stat) => {
            const val = useCountUp(stat.value);
            return (
              <div key={stat.label} className="bg-void p-5">
                <p className="font-display text-3xl font-semibold text-signal">
                  {val}
                  {stat.label.includes("ms") ? "ms" : "+"}
                </p>
                <p className="text-ink-dim text-xs font-mono uppercase tracking-wider mt-1">
                  {stat.label}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Features */}
      <div className="max-w-6xl mx-auto px-6 py-16 border-t border-line">
        <p className="font-mono text-xs text-signal uppercase tracking-widest mb-2">
          Platform Capabilities
        </p>
        <h2 className="font-display text-3xl font-semibold mb-10">
          Everything a SOC analyst needs, in one console.
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {features.map((f) => {
            const Icon = f.icon;
            const colorClass =
              f.accent === "ai"
                ? "text-ai border-ai/30 bg-ai/10"
                : f.accent === "warning"
                ? "text-warning border-warning/30 bg-warning/10"
                : "text-signal border-signal/30 bg-signal/10";
            return (
              <div key={f.title} className="hud-panel p-5">
                <div className={`inline-flex p-2 border mb-4 ${colorClass}`}>
                  <Icon size={18} />
                </div>
                <h3 className="font-display font-semibold text-ink mb-2">
                  {f.title}
                </h3>
                <p className="text-ink-dim text-sm leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tech stack */}
      <div className="max-w-6xl mx-auto px-6 py-16 border-t border-line">
        <p className="font-mono text-xs text-ink-dim uppercase tracking-widest mb-6">
          Built With
        </p>
        <div className="flex flex-wrap gap-3">
          {stack.map((tech) => (
            <span
              key={tech}
              className="border border-line px-3 py-1.5 font-mono text-xs text-ink-dim"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* CTA footer */}
      <div className="border-t border-line">
        <div className="max-w-6xl mx-auto px-6 py-16 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h3 className="font-display text-2xl font-semibold text-ink">
              Ready to see it in action?
            </h3>
            <p className="text-ink-dim text-sm mt-1 font-mono">
              Live demo · no credit card · runs on real APIs
            </p>
          </div>
          <button
            onClick={() => navigate(isAuthed ? "/dashboard" : "/register")}
            className="flex items-center gap-2 bg-signal text-void font-mono text-sm font-semibold px-5 py-3 hover:bg-signal/90 transition-colors shrink-0"
          >
            {isAuthed ? "Open Dashboard" : "Get Started"}
            <ArrowRight size={16} />
          </button>
        </div>
      </div>

      <div className="border-t border-line py-6">
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between text-ink-dim text-xs font-mono">
          <div className="flex items-center gap-2">
            <ShieldCheck size={14} className="text-signal" />
            CyberPulse AI
          </div>
          <span>Built by Iram · Portfolio Project</span>
        </div>
      </div>
    </div>
  );
}

export default Home;