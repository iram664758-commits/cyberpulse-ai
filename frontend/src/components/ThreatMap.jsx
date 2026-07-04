import { useState } from "react";
import { ComposableMap, Geographies, Geography, Marker } from "react-simple-maps";

const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

const severityColor = {
  low: "#3B82F6",
  medium: "#EAB308",
  high: "#F97316",
  critical: "#DC2626",
};

function ThreatMap({ points }) {
  const [hovered, setHovered] = useState(null);

  return (
    <div className="bg-[#0F2A4A] p-4 rounded-xl border border-blue-900 mb-6 relative">
      <h3 className="text-gray-300 text-sm font-semibold mb-3">
        Global Threat Origin Map
      </h3>

      <ComposableMap
        projectionConfig={{ scale: 140 }}
        style={{ width: "100%", height: "340px" }}
      >
        <Geographies geography={geoUrl}>
          {({ geographies }) =>
            geographies.map((geo) => (
              <Geography
                key={geo.rsmKey}
                geography={geo}
                fill="#1e3a5f"
                stroke="#0a1a30"
                strokeWidth={0.5}
                style={{
                  default: { outline: "none" },
                  hover: { outline: "none", fill: "#2a4a75" },
                  pressed: { outline: "none" },
                }}
              />
            ))
          }
        </Geographies>

        {points.map((point, idx) => (
          <Marker
            key={idx}
            coordinates={[point.lon, point.lat]}
            onMouseEnter={() => setHovered(point)}
            onMouseLeave={() => setHovered(null)}
          >
            <circle
              r={5}
              fill={severityColor[point.severity] || "#3B82F6"}
              stroke="#fff"
              strokeWidth={0.7}
              opacity={0.9}
              style={{ cursor: "pointer" }}
            />
          </Marker>
        ))}
      </ComposableMap>

      {hovered && (
        <div className="absolute top-14 right-4 bg-[#050B18] border border-cyan-800 rounded-lg px-3 py-2 shadow-lg flex items-center gap-2 z-10">
          {hovered.country_code && (
            <img
              src={`https://flagcdn.com/w40/${hovered.country_code.toLowerCase()}.png`}
              alt={hovered.country}
              className="w-6 h-4 rounded-sm border border-gray-700"
            />
          )}
          <div>
            <p className="text-sm font-semibold text-white">
              {hovered.city ? `${hovered.city}, ` : ""}
              {hovered.country}
            </p>
            <p className="text-xs text-gray-400">{hovered.event}</p>
            <p className="text-xs text-gray-500 font-mono">{hovered.ip}</p>
          </div>
        </div>
      )}

      <div className="flex gap-4 mt-3 text-xs text-gray-400">
        {Object.entries(severityColor).map(([sev, color]) => (
          <div key={sev} className="flex items-center gap-1">
            <span
              className="w-2 h-2 rounded-full inline-block"
              style={{ backgroundColor: color }}
            />
            <span className="capitalize">{sev}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ThreatMap;