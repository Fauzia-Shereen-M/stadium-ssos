import React, { useState } from "react";
import { Heart, Activity, Ambulance, PlusSquare, ShoppingCart, RefreshCw, Send, CheckCircle, ShieldCheck, BookOpen } from "lucide-react";
import DigitalTwin from "./DigitalTwin";

interface PatientCase {
  id: string;
  patientName: string;
  age: number;
  location: string;
  condition: string;
  severity: "moderate" | "severe" | "critical";
  status: "queued" | "dispatching" | "treating" | "resolved";
  assignedTeam?: string;
  timestamp: string;
}

export default function MedicalDashboard({ activeTab = "dashboard", activeLang = "EN" }: { activeTab?: string; activeLang?: string }) {
  const [cases, setCases] = useState<PatientCase[]>([
    { id: "MED-012", patientName: "Akiro Tanaka", age: 54, location: "Block A3 (Row 14)", condition: "Cardiac Discomfort & Angina", severity: "critical", status: "dispatching", assignedTeam: "Medic Unit 3", timestamp: "19:12" },
    { id: "MED-013", patientName: "Samantha Smith", age: 29, location: "Gate C Concourse", condition: "Heat Exhaustion & Dehydration", severity: "moderate", status: "queued", timestamp: "19:20" },
    { id: "MED-014", patientName: "Jean Dupont", age: 41, location: "Block C1 Level 2", condition: "Compound Fracture (Fall)", severity: "severe", status: "treating", assignedTeam: "Medic Unit 1", timestamp: "18:55" },
  ]);

  const [medTeams, setMedTeams] = useState([
    { id: "Unit 1", location: "South Hub B1", status: "ENGAGED", responderCount: 3, type: "Advanced Life Support" },
    { id: "Unit 2", location: "North Hub A1", status: "AVAILABLE", responderCount: 2, type: "Basic First Aid" },
    { id: "Unit 3", location: "East Hub C2", status: "DISPATCHED", responderCount: 3, type: "Advanced Life Support" },
  ]);

  const [medicalSupplies, setMedicalSupplies] = useState([
    { name: "Cardiac Trauma Kits", count: 18, rating: "Stable", ref: "SOP-CARD" },
    { name: "Oxygen cylinders (5L)", count: 14, rating: "Normal", ref: "SOP-OXY" },
    { name: "Tactical Cooling Packs", count: 42, rating: "Depleting (Heatwave)", ref: "SOP-COOL" },
  ]);

  // Case form state
  const [patName, setPatName] = useState("");
  const [patAge, setPatAge] = useState("");
  const [patLoc, setPatLoc] = useState("Sec_A");
  const [patCond, setPatCond] = useState("");
  const [patSev, setPatSev] = useState<"moderate" | "severe" | "critical">("moderate");

  const handleCreateCase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patName.trim()) return;

    const newCase: PatientCase = {
      id: `MED-0${Math.floor(15 + Math.random() * 80)}`,
      patientName: patName,
      age: Number(patAge) || 30,
      location: patLoc === "Sec_A" ? "Block A3" : patLoc === "Sec_C" ? "Block C4" : patLoc === "Sec_B" ? "Block B1" : "Block D2",
      condition: patCond,
      severity: patSev,
      status: "queued",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setCases([newCase, ...cases]);
    setPatName("");
    setPatAge("");
    setPatCond("");
    alert(`Medical Dispatch Registered: Case ${newCase.id} initialized. Dispatchers are choosing nearest available unit.`);
  };

  const handleDispatchTeam = (id: string, team: string) => {
    setCases(cases.map(c => c.id === id ? { ...c, status: "dispatching", assignedTeam: team } : c));
  };

  const handleResolveCase = (id: string) => {
    setCases(cases.map(c => c.id === id ? { ...c, status: "resolved" } : c));
  };

  return (
    <div className="p-4 md:p-6 text-white space-y-6 max-w-7xl mx-auto">
      {/* Medical Dispatch center header */}
      <div className="glass-panel rounded-2xl p-5 flex items-center justify-between relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="space-y-1">
          <span className="text-emerald-400 font-mono text-[9px] font-bold uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            SSOS MEDICAL DISPATCH COMMAND
          </span>
          <h2 className="text-lg md:text-xl font-sans font-black tracking-tight mt-1.5 uppercase">
            Emergency Case Triage
          </h2>
          <p className="text-xs text-white/50">
            Monitoring spectator physical health alerts, heart rate anomalies, and heat stroke triage lines.
          </p>
        </div>
        <div className="bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-xl text-center">
          <div className="text-[9px] font-mono text-emerald-400 font-bold">DISPATCHED UNITS</div>
          <div className="text-sm font-mono font-black text-emerald-400">02 / 03 ACTIVE</div>
        </div>
      </div>

      {/* Conditionally render views based on activeTab */}
      {activeTab === "dashboard" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Patients Queue Grid */}
          <div className="glass-panel rounded-2xl p-5 space-y-4 shadow-xl">
            <h3 className="text-sm font-mono uppercase tracking-wider text-white/40 flex items-center gap-1.5">
              <PlusSquare className="w-4 h-4 text-emerald-400" />
              <span>Emergency Patient Dispatch Queue</span>
            </h3>

            <div className="space-y-3">
              {cases.map((c) => (
                <div key={c.id} className="bg-black/30 border border-white/5 rounded-xl p-4 space-y-3 relative overflow-hidden">
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-emerald-400 font-bold">{c.id}</span>
                        <h4 className="font-sans font-bold text-sm text-white">{c.patientName} ({c.age}y)</h4>
                        <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded uppercase ${
                          c.severity === "critical" ? "bg-red-600/20 border border-red-500/40 text-red-400 animate-pulse" :
                          c.severity === "severe" ? "bg-rose-500/20 border border-rose-500/30 text-rose-400" :
                          "bg-amber-500/20 border border-amber-500/30 text-amber-400"
                        }`}>
                          {c.severity}
                        </span>
                      </div>
                      <div className="flex gap-3 text-[10px] font-mono text-white/40 mt-1">
                        <span>{c.location}</span>
                        <span>•</span>
                        <span>Reported: {c.timestamp}</span>
                      </div>
                    </div>

                    <span className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full ${
                      c.status === "resolved" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" :
                      c.status === "treating" ? "bg-blue-500/10 text-blue-400 border border-blue-500/20" :
                      c.status === "dispatching" ? "bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse" :
                      "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                    }`}>
                      {c.status.toUpperCase()}
                    </span>
                  </div>

                  <p className="text-xs text-white/70 font-sans leading-normal">
                    <span className="text-white font-semibold uppercase font-mono text-[10px]">DIAGNOSIS:</span> {c.condition}
                  </p>

                  {c.status === "queued" && (
                    <div className="border-t border-white/5 pt-3.5 space-y-2">
                      <span className="text-[9px] font-mono text-white/30 uppercase block">RECOMMENDED MEDICAL TEAM DISPATCH:</span>
                      <div className="flex flex-wrap gap-2">
                        {medTeams.filter(t => t.status === "AVAILABLE").map((t) => (
                          <button
                            key={t.id}
                            onClick={() => handleDispatchTeam(c.id, `Medic ${t.id}`)}
                            className="px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-400 text-[10px] font-mono uppercase font-bold rounded-lg transition cursor-pointer min-h-[32px]"
                          >
                            Assign Unit {t.id}
                          </button>
                        ))}
                        <button
                          onClick={() => handleDispatchTeam(c.id, "Emergency Hospital Ambulance")}
                          className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 text-[10px] font-mono uppercase font-bold rounded-lg transition cursor-pointer min-h-[32px]"
                        >
                          Request Trauma Escort
                        </button>
                      </div>
                    </div>
                  )}

                  {c.status === "dispatching" && (
                    <div className="border-t border-white/5 pt-3 flex justify-between items-center text-xs font-mono">
                      <span className="text-amber-400">🚨 En route: {c.assignedTeam}</span>
                      <button
                        onClick={() => handleResolveCase(c.id)}
                        className="text-emerald-400 hover:text-emerald-300 font-bold uppercase transition min-h-[32px] flex items-center"
                      >
                        Arrived & Resolved ✓
                      </button>
                    </div>
                  )}

                  {c.status === "treating" && (
                    <div className="border-t border-white/5 pt-3 flex justify-between items-center text-xs font-mono">
                      <span className="text-blue-400">🏥 Case actively handled by {c.assignedTeam || "On-site Nurse"}</span>
                      <button
                        onClick={() => handleResolveCase(c.id)}
                        className="text-emerald-400 hover:text-emerald-300 font-bold uppercase transition min-h-[32px] flex items-center"
                      >
                        Arrived & Resolved ✓
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* New Incident Report Form */}
          <div className="glass-panel rounded-2xl p-5 shadow-xl space-y-4">
            <h3 className="text-sm font-mono uppercase tracking-wider text-white/40 flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-emerald-400" />
              <span>Log Triage Incident</span>
            </h3>
            <form onSubmit={handleCreateCase} className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <div className="md:col-span-8 space-y-1">
                <label className="block text-[10px] font-mono uppercase text-white/50">Patient Name / Description</label>
                <input
                  type="text"
                  value={patName}
                  onChange={(e) => setPatName(e.target.value)}
                  required
                  placeholder="e.g., Akiro Tanaka"
                  className="w-full bg-black/30 border border-white/10 focus:border-cyan-400/50 rounded-xl px-4 py-3 text-sm md:text-xs text-white outline-none h-[48px] md:h-10"
                />
              </div>
              <div className="md:col-span-4 space-y-1">
                <label className="block text-[10px] font-mono uppercase text-white/50">Age</label>
                <input
                  type="number"
                  value={patAge}
                  onChange={(e) => setPatAge(e.target.value)}
                  required
                  placeholder="e.g., 54"
                  className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-sm md:text-xs text-white outline-none h-[48px] md:h-10"
                />
              </div>
              <div className="md:col-span-6 space-y-1">
                <label className="block text-[10px] font-mono uppercase text-white/50">Stadium Block Sector</label>
                <select
                  value={patLoc}
                  onChange={(e) => setPatLoc(e.target.value)}
                  className="w-full bg-black/30 border border-white/10 rounded-xl px-3 py-3 text-sm md:text-xs text-white outline-none h-[48px] md:h-10"
                >
                  <option value="Sec_A">Block A3 (North Stand)</option>
                  <option value="Sec_C">Block C4 (South Stand)</option>
                  <option value="Sec_B">Block B1 (East Stand)</option>
                  <option value="Sec_D">Block D2 (West Stand)</option>
                </select>
              </div>
              <div className="md:col-span-6 space-y-1">
                <label className="block text-[10px] font-mono uppercase text-white/50">Triage Urgency</label>
                <select
                  value={patSev}
                  onChange={(e) => setPatSev(e.target.value as any)}
                  className="w-full bg-black/30 border border-white/10 rounded-xl px-3 py-3 text-sm md:text-xs text-white outline-none h-[48px] md:h-10"
                >
                  <option value="moderate">Moderate Case</option>
                  <option value="severe">Severe Critical</option>
                  <option value="critical">Critical Alarm</option>
                </select>
              </div>
              <div className="md:col-span-12 space-y-1">
                <label className="block text-[10px] font-mono uppercase text-white/50">Observed Medical Conditions</label>
                <textarea
                  rows={2}
                  value={patCond}
                  onChange={(e) => setPatCond(e.target.value)}
                  required
                  placeholder="Describe patient condition, heart palpitations, fractures or fainting..."
                  className="w-full bg-black/30 border border-white/10 focus:border-cyan-400/50 rounded-xl px-4 py-3 text-sm md:text-xs text-white outline-none resize-none"
                />
              </div>
              <div className="md:col-span-12 text-right">
                <button
                  type="submit"
                  className="w-full md:w-auto px-6 py-3 bg-[#0066FF] hover:bg-blue-600 border border-white/10 text-white text-xs font-mono uppercase font-bold rounded-xl transition cursor-pointer min-h-[44px]"
                >
                  Dispatch Responder Unit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {activeTab === "units" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Active Medical Responders */}
          <div className="glass-panel rounded-2xl p-5 shadow-xl space-y-4">
            <h3 className="text-sm font-mono uppercase tracking-wider text-white/40 flex items-center gap-1.5">
              <Ambulance className="w-4 h-4 text-emerald-400" />
              <span>Active Field Medical Units</span>
            </h3>
            <div className="grid grid-cols-1 gap-3">
              {medTeams.map((team) => (
                <div key={team.id} className="bg-black/30 border border-white/5 hover:border-emerald-500/20 rounded-xl p-4 flex justify-between items-center transition">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-mono text-emerald-400">Unit {team.id}</span>
                      <h4 className="font-sans font-bold text-sm text-white">{team.type}</h4>
                    </div>
                    <div className="flex gap-3 text-xs font-mono text-white/40 mt-1">
                      <span>{team.location}</span>
                      <span>•</span>
                      <span>Responders: {team.responderCount}</span>
                    </div>
                  </div>
                  <span className={`text-[10px] font-mono font-bold px-2 py-1 rounded uppercase ${
                    team.status === "AVAILABLE" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" :
                    team.status === "ENGAGED" ? "bg-blue-500/10 text-blue-400 border border-blue-500/20" :
                    "bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse"
                  }`}>
                    {team.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Medical Supply Inventory */}
          <div className="glass-panel rounded-2xl p-5 shadow-xl space-y-4">
            <h3 className="text-sm font-mono uppercase tracking-wider text-white/40 flex items-center gap-1.5">
              <ShoppingCart className="w-4 h-4 text-emerald-400" />
              <span>Medical Supplies Inventory</span>
            </h3>
            <div className="grid grid-cols-1 gap-3">
              {medicalSupplies.map((supply, i) => (
                <div key={i} className="bg-black/30 border border-white/5 rounded-xl p-4 flex justify-between items-center transition">
                  <div>
                    <h4 className="font-sans font-bold text-sm text-white">{supply.name}</h4>
                    <span className="text-[10px] font-mono text-white/40 uppercase block mt-1">SOP Protocol: {supply.ref}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-mono font-black text-[#00F0FF]">{supply.count}</div>
                    <span className={`text-[9px] font-mono font-bold uppercase ${
                      supply.rating === "Stable" ? "text-emerald-400" :
                      supply.rating === "Normal" ? "text-blue-400" :
                      "text-amber-400 animate-pulse"
                    }`}>{supply.rating}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === "twin" && (
        <div className="h-[450px] md:h-[600px] rounded-2xl overflow-hidden border border-white/10 relative">
          <DigitalTwin mode="medical" selectedSection="Sec_A" />
        </div>
      )}

      {activeTab === "sop" && (
        <div className="glass-panel rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center gap-2 border-b border-white/5 pb-2.5">
            <BookOpen className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-mono uppercase tracking-wider text-white/40">
              Emergency Trauma SOPs
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { id: "SOP-CARD-12", name: "Cardiac Arrest & Angina Triage", step: "Secure airway immediately. Administer 300mg aspirin. Deploy AED telemetry shock if indicated by diagnostic chest band." },
              { id: "SOP-HEAT-04", name: "Heat Exhaustion Response", step: "Transport patient to shaded cooling hub Gate C. Administer electrolyte mist. Wrap with thermodynamic cooling gel blankets." },
              { id: "SOP-TRMA-11", name: "Compound Fracture Immobilization", step: "Apply pneumatic splint immediately. Control major arterial bleed. Initiate priority stretcher transport corridor Node 3." }
            ].map((sop, i) => (
              <div key={i} className="bg-black/30 border border-white/5 rounded-xl p-4 space-y-1.5 hover:border-white/10 transition">
                <div className="flex justify-between items-center text-[10px]">
                  <span className="text-emerald-400 font-bold">{sop.id}</span>
                  <span className="text-white/30 font-bold uppercase">Locked / Active</span>
                </div>
                <h4 className="font-sans font-bold text-sm text-white">{sop.name}</h4>
                <p className="text-[10px] text-white/50 leading-relaxed font-sans">{sop.step}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
