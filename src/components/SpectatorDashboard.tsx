import React, { useState, useEffect, useRef } from "react";
import { 
  Ticket, MapPin, Coffee, ShoppingBag, Eye, Bell, Volume2, 
  ShieldAlert, Car, User, Home, LogOut, MessageSquare, Send, 
  Mic, Paperclip, Compass, HelpCircle, Activity, CheckCircle2, 
  Clock, Lock, Globe, Award, Sparkles, RefreshCw, AlertCircle,
  Menu, X, ChevronLeft, ChevronRight, Map
} from "lucide-react";
import QRCode from "qrcode";
import DigitalTwin from "./DigitalTwin";

interface SpectatorDashboardProps {
  activeTab?: string;
  profile?: {
    name: string;
    email: string;
    country: string;
    countryFlag: string;
    favoriteTeam: string;
    language: string;
    accessibilityNeeds: string[];
  };
  onLogout: () => void;
  activeLang?: string;
}

export default function SpectatorDashboard({ activeTab: activeTabProp, profile: propProfile, onLogout, activeLang = "EN" }: SpectatorDashboardProps) {
  // Default fallback profile if none provided (e.g. bypass login)
  const profile = propProfile || {
    name: "Fauzia Shereen",
    email: "fauziashereen616@gmail.com",
    country: "Canada",
    countryFlag: "🇨🇦",
    favoriteTeam: "Argentina 🇦🇷",
    language: "EN",
    accessibilityNeeds: ["Wheelchair Assistance"],
  };

  const [activeTab, setActiveTab] = useState<
    "home" | "twin" | "ticket" | "food" | "parking" | "facilities" | "accessibility" | "emergency" | "notifications" | "profile"
  >("home");

  // Dynamic Ticket State with offline fallback
  const [tickets, setTickets] = useState<any[]>(() => {
    const saved = localStorage.getItem("ssos_tickets");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    const defaultTickets = [
      {
        ticketId: "TKT-2026-001",
        name: profile.name,
        match: "Argentina vs France",
        date: "July 12, 2026",
        time: "19:00 Local",
        stadium: "MetLife Stadium",
        gate: "Gate A (North Entrance)",
        section: "Block C4 (South Stand)",
        row: "Row 12",
        seat: "Seat 18",
        entrance: "Turnstiles A1 - A4",
        category: "Category 1 Premium",
        quantity: 1,
        paymentMethod: "UPI",
        paymentStatus: "Paid",
        transactionId: "FIFA-2026-018472",
        purchaseDate: "2026-07-11 14:22 UTC",
        entryPin: "4829",
        nearestMedical: "Medical Station Alpha (Section C3)",
        emergencyContact: "+1 (201) 555-0199",
        favoriteTeam: "Argentina 🇦🇷"
      },
      {
        ticketId: "TKT-2026-002",
        name: "Offline Holder (Demo Pass)",
        match: "USA vs England",
        date: "July 15, 2026",
        time: "18:00 Local",
        stadium: "MetLife Stadium",
        gate: "Gate B (East Entrance)",
        section: "Block B2",
        row: "Row 6",
        seat: "Seat 24",
        entrance: "Turnstiles B1 - B4",
        category: "Category 2 General",
        quantity: 2,
        paymentMethod: "Credit Card",
        paymentStatus: "Paid",
        transactionId: "FIFA-2026-029481",
        purchaseDate: "2026-07-12 09:15 UTC",
        entryPin: "5512",
        nearestMedical: "Medical Station Beta (Section B1)",
        emergencyContact: "+1 (201) 555-0188",
        favoriteTeam: "USA 🇺🇸"
      }
    ];
    localStorage.setItem("ssos_tickets", JSON.stringify(defaultTickets));
    return defaultTickets;
  });

  const [activeTicketIndex, setActiveTicketIndex] = useState(0);

  // Booking Form States
  const [selectedMatch, setSelectedMatch] = useState("Argentina vs France");
  const [selectedCategory, setSelectedCategory] = useState("Category 1 Premium");
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const [selectedPayment, setSelectedPayment] = useState("UPI");
  const [bookingStep, setBookingStep] = useState<"select" | "payment" | "success">("select");
  const [newlyCreatedTicket, setNewlyCreatedTicket] = useState<any | null>(null);
  const [ticketSubTab, setTicketSubTab] = useState<"view" | "book">("book");

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);

  // Synchronize incoming global navigation tab with internal spectator tabs
  useEffect(() => {
    if (activeTabProp) {
      if (["home", "twin", "ticket", "food", "parking", "facilities", "accessibility", "emergency", "notifications", "profile"].includes(activeTabProp)) {
        setActiveTab(activeTabProp as any);
      } else if (activeTabProp === "dashboard") {
        // Only reset to home if the current tab is not already a dashboard sub-tab
        setActiveTab((prev) => 
          ["home", "twin", "ticket", "food", "parking", "facilities", "notifications", "profile", "emergency"].includes(prev) ? prev : "home"
        );
      } else if (activeTabProp === "map") {
        setActiveTab("twin");
      } else if (activeTabProp === "guidelines") {
        setActiveTab("accessibility");
      }
    }
  }, [activeTabProp]);

  const [foodCart, setFoodCart] = useState<string[]>([]);
  const [emergencyActive, setEmergencyActive] = useState(false);
  const [emergencyMessage, setEmergencyMessage] = useState("");
  
  // Real accessibility toggles based on profile setup
  const [accessibilitySettings, setAccessibilitySettings] = useState({
    wheelchair: profile.accessibilityNeeds.includes("Wheelchair Assistance"),
    audioDesc: profile.accessibilityNeeds.includes("Vision Assistance"),
    subtitles: profile.accessibilityNeeds.includes("Hearing Assistance"),
    elderly: profile.accessibilityNeeds.includes("Elderly Assistance"),
  });

  // Ticking countdown clock for Today's Match
  const [timeLeft, setTimeLeft] = useState({ hrs: 2, mins: 4, secs: 12 });
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.secs > 0) {
          return { ...prev, secs: prev.secs - 1 };
        } else if (prev.mins > 0) {
          return { ...prev, mins: prev.mins - 1, secs: 59 };
        } else if (prev.hrs > 0) {
          return { hrs: prev.hrs - 1, mins: 59, secs: 59 };
        } else {
          return { hrs: 2, mins: 4, secs: 12 }; // Loop simulation
        }
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Real QR Code Generation state
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>("");
  useEffect(() => {
    const activeTkt = tickets[activeTicketIndex];
    if (!activeTkt) return;

    const dataObj = {
      ticketId: activeTkt.ticketId,
      name: activeTkt.name,
      match: activeTkt.match,
      stadium: activeTkt.stadium,
      seat: `${activeTkt.section}, ${activeTkt.row}, ${activeTkt.seat}`,
      gate: activeTkt.gate,
      paymentStatus: activeTkt.paymentStatus,
      entryPin: activeTkt.entryPin,
      verificationURL: `https://fifa-ssos.example.com/verify/${activeTkt.ticketId}`
    };

    QRCode.toDataURL(JSON.stringify(dataObj, null, 2), {
      width: 256,
      margin: 2,
      color: {
        dark: "#000000",
        light: "#ffffff"
      }
    })
      .then(url => setQrCodeDataUrl(url))
      .catch(err => console.error("Failed to generate QR Code", err));
  }, [activeTicketIndex, tickets]);

  // AI Chatbot State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatQuery, setChatQuery] = useState("");
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState<Array<{ sender: "user" | "ai"; text: string }>>([
    {
      sender: "ai",
      text: `Greetings ${profile.name.split(" ")[0]} 👋! Welcome to Stadium AI Core. How can I assist you with your World Cup matchday experience today?`
    }
  ]);

  const chatEndRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isChatOpen]);

  // Real Alerts
  const liveAlerts = [
    { title: "📢 Gate A Opening", desc: "Gate A opens in 10 minutes. Tactile assistance lines are active.", time: "18:50", type: "info" },
    { title: "🍔 Concessions Warning", desc: "Crowd density increasing near Sector C Food Court.", time: "18:42", type: "warning" },
    { title: "☀️ Heat Advisory", desc: "High temperatures expected. Please utilize water refill hubs.", time: "18:30", type: "alert" },
    { title: "🌧️ Rain Forecast", desc: "Light rain expected near mid-game. Canopy covers ready.", time: "18:15", type: "info" },
    { title: "🛐 Prayer Room Ready", desc: "Multi-Faith Prayer Room South is open & available in Block C1.", time: "18:05", type: "info" },
    { title: "👶 Lost Child Recovered", desc: "Cognitive AI match succeeded. Child reunited at Gate A hub.", time: "17:55", type: "success" },
    { title: "🚨 Emergency Drill", desc: "Annual safety operational readiness verification completed.", time: "17:30", type: "info" },
  ];

  const handlePurchaseTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (bookingStep === "select") {
      setBookingStep("payment");
      return;
    }

    // Step 2 – Confirm Payment
    const randomPin = Math.floor(1000 + Math.random() * 9000).toString();
    const randomTicketId = "TKT-2026-" + Math.floor(100000 + Math.random() * 900000).toString();
    const randomTxnId = "FIFA-2026-" + Math.floor(100000 + Math.random() * 900000).toString();

    const newTicket = {
      ticketId: randomTicketId,
      name: profile.name,
      match: selectedMatch,
      date: selectedMatch === "Argentina vs France" ? "July 12, 2026" : selectedMatch === "USA vs England" ? "July 15, 2026" : "July 18, 2026",
      time: "19:00 Local",
      stadium: "MetLife Stadium",
      gate: "Gate A (North Entrance)",
      section: "Block C4 (South Stand)",
      row: "Row " + Math.floor(1 + Math.random() * 20),
      seat: "Seat " + Math.floor(1 + Math.random() * 30),
      entrance: "Turnstiles A1 - A4",
      category: selectedCategory,
      quantity: selectedQuantity,
      paymentMethod: selectedPayment,
      paymentStatus: "Paid",
      transactionId: randomTxnId,
      purchaseDate: new Date().toISOString().replace('T', ' ').substring(0, 16) + " UTC",
      entryPin: randomPin,
      nearestMedical: "Medical Station Alpha (Section C3)",
      emergencyContact: "+1 (201) 555-0199",
      favoriteTeam: profile.favoriteTeam || "None"
    };

    const updatedTickets = [...tickets, newTicket];
    setTickets(updatedTickets);
    localStorage.setItem("ssos_tickets", JSON.stringify(updatedTickets));
    
    setNewlyCreatedTicket(newTicket);
    setBookingStep("success");
    // Switch active ticket index to the newly created one
    setActiveTicketIndex(updatedTickets.length - 1);
  };

  const activeTicket = tickets[activeTicketIndex] || tickets[0];
  const ticketInfo = {
    id: activeTicket?.ticketId || "TKT-2026-001",
    name: activeTicket?.name || profile.name || "Fauzia Shereen",
    match: activeTicket?.match || "Argentina vs France",
    date: activeTicket?.date || "July 12, 2026",
    time: activeTicket?.time || "19:00 Local",
    gate: activeTicket?.gate || "Gate A (North Entrance)",
    section: activeTicket?.section || "Block C4 (South Stand)",
    row: activeTicket?.row || "Row 12",
    seat: activeTicket?.seat || "Seat 18",
    entrance: activeTicket?.entrance || "Turnstiles A1 - A4",
    status: activeTicket?.paymentStatus === "Paid" ? "VERIFIED ✅" : "UNPAID ❌",
    category: activeTicket?.category || "Category 1 Premium",
    paymentMethod: activeTicket?.paymentMethod || "UPI",
    paymentStatus: activeTicket?.paymentStatus || "Paid",
    transactionId: activeTicket?.transactionId || "FIFA-2026-018472",
    purchaseDate: activeTicket?.purchaseDate || "2026-07-11 14:22 UTC",
    entryPin: activeTicket?.entryPin || "4829",
    nearestMedical: activeTicket?.nearestMedical || "Medical Station Alpha (Section C3)",
    emergencyContact: activeTicket?.emergencyContact || "+1 (201) 555-0199",
    favoriteTeam: activeTicket?.favoriteTeam || "Argentina 🇦🇷"
  };

  const foodStands = [
    { name: "Stadium Bites & Tacos", zone: "Sec_A", wait: "5 min wait", dist: "45m away", rating: "4.8★", highlight: "AI Recommended" },
    { name: "FIFA World Burgers", zone: "Sec_C", wait: "18 min wait", dist: "10m away", rating: "4.6★", highlight: "High Congestion" },
    { name: "Cyber Dogs & Pretzels", zone: "Sec_D", wait: "8 min wait", dist: "110m away", rating: "4.3★", highlight: "Normal Queue" },
    { name: "Halal & Kosher Delights", zone: "Sec_B", wait: "4 min wait", dist: "130m away", rating: "4.9★", highlight: "AI Recommended" },
  ];

  const merchItems = [
    { id: "m1", name: "Official FIFA 2026 Match Jersey", price: "$120", size: "L", img: "👕" },
    { id: "m2", name: "Stadium SSOS Commemorative Scarf", price: "$35", size: "OS", img: "🧣" },
    { id: "m3", name: "Smart Tumbler (With NFC Refills)", price: "$45", size: "500ml", img: "🥤" },
  ];

  const prayerRooms = [
    { id: "pr1", name: "Multi-Faith Prayer Room North", loc: "Block A2 (Level 1 Concourse)", capacity: "8/25 occupied" },
    { id: "pr2", name: "Multi-Faith Prayer Room South", loc: "Block C1 (Level 2 Concourse)", capacity: "3/25 occupied" },
  ];

  const parkingZones = [
    { id: "pa", name: "Parking Zone A", rate: "98% Full", status: "Critical Congestion", color: "text-rose-400" },
    { id: "pb", name: "Parking Zone B", rate: "92% Full", status: "High Congestion", color: "text-amber-400" },
    { id: "pc", name: "Parking Zone C", rate: "95% Full", status: "High Congestion", color: "text-amber-400" },
    { id: "pd", name: "Parking Zone D (Recommended)", rate: "45% Full", status: "Flowing Smoothly", color: "text-emerald-400" },
    { id: "pe", name: "Parking Zone E (Bus/Transit)", rate: "20% Full", status: "Wide Open", color: "text-emerald-400" },
  ];

  const handleTriggerEmergency = () => {
    setEmergencyActive(true);
    setEmergencyMessage(`EMERGENCY BEACON ACTIVATED. SSOS Security and Medical Dispatch have lock on your coordinates (Section ${ticketInfo.section}, ${ticketInfo.row}, ${ticketInfo.seat}). First responders are already moving toward your section. Remain calm.`);
  };

  // Chatbot response simulation + dynamic calling
  const handleChatSubmit = async (customQuery?: string) => {
    const queryToSend = customQuery || chatQuery;
    if (!queryToSend.trim()) return;

    // Add user message
    setChatMessages((prev) => [...prev, { sender: "user", text: queryToSend }]);
    if (!customQuery) setChatQuery("");
    setIsAiLoading(true);

    // Call API (falls back elegantly or runs real Gemini call)
    try {
      const response = await fetch("/api/gemini/assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role: "spectator",
          query: queryToSend,
          context: {
            spectatorName: profile.name,
            currentSeat: `${ticketInfo.section}, ${ticketInfo.row}, ${ticketInfo.seat}`,
            favoriteTeam: profile.favoriteTeam,
            language: profile.language,
          }
        }),
      });
      const data = await response.json();
      
      // Extract clean textResponse conversationally
      let aiText = data.textResponse || "I am analyzing your query. Please stand by.";
      
      // Make sure we respond conversationally and customize for spectators
      // If server returns simulation text, map some beautiful responses
      const textLower = queryToSend.toLowerCase();
      if (data.reasoning && data.reasoning.includes("[Simulation Mode]")) {
        if (textLower.includes("gate") || textLower.includes("where is my")) {
          aiText = `Your ticket is assigned to **${ticketInfo.gate}**. From the turnstiles, follow the green neon light path directly up to the Level 2 Concourse, which brings you right behind **${ticketInfo.section}**.`;
        } else if (textLower.includes("prayer") || textLower.includes("mosque")) {
          aiText = `The closest prayer area is the **Multi-Faith Prayer Room South** located in **Block C1 (Level 2 Concourse)**. It is currently at a very low load (3/25 occupied) and has dedicated washing stations.`;
        } else if (textLower.includes("food") || textLower.includes("eat") || textLower.includes("burger")) {
          aiText = `The closest food stand is **FIFA World Burgers** in **Sector C**, which is only 10 meters from your section, but has an 18-minute wait line. Alternatively, **Halal & Kosher Delights** in **Sector B** is a 4-minute wait and is highly rated at 4.9 stars. You can pre-order an Order Pass inside the Food tab!`;
        } else if (textLower.includes("parking") || textLower.includes("car")) {
          aiText = `**Zone D** and **Zone E** are currently recommended as they are less than 50% occupied. Zones A, B, and C are reporting heavy congestion. Shuttle loops run every 3 minutes from Zone D directly to Gate A.`;
        } else if (textLower.includes("emergency") || textLower.includes("help") || textLower.includes("sos")) {
          aiText = `If you have an active emergency, please press the red **SOS Emergency Assistance** button in your dashboard. SSOS First Responders will lock onto your seat coordinates (**${ticketInfo.section}, ${ticketInfo.seat}**) and arrive within 2 minutes.`;
        } else if (textLower.includes("merchandise") || textLower.includes("scarf") || textLower.includes("shirt")) {
          aiText = `You can browse official World Cup Match Jerseys and Commemorative Scarves inside the **Food & Merch** tab, which you can pre-order and collect directly from the **Gate A Merchandise Hub**!`;
        } else if (textLower.includes("lost") || textLower.includes("ticket")) {
          aiText = `Don't worry! Your Digital Ticket is safely stored right on this dashboard under the **Digital Ticket** tab. If your device battery is low, please proceed to any Gate A Help Desk with your ID to print a physical backup pass.`;
        } else if (textLower.includes("access") || textLower.includes("wheelchair")) {
          aiText = `Our stadium is fully optimized for accessibility. When you enable **Wheelchair Tactile Routing** in the Accessibility tab, all maps will adapt to highlight only step-free elevators, wheelchair ramps, and spacious corridors.`;
        } else if (textLower.includes("weather") || textLower.includes("rain")) {
          aiText = `The current weather is **22°C Clear** with light wind. There is a slight chance of light rain forecasted near mid-game, but the retractable canopy cover above Section C4 is programmed to slide shut automatically if rain is detected.`;
        } else if (textLower.includes("crowd") || textLower.includes("level")) {
          aiText = `The stadium has **79,812 active spectators** today. Concourse C has high density, but Gate A entrances are flowing smoothly at 1.8 meters per second.`;
        } else if (textLower.includes("toilet") || textLower.includes("restroom")) {
          aiText = `There are high-capacity, step-free restrooms located immediately behind **Block C4** on the level 2 concourse. They are currently clear and have no wait time.`;
        } else if (textLower.includes("taxi")) {
          aiText = `Dedicated taxi dispatch and rideshare pick-up areas are situated outside the **North Gate**, adjacent to the Zone A parking loops. Shuttles are available.`;
        } else if (textLower.includes("metro") || textLower.includes("train")) {
          aiText = `The **Stadium Metro Station** is located right outside Gate A (a short 5-minute walk). Metro trains are operating at high frequency, running every 2 minutes post-match.`;
        } else if (textLower.includes("exit") || textLower.includes("leave")) {
          aiText = `The fastest exit route from your seat in **Block C4** is through the **North-West Turnstiles** near Gate A, which leads directly to the Metro station and Zone D shuttle loops.`;
        }
      }

      setChatMessages((prev) => [...prev, { sender: "ai", text: aiText }]);
    } catch (err) {
      setChatMessages((prev) => [...prev, { sender: "ai", text: "I'm having a small connection issue with the stadium database, but I can tell you that Gate A is fully open and parking Zone D is recommended!" }]);
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <div className="min-h-screen text-white relative font-sans">
      
      {/* Main Content — Full Width (no sidebar) */}
      <div className="space-y-6 p-4 md:p-6">


          {/* DYNAMIC HEADER DISPLAY */}
          <div className="glass-panel rounded-2xl p-5 relative overflow-hidden shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#0066FF]/5 rounded-full blur-3xl pointer-events-none" />
            <div className="space-y-1">
              <span className="text-[#00F5FF] font-mono text-[9px] font-bold uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                SSOS fan interface online
              </span>
              <h2 className="text-xl font-sans font-black tracking-tight text-white uppercase leading-none">
                {activeTab === "home" && `Welcome Back, ${profile.name.split(" ")[0]}!`}
                {activeTab === "ticket" && "Digital Ticket Pass"}
                {activeTab === "food" && "Food & Commemoratives"}
                {activeTab === "parking" && "Parking & Transit Map"}
                {activeTab === "facilities" && "Facility Directory"}
                {activeTab === "accessibility" && "Accessibility Command"}
                {activeTab === "emergency" && "Emergency Beacon SOS"}
                {activeTab === "notifications" && "Live Matchday Telemetry"}
                {activeTab === "profile" && "Your Spectator Profile"}
              </h2>
              <p className="text-xs text-white/50 font-mono uppercase tracking-widest pt-0.5">
                {activeTab === "home" && `MATCHDAY GUEST AT ROW 12, SEAT 18`}
                {activeTab === "ticket" && "FIFA SECURE SHIELD DIGITAL CODES"}
                {activeTab === "food" && "PRE-ORDER PASSED CONCESSIONS AND WAITING VECTORS"}
                {activeTab === "parking" && "REAL-TIME SPACE OCCUPANCY FLOWS"}
                {activeTab === "facilities" && "RESTROOMS, METROS, TAXIS, AND MULTI-FAITH PRAYER AREAS"}
                {activeTab === "accessibility" && "NEURAL ASSISTIVE TRACKS AND AUDIO GUIDES"}
                {activeTab === "emergency" && "DIRECT GEOLOCATION RESCUE DISPATCH MODULE"}
                {activeTab === "notifications" && "STADIUM EVENT AND SAFETY BROADCAST LOG"}
                {activeTab === "profile" && "FIFA WORLD CUP REGISTRY DETAILS"}
              </p>
            </div>

            {/* Live Ticking Countdown block */}
            <div className="bg-white/5 border border-white/10 rounded-xl p-3 flex items-center gap-3.5 shadow-inner">
              <Clock className="w-5 h-5 text-cyan-400 animate-pulse" />
              <div className="font-mono text-xs">
                <span className="text-[9px] text-white/40 block uppercase tracking-wider font-bold">Argentina vs France Kickoff</span>
                <span className="font-black text-white tracking-wider text-sm">
                  {timeLeft.hrs.toString().padStart(2, "0")}h : {timeLeft.mins.toString().padStart(2, "0")}m : {timeLeft.secs.toString().padStart(2, "0")}s
                </span>
              </div>
            </div>
          </div>

          {emergencyActive && (
            <div className="bg-rose-500/15 border border-rose-500/30 rounded-2xl p-4 flex gap-3 text-rose-200 text-xs font-mono animate-pulse">
              <ShieldAlert className="w-6 h-6 text-rose-400 shrink-0" />
              <div>
                <span className="font-black text-rose-400 block mb-1">⚠️ SOS EMERGENCY LOCK ACTIVE</span>
                {emergencyMessage}
              </div>
            </div>
          )}

          {/* DYNAMIC SCREEN RENDERING */}
          <div className="space-y-6">
            
            {/* 1. HOME TAB */}
            {activeTab === "home" && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                {/* Intro Card */}
                <div className="md:col-span-8 space-y-6">
                  <div className="bg-gradient-to-br from-[#081321] to-[#05070C] border border-white/10 rounded-2xl p-5 md:p-6 relative overflow-hidden shadow-2xl">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
                    <span className="text-[10px] font-mono text-[#00F5FF] font-black uppercase tracking-widest">
                      🏆 World Cup 2026 Opening Match
                    </span>
                    <h3 className="font-sans font-black text-xl md:text-2xl text-white mt-1 leading-tight">
                      Today's Match: Argentina vs. France
                    </h3>
                    <p className="text-xs text-white/60 leading-relaxed mt-2.5">
                      Stadium gates are 100% open. Tactile assistance shuttles are dispatching continuously. The retractable roof is open. Use the bottom right chat bubble anytime to converse with our Stadium AI for real-time guidance.
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-5">
                      <button
                        onClick={() => setActiveTab("ticket")}
                        className="py-2.5 bg-[#0066FF] hover:bg-blue-600 border border-white/10 text-white rounded-xl text-xs font-mono font-bold uppercase transition"
                      >
                        🎫 Show Ticket
                      </button>
                      <button
                        onClick={() => setActiveTab("facilities")}
                        className="py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-xl text-xs font-mono font-bold uppercase transition"
                      >
                        🗺️ Find Prayer Room
                      </button>
                      <button
                        onClick={() => setIsChatOpen(true)}
                        className="col-span-2 sm:col-span-1 py-2.5 bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs font-mono font-bold uppercase transition"
                      >
                        💬 Chat Stadium AI
                      </button>
                    </div>
                  </div>

                  {/* Active Ingress metrics */}
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {[
                      { label: "SPECTATORS", val: "79,812", desc: "99.7% Capacity", icon: "👥" },
                      { label: "AI SYSTEMS", val: "ONLINE", desc: "Gemini Node Active", icon: "🧠", accent: "text-emerald-400" },
                      { label: "WEATHER", val: "22°C Clear", desc: "Wind 4km/h N", icon: "☀️" },
                    ].map((st, idx) => (
                      <div key={idx} className="glass-panel rounded-2xl p-4 shadow-xl border border-white/5 relative">
                        <span className="text-lg block mb-1">{st.icon}</span>
                        <div className="text-[9px] font-mono text-white/40 uppercase tracking-widest font-bold">{st.label}</div>
                        <div className={`text-base font-black font-sans mt-1 ${st.accent || "text-white"}`}>{st.val}</div>
                        <div className="text-[10px] font-mono text-white/50 mt-0.5">{st.desc}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Digital Twin Seat Preview */}
                <div className="md:col-span-4 h-[330px]">
                  <DigitalTwin mode="navigation" selectedSection="Sec_C" />
                </div>
              </div>
            )}

            {/* 1.5. DIGITAL TWIN TAB */}
            {activeTab === "twin" && (
              <div className="space-y-6">
                <div className="glass-panel rounded-2xl p-5 relative overflow-hidden shadow-2xl">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
                  <h3 className="text-sm font-mono uppercase tracking-wider text-white/40 mb-3.5 flex items-center gap-1.5">
                    <Map className="w-4 h-4 text-[#00F5FF]" />
                    <span>3D Digital Twin Navigation</span>
                  </h3>
                  <p className="text-xs text-white/60 leading-relaxed mb-4">
                    Explore the stadium in high-fidelity 3D. Choose specific stadium blocks to preview view angles, accessibility pathways, and live density streams.
                  </p>
                  <div className="h-[450px] rounded-xl overflow-hidden border border-white/10 relative">
                    <DigitalTwin mode="navigation" selectedSection="Sec_C" />
                  </div>
                </div>
              </div>
            )}

            {/* 2. DIGITAL TICKET (IMPROVED PREMIUM TICKET) */}
            {activeTab === "ticket" && (
              <div className="space-y-4 max-w-2xl mx-auto">
                {/* Sub-tabs for Ticket module */}
                <div className="flex bg-white/5 p-1 rounded-xl border border-white/5 text-xs font-mono mb-4">
                  <button
                    type="button"
                    onClick={() => {
                      setTicketSubTab("book");
                      setBookingStep("select");
                    }}
                    className={`flex-1 py-2 rounded-lg transition text-center cursor-pointer font-bold ${ticketSubTab === "book" ? "bg-[#0066FF] text-white shadow-md shadow-blue-500/10" : "text-white/60 hover:text-white"}`}
                  >
                    🎟️ Book New Ticket
                  </button>
                  <button
                    type="button"
                    onClick={() => setTicketSubTab("view")}
                    className={`flex-1 py-2 rounded-lg transition text-center cursor-pointer font-bold ${ticketSubTab === "view" ? "bg-[#0066FF] text-white shadow-md shadow-blue-500/10" : "text-white/60 hover:text-white"}`}
                  >
                    🎫 View Active Passes ({tickets.length})
                  </button>
                </div>

                {ticketSubTab === "view" ? (
                  <div className="space-y-4">
                    {/* Multi-pass selector if more than 1 ticket exists */}
                    {tickets.length > 1 && (
                      <div className="flex items-center justify-between bg-[#0a1425] border border-white/5 rounded-2xl p-3 font-mono text-[11px] text-white/90">
                        <span className="font-bold text-[#00F5FF]">PASS IDENTIFIER: {activeTicketIndex + 1} OF {tickets.length}</span>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={activeTicketIndex === 0}
                            onClick={() => setActiveTicketIndex(prev => prev - 1)}
                            className="py-1 px-3 bg-white/5 hover:bg-white/10 rounded-lg disabled:opacity-30 cursor-pointer text-[10px] transition"
                          >
                            ◀ Prev
                          </button>
                          <button
                            type="button"
                            disabled={activeTicketIndex === tickets.length - 1}
                            onClick={() => setActiveTicketIndex(prev => prev + 1)}
                            className="py-1 px-3 bg-white/5 hover:bg-white/10 rounded-lg disabled:opacity-30 cursor-pointer text-[10px] transition"
                          >
                            Next ▶
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Main Ticket layout */}
                    <div className="bg-gradient-to-br from-[#0c1322] to-[#040810] border-2 border-dashed border-white/10 hover:border-cyan-500/20 rounded-3xl p-6 md:p-8 relative overflow-hidden shadow-[0_0_50px_rgba(0,102,255,0.15)] transition duration-500">
                      {/* Holographic Glowing Orbs */}
                      <div className="absolute top-[-30%] left-[-30%] w-[80%] h-[80%] bg-[#0066FF]/10 rounded-full blur-[100px] pointer-events-none" />
                      <div className="absolute bottom-[-30%] right-[-30%] w-[80%] h-[80%] bg-[#00F5FF]/10 rounded-full blur-[100px] pointer-events-none" />

                      {/* Ticket Top: FIFA Branding */}
                      <div className="flex justify-between items-start border-b border-white/10 pb-5">
                        <div className="space-y-1">
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-yellow-500/10 border border-yellow-500/25 rounded-full">
                            <span className="text-xs">🏆</span>
                            <span className="text-[8.5px] font-mono font-black text-yellow-500 tracking-wider uppercase">
                              FIFA OFFICIAL ACCESS
                            </span>
                          </div>
                          <h3 className="font-sans font-black text-lg md:text-xl text-white tracking-tighter uppercase leading-none mt-1">
                            World Cup 2026 Ticket
                          </h3>
                          <p className="text-[9.5px] font-mono text-white/50 uppercase tracking-widest">
                            STADIUM SMART OPERATING PASS
                          </p>
                        </div>
                        
                        {/* Status Verified badge */}
                        <div className="flex flex-col items-end">
                          <span className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-mono text-[9.5px] font-bold px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1.5 shadow-lg shadow-emerald-500/5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            {ticketInfo.status}
                          </span>
                          <span className="text-[8.5px] font-mono text-white/30 mt-1">ID: {ticketInfo.id}</span>
                        </div>
                      </div>

                      {/* Ticket Middle: Photo & Match Details */}
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 py-6 border-b border-white/10 border-dashed items-center">
                        
                        {/* Photo Avatar block */}
                        <div className="md:col-span-4 flex flex-col items-center text-center">
                          <div className="w-24 h-24 rounded-full border-4 border-cyan-500/30 overflow-hidden bg-white/10 flex items-center justify-center relative shadow-2xl mb-2 group">
                            <div className="absolute inset-0 bg-gradient-to-tr from-[#0066FF] to-[#00F5FF] opacity-40 group-hover:opacity-60 transition duration-300" />
                            <span className="font-sans font-black text-3xl text-white z-10 select-none">
                              {ticketInfo.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <span className="font-sans font-bold text-xs text-white truncate max-w-full">
                            {ticketInfo.name}
                          </span>
                          <span className="text-[9px] font-mono text-[#00F5FF] font-medium tracking-wider">
                            SPECTATOR PASS • {profile.country} {profile.countryFlag}
                          </span>
                        </div>

                        {/* Match specifics */}
                        <div className="md:col-span-8 space-y-4">
                          <div>
                            <span className="text-[8.5px] font-mono text-white/40 uppercase tracking-widest block font-bold">Fixture Event</span>
                            <span className="font-sans font-black text-base text-white tracking-tight leading-snug">
                              {ticketInfo.match}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <span className="text-[8.5px] font-mono text-white/40 uppercase tracking-widest block">Match Date</span>
                              <span className="font-sans font-bold text-xs text-white">{ticketInfo.date}</span>
                            </div>
                            <div>
                              <span className="text-[8.5px] font-mono text-white/40 uppercase tracking-widest block">Match Time</span>
                              <span className="font-sans font-bold text-xs text-white">{ticketInfo.time}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Ticket Bottom: Seating Details */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-6 border-b border-white/10">
                        {[
                          { label: "GATE ENTRANCE", val: ticketInfo.gate, color: "text-[#00F5FF]" },
                          { label: "SECTION STAND", val: ticketInfo.section, color: "text-white" },
                          { label: "ROW LEVEL", val: ticketInfo.row, color: "text-white" },
                          { label: "SEAT NUMBER", val: ticketInfo.seat, color: "text-white" },
                        ].map((st, idx) => (
                          <div key={idx} className="bg-white/5 border border-white/5 rounded-xl p-3 text-center">
                            <span className="block text-[8px] font-mono text-white/40 uppercase tracking-widest font-bold">{st.label}</span>
                            <span className={`font-sans font-extrabold text-xs mt-1 block truncate ${st.color}`}>{st.val}</span>
                          </div>
                        ))}
                      </div>

                      {/* Payment & Security Info */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-5 border-b border-white/10 text-xs">
                        <div className="space-y-1.5 font-mono text-[11px] text-white/60">
                          <span className="text-[8px] text-white/40 block font-bold uppercase tracking-wider">Payment Metadata</span>
                          <p>Status: <span className="text-emerald-400 font-bold">PAID</span></p>
                          <p>Method: <span className="text-white">{ticketInfo.paymentMethod}</span></p>
                          <p>Transaction ID: <span className="text-cyan-400">{ticketInfo.transactionId}</span></p>
                          <p>Purchase Date: <span className="text-white/85">{ticketInfo.purchaseDate}</span></p>
                        </div>
                        <div className="space-y-1.5 font-mono text-[11px] text-white/60">
                          <span className="text-[8px] text-white/40 block font-bold uppercase tracking-wider">Security & Emergencies</span>
                          <p>Nearest Medical: <span className="text-white font-bold">{ticketInfo.nearestMedical}</span></p>
                          <p>Emergency Line: <span className="text-white font-bold">{ticketInfo.emergencyContact}</span></p>
                          <p>Assistance: <span className="text-yellow-400">Tactile Guidance On</span></p>
                          <p>Favorite Team: <span className="text-[#00F5FF] font-bold">{ticketInfo.favoriteTeam}</span></p>
                        </div>
                      </div>

                      {/* Entry PIN & QR Code */}
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-5">
                        <div className="space-y-2 text-center sm:text-left">
                          <div className="flex items-center justify-center sm:justify-start gap-1.5 text-xs text-white/60 font-mono">
                            <Compass className="w-3.5 h-3.5 text-cyan-400" />
                            <span>Entrance: <strong className="text-white">{ticketInfo.entrance}</strong></span>
                          </div>
                          
                          {/* 4-Digit Entry PIN */}
                          <div className="bg-white/5 border border-white/5 p-3 rounded-xl inline-block text-center sm:text-left">
                            <span className="block text-[7.5px] font-mono text-[#00F5FF] uppercase font-bold tracking-wider mb-0.5">SECURE 4-DIGIT ENTRY PIN</span>
                            <span className="text-xl font-mono font-black text-white tracking-[0.25em]">{ticketInfo.entryPin}</span>
                          </div>
                          
                          <div className="text-[9px] font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg block border border-emerald-500/15">
                            ✓ Verified Matchday Active
                          </div>
                        </div>

                        <div className="flex flex-col items-center gap-1.5 shrink-0">
                          <div className="bg-white p-2 rounded-xl shadow-2xl border border-white/10 flex items-center justify-center">
                            {qrCodeDataUrl ? (
                              <img src={qrCodeDataUrl} alt="Ticket QR Code" className="w-24 h-24" />
                            ) : (
                              <div className="w-24 h-24 bg-white/10 animate-pulse rounded-lg" />
                            )}
                          </div>
                          {qrCodeDataUrl && (
                            <a
                              href={qrCodeDataUrl}
                              download={`FIFA_Ticket_QR_${ticketInfo.name.replace(/\s+/g, "_")}.png`}
                              className="text-[9.5px] font-mono text-cyan-400 hover:text-white underline cursor-pointer hover:font-bold transition"
                            >
                              Download QR Pass
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* BOOK NEW TICKET FORM WITH PAYMENT SIMULATION */
                  <div className="bg-gradient-to-br from-[#0c1322] to-[#040810] border border-white/10 rounded-3xl p-6 md:p-8 relative overflow-hidden shadow-2xl animate-fade-in">
                    <h3 className="text-sm font-mono uppercase tracking-wider text-[#00F5FF] mb-4 flex items-center gap-2 border-b border-white/5 pb-2">
                      <span>🏆 FIFA World Cup 2026 Ticket Agent</span>
                    </h3>

                    {bookingStep === "select" && (
                      <form onSubmit={handlePurchaseTicket} className="space-y-4 text-left">
                        <div className="space-y-1">
                          <label className="block text-[8px] font-mono uppercase text-white/40 font-bold">Select Fixture Match</label>
                          <select
                            value={selectedMatch}
                            onChange={(e) => setSelectedMatch(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 focus:border-[#00F5FF]/50 focus:ring-1 focus:ring-[#00F5FF]/30 rounded-lg p-2.5 text-xs text-white outline-none"
                          >
                            <option value="Argentina vs France" className="bg-[#0b1322]">Argentina vs France (Opening Match) - July 12, 2026</option>
                            <option value="USA vs England" className="bg-[#0b1322]">USA vs England (Group Stage) - July 15, 2026</option>
                            <option value="Brazil vs Germany" className="bg-[#0b1322]">Brazil vs Germany (Quarter-Final) - July 18, 2026</option>
                          </select>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="block text-[8px] font-mono uppercase text-white/40 font-bold">Seat Category</label>
                            <select
                              value={selectedCategory}
                              onChange={(e) => setSelectedCategory(e.target.value)}
                              className="w-full bg-white/5 border border-white/10 focus:border-[#00F5FF]/50 focus:ring-1 focus:ring-[#00F5FF]/30 rounded-lg p-2.5 text-xs text-white outline-none"
                            >
                              <option value="Category 1 Premium" className="bg-[#0b1322]">Category 1 Premium ($250)</option>
                              <option value="Category 2 General" className="bg-[#0b1322]">Category 2 General ($150)</option>
                              <option value="Category 3 Economy" className="bg-[#0b1322]">Category 3 Economy ($80)</option>
                            </select>
                          </div>

                          <div className="space-y-1">
                            <label className="block text-[8px] font-mono uppercase text-white/40 font-bold">Quantity (Max 4)</label>
                            <input
                              type="number"
                              min={1}
                              max={4}
                              value={selectedQuantity}
                              onChange={(e) => setSelectedQuantity(parseInt(e.target.value) || 1)}
                              className="w-full bg-white/5 border border-white/10 focus:border-[#00F5FF]/50 focus:ring-1 focus:ring-[#00F5FF]/30 rounded-lg p-2.5 text-xs text-white outline-none font-mono"
                            />
                          </div>
                        </div>

                        <div className="bg-black/30 border border-white/5 rounded-xl p-3 text-center space-y-1">
                          <span className="text-[8px] font-mono text-white/40 block">ESTIMATED TOTAL PRICE</span>
                          <span className="text-lg font-mono font-black text-[#00F5FF]">
                            ${(selectedCategory === "Category 1 Premium" ? 250 : selectedCategory === "Category 2 General" ? 150 : 80) * selectedQuantity}
                          </span>
                        </div>

                        <button
                          type="submit"
                          className="w-full py-2.5 bg-[#0066FF] hover:bg-blue-600 border border-white/10 text-white font-black text-xs font-mono uppercase rounded-xl transition cursor-pointer flex items-center justify-center gap-2"
                        >
                          <span>Proceed to Secure Checkout</span>
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </form>
                    )}

                    {bookingStep === "payment" && (
                      <form onSubmit={handlePurchaseTicket} className="space-y-4 text-left">
                        <div className="text-center space-y-1">
                          <span className="text-[9px] font-mono text-yellow-500 font-bold block uppercase tracking-wider">🔒 SSOS SSL SECURED PORTAL</span>
                          <h4 className="text-white font-bold text-xs uppercase">Choose Payment Provider</h4>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          {[
                            { id: "UPI", name: "UPI Auto-Pay", desc: "Instant Verification" },
                            { id: "Card", name: "Credit/Debit Card", desc: "Visa / MasterCard" },
                            { id: "Wallet", name: "SSOS Smart Wallet", desc: "Fast Token Check" },
                            { id: "NetBanking", name: "Net Banking", desc: "Direct Bank Transfer" },
                          ].map((pay) => (
                            <button
                              key={pay.id}
                              type="button"
                              onClick={() => setSelectedPayment(pay.id)}
                              className={`p-3 rounded-xl border text-left cursor-pointer transition flex flex-col ${selectedPayment === pay.id ? "bg-[#0066FF]/15 border-[#00F5FF] text-white" : "bg-white/5 border-white/10 text-white/70 hover:bg-white/10"}`}
                            >
                              <span className="text-xs font-bold font-mono">{pay.name}</span>
                              <span className="text-[8px] text-white/40 font-mono mt-0.5">{pay.desc}</span>
                            </button>
                          ))}
                        </div>

                        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3 text-center space-y-0.5">
                          <span className="text-[8px] font-mono text-emerald-400 uppercase font-bold tracking-wider">Demo Simulation Mode</span>
                          <p className="text-[10px] text-white/75">Press the confirmation button below to trigger our simulated billing system. This will generate a cryptographic pass instantly.</p>
                        </div>

                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setBookingStep("select")}
                            className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 text-white text-xs font-mono font-bold uppercase rounded-xl border border-white/10 transition cursor-pointer"
                          >
                            Back
                          </button>
                          <button
                            type="submit"
                            className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs font-mono uppercase rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5"
                          >
                            <span>Simulate Payment ✓</span>
                          </button>
                        </div>
                      </form>
                    )}

                    {bookingStep === "success" && newlyCreatedTicket && (
                      <div className="text-center py-4 space-y-4 animate-fade-in">
                        <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 text-2xl mx-auto">
                          ✓
                        </div>
                        <div className="space-y-1">
                          <h4 className="text-white font-black uppercase text-sm font-sans">Payment Successful!</h4>
                          <p className="text-emerald-400 text-[10px] font-mono tracking-widest uppercase">FIFA ORDER ID: {newlyCreatedTicket.transactionId}</p>
                        </div>
                        <div className="bg-black/40 border border-white/5 rounded-xl p-3 text-center space-y-1.5 font-mono text-xs text-white/80 max-w-xs mx-auto">
                          <p className="text-[8px] text-[#00F5FF] font-bold uppercase tracking-wider">YOUR ENTRY PIN</p>
                          <p className="text-2xl font-black text-white tracking-[0.25em]">{newlyCreatedTicket.entryPin}</p>
                          <p className="text-[7.5px] text-white/40">Provide this Entry PIN or the generated QR Code at the gate scanner to gain admission.</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setTicketSubTab("view")}
                          className="px-6 py-2 bg-[#0066FF] hover:bg-blue-600 border border-white/10 text-white rounded-xl text-xs font-mono font-bold uppercase transition cursor-pointer"
                        >
                          View Pass in Wallet
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* 3. FOOD & MERCH TAB */}
            {activeTab === "food" && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-mono uppercase tracking-wider text-white/40 mb-3.5 flex items-center gap-1.5">
                    <Coffee className="w-4 h-4 text-cyan-400" />
                    <span>Concessions Fast Order Pass</span>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {foodStands.map((stand, i) => (
                      <div key={i} className="bg-[#0b1322] border border-white/10 hover:border-cyan-400/35 rounded-2xl p-4 flex justify-between items-center transition duration-200 shadow-lg">
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-sans font-bold text-sm text-white">{stand.name}</h4>
                            {stand.highlight === "AI Recommended" && (
                              <span className="bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 font-mono text-[8px] font-black px-1.5 py-0.5 rounded">
                                AI RECOMMENDED
                              </span>
                            )}
                          </div>
                          <div className="flex gap-3 text-[11px] text-white/50 font-mono mt-1.5">
                            <span>🕒 {stand.wait}</span>
                            <span>•</span>
                            <span>📍 {stand.dist}</span>
                            <span>•</span>
                            <span>⭐ {stand.rating}</span>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            setFoodCart([...foodCart, stand.name]);
                            alert(`Priority Order Pass generated for ${stand.name}. Access pass added to digital wallet!`);
                          }}
                          className="px-3 py-1.5 bg-[#0066FF] hover:bg-blue-600 border border-white/10 rounded-xl text-[10.5px] font-mono text-white font-bold cursor-pointer transition shadow-lg shadow-blue-500/10"
                        >
                          Order Pass
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-mono uppercase tracking-wider text-white/40 mb-3.5 flex items-center gap-1.5">
                    <ShoppingBag className="w-4 h-4 text-cyan-400" />
                    <span>Official FIFA 2026 Merchandise Pre-Orders</span>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {merchItems.map((item) => (
                      <div key={item.id} className="bg-[#0b1322] border border-white/10 rounded-2xl p-4 text-center shadow-lg hover:border-cyan-500/20 transition">
                        <div className="text-4xl mb-2.5">{item.img}</div>
                        <h4 className="font-sans font-bold text-xs text-white">{item.name}</h4>
                        <div className="flex justify-between items-center mt-4 border-t border-white/5 pt-3.5 text-xs font-mono text-white/50">
                          <span>SIZE: {item.size}</span>
                          <span className="text-[#00F5FF] font-black">{item.price}</span>
                        </div>
                        <button
                          onClick={() => alert(`Pre-order secure reservation logged for ${item.name}. Ready for pick-up at Gate A merchandising loops.`)}
                          className="w-full mt-3.5 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-[10px] font-mono font-bold uppercase tracking-wider text-white cursor-pointer transition"
                        >
                          Secure Reserve
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 4. PARKING TAB */}
            {activeTab === "parking" && (
              <div className="space-y-6">
                <div className="bg-gradient-to-br from-[#0c1322] to-[#050912] border border-white/10 rounded-2xl p-5 md:p-6 shadow-xl">
                  <h3 className="text-sm font-mono uppercase tracking-wider text-white/40 mb-3.5 flex items-center gap-1.5">
                    <Car className="w-4 h-4 text-cyan-400" />
                    <span>Real-time Parking Space Occupancy</span>
                  </h3>
                  <p className="text-xs text-white/60 leading-relaxed mb-4">
                    We suggest parking in **Zone D** or **Zone E**. Free high-speed electric shuttles depart every 3 minutes directly to Gate A entrances.
                  </p>
                  
                  <div className="space-y-3">
                    {parkingZones.map((zone) => (
                      <div key={zone.id} className="bg-black/25 border border-white/5 rounded-xl p-3.5 flex justify-between items-center">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center font-mono font-bold text-[#00F5FF]">
                            P
                          </div>
                          <div>
                            <h4 className="font-sans font-bold text-xs text-white">{zone.name}</h4>
                            <span className="text-[10px] font-mono text-white/40">{zone.status}</span>
                          </div>
                        </div>
                        <div className="text-right font-mono">
                          <span className={`block text-xs font-extrabold ${zone.color}`}>{zone.rate}</span>
                          <span className="text-[9px] text-white/30 uppercase">Capacity</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 5. FACILITIES TAB */}
            {activeTab === "facilities" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Restrooms */}
                  <div className="bg-[#0b1322] border border-white/10 rounded-2xl p-5 shadow-xl">
                    <h4 className="font-sans font-black text-sm text-white mb-2 uppercase tracking-wide flex items-center gap-2">
                      <span>🚽</span> Step-Free Restrooms
                    </h4>
                    <p className="text-xs text-white/60 leading-relaxed">
                      High-capacity step-free bathrooms are located behind **Block C4** and near **Gate A**. Toggled tactile pathing will lead directly there. Wait time: **0 min**.
                    </p>
                  </div>

                  {/* Public Transport */}
                  <div className="bg-[#0b1322] border border-white/10 rounded-2xl p-5 shadow-xl">
                    <h4 className="font-sans font-black text-sm text-white mb-2 uppercase tracking-wide flex items-center gap-2">
                      <span>🚇</span> Metro & Taxis
                    </h4>
                    <p className="text-xs text-white/60 leading-relaxed">
                      The **Stadium Metro Station** turnstiles are open. High-frequency trains depart every 2 minutes post-match. Taxis are located adjacent to parking Zone A.
                    </p>
                  </div>
                </div>

                {/* Multi-Faith Prayer Rooms */}
                <div className="bg-[#0b1322] border border-white/10 rounded-2xl p-5 shadow-xl">
                  <h3 className="text-sm font-mono uppercase tracking-wider text-white/40 mb-3 flex items-center gap-1.5">
                    <Compass className="w-4 h-4 text-cyan-400" />
                    <span>Multi-Faith Prayer Rooms</span>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {prayerRooms.map((room) => (
                      <div key={room.id} className="bg-black/25 border border-white/5 rounded-xl p-4">
                        <h4 className="font-sans font-bold text-sm text-white">{room.name}</h4>
                        <p className="text-xs text-white/50 font-mono mt-1">{room.loc}</p>
                        <div className="mt-3.5 flex items-center justify-between text-xs font-mono pt-3 border-t border-white/5">
                          <span className="text-white/40">LOAD STATE</span>
                          <span className="text-[#00F5FF] font-black">{room.capacity}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 6. ACCESSIBILITY TAB */}
            {activeTab === "accessibility" && (
              <div className="space-y-6">
                <div className="bg-[#0b1322] border border-white/10 rounded-2xl p-5 md:p-6 shadow-xl space-y-4">
                  <div className="flex gap-3">
                    <Volume2 className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-sans font-extrabold text-sm text-white">Accessibility Integration</h4>
                      <p className="text-xs text-white/60 leading-relaxed mt-1">
                        Configure customized assistive channels. These selections automatically customize your local Digital Twin paths, physical signage directions, and headset streams.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {[
                      { id: "wheelchair", label: "Wheelchair Tactile Routing", desc: "Maps and paths highlight step-free elevators, elevators, and physical ramps." },
                      { id: "audioDesc", label: "Audio Descriptive Commentary", desc: "Streams live game commentaries tailored for visually impaired directly to headphones." },
                      { id: "subtitles", label: "Closed Caption Broadcasts", desc: "Real-time subtitle feeds of all loudspeaker stadium announcements." },
                      { id: "elderly", label: "Elderly Assistance Shuttle", desc: "Priority shuttle pick-up loop access mapping from parking lot loops." },
                    ].map((opt) => (
                      <div key={opt.id} className="bg-black/20 border border-white/5 rounded-xl p-4 flex flex-col justify-between">
                        <div>
                          <h4 className="font-sans font-bold text-xs text-white">{opt.label}</h4>
                          <p className="text-[10px] text-white/50 leading-normal mt-1">{opt.desc}</p>
                        </div>
                        <button
                          onClick={() => {
                            setAccessibilitySettings((prev) => ({
                              ...prev,
                              [opt.id]: !prev[opt.id as keyof typeof prev]
                            }));
                          }}
                          className={`w-full mt-4 py-2 rounded-lg text-xs font-mono font-bold uppercase tracking-wider transition duration-200 cursor-pointer ${
                            accessibilitySettings[opt.id as keyof typeof accessibilitySettings]
                              ? "bg-emerald-600 border border-emerald-400 text-white"
                              : "bg-white/5 hover:bg-white/10 border border-white/10 text-white/70"
                          }`}
                        >
                          {accessibilitySettings[opt.id as keyof typeof accessibilitySettings] ? "ENABLED (✓)" : "ENABLE"}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 7. EMERGENCY SOS TAB */}
            {activeTab === "emergency" && (
              <div className="bg-[#0b1322] border border-white/10 rounded-2xl p-5 md:p-6 shadow-xl text-center space-y-5">
                <div className="mx-auto w-14 h-14 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center animate-pulse">
                  <ShieldAlert className="w-8 h-8 text-rose-500" />
                </div>
                <div className="max-w-md mx-auto space-y-2">
                  <h3 className="font-sans font-black text-lg text-white">EMERGENCY ASSISTANCE SECURE BEACON</h3>
                  <p className="text-xs text-white/50 font-mono leading-relaxed">
                    Triggering this beacon broadcasts your exact coordinates (**Section {ticketInfo.section}, Seat {ticketInfo.seat}**) directly to first responder mobile terminals.
                  </p>
                </div>

                <div className="pt-2">
                  <button
                    onClick={handleTriggerEmergency}
                    className="px-8 py-4 bg-rose-600 hover:bg-rose-700 border border-rose-500 text-white font-mono font-black text-xs uppercase tracking-wider rounded-xl transition duration-300 shadow-xl shadow-rose-600/25 cursor-pointer inline-flex items-center gap-2.5"
                  >
                    <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                    <span>Trigger SOS Beacon</span>
                  </button>
                </div>
              </div>
            )}

            {/* 8. NOTIFICATIONS TAB */}
            {activeTab === "notifications" && (
              <div className="bg-[#0b1322] border border-white/10 rounded-2xl p-5 md:p-6 shadow-xl space-y-4">
                <h3 className="text-sm font-mono uppercase tracking-wider text-white/40 flex items-center gap-1.5 border-b border-white/5 pb-3">
                  <Bell className="w-4 h-4 text-cyan-400 animate-bounce" />
                  <span>Interactive Matchday Log Updates</span>
                </h3>
                
                <div className="space-y-3">
                  {liveAlerts.map((alert, idx) => (
                    <div key={idx} className="bg-black/25 border border-white/5 rounded-xl p-3.5 flex gap-3.5 items-start">
                      <div className="text-xl">
                        {alert.type === "warning" && "⚠️"}
                        {alert.type === "alert" && "🌡️"}
                        {alert.type === "success" && "👶"}
                        {alert.type === "info" && "📢"}
                      </div>
                      <div className="space-y-0.5 flex-1">
                        <div className="flex justify-between items-center">
                          <h4 className="font-sans font-bold text-xs text-white">{alert.title}</h4>
                          <span className="text-[9px] font-mono text-cyan-400">{alert.time}</span>
                        </div>
                        <p className="text-xs text-white/60 leading-relaxed font-mono">{alert.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 9. SPECTATOR PROFILE TAB */}
            {activeTab === "profile" && (
              <div className="bg-[#0b1322] border border-white/10 rounded-2xl p-5 md:p-6 shadow-xl max-w-xl mx-auto space-y-5">
                <div className="flex flex-col items-center text-center pb-4 border-b border-white/5">
                  <div className="w-20 h-20 rounded-full border-4 border-cyan-500/20 overflow-hidden bg-white/10 flex items-center justify-center relative shadow-xl mb-3">
                    <div className="absolute inset-0 bg-gradient-to-tr from-[#0066FF] to-[#00F5FF] opacity-40" />
                    <span className="font-sans font-black text-2xl text-white z-10">{profile.name.charAt(0).toUpperCase()}</span>
                  </div>
                  <h3 className="font-sans font-extrabold text-base text-white">{profile.name}</h3>
                  <span className="text-xs text-[#00F5FF] font-mono mt-0.5">{profile.email}</span>
                </div>

                <div className="space-y-3 text-xs font-mono">
                  <div className="flex justify-between py-2 border-b border-white/5">
                    <span className="text-white/40">Country Origin</span>
                    <span className="font-bold text-white flex items-center gap-1">
                      {profile.country} {profile.countryFlag}
                    </span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-white/5">
                    <span className="text-white/40">Favorite Team</span>
                    <span className="font-bold text-white">{profile.favoriteTeam}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-white/5">
                    <span className="text-white/40">Selected Language</span>
                    <span className="font-bold text-white">{profile.language}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-white/5">
                    <span className="text-white/40">Seating Coordinates</span>
                    <span className="font-bold text-white">Section {ticketInfo.section}, Seat {ticketInfo.seat}</span>
                  </div>
                  <div className="py-2">
                    <span className="text-white/40 block mb-2">Registered Special Needs</span>
                    <div className="flex flex-wrap gap-1.5">
                      {profile.accessibilityNeeds.length > 0 ? (
                        profile.accessibilityNeeds.map((need, i) => (
                          <span key={i} className="bg-cyan-500/10 border border-cyan-500/25 text-cyan-300 px-2 py-0.5 rounded text-[10px] font-bold">
                            ✓ {need}
                          </span>
                        ))
                      ) : (
                        <span className="text-white/30 text-[10px]">None Declared</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
  );
}
