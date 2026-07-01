import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ShieldCheck, Mail, Lock } from "lucide-react";
import API from "../api/axios";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await API.post("/auth/login", { email, password });
      localStorage.setItem("cyberpulse_token", res.data.access_token);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.detail || "Login failed");
    }
  };

  return (
    <div className="min-h-screen bg-[#050B18] flex items-center justify-center relative overflow-hidden">
      {/* Grid background */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "linear-gradient(#0EA5E9 1px, transparent 1px), linear-gradient(90deg, #0EA5E9 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />
      {/* Glow effect */}
      <div className="absolute w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-3xl top-1/4 left-1/4" />
      <div className="absolute w-[400px] h-[400px] bg-cyan-500/10 rounded-full blur-3xl bottom-1/4 right-1/4" />

      <form
        onSubmit={handleSubmit}
        className="relative z-10 bg-[#0B1729]/80 backdrop-blur-xl p-8 rounded-2xl shadow-2xl w-full max-w-sm border border-cyan-900/50"
        style={{ boxShadow: "0 0 40px rgba(14,165,233,0.15)" }}
      >
        <div className="flex flex-col items-center mb-6">
          <div className="bg-cyan-500/10 p-3 rounded-full border border-cyan-500/30 mb-3">
            <ShieldCheck className="text-cyan-400" size={32} />
          </div>
          <h1 className="text-2xl font-bold text-cyan-400 tracking-wide">
            CyberPulse AI
          </h1>
          <p className="text-gray-500 text-xs mt-1 tracking-widest uppercase">
            Secure Operations Center
          </p>
        </div>

        {error && (
          <p className="text-red-400 text-sm mb-4 text-center bg-red-500/10 border border-red-500/30 rounded py-2">
            {error}
          </p>
        )}

        <label className="text-gray-400 text-xs uppercase tracking-wider">Email</label>
        <div className="flex items-center bg-[#050B18] border border-cyan-900/50 rounded mt-1 mb-4 px-3 focus-within:border-cyan-400 transition">
          <Mail size={16} className="text-cyan-600" />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-2 bg-transparent text-white focus:outline-none ml-2"
            required
          />
        </div>

        <label className="text-gray-400 text-xs uppercase tracking-wider">Password</label>
        <div className="flex items-center bg-[#050B18] border border-cyan-900/50 rounded mt-1 mb-6 px-3 focus-within:border-cyan-400 transition">
          <Lock size={16} className="text-cyan-600" />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-2 bg-transparent text-white focus:outline-none ml-2"
            required
          />
        </div>

        <button
          type="submit"
          className="w-full bg-cyan-600 hover:bg-cyan-500 transition text-white font-semibold py-2 rounded shadow-lg shadow-cyan-900/50"
        >
          Access Dashboard
        </button>

        <p className="text-gray-500 text-sm text-center mt-5">
          No account?{" "}
          <Link to="/register" className="text-cyan-400 hover:underline">
            Register here
          </Link>
        </p>
      </form>
    </div>
  );
}

export default Login;