import React, { useState } from "react";
import { 
  Shield, Radio, Flame, ShieldAlert, Eye, FileText, Send, CheckCircle, ShieldCheck, BookOpen,
  Scan, Camera, Check, X, Lock, Unlock, AlertCircle, User, FileBadge, RefreshCw
} from "lucide-react";
import { motion } from "motion/react";
import DigitalTwin from "./DigitalTwin";

interface Incident {
  id: string;
  title: string;
  location: string;
  severity: "low" | "medium" | "high" | "critical";
  status: "reported" | "investigating" | "resolved";
  reportedTime: string;
  details: string;
}

export default function SecurityDashboard({ activeTab = "dashboard", activeLang = "EN" }: { activeTab?: string; activeLang?: string }) {
  const [incidents, setIncidents] = useState<Incident[]>([
    { id: "INC-991", title: "Gate Ticket Turnstile Jam", location: "Gate A (North)", severity: "medium", status: "investigating", reportedTime: "19:10", details: "Turnstile sensor array not recognizing RFID tokens. Crowds forming." },
    { id: "INC-992", title: "CCTV Unidentified Luggage", location: "Concourse South (Block C3)", severity: "high", status: "reported", reportedTime: "19:15", details: "Unattended black sports pack spotted near merchandise counter 4." },
    { id: "INC-993", title: "Blocked Fire Exit Stairwell", location: "Block D2 Level 2", severity: "low", status: "resolved", reportedTime: "18:45", details: "Marketing rollup stand was blocking the fire exit stairs. Resolved." },
  ]);

  const [cameras, setCameras] = useState([
    { id: "CAM-01", name: "Gate A Entry Concourse", status: "NORMAL", feed: "Stable - 60 FPS", load: "High" },
    { id: "CAM-12", name: "South Stand Block C3 Rows", status: "ANOMALY FLAGGED", feed: "Crowd Swell Alert", load: "Critical" },
    { id: "CAM-24", name: "VIP Lounge East Entrance", status: "NORMAL", feed: "Stable - 60 FPS", load: "Low" },
    { id: "CAM-33", name: "Gate West Exit Route", status: "NORMAL", feed: "Stable - 60 FPS", load: "Medium" },
  ]);

  // QR Accreditation Scanner States
  const [selectedTicketToScan, setSelectedTicketToScan] = useState<string>("TKT-2026-001");
  const [scannedTicket, setScannedTicket] = useState<any | null>(null);
  const [scanStatus, setScanStatus] = useState<"idle" | "scanning" | "success" | "error">("idle");
  const [isTurnstileOpen, setIsTurnstileOpen] = useState(false);

  const getTicketsToScan = () => {
    const saved = localStorage.getItem("ssos_tickets");
    let customList: any[] = [];
    if (saved) {
      try {
        customList = JSON.parse(saved);
      } catch (err) {
        console.error(err);
      }
    }
    // Filter out duplicates based on ID
    const customIds = new Set(customList.map(t => t.ticketId));
    const defaultList = [
      {
        ticketId: "TKT-2026-001",
        name: "Fauzia Shereen",
        match: "Argentina vs France",
        date: "July 12, 2026",
        stadium: "MetLife Stadium",
        gate: "Gate A (North Entrance)",
        section: "Block C4 (South Stand)",
        row: "Row 12",
        seat: "Seat 18",
        paymentStatus: "Paid",
        entryPin: "4829",
        category: "Category 1 Premium"
      },
      {
        ticketId: "TKT-2026-002",
        name: "Offline Holder (Demo Pass)",
        match: "USA vs England",
        date: "July 15, 2026",
        stadium: "BC Place Stadium",
        gate: "Gate B (East Entrance)",
        section: "Block B2",
        row: "Row 6",
        seat: "Seat 24",
        paymentStatus: "Paid",
        entryPin: "5512",
        category: "Category 2 General"
      }
    ];

    const results = [...customList];
    defaultList.forEach(defTkt => {
      if (!customIds.has(defTkt.ticketId)) {
        results.push(defTkt);
      }
    });

    // Add VOID simulation ticket
    results.push({
      ticketId: "TKT-2026-VOID",
      name: "Fraudulent Ticket (Fake Profile)",
      match: "Brazil vs Germany",
      date: "July 18, 2026",
      stadium: "Estadio Azteca",
      gate: "Gate C (South Entrance)",
      section: "Block Z9",
      row: "Row 99",
      seat: "Seat 999",
      paymentStatus: "Unpaid",
      entryPin: "0000",
      category: "Category 3 Economy"
    });

    return results;
  };

  const handleSimulateScan = (tktId: string) => {
    setScanStatus("scanning");
    setIsTurnstileOpen(false);
    setTimeout(() => {
      const ticketsList = getTicketsToScan();
      const found = ticketsList.find((t: any) => t.ticketId === tktId);
      if (found) {
        setScannedTicket(found);
        if (found.paymentStatus === "Paid" && found.ticketId !== "TKT-2026-VOID") {
          setScanStatus("success");
        } else {
          setScanStatus("error");
        }
      } else {
        setScanStatus("error");
        setScannedTicket({
          ticketId: tktId,
          name: "Unknown / Unregistered",
          match: "Unknown Match",
          stadium: "Unknown Venue",
          gate: "Unknown Gate",
          section: "N/A",
          row: "N/A",
          seat: "N/A",
          paymentStatus: "Unpaid",
          entryPin: "0000",
          category: "Unknown"
        });
      }
    }, 1200);
  };

  // Form states for new incident
  const [newTitle, setNewTitle] = useState("");
  const [newLoc, setNewLoc] = useState("Sec_A");
  const [newSeverity, setNewSeverity] = useState<"low" | "medium" | "high" | "critical">("low");
  const [newDetails, setNewDetails] = useState("");

  const handleCreateIncident = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newInc: Incident = {
      id: `INC-${Math.floor(100 + Math.random() * 900)}`,
      title: newTitle,
      location: newLoc === "Sec_A" ? "Gate A (North)" : newLoc === "Sec_C" ? "Gate C (South)" : newLoc === "Sec_B" ? "Gate B (East)" : "Gate D (West)",
      severity: newSeverity,
      status: "reported",
      reportedTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      details: newDetails,
    };

    setIncidents([newInc, ...incidents]);
    setNewTitle("");
    setNewDetails("");
    alert(`Security Alert Transmitted: Incident ${newInc.id} registered into central SSOS ledger.`);
  };

  const handleUpdateStatus = (id: string, nextStatus: "investigating" | "resolved") => {
    setIncidents(incidents.map(inc => inc.id === id ? { ...inc, status: nextStatus } : inc));
  };

  const handleGenerateReport = (inc: Incident) => {
    const textReport = `STADIUM SSOS SECURITY LOG\n-------------------------\nINCIDENT ID: ${inc.id}\nTITLE: ${inc.title}\nLOCATION: ${inc.location}\nSEVERITY: ${inc.severity.toUpperCase()}\nSTATUS: ${inc.status.toUpperCase()}\nREPORTED: ${inc.reportedTime}\nDETAILS: ${inc.details}\n-------------------------\nGENERATE TIME: ${new Date().toISOString()}\nAUTHORIZED: Lead Officer Miller`;
    alert(textReport);
  };

  return (
    <div className="p-4 md:p-6 text-white space-y-6 max-w-7xl mx-auto">
      {/* Security Command Header */}
      <div className="glass-panel rounded-2xl p-5 flex items-center justify-between relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="space-y-1">
          <span className="text-rose-400 font-mono text-[9px] font-bold uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
            SSOS SECURITY COMMAND • NODE 04
          </span>
          <h2 className="text-lg md:text-xl font-sans font-black tracking-tight mt-1.5 uppercase">
            Incident Control Center
          </h2>
          <p className="text-xs text-white/50">
            Coordinating stadium-wide patrols, emergency exits, and CCTV camera anomalies.
          </p>
        </div>
        <div className="bg-rose-500/10 border border-rose-500/20 px-3 py-1.5 rounded-xl text-center">
          <div className="text-[9px] font-mono text-rose-400">THREAT LEVEL</div>
          <div className="text-sm font-sans font-black text-rose-500">ELEVATED B1</div>
        </div>
      </div>

      {/* Conditionally render based on activeTab */}
      {activeTab === "dashboard" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Incidents Table / Control */}
          <div className="glass-panel rounded-2xl p-5 space-y-4 shadow-xl">
            <h3 className="text-sm font-mono uppercase tracking-wider text-white/40 flex items-center gap-1.5">
              <Radio className="w-4 h-4 text-rose-400" />
              <span>Active Operational Incidents</span>
            </h3>

            <div className="space-y-3.5">
              {incidents.map((inc) => (
                <div key={inc.id} className="bg-black/30 border border-white/5 rounded-xl p-4 space-y-3 relative overflow-hidden">
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-[#00F0FF] font-bold">{inc.id}</span>
                        <h4 className="font-sans font-bold text-sm text-white">{inc.title}</h4>
                        <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded uppercase ${
                          inc.severity === "critical" ? "bg-red-600/20 border border-red-500/40 text-red-400" :
                          inc.severity === "high" ? "bg-rose-500/20 border border-rose-500/30 text-rose-400" :
                          inc.severity === "medium" ? "bg-amber-500/20 border border-amber-500/30 text-amber-400" :
                          "bg-blue-500/20 border border-blue-500/30 text-blue-400"
                        }`}>
                          {inc.severity}
                        </span>
                      </div>
                      <div className="flex gap-3 text-[10px] font-mono text-white/40 mt-1">
                        <span>{inc.location}</span>
                        <span>•</span>
                        <span>Reported: {inc.reportedTime}</span>
                      </div>
                    </div>

                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                      inc.status === "resolved" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" :
                      inc.status === "investigating" ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" :
                      "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                    }`}>
                      {inc.status.toUpperCase()}
                    </span>
                  </div>

                  <p className="text-xs text-white/70 font-sans leading-relaxed">{inc.details}</p>

                  <div className="flex gap-2 border-t border-white/5 pt-3 text-[10px] font-mono">
                    {inc.status === "reported" && (
                      <button
                        onClick={() => handleUpdateStatus(inc.id, "investigating")}
                        className="text-[#00F0FF] hover:text-[#00F0FF]/80 font-bold uppercase transition cursor-pointer min-h-[32px] flex items-center"
                      >
                        Investigate Incident
                      </button>
                    )}
                    {inc.status === "investigating" && (
                      <button
                        onClick={() => handleUpdateStatus(inc.id, "resolved")}
                        className="text-emerald-400 hover:text-emerald-300 font-bold uppercase transition cursor-pointer min-h-[32px] flex items-center"
                      >
                        Resolve & Close Log ✓
                      </button>
                    )}
                    <span className="text-white/20">|</span>
                    <button
                      onClick={() => handleGenerateReport(inc)}
                      className="text-white/40 hover:text-white uppercase transition cursor-pointer min-h-[32px] flex items-center"
                    >
                      Export Case Ledger
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Transmit Incident Report */}
          <div className="glass-panel rounded-2xl p-5 shadow-xl space-y-4">
            <h3 className="text-sm font-mono uppercase tracking-wider text-white/40 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-rose-500" />
              <span>Register Operational Incident</span>
            </h3>
            <form onSubmit={handleCreateIncident} className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <div className="md:col-span-12 space-y-1">
                <label className="block text-[10px] font-mono uppercase text-white/50">Incident Title / Brief</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  required
                  placeholder="e.g., Block A3 Seat Row Skirmish"
                  className="w-full bg-black/30 border border-white/10 focus:border-cyan-400/50 rounded-xl px-4 py-3 text-sm md:text-xs text-white outline-none h-[48px] md:h-10"
                />
              </div>
              <div className="md:col-span-6 space-y-1">
                <label className="block text-[10px] font-mono uppercase text-white/50">Target Area Zone</label>
                <select
                  value={newLoc}
                  onChange={(e) => setNewLoc(e.target.value)}
                  className="w-full bg-black/30 border border-white/10 rounded-xl px-3 py-3 text-sm md:text-xs text-white outline-none h-[48px] md:h-10"
                >
                  <option value="Sec_A">Gate A (North Stand)</option>
                  <option value="Sec_C">Gate C (South Stand)</option>
                  <option value="Sec_B">Gate B (East Stand)</option>
                  <option value="Sec_D">Gate D (West Stand)</option>
                </select>
              </div>
              <div className="md:col-span-6 space-y-1">
                <label className="block text-[10px] font-mono uppercase text-white/50">Security Urgency Level</label>
                <select
                  value={newSeverity}
                  onChange={(e) => setNewSeverity(e.target.value as any)}
                  className="w-full bg-black/30 border border-white/10 rounded-xl px-3 py-3 text-sm md:text-xs text-white outline-none h-[48px] md:h-10"
                >
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority</option>
                  <option value="critical">Critical Alarm</option>
                </select>
              </div>
              <div className="md:col-span-12 space-y-1">
                <label className="block text-[10px] font-mono uppercase text-white/50">Detailed Incident Parameters</label>
                <textarea
                  rows={2}
                  value={newDetails}
                  onChange={(e) => setNewDetails(e.target.value)}
                  required
                  placeholder="Provide physical identifiers, threat status, and immediate actions taken."
                  className="w-full bg-black/30 border border-white/10 focus:border-cyan-400/50 rounded-xl px-4 py-3 text-sm md:text-xs text-white outline-none resize-none"
                />
              </div>
              <div className="md:col-span-12 text-right">
                <button
                  type="submit"
                  className="w-full md:w-auto px-6 py-3 bg-rose-600 hover:bg-rose-500 border border-rose-400/20 text-white text-xs font-mono uppercase font-bold rounded-xl transition cursor-pointer min-h-[44px]"
                >
                  Broadcast Security Alert
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {activeTab === "scanner" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT COLUMN: SCANNER SIMULATOR VIEW (5 cols) */}
          <div className="lg:col-span-5 glass-panel rounded-2xl p-5 space-y-4 shadow-xl">
            <h3 className="text-sm font-mono uppercase tracking-wider text-[#00F5FF] flex items-center gap-1.5 border-b border-white/5 pb-2">
              <Camera className="w-4 h-4" />
              <span>Gate Entry Scanner Simulator</span>
            </h3>

            <p className="text-xs text-white/50 leading-relaxed font-sans">
              Simulate scanning a spectator's digital ticket QR code. Select any active ticket or simulated forged credential to test.
            </p>

            <div className="space-y-4">
              <div className="space-y-1">
                <label className="block text-[9px] font-mono uppercase text-white/40 font-bold">Select Active Ticket to Scan</label>
                <select
                  value={selectedTicketToScan}
                  onChange={(e) => setSelectedTicketToScan(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 focus:border-[#00F5FF]/50 rounded-lg p-2.5 text-xs text-white outline-none"
                >
                  {getTicketsToScan().map((t: any) => (
                    <option key={t.ticketId} value={t.ticketId} className="bg-[#0b1322]">
                      {t.name} ({t.ticketId}) - {t.paymentStatus === "Paid" ? "PAID" : "UNPAID"}
                    </option>
                  ))}
                </select>
              </div>

              {/* VIEW FINDER GRAPHIC */}
              <div className="relative w-full aspect-video bg-black rounded-2xl overflow-hidden border border-white/10 flex items-center justify-center group">
                {/* Laser animation */}
                {scanStatus === "scanning" && (
                  <motion.div 
                    initial={{ top: "0%" }}
                    animate={{ top: "100%" }}
                    transition={{ repeat: Infinity, duration: 1, ease: "easeInOut" }}
                    className="absolute left-0 right-0 h-0.5 bg-cyan-400 shadow-[0_0_12px_#00F5FF] z-10"
                  />
                )}

                {/* Grid Overlay */}
                <div className="absolute inset-4 border border-white/5 rounded-xl pointer-events-none flex items-center justify-center">
                  <div className="w-32 h-32 border-2 border-dashed border-[#00F5FF]/20 rounded-lg flex items-center justify-center">
                    <Scan className={`w-12 h-12 ${scanStatus === "scanning" ? "text-cyan-400 animate-pulse" : "text-white/20"}`} />
                  </div>
                </div>

                {/* Scanner feedback message */}
                {scanStatus === "idle" && (
                  <span className="text-[10px] font-mono text-white/40 tracking-wider">CAMERA FEED INACTIVE</span>
                )}
                {scanStatus === "scanning" && (
                  <span className="text-[10px] font-mono text-cyan-400 animate-pulse font-bold tracking-widest">SCANNING QR TOKEN...</span>
                )}
                {scanStatus === "success" && (
                  <span className="text-[10px] font-mono text-emerald-400 font-bold tracking-wider">SCAN SUCCESSFUL</span>
                )}
                {scanStatus === "error" && (
                  <span className="text-[10px] font-mono text-rose-500 font-bold tracking-wider">SIGNATURE FAULT DETECTED</span>
                )}
              </div>

              <button
                type="button"
                disabled={scanStatus === "scanning"}
                onClick={() => handleSimulateScan(selectedTicketToScan)}
                className="w-full py-2.5 bg-[#0066FF] hover:bg-blue-600 disabled:bg-blue-800 disabled:opacity-40 text-white font-black text-xs font-mono uppercase rounded-xl transition cursor-pointer flex items-center justify-center gap-2 h-10"
              >
                {scanStatus === "scanning" ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Processing Secure Ingress...</span>
                  </>
                ) : (
                  <>
                    <Scan className="w-4 h-4" />
                    <span>Simulate Scanner Scan</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* RIGHT COLUMN: FIFA ACCREDITATION VERIFICATION DISPLAY (7 cols) */}
          <div className="lg:col-span-7">
            {!scannedTicket ? (
              <div className="glass-panel rounded-2xl p-8 shadow-xl text-center flex flex-col items-center justify-center gap-3 border border-white/5 min-h-[400px]">
                <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/40 text-xl">
                  🎟️
                </div>
                <h4 className="font-sans font-bold text-sm text-white/80">Pending Gate Ingress Scan</h4>
                <p className="text-xs text-white/40 max-w-sm leading-relaxed">
                  Use the entry simulator on the left to trigger the live RFID/QR decryption sequence and render the FIFA Accreditation Dossier.
                </p>
              </div>
            ) : (
              <motion.div 
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`glass-panel rounded-2xl p-6 shadow-2xl relative overflow-hidden space-y-6 border-2 transition-colors duration-500 ${
                  scanStatus === "success" ? "border-emerald-500/40 bg-emerald-950/5" : "border-rose-500/40 bg-rose-950/5"
                }`}
              >
                {/* Visual Glow behind card */}
                <div className={`absolute top-0 right-0 w-48 h-48 rounded-full blur-[80px] pointer-events-none -mr-12 -mt-12 transition-colors ${
                  scanStatus === "success" ? "bg-emerald-500/10" : "bg-rose-500/10"
                }`} />

                {/* Header Accreditation Verification Banner */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <div className="space-y-1">
                    <span className="text-[9px] font-mono uppercase text-white/40 tracking-wider">FIFA SECURE PORTAL</span>
                    <h3 className="font-sans font-black text-base uppercase tracking-tight flex items-center gap-1.5">
                      <FileBadge className={`w-5 h-5 ${scanStatus === "success" ? "text-emerald-400" : "text-rose-400"}`} />
                      <span>Accreditation Verification</span>
                    </h3>
                  </div>

                  {/* LARGE HIGH-CONTRAST ACCREDITATION STATUS BADGE */}
                  <div className={`px-4 py-1.5 rounded-xl border font-sans font-black text-center text-xs tracking-wider flex items-center gap-1.5 shadow-md ${
                    scanStatus === "success" 
                      ? "bg-emerald-500/20 border-emerald-500 text-emerald-400 shadow-emerald-500/10" 
                      : "bg-rose-500/20 border-rose-500 text-rose-400 shadow-rose-500/10"
                  }`}>
                    {scanStatus === "success" ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>VALID ENTRY</span>
                      </>
                    ) : (
                      <>
                        <X className="w-4 h-4" />
                        <span>VOID / REJECTED</span>
                      </>
                    )}
                  </div>
                </div>

                {/* FIFA ACCREDITATION CARD DESIGN (REAL WORLD CARD) */}
                <div className="relative bg-gradient-to-b from-[#0b1222] to-[#040810] border border-white/15 rounded-2xl p-5 overflow-hidden shadow-2xl flex flex-col md:flex-row gap-5">
                  {/* VOID WATERMARK FOR FAILURE */}
                  {scanStatus === "error" && (
                    <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
                      <div className="border-4 border-rose-600 text-rose-500 font-sans font-black text-5xl tracking-widest px-8 py-4 rounded-2xl uppercase transform -rotate-12 opacity-35 bg-black/60 shadow-[0_0_30px_rgba(220,38,38,0.5)]">
                        VOID ACCESS
                      </div>
                    </div>
                  )}

                  {/* Left Side: Photo & Barcode */}
                  <div className="flex flex-col items-center gap-3.5 shrink-0">
                    <div className={`w-28 h-28 rounded-xl border flex items-center justify-center relative overflow-hidden bg-[#111928] ${
                      scanStatus === "success" ? "border-emerald-500/30" : "border-rose-500/30"
                    }`}>
                      {/* Avatar silhouette or picture */}
                      <User className="w-14 h-14 text-white/20" />
                      {/* Badge class color strips */}
                      <div className={`absolute bottom-0 left-0 right-0 h-2.5 ${
                        scanStatus === "success" ? "bg-emerald-500" : "bg-rose-500"
                      }`} />
                    </div>

                    {/* Barcode representation */}
                    <div className="bg-white/95 rounded p-1.5 text-center flex flex-col items-center">
                      {/* Simulated barcode */}
                      <div className="flex items-end gap-0.5 h-6 w-24">
                        {[1,3,2,1,4,2,1,3,1,2,1,4,1,2,3,1,1].map((w, idx) => (
                          <div 
                            key={idx} 
                            style={{ width: `${w * 1.5}px` }} 
                            className={`h-full ${idx % 3 === 0 ? 'bg-black/35' : 'bg-black'}`} 
                          />
                        ))}
                      </div>
                      <span className="font-mono text-[7px] text-black font-black tracking-widest uppercase mt-1">{scannedTicket.ticketId}</span>
                    </div>
                  </div>

                  {/* Right Side: Primary Info Fields */}
                  <div className="flex-1 space-y-4 text-left">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-0.5">
                        <span className="text-[7.5px] font-mono uppercase text-white/40 font-bold block">Accreditation Holder</span>
                        <span className="font-sans font-black text-sm text-white uppercase tracking-tight block">{scannedTicket.name}</span>
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-[7.5px] font-mono uppercase text-white/40 font-bold block">Clearance Level</span>
                        <span className={`font-mono font-black text-[10px] uppercase tracking-wider block ${
                          scanStatus === "success" ? "text-emerald-400" : "text-rose-400"
                        }`}>
                          {scannedTicket.category ? scannedTicket.category.replace("Category ", "CAT-") : "SPECTATOR"}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[7.5px] font-mono uppercase text-white/40 font-bold block">Accredited Fixture / Match</span>
                      <span className="font-sans font-black text-xs text-white uppercase tracking-tight block">{scannedTicket.match}</span>
                      <span className="font-sans text-[10px] text-white/60 block">{scannedTicket.date} • {scannedTicket.stadium || "MetLife Stadium"}</span>
                    </div>

                    {/* Highly structured Seat Grid */}
                    <div className="grid grid-cols-3 gap-2 bg-black/40 border border-white/5 rounded-xl p-2.5 text-center">
                      <div className="border-r border-white/5 space-y-0.5">
                        <span className="text-[7px] font-mono uppercase text-white/40 font-bold block">Section</span>
                        <span className="font-mono font-bold text-xs text-white">{scannedTicket.section?.split(" ")[0] || scannedTicket.seat?.split(",")[0] || "C4"}</span>
                      </div>
                      <div className="border-r border-white/5 space-y-0.5">
                        <span className="text-[7px] font-mono uppercase text-white/40 font-bold block">Row</span>
                        <span className="font-mono font-bold text-xs text-white">{scannedTicket.row || scannedTicket.seat?.split(",")[1]?.trim() || "Row 12"}</span>
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-[7px] font-mono uppercase text-white/40 font-bold block">Seat</span>
                        <span className="font-mono font-bold text-xs text-white">{scannedTicket.seat?.split(",")[2]?.trim() || scannedTicket.seat || "Seat 18"}</span>
                      </div>
                    </div>

                    {/* Gate clearance details */}
                    <div className="grid grid-cols-2 gap-3 text-[10px] font-mono">
                      <div className="space-y-0.5">
                        <span className="text-white/40 text-[7px] font-bold block uppercase">Assigned Ingress Gate</span>
                        <span className="text-white font-bold">{scannedTicket.gate || "Gate A"}</span>
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-white/40 text-[7px] font-bold block uppercase">Security Status</span>
                        <span className={`font-bold flex items-center gap-1 ${
                          scanStatus === "success" ? "text-emerald-400" : "text-rose-400"
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${scanStatus === "success" ? "bg-emerald-400" : "bg-rose-500 animate-ping"}`} />
                          {scanStatus === "success" ? "CLEARED" : "RESTRICTED / UNPAID"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* CONTROL SYSTEM ACTIONS PANEL */}
                <div className="flex flex-col sm:flex-row gap-2 border-t border-white/5 pt-4">
                  {scanStatus === "success" ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setIsTurnstileOpen(true);
                          alert(`SSOS Signal Dispatched: Turnstile Gate ${scannedTicket.gate || "A"} UNLOCKED. Entry permitted.`);
                        }}
                        className={`flex-1 py-2 px-4 rounded-xl font-mono text-xs font-black uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-1.5 h-10 ${
                          isTurnstileOpen 
                            ? "bg-emerald-500/10 border border-emerald-500 text-emerald-400" 
                            : "bg-emerald-600 hover:bg-emerald-500 border border-emerald-400/20 text-white"
                        }`}
                      >
                        {isTurnstileOpen ? (
                          <>
                            <Unlock className="w-4 h-4" />
                            <span>GATE UNLOCKED — PASS INGRESS</span>
                          </>
                        ) : (
                          <>
                            <Lock className="w-4 h-4" />
                            <span>APPROVE ENTRY / OPEN GATE</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setScannedTicket(null)}
                        className="py-2 px-4 bg-white/5 hover:bg-white/10 text-white/70 hover:text-white font-mono text-xs font-bold uppercase rounded-xl border border-white/10 transition cursor-pointer h-10"
                      >
                        Scan Next
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          alert(`Security Alarm Broadcasted: Incident registered for ${scannedTicket.name} at gate ${scannedTicket.gate || "C"}. Responder units dispatched.`);
                        }}
                        className="flex-1 py-2 px-4 bg-rose-600 hover:bg-rose-500 border border-rose-400/20 text-white font-mono text-xs font-black uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-1.5 h-10"
                      >
                        <ShieldAlert className="w-4 h-4" />
                        <span>DISPATCH SECURITY PATROL</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setScannedTicket(null)}
                        className="py-2 px-4 bg-white/5 hover:bg-white/10 text-white/70 hover:text-white font-mono text-xs font-bold uppercase rounded-xl border border-white/10 transition cursor-pointer h-10"
                      >
                        Clear Screen
                      </button>
                    </>
                  )}
                </div>

              </motion.div>
            )}
          </div>

        </div>
      )}

      {activeTab === "cctv" && (
        <div className="glass-panel rounded-2xl p-5 shadow-xl space-y-4">
          <h3 className="text-sm font-mono uppercase tracking-wider text-white/40 flex items-center gap-1.5">
            <Eye className="w-4 h-4 text-[#00F0FF]" />
            <span>Digital CCTV Camera Matrices</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {cameras.map((cam) => (
              <div key={cam.id} className="bg-black/30 border border-white/5 hover:border-[#00F0FF]/20 rounded-xl p-4 flex justify-between items-center transition">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-mono text-[#00F0FF]">{cam.id}</span>
                    <h4 className="font-sans font-bold text-sm text-white">{cam.name}</h4>
                  </div>
                  <div className="flex gap-3 text-xs font-mono text-white/40 mt-1">
                    <span>{cam.feed}</span>
                    <span>•</span>
                    <span>Load: {cam.load}</span>
                  </div>
                </div>
                <span className={`text-[10px] font-mono font-bold px-2 py-1 rounded uppercase ${
                  cam.status === "NORMAL" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" :
                  "bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse"
                }`}>
                  {cam.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "twin" && (
        <div className="h-[450px] md:h-[600px] rounded-2xl overflow-hidden border border-white/10 relative">
          <DigitalTwin mode="security" selectedSection="Sec_C" />
        </div>
      )}

      {activeTab === "sop" && (
        <div className="glass-panel rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center gap-2 border-b border-white/5 pb-2.5">
            <ShieldCheck className="w-4 h-4 text-rose-500" />
            <h3 className="text-sm font-mono uppercase tracking-wider text-white/40">
              Tactical Response SOPs
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { id: "CODE-RED-01", name: "Suspicious Package Containment", step: "Establish 100m standoff cordon. De-energize nearby RFID gates to prevent radio trigger. Notify bomb disposal team." },
              { id: "CODE-AMBER-02", name: "Turnstile Crowd Surge Control", step: "Deploy volunteer containment wall. Divert spectator backlog to secondary gates B & D. Activate overflow announcements." },
              { id: "CODE-BLUE-03", name: "Pitch Incursion SOP", step: "Deploy dynamic stewarding ring. Cover player transit tunnel immediately. Coordinate with local police precinct node." }
            ].map((sop, i) => (
              <div key={i} className="bg-black/30 border border-white/5 rounded-xl p-4 space-y-1.5 hover:border-white/10 transition">
                <div className="flex justify-between items-center text-[10px]">
                  <span className="text-rose-400 font-bold">{sop.id}</span>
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
