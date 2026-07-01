import { useEffect, useState } from "react";
import API from "../api/axios";
import { useNavigate } from "react-router-dom";

const severityColor = {
  low: "bg-blue-500",
  medium: "bg-yellow-500",
  high: "bg-orange-500",
  critical: "bg-red-600",
};

function Dashboard() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchLogs = async () => {
    try {
      const res = await API.get("/logs/");
      setLogs(res.data);
    } catch (err) {
      if (err.response?.status === 401) {
        navigate("/");
      }
    } finally {
      setLoading(false);
    }
  };

  const generateLogs = async () => {
    setLoading(true);
    await API.post("/logs/generate?count=20");
    fetchLogs();
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const logout = () => {
    localStorage.removeItem("cyberpulse_token");
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-[#081B33] text-white p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-blue-400">CyberPulse AI — SOC Dashboard</h1>
        <div className="flex gap-3">
          <button
            onClick={generateLogs}
            className="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded font-semibold"
          >
            Generate New Logs
          </button>
          <button
            onClick={logout}
            className="bg-red-600 hover:bg-red-500 px-4 py-2 rounded font-semibold"
          >
            Logout
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        {["low", "medium", "high", "critical"].map((sev) => (
          <div key={sev} className="bg-[#0F2A4A] p-4 rounded-xl border border-blue-900">
            <p className="text-gray-400 text-sm capitalize">{sev} severity</p>
            <p className="text-2xl font-bold">
              {logs.filter((l) => l.severity === sev).length}
            </p>
          </div>
        ))}
      </div>

      <div className="bg-[#0F2A4A] rounded-xl border border-blue-900 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-[#123156] text-gray-300">
            <tr>
              <th className="p-3 text-left">Severity</th>
              <th className="p-3 text-left">Event</th>
              <th className="p-3 text-left">Source</th>
              <th className="p-3 text-left">IP Address</th>
              <th className="p-3 text-left">Timestamp</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="5" className="p-4 text-center text-gray-400">
                  Loading logs...
                </td>
              </tr>
            ) : logs.length === 0 ? (
              <tr>
                <td colSpan="5" className="p-4 text-center text-gray-400">
                  No logs yet — click "Generate New Logs"
                </td>
              </tr>
            ) : (
              logs.map((log, idx) => (
                <tr key={idx} className="border-t border-blue-900 hover:bg-[#123156]">
                  <td className="p-3">
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold ${severityColor[log.severity]}`}
                    >
                      {log.severity.toUpperCase()}
                    </span>
                  </td>
                  <td className="p-3">{log.event}</td>
                  <td className="p-3 text-gray-400">{log.source}</td>
                  <td className="p-3 text-gray-400">{log.ip}</td>
                  <td className="p-3 text-gray-400">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Dashboard;