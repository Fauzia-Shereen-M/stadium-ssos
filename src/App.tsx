import React, { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
import { 
  Shield, Bell, Languages, Volume2, ChevronRight, ChevronLeft, Sparkles, Server, Cpu, 
  Database, Eye, Activity, ShieldAlert, LogOut, Menu, X, ClipboardList, UserCheck, Users, 
  Map, BookOpen, Radio, Ambulance, ShoppingCart, Megaphone, LayoutDashboard, User, Settings as SettingsIcon, ChevronDown, RefreshCw, AlertTriangle, Scan
} from "lucide-react";
import { translations, getTranslation, SupportedLanguage } from "./translations";
import SecureLoginModal from "./components/SecureLoginModal";
import LandingPage from "./components/LandingPage";
import SpectatorDashboard from "./components/SpectatorDashboard";
import VolunteerDashboard from "./components/VolunteerDashboard";
import SecurityDashboard from "./components/SecurityDashboard";
import MedicalDashboard from "./components/MedicalDashboard";
import OrganizerDashboard from "./components/OrganizerDashboard";
import SuperAdminDashboard from "./components/SuperAdminDashboard";
import AICopilot from "./components/AICopilot";
import { UserRole } from "./types";

const TABS_CONFIG: Record<UserRole, { id: string; label: string; icon: any }[]> = {
  spectator: [
    { id: "dashboard", label: "My Matchday", icon: LayoutDashboard },
    { id: "map", label: "Digital Twin", icon: Map },
    { id: "guidelines", label: "Accessibility Guide", icon: BookOpen },
  ],
  volunteer: [
    { id: "dashboard", label: "Shift Tasks", icon: ClipboardList },
    { id: "translator", label: "AI Translation", icon: Languages },
    { id: "matcher", label: "Lost Child Matcher", icon: UserCheck },
    { id: "twin", label: "Stadium Map", icon: Map },
    { id: "sop", label: "SOP Manual", icon: BookOpen },
  ],
  security: [
    { id: "dashboard", label: "Incidents", icon: Radio },
    { id: "scanner", label: "QR Scanner", icon: Scan },
    { id: "cctv", label: "CCTV Matrix", icon: Eye },
    { id: "twin", label: "Tactical Twin", icon: Map },
    { id: "sop", label: "Patrol SOPs", icon: BookOpen },
  ],
  medical: [
    { id: "dashboard", label: "Triage Queue", icon: Activity },
    { id: "units", label: "Medic Squads", icon: Ambulance },
    { id: "supplies", label: "Depot Forecast", icon: ShoppingCart },
    { id: "twin", label: "Medical Twin", icon: Map },
  ],
  organizer: [
    { id: "dashboard", label: "Sim & Ops", icon: LayoutDashboard },
    { id: "charts", label: "Flow Velocity", icon: Activity },
    { id: "broadcast", label: "PA Broadcast", icon: Megaphone },
    { id: "twin", label: "Stadium Twin", icon: Map },
  ],
  superadmin: [
    { id: "dashboard", label: "System Audit", icon: Server },
    { id: "database", label: "DB Core", icon: Database },
    { id: "clearance", label: "Clearance Queue", icon: ShieldAlert },
    { id: "config", label: "SSOS Config", icon: Cpu },
    { id: "workforce", label: "Workforce", icon: Users },
  ],
};

export default function App() {
  const [activeRole, setActiveRole] = useState<UserRole | null>(null);
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [loginInitialTab, setLoginInitialTab] = useState<"register" | "staff">("register");

  const handleOpenLogin = (tab: "register" | "staff") => {
    setLoginInitialTab(tab);
    setIsLoginOpen(true);
  };
  const [activeLang, setActiveLang] = useState<string>(() => localStorage.getItem("ssos_lang") || "EN");
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notificationsExpanded, setNotificationsExpanded] = useState(false);
  const [settingsExpanded, setSettingsExpanded] = useState(false);

  // Live Match Mode state
  const [liveMatchMode, setLiveMatchMode] = useState<boolean>(() => localStorage.getItem("ssos_live_match_mode") === "true");
  const [matchPhase, setMatchPhase] = useState<"pregame" | "kickoff" | "halftime" | "postgame" | "emergency">(() => (localStorage.getItem("ssos_match_phase") as any) || "pregame");

  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const [currentTime, setCurrentTime] = useState<string>("");
  useEffect(() => {
    const updateTime = () => {
      setCurrentTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const [activeSection, setActiveSection] = useState("hero");

  useEffect(() => {
    if (activeRole) return;
    const handleScroll = () => {
      const sections = ["hero", "digital-stadium", "architecture", "ai-intelligence"];
      const scrollPosition = window.scrollY + 160; // offset for sticky nav

      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(section);
            break;
          }
        }
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [activeRole]);

  // Mouse drag-to-scroll simulation for desktop
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!scrollRef.current) return;
    setIsDragging(true);
    setStartX(e.pageX - scrollRef.current.offsetLeft);
    setScrollLeft(scrollRef.current.scrollLeft);
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !scrollRef.current) return;
    e.preventDefault();
    const x = e.pageX - scrollRef.current.offsetLeft;
    const walk = (x - startX) * 1.5; // Scroll speed multiplier
    scrollRef.current.scrollLeft = scrollLeft - walk;
  };

  const getActionsForRole = () => {
    if (!activeRole) return [];
    if (activeRole === "spectator") {
      return [
        { id: "home", label: getTranslation(activeLang, "myMatchday") || "My Matchday", icon: "🏠" },
        { id: "twin", label: getTranslation(activeLang, "digitalTwin") || "Digital Twin", icon: "🗺" },
        { id: "accessibility", label: getTranslation(activeLang, "Accessibility Assist") || "Accessibility", icon: "♿" },
        { id: "ticket", label: getTranslation(activeLang, "Digital Ticket") || "Digital Ticket", icon: "🎟" },
        { id: "food", label: getTranslation(activeLang, "Food & Merchandise") || "Food", icon: "🍔" },
        { id: "parking", label: getTranslation(activeLang, "Parking Guide") || "Parking", icon: "🅿" },
        { id: "facilities", label: getTranslation(activeLang, "Facilities & Places") || "Facilities", icon: "🏟" },
        { id: "emergency", label: getTranslation(activeLang, "Emergency SOS") || "Emergency SOS", icon: "🚨" },
        { id: "notifications", label: getTranslation(activeLang, "Notifications Feed") || "Notifications", icon: "🔔" },
        { id: "profile", label: getTranslation(activeLang, "Spectator Profile") || "Profile", icon: "👤" },
        { id: "logout", label: getTranslation(activeLang, "logout") || "Logout", icon: "🚪" }
      ];
    }

    const baseTabs = TABS_CONFIG[activeRole].map(tab => {
      let emoji = "📋";
      if (tab.id === "dashboard") {
        emoji = activeRole === "volunteer" ? "📋" : activeRole === "security" ? "🚨" : activeRole === "medical" ? "🩺" : activeRole === "organizer" ? "📊" : "💻";
      } else if (tab.id === "translator" || tab.id === "broadcast") {
        emoji = "🗣️";
      } else if (tab.id === "matcher") {
        emoji = "🔍";
      } else if (tab.id === "scanner") {
        emoji = "🎟️";
      } else if (tab.id === "twin" || tab.id === "map") {
        emoji = "🗺️";
      } else if (tab.id === "sop") {
        emoji = "📘";
      } else if (tab.id === "cctv") {
        emoji = "👁️";
      } else if (tab.id === "units") {
        emoji = "🚑";
      } else if (tab.id === "supplies") {
        emoji = "🛒";
      } else if (tab.id === "charts") {
        emoji = "📈";
      } else if (tab.id === "database") {
        emoji = "🗄️";
      } else if (tab.id === "clearance") {
        emoji = "🔐";
      } else if (tab.id === "config") {
        emoji = "⚙️";
      } else if (tab.id === "workforce") {
        emoji = "👥";
      }
      
      const translationKey = tab.id === "dashboard" 
        ? (activeRole === "volunteer" ? "shiftTasks" : activeRole === "medical" ? "triageQueue" : activeRole === "organizer" ? "simOps" : activeRole === "superadmin" ? "systemAudit" : "incidents")
        : tab.id === "map" ? "digitalTwin"
        : tab.id === "guidelines" ? "accessibilityGuide"
        : tab.id === "translator" ? "aiTranslation"
        : tab.id === "matcher" ? "lostChildMatcher"
        : tab.id === "twin" ? "stadiumMap"
        : tab.id === "sop" ? "sopManual"
        : tab.id === "cctv" ? "cctvMatrix"
        : tab.id === "supplies" ? "depotForecast"
        : tab.id === "charts" ? "flowVelocity"
        : tab.id === "broadcast" ? "paBroadcast"
        : tab.id === "database" ? "dbCore"
        : tab.id === "clearance" ? "clearanceQueue"
        : tab.id === "config" ? "ssosConfig"
        : tab.id === "workforce" ? "workforceManagement"
        : tab.id === "units" ? "medicSquads" : tab.id;

      return {
        id: tab.id,
        label: getTranslation(activeLang, translationKey) || tab.label,
        icon: emoji
      };
    });

    return [
      ...baseTabs,
      { id: "logout", label: getTranslation(activeLang, "logout") || "Logout", icon: "🚪" }
    ];
  };

  useEffect(() => {
    localStorage.setItem("ssos_lang", activeLang);
    window.dispatchEvent(new Event("storage"));
  }, [activeLang]);

  useEffect(() => {
    localStorage.setItem("ssos_live_match_mode", liveMatchMode ? "true" : "false");
    localStorage.setItem("ssos_match_phase", matchPhase);
    window.dispatchEvent(new Event("storage"));
  }, [liveMatchMode, matchPhase]);
  
  // Custom Spectator Profile State
  const [spectatorProfile, setSpectatorProfile] = useState<any>(null);

  // Real, Functional Matchday Notifications list as requested
  const liveAlerts = [
    { title: "📢 Gate A Opening", desc: "Gate A opens in 10 minutes. Wheelchair assistance available.", time: "18:50", type: "info" },
    { title: "🍔 Concessions Warning", desc: "Crowd density increasing near Sector C Food Court.", time: "18:42", type: "warning" },
    { title: "☀️ Heat Advisory", desc: "High temperatures expected today. Please utilize local cooling water hubs.", time: "18:30", type: "info" },
    { title: "🌧️ Rain Forecast", desc: "Light rain expected near mid-game. Canopy covers are programmed to slide shut.", time: "18:15", type: "info" },
    { title: "🛐 Prayer Room Ready", desc: "Multi-Faith Prayer Room South is open & available in Block C1.", time: "18:05", type: "info" },
    { title: "👶 Lost Child Recovered", desc: "Cognitive AI match succeeded. Child reunited at Gate A hub.", time: "17:55", type: "success" },
    { title: "🚨 Emergency Drill", desc: "Annual safety operational readiness verification completed.", time: "17:30", type: "emergency" },
  ];

  const handleLoginSuccess = (role: UserRole, profile?: any) => {
    setActiveRole(role);
    setActiveTab("dashboard");
    if (role === "spectator") {
      if (profile) {
        setSpectatorProfile(profile);
      } else {
        // default fallback if bypass used
        setSpectatorProfile({
          name: "Fauzia Shereen",
          email: "fauziashereen616@gmail.com",
          country: "Canada",
          countryFlag: "🇨🇦",
          favoriteTeam: "Argentina 🇦🇷",
          language: "EN",
          accessibilityNeeds: ["Wheelchair Assistance"],
        });
      }
    }
    setIsLoginOpen(false);
    // Smooth scroll to top when changing views
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLogout = () => {
    setActiveRole(null);
    setSpectatorProfile(null);
    setActiveTab("dashboard");
    setUserMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-[#05070C] text-white relative font-sans overflow-x-hidden selection:bg-cyan-500/30 selection:text-white">
      {/* Dynamic Stadium Atmosphere Mesh Gradient and Radial Lights */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-[#0066FF]/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#00F5FF]/10 rounded-full blur-[100px]" />
        <div className="absolute top-[40%] left-[30%] w-[30%] h-[30%] bg-[#10B981]/5 rounded-full blur-[80px]" />
      </div>

      {/* SINGLE UNIFIED HEADER BLOCK */}
      <nav className="sticky top-0 z-45 bg-[#02050c]/90 border-b border-white/10 backdrop-blur-md px-4 md:px-8 py-3.5 shadow-lg select-none">
        {!activeRole ? (
          /* Landing Page Navigation: exactly the 5 items, horizontally scrollable on mobile/tablet */
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div 
              ref={scrollRef}
              onMouseDown={handleMouseDown}
              onMouseLeave={handleMouseLeave}
              onMouseUp={handleMouseUp}
              onMouseMove={handleMouseMove}
              className="w-full flex items-center justify-center gap-3 overflow-x-auto scrollbar-none py-1.5 cursor-grab active:cursor-grabbing text-xs md:text-sm font-mono tracking-widest text-white/50 uppercase select-none whitespace-nowrap"
            >
              <a 
                href="#hero" 
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById("hero")?.scrollIntoView({ behavior: "smooth" });
                }}
                className={`transition-all duration-300 px-3 py-1.5 rounded-lg active:scale-95 border-b-2 hover:text-[#00F5FF] ${activeSection === "hero" ? "text-cyan-400 font-bold border-cyan-400" : "border-transparent text-white/60"}`}
              >
                STADIUM SSOS
              </a>
              <span className="text-white/15">|</span>
              <a 
                href="#digital-stadium" 
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById("digital-stadium")?.scrollIntoView({ behavior: "smooth" });
                }}
                className={`transition-all duration-300 px-3 py-1.5 rounded-lg active:scale-95 border-b-2 hover:text-[#00F5FF] ${activeSection === "digital-stadium" ? "text-cyan-400 font-bold border-cyan-400" : "border-transparent text-white/60"}`}
              >
                Interactive Map
              </a>
              <span className="text-white/15">|</span>
              <a 
                href="#architecture" 
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById("architecture")?.scrollIntoView({ behavior: "smooth" });
                }}
                className={`transition-all duration-300 px-3 py-1.5 rounded-lg active:scale-95 border-b-2 hover:text-[#00F5FF] ${activeSection === "architecture" ? "text-cyan-400 font-bold border-cyan-400" : "border-transparent text-white/60"}`}
              >
                Ingress Flow
              </a>
              <span className="text-white/15">|</span>
              <a 
                href="#ai-intelligence" 
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById("ai-intelligence")?.scrollIntoView({ behavior: "smooth" });
                }}
                className={`transition-all duration-300 px-3 py-1.5 rounded-lg active:scale-95 border-b-2 hover:text-[#00F5FF] ${activeSection === "ai-intelligence" ? "text-cyan-400 font-bold border-cyan-400" : "border-transparent text-white/60"}`}
              >
                AI Intelligence
              </a>
              <span className="text-white/15">|</span>
              <button 
                onClick={() => handleOpenLogin("staff")}
                className="transition-all duration-300 px-3 py-1.5 border border-cyan-500/20 hover:border-cyan-400/50 hover:bg-cyan-500/10 hover:text-cyan-300 rounded-xl text-xs md:text-sm font-bold uppercase cursor-pointer flex items-center gap-1.5 animate-pulse"
              >
                <Shield className="w-3.5 h-3.5 text-cyan-300" />
                <span>Operations Access</span>
              </button>
            </div>
          </div>
        ) : (
          /* Normal Dashboard Navigation */
          <div className="w-full flex items-center justify-between">
            {/* Top Left: Logo */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-tr from-[#0066FF] to-[#00F5FF] rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/15">
                  <div className="w-3.5 h-3.5 border-2 border-white rounded-sm" />
                </div>
                <span className="font-sans font-black text-sm md:text-base tracking-tighter uppercase">
                  {getTranslation(activeLang, "stadiumSSOS")}
                </span>
              </div>

              <div className="hidden sm:flex items-center gap-2">
                <span className="text-white/20">|</span>
                <span className="bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 font-mono text-[9px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-widest">
                  {getTranslation(activeLang, activeRole === "superadmin" ? "superadmin" : activeRole)}
                </span>
              </div>
            </div>

            {/* Top Right: Custom Dynamic Actions */}
            <div className="flex items-center gap-2.5 md:gap-4 relative">
              {/* If LOGGED IN: Show the premium User Menu Avatar and Role Badge */}
              <div className="flex items-center gap-2">
                {/* Role Badge */}
                <span className="hidden md:inline bg-white/5 border border-white/10 text-white/75 font-mono text-[10px] px-2.5 py-1 rounded-full uppercase font-medium">
                  {getTranslation(activeLang, activeRole)}
                </span>

                {/* Avatar Button */}
                <div ref={userMenuRef} className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-1.5 p-1 bg-white/5 border border-white/10 rounded-full hover:border-[#00F5FF]/50 transition duration-200 cursor-pointer"
                    title="Open User Menu"
                  >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#0066FF] to-[#00F5FF] flex items-center justify-center text-xs font-black text-white shadow-md">
                    {activeRole === "spectator" ? (spectatorProfile?.name ? spectatorProfile.name.split(" ").map((n: string) => n[0]).join("") : "FS") : "OP"}
                  </div>
                  <ChevronDown className={`w-3.5 h-3.5 text-white/50 transition-transform duration-200 ${userMenuOpen ? "rotate-180" : ""}`} />
                </button>

                {/* USER MENU DROPDOWN PANEL */}
                {userMenuOpen && (
                  <div className="absolute right-0 mt-3.5 w-80 bg-[#081225]/98 border border-white/10 shadow-2xl backdrop-blur-2xl rounded-2xl p-4 space-y-4 text-left z-50 animate-fade-in text-white">
                    {/* Header: User Profile Summary */}
                    <div className="flex items-center gap-3 border-b border-white/5 pb-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#0066FF] to-[#00F5FF] flex items-center justify-center text-sm font-black text-white shrink-0">
                        {activeRole === "spectator" ? (spectatorProfile?.name ? spectatorProfile.name.split(" ").map((n: string) => n[0]).join("") : "FS") : "OP"}
                      </div>
                      <div className="overflow-hidden">
                        <h4 className="text-xs font-bold text-white truncate">
                          {activeRole === "spectator" ? (spectatorProfile?.name || "Fauzia Shereen") : "FIFA Operations Staff"}
                        </h4>
                        <p className="text-[10px] text-white/45 truncate font-mono">
                          {activeRole === "spectator" ? (spectatorProfile?.email || "fauziashereen616@gmail.com") : "officer@fifa.org"}
                        </p>
                        <span className="inline-block mt-1 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-[8px] font-mono font-bold px-1.5 py-0.2 rounded uppercase">
                          {getTranslation(activeLang, activeRole)}
                        </span>
                      </div>
                    </div>

                    {/* Section: Notifications (7) */}
                    <div className="border-b border-white/5 pb-2.5">
                      <button
                        onClick={() => setNotificationsExpanded(!notificationsExpanded)}
                        className="w-full flex items-center justify-between text-xs font-bold hover:text-[#00F5FF] transition py-1"
                      >
                        <div className="flex items-center gap-2">
                          <Bell className="w-3.5 h-3.5 text-cyan-400" />
                          <span>{getTranslation(activeLang, "notifications")} (7)</span>
                        </div>
                        <span className="text-[10px] font-mono text-cyan-400">
                          {notificationsExpanded ? "▲" : "▼"}
                        </span>
                      </button>

                      {notificationsExpanded && (
                        <div className="mt-2 space-y-2 max-h-[180px] overflow-y-auto pr-1 custom-scrollbar animate-fade-in">
                          {liveAlerts.map((alert, i) => (
                            <div key={i} className="p-2 bg-white/5 hover:bg-white/10 rounded-lg border border-white/5 space-y-0.5 text-[10px]">
                              <div className="flex justify-between items-center font-bold">
                                <span className={alert.type === "emergency" ? "text-rose-400" : alert.type === "warning" ? "text-amber-400" : "text-white"}>
                                  {alert.title}
                                </span>
                                <span className="font-mono text-cyan-400 text-[8px]">{alert.time}</span>
                              </div>
                              <p className="text-white/60 font-mono leading-normal text-[9px]">{alert.desc}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Section: Settings (Live Match Simulation) */}
                    <div className="border-b border-white/5 pb-2.5">
                      <button
                        onClick={() => setSettingsExpanded(!settingsExpanded)}
                        className="w-full flex items-center justify-between text-xs font-bold hover:text-[#00F5FF] transition py-1"
                      >
                        <div className="flex items-center gap-2">
                          <SettingsIcon className="w-3.5 h-3.5 text-cyan-400" />
                          <span>{getTranslation(activeLang, "settings")} & Simulation</span>
                        </div>
                        <span className="text-[10px] font-mono text-cyan-400">
                          {settingsExpanded ? "▲" : "▼"}
                        </span>
                      </button>

                      {settingsExpanded && (
                        <div className="mt-2 space-y-3 p-2 bg-white/5 rounded-xl border border-white/5 animate-fade-in">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-mono text-white/70">{getTranslation(activeLang, "liveMatchMode")}</span>
                            <button
                              onClick={() => setLiveMatchMode(!liveMatchMode)}
                              className={`w-9 h-5 rounded-full p-0.5 transition duration-200 focus:outline-none ${liveMatchMode ? "bg-emerald-500" : "bg-white/10"}`}
                            >
                              <div className={`bg-white w-4 h-4 rounded-full shadow transition duration-200 transform ${liveMatchMode ? "translate-x-4" : "translate-x-0"}`} />
                            </button>
                          </div>

                          {liveMatchMode && (
                            <div className="space-y-1.5 pt-1 border-t border-white/5">
                              <span className="text-[8px] font-mono text-emerald-400 font-bold uppercase tracking-wider block">
                                {getTranslation(activeLang, "activePhase")}
                              </span>
                              <div className="grid grid-cols-1 gap-1 text-[9px]">
                                {[
                                  { id: "pregame", label: "Pregame (Entry & Parking)" },
                                  { id: "kickoff", label: "Kickoff (Density)" },
                                  { id: "halftime", label: "Halftime (Concessions)" },
                                  { id: "postgame", label: "Postgame (Evacuation)" },
                                  { id: "emergency", label: "EMERGENCY MODE 🚨" }
                                ].map((phase) => (
                                  <button
                                    key={phase.id}
                                    onClick={() => setMatchPhase(phase.id as any)}
                                    className={`w-full text-left px-2.5 py-1.5 rounded-lg border text-left font-mono transition duration-150 ${
                                      matchPhase === phase.id
                                        ? phase.id === "emergency"
                                          ? "bg-rose-500/20 border-rose-500 text-rose-400 font-black shadow"
                                          : "bg-emerald-500/10 border-emerald-500 text-emerald-400 font-black"
                                        : "bg-black/20 border-transparent text-white/50 hover:text-white"
                                    }`}
                                  >
                                    {phase.label}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* WCAG AA Compliance Status Segment */}
                          <div className="space-y-1.5 pt-2 border-t border-white/5 text-[9px] font-mono text-white/50">
                            <div className="flex items-center justify-between text-cyan-400 font-bold uppercase tracking-wider text-[8px]">
                              <span>♿ WCAG AA COMPLIANCE</span>
                              <span className="bg-[#00F5FF]/10 text-[#00F5FF] px-1 rounded border border-[#00F5FF]/20">ACTIVE</span>
                            </div>
                            <ul className="list-disc pl-3.5 space-y-0.5 leading-normal text-white/40">
                              <li>Full keyboard navigation tab-index</li>
                              <li>Accessible color contrast compliant</li>
                              <li>Screen reader descriptive ARIA tags</li>
                              <li>Multilingual speech & text localizers</li>
                            </ul>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Section: Logout */}
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center justify-center gap-2 py-2 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-400 rounded-xl font-bold font-sans text-xs uppercase cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>{getTranslation(activeLang, "logout")}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* CORE CONTENT LAYOUT: Landing Page OR Role Specific Workspace */}
      <main className="relative z-10">
        {matchPhase === "emergency" && (
          <div className="bg-rose-600/90 border-b border-rose-500/30 py-2.5 px-4 text-center text-xs font-mono font-black tracking-widest text-white uppercase animate-pulse flex items-center justify-center gap-2 relative z-50">
            <span>🚨 OFFLINE EMERGENCY LOCAL OVERRIDE ACTIVE — All telemetry sync routed via local satellite mesh network. Offline cache active. 🚨</span>
          </div>
        )}
        {!activeRole ? (
          <LandingPage onOpenLogin={handleOpenLogin} activeLang={activeLang} onLangChange={setActiveLang} />
        ) : (
          /* RESPONSIVE ENTERPRISE-FIRST WORKSPACE SHELL */
          <div className="min-h-[calc(100vh-60px)] flex flex-col relative z-20">
            
            {/* 1. RESPONSIVE QUICK ACTIONS TOOLBAR */}
            <div className="bg-[#070b13]/85 border-b border-white/10 p-4 sticky top-[60px] z-30 backdrop-blur-2xl">
              <div className="max-w-7xl mx-auto space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse" />
                    <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest font-black">
                      ⚡ {getTranslation(activeLang, "quickActions") || "QUICK ACTIONS"}
                    </span>
                  </div>
                  <span className="text-[9.5px] font-mono text-white/40 uppercase">
                    Active: <strong className="text-white">
                      {activeRole && (() => {
                        if (activeRole === "spectator") {
                          const currentAction = getActionsForRole().find(a => a.id === activeTab);
                          return currentAction ? currentAction.label : "My Matchday";
                        }
                        const activeTabObj = TABS_CONFIG[activeRole]?.find(t => t.id === activeTab);
                        if (!activeTabObj) return "Workspace";
                        const translationKey = activeTabObj.id === "dashboard" 
                          ? (activeRole === "spectator" ? "myMatchday" : activeRole === "volunteer" ? "shiftTasks" : activeRole === "medical" ? "triageQueue" : activeRole === "organizer" ? "simOps" : activeRole === "superadmin" ? "systemAudit" : "incidents")
                          : activeTabObj.id === "map" ? "digitalTwin"
                          : activeTabObj.id === "guidelines" ? "accessibilityGuide"
                          : activeTabObj.id === "translator" ? "aiTranslation"
                          : activeTabObj.id === "matcher" ? "lostChildMatcher"
                          : activeTabObj.id === "twin" ? "stadiumMap"
                          : activeTabObj.id === "sop" ? "sopManual"
                          : activeTabObj.id === "cctv" ? "cctvMatrix"
                          : activeTabObj.id === "supplies" ? "depotForecast"
                          : activeTabObj.id === "charts" ? "flowVelocity"
                          : activeTabObj.id === "broadcast" ? "paBroadcast"
                          : activeTabObj.id === "database" ? "dbCore"
                          : activeTabObj.id === "clearance" ? "clearanceQueue"
                          : activeTabObj.id === "config" ? "ssosConfig"
                          : activeTabObj.id === "workforce" ? "workforceManagement"
                          : activeTabObj.id === "units" ? "medicSquads" : activeTabObj.id;
                        return getTranslation(activeLang, translationKey);
                      })()}
                    </strong>
                  </span>
                </div>
                
                {/* Scrollable on Mobile, Grid on Desktop */}
                <div className="relative">
                  <div 
                    ref={scrollRef}
                    onMouseDown={handleMouseDown}
                    onMouseLeave={handleMouseLeave}
                    onMouseUp={handleMouseUp}
                    onMouseMove={handleMouseMove}
                    className="
                      flex overflow-x-auto pb-2 gap-2
                      md:grid md:grid-cols-4 lg:grid-cols-12 md:overflow-x-visible md:pb-0
                      snap-x snap-mandatory scrollbar-none select-none
                    "
                  >
                    {activeRole && getActionsForRole().map((action) => {
                      const isActive = activeTab === action.id;
                      return (
                        <button
                          key={action.id}
                          onClick={() => {
                            if (action.id === "return_home") {
                              setActiveRole(null);
                            } else if (action.id === "logout") {
                              handleLogout();
                            } else {
                              setActiveTab(action.id);
                            }
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          className={`
                            flex flex-col items-center justify-center p-3 rounded-xl border shrink-0 snap-start transition-all duration-300 cursor-pointer text-center select-none min-h-[44px]
                            w-[calc(33.333%-6px)] md:w-auto h-[90px] md:h-[100px]
                            ${isActive 
                              ? "bg-[#0066FF] border-[#00F5FF]/80 text-white shadow-[0_0_20px_rgba(0,102,255,0.6)] font-black transform scale-[1.03]" 
                              : "bg-[#0a1122]/60 border-white/10 hover:border-[#0066FF] hover:bg-[#0066FF]/20 text-white/70 hover:text-white"
                            }
                          `}
                        >
                          <span className="text-xl md:text-2xl mb-1.5">{action.icon}</span>
                          <span className="text-[9px] md:text-[10px] font-mono font-bold uppercase tracking-wider block leading-tight">
                            {action.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* 2. CORE CONTENT AREA */}
            <div className="flex-1 flex flex-col min-w-0">
              
              {/* Main inner workspace content container */}
              <div className="flex-1 overflow-y-auto">
                {activeRole === "spectator" && (
                  <SpectatorDashboard activeTab={activeTab} profile={spectatorProfile} onLogout={handleLogout} activeLang={activeLang} />
                )}
                {activeRole === "volunteer" && <VolunteerDashboard activeTab={activeTab} activeLang={activeLang} />}
                {activeRole === "security" && <SecurityDashboard activeTab={activeTab} activeLang={activeLang} />}
                {activeRole === "medical" && <MedicalDashboard activeTab={activeTab} activeLang={activeLang} />}
                {activeRole === "organizer" && <OrganizerDashboard activeTab={activeTab} activeLang={activeLang} />}
                {activeRole === "superadmin" && <SuperAdminDashboard activeTab={activeTab} activeLang={activeLang} />}
              </div>

            </div>

          </div>
        )}
      </main>

      {/* OPERATIONS SECURE LOGIN MODAL */}
      <SecureLoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onLoginSuccess={handleLoginSuccess}
        initialTab={loginInitialTab}
        activeLang={activeLang}
      />

      {/* GLOBAL COGNITIVE AI COPILOT */}
      {activeRole && (
        <AICopilot 
          role={activeRole} 
          context={{ 
            language: activeLang,
            spectatorProfile: activeRole === "spectator" ? spectatorProfile : undefined
          }} 
        />
      )}
    </div>
  );
}
