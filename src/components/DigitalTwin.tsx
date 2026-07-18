import React, { useState } from "react";
import { Shield, Eye, Heart, MapPin, Navigation, Map } from "lucide-react";

interface DigitalTwinProps {
  mode: "default" | "heat_map" | "security" | "medical" | "navigation";
  selectedSection?: string;
  onSectionClick?: (sectionId: string) => void;
  routeStart?: string;
  routeEnd?: string;
}

export default function DigitalTwin({
  mode,
  selectedSection,
  onSectionClick,
  routeStart = "Gate A",
  routeEnd = "Section C4",
}: DigitalTwinProps) {
  const [hoveredZone, setHoveredZone] = useState<string | null>(null);
  const [zoomScale, setZoomScale] = useState<number>(1);

  const handleZoomIn = () => setZoomScale(prev => Math.min(prev + 0.25, 2));
  const handleZoomOut = () => setZoomScale(prev => Math.max(prev - 0.25, 0.75));
  const handleZoomReset = () => setZoomScale(1);

  // High-fidelity zones of our FIFA 2026 Smart Stadium
  const zones = [
    { id: "Sec_A", label: "Zone North (A1-A4)", color: "from-blue-500/20 to-blue-600/30", stroke: "stroke-blue-400", x: 100, y: 50, w: 200, h: 40, heat: "88% Density" },
    { id: "Sec_B", label: "Zone East (B1-B4)", color: "from-blue-500/20 to-blue-600/30", stroke: "stroke-blue-400", x: 310, y: 100, w: 40, h: 200, heat: "42% Density" },
    { id: "Sec_C", label: "Zone South (C1-C4)", color: "from-blue-500/20 to-blue-600/30", stroke: "stroke-blue-400", x: 100, y: 310, w: 200, h: 40, heat: "91% Density" },
    { id: "Sec_D", label: "Zone West (D1-D4)", color: "from-blue-500/20 to-blue-600/30", stroke: "stroke-blue-400", x: 50, y: 100, w: 40, h: 200, heat: "64% Density" },
  ];

  const getHeatmapColor = (zoneId: string) => {
    switch (zoneId) {
      case "Sec_A": return "fill-amber-500/40 stroke-amber-400"; // Medium-high
      case "Sec_B": return "fill-cyan-500/20 stroke-cyan-400";   // Low-medium
      case "Sec_C": return "fill-rose-500/50 stroke-rose-400 animate-pulse"; // Critical crowding!
      case "Sec_D": return "fill-emerald-500/20 stroke-emerald-400"; // Light operational
      default: return "fill-white/5 stroke-white/20";
    }
  };

  const isSelected = (zoneId: string) => selectedSection === zoneId;

  return (
    <div className="relative glass-panel rounded-2xl p-4 md:p-6 overflow-hidden shadow-2xl h-full flex flex-col justify-between">
      {/* Telemetry Header */}
      <div className="flex items-center justify-between mb-3 border-b border-white/5 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-cyan-500 animate-ping" />
          <span className="font-mono text-[10px] tracking-wider text-cyan-400 font-bold uppercase">
            STADIUM DIGITAL TWIN v2.6
          </span>
        </div>
        <div className="bg-white/5 border border-white/10 rounded-md px-2 py-0.5 text-[9px] font-mono text-white/70">
          MODE: <span className="text-cyan-400 font-bold uppercase">{mode}</span>
        </div>
      </div>

      {/* SVG Canvas stage with dynamic rendering based on modes */}
      <div className="relative flex-1 flex items-center justify-center p-2 min-h-[250px] md:min-h-[280px] overflow-hidden bg-black/20 rounded-xl border border-white/5">
        
        {/* Floating Map Zoom Controls */}
        <div className="absolute top-2 right-2 flex flex-col gap-1 z-10 font-mono">
          <button 
            onClick={handleZoomIn}
            className="w-7 h-7 bg-white/10 hover:bg-white/20 text-white rounded border border-white/10 flex items-center justify-center text-xs font-bold transition cursor-pointer"
            title="Zoom In"
          >
            +
          </button>
          <button 
            onClick={handleZoomOut}
            className="w-7 h-7 bg-white/10 hover:bg-white/20 text-white rounded border border-white/10 flex items-center justify-center text-xs font-bold transition cursor-pointer"
            title="Zoom Out"
          >
            -
          </button>
          <button 
            onClick={handleZoomReset}
            className="w-7 px-1 h-5 bg-white/5 hover:bg-white/10 text-[8px] text-white/70 rounded border border-white/10 flex items-center justify-center font-bold uppercase transition cursor-pointer"
            title="Reset Zoom"
          >
            RST
          </button>
        </div>

        <div className="w-full h-full flex items-center justify-center overflow-auto custom-scrollbar">
          <svg
            viewBox="0 0 400 400"
            className="w-full max-w-[340px] drop-shadow-[0_0_20px_rgba(16,110,234,0.15)] transition-all duration-300"
          >
            {/* Scalable Container */}
            <g transform={`scale(${zoomScale})`} style={{ transformOrigin: "200px 200px", transition: "transform 0.2s ease-out" }}>
              {/* Outer Ring Atmosphere */}
              <ellipse
                cx="200"
                cy="200"
                rx="180"
                ry="180"
                className="fill-none stroke-white/5"
                strokeWidth="2"
              />
              <ellipse
                cx="200"
                cy="200"
                rx="165"
                ry="165"
                className="fill-none stroke-white/10"
                strokeWidth="1"
                strokeDasharray="4,8"
              />

              {/* Background Radial Glow */}
              <defs>
                <radialGradient id="stadiumGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#106EEA" stopOpacity="0.15" />
                  <stop offset="100%" stopColor="#05070C" stopOpacity="0" />
                </radialGradient>
              </defs>
              <circle cx="200" cy="200" r="160" fill="url(#stadiumGlow)" />

              {/* FIFA World Cup Field (Pitch) */}
              <g transform="translate(130, 150)">
                {/* Outer Pitch Border */}
                <rect
                  width="140"
                  height="100"
                  rx="4"
                  className="fill-[#081321] stroke-[#00F0FF]/30"
                  strokeWidth="2"
                />
                {/* Pitch markings */}
                <rect
                  x="5"
                  y="5"
                  width="130"
                  height="90"
                  className="fill-none stroke-white/10"
                  strokeWidth="1"
                />
                <line x1="70" y1="5" x2="70" y2="95" className="stroke-white/10" strokeWidth="1" />
                <circle cx="70" cy="50" r="20" className="fill-none stroke-white/10" strokeWidth="1" />
                {/* Goals */}
                <rect x="-3" y="35" width="4" height="30" className="fill-none stroke-cyan-400/40" />
                <rect x="139" y="35" width="4" height="30" className="fill-none stroke-cyan-400/40" />
              </g>

              {/* Standard seating blocks or Mode-specific overlays */}
              {zones.map((zone) => {
                let className = "transition-all duration-300 cursor-pointer ";
                if (mode === "heat_map") {
                  className += getHeatmapColor(zone.id);
                } else if (isSelected(zone.id)) {
                  className += "fill-cyan-500/40 stroke-cyan-400 stroke-2 drop-shadow-[0_0_10px_rgba(0,240,255,0.4)]";
                } else if (hoveredZone === zone.id) {
                  className += "fill-white/15 stroke-white/50";
                } else {
                  className += "fill-white/5 stroke-white/20 hover:fill-white/10 hover:stroke-cyan-400/50";
                }

                return (
                  <g
                    key={zone.id}
                    onClick={() => onSectionClick?.(zone.id)}
                    onMouseEnter={() => setHoveredZone(zone.id)}
                    onMouseLeave={() => setHoveredZone(null)}
                  >
                    {/* Visual block */}
                    <rect
                      x={zone.x}
                      y={zone.y}
                      width={zone.w}
                      height={zone.h}
                      rx="8"
                      className={className}
                      strokeWidth="1.5"
                    />
                    {/* Monospace zone tags */}
                    <text
                      x={zone.x + zone.w / 2}
                      y={zone.y + zone.h / 2 + 4}
                      textAnchor="middle"
                      className="font-mono text-[9px] fill-white/60 font-bold pointer-events-none select-none tracking-widest"
                    >
                      {zone.id.replace("Sec_", "")}
                    </text>
                  </g>
                );
              })}

              {/* ACTIVE DISPATCH / ROUTING SYSTEM LAYER */}
              {mode === "navigation" && (
                <g>
                  {/* Pulsing route line from Gate A to Section C4 */}
                  <path
                    d="M 100 120 L 100 250 L 150 250 L 150 310"
                    className="fill-none stroke-cyan-400 stroke-[3] stroke-linecap-round stroke-dasharray-[6,6]"
                    style={{ animation: "dash 2s linear infinite" }}
                  />
                  <circle cx="100" cy="120" r="6" className="fill-blue-500 stroke-white" strokeWidth="1.5" />
                  <circle cx="150" cy="310" r="6" className="fill-cyan-400 stroke-white animate-ping" strokeWidth="1.5" />
                  <text x="112" y="123" className="fill-cyan-300 font-mono text-[9px] font-bold">START (GATE A)</text>
                  <text x="162" y="314" className="fill-cyan-300 font-mono text-[9px] font-bold">YOUR SEAT</text>
                </g>
              )}

              {mode === "medical" && (
                <g>
                  {/* Dispatch pathway for Medical Teams */}
                  <path
                    d="M 310 150 L 250 150 L 250 80"
                    className="fill-none stroke-emerald-400 stroke-2 stroke-linecap-round"
                    strokeDasharray="4,4"
                  />
                  {/* Medical Kiosk Locator */}
                  <circle cx="310" cy="150" r="8" className="fill-emerald-500 stroke-white" strokeWidth="1.5" />
                  <circle cx="250" cy="80" r="8" className="fill-rose-500 stroke-white animate-pulse" strokeWidth="1.5" />
                  {/* Icons overlays on map */}
                  <text x="310" y="153" textAnchor="middle" className="fill-white font-bold text-[7px] font-mono">H</text>
                  <text x="250" y="83" textAnchor="middle" className="fill-white font-bold text-[7px] font-mono">!</text>
                </g>
              )}

              {mode === "security" && (
                <g>
                  {/* CCTV Camera locations and sweeps */}
                  {/* Sweep A */}
                  <path d="M 80 80 L 120 110 L 60 140 Z" className="fill-cyan-500/10 stroke-none" />
                  <circle cx="80" cy="80" r="5" className="fill-cyan-400 stroke-black" strokeWidth="1" />
                  {/* Sweep B */}
                  <path d="M 320 300 L 280 270 L 340 240 Z" className="fill-cyan-500/10 stroke-none" />
                  <circle cx="320" cy="300" r="5" className="fill-cyan-400 stroke-black" strokeWidth="1" />

                  {/* Danger Warning Zone */}
                  <circle cx="150" cy="330" r="15" className="fill-rose-500/20 stroke-rose-500 stroke-1 animate-pulse" />
                  <circle cx="150" cy="330" r="3" className="fill-rose-500" />
                </g>
              )}
            </g>
          </svg>
        </div>
      </div>

      {/* SVG Animation Keyframes style declaration */}
      <style>{`
        @keyframes dash {
          to {
            stroke-dashoffset: -20;
          }
        }
      `}</style>

      {/* Hover/Click Context Telemetry Footer */}
      <div className="mt-3 bg-white/5 border border-white/10 rounded-xl p-3 font-mono text-xs text-white/80">
        {mode === "heat_map" ? (
          <div>
            <div className="flex justify-between items-center text-[10px] text-white/50 mb-1">
              <span>ACTIVE HEAT SENSORS</span>
              <span className="text-emerald-400 font-bold">ONLINE</span>
            </div>
            {hoveredZone ? (
              <div className="flex justify-between">
                <span className="text-cyan-400 font-bold">{zones.find(z => z.id === hoveredZone)?.label}</span>
                <span className="text-white font-bold">{zones.find(z => z.id === hoveredZone)?.heat}</span>
              </div>
            ) : (
              <span className="text-white/40">Hover over any zone to read density telemetry...</span>
            )}
          </div>
        ) : mode === "navigation" ? (
          <div className="flex items-center gap-2">
            <Navigation className="w-4 h-4 text-cyan-400 animate-bounce" />
            <div>
              <div className="font-bold text-cyan-400">OPTIMIZED SPECTATOR ROUTE</div>
              <div className="text-[10px] text-white/50">Gate A → Concourse East → Block C4 (Row 12, Seat 18)</div>
            </div>
          </div>
        ) : mode === "security" ? (
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-rose-400" />
            <div>
              <div className="font-bold text-rose-400">ACTIVE INCIDENT OVERLAY</div>
              <div className="text-[10px] text-white/50">CCTV #12 swept sector showing congestion near South Gate.</div>
            </div>
          </div>
        ) : mode === "medical" ? (
          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4 text-emerald-400" />
            <div>
              <div className="font-bold text-emerald-400">NEAREST DISPATCH UNIT</div>
              <div className="text-[10px] text-white/50">Medic Hub B7 dispatched to spectator near Gate North.</div>
            </div>
          </div>
        ) : (
          <div className="text-center text-white/50 text-[11px]">
            Interactive Map. Click seating zones to view local services & telemetry.
          </div>
        )}
      </div>
    </div>
  );
}
