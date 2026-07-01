import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ShieldPlus, Mail, Lock, User } from "lucide-react";
import API from "../api/axios";

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      await API.post("/auth/signup", { name, email, password });
      setSuccess("Account created! Redirecting to login...");
      setTimeout(() => navigate("/"), 1500);
    } catch (err) {
      setError(err.response?.data?.detail || "Registration failed");
    }
  };

  return (
    <div className="min-h-screen bg-[#050B18] flex items-center justify-center relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "linear-gradient(#0EA5E9 1px, transparent 1px), linear-gradient(90deg, #0EA5E9 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />
      <div className="absolute w-[500px] h-[500px] bg-cyan-600/20 rounded-full blur-3xl top-1/4 right-1/4" />
      <div className="absolute w-[400px] h-[400px] bg-blue-500/10 rounded-full blur-3xl bottom-1/4 left-1/4" />

      <form
        onSubmit={handleSubmit}
        className="relative z-10 bg-[#0B1729]/80 backdrop-blur-xl p-8 rounded-2xl shadow-2xl w-full max-w-sm border border-cyan-900/50"
        style={{ boxShadow: "0 0 40px rgba(14,165,233,0.15)" }}
      >
        <div className="flex flex-col items-center mb-6">
          <div className="bg-cyan-500/10 p-3 rounded-full border border-cyan-500/30 mb-3">
            <ShieldPlus className="text-cyan-400" size={32} />
          </div>
          <h1 className="text-2xl font-bold text-cyan-400 tracking-wide">
            Create Account
          </h1>
          <p className="text-gray-500 text-xs mt-1 tracking-widest uppercase">
            CyberPulse AI Access
          </p>
        </div>

        {error && (
          <p className="text-red-400 text-sm mb-4 text-center bg-red-500/10 border border-red-500/30 rounded py-2">
            {error}
          </p>
        )}
        {success && (
          <p className="text-green-400 text-sm mb-4 text-center bg-green-500/10 border border-green-500/30 rounded py-2">
            {success}
          </p>
        )}

        <label className="text-gray-400 text-xs uppercase tracking-wider">Full Name</label>
        <div className="flex items-center bg-[#050B18] border border-cyan-900/50 rounded mt-1 mb-4 px-3 focus-within:border-cyan-400 transition">
          <User size={16} className="text-cyan-600" />
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full p-2 bg-transparent text-white focus:outline-none ml-2"
            required
          />
        </div>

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
          Create Account
        </button>

        <p className="text-gray-500 text-sm text-center mt-5">
          Already have an account?{" "}
          <Link to="/" className="text-cyan-400 hover:underline">
            Login here
          </Link>
        </p>
      </form>
    </div>
  );
}

export default Register;