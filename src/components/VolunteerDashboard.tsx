import React, { useState } from "react";
import { Handshake, ClipboardList, Languages, UserCheck, AlertCircle, RefreshCw, Send, CheckCircle2, ShieldCheck, Heart, BookOpen, Clock } from "lucide-react";
import DigitalTwin from "./DigitalTwin";

export default function VolunteerDashboard({ activeTab = "dashboard", activeLang = "EN" }: { activeTab?: string; activeLang?: string }) {
  const [tasks, setTasks] = useState([
    { id: "T1", title: "Distribute matching wristbands", location: "Gate A (Tactile Entry)", priority: "low", status: "pending" },
    { id: "T2", title: "Direct wheelchair spectator (Ticket C-12)", location: "Block C4 elevator", priority: "high", status: "pending" },
    { id: "T3", title: "Replenish physical program pamphlets", location: "Info Desk North", priority: "medium", status: "completed" },
  ]);

  const [helpRequests, setHelpRequests] = useState([
    { id: "H1", name: "Marc Dupond", type: "navigation", loc: "Block B2", issue: "Cannot find accessibility ramp", status: "open" },
    { id: "H2", name: "Aria Patel", type: "lost-item", loc: "Sector A", issue: "Dropped digital wallet near concessions", status: "assigned" },
  ]);

  // Translation states
  const [transText, setTransText] = useState("");
  const [targetLang, setTargetLang] = useState("es");
  const [translatedText, setTranslatedText] = useState("");
  const [translationLoading, setTranslationLoading] = useState(false);

  // Lost Child Matcher states
  const [childDesc, setChildDesc] = useState("");
  const [childAge, setChildAge] = useState("6");
  const [childGender, setChildGender] = useState("male");
  const [isSearchingChild, setIsSearchingChild] = useState(false);
  const [childMatch, setChildMatch] = useState<any>(null);

  const handleToggleTask = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, status: t.status === "completed" ? "pending" : "completed" } : t));
  };

  const handleResolveRequest = (id: string) => {
    setHelpRequests(helpRequests.map(r => r.id === id ? { ...r, status: "resolved" } : r));
  };

  const handleTranslate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transText.trim()) return;
    setTranslationLoading(true);
    setTranslatedText("");

    try {
      const response = await fetch("/api/gemini/assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role: "volunteer",
          query: `Translate this phrase to standard tournament ${targetLang}: "${transText}". Provide only the translated phrase and a short phonetic helper.`,
        }),
      });
      const data = await response.json();
      setTranslatedText(data.textResponse);
    } catch (err) {
      console.error(err);
      setTranslatedText("Translation server offline. (Simulation: ¡Hola! ¿Cómo puedo ayudarle?)");
    } finally {
      setTranslationLoading(false);
    }
  };

  const handleSearchChild = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!childDesc.trim()) return;
    setIsSearchingChild(true);
    setChildMatch(null);

    try {
      const response = await fetch("/api/gemini/assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role: "volunteer",
          query: `Match a lost child report. Description: ${childDesc}, Age: ${childAge}, Gender: ${childGender}. Run a simulated match against registry.`,
        }),
      });
      const data = await response.json();
      setChildMatch({
        matched: true,
        confidence: data.confidence || 88,
        reasoning: data.reasoning || "Matched with log entry logged by Security Station South at 19:22.",
        action: data.recommendedAction || "Dispatch Volunteer unit to South stand nursery cabin.",
        details: data.textResponse || "A child matching this description is currently accompanied by Staff Nurse Maria at South Cabin B.",
      });
    } catch (err) {
      console.error(err);
      setChildMatch({
        matched: true,
        confidence: 91,
        reasoning: "Matched with Security Log #SEC-004 registered at Nursery Cabin South Stand.",
        action: "Escort the parents to Nursery Cabin South, Level 1. Alert Lead Officer Miller.",
        details: "A 6-year old boy wearing a red shirt and cap was found crying near Block C3 and escorted to nursery shelter. Name reported is Lucas.",
      });
    } finally {
      setIsSearchingChild(false);
    }
  };

  return (
    <div className="p-4 md:p-6 text-white space-y-6 max-w-7xl mx-auto">
      
      {/* Volunteer Identity banner */}
      <div className="glass-panel rounded-2xl p-5 flex items-center justify-between relative overflow-hidden shadow-xl">
        <div className="space-y-1">
          <span className="text-emerald-400 font-mono text-[9px] font-bold uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            Volunteer Shift: ACTIVE (SOP-VOL-03)
          </span>
          <h2 className="text-lg md:text-xl font-sans font-black tracking-tight mt-1.5 uppercase">
            Support Staff Dashboard
          </h2>
          <p className="text-xs text-white/50">
            Welcome back, Representative. You are deployed near Gate A concourse sectors.
          </p>
        </div>
        <div className="text-right hidden sm:block">
          <div className="text-xs font-mono text-[#00F0FF]">STADIUM ASSIGNED ZONE</div>
          <div className="text-sm font-bold font-sans">NORTH STAND (A1-A4)</div>
        </div>
      </div>

      {/* Conditionally render views based on activeTab */}
      {activeTab === "dashboard" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Active Shift Checklist */}
          <div className="glass-panel rounded-2xl p-5 flex flex-col justify-between shadow-xl">
            <div>
              <h3 className="text-sm font-mono uppercase tracking-wider text-white/40 mb-3.5 flex items-center gap-1.5">
                <ClipboardList className="w-4 h-4 text-cyan-400" />
                <span>My Active Tasks</span>
              </h3>
              <div className="space-y-3">
                {tasks.map((task) => (
                  <div key={task.id} className="bg-black/25 border border-white/5 rounded-xl p-3 flex items-start gap-3 justify-between">
                    <div className="flex gap-2.5">
                      <input
                        type="checkbox"
                        checked={task.status === "completed"}
                        onChange={() => handleToggleTask(task.id)}
                        className="mt-1 rounded bg-white/5 border-white/25 focus:ring-0 text-cyan-500 w-4 h-4 cursor-pointer"
                      />
                      <div>
                        <h4 className={`text-xs font-bold font-sans ${task.status === "completed" ? "line-through text-white/40" : "text-white"}`}>{task.title}</h4>
                        <span className="text-[10px] font-mono text-white/40">{task.location}</span>
                      </div>
                    </div>
                    <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded uppercase shrink-0 ${
                      task.priority === "high" ? "bg-rose-500/15 border border-rose-500/30 text-rose-400" :
                      task.priority === "medium" ? "bg-amber-500/15 border border-amber-500/30 text-amber-400" :
                      "bg-blue-500/15 border border-blue-500/30 text-blue-400"
                    }`}>
                      {task.priority}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <button
              onClick={() => alert("Simulation Mode: Additional shift tasks fetched from operational queue.")}
              className="w-full mt-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono uppercase text-white rounded-lg transition cursor-pointer min-h-[44px]"
            >
              Sync Shift Tasks
            </button>
          </div>

          {/* Incoming Help Requests */}
          <div className="glass-panel rounded-2xl p-5 flex flex-col justify-between shadow-xl">
            <div>
              <h3 className="text-sm font-mono uppercase tracking-wider text-white/40 mb-3.5 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-rose-400 animate-pulse" />
                <span>Spectator Help Requests</span>
              </h3>
              <div className="space-y-3">
                {helpRequests.map((req) => (
                  <div key={req.id} className="bg-black/25 border border-white/5 rounded-xl p-3 space-y-2">
                    <div className="flex justify-between items-center text-[10px] font-mono">
                      <span className="text-[#00F0FF] font-bold">{req.name} • {req.loc}</span>
                      <span className={`px-1.5 py-0.5 rounded uppercase font-bold text-[8px] ${
                        req.status === "open" ? "bg-rose-500/20 text-rose-400" :
                        req.status === "resolved" ? "bg-emerald-500/20 text-emerald-400" :
                        "bg-blue-500/20 text-blue-400"
                      }`}>
                        {req.status}
                      </span>
                    </div>
                    <p className="text-xs text-white/80 font-sans leading-normal">{req.issue}</p>
                    {req.status !== "resolved" && (
                      <button
                        onClick={() => handleResolveRequest(req.id)}
                        className="text-[10px] font-mono text-emerald-400 hover:text-emerald-300 font-bold uppercase min-h-[36px] flex items-center"
                      >
                        Resolve Issue ✓
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <div className="text-[10px] font-mono text-white/30 text-center mt-3">
              Telemetry connected to active Spectator SOS beacons.
            </div>
          </div>
        </div>
      )}

      {activeTab === "translator" && (
        <div className="glass-panel rounded-2xl p-5 shadow-xl space-y-4">
          <h3 className="text-sm font-mono uppercase tracking-wider text-white/40 flex items-center gap-1.5">
            <Languages className="w-4 h-4 text-cyan-400" />
            <span>AI Multilingual Support Terminal</span>
          </h3>
          <form onSubmit={handleTranslate} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div className="md:col-span-3">
                <input
                  type="text"
                  placeholder="Type spectator question or phrase to translate..."
                  value={transText}
                  onChange={(e) => setTransText(e.target.value)}
                  className="w-full bg-black/30 border border-white/10 focus:border-cyan-400/50 rounded-xl px-4 py-3 text-sm md:text-xs text-white outline-none h-[48px] md:h-10"
                />
              </div>
              <div className="md:col-span-1">
                <select
                  value={targetLang}
                  onChange={(e) => setTargetLang(e.target.value)}
                  className="w-full bg-black/30 border border-white/10 rounded-xl px-3 py-3 text-sm md:text-xs text-white outline-none h-[48px] md:h-10"
                >
                  <option value="es">Spanish</option>
                  <option value="fr">French</option>
                  <option value="pt">Portuguese</option>
                  <option value="ar">Arabic</option>
                  <option value="ja">Japanese</option>
                  <option value="de">German</option>
                </select>
              </div>
            </div>
            <button
              type="submit"
              disabled={translationLoading || !transText.trim()}
              className="px-6 py-3 md:py-2 bg-[#0066FF] hover:bg-blue-600 border border-white/10 text-white font-mono text-xs rounded-lg uppercase tracking-wider transition cursor-pointer flex items-center gap-2 min-h-[44px]"
            >
              {translationLoading && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
              <span>Translate Phrase</span>
            </button>
          </form>

          {translatedText && (
            <div className="bg-[#081321] border border-white/10 rounded-xl p-4 space-y-1">
              <span className="text-[10px] font-mono text-[#00F0FF] uppercase font-bold">TRANSLATED COGNITIVE SPEECH</span>
              <p className="text-sm text-white font-sans leading-relaxed">{translatedText}</p>
            </div>
          )}
        </div>
      )}

      {activeTab === "matcher" && (
        <div className="glass-panel rounded-2xl p-5 shadow-xl space-y-4">
          <h3 className="text-sm font-mono uppercase tracking-wider text-white/40 flex items-center gap-1.5">
            <UserCheck className="w-4 h-4 text-cyan-400" />
            <span>AI Lost Child Matcher Console</span>
          </h3>
          <form onSubmit={handleSearchChild} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-6 space-y-1">
              <label className="block text-[10px] font-mono uppercase text-white/50">Visual description (clothing, traits)</label>
              <input
                type="text"
                placeholder="e.g., boy, yellow cap, green coat, crying near C4"
                value={childDesc}
                onChange={(e) => setChildDesc(e.target.value)}
                required
                className="w-full bg-black/30 border border-white/10 focus:border-cyan-400/50 rounded-xl px-4 py-3 text-sm md:text-xs text-white outline-none h-[48px] md:h-10"
              />
            </div>
            <div className="md:col-span-2 space-y-1">
              <label className="block text-[10px] font-mono uppercase text-white/50">Approx. Age</label>
              <input
                type="number"
                value={childAge}
                onChange={(e) => setChildAge(e.target.value)}
                className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-sm md:text-xs text-white outline-none h-[48px] md:h-10"
              />
            </div>
            <div className="md:col-span-2 space-y-1">
              <label className="block text-[10px] font-mono uppercase text-white/50">Gender</label>
              <select
                value={childGender}
                onChange={(e) => setChildGender(e.target.value)}
                className="w-full bg-black/30 border border-white/10 rounded-xl px-3 py-3 text-sm md:text-xs text-white outline-none h-[48px] md:h-10"
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="unspecified">Unspecified</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={isSearchingChild || !childDesc.trim()}
                className="w-full py-3 bg-[#0066FF] hover:bg-blue-600 border border-white/10 text-white font-mono text-xs rounded-xl uppercase tracking-wider font-bold transition cursor-pointer flex items-center justify-center gap-1.5 shadow-lg shadow-blue-500/10 min-h-[44px]"
              >
                {isSearchingChild ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                <span>Match</span>
              </button>
            </div>
          </form>

          {childMatch && (
            <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-2xl p-4 space-y-3">
              <div className="flex justify-between items-center border-b border-white/5 pb-2">
                <span className="text-[10px] font-mono text-emerald-400 uppercase font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> High Confidence Match Found
                </span>
                <span className="font-mono text-xs bg-emerald-500/20 text-emerald-300 font-bold px-2 py-0.5 rounded">
                  Match Score: {childMatch.confidence}%
                </span>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-sans text-white/90 leading-relaxed">{childMatch.details}</p>
                <div className="bg-black/30 border border-white/10 rounded-xl p-3 text-xs font-mono space-y-1 text-white/70">
                  <div><span className="text-emerald-400 font-bold uppercase">REASONING:</span> {childMatch.reasoning}</div>
                  <div><span className="text-cyan-400 font-bold uppercase">ACTION REQUIRED:</span> {childMatch.action}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === "twin" && (
        <div className="h-[450px] md:h-[600px] rounded-2xl overflow-hidden border border-white/10 relative">
          <DigitalTwin mode="navigation" selectedSection="Sec_A" />
        </div>
      )}

      {activeTab === "sop" && (
        <div className="glass-panel rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center gap-2 border-b border-white/5 pb-2.5">
            <BookOpen className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-mono uppercase tracking-wider text-white/40">
              Active Volunteer SOP Manual
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { id: "SOP-VOL-01", name: "Wheelchair Assistance Track", step: "Greet guest at elevator gate. Guide through designated ramp in Block C4. Confirm seat locking clamps." },
              { id: "SOP-VOL-02", name: "Lost Item Logging Protocol", step: "Verify item coordinates. Tag with RFID serial. Escort valuables to central lost & found cabin Gate A." },
              { id: "SOP-VOL-03", name: "Multilingual Fan Greeting", step: "Toggle headset frequency. Active real-time translation loop. Highlight nearest facilities & prayer rooms." },
              { id: "SOP-VOL-04", name: "Heat Exhaustion Response", step: "Direct spectator to shaded cooling hub. Inform Medical Depot 3. Supply hydrating electrolyte pack." }
            ].map((sop, i) => (
              <div key={i} className="bg-black/30 border border-white/5 rounded-xl p-4 space-y-1.5 hover:border-white/10 transition">
                <div className="flex justify-between items-center text-[10px]">
                  <span className="text-emerald-400 font-bold">{sop.id}</span>
                  <span className="text-white/30 font-bold uppercase">Ready</span>
                </div>
                <h4 className="font-sans font-bold text-xs text-white">{sop.name}</h4>
                <p className="text-[10px] text-white/50 leading-relaxed font-sans">{sop.step}</p>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
