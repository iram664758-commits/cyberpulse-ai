import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import { ArrowLeft, Send, Bot, User, Loader2, Sparkles } from "lucide-react";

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
    <div className="min-h-screen bg-[#081B33] text-white flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 p-6 border-b border-blue-900">
        <button
          onClick={() => navigate("/dashboard")}
          className="p-2 bg-[#0F2A4A] hover:bg-[#123156] rounded-lg border border-blue-900"
        >
          <ArrowLeft size={18} />
        </button>
        <div className="bg-cyan-500/10 p-2 rounded-full border border-cyan-500/30">
          <Bot className="text-cyan-400" size={22} />
        </div>
        <div>
          <h1 className="text-xl font-bold text-blue-400">SOC Assistant</h1>
          <p className="text-xs text-gray-500">AI-powered incident Q&A</p>
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 overflow-y-auto p-6 max-w-3xl w-full mx-auto space-y-4">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex items-start gap-3 ${
              msg.role === "user" ? "flex-row-reverse" : ""
            }`}
          >
            <div
              className={`p-2 rounded-full border ${
                msg.role === "user"
                  ? "bg-blue-500/10 border-blue-500/30"
                  : "bg-cyan-500/10 border-cyan-500/30"
              }`}
            >
              {msg.role === "user" ? (
                <User size={16} className="text-blue-400" />
              ) : (
                <Bot size={16} className="text-cyan-400" />
              )}
            </div>
            <div
              className={`max-w-[75%] p-3 rounded-xl text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-blue-600 text-white rounded-tr-none"
                  : "bg-[#0F2A4A] border border-blue-900 text-gray-200 rounded-tl-none"
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-full border bg-cyan-500/10 border-cyan-500/30">
              <Bot size={16} className="text-cyan-400" />
            </div>
            <div className="bg-[#0F2A4A] border border-blue-900 rounded-xl rounded-tl-none p-3 flex items-center gap-2">
              <Loader2 size={14} className="animate-spin text-cyan-400" />
              <span className="text-sm text-gray-400">Analyzing...</span>
            </div>
          </div>
        )}

        <div ref={scrollRef} />
      </div>

      {/* Suggested questions */}
      {messages.length === 1 && (
        <div className="max-w-3xl w-full mx-auto px-6 pb-3 flex flex-wrap gap-2">
          {suggestedQuestions.map((q, idx) => (
            <button
              key={idx}
              onClick={() => setInput(q)}
              className="flex items-center gap-1 text-xs bg-[#0F2A4A] hover:bg-[#123156] border border-blue-900 px-3 py-1.5 rounded-full text-gray-300"
            >
              <Sparkles size={12} className="text-cyan-400" />
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Input bar */}
      <form
        onSubmit={sendMessage}
        className="max-w-3xl w-full mx-auto p-6 flex gap-3"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about threats, alerts, or incidents..."
          className="flex-1 bg-[#0F2A4A] border border-blue-900 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-400"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 px-5 rounded-xl flex items-center justify-center"
        >
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}

export default ChatAssistant;