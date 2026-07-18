import React, { useState, useEffect, useRef } from "react";
import { 
  motion, 
  AnimatePresence, 
  useScroll, 
  useSpring,
  useTransform
} from "motion/react";
import { 
  Shield, Bell, Languages, ChevronRight, Sparkles, Cpu, 
  Database, Activity, ShieldAlert, Zap, Globe, Compass, 
  Navigation, Flame, MessageSquare, Terminal, Eye, Volume2, HelpCircle, ArrowRight
} from "lucide-react";

// Intersection Observer Counting Number Component
function CountingNumber({ value, suffix = "", duration = 1200 }: { value: number; suffix?: string; duration?: number }) {
  const [count, setCount] = useState(0);
  const elementRef = useRef<HTMLSpanElement>(null);
  
  useEffect(() => {
    let observer: IntersectionObserver;
    let startTimestamp: number | null = null;
    let animationFrameId: number;
    
    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      setCount(Math.floor(progress * value));
      if (progress < 1) {
        animationFrameId = window.requestAnimationFrame(step);
      }
    };
    
    if (elementRef.current) {
      observer = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          animationFrameId = window.requestAnimationFrame(step);
          observer.disconnect();
        }
      }, { threshold: 0.1 });
      observer.observe(elementRef.current);
    }
    
    return () => {
      if (observer) observer.disconnect();
      if (animationFrameId) window.cancelAnimationFrame(animationFrameId);
    };
  }, [value, duration]);
  
  return <span ref={elementRef}>{count.toLocaleString()}{suffix}</span>;
}

interface LandingPageProps {
  onOpenLogin: (tab: "register" | "staff") => void;
  activeLang: string;
  onLangChange: (lang: string) => void;
}

export default function LandingPage({ onOpenLogin, activeLang, onLangChange }: LandingPageProps) {
  const [scrolled, setScrolled] = useState(false);
  const [activeStadiumSection, setActiveStadiumSection] = useState<string | null>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  // Responsive tracker for slider visibility
  const [width, setWidth] = useState(typeof window !== "undefined" ? window.innerWidth : 1200);
  useEffect(() => {
    const handleResize = () => setWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const visibleCards = width >= 1024 ? 3 : width >= 640 ? 2 : 1;
  const maxIndex = 10 - visibleCards;
  const [archIndex, setArchIndex] = useState(0);
  const autoplayTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isHoveredRef = useRef(false);

  const resetAutoplayTimer = () => {
    if (autoplayTimerRef.current) {
      clearTimeout(autoplayTimerRef.current);
    }
    if (isHoveredRef.current) return;
    autoplayTimerRef.current = setTimeout(() => {
      setArchIndex((prev) => (prev < maxIndex ? prev + 1 : 0));
      resetAutoplayTimer();
    }, 4000);
  };

  useEffect(() => {
    resetAutoplayTimer();
    return () => {
      if (autoplayTimerRef.current) {
        clearTimeout(autoplayTimerRef.current);
      }
    };
  }, [maxIndex]);

  const handleManualAction = (actionFn: () => void) => {
    actionFn();
    if (autoplayTimerRef.current) {
      clearTimeout(autoplayTimerRef.current);
    }
    autoplayTimerRef.current = setTimeout(() => {
      resetAutoplayTimer();
    }, 5000);
  };

  const handleArchPrev = () => {
    handleManualAction(() => {
      setArchIndex((prev) => (prev > 0 ? prev - 1 : maxIndex));
    });
  };

  const handleArchNext = () => {
    handleManualAction(() => {
      setArchIndex((prev) => (prev < maxIndex ? prev + 1 : 0));
    });
  };

  const handleArchDragEnd = (event: any, info: any) => {
    if (info.offset.x < -40) {
      handleManualAction(() => {
        setArchIndex((prev) => (prev < maxIndex ? prev + 1 : 0));
      });
    } else if (info.offset.x > 40) {
      handleManualAction(() => {
        setArchIndex((prev) => (prev > 0 ? prev - 1 : maxIndex));
      });
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        handleManualAction(() => {
          setArchIndex((prev) => (prev > 0 ? prev - 1 : maxIndex));
        });
      } else if (e.key === "ArrowRight") {
        handleManualAction(() => {
          setArchIndex((prev) => (prev < maxIndex ? prev + 1 : 0));
        });
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [maxIndex]);
  
  // Track scroll for progress bar
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  // Background parallax offset
  const yParallax = useTransform(scrollYProgress, [0, 1], [0, -150]);

  // Handle header glass state on scroll
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 40) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Track cursor position for subtle glass reflection effect
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth - 0.5) * 20,
        y: (e.clientY / window.innerHeight - 0.5) * 20,
      });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Active stadium mock details
  const stadiumDetails: Record<string, { title: string; fans: string; density: string; status: string; temp: string }> = {
    north: { title: "North Deck (Block A-D)", fans: "18,400 Fans", density: "Nominal (1.2m/s)", status: "Optimal Ingress", temp: "22.5°C" },
    east: { title: "East Stand (Block E-H)", fans: "21,100 Fans", density: "Moderate (0.9m/s)", status: "Active Watch", temp: "23.0°C" },
    south: { title: "South Deck (Block I-L)", fans: "19,850 Fans", density: "Nominal (1.4m/s)", status: "Optimal Ingress", temp: "22.0°C" },
    west: { title: "West Stand (Block M-P)", fans: "20,462 Fans", density: "High Density (0.5m/s)", status: "Rerouting Active", temp: "23.2°C" },
    pitch: { title: "Field & Operational Center", fans: "Direct Team Access", density: "No Congestion", status: "Match Live", temp: "21.8°C" },
  };

  return (
    <div className="bg-[#030712] text-white overflow-hidden selection:bg-cyan-500/30 selection:text-white relative">
      
      {/* Custom Styles for Background Loop and Shimmer Animations */}
      <style>{`
        @keyframes drift {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.15); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        @keyframes float-ball {
          0% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-15px) rotate(180deg); }
          100% { transform: translateY(0px) rotate(360deg); }
        }
        @keyframes shimmer-text {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes flow-line {
          to {
            stroke-dashoffset: -40;
          }
        }
        .animate-drift-slow-blue {
          animation: drift 25s infinite ease-in-out;
        }
        .animate-drift-slow-cyan {
          animation: drift 30s infinite ease-in-out 3s;
        }
        .animate-drift-slow-emerald {
          animation: drift 35s infinite ease-in-out 6s;
        }
        .animate-ball-spin {
          animation: float-ball 12s infinite ease-in-out;
        }
        .shimmer-headline {
          background-size: 200% auto;
          animation: shimmer-text 6s linear infinite;
        }
        .flow-dash {
          stroke-dasharray: 8, 4;
          animation: flow-line 2s linear infinite;
        }
      `}</style>

      {/* SCROLL PROGRESS INDICATOR */}
      <motion.div 
        className="fixed top-[0px] left-0 right-0 h-[3px] bg-gradient-to-r from-[#0066FF] via-[#00F5FF] to-emerald-400 z-50 origin-left"
        style={{ scaleX }}
      />

      {/* DYNAMIC BACKGROUND GRADIENT BLOBS */}
      <motion.div 
        className="absolute inset-0 z-0 pointer-events-none overflow-hidden"
        style={{ y: yParallax }}
      >
        {/* Blue Blob */}
        <div className="absolute top-[-10%] left-[-10%] w-[60vw] h-[60vw] bg-[#0066FF]/12 rounded-full blur-[140px] animate-drift-slow-blue" />
        {/* Cyan Blob */}
        <div className="absolute top-[35%] right-[-10%] w-[55vw] h-[55vw] bg-[#00F5FF]/8 rounded-full blur-[130px] animate-drift-slow-cyan" />
        {/* Emerald Blob */}
        <div className="absolute bottom-[-10%] left-[10%] w-[50vw] h-[50vw] bg-[#10B981]/4 rounded-full blur-[120px] animate-drift-slow-emerald" />
      </motion.div>

      {/* Removed Duplicate Navigation Bar - Unified Header is in App.tsx */}

      {/* HERO SECTION */}
      <section id="hero" className="relative pt-32 pb-24 md:pt-40 md:pb-32 px-6 md:px-12 max-w-7xl mx-auto z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left Side Content */}
        <div className="lg:col-span-7 space-y-6 text-left">
          {/* FIFA Badge */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 bg-[#10B981]/10 border border-[#10B981]/25 text-[#10B981] rounded-full px-4 py-1.5 shadow-xl"
          >
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10B981] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#10B981]"></span>
            </span>
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest leading-none">
              FIFA WORLD CUP 2026 • AI ENGINE LINK ACTIVE
            </span>
          </motion.div>

          {/* Display Heading line by line */}
          <div className="space-y-2">
            <h1 className="font-sans font-black text-4xl sm:text-6xl xl:text-7xl tracking-tight leading-[1.05] uppercase">
              <motion.span 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.1 }}
                className="block text-white"
              >
                Smart Stadium
              </motion.span>
              <motion.span 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="block bg-gradient-to-r from-[#0066FF] via-[#00F5FF] to-cyan-300 bg-clip-text text-transparent shimmer-headline"
              >
                Operating System
              </motion.span>
            </h1>
          </div>

          {/* Subtitle */}
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="font-sans text-white/60 text-base md:text-lg max-w-2xl leading-relaxed"
          >
            The world's most advanced tactical platform for stadium flow, real-time safety, dynamic translation, and spectator orchestration. FIFA certified and integrated with Gemini cognitive decision models.
          </motion.p>

          {/* Buttons */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex flex-col sm:flex-row items-center gap-4 pt-3"
          >
            <button
              onClick={() => onOpenLogin("register")}
              className="w-full sm:w-auto px-7 py-4 bg-[#0066FF] hover:bg-blue-600 border border-white/10 text-white font-bold text-xs uppercase tracking-wider rounded-2xl transition duration-300 shadow-xl shadow-blue-500/20 flex items-center justify-center gap-2 cursor-pointer hover:scale-[1.03] active:scale-[0.98]"
            >
              <Sparkles className="w-4 h-4 text-cyan-300" />
              <span>Launch Matchday Hub</span>
              <ChevronRight className="w-4.5 h-4.5 text-white/80" />
            </button>
            
            <a
              href="#about"
              className="w-full sm:w-auto px-7 py-4 bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-mono font-bold uppercase tracking-wider rounded-2xl transition duration-300 text-center flex items-center justify-center gap-2 hover:scale-[1.03] active:scale-[0.98]"
            >
              <span>Explore Platforms</span>
            </a>
          </motion.div>
        </div>

        {/* Right Side Illustration & Interactive Metrics */}
        <div className="lg:col-span-5 relative flex items-center justify-center">
          {/* Subtle breathing glow behind */}
          <div className="absolute w-72 h-72 rounded-full bg-cyan-500/10 blur-[80px] pointer-events-none animate-pulse" />
          
          {/* Main Visual Container */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative z-10 w-full max-w-[420px]"
          >
            {/* Animated Rotating FIFA Football */}
            <div className="absolute top-[-30px] right-[-20px] z-30 pointer-events-none w-14 h-14 bg-[#071324] border border-white/10 rounded-full flex items-center justify-center shadow-2xl overflow-hidden animate-ball-spin">
              <svg className="w-10 h-10 text-cyan-300 opacity-90" viewBox="0 0 512 512" fill="currentColor">
                <path d="M256 0a256 256 0 100 512 256 256 0 000-512zm103 89c6-1 12-2 18-2l-11 41-38 2-6-33 37-8zm-155 0l37 8 37 8-6 33-38-2-11-41c6 0 12 1 18 2zM91 153l37 25 15 37-29 27-29-28 6-61zm53 259l-11-41 15-37 38 12-6 38-36 28zm103 11a110 110 0 01-18-2l-11-41 38-12 38 12-11 41a110 110 0 01-18 2zm119-11l-36-28-6-38 38-12 15 37-11 41zm55-121l-29 28-29-27 15-37 37-25 6 61zM116 237l33 24v38l-38 11-23-37 28-36zm140 33l-33-24 33-24 33 24-33 24zm140-33l28 36-23 37-38-11v-38l33-24z"/>
              </svg>
            </div>

            {/* Stadium Visual Deck (Isometric Layered glass look) */}
            <div className="bg-gradient-to-b from-[#09172A] to-[#040B16] border border-white/10 rounded-3xl p-6 shadow-2xl relative overflow-hidden backdrop-blur-2xl">
              
              {/* Telemetry vector grid lines */}
              <div className="absolute inset-0 opacity-15 pointer-events-none" style={{ backgroundImage: "radial-gradient(circle, #00F5FF 1px, transparent 1px)", backgroundSize: "16px 16px" }} />

              {/* Mock AI Telemetry lines flowing across */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none" xmlns="http://www.w3.org/2000/svg">
                <path d="M 30 180 Q 150 50 350 200" fill="none" stroke="rgba(0, 245, 255, 0.25)" strokeWidth="1.5" className="flow-dash" />
                <path d="M 50 300 Q 200 150 320 320" fill="none" stroke="rgba(16, 185, 129, 0.25)" strokeWidth="1.5" className="flow-dash" style={{ animationDelay: "1s" }} />
              </svg>

              <div className="space-y-4">
                {/* Visual Header */}
                <div className="flex justify-between items-center border-b border-white/5 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[9px] font-mono text-white/50 tracking-wider">LIVE TELEMETRY (SECTOR-X)</span>
                  </div>
                  <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                </div>

                {/* Simulated Stadium Radar Ring */}
                <div className="h-44 w-full bg-black/40 rounded-2xl flex items-center justify-center relative overflow-hidden border border-white/5">
                  <div className="absolute w-36 h-36 border border-cyan-500/15 rounded-full animate-ping" style={{ animationDuration: "3s" }} />
                  <div className="absolute w-24 h-24 border border-cyan-500/25 rounded-full animate-ping" style={{ animationDuration: "4s" }} />
                  <div className="absolute w-12 h-12 border-2 border-dashed border-cyan-500/30 rounded-full animate-spin" style={{ animationDuration: "20s" }} />
                  
                  {/* Glowing Radar Sweep line */}
                  <div className="absolute w-1/2 h-[2px] bg-gradient-to-r from-transparent to-[#00F5FF]/80 origin-left left-1/2 top-1/2 animate-spin" style={{ animationDuration: "5s" }} />
                  
                  <div className="z-10 text-center space-y-1">
                    <div className="text-xs font-mono font-bold text-[#00F5FF]">SSOS DETECTOR B</div>
                    <div className="text-[8px] font-mono text-white/40">BEACON RANGE: 500m</div>
                  </div>

                  {/* Pulsing Target nodes */}
                  <span className="absolute top-8 left-16 w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse shadow-md shadow-emerald-400/50" />
                  <span className="absolute bottom-12 right-20 w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse shadow-md shadow-cyan-400/50" />
                  <span className="absolute top-24 right-10 w-1.5 h-1.5 bg-[#0066FF] rounded-full animate-pulse shadow-md shadow-blue-400/50" />
                </div>

                {/* Floating Metric cards on sides of the stadium */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white/5 border border-white/5 rounded-xl p-2.5 flex items-center gap-2">
                    <span className="text-sm">🧠</span>
                    <div>
                      <div className="text-[8px] font-mono text-white/40">AI ACCURACY</div>
                      <div className="text-xs font-black font-sans text-cyan-300">98.4%</div>
                    </div>
                  </div>
                  <div className="bg-white/5 border border-white/5 rounded-xl p-2.5 flex items-center gap-2">
                    <span className="text-sm">👥</span>
                    <div>
                      <div className="text-[8px] font-mono text-white/40">LIVE INGRESS</div>
                      <div className="text-xs font-black font-sans text-emerald-400">79,812</div>
                    </div>
                  </div>
                  <div className="bg-white/5 border border-white/5 rounded-xl p-2.5 flex items-center gap-2">
                    <span className="text-sm">🚗</span>
                    <div>
                      <div className="text-[8px] font-mono text-white/40">PARKING SLOT</div>
                      <div className="text-xs font-black font-sans text-amber-400">94% OCC</div>
                    </div>
                  </div>
                  <div className="bg-white/5 border border-white/5 rounded-xl p-2.5 flex items-center gap-2">
                    <span className="text-sm">☀️</span>
                    <div>
                      <div className="text-[8px] font-mono text-white/40">STADIUM TEMP</div>
                      <div className="text-xs font-black font-sans text-white">22.5°C</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* STATISTICS COUNTERS */}
      <section className="relative py-12 px-6 md:px-8 max-w-7xl mx-auto z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: "Active Fans Tracked", val: 62000, suffix: "+", desc: "Digital Seat Syncs", icon: "👥" },
            { label: "Cognitive AI Accuracy", val: 98.4, suffix: "%", desc: "Gemini Model Confidence", icon: "🧠", isFloat: true },
            { label: "Deployable Volunteers", val: 412, suffix: "", desc: "Real-time dispatch ready", icon: "🤝" },
            { label: "Operational Sensors", val: 48, suffix: " Nodes", desc: "CCTV & Temperature links", icon: "📡" },
          ].map((stat, idx) => (
            <div key={idx} className="bg-[#06111F]/50 border border-white/10 rounded-2xl p-6 backdrop-blur-md relative overflow-hidden shadow-2xl group hover:border-[#0066FF]/40 transition-all duration-300">
              <div className="absolute top-0 right-0 w-24 h-24 bg-[#0066FF]/5 rounded-full blur-2xl group-hover:bg-[#00F5FF]/10 transition-colors" />
              <div className="flex justify-between items-start">
                <span className="text-2xl">{stat.icon}</span>
                <span className="text-[8px] font-mono text-white/30 uppercase tracking-wider">Verified</span>
              </div>
              <div className="mt-4">
                <div className="text-[10px] font-mono text-white/50 uppercase tracking-widest">{stat.label}</div>
                <div className="text-2xl sm:text-3xl font-black font-sans mt-1 bg-gradient-to-r from-white to-white/70 bg-clip-text text-transparent">
                  <CountingNumber value={stat.val} suffix={stat.suffix} />
                </div>
                <div className="text-xs text-white/40 mt-1 leading-none">{stat.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* INTERACTIVE DIGITAL STADIUM MAP SECTION */}
      <section id="digital-stadium" className="relative py-20 px-6 md:px-12 max-w-7xl mx-auto z-10 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <div className="inline-block bg-[#0066FF]/10 border border-blue-500/20 text-[#00F5FF] rounded-full px-4 py-1 text-xs font-mono font-bold uppercase tracking-wider">
            INTERACTIVE MAP PREVIEW
          </div>
          <h2 className="font-sans font-black text-3xl sm:text-4xl uppercase tracking-tight">
            Click to Probe Digital Stadium Twin
          </h2>
          <p className="text-white/60 text-xs md:text-sm font-sans leading-relaxed">
            Hover or tap specific sectors on the isometric model to instantly sync AI-driven telemetry data pipelines.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-[#06111F]/40 border border-white/10 rounded-3xl p-6 md:p-8 backdrop-blur-xl shadow-2xl">
          {/* Interactive SVG Stadium on Left */}
          <div className="lg:col-span-7 flex justify-center items-center relative min-h-[300px]">
            <svg 
              className="w-full max-w-[480px] h-auto drop-shadow-[0_10px_30px_rgba(0,102,255,0.2)]" 
              viewBox="0 0 500 350" 
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Outer boundary stadium ellipse */}
              <ellipse cx="250" cy="175" rx="230" ry="145" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="2" />
              <ellipse cx="250" cy="175" rx="220" ry="135" fill="none" stroke="rgba(0,102,255,0.2)" strokeWidth="1" />

              {/* SECTORS */}
              {/* North Stand */}
              <path 
                d="M 50 145 C 50 110, 130 50, 250 50 C 370 50, 450 110, 450 145 L 400 152 C 400 125, 330 80, 250 80 C 170 80, 100 125, 100 152 Z" 
                fill={activeStadiumSection === "north" ? "rgba(0, 245, 255, 0.25)" : "rgba(6, 17, 31, 0.6)"}
                stroke={activeStadiumSection === "north" ? "#00F5FF" : "rgba(255,255,255,0.2)"}
                strokeWidth={activeStadiumSection === "north" ? "2" : "1"}
                className="cursor-pointer transition-all duration-300"
                onMouseEnter={() => setActiveStadiumSection("north")}
                onClick={() => setActiveStadiumSection("north")}
              />

              {/* East Stand */}
              <path 
                d="M 450 145 C 470 170, 470 210, 450 235 L 400 223 C 415 205, 415 185, 400 167 Z" 
                fill={activeStadiumSection === "east" ? "rgba(0, 245, 255, 0.25)" : "rgba(6, 17, 31, 0.6)"}
                stroke={activeStadiumSection === "east" ? "#00F5FF" : "rgba(255,255,255,0.2)"}
                strokeWidth={activeStadiumSection === "east" ? "2" : "1"}
                className="cursor-pointer transition-all duration-300"
                onMouseEnter={() => setActiveStadiumSection("east")}
                onClick={() => setActiveStadiumSection("east")}
              />

              {/* South Stand */}
              <path 
                d="M 50 235 C 50 270, 130 330, 250 330 C 370 330, 450 270, 450 235 L 400 223 C 400 250, 330 295, 250 295 C 170 295, 100 250, 100 223 Z" 
                fill={activeStadiumSection === "south" ? "rgba(0, 245, 255, 0.25)" : "rgba(6, 17, 31, 0.6)"}
                stroke={activeStadiumSection === "south" ? "#00F5FF" : "rgba(255,255,255,0.2)"}
                strokeWidth={activeStadiumSection === "south" ? "2" : "1"}
                className="cursor-pointer transition-all duration-300"
                onMouseEnter={() => setActiveStadiumSection("south")}
                onClick={() => setActiveStadiumSection("south")}
              />

              {/* West Stand */}
              <path 
                d="M 50 145 C 30 170, 30 210, 50 235 L 100 223 C 85 205, 85 185, 100 167 Z" 
                fill={activeStadiumSection === "west" ? "rgba(0, 245, 255, 0.25)" : "rgba(6, 17, 31, 0.6)"}
                stroke={activeStadiumSection === "west" ? "#00F5FF" : "rgba(255,255,255,0.2)"}
                strokeWidth={activeStadiumSection === "west" ? "2" : "1"}
                className="cursor-pointer transition-all duration-300"
                onMouseEnter={() => setActiveStadiumSection("west")}
                onClick={() => setActiveStadiumSection("west")}
              />

              {/* Pitch Field */}
              <ellipse 
                cx="250" 
                cy="175" 
                rx="110" 
                ry="65" 
                fill={activeStadiumSection === "pitch" ? "rgba(16, 185, 129, 0.25)" : "rgba(16, 185, 129, 0.1)"} 
                stroke={activeStadiumSection === "pitch" ? "#10B981" : "rgba(16, 185, 129, 0.3)"} 
                strokeWidth="2" 
                className="cursor-pointer transition-all duration-300"
                onMouseEnter={() => setActiveStadiumSection("pitch")}
                onClick={() => setActiveStadiumSection("pitch")}
              />
              
              {/* Inner football boundary markings */}
              <ellipse cx="250" cy="175" rx="100" ry="55" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
              <line x1="250" y1="120" x2="250" y2="230" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
              <circle cx="250" cy="175" r="18" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />

              {/* Text labels inside Stands */}
              <text x="250" y="70" textAnchor="middle" fill="white" opacity="0.3" fontSize="9" fontWeight="bold" fontFamily="monospace">NORTH STAND</text>
              <text x="425" y="180" textAnchor="middle" fill="white" opacity="0.3" fontSize="9" fontWeight="bold" fontFamily="monospace" transform="rotate(90, 425, 180)">EAST</text>
              <text x="250" y="315" textAnchor="middle" fill="white" opacity="0.3" fontSize="9" fontWeight="bold" fontFamily="monospace">SOUTH STAND</text>
              <text x="75" y="180" textAnchor="middle" fill="white" opacity="0.3" fontSize="9" fontWeight="bold" fontFamily="monospace" transform="rotate(-90, 75, 180)">WEST</text>
            </svg>
          </div>

          {/* Detailed Telemetry Readout Panel on Right */}
          <div className="lg:col-span-5 space-y-4">
            <h3 className="font-mono text-xs uppercase tracking-wider text-white/40 flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              <span>Real-time Segment Probe</span>
            </h3>

            <AnimatePresence mode="wait">
              {activeStadiumSection ? (
                <motion.div
                  key={activeStadiumSection}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                  className="bg-black/50 border border-cyan-500/20 rounded-2xl p-5 space-y-4 shadow-xl"
                >
                  <div className="flex justify-between items-center">
                    <h4 className="font-sans font-bold text-sm text-[#00F5FF]">{stadiumDetails[activeStadiumSection].title}</h4>
                    <span className="bg-cyan-500/10 border border-cyan-500/20 text-[#00F5FF] font-mono text-[8px] font-bold px-2 py-0.5 rounded-full uppercase">
                      ONLINE
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                      <span className="text-[9px] font-mono text-white/40 block">SECTOR ATTENDANCE</span>
                      <span className="font-sans font-black text-white text-base leading-none">{stadiumDetails[activeStadiumSection].fans}</span>
                    </div>
                    <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                      <span className="text-[9px] font-mono text-white/40 block">CROWD VELOCITY</span>
                      <span className="font-sans font-black text-white text-base leading-none">{stadiumDetails[activeStadiumSection].density}</span>
                    </div>
                    <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                      <span className="text-[9px] font-mono text-white/40 block">OPERATIONAL DESPATCH</span>
                      <span className="font-sans font-bold text-emerald-400 text-xs">{stadiumDetails[activeStadiumSection].status}</span>
                    </div>
                    <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                      <span className="text-[9px] font-mono text-white/40 block">THERMALS SYNC</span>
                      <span className="font-sans font-black text-white text-base leading-none">{stadiumDetails[activeStadiumSection].temp}</span>
                    </div>
                  </div>

                  <div className="bg-[#0066FF]/10 border border-[#0066FF]/20 rounded-xl p-3 text-[10px] text-cyan-300 font-mono leading-normal">
                    💡 <strong>Cognitive Twin Status:</strong> Dynamic routing is continuously evaluating density vectors. Tap and exit gates are currently calibrated to maximum capacity.
                  </div>
                </motion.div>
              ) : (
                <div className="bg-black/20 border border-white/5 rounded-2xl p-8 text-center space-y-2">
                  <p className="text-white/40 font-mono text-xs">Hover or Click any section on the stadium model map to inspect live data channels.</p>
                  <p className="text-[#00F5FF]/60 font-mono text-[10px] uppercase tracking-widest animate-pulse">Sensing System Active</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* COORDINATED PIPELINES (Operational Domains) */}
      <section id="about" className="relative py-20 px-6 md:px-12 max-w-7xl mx-auto z-10 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="font-mono text-xs text-cyan-400 uppercase font-bold tracking-widest">COORDINATED PIPELINES</span>
          <h2 className="font-sans font-black text-3xl sm:text-4xl uppercase tracking-tight">Five Dedicated Portals</h2>
          <p className="text-white/50 text-xs md:text-sm font-sans leading-relaxed">
            The platform is modularized into specialized interfaces built for role-based security, medical dispatching, and fan satisfaction.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 md:gap-6">
          {[
            { 
              title: "Spectator Hub", 
              desc: "Dynamic digital seating, mobile food ordering, and wheelchair assistance accessibility routing.", 
              label: "SPECTATOR", 
              icon: "🎫", 
              bg: "group-hover:border-cyan-500/30",
              btnLabel: "Guest Register" 
            },
            { 
              title: "Volunteer Ops", 
              desc: "Deployable translation assistance pipelines and automated smart matches for lost children.", 
              label: "SUPPORT STAFF", 
              icon: "🤝", 
              bg: "group-hover:border-blue-500/30",
              btnLabel: "Access Portal" 
            },
            { 
              title: "Security Deck", 
              desc: "Instantly registers CCTV camera alert notifications and automates incident report logs.", 
              label: "OFFICERS", 
              icon: "🛡️", 
              bg: "group-hover:border-rose-500/30",
              btnLabel: "Clearance" 
            },
            { 
              title: "Medical Triage", 
              desc: "Direct-to-spectator paramedic routes and supplies forecasts for emergency conditions.", 
              label: "FIRST RESPONDERS", 
              icon: "🚑", 
              bg: "group-hover:border-emerald-500/30",
              btnLabel: "First Aid Hub" 
            },
            { 
              title: "Organizer Deck", 
              desc: "Simulates transport logistics, forecasts weather patterns, and generates PA speaker scripts.", 
              label: "DIRECTORS", 
              icon: "🏟️", 
              bg: "group-hover:border-indigo-500/30",
              btnLabel: "Control Room" 
            },
          ].map((domain, i) => (
            <div 
              key={i} 
              className="bg-[#06111F]/50 border border-white/10 rounded-2xl p-4 sm:p-5 flex flex-col justify-between shadow-xl backdrop-blur-md hover:scale-[1.03] hover:bg-[#071526]/80 transition-all duration-300 cursor-pointer group h-[260px] sm:h-[280px] lg:h-[300px]"
              onClick={() => onOpenLogin(domain.label === "SPECTATOR" ? "register" : "staff")}
            >
              <div className="space-y-2 sm:space-y-3">
                <span className="text-2xl sm:text-3xl block transition-transform duration-300 group-hover:rotate-[10deg]">{domain.icon}</span>
                <div className="space-y-1">
                  <span className="text-[8px] font-mono text-cyan-400 font-black tracking-wider uppercase leading-none block">{domain.label}</span>
                  <h3 className="font-sans font-extrabold text-xs sm:text-sm text-white tracking-tight leading-snug">{domain.title}</h3>
                </div>
                <p className="text-[11px] sm:text-xs text-white/50 leading-relaxed font-sans">{domain.desc}</p>
              </div>

              <div className="pt-4 sm:pt-6 flex items-center justify-between text-[10px] font-mono font-bold text-[#00F5FF]/80 group-hover:text-[#00F5FF]">
                <span>{domain.btnLabel}</span>
                <ArrowRight className="w-3 h-3 transform transition-transform group-hover:translate-x-1" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* COGNITIVE SYSTEM ARCHITECTURE SECTION (ANIMATED SLIDER) */}
      <section id="architecture" className="relative py-12 md:py-20 px-4 md:px-12 max-w-7xl mx-auto z-10 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="font-mono text-xs text-cyan-400 uppercase font-bold tracking-widest">REAL-TIME INGRESS FLOW</span>
          <h2 className="font-sans font-black text-2xl sm:text-4xl uppercase tracking-tight">Automated Processing Pipeline</h2>
          <p className="text-white/50 text-[11px] sm:text-sm font-sans leading-relaxed">
            Data flows in real-time from spectators and stadium nodes, gets structured by our server APIs, and is augmented by the Gemini cognitive brain.
          </p>
        </div>

        {/* Responsive Slider / Carousel Container */}
        <div 
          className="relative overflow-hidden py-4 px-1"
          onMouseEnter={() => {
            isHoveredRef.current = true;
            if (autoplayTimerRef.current) {
              clearTimeout(autoplayTimerRef.current);
            }
          }}
          onMouseLeave={() => {
            isHoveredRef.current = false;
            resetAutoplayTimer();
          }}
        >
          {/* Always Visible Premium Frosted Navigation Arrows */}
          <div className="absolute top-[42%] -translate-y-1/2 left-2 right-2 z-20 flex justify-between pointer-events-none">
            <button 
              type="button"
              onClick={handleArchPrev}
              className="pointer-events-auto w-10 h-10 rounded-full bg-black/60 hover:bg-[#0066FF] border border-white/10 flex items-center justify-center text-white transition-all transform hover:scale-110 cursor-pointer shadow-lg backdrop-blur-md select-none"
              title="Previous Slide"
            >
              ◀
            </button>
            <button 
              type="button"
              onClick={handleArchNext}
              className="pointer-events-auto w-10 h-10 rounded-full bg-black/60 hover:bg-[#0066FF] border border-white/10 flex items-center justify-center text-white transition-all transform hover:scale-110 cursor-pointer shadow-lg backdrop-blur-md select-none"
              title="Next Slide"
            >
              ▶
            </button>
          </div>

          {/* Slider Window */}
          <div className="w-full overflow-hidden">
            <motion.div 
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              onDragEnd={handleArchDragEnd}
              animate={{ x: `-${archIndex * (100 / 10)}%` }}
              transition={{ type: "tween", ease: "easeInOut", duration: 0.3 }}
              className="flex w-full cursor-grab active:cursor-grabbing"
              style={{
                width: `${(10 / visibleCards) * 100}%`
              }}
            >
              {[
                { step: "Client Layer", label: "Spectator & Nodes", icon: "👥", text: "Submits SOS beacon, crowd coordinates, concessions, and accessibility requests." },
                { step: "Secure API", label: "Express Ingress Gateway", icon: "💻", text: "Filters key queries, checks access credentials, and buffers structured incident logs." },
                { step: "Gemini Cognitive AI", label: "Gemini Pro reasoning", icon: "🧠", text: "Generates multi-step evacuation plans, translates languages, and writes announcers' bulletins." },
                { step: "Storage Cluster", label: "Encrypted Data Core", icon: "Database", text: "Caches persistent records, matches lost kids, and maintains telemetry ledger." },
                { step: "Control Deck", label: "Action Dashboards", icon: "📊", text: "Visualizes flow velocity charts, medic dispatcher lists, and stadium twin overlays." },
                { step: "Client Layer", label: "Spectator & Nodes", icon: "👥", text: "Submits SOS beacon, crowd coordinates, concessions, and accessibility requests." },
                { step: "Secure API", label: "Express Ingress Gateway", icon: "💻", text: "Filters key queries, checks access credentials, and buffers structured incident logs." },
                { step: "Gemini Cognitive AI", label: "Gemini Pro reasoning", icon: "🧠", text: "Generates multi-step evacuation plans, translates languages, and writes announcers' bulletins." },
                { step: "Storage Cluster", label: "Encrypted Data Core", icon: "Database", text: "Caches persistent records, matches lost kids, and maintains telemetry ledger." },
                { step: "Control Deck", label: "Action Dashboards", icon: "📊", text: "Visualizes flow velocity charts, medic dispatcher lists, and stadium twin overlays." },
              ].map((node, idx) => {
                const isCurrent = (idx % 5) === archIndex;
                return (
                  <div 
                    key={idx}
                    style={{ width: `${100 / 10}%` }}
                    className="px-2"
                  >
                    <div className={`bg-[#06111F]/60 border rounded-2xl p-4 sm:p-5 md:p-6 text-center space-y-3 shadow-xl backdrop-blur-md group transition-all duration-300 relative overflow-hidden h-[240px] md:h-[280px] flex flex-col justify-between max-h-[320px]
                      ${isCurrent ? "border-[#00F5FF]/50 shadow-[0_0_15px_rgba(0,245,255,0.15)]" : "border-white/10 hover:border-[#00F5FF]/30"}
                    `}>
                      {/* Glowing sequential node indicator */}
                      <span className={`absolute top-3 left-3 w-4 h-4 rounded-full flex items-center justify-center font-mono text-[8px] font-bold transition-colors
                        ${isCurrent ? "bg-[#00F5FF]/20 border border-[#00F5FF]/80 text-[#00F5FF]" : "bg-[#0066FF]/20 border border-[#00F5FF]/30 text-[#00F5FF]/60"}
                      `}>
                        {(idx % 5) + 1}
                      </span>

                      <div className="flex justify-center pt-2">
                        <div className="w-11 h-11 md:w-14 h-14 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center text-2xl shadow-inner group-hover:scale-105 transition duration-300">
                          {node.icon === "Database" ? <Database className="w-5 h-5 md:w-7 md:h-7 text-cyan-400" /> : node.icon}
                        </div>
                      </div>

                      <div className="space-y-0.5">
                        <div className="font-mono text-[8px] md:text-[9px] text-[#00F5FF] font-extrabold uppercase tracking-widest">{node.step}</div>
                        <h3 className="font-sans font-black text-xs md:text-sm text-white tracking-tight leading-none mt-1">{node.label}</h3>
                      </div>

                      <p className="text-[11px] md:text-xs text-white/50 leading-relaxed font-sans">{node.text}</p>
                    </div>
                  </div>
                );
              })}
            </motion.div>
          </div>

          {/* Interactive Pagination Indicators */}
          <div className="flex items-center justify-center gap-3 mt-6">
            <div className="flex gap-1.5 items-center">
              {Array.from({ length: 5 }).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleManualAction(() => setArchIndex(i))}
                  className={`w-2 h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    (archIndex % 5) === i ? "bg-[#00F5FF] w-6" : "bg-white/20 hover:bg-white/40"
                  }`}
                  aria-label={`Go to slide ${i + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* COGNITIVE AI FEATURES (AI Section with 6 Cards) */}
      <section id="ai-intelligence" className="relative py-20 px-6 md:px-12 max-w-7xl mx-auto z-10 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <div className="inline-block bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full px-4 py-1 text-xs font-mono font-bold uppercase tracking-wider">
            COGNITIVE AI GRID
          </div>
          <h2 className="font-sans font-black text-3xl sm:text-4xl uppercase tracking-tight">
            AI Operating Intelligence Features
          </h2>
          <p className="text-white/50 text-xs md:text-sm font-sans leading-relaxed">
            Harnessing state-of-the-art Generative AI pipelines to automate standard operating procedures and translation pipelines.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {[
            { title: "Interactive Digital Twin", desc: "Real-time 3D-like stadium maps displaying active flows, CCTV cameras, and responder locations.", icon: <Compass className="w-5 h-5 sm:w-6 h-6 text-cyan-400" /> },
            { title: "Predictive Crowd Intelligence", desc: "Calculates gate bottlenecks and exit congestion profiles using historical models.", icon: <Zap className="w-5 h-5 sm:w-6 h-6 text-amber-400" /> },
            { title: "Indoor Navigation", desc: "Dynamic route paths guiding spectators from tactile entrances straight to their row and seat.", icon: <Navigation className="w-5 h-5 sm:w-6 h-6 text-blue-400" /> },
            { title: "Emergency Dispatching", desc: "Instantly maps direct medical evacuation paths bypassing highly congested concourses.", icon: <Flame className="w-5 h-5 sm:w-6 h-6 text-rose-500" /> },
            { title: "AI Scenario Decision-making", desc: "Interactive scenario forecast queries evaluating transport clearance or extreme weather anomalies.", icon: <Cpu className="w-5 h-5 sm:w-6 h-6 text-emerald-400" /> },
            { title: "Multilingual Assistance", desc: "Seamless public address broadcast copywriting and translation in standard FIFA languages.", icon: <MessageSquare className="w-5 h-5 sm:w-6 h-6 text-purple-400" /> },
          ].map((feat, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              className="bg-[#06111F]/50 border border-white/10 rounded-2xl p-4 sm:p-5 md:p-6 flex gap-3 sm:gap-4 items-start shadow-xl backdrop-blur-md hover:scale-[1.02] hover:border-cyan-500/30 hover:bg-[#071629]/80 transition-all duration-300 group max-h-[320px]"
            >
              <div className="shrink-0 p-2 sm:p-3 bg-white/5 rounded-2xl border border-white/10 group-hover:scale-110 transition duration-300">
                {feat.icon}
              </div>
              <div className="space-y-1 text-left">
                <h3 className="font-sans font-bold text-xs sm:text-sm text-white tracking-tight leading-snug group-hover:text-[#00F5FF] transition duration-200">{feat.title}</h3>
                <p className="text-[11px] sm:text-xs text-white/50 leading-relaxed font-sans">{feat.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* WORLD CUP LOCATIONS LIVE MAP (WOW EFFECT) */}
      <section className="relative py-16 px-6 md:px-12 max-w-7xl mx-auto z-10">
        <div className="bg-gradient-to-r from-[#06111F] to-[#040B16] border border-white/10 rounded-3xl p-6 md:p-10 backdrop-blur-2xl shadow-2xl relative overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Subtle glow */}
          <div className="absolute top-0 left-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-[80px]" />
          
          <div className="lg:col-span-5 space-y-4 z-10 text-left">
            <div className="inline-flex items-center gap-1.5 bg-cyan-500/10 border border-cyan-500/20 text-[#00F5FF] rounded-full px-3 py-1 font-mono text-[9px] font-bold uppercase tracking-widest leading-none">
              <Globe className="w-3 h-3 text-cyan-400 animate-spin" style={{ animationDuration: "12s" }} />
              Live FIFA Workspace Grid
            </div>
            <h2 className="font-sans font-black text-2xl sm:text-3xl uppercase tracking-tight leading-tight">
              Global Multi-stadium Network
            </h2>
            <p className="text-white/50 text-xs md:text-sm leading-relaxed font-sans">
              SSOS synchronizes operational intelligence across key host venues. Our cloud cluster manages security, translation, and crowd telemetry in real-time.
            </p>
            <div className="space-y-2 pt-2">
              <div className="flex items-center gap-2 text-xs font-mono">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-white/70">Estadio Azteca (Mexico) — Active</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-mono">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-white/70">BC Place (Canada) — Active</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-mono">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-white/70">MetLife Stadium (USA) — Active</span>
              </div>
            </div>
          </div>

          {/* Interactive World Map graphic using styled SVG */}
          <div className="lg:col-span-7 flex justify-center items-center">
            <svg 
              className="w-full max-w-[480px] h-auto text-white/5 opacity-80" 
              viewBox="0 0 500 250" 
              xmlns="http://www.w3.org/2000/svg"
              fill="currentColor"
            >
              {/* Simple stylized world map nodes */}
              <circle cx="100" cy="80" r="1.5" />
              <circle cx="110" cy="90" r="1.5" />
              <circle cx="120" cy="70" r="1.5" />
              <circle cx="130" cy="95" r="1.5" />
              <circle cx="140" cy="65" r="1.5" />
              <circle cx="150" cy="85" r="1.5" />
              {/* North America / Host locations */}
              <g className="text-cyan-400">
                {/* MetLife USA */}
                <circle cx="160" cy="95" r="4" className="animate-pulse" />
                <circle cx="160" cy="95" r="8" stroke="rgba(0, 245, 255, 0.4)" strokeWidth="1" fill="none" className="animate-ping" style={{ animationDuration: "2.5s" }} />
                <text x="170" y="99" fill="white" fontSize="7" fontWeight="bold" fontFamily="monospace">NY/NJ (MetLife)</text>

                {/* BC Place Canada */}
                <circle cx="115" cy="75" r="4" className="animate-pulse" />
                <circle cx="115" cy="75" r="8" stroke="rgba(0, 245, 255, 0.4)" strokeWidth="1" fill="none" className="animate-ping" style={{ animationDuration: "3s" }} />
                <text x="80" y="68" fill="white" fontSize="7" fontWeight="bold" fontFamily="monospace">VANCOUVER (BC)</text>

                {/* Azteca Mexico */}
                <circle cx="135" cy="125" r="4" className="animate-pulse" />
                <circle cx="135" cy="125" r="8" stroke="rgba(0, 245, 255, 0.4)" strokeWidth="1" fill="none" className="animate-ping" style={{ animationDuration: "2.8s" }} />
                <text x="145" y="129" fill="white" fontSize="7" fontWeight="bold" fontFamily="monospace">MEXICO (Azteca)</text>
              </g>

              {/* Europe/SouthAmerica background dots */}
              <circle cx="280" cy="90" r="2" />
              <circle cx="310" cy="80" r="1.5" />
              <circle cx="330" cy="100" r="2" />
              <circle cx="350" cy="75" r="1" />
              <circle cx="200" cy="190" r="2" />
              <circle cx="215" cy="210" r="1.5" />
              <circle cx="230" cy="170" r="2" />
              <circle cx="410" cy="110" r="1.5" />
              <circle cx="430" cy="130" r="2" />
              <circle cx="450" cy="95" r="1" />

              {/* Data links */}
              <path d="M 115 75 Q 137 85 160 95" fill="none" stroke="rgba(0, 245, 255, 0.2)" strokeWidth="1" strokeDasharray="3,3" />
              <path d="M 135 125 Q 147 110 160 95" fill="none" stroke="rgba(0, 245, 255, 0.2)" strokeWidth="1" strokeDasharray="3,3" />
              <path d="M 160 95 Q 240 70 310 80" fill="none" stroke="rgba(0, 245, 255, 0.15)" strokeWidth="1" strokeDasharray="4,4" />
            </svg>
          </div>
        </div>
      </section>

      {/* PREMIUM FIFA SMART STADIUM OPERATIONS FOOTER */}
      <footer className="w-full border-t border-white/10 bg-[#02050c]/90 backdrop-blur-md py-12 px-6 md:px-12 text-left z-10 relative">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          
          {/* Column 1: Platform Branding */}
          <div className="space-y-4 col-span-1 lg:col-span-1.5">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-gradient-to-tr from-[#0066FF] to-[#00F5FF] rounded flex items-center justify-center shadow-lg shadow-blue-500/25">
                <div className="w-2.5 h-2.5 border-2 border-white rounded-xs" />
              </div>
              <span className="font-sans font-black text-white uppercase tracking-wider text-sm">STADIUM SSOS</span>
            </div>
            <p className="text-xs text-white/50 font-mono leading-relaxed font-sans">
              FIFA World Cup 2026™ Integrated Stadium Command Core. Real-time cognitive orchestration of spectator flows, medical squads, and security grids.
            </p>
          </div>

          {/* Column 2: Operational Modules */}
          <div className="space-y-3 text-left">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">Operational Modules</h4>
            <ul className="space-y-1.5 text-xs text-white/40 font-mono">
              <li>• Digital Twin Isometric Maps</li>
              <li>• QR Entry Gatehouse</li>
              <li>• CCTV Incident Command</li>
              <li>• Paramedic Triage Dispatch</li>
            </ul>
          </div>

          {/* Column 3: AI Platform Info */}
          <div className="space-y-3 text-left">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">AI Platform</h4>
            <ul className="space-y-1.5 text-xs text-white/40 font-mono">
              <li>• Gemini Cognitive reasoning</li>
              <li>• Dynamic Translation Hub</li>
              <li>• Flow Density Analytics</li>
              <li>• Weather Failsafe Simulator</li>
            </ul>
          </div>

          {/* Column 4: Failsafe & Standards */}
          <div className="space-y-3 text-left">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">Standards & Security</h4>
            <ul className="space-y-1.5 text-xs text-white/40 font-mono">
              <li>• Zero Trust Ticket Payload</li>
              <li>• NIST-800 Security Standard</li>
              <li>• WCAG AA Accessibility</li>
              <li>• Local Mesh Failsafe Link</li>
            </ul>
          </div>

          {/* Column 5: Live Status */}
          <div className="space-y-3 text-left">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">Telemetry Status</h4>
            <div className="space-y-1.5 text-xs text-white/40 font-mono">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-emerald-400 font-bold">ONLINE (99.98%)</span>
              </div>
              <div>Latency: 42ms</div>
              <div>Backbone: 10 Gbps CDN</div>
              <div>SSL Payload: AES-256</div>
            </div>
          </div>

        </div>

        {/* Bottom copyright line */}
        <div className="max-w-7xl mx-auto mt-8 pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/30 font-mono">
          <span>© 2026 FIFA World Cup Smart Stadium Operations System (SSOS). All Rights Reserved.</span>
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-emerald-400">Secure Network Active</span>
          </span>
        </div>
      </footer>
    </div>
  );
}
