import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import AppLayout from "../components/AppLayout";
import {
  MessageCircle,
  Mail,
  Link2,
  Send,
  Check,
  ChevronDown,
  HelpCircle,
  Loader2,
} from "lucide-react";

const faqs = [
  {
    q: "What data does CyberPulse AI use for threat detection?",
    a: "The platform generates realistic simulated security events (failed logins, port scans, malware signatures, etc.) to demonstrate detection logic. IP geolocation and AI analysis, however, use real live external APIs rather than simulated data.",
  },
  {
    q: "Which AI model powers the incident analysis?",
    a: "CyberPulse AI uses Groq's hosted Llama 3.3 70B model for incident summaries, risk explanations, and the SOC chat assistant — all live API calls, not pre-written responses.",
  },
  {
    q: "How does the Autonomous Response System work?",
    a: "When a critical-severity alert is detected, the platform automatically logs the source IP as blocked and opens an incident ticket, simulating the kind of automated containment a real SOC platform would perform.",
  },
  {
    q: "Is the Threat Intelligence Feed real?",
    a: "Yes — it pulls live, currently-published CVE records directly from the National Vulnerability Database (NIST), a public U.S. government threat intelligence source.",
  },
  {
    q: "What's the technology stack?",
    a: "React + Vite + Tailwind CSS on the frontend, FastAPI + MongoDB Atlas on the backend, with Groq for AI and ip-api.com for geolocation.",
  },
];

function FaqItem({ faq }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-line">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between py-4 text-left"
      >
        <span className="text-sm text-ink font-medium pr-4">{faq.q}</span>
        <ChevronDown
          size={16}
          className={
            "text-ink-dim shrink-0 transition-transform " +
            (open ? "rotate-180" : "")
          }
        />
      </button>
      {open && (
        <p className="text-sm text-ink-dim leading-relaxed pb-4 pr-6">
          {faq.a}
        </p>
      )}
    </div>
  );
}

function Support() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSending(true);
    try {
      await API.post("/support/contact", form);
      setSent(true);
      setForm({ name: "", email: "", message: "" });
      setTimeout(() => setSent(false), 4000);
    } catch (err) {
      if (err.response && err.response.status === 401) {
        navigate("/");
        return;
      }
      setError("Could not submit your message. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <AppLayout>
      <div className="text-ink p-8 max-w-4xl">
        <div className="flex items-center gap-3 mb-1">
          <MessageCircle className="text-signal" size={22} />
          <h1 className="font-display text-2xl font-semibold text-ink">
            Contact &amp; Support
          </h1>
        </div>
        <p className="text-ink-dim text-sm font-mono mb-4">
          Questions, feedback, or issues with the platform
        </p>
        <div className="signal-strip mb-6" />

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-10">
          {/* Contact form */}
          <div className="lg:col-span-3 hud-panel p-6">
            <div className="flex items-center gap-2 mb-5">
              <Mail size={16} className="text-signal" />
              <h2 className="font-mono text-xs text-ink-dim uppercase tracking-wider">
                Send a Message
              </h2>
            </div>

            {sent && (
              <p className="flex items-center gap-2 text-sm font-mono px-3 py-2 mb-4 border text-secure border-secure/40 bg-secure/10">
                <Check size={14} />
                Message saved. You can view submissions in your database
                under support_messages.
              </p>
            )}
            {error && (
              <p className="text-sm font-mono px-3 py-2 mb-4 border text-critical border-critical/40 bg-critical/10">
                {error}
              </p>
            )}

            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <p className="text-xs font-mono text-ink-dim mb-1">Name</p>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  className="w-full bg-surface-alt border border-line px-3 py-2 text-sm text-ink font-mono focus:outline-none focus:border-signal/60"
                />
              </div>
              <div>
                <p className="text-xs font-mono text-ink-dim mb-1">Email</p>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm({ ...form, email: e.target.value })
                  }
                  required
                  className="w-full bg-surface-alt border border-line px-3 py-2 text-sm text-ink font-mono focus:outline-none focus:border-signal/60"
                />
              </div>
              <div>
                <p className="text-xs font-mono text-ink-dim mb-1">
                  Message
                </p>
                <textarea
                  value={form.message}
                  onChange={(e) =>
                    setForm({ ...form, message: e.target.value })
                  }
                  required
                  rows={5}
                  className="w-full bg-surface-alt border border-line px-3 py-2 text-sm text-ink font-mono focus:outline-none focus:border-signal/60 resize-none"
                />
              </div>
              <button
                type="submit"
                disabled={sending}
                className="flex items-center gap-2 bg-signal/10 hover:bg-signal/20 border border-signal/40 disabled:opacity-50 text-signal px-5 py-2.5 font-mono text-xs tracking-wide"
              >
                {sending ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Send size={14} />
                )}
                {sending ? "SENDING..." : "SEND MESSAGE"}
              </button>
            </form>
          </div>

          {/* Info panel */}
          <div className="lg:col-span-2 space-y-4">
            <div className="hud-panel p-6">
              <h3 className="font-mono text-xs text-ink-dim uppercase tracking-wider mb-3">
                Project Info
              </h3>
              <p className="text-sm text-ink-dim leading-relaxed">
                CyberPulse AI is a full-stack cybersecurity portfolio
                project — an autonomous SOC platform combining real-time
                detection, MITRE ATT&CK mapping, live AI analysis, and
                geolocation threat intelligence.
              </p>
            </div>
            <div className="hud-panel p-6">
              <h3 className="font-mono text-xs text-ink-dim uppercase tracking-wider mb-3">
                Links
              </h3>
              <div className="space-y-2">
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-signal hover:underline"
                >
                  <Link2 size={14} />
                  GitHub Repository
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* FAQ */}
        <div className="hud-panel p-6">
          <div className="flex items-center gap-2 mb-2">
            <HelpCircle size={16} className="text-ai" />
            <h2 className="font-mono text-xs text-ink-dim uppercase tracking-wider">
              Frequently Asked Questions
            </h2>
          </div>
          <div>
            {faqs.map((faq, idx) => (
              <FaqItem key={idx} faq={faq} />
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

export default Support;
