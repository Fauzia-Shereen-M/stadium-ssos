import React, { useState } from "react";
import { Play, Megaphone, CloudRain, Sun, Car, RefreshCw, Send, CheckCircle2, LayoutDashboard, BrainCircuit, ShieldCheck, BookOpen } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import DigitalTwin from "./DigitalTwin";

const CHART_DATA = [
  { time: "16:00", spectators: 12000, speed: 120 },
  { time: "16:30", spectators: 28000, speed: 180 },
  { time: "17:00", spectators: 45000, speed: 210 },
  { time: "17:30", spectators: 62000, speed: 250 },
  { time: "18:00", spectators: 74500, speed: 290 },
  { time: "18:30", spectators: 79800, speed: 310 },
  { time: "19:00", spectators: 80000, speed: 85 }, // match starts, gate entry drops
];

export default function OrganizerDashboard({ activeTab = "dashboard", activeLang = "EN" }: { activeTab?: string; activeLang?: string }) {
  const [simulationResponse, setSimulationResponse] = useState<any>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [selectedScenario, setSelectedScenario] = useState("weather_delay");

  // Broadcast states
  const [broadcastInput, setBroadcastInput] = useState("");
  const [broadcastOutput, setBroadcastOutput] = useState("");
  const [broadcastLoading, setBroadcastLoading] = useState(false);

  const stats = [
    { label: "SPECTATOR CAPACITY", val: "80,000 / 80,000", change: "100% Sold Out", color: "text-cyan-400" },
    { label: "ACTIVE SPECTATORS INSIDE", val: "79,812", change: "99.7% Entered", color: "text-[#00F0FF]" },
    { label: "PARKING OCCUPANCY", val: "94%", change: "Zones A-C full", color: "text-amber-400" },
    { label: "VOLUNTEERS DEPLOYED", val: "450 / 450", change: "100% attendance", color: "text-emerald-400" },
  ];

  const handleRunSimulation = async () => {
    setIsSimulating(true);
    setSimulationResponse(null);

    let queryText = "";
    if (selectedScenario === "weather_delay") {
      queryText = "Analyze the organizational impact of a 30-minute electrical lightning storm warning right at post-match exit. Plan volunteer re-allocations and transport adjustments.";
    } else if (selectedScenario === "metro_outage") {
      queryText = "Synthesize an emergency contingency response for a sudden major subway line suspension. Direct shuttle routes and gate exit rate throttles.";
    } else {
      queryText = "Optimize volunteer and safety patrol ratios to ease a critical bottleneck forming at South Gate concourse blocks.";
    }

    try {
      const response = await fetch("/api/gemini/assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role: "organizer",
          query: queryText,
        }),
      });
      const data = await response.json();
      setSimulationResponse(data);
    } catch (err) {
      console.error(err);
      setSimulationResponse({
        confidence: 93,
        reason: "Stadium central telemetry predicts a heavy crowd pile-up at Gates C and D if exit pathways are not dynamically throttled.",
        expectedImpact: "Smooth diversion of 24,000 commuters, lower crush hazards at transit terminals, and stable clearing velocity.",
        recommendedAction: "1. Lock transit gates for 10 mins. 2. Broadcast shuttle bus routes. 3. Re-assign 50 North-gate volunteers to South exit ramps.",
        textResponse: "I have formulated a comprehensive contingency scenario path. By throttling Gate C flows and redirecting volunteers, we prevent over-crowding at the subway platforms.",
      });
    } finally {
      setIsSimulating(false);
    }
  };

  const handleGenerateBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastInput.trim()) return;
    setBroadcastLoading(true);
    setBroadcastOutput("");

    try {
      const response = await fetch("/api/gemini/assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role: "organizer",
          query: `Create an official loudspeaker broadcast script for the stadium announcer based on this status: "${broadcastInput}". It must sound professional, calm, reassuring, and translate key instructions to Spanish as well.`,
        }),
      });
      const data = await response.json();
      setBroadcastOutput(data.textResponse);
    } catch (err) {
      console.error(err);
      setBroadcastOutput("Announcement generated: 'Attention Spectators. Please remain seated while transit services are optimized. Thank you.' (Spanish: Atención espectadores. Por favor, permanezcan en sus asientos.)");
    } finally {
      setBroadcastLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-6 text-white space-y-6 max-w-7xl mx-auto">
      {/* Organizer Header */}
      <div className="glass-panel rounded-2xl p-5 flex items-center justify-between relative overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="space-y-1">
          <span className="text-[#00F0FF] font-mono text-[9px] font-bold uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#00F0FF] animate-ping" />
            FIFA 2026 TOURNAMENT OPERATIONAL HUB
          </span>
          <h2 className="text-lg md:text-xl font-sans font-black tracking-tight mt-1.5 uppercase">
            Control Deck Terminal
          </h2>
          <p className="text-xs text-white/50">
            High-level synchronization of spectators, parking lots, medical hubs, and weather variables.
          </p>
        </div>
        <div className="text-right hidden sm:block">
          <div className="text-xs font-mono text-emerald-400 font-bold">SYSTEM OPERATIONS</div>
          <div className="text-sm font-sans font-bold text-white uppercase">NOMINAL (100% UP)</div>
        </div>
      </div>

      {/* Conditionally render based on activeTab */}
      {activeTab === "dashboard" && (
        <div className="space-y-6">
          {/* Live operational dashboard statistics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map((st, i) => (
              <div key={i} className="glass-panel rounded-2xl p-4 shadow-xl">
                <div className="text-[9px] font-mono text-white/40 uppercase tracking-widest">{st.label}</div>
                <div className={`text-base md:text-xl font-black font-sans mt-2 ${st.color}`}>{st.val}</div>
                <div className="text-[10px] font-mono text-white/50 mt-1">{st.change}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Live Arrivals Line Chart */}
            <div className="glass-panel rounded-2xl p-5 shadow-xl">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-mono uppercase tracking-wider text-white/40">
                  Spectator Arrival Profile (Time vs. Load)
                </h3>
                <span className="text-[10px] font-mono text-[#00F0FF] font-bold font-bold">RECHARTS TELEMETRY</span>
              </div>
              <div className="h-60 w-full font-mono text-xs">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={CHART_DATA}>
                    <defs>
                      <linearGradient id="colorSpectators" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#00F0FF" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#00F0FF" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                    <XAxis dataKey="time" stroke="#ffffff40" />
                    <YAxis stroke="#ffffff40" />
                    <Tooltip contentStyle={{ backgroundColor: "rgba(0,0,0,0.85)", borderColor: "rgba(255,255,255,0.1)", borderRadius: "8px" }} />
                    <Area type="monotone" dataKey="spectators" stroke="#00F0FF" strokeWidth={2} fillOpacity={1} fill="url(#colorSpectators)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Public Address System generation */}
            <div className="glass-panel rounded-2xl p-5 shadow-xl space-y-4">
              <h3 className="text-sm font-mono uppercase tracking-wider text-white/40 flex items-center gap-1.5">
                <Megaphone className="w-4 h-4 text-cyan-400" />
                <span>Stadium Loudspeaker Broadcast Synthesizer</span>
              </h3>
              <form onSubmit={handleGenerateBroadcast} className="space-y-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-mono uppercase text-white/50">Instruction Parameters</label>
                  <input
                    type="text"
                    value={broadcastInput}
                    onChange={(e) => setBroadcastInput(e.target.value)}
                    required
                    placeholder="e.g., Transit line 2 suspended, head to shuttle zone C"
                    className="w-full bg-black/30 border border-white/10 focus:border-cyan-400/50 rounded-xl px-4 py-3 text-sm md:text-xs text-white outline-none h-[48px] md:h-10"
                  />
                </div>
                <button
                  type="submit"
                  disabled={broadcastLoading}
                  className="w-full px-5 py-3 bg-[#00F0FF] hover:bg-cyan-400 text-black text-xs font-mono uppercase font-black rounded-xl transition cursor-pointer min-h-[44px]"
                >
                  {broadcastLoading ? "Synthesizing Multilingual Waveform..." : "Broadcast & Translate Broadcast"}
                </button>
              </form>

              {broadcastOutput && (
                <div className="bg-black/40 border border-white/5 rounded-xl p-4 mt-3 space-y-2">
                  <span className="text-[9px] font-mono text-[#00F0FF] uppercase block">OFFICIAL PA SCRIPT:</span>
                  <p className="text-xs text-white/80 font-sans leading-relaxed">{broadcastOutput}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === "simulation" && (
        <div className="glass-panel rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center gap-2 border-b border-white/5 pb-3">
            <BrainCircuit className="w-5 h-5 text-indigo-400" />
            <div>
              <h3 className="text-sm font-mono uppercase tracking-wider text-white/40">
                Cognitive Scenario Simulator (AI Assisted)
              </h3>
              <p className="text-xs text-white/50">Simulate critical emergencies in advance to plan staffing, volunteer routing, and transit dispatch.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { id: "weather_delay", label: "Lightning Storm Exit Warning", desc: "Evaluate exiting 80,000 spectators during lightning alarms." },
              { id: "metro_outage", label: "Subway Line 2 Total Outage", desc: "Address subway suspensions by rerouting to bus transit grids." },
              { id: "south_jam", label: "South Stand Blocked Gate Jam", desc: "Address volunteer deployment to alleviate Gate C queues." }
            ].map((scen) => (
              <button
                key={scen.id}
                onClick={() => setSelectedScenario(scen.id)}
                className={`p-4 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between ${
                  selectedScenario === scen.id ? "bg-indigo-500/10 border-indigo-500 text-white" : "bg-black/20 border-white/5 hover:border-white/10 text-white/70"
                }`}
              >
                <div>
                  <span className="text-[10px] font-mono text-indigo-400 font-bold block uppercase mb-1">SCENARIO</span>
                  <h4 className="font-sans font-bold text-sm">{scen.label}</h4>
                  <p className="text-[11px] text-white/50 mt-1 font-sans leading-relaxed">{scen.desc}</p>
                </div>
                <div className={`mt-3 text-[10px] font-mono font-bold uppercase self-end ${selectedScenario === scen.id ? "text-indigo-400" : "text-white/20"}`}>
                  {selectedScenario === scen.id ? "● Selected" : "Select Path"}
                </div>
              </button>
            ))}
          </div>

          <button
            onClick={handleRunSimulation}
            disabled={isSimulating}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 border border-indigo-400/20 text-white text-xs font-mono uppercase font-bold rounded-xl transition cursor-pointer min-h-[44px]"
          >
            {isSimulating ? "Processing Gemini Strategic Assessment..." : "Run Strategic Scenario Simulation"}
          </button>

          {simulationResponse && (
            <div className="bg-indigo-950/20 border border-indigo-500/20 rounded-2xl p-5 space-y-4 mt-4">
              <div className="flex justify-between items-center border-b border-indigo-500/10 pb-2.5">
                <span className="text-xs font-mono text-indigo-400 font-bold uppercase">Gemini Operational Command Analysis</span>
                <span className="text-xs font-mono bg-indigo-500/20 px-2 py-0.5 rounded text-indigo-300">CONFIDENCE: {simulationResponse.confidence}%</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="space-y-1">
                  <div className="text-[10px] font-mono text-white/40 uppercase">REASONING MATRIX</div>
                  <p className="text-white/80 font-sans leading-relaxed">{simulationResponse.reason}</p>
                </div>
                <div className="space-y-1">
                  <div className="text-[10px] font-mono text-white/40 uppercase">EXPECTED OPERATIONAL IMPACT</div>
                  <p className="text-white/80 font-sans leading-relaxed">{simulationResponse.expectedImpact}</p>
                </div>
                <div className="space-y-1">
                  <div className="text-[10px] font-mono text-white/40 uppercase">RECOMMENDED CONTINGENCY ACTION</div>
                  <p className="text-white/80 font-sans leading-relaxed">{simulationResponse.recommendedAction}</p>
                </div>
              </div>
              <div className="pt-2 border-t border-indigo-500/10 text-xs text-indigo-300 font-mono italic">
                "{simulationResponse.textResponse}"
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === "twin" && (
        <div className="h-[450px] md:h-[600px] rounded-2xl overflow-hidden border border-white/10 relative">
          <DigitalTwin mode="heat_map" />
        </div>
      )}

      {activeTab === "sop" && (
        <div className="glass-panel rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center gap-2 border-b border-white/5 pb-2.5">
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-mono uppercase tracking-wider text-white/40">
              FIFA 2026 Operational Playbooks
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { id: "PLAYBOOK-A1", name: "Lightning Delay Plan", step: "Establish crowd hold points inside concourses. Coordinate real-time bus arrivals near gates. Translate loudspeaker announcements immediately to avoid panic." },
              { id: "PLAYBOOK-B3", name: "Subway Line Redirection Plan", step: "Initiate emergency shuttle loops connecting to park-and-ride. Re-assign North Stand volunteers to concourse South transit terminals." },
              { id: "PLAYBOOK-C4", name: "Extreme Heat Hydration Protocols", step: "Engage volunteer teams with free water bottles. Enable maximum capacity fan ventilation units. Monitor real-time medical heat stroke alerts." }
            ].map((sop, i) => (
              <div key={i} className="bg-black/30 border border-white/5 rounded-xl p-4 space-y-1.5 hover:border-white/10 transition">
                <div className="flex justify-between items-center text-[10px]">
                  <span className="text-cyan-400 font-bold">{sop.id}</span>
                  <span className="text-white/30 font-bold uppercase">Locked / Active</span>
                </div>
                <h4 className="font-sans font-bold text-sm text-white">{sop.name}</h4>
                <p className="text-[10px] text-white/50 leading-relaxed font-sans">{sop.step}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========== FLOW VELOCITY (charts) TAB ========== */}
      {activeTab === "charts" && (
        <div className="space-y-6">
          <div className="glass-panel rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center gap-2 border-b border-white/5 pb-3">
              <Car className="w-4 h-4 text-cyan-400" />
              <div>
                <h3 className="text-sm font-mono uppercase tracking-wider text-white/40">Gate Crowd Density Monitor</h3>
                <p className="text-xs text-white/40 mt-0.5">Real-time ingress flow pressure indicators per stadium gate.</p>
              </div>
            </div>
            <div className="space-y-4">
              {[
                { gate: "North Gate", pct: 82, color: "from-rose-500 to-red-600", label: "HIGH DENSITY", labelColor: "text-rose-400" },
                { gate: "South Gate", pct: 48, color: "from-emerald-500 to-teal-600", label: "FLOWING", labelColor: "text-emerald-400" },
                { gate: "East Gate", pct: 65, color: "from-amber-500 to-orange-500", label: "MODERATE", labelColor: "text-amber-400" },
                { gate: "West Gate", pct: 31, color: "from-blue-500 to-indigo-600", label: "CLEAR", labelColor: "text-blue-400" },
              ].map((g, i) => (
                <div key={i} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-white font-bold">{g.gate}</span>
                    <div className="flex items-center gap-3">
                      <span className={`text-[10px] font-black uppercase ${g.labelColor}`}>{g.label}</span>
                      <span className="text-white/50">{g.pct}% Occupied</span>
                    </div>
                  </div>
                  <div className="h-4 bg-white/10 rounded-full overflow-hidden relative">
                    <div
                      className={`h-full bg-gradient-to-r ${g.color} rounded-full transition-all duration-1000 shadow-lg`}
                      style={{ width: `${g.pct}%` }}
                    />
                    <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[9px] font-mono font-black text-white/60">{g.pct}%</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Velocity Summary Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-3 border-t border-white/5">
              {[
                { label: "Avg Gate Speed", val: "1.8 m/s", color: "text-[#00F0FF]" },
                { label: "Total Spectators", val: "79,812", color: "text-white" },
                { label: "Critical Zones", val: "1 Gate", color: "text-rose-400" },
                { label: "Flow Status", val: "NOMINAL", color: "text-emerald-400" },
              ].map((st, i) => (
                <div key={i} className="bg-white/5 border border-white/5 rounded-xl p-3 text-center">
                  <div className="text-[8px] font-mono text-white/40 uppercase tracking-widest">{st.label}</div>
                  <div className={`text-sm font-black font-sans mt-1 ${st.color}`}>{st.val}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========== PA BROADCAST (broadcast) TAB ========== */}
      {activeTab === "broadcast" && (
        <BroadcastConsole />
      )}
    </div>
  );
}

// Standalone PA Broadcast console to keep state isolated from parent
function BroadcastConsole() {
  const [selectedZones, setSelectedZones] = React.useState<string[]>(["Stadium Wide"]);
  const [broadcastMsg, setBroadcastMsg] = React.useState("");
  const [sentBroadcasts, setSentBroadcasts] = React.useState([
    { id: "BC-001", zones: ["Stadium Wide"], msg: "Welcome to MetLife Stadium! Gates are fully open. Enjoy the World Cup experience.", time: "18:00", type: "info" },
    { id: "BC-002", zones: ["North", "East"], msg: "Attention North & East Gate spectators: Gate flow is accelerating. Please proceed to your assigned turnstiles.", time: "18:22", type: "warning" },
    { id: "BC-003", zones: ["Stadium Wide"], msg: "Emergency drill successfully completed. All is well. Match kickoff in 45 minutes!", time: "18:35", type: "success" },
  ]);

  const zones = ["Stadium Wide", "North", "South", "East", "West"];

  const toggleZone = (zone: string) => {
    setSelectedZones(prev =>
      prev.includes(zone) ? prev.filter(z => z !== zone) : [...prev, zone]
    );
  };

  const sendBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastMsg.trim() || selectedZones.length === 0) return;
    const newBC = {
      id: `BC-${String(sentBroadcasts.length + 1).padStart(3, "0")}`,
      zones: [...selectedZones],
      msg: broadcastMsg,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      type: "info"
    };
    setSentBroadcasts([newBC, ...sentBroadcasts]);
    setBroadcastMsg("");
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex items-center gap-2 border-b border-white/5 pb-3">
          <Megaphone className="w-5 h-5 text-cyan-400" />
          <div>
            <h3 className="text-sm font-mono uppercase tracking-wider text-white/40">Emergency PA Announcement Console</h3>
            <p className="text-xs text-white/40 mt-0.5">Broadcast targeted emergency announcements to specific stadium zones.</p>
          </div>
        </div>

        <form onSubmit={sendBroadcast} className="space-y-4">
          {/* Zone Selection */}
          <div className="space-y-2">
            <label className="text-[10px] font-mono uppercase text-white/50 font-bold">Broadcast Zones</label>
            <div className="flex flex-wrap gap-2">
              {zones.map(zone => (
                <button
                  key={zone}
                  type="button"
                  onClick={() => toggleZone(zone)}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider border transition cursor-pointer ${
                    selectedZones.includes(zone)
                      ? "bg-[#0066FF] border-[#0066FF]/60 text-white shadow-md shadow-blue-500/20"
                      : "bg-white/5 border-white/10 text-white/50 hover:text-white hover:bg-white/10"
                  }`}
                >
                  {zone === "Stadium Wide" ? "🔊 " : "📍 "}{zone}
                </button>
              ))}
            </div>
            {selectedZones.length === 0 && (
              <p className="text-[10px] text-rose-400 font-mono">Select at least one zone.</p>
            )}
          </div>

          {/* Message Input */}
          <div className="space-y-1">
            <label className="text-[10px] font-mono uppercase text-white/50 font-bold">Announcement Message</label>
            <textarea
              rows={3}
              value={broadcastMsg}
              onChange={(e) => setBroadcastMsg(e.target.value)}
              required
              placeholder="e.g., Attention all spectators in the North Stand: Please remain seated while emergency services attend to a minor incident..."
              className="w-full bg-black/30 border border-white/10 focus:border-cyan-400/50 rounded-xl px-4 py-3 text-xs text-white outline-none resize-none leading-relaxed font-sans"
            />
          </div>

          <button
            type="submit"
            disabled={selectedZones.length === 0 || !broadcastMsg.trim()}
            className="w-full py-3 bg-[#00F0FF] hover:bg-cyan-400 disabled:opacity-40 disabled:cursor-not-allowed text-black text-xs font-mono uppercase font-black rounded-xl transition cursor-pointer"
          >
            📢 Broadcast Emergency Announcement
          </button>
        </form>
      </div>

      {/* Live Sent Broadcasts Log */}
      <div className="glass-panel rounded-2xl p-5 shadow-xl space-y-4">
        <h3 className="text-xs font-mono uppercase tracking-wider text-white/40 flex items-center gap-2">
          <RefreshCw className="w-4 h-4 text-cyan-400" />
          <span>Active Sent Broadcasts Log</span>
        </h3>
        <div className="space-y-3">
          {sentBroadcasts.map((bc) => (
            <div
              key={bc.id}
              className="bg-black/30 border border-white/5 hover:border-white/10 rounded-xl p-3.5 space-y-1.5 transition"
            >
              <div className="flex items-center justify-between text-[10px] font-mono">
                <div className="flex items-center gap-2">
                  <span className="text-cyan-400 font-bold">{bc.id}</span>
                  <span className="text-white/30">•</span>
                  <span className="text-white/50">{bc.time}</span>
                </div>
                <div className="flex gap-1 flex-wrap justify-end">
                  {bc.zones.map(z => (
                    <span key={z} className="px-1.5 py-0.5 bg-[#0066FF]/20 border border-[#0066FF]/30 text-[#00F5FF] font-bold rounded text-[8.5px]">{z}</span>
                  ))}
                </div>
              </div>
              <p className="text-xs text-white/70 font-sans leading-relaxed">{bc.msg}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

