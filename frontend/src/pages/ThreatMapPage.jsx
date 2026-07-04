import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import ThreatMap from "../components/ThreatMap";
import { ArrowLeft, Radio } from "lucide-react";

function ThreatMapPage() {
  const [geoPoints, setGeoPoints] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(null);
  const navigate = useNavigate();
  const intervalRef = useRef(null);

  const fetchGeoPoints = async () => {
    try {
      const res = await API.get("/logs/geo");
      setGeoPoints(res.data);
      setLastUpdated(new Date());
    } catch (err) {
      if (err.response?.status === 401) navigate("/");
    }
  };

  useEffect(() => {
    fetchGeoPoints();
    intervalRef.current = setInterval(fetchGeoPoints, 10000); // refresh every 10s
    return () => clearInterval(intervalRef.current);
  }, []);

  return (
    <div className="min-h-screen bg-[#081B33] text-white p-6">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/dashboard")}
            className="p-2 bg-[#0F2A4A] hover:bg-[#123156] rounded-lg border border-blue-900"
          >
            <ArrowLeft size={18} />
          </button>
          <h1 className="text-3xl font-bold text-blue-400">
            Global Threat Origin Map
          </h1>
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-400">
          <Radio size={16} className="text-green-400 animate-pulse" />
          <span>
            Live · updated{" "}
            {lastUpdated ? lastUpdated.toLocaleTimeString() : "..."}
          </span>
        </div>
      </div>

      <ThreatMap points={geoPoints} />

      <div className="bg-[#0F2A4A] rounded-xl border border-blue-900 overflow-hidden mt-6">
        <table className="w-full text-sm">
          <thead className="bg-[#123156] text-gray-300">
            <tr>
              <th className="p-3 text-left">Severity</th>
              <th className="p-3 text-left">Event</th>
              <th className="p-3 text-left">IP</th>
              <th className="p-3 text-left">Location</th>
            </tr>
          </thead>
          <tbody>
            {geoPoints.length === 0 ? (
              <tr>
                <td colSpan="4" className="p-4 text-center text-gray-400">
                  No geo-tagged threats yet.
                </td>
              </tr>
            ) : (
              geoPoints.map((point, idx) => (
                <tr key={idx} className="border-t border-blue-900 hover:bg-[#123156]">
                  <td className="p-3">
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold ${
                        {
                          low: "bg-blue-500",
                          medium: "bg-yellow-500",
                          high: "bg-orange-500",
                          critical: "bg-red-600",
                        }[point.severity]
                      }`}
                    >
                      {point.severity.toUpperCase()}
                    </span>
                  </td>
                  <td className="p-3">{point.event}</td>
                  <td className="p-3 text-gray-400 font-mono">{point.ip}</td>
                  <td className="p-3 text-gray-400 flex items-center gap-2">
                    {point.country_code && (
                      <img
                        src={`https://flagcdn.com/w20/${point.country_code.toLowerCase()}.png`}
                        alt={point.country}
                        className="w-4 h-3"
                      />
                    )}
                    {point.city ? `${point.city}, ` : ""}
                    {point.country}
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

export default ThreatMapPage;