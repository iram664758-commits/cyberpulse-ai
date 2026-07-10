import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import AppLayout from "../components/AppLayout";
import { Send, Bot, User, Loader2, Sparkles } from "lucide-react";

function ChatAssistant() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hi, I'm your SOC assistant. Ask me about current threats, alerts, or specific incidents in your system.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const scrollRef = useRef(null);

  const scrollToBottom = () => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const res = await API.post("/chat/ask", { question: userMessage.content });
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: res.data.answer },
      ]);
    } catch (err) {
      if (err.response?.status === 401) {
        navigate("/");
        return;
      }
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, I couldn't process that request. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const suggestedQuestions = [
    "What's the most critical threat right now?",
    "How many brute force attacks were detected?",
    "Summarize today's activity",
    "What MITRE techniques are being used most?",
  ];

  return (
    <AppLayout>
      <div className="text-ink flex flex-col h-screen">
        <div className="flex items-center gap-3 p-6 border-b border-line">
          <div className="bg-ai/10 p-2 border border-ai/30">
            <Bot className="text-ai" size={20} />
          </div>
          <div>
            <h1 className="font-display text-lg font-semibold text-ink">
              SOC Assistant
            </h1>
            <p className="text-xs text-ink-dim font-mono">AI-powered incident Q&A</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 max-w-3xl w-full mx-auto space-y-4">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-3 ${
                msg.role === "user" ? "flex-row-reverse" : ""
              }`}
            >
              <div
                className={`p-2 border shrink-0 ${
                  msg.role === "user"
                    ? "bg-signal/10 border-signal/30"
                    : "bg-ai/10 border-ai/30"
                }`}
              >
                {msg.role === "user" ? (
                  <User size={14} className="text-signal" />
                ) : (
                  <Bot size={14} className="text-ai" />
                )}
              </div>
              <div
                className={`max-w-[75%] p-3 text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "bg-signal/10 border border-signal/30 text-ink"
                    : "bg-surface border border-line text-ink"
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-start gap-3">
              <div className="p-2 border bg-ai/10 border-ai/30">
                <Bot size={14} className="text-ai" />
              </div>
              <div className="bg-surface border border-line p-3 flex items-center gap-2">
                <Loader2 size={14} className="animate-spin text-ai" />
                <span className="text-sm text-ink-dim font-mono">Analyzing...</span>
              </div>
            </div>
          )}

          <div ref={scrollRef} />
        </div>

        {messages.length === 1 && (
          <div className="max-w-3xl w-full mx-auto px-6 pb-3 flex flex-wrap gap-2">
            {suggestedQuestions.map((q, idx) => (
              <button
                key={idx}
                onClick={() => setInput(q)}
                className="flex items-center gap-1 text-xs font-mono bg-surface hover:bg-surface-alt border border-line px-3 py-1.5 text-ink-dim"
              >
                <Sparkles size={11} className="text-ai" />
                {q}
              </button>
            ))}
          </div>
        )}

        <form
          onSubmit={sendMessage}
          className="max-w-3xl w-full mx-auto p-6 flex gap-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about threats, alerts, or incidents..."
            className="flex-1 bg-surface border border-line px-4 py-3 text-ink font-mono text-sm focus:outline-none focus:border-ai/60"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-ai/10 hover:bg-ai/20 border border-ai/40 disabled:opacity-50 px-5 flex items-center justify-center text-ai"
          >
            <Send size={16} />
          </button>
        </form>
      </div>
    </AppLayout>
  );
}

export default ChatAssistant;