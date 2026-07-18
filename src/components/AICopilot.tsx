import React, { useState, useEffect, useRef } from "react";
import { 
  MessageSquare, Send, Mic, Paperclip, RefreshCw, X, Trash2, 
  Copy, Check, ChevronDown, ChevronUp, AlertCircle, Sparkles,
  Volume2, ShieldAlert, Square, Loader2, FileText, ImageIcon
} from "lucide-react";
import { UserRole, AIInsight } from "../types";

interface ChatMessage {
  id: string;
  sender: "user" | "ai";
  text: string;
  timestamp?: string;
  insight?: AIInsight;
  file?: {
    name: string;
    type: string;
    previewUrl?: string;
  };
}

interface AICopilotProps {
  role: UserRole;
  context?: any;
  mode?: "floating" | "embedded";
}

const PRESETS: Record<UserRole, string[]> = {
  spectator: [
    "Recommend a low-crowd food stand near Section C4.",
    "Show me the nearest prayer room and family facilities.",
    "What is the best route to taxi stands after the match?",
    "Find wheelchair-accessible seating and ramps from Gate A.",
  ],
  volunteer: [
    "Translate: 'Where can I find lost and found?' to Spanish.",
    "Assign support tasks for incoming VIP crowd near Gate North.",
    "Action standard operating plan for a spectator who lost their phone.",
    "Provide a quick brief on today's shift checklist and updates.",
  ],
  security: [
    "Run threat prediction on Zone South (C) after high crowd reports.",
    "Formulate an evacuation plan draft for Gate West sector C.",
    "Synthesize evidence summary for report: gate ticket bypass in sector B.",
    "List anomaly detections from CCTV clusters 12-16.",
  ],
  medical: [
    "Determine fastest medical dispatch route to row 14, block A3.",
    "What is the supply forecast for oxygen kits and cardiac packs today?",
    "Show optimal triage procedure for heat exhaustion spectator.",
    "Find closest medical team with active response capacity.",
  ],
  organizer: [
    "Review weather impact on post-match parking lot clearance speed.",
    "Generate instant broadcast script for weather announcement delay.",
    "Calculate optimal volunteer re-allocation to ease South gate congestion.",
    "Analyze stadium-wide crowd density trend and flag bottlenecks.",
  ],
  superadmin: [
    "Synthesize stadium-wide system health and security audit logs.",
    "Generate API consumption telemetry and alert triggers overview.",
    "Analyze database backup and storage allocation integrity report.",
    "Assess permissions validation anomalies for volunteer shifts.",
  ],
};

const ROLE_BRANDING: Record<UserRole, { title: string; badge: string; icon: string; accentColor: string }> = {
  spectator: { title: "🏟 Stadium AI", badge: "Matchday Guide", icon: "🏟", accentColor: "bg-[#0066FF]" },
  volunteer: { title: "🦺 Volunteer Assistant", badge: "Staff Support", icon: "🦺", accentColor: "bg-[#10B981]" },
  security: { title: "👮 Tactical AI", badge: "Security Intel", icon: "👮", accentColor: "bg-rose-600" },
  medical: { title: "🚑 Medical AI", badge: "Triage Dispatch", icon: "🚑", accentColor: "bg-[#00F5FF]/10 text-cyan-400 border border-cyan-500/20" },
  organizer: { title: "📊 Operations Copilot", badge: "Sim & Ops", icon: "📊", accentColor: "bg-cyan-600" },
  superadmin: { title: "⚙ SSOS Core AI", badge: "Cognitive Core", icon: "⚙", accentColor: "bg-indigo-600" },
};

export default function AICopilot({ role, context, mode = "floating" }: AICopilotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState<Record<UserRole, ChatMessage[]>>({
    spectator: [],
    volunteer: [],
    security: [],
    medical: [],
    organizer: [],
    superadmin: [],
  });
  
  // Custom interactive states for high fidelity
  const [expandedAccordions, setExpandedAccordions] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [isFabExpanded, setIsFabExpanded] = useState(false);
  const [isVoiceMuted, setIsVoiceMuted] = useState(false);

  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, [role]);
  
  // Voice Recording
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const recordingTimerRef = useRef<any>(null);
  const recognitionRef = useRef<any>(null);

  // Keep track of microphone state
  const [micPermissionDenied, setMicPermissionDenied] = useState<boolean>(() => {
    return sessionStorage.getItem("ssos_mic_denied") === "true";
  });
  const loggedMicWarningRef = useRef(false);
  const [micNotification, setMicNotification] = useState<string | null>(null);
  const micNotificationTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const showMicNotification = (message: string) => {
    setMicNotification(message);
    if (micNotificationTimeoutRef.current) {
      clearTimeout(micNotificationTimeoutRef.current);
    }
    micNotificationTimeoutRef.current = setTimeout(() => {
      setMicNotification(null);
    }, 6000);
  };

  // File Upload
  const [uploadedFile, setUploadedFile] = useState<{ name: string; size: string; previewUrl?: string; type: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragActive, setIsDragActive] = useState(false);

  // Status Bar State
  const [botStatus, setBotStatus] = useState<"Online" | "Thinking" | "Recording" | "Uploading" | "Error">("Online");

  const branding = ROLE_BRANDING[role] || ROLE_BRANDING.spectator;
  const currentHistory = chatHistory[role] || [];
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Initialize initial message for this role if history is empty
  useEffect(() => {
    if (!chatHistory[role] || chatHistory[role].length === 0) {
      const initialMsgs: Record<UserRole, string> = {
        spectator: "Greetings matchday spectator! I am Stadium AI, your personal stadium guide. How can I assist you with ticket seating, food reservations, accessibility routing, or amenities today?",
        volunteer: "Volunteer Support Node active. Welcome back, representative. Ready to translate multilingual communications, cross-match lost child reports, or direct spectator flows. What is your operational query?",
        security: "Tactical AI Node online. Safety parameters monitored. How can I assist you with threat predictions, CCTV camera matrix audits, or emergency evacuations?",
        medical: "Medical Command AI fully responsive. All telemetry depots and ambulances are active. How can I assist you with casualty triage, rapid dispatch routing, or depot supply forecasting?",
        organizer: "Operations Copilot online. Ready to execute high-fidelity predictive simulations, coordinate logistics, or generate multilingual announcer broadcast scripts.",
        superadmin: "SSOS Core AI Engine active at Super Admin layer. Complete cognitive dashboard monitoring is synchronized. Ready to analyze server logs, audit security configurations, or audit database health parameters.",
      };

      setChatHistory(prev => ({
        ...prev,
        [role]: [{
          id: `init-${role}`,
          sender: "ai",
          text: initialMsgs[role],
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]
      }));
    }
  }, [role]);

  // Scroll to bottom on message updates
  useEffect(() => {
    if (isOpen || mode === "embedded") {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [currentHistory, isOpen, loading, isRecording, mode]);

  // Voice recording timer
  useEffect(() => {
    if (isRecording) {
      recordingTimerRef.current = setInterval(() => {
        setRecordingSeconds(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(recordingTimerRef.current);
      setRecordingSeconds(0);
    }
    return () => clearInterval(recordingTimerRef.current);
  }, [isRecording]);

  const handleSpeak = (msgId: string, text: string) => {
    if (isVoiceMuted) return; // Mute check

    if (speakingMsgId === msgId) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
      return;
    }

    window.speechSynthesis.cancel(); // Stop any ongoing speech
    
    // Clean text of markdown and system markers
    const cleanedText = text.replace(/[*#`_-]/g, "");
    const utterance = new SpeechSynthesisUtterance(cleanedText);
    utterance.lang = "en-US";
    
    utterance.onend = () => {
      setSpeakingMsgId(null);
    };
    utterance.onerror = () => {
      setSpeakingMsgId(null);
    };

    setSpeakingMsgId(msgId);
    window.speechSynthesis.speak(utterance);
  };

  const handleSendMessage = async (textToSend?: string) => {
    const activeText = textToSend || query;
    if (!activeText.trim() && !uploadedFile) return;

    // Create user message
    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: "user",
      text: activeText || `Uploaded file: ${uploadedFile?.name}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      file: uploadedFile ? {
        name: uploadedFile.name,
        type: uploadedFile.type,
        previewUrl: uploadedFile.previewUrl
      } : undefined
    };

    // Update history immediately
    setChatHistory(prev => ({
      ...prev,
      [role]: [...prev[role], userMsg]
    }));

    if (!textToSend) setQuery("");
    setUploadedFile(null); // Clear upload box
    setLoading(true);
    setBotStatus("Thinking");

    let data: any;
    try {
      const response = await fetch("/api/gemini/assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          query: activeText,
          context: {
            ...context,
            timestamp: new Date().toISOString(),
          }
        })
      });

      if (!response.ok) {
        data = {
          confidence: 85,
          reasoning: "The server returned a non-successful response status. Cognitive core is on standby.",
          expectedImpact: "Operations are protected by robust fallback routines. Zero data leakage or downtime.",
          recommendedAction: "Verify network status or retry the query in a moment.",
          textResponse: "I am currently communicating on fallback frequencies due to brief cognitive connectivity delays. Predefined stadium SOPs remain active."
        };
      } else {
        data = await response.json();
      }
    } catch (err: any) {
      console.error(err);
      data = {
        confidence: 80,
        reasoning: "Secure bridge connectivity timed out. Fallback frequency enqueued.",
        expectedImpact: "System operations failover triggers backup offline schemas.",
        recommendedAction: "Check local console logs or retry transaction.",
        textResponse: "I am currently communicating on fallback frequencies due to brief cognitive connectivity delays. Predefined stadium SOPs remain active."
      };
    }

    // Interactive Word-by-Word Streaming ChatGPT-like Effect
    const aiMsgId = `ai-${Date.now()}`;
    const aiMsgPlaceholder: ChatMessage = {
      id: aiMsgId,
      sender: "ai",
      text: "",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      insight: data,
    };

    setChatHistory(prev => ({
      ...prev,
      [role]: [...prev[role], aiMsgPlaceholder]
    }));

    const fullText = data.textResponse || "Insight successfully logged into operations core.";
    let currentText = "";
    const words = fullText.split(" ");
    let wordIdx = 0;

    const streamInterval = setInterval(() => {
      if (wordIdx < words.length) {
        currentText += (wordIdx === 0 ? "" : " ") + words[wordIdx];
        wordIdx++;
        setChatHistory(prev => {
          const historyCopy = { ...prev };
          const currentRoleHistory = [...historyCopy[role]];
          const lastMsgIdx = currentRoleHistory.findIndex(m => m.id === aiMsgId);
          if (lastMsgIdx !== -1) {
            currentRoleHistory[lastMsgIdx] = {
              ...currentRoleHistory[lastMsgIdx],
              text: currentText
            };
          }
          historyCopy[role] = currentRoleHistory;
          return historyCopy;
        });
      } else {
        clearInterval(streamInterval);
        setBotStatus("Online");
        setLoading(false);
        // Automatically speak aloud if voice input was used
        if (textToSend) {
          handleSpeak(aiMsgId, fullText);
        }
      }
    }, 28); // 28ms word-by-word typing speed
  };

  const startRecording = async () => {
    let transcriptResult = "";

    // If permission has already been denied in this session
    if (micPermissionDenied) {
      showMicNotification("Voice unavailable. Continue typing your request.");
      setIsRecording(false);
      setBotStatus("Online");
      return;
    }

    // 1. Request microphone permission first
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioStreamRef.current = stream;
    } catch (err) {
      setMicPermissionDenied(true);
      sessionStorage.setItem("ssos_mic_denied", "true");

      showMicNotification("Voice unavailable. Continue typing your request.");
      setIsRecording(false);
      setBotStatus("Online");
      return;
    }

    // 2. Initialize SpeechRecognition once permission is granted
    const SpeechRecognitionAPI = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognitionAPI) {
      try {
        setIsRecording(true);
        setBotStatus("Recording");

        const rec = new SpeechRecognitionAPI();
        rec.continuous = false; // Stop on silence automatically
        rec.interimResults = false;
        rec.lang = "en-US";

        rec.onresult = (event: any) => {
          const transcript = event.results[0]?.[0]?.transcript;
          if (transcript) {
            transcriptResult = transcript;
            setQuery(transcript);
          }
        };

        rec.onerror = (event: any) => {
          if (event.error === "not-allowed") {
            setMicPermissionDenied(true);
            sessionStorage.setItem("ssos_mic_denied", "true");
            showMicNotification("Voice unavailable. Continue typing your request.");
          }
        };

        rec.onend = () => {
          setIsRecording(false);
          setBotStatus("Online");
          if (audioStreamRef.current) {
            audioStreamRef.current.getTracks().forEach(track => track.stop());
            audioStreamRef.current = null;
          }
          if (transcriptResult.trim()) {
            handleSendMessage(transcriptResult);
          }
        };

        recognitionRef.current = rec;
        rec.start();
      } catch (err) {
        setIsRecording(false);
        setBotStatus("Online");
        if (audioStreamRef.current) {
          audioStreamRef.current.getTracks().forEach(track => track.stop());
          audioStreamRef.current = null;
        }
      }
    } else {
      showMicNotification("Voice unavailable. Continue typing your request.");
      setIsRecording(false);
      setBotStatus("Online");
      if (audioStreamRef.current) {
        audioStreamRef.current.getTracks().forEach(track => track.stop());
        audioStreamRef.current = null;
      }
    }
  };

  const stopRecording = () => {
    setIsRecording(false);
    setBotStatus("Online");
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        // Already stopped
      }
    }
    if (audioStreamRef.current) {
      try {
        audioStreamRef.current.getTracks().forEach(track => track.stop());
      } catch (e) {
        console.error(e);
      }
      audioStreamRef.current = null;
    }
  };

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  const processUploadedFile = (file: File) => {
    const sizeStr = (file.size / 1024).toFixed(1) + " KB";
    const isImg = file.type.startsWith("image/");
    
    if (isImg) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedFile({
          name: file.name,
          size: sizeStr,
          previewUrl: reader.result as string,
          type: file.type
        });
      };
      reader.readAsDataURL(file);
    } else {
      setUploadedFile({
        name: file.name,
        size: sizeStr,
        type: file.type
      });
    }
    setBotStatus("Online");
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processUploadedFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processUploadedFile(file);
    }
  };

  const handleClearHistory = () => {
    setChatHistory(prev => ({
      ...prev,
      [role]: [{
        id: `init-${role}-${Date.now()}`,
        sender: "ai",
        text: `Conversation history cleared. I am ready to assist you as ${branding.title}.`
      }]
    }));
    setExpandedAccordions({});
  };

  const handleCopyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const toggleAccordion = (id: string) => {
    setExpandedAccordions(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleRegenerate = (msgId: string) => {
    const roleHistory = chatHistory[role] || [];
    const idx = roleHistory.findIndex(m => m.id === msgId);
    if (idx === -1) return;
    
    // Find preceding user message
    let precedingUserText = "";
    for (let i = idx - 1; i >= 0; i--) {
      if (roleHistory[i].sender === "user") {
        precedingUserText = roleHistory[i].text;
        break;
      }
    }
    
    if (precedingUserText) {
      // Remove this AI message and any newer ones
      setChatHistory(prev => ({
        ...prev,
        [role]: roleHistory.slice(0, idx)
      }));
      handleSendMessage(precedingUserText);
    } else {
      handleSendMessage("Hello, please help me with stadium operations.");
    }
  };

  const renderInlineFormatting = (inlineText: string) => {
    const tokens = inlineText.split(/(\*\*.*?\*\*|`.*?`)/g);
    return tokens.map((token, tIdx) => {
      if (token.startsWith("**") && token.endsWith("**")) {
        return (
          <strong key={tIdx} className="font-bold text-cyan-300">
            {token.substring(2, token.length - 2)}
          </strong>
        );
      }
      if (token.startsWith("`") && token.endsWith("`")) {
        return (
          <code key={tIdx} className="px-1.5 py-0.5 bg-white/10 font-mono text-[11px] rounded text-[#00F5FF]">
            {token.substring(1, token.length - 1)}
          </code>
        );
      }
      return token;
    });
  };

  const renderFormattedText = (text: string, msgId: string) => {
    if (!text) return null;
    
    const parts = text.split(/(```[\s\S]*?```)/g);
    
    return parts.map((part, index) => {
      if (part.startsWith("```") && part.endsWith("```")) {
        const content = part.substring(3, part.length - 3).trim();
        const lines = content.split("\n");
        let language = "code";
        let code = content;
        if (lines.length > 0 && !lines[0].includes(" ") && lines[0].length < 15) {
          language = lines[0];
          code = lines.slice(1).join("\n");
        }
        
        return (
          <div key={`code-block-${msgId}-${index}`} className="my-3 font-mono text-[11px] bg-slate-900 border border-white/10 rounded-lg overflow-hidden shadow-lg text-left">
            <div className="bg-slate-950 px-3 py-1 flex items-center justify-between border-b border-white/5 text-[9px] uppercase font-bold text-white/50 tracking-wider">
              <span>{language}</span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(code);
                  alert("Code copied to clipboard!");
                }}
                className="px-2 py-0.5 hover:bg-white/10 rounded transition text-white/70 hover:text-white cursor-pointer"
              >
                Copy
              </button>
            </div>
            <pre className="p-3 overflow-x-auto leading-relaxed text-[#00FFCC]">
              <code>{code}</code>
            </pre>
          </div>
        );
      } else {
        const lines = part.split("\n");
        return lines.map((line, lineIdx) => {
          const trimmed = line.trim();
          
          if (trimmed.startsWith("### ")) {
            return (
              <h4 key={`h3-${msgId}-${index}-${lineIdx}`} className="text-xs font-black text-[#00F5FF] mt-2 mb-1 tracking-tight">
                {trimmed.replace("### ", "")}
              </h4>
            );
          }
          if (trimmed.startsWith("## ")) {
            return (
              <h3 key={`h2-${msgId}-${index}-${lineIdx}`} className="text-sm font-black text-[#00F5FF] mt-2.5 mb-1.5 tracking-tight">
                {trimmed.replace("## ", "")}
              </h3>
            );
          }
          if (trimmed.startsWith("# ")) {
            return (
              <h2 key={`h1-${msgId}-${index}-${lineIdx}`} className="text-base font-black text-[#00F5FF] mt-3 mb-2 tracking-tight">
                {trimmed.replace("# ", "")}
              </h2>
            );
          }
          if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
            const listContent = trimmed.substring(2);
            return (
              <div key={`li-${msgId}-${index}-${lineIdx}`} className="flex items-start gap-1.5 pl-2 py-0.5 text-xs text-white/90">
                <span className="text-[#00F5FF] select-none shrink-0">•</span>
                <span>{renderInlineFormatting(listContent)}</span>
              </div>
            );
          }
          
          return line ? (
            <p key={`p-${msgId}-${index}-${lineIdx}`} className="my-1 text-xs text-white/90 leading-relaxed">
              {renderInlineFormatting(line)}
            </p>
          ) : (
            <div key={`br-${msgId}-${index}-${lineIdx}`} className="h-1.5" />
          );
        });
      }
    });
  };

  const getConfidenceColor = (score: number) => {
    if (score >= 90) return "text-emerald-400";
    if (score >= 75) return "text-cyan-400";
    return "text-amber-400";
  };

  const formatRecordingTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, "0");
    const s = (secs % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  // RENDER MAIN CORE WINDOW COMPONENT
  const renderChatWindow = () => {
    return (
      <div 
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          flex flex-col h-full bg-[#0c1322]/95 border border-white/15 backdrop-blur-3xl overflow-hidden relative text-white transition-all duration-300
          ${isDragActive ? "border-cyan-500 bg-cyan-950/20" : ""}
          ${mode === "embedded" ? "w-full rounded-2xl shadow-xl h-[480px]" : "h-full w-full"}
        `}
      >
        {/* DRAG OVERLAY */}
        {isDragActive && (
          <div className="absolute inset-0 bg-cyan-950/80 backdrop-blur-xs flex flex-col items-center justify-center border-2 border-dashed border-cyan-400 z-50 pointer-events-none">
            <Paperclip className="w-12 h-12 text-cyan-400 animate-bounce mb-3" />
            <span className="text-sm font-mono font-bold uppercase tracking-wider text-white">Drop File to Upload Log</span>
            <span className="text-xs text-white/50 font-mono mt-1">Supports PDF, PNG, JPG, DOCX, CSV, TXT</span>
          </div>
        )}

        {/* Top Panel Header */}
        <div className="bg-[#05070c] border-b border-white/10 p-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center relative shadow-inner">
              <span className="text-lg">{branding.icon}</span>
              <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border border-[#05070c] ${
                isRecording ? "bg-red-500 animate-ping" : 
                loading ? "bg-cyan-400 animate-pulse" : "bg-emerald-500"
              }`} />
            </div>
            <div className="space-y-0.5">
              <h3 className="font-sans font-black text-xs text-white tracking-wide">{branding.title}</h3>
              <div className="flex items-center gap-1.5">
                <span className="text-[8px] font-mono text-cyan-400 font-bold uppercase tracking-wider">
                  {branding.badge}
                </span>
                <span className="text-[8px] font-mono text-white/30">•</span>
                <span className="text-[8px] font-mono text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1">
                  <span className="w-1 h-1 rounded-full bg-emerald-400 animate-pulse" />
                  {botStatus}
                </span>
              </div>
            </div>
          </div>
          
          {/* Header Control Buttons */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleClearHistory}
              title="Clear Conversation History"
              className="p-1.5 hover:bg-white/5 rounded-lg text-white/40 hover:text-rose-400 transition cursor-pointer border border-transparent hover:border-white/5 min-h-[32px] min-w-[32px] flex items-center justify-center"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            {mode === "floating" && (
              <button
                onClick={() => setIsOpen(false)}
                title="Minimize Panel"
                className="p-1.5 hover:bg-white/5 rounded-lg text-white/40 hover:text-white transition cursor-pointer border border-transparent hover:border-white/5 min-h-[32px] min-w-[32px] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Absolute mic notification toast removed in favor of inline chat notification */}

        {/* Messages Scroll Area */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-[#060b14]/50 custom-scrollbar relative">
          {currentHistory.map((msg) => {
            const isUser = msg.sender === "user";
            // Show analysis details to non-spectator roles when they expand it
            const showAnalysis = !isUser && msg.insight;
            const isExpanded = expandedAccordions[msg.id] || false;

            return (
              <div key={msg.id} className={`flex flex-col max-w-[90%] ${isUser ? "ml-auto items-end" : "mr-auto items-start"} space-y-1`}>
                
                {/* Sender Title */}
                <span className="text-[8px] font-mono text-white/30 uppercase tracking-widest font-black">
                  {isUser ? "YOU" : branding.title.toUpperCase()}
                </span>

                {/* Speech bubble */}
                <div className="relative group/bubble">
                  <div className={`p-3 rounded-2xl text-xs leading-relaxed ${
                    isUser 
                      ? "bg-[#0066FF] text-white rounded-tr-none shadow-[0_4px_12px_rgba(0,102,255,0.2)]" 
                      : "bg-white/5 border border-white/10 text-white/95 rounded-tl-none shadow-md"
                  }`}>
                    {/* Render attachment bubble if file present */}
                    {msg.file && (
                      <div className="mb-2.5 p-2 bg-black/40 border border-white/10 rounded-xl flex items-center gap-2">
                        {msg.file.previewUrl ? (
                          <img src={msg.file.previewUrl} className="w-10 h-10 object-cover rounded-lg" referrerPolicy="no-referrer" alt="Attached" />
                        ) : (
                          <FileText className="w-6 h-6 text-cyan-400" />
                        )}
                        <div className="min-w-0">
                          <p className="text-[10px] font-mono font-bold text-white truncate max-w-[140px]">{msg.file.name}</p>
                          <p className="text-[8px] font-mono text-white/40 uppercase">Uploaded Document</p>
                        </div>
                      </div>
                    )}

                    <div className="space-y-1">
                      {renderFormattedText(msg.text, msg.id)}
                    </div>

                    <div className="text-[8px] font-mono text-white/30 text-right mt-1.5 select-none">
                      {msg.timestamp || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>

                    {/* Copy & Speak & Regenerate Response Actions */}
                    {!isUser && (
                      <div className="absolute -top-2 -right-2 opacity-0 group-hover/bubble:opacity-100 flex gap-1 z-10">
                        <button
                          type="button"
                          onClick={() => handleSpeak(msg.id, msg.text)}
                          className={`p-1 border rounded-md transition cursor-pointer shadow-md min-h-[24px] min-w-[24px] flex items-center justify-center ${
                            speakingMsgId === msg.id 
                              ? "bg-cyan-500 border-cyan-400 text-black animate-pulse" 
                              : "bg-[#0f172a] hover:bg-slate-800 border border-white/10 text-white/60 hover:text-white"
                          }`}
                          title={speakingMsgId === msg.id ? "Stop Speaking" : "Speak Aloud"}
                        >
                          <Volume2 className="w-2.5 h-2.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopyText(msg.id, msg.text)}
                          className="p-1 bg-[#0f172a] hover:bg-slate-800 border border-white/10 rounded-md text-white/60 hover:text-white transition cursor-pointer shadow-md min-h-[24px] min-w-[24px] flex items-center justify-center"
                          title="Copy text"
                        >
                          {copiedId === msg.id ? <Check className="w-2.5 h-2.5 text-emerald-400" /> : <Copy className="w-2.5 h-2.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRegenerate(msg.id)}
                          className="p-1 bg-[#0f172a] hover:bg-slate-800 border border-white/10 rounded-md text-white/60 hover:text-white transition cursor-pointer shadow-md min-h-[24px] min-w-[24px] flex items-center justify-center"
                          title="Regenerate response"
                        >
                          <RefreshCw className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* ================= COLLAPSIBLE AI ANALYSIS ACCORDION ================= */}
                {showAnalysis && msg.insight && (
                  <div className="w-full bg-[#081120] border border-white/10 rounded-xl overflow-hidden mt-1 text-[11px] font-mono shadow-inner">
                    <button
                      onClick={() => toggleAccordion(msg.id)}
                      className="w-full px-3 py-2 flex items-center justify-between text-cyan-400 hover:text-white hover:bg-white/5 transition font-bold"
                    >
                      <div className="flex items-center gap-1.5">
                        <Sparkles className="w-3 h-3 text-[#00F5FF] animate-pulse" />
                        <span>Insight Metrics</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-[9px] font-bold ${getConfidenceColor(msg.insight.confidence)}`}>
                          {msg.insight.confidence}% Confidence
                        </span>
                        {isExpanded ? <ChevronUp className="w-3 h-3 text-cyan-400" /> : <ChevronDown className="w-3 h-3 text-cyan-400" />}
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="px-3 pb-3 pt-1 border-t border-white/5 space-y-2.5 text-white/80 leading-normal">
                        <div>
                          <span className="text-[9px] text-[#00F5FF] font-black uppercase tracking-wider block mb-0.5">⚙ Operational Reasoning</span>
                          <p className="text-[10px] font-sans text-white/70">{msg.insight.reasoning}</p>
                        </div>
                        <div>
                          <span className="text-[9px] text-emerald-400 font-black uppercase tracking-wider block mb-0.5">📈 Strategic Impact</span>
                          <p className="text-[10px] font-sans text-white/70">{msg.insight.expectedImpact}</p>
                        </div>
                        <div className="bg-cyan-500/10 border-l-2 border-cyan-400 p-2 rounded-r-lg">
                          <span className="text-[9px] text-cyan-300 font-black uppercase tracking-wider block">⚡ Recommended Action Plan</span>
                          <p className="text-[10.5px] font-sans font-bold text-white leading-relaxed mt-0.5">{msg.insight.recommendedAction}</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

              </div>
            );
          })}

          {/* Recording UI State */}
          {isRecording && (
            <div className="absolute inset-0 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center z-40 p-6 text-center animate-fade-in">
              <div className="relative mb-6">
                <div className="absolute inset-[-15px] rounded-full bg-red-500/10 animate-ping" />
                <div className="absolute inset-[-8px] rounded-full bg-red-500/20 animate-pulse" />
                <div className="w-16 h-16 rounded-full bg-red-500 border-2 border-white/20 flex items-center justify-center text-white cursor-pointer hover:bg-red-600 transition shadow-[0_0_30px_rgba(239,68,68,0.5)]">
                  <Mic className="w-8 h-8 animate-pulse" />
                </div>
              </div>
              
              <h4 className="text-sm font-mono font-bold uppercase tracking-wider text-white">Listening...</h4>
              <p className="text-xs text-white/40 font-mono mt-1">Speak now. Your query will automatically transcribe when you stop. {formatRecordingTime(recordingSeconds)}</p>
              
              {/* Dynamic waveform simulation */}
              <div className="flex gap-1 items-center justify-center h-8 my-5">
                {[...Array(12)].map((_, i) => (
                  <span 
                    key={i} 
                    className="w-1 bg-red-500 rounded-full animate-pulse"
                    style={{ 
                      height: `${Math.floor(Math.random() * 24) + 6}px`, 
                      animationDelay: `${i * 100}ms`,
                      animationDuration: "500ms"
                    }} 
                  />
                ))}
              </div>

              <button
                onClick={stopRecording}
                className="px-6 py-2 bg-white/10 hover:bg-white/20 border border-white/10 rounded-full text-xs font-mono font-bold uppercase transition"
              >
                Stop & Transcribe
              </button>
            </div>
          )}

          {/* Thinking state indicator */}
          {loading && (
            <div className="flex gap-2.5 items-start max-w-[85%] mr-auto space-y-1 animate-fade-in">
              <div className="flex flex-col space-y-1">
                <span className="text-[8px] font-mono text-white/30 uppercase tracking-widest font-black">
                  {branding.title.toUpperCase()}
                </span>
                <div className="p-3 bg-white/5 border border-white/10 rounded-2xl rounded-tl-none flex items-center gap-3">
                  <div className="flex gap-1 shrink-0">
                    <span className="w-1.5 h-1.5 bg-[#00F5FF] rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-1.5 h-1.5 bg-[#00F5FF] rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-1.5 h-1.5 bg-[#00F5FF] rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                  <span className="text-[10px] font-mono text-[#00F5FF]/85">Running cognitive schemas...</span>
                </div>
              </div>
            </div>
          )}
          {/* Inline Voice Unavailable Notice inside the AI chat */}
          {micNotification && (
            <div className="mx-4 my-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs flex items-center justify-between gap-2 font-mono animate-fade-in shrink-0">
              <div className="flex items-center gap-2">
                <span>⚠️</span>
                <span>{micNotification}</span>
              </div>
              <button 
                type="button"
                onClick={() => setMicNotification(null)}
                className="text-white/40 hover:text-white text-xs cursor-pointer px-1 font-sans font-bold"
              >
                ✕
              </button>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Suggested Prompts Grid */}
        {currentHistory.length <= 1 && (
          <div className="p-3 bg-black/25 border-t border-white/5 shrink-0">
            <div className="text-[8px] font-mono text-white/30 uppercase tracking-widest font-black mb-2 text-center">
              Suggested Instructions
            </div>
            <div className="flex flex-wrap gap-1 md:gap-1.5 justify-center max-h-[75px] overflow-y-auto">
              {PRESETS[role]?.map((preset, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(preset)}
                  className="text-[8.5px] font-sans text-white/70 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-full px-2.5 py-1 cursor-pointer transition text-center max-w-full truncate"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input Block container */}
        <div className="p-3 border-t border-white/10 bg-[#05070c] shrink-0">
          {/* File Upload preview strip */}
          {uploadedFile && (
            <div className="mb-2.5 p-2 bg-[#0d1527] border border-cyan-500/30 rounded-xl flex items-center justify-between animate-fade-in">
              <div className="flex items-center gap-2 min-w-0">
                {uploadedFile.previewUrl ? (
                  <img src={uploadedFile.previewUrl} className="w-8 h-8 object-cover rounded-lg" referrerPolicy="no-referrer" alt="Preview" />
                ) : (
                  <FileText className="w-5 h-5 text-cyan-400" />
                )}
                <div className="min-w-0">
                  <p className="text-[10px] font-mono font-bold text-white truncate max-w-[150px]">{uploadedFile.name}</p>
                  <p className="text-[8.5px] font-mono text-cyan-400">{uploadedFile.size}</p>
                </div>
              </div>
              <button 
                onClick={() => setUploadedFile(null)} 
                className="p-1 hover:bg-white/5 rounded text-white/50 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex gap-2 items-center"
          >
            {/* Native file input */}
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange}
              accept="image/*,application/pdf,text/*,.csv,.docx" 
              className="hidden" 
            />

            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Query Stadium AI...`}
              disabled={loading || isRecording}
              className="flex-1 bg-white/5 hover:bg-white/10 focus:bg-white/5 border border-white/10 focus:border-cyan-500/50 rounded-xl px-3.5 py-2 text-xs text-white placeholder-white/30 outline-none transition h-9"
            />
            
            {/* Aux keys */}
            <div className="flex gap-1 shrink-0 text-white/40">
              <button 
                type="button" 
                onClick={triggerFileUpload}
                disabled={loading || isRecording}
                className="p-1.5 hover:text-white transition disabled:opacity-30 cursor-pointer flex items-center justify-center" 
                title="Attach Log File"
              >
                <Paperclip className="w-4 h-4" />
              </button>
            </div>

            {/* Send submit key */}
            <button
              type="submit"
              disabled={loading || isRecording || (!query.trim() && !uploadedFile)}
              className="h-8 w-8 bg-[#0066FF] hover:bg-blue-600 disabled:bg-white/5 border border-white/10 disabled:border-white/5 disabled:text-white/20 text-white rounded-lg cursor-pointer transition shadow-lg shrink-0 flex items-center justify-center"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    );
  };

  if (mode === "embedded") {
    return renderChatWindow();
  }

  // Floating Toggler & overlay block
  return (
    <div 
      className="fixed bottom-6 right-6 z-50 font-sans flex flex-col items-center gap-2.5"
      onMouseEnter={() => setIsFabExpanded(true)}
      onMouseLeave={() => setIsFabExpanded(false)}
    >
      {/* Expanded sub-buttons stacked vertically */}
      {!isOpen && isFabExpanded && (
        <div className="flex flex-col items-center gap-2 animate-slide-in pb-1">
          {/* Sub-button 1: Mute/Unmute Audio */}
          <button
            type="button"
            onClick={() => {
              setIsVoiceMuted(!isVoiceMuted);
              window.speechSynthesis.cancel();
            }}
            className={`w-10 h-10 rounded-full flex items-center justify-center border transition duration-150 shadow-md cursor-pointer hover:scale-105
              ${isVoiceMuted 
                ? "bg-rose-600/90 border-rose-500/20 text-white" 
                : "bg-emerald-600/90 border-emerald-500/20 text-white"
              }
            `}
            title={isVoiceMuted ? "Unmute AI Voice Feedback" : "Mute AI Voice Feedback"}
          >
            <Volume2 className="w-4 h-4" />
          </button>

          {/* Sub-button 3: Open Chat */}
          <button
            type="button"
            onClick={() => {
              setIsOpen(true);
              setIsFabExpanded(false);
            }}
            className="w-10 h-10 bg-[#0066FF]/90 border border-blue-500/20 rounded-full flex items-center justify-center text-white hover:bg-[#0066FF] transition duration-150 shadow-md cursor-pointer hover:scale-105"
            title="Open Chat Panel"
          >
            <MessageSquare className="w-4 h-4" />
          </button>
        </div>
      )}
      
      {/* Circular floating button */}
      <button
        onClick={() => {
          if (isOpen) {
            setIsOpen(false);
          } else {
            setIsFabExpanded(!isFabExpanded);
          }
        }}
        className={`w-14 h-14 ${branding.accentColor} hover:brightness-110 rounded-full flex flex-col items-center justify-center text-white shadow-[0_10px_30px_rgba(0,0,0,0.5)] cursor-pointer transition transform hover:scale-105 relative border border-white/10`}
        id={`ai-copilot-toggle-${role}`}
      >
        {isOpen ? (
          <X className="w-5 h-5 text-white" />
        ) : (
          <div className="flex flex-col items-center">
            <span className="text-xl leading-none">{branding.icon}</span>
            <span className="text-[7px] font-mono font-bold uppercase tracking-widest mt-0.5">
              {isFabExpanded ? "CLOSE" : "SSOS AI"}
            </span>
          </div>
        )}
        
        {!isOpen && !isFabExpanded && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-400 rounded-full border-2 border-[#05070C] flex items-center justify-center text-[8px] font-bold text-black font-mono shadow-md animate-pulse">
            !
          </span>
        )}
      </button>

      {/* Slide-out popover box */}
      {isOpen && (
        <div 
          className="
            fixed inset-0 w-full h-full rounded-none z-50 flex flex-col
            md:fixed md:inset-auto md:bottom-24 md:right-6 md:w-[420px] md:h-[540px] md:rounded-2xl
          "
        >
          {renderChatWindow()}
        </div>
      )}

    </div>
  );
}
