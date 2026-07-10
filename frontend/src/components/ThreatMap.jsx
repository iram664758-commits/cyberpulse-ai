import { useState } from "react";
import { ComposableMap, Geographies, Geography, Marker } from "react-simple-maps";

const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

const severityColor = {
  low: "#2DD4C8",
  medium: "#FBBF24",
  high: "#F0546B99",
  critical: "#F0546B",
};

function ThreatMap({ points }) {
  const [hovered, setHovered] = useState(null);

  return (
    <div className="hud-panel p-4 mb-6 relative">
      <h3 className="text-ink-dim text-xs font-mono uppercase tracking-wider mb-3">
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
                fill="#141C28"
                stroke="#070B12"
                strokeWidth={0.5}
                style={{
                  default: { outline: "none" },
                  hover: { outline: "none", fill: "#1C2836" },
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
              fill={severityColor[point.severity] || "#2DD4C8"}
              stroke="#070B12"
              strokeWidth={1}
              opacity={0.9}
              style={{ cursor: "pointer" }}
            />
          </Marker>
        ))}
      </ComposableMap>

      {hovered && (
        <div className="absolute top-14 right-4 bg-void border border-signal/40 px-3 py-2 shadow-lg flex items-center gap-2 z-10">
          {hovered.country_code && (
            <img
              src={`https://flagcdn.com/w40/${hovered.country_code.toLowerCase()}.png`}
              alt={hovered.country}
              className="w-6 h-4 border border-line"
            />
          )}
          <div>
            <p className="text-sm font-medium text-ink">
              {hovered.city ? `${hovered.city}, ` : ""}
              {hovered.country}
            </p>
            <p className="text-xs text-ink-dim font-mono">{hovered.event}</p>
            <p className="text-xs text-ink-dim font-mono">{hovered.ip}</p>
          </div>
        </div>
      )}

      <div className="flex gap-4 mt-3 text-xs font-mono text-ink-dim">
        {Object.entries(severityColor).map(([sev, color]) => (
          <div key={sev} className="flex items-center gap-1.5">
            <span
              className="w-2 h-2 inline-block"
              style={{ backgroundColor: color }}
            />
            <span className="uppercase">{sev}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ThreatMap;