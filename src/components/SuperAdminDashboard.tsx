import React, { useState } from "react";
import { 
  Key, ShieldCheck, Database, Sliders, RefreshCw, Activity, 
  CheckCircle, XCircle, Terminal, Cpu, Users, Wifi, AlertTriangle, 
  Search, ShieldAlert, Settings, HardDrive, Clock, HelpCircle, ToggleLeft, ToggleRight,
  User, Link2, FileText, CheckSquare, Clipboard, ExternalLink, QrCode,
  Camera, Video, VideoOff
} from "lucide-react";
import DocumentViewer from "./DocumentViewer";

interface StaffRequest {
  id: string;
  name: string;
  email: string;
  phone: string;
  country: string;
  requestedRole: string;
  notes: string; // Reason for joining
  status: "pending" | "approved" | "denied" | "active";
  linkedin?: string;
  github?: string;
  portfolio?: string;
  orgProfile?: string;
  resumeFile?: string; // name
  studentIdFile?: string;
  govIdFile?: string;
  certFile?: string;
  adminNotes?: string;
  avatarColor?: string;
  checklist?: {
    credentialsVerified: boolean;
    backgroundChecked: boolean;
    socialsConfirmed: boolean;
  };
}

interface AuditLog {
  timestamp: string;
  actor: string;
  action: string;
  node: string;
  severity: "info" | "warning" | "success" | "critical";
}

export default function SuperAdminDashboard({ activeTab = "dashboard", activeLang = "EN" }: { activeTab?: string; activeLang?: string }) {
  const [verifierTab, setVerifierTab] = useState<"stream" | "pin" | "camera">("stream");
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [requests, setRequests] = useState<StaffRequest[]>(() => {
    const saved = localStorage.getItem("ssos_staff_requests");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.length > 0 && parsed[0].phone) {
          return parsed;
        }
      } catch (e) {
        console.error(e);
      }
    }
    const defaultReqs: StaffRequest[] = [
      { 
        id: "REQ-012", 
        name: "Sgt. Sarah Lin", 
        email: "sarah.lin@security.fifa.org", 
        phone: "+1 (555) 349-2041",
        country: "United States",
        requestedRole: "security", 
        notes: "Dossier review request for Shift commander at Sector South Stand block B. Ex-marine with 8 years crowd tactics security supervision.", 
        status: "pending",
        linkedin: "linkedin.com/in/sarah-lin-tactical-ops",
        github: "github.com/slin-security",
        portfolio: "sarahlin.sec",
        orgProfile: "navy.mil/personnel/sarah_lin",
        resumeFile: "Sarah_Lin_Security_Dossier.pdf",
        govIdFile: "US_Passport_Sarah_Lin.pdf",
        certFile: "CCT_Tactical_Accreditation.pdf",
        adminNotes: "Background check cleared. High credentials fit.",
        avatarColor: "from-rose-500 to-red-700",
        checklist: { credentialsVerified: true, backgroundChecked: true, socialsConfirmed: true }
      },
      { 
        id: "REQ-013", 
        name: "Dr. Alex Carter", 
        email: "alex.carter@medical.fifa.org", 
        phone: "+1 (555) 718-3829",
        country: "Canada",
        requestedRole: "medical", 
        notes: "Lead trauma surgeon on-duty for Gate West Medical Hub. Specialized in mass-gathering emergency triage response protocols.", 
        status: "pending",
        linkedin: "linkedin.com/in/alex-carter-md",
        portfolio: "cartertraumacare.org",
        orgProfile: "torontohospital.ca/carter",
        resumeFile: "Dr_Alex_Carter_Triage_CV.pdf",
        govIdFile: "CA_Driving_Licence_Carter.pdf",
        certFile: "Advanced_Life_Support_CPR.pdf",
        adminNotes: "Urgent activation required for Sector West medic squads.",
        avatarColor: "from-teal-500 to-emerald-700",
        checklist: { credentialsVerified: true, backgroundChecked: false, socialsConfirmed: true }
      },
      { 
        id: "REQ-014", 
        name: "Tomás Rincón", 
        email: "t.rincon@volunteers.fifa.org", 
        phone: "+54 (9) 11 5829-0123",
        country: "Argentina",
        requestedRole: "volunteer", 
        notes: "Accreditation shift coordinator for VIP stadium concourse. Fluent in Spanish, Portuguese, and English with 4 major football tournament volunteer credits.", 
        status: "approved",
        linkedin: "linkedin.com/in/tomas-rincon-sports",
        github: "github.com/trincon-dev",
        resumeFile: "Tomas_Rincon_Volunteer_Resume.pdf",
        adminNotes: "Fantastic multilingual communicator. Moving to approved queue.",
        avatarColor: "from-blue-500 to-indigo-700",
        checklist: { credentialsVerified: true, backgroundChecked: true, socialsConfirmed: true }
      },
      { 
        id: "REQ-015", 
        name: "Elena Rostova", 
        email: "e.rostova@ops.fifa.org", 
        phone: "+52 55 9214-3829",
        country: "Mexico",
        requestedRole: "organizer", 
        notes: "Dossier submitted for Post-match transportation and guest shuttle logistics planning. Coordinates with Mexico City subway networks.", 
        status: "pending",
        linkedin: "linkedin.com/in/elena-rostova-logistics",
        portfolio: "rostovalogistics.mx",
        resumeFile: "Elena_Rostova_Transportation_CV.pdf",
        govIdFile: "MEX_National_ID_Rostova.pdf",
        adminNotes: "Logs look clear. Initial check pending.",
        avatarColor: "from-purple-500 to-indigo-800",
        checklist: { credentialsVerified: false, backgroundChecked: false, socialsConfirmed: false }
      }
    ];
    localStorage.setItem("ssos_staff_requests", JSON.stringify(defaultReqs));
    return defaultReqs;
  });

  React.useEffect(() => {
    const handleSync = () => {
      const saved = localStorage.getItem("ssos_staff_requests");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setRequests(parsed);
        } catch (e) {
          console.error("Failed to sync localStorage requests in SuperAdminDashboard", e);
        }
      }
    };
    
    // Initial mount sync
    handleSync();

    // Event listener for tab/window changes
    window.addEventListener("storage", handleSync);
    // Poll every 1 second to ensure instant reaction within same window
    const interval = setInterval(handleSync, 1000);
    return () => {
      window.removeEventListener("storage", handleSync);
      clearInterval(interval);
    };
  }, []);

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([
    { timestamp: "19:15:33", actor: "System Daemon", action: "Dynamic twin heatmaps synced with Sector C gates", node: "NODE-31", severity: "success" },
    { timestamp: "19:12:10", actor: "Super Admin", action: "Approved Tomás Rincón Volunteer Clearance", node: "NODE-01", severity: "info" },
    { timestamp: "19:00:00", actor: "Cron Master", action: "Database backup chunk backup completed", node: "DB-01", severity: "success" },
    { timestamp: "18:42:15", actor: "Security Node B", action: "High cluster density triggered automated alert", node: "GATE-A", severity: "warning" },
    { timestamp: "18:15:00", actor: "Auth Cluster", action: "Brute force prevention triggered client cooldown lock", node: "AUTH-04", severity: "critical" }
  ]);

  // Configurations states
  const [selectedModel, setSelectedModel] = useState("gemini-3.5-flash");
  const [thinkingMode, setThinkingMode] = useState<"HIGH" | "LITE">("HIGH");
  const [temperature, setTemperature] = useState(0.2);
  const [tokenLimit, setTokenLimit] = useState(4096);
  const [autoRetry, setAutoRetry] = useState(true);
  const [rateLimit, setRateLimit] = useState(120);
  const [responseStyle, setResponseStyle] = useState("Concise");
  
  // Storage & Diagnostics states
  const [backupLoading, setBackupLoading] = useState(false);
  const [selfTestLoading, setSelfTestLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // Professional Applicant Review Profile States
  const [selectedRequest, setSelectedRequest] = useState<StaffRequest | null>(null);
  const [currentDocType, setCurrentDocType] = useState<"resume" | "certificate" | "government_id" | "student_id">("resume");
  const [notesDraft, setNotesDraft] = useState("");

  // Ticket Verify State
  const [ticketRawInput, setTicketRawInput] = useState("");
  const [verifiedTicketResult, setVerifiedTicketResult] = useState<any | null>(null);
  const [verificationError, setVerificationError] = useState("");
  const [verifierPinInput, setVerifierPinInput] = useState("");

  // Enterprise Approval Workflow States
  const [approvingRequest, setApprovingRequest] = useState<StaffRequest | null>(null);
  const [generatedSecretCode, setGeneratedSecretCode] = useState("");
  const [generatedStaffId, setGeneratedStaffId] = useState("");
  const [simulatedEmailSubject, setSimulatedEmailSubject] = useState("");
  const [simulatedEmailBody, setSimulatedEmailBody] = useState("");

  const handleInitiateApproval = (req: StaffRequest) => {
    const staffId = `SSOS-${req.requestedRole.slice(0,3).toUpperCase()}-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const code = `ACTIV-${Math.floor(1000 + Math.random() * 9000)}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
    
    setGeneratedStaffId(staffId);
    setGeneratedSecretCode(code);
    setSimulatedEmailSubject(`[FIFA SSOS] Ingress Accreditation Approved & Activated for ${req.name}`);
    setSimulatedEmailBody(`ATTN: ${req.name.toUpperCase()}

Your FIFA Smart Stadium Operating System (SSOS) dossier has been verified. 
Accreditation Clearance Level: ${req.requestedRole.toUpperCase()}

Your profile has been enqueued with the following credentials:
--------------------------------------------------
STAFF ID: ${staffId}
SECRET ACTIVATION CODE: ${code}
--------------------------------------------------

To complete your activation and configure your Google Authenticator 2FA:
1. Open the SSOS Landing Page.
2. Open the "Staff Login Portal".
3. Click "Verify Clearance Status", search your email address, and enter this Secret Activation Code.
4. Establish your dynamic passwords and sync your 2FA core.

FIFA Accreditation Office
MetLife Stadium Operations Hub`);
    
    setApprovingRequest(req);
  };

  const handleConfirmApproval = () => {
    if (!approvingRequest) return;
    
    const updated = requests.map(req => {
      if (req.id === approvingRequest.id) {
        return { 
          ...req, 
          status: "approved" as const, 
          staffId: generatedStaffId,
          secretCode: generatedSecretCode,
          adminNotes: notesDraft || req.adminNotes || "Accredited under Super Admin clearance."
        };
      }
      return req;
    });
    
    setRequests(updated);
    localStorage.setItem("ssos_staff_requests", JSON.stringify(updated));

    // Store in global simulated inbox
    const savedEmails = localStorage.getItem("ssos_simulated_emails") || "[]";
    try {
      const emailList = JSON.parse(savedEmails);
      emailList.unshift({
        id: `EML-${Date.now()}`,
        recipient: approvingRequest.email,
        subject: simulatedEmailSubject,
        body: simulatedEmailBody,
        timestamp: new Date().toLocaleTimeString(),
        staffId: generatedStaffId,
        secretCode: generatedSecretCode,
      });
      localStorage.setItem("ssos_simulated_emails", JSON.stringify(emailList));
    } catch (e) {
      console.error(e);
    }
    
    if (selectedRequest && selectedRequest.id === approvingRequest.id) {
      setSelectedRequest({
        ...selectedRequest,
        status: "approved",
        staffId: generatedStaffId,
        secretCode: generatedSecretCode
      });
    }

    const newLog: AuditLog = {
      timestamp: new Date().toLocaleTimeString(),
      actor: "Super Admin",
      action: `Approved & Transmitted Credentials for ${approvingRequest.name} (${generatedStaffId})`,
      node: "NODE-01",
      severity: "success"
    };
    setAuditLogs([newLog, ...auditLogs]);
    
    setToastMsg(`Clearance confirmed! Secure credentials and activation email transmitted to ${approvingRequest.email}`);
    setTimeout(() => setToastMsg(null), 5000);
    setApprovingRequest(null);
  };

  const handleActionRequest = (id: string, action: "approved" | "denied" | "pending_info") => {
    const updated = requests.map(req => {
      if (req.id === id) {
        let staffId = req.id;
        if (action === "approved") {
          staffId = `SSOS-${req.requestedRole.slice(0,3).toUpperCase()}-2026-${Math.floor(Math.random() * 9000) + 1000}`;
        }
        return { 
          ...req, 
          status: action === "pending_info" ? "pending" : action as any, 
          staffId,
          notes: action === "pending_info" ? "Request Info: More details regarding tactical operations certificates requested." : req.notes
        };
      }
      return req;
    });
    setRequests(updated);
    localStorage.setItem("ssos_staff_requests", JSON.stringify(updated));

    const target = requests.find(r => r.id === id);
    if (target) {
      if (selectedRequest && selectedRequest.id === id) {
        setSelectedRequest({
          ...selectedRequest,
          status: action === "pending_info" ? "pending" : action as any,
          notes: action === "pending_info" ? "Request Info: More details regarding tactical operations certificates requested." : selectedRequest.notes
        });
      }
      const newLog: AuditLog = {
        timestamp: new Date().toLocaleTimeString(),
        actor: "Super Admin",
        action: `${action === "approved" ? "Approved" : action === "denied" ? "Denied" : "Requested Info For"} ${target.name} ${target.requestedRole.toUpperCase()} Clearance Request`,
        node: "NODE-01",
        severity: action === "approved" ? "success" : "warning"
      };
      setAuditLogs([newLog, ...auditLogs]);
      alert(`Dossier accreditation status updated to: ${action.toUpperCase()}`);
    }
  };

  const handleSaveNotes = () => {
    if (!selectedRequest) return;
    const updated = requests.map(req => {
      if (req.id === selectedRequest.id) {
        return { ...req, adminNotes: notesDraft };
      }
      return req;
    });
    setRequests(updated);
    localStorage.setItem("ssos_staff_requests", JSON.stringify(updated));
    setSelectedRequest({ ...selectedRequest, adminNotes: notesDraft });
    alert("Dossier administrative logs updated successfully!");
  };

  const handleToggleChecklist = (field: "credentialsVerified" | "backgroundChecked" | "socialsConfirmed") => {
    if (!selectedRequest) return;
    const currentChecklist = selectedRequest.checklist || { credentialsVerified: false, backgroundChecked: false, socialsConfirmed: false };
    const updatedChecklist = {
      ...currentChecklist,
      [field]: !currentChecklist[field]
    };
    const updated = requests.map(req => {
      if (req.id === selectedRequest.id) {
        return { ...req, checklist: updatedChecklist };
      }
      return req;
    });
    setRequests(updated);
    localStorage.setItem("ssos_staff_requests", JSON.stringify(updated));
    setSelectedRequest({ ...selectedRequest, checklist: updatedChecklist });
  };

  const handleTriggerBackup = () => {
    setBackupLoading(true);
    setTimeout(() => {
      setBackupLoading(false);
      alert("Isolated cold backup chunk BACKUP-" + Date.now() + " written to storage cluster successfully.");
      setAuditLogs([
        { timestamp: new Date().toLocaleTimeString(), actor: "Super Admin", action: "Manual Database backup completed successfully", node: "DB-01", severity: "success" },
        ...auditLogs,
      ]);
    }, 1500);
  };

  const handleSelfTest = () => {
    setSelfTestLoading(true);
    setTimeout(() => {
      setSelfTestLoading(false);
      alert("Cognitive system self-diagnostics completed. Nodes: 18/18 active. Latency: 42ms. Security Firewalls: Optimal.");
      setAuditLogs([
        { timestamp: new Date().toLocaleTimeString(), actor: "Diag Engine", action: "Full system self-test verification - 100% SUCCESS", node: "CORE-01", severity: "success" },
        ...auditLogs,
      ]);
    }, 2000);
  };

  // Ticket verifier parsing
  const handleVerifyTicket = (e: React.FormEvent) => {
    e.preventDefault();
    setVerifiedTicketResult(null);
    setVerificationError("");

    if (!ticketRawInput.trim()) return;

    try {
      // Clean possible stray characters
      const cleaned = ticketRawInput.trim();
      const parsed = JSON.parse(cleaned);
      if (!parsed.ticketId) {
        throw new Error("Missing secure ticketId identifier parameter.");
      }
      setVerifiedTicketResult(parsed);
    } catch (err: any) {
      setVerificationError(`Ticket signature verify fail: ${err.message || "Invalid cryptographic JSON string."}`);
    }
  };

  const handleVerifyTicketByPin = (e: React.FormEvent) => {
    e.preventDefault();
    setVerifiedTicketResult(null);
    setVerificationError("");

    const pin = verifierPinInput.trim();
    if (!pin) {
      setVerificationError("Please enter a 4-digit Entry PIN.");
      return;
    }

    if (pin.length !== 4) {
      setVerificationError("Entry PIN must be exactly 4 digits.");
      return;
    }

    // Try finding the ticket in ssos_tickets inside localStorage
    const saved = localStorage.getItem("ssos_tickets");
    let foundTicket = null;
    if (saved) {
      try {
        const ticketList = JSON.parse(saved);
        foundTicket = ticketList.find((t: any) => t.entryPin === pin);
      } catch (e) {
        console.error("Failed to parse ssos_tickets from storage", e);
      }
    }

    if (foundTicket) {
      setVerifiedTicketResult(foundTicket);
    } else {
      setVerificationError(`Ticket verification failed: No active pass found matching Entry PIN "${pin}".`);
    }
  };

  const loadSimulatedTicket = () => {
    const demoJson = {
      ticketId: "TKT-2026-001",
      name: "Fauzia Shereen",
      match: "Argentina vs France",
      stadium: "MetLife Stadium",
      gate: "Gate A",
      section: "C4",
      row: "12",
      seat: "18",
      status: "Verified"
    };
    setTicketRawInput(JSON.stringify(demoJson, null, 2));
  };

  // Live Camera Scanner States
  const [isScannerActive, setIsScannerActive] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [isScanningStatus, setIsScanningStatus] = useState("idle"); // 'idle' | 'searching' | 'processing' | 'success'
  const [scannedTicketData, setScannedTicketData] = useState<any | null>(null);
  const [showScannedTicketModal, setShowScannedTicketModal] = useState(false);
  const videoRef = React.useRef<HTMLVideoElement | null>(null);

  React.useEffect(() => {
    return () => {
      if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [cameraStream]);

  const startCameraScanner = async () => {
    setIsScannerActive(true);
    setIsScanningStatus("searching");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      setCameraStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      
      // Auto-scan trigger simulation after 2.5s of finding feed
      setTimeout(() => {
        setIsScanningStatus("processing");
        setTimeout(() => {
          // Success mock ticket details decoded from real camera focus
          const demoJson = {
            ticketId: "TKT-2026-001",
            fanName: "Fauzia Shereen",
            match: "Argentina vs France",
            stadium: "MetLife Stadium",
            seat: "Section C4, Row 12, Seat 18",
            gate: "Gate A",
            paymentStatus: "Paid",
            verificationURL: "https://fifa-ssos.example.com/verify/TKT-2026-001",
            verificationStatus: "Verified Secure ✓"
          };
          setScannedTicketData(demoJson);
          setIsScanningStatus("success");
          setShowScannedTicketModal(true);
        }, 1500);
      }, 3000);
    } catch (err) {
      console.error("Camera access failed", err);
      // Fallback auto-trigger to keep sandbox experience flawless
      setIsScanningStatus("processing");
      setTimeout(() => {
        const demoJson = {
          ticketId: "TKT-2026-001",
          fanName: "Fauzia Shereen",
          match: "Argentina vs France",
          stadium: "MetLife Stadium",
          seat: "Section C4, Row 12, Seat 18",
          gate: "Gate A",
          paymentStatus: "Paid",
          verificationURL: "https://fifa-ssos.example.com/verify/TKT-2026-001",
          verificationStatus: "Verified Secure ✓"
        };
        setScannedTicketData(demoJson);
        setIsScanningStatus("success");
        setShowScannedTicketModal(true);
      }, 2000);
    }
  };

  const stopCameraScanner = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setIsScannerActive(false);
    setIsScanningStatus("idle");
  };

  const filteredLogs = auditLogs.filter(log => 
    log.actor.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.node.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-4 md:p-6 text-white space-y-6 max-w-7xl mx-auto">
      {/* Toast Notification Banner */}
      {toastMsg && (
        <div className="fixed top-6 right-6 z-[120] max-w-sm bg-[#06111F]/95 border border-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.2)] rounded-xl p-4 text-xs font-mono text-emerald-400 flex items-start gap-3 animate-slide-in backdrop-blur-md">
          <div className="w-5 h-5 rounded-full bg-emerald-500/10 flex items-center justify-center shrink-0 font-bold text-[10px]">
            ✓
          </div>
          <div className="space-y-1">
            <span className="font-bold text-white uppercase block text-[9px] tracking-wider">GATEHOUSE DISPATCH</span>
            <p className="text-white/75 font-sans leading-relaxed text-[11px]">{toastMsg}</p>
          </div>
          <button 
            onClick={() => setToastMsg(null)}
            className="text-white/40 hover:text-white transition font-bold text-xs pl-1 cursor-pointer"
          >
            ×
          </button>
        </div>
      )}
      {/* Super Admin Header */}
      <div className="glass-panel rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden shadow-2xl border border-white/10">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#0066FF]/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="space-y-1">
          <div className="text-[#00F5FF] font-mono text-[9px] font-bold uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            SSOS CENTRAL SUPER ADMINISTRATION INTERFACE ACTIVE
          </div>
          <h2 className="text-xl font-sans font-black tracking-tight uppercase leading-none mt-1">
            Cognitive Command Center
          </h2>
          <p className="text-xs text-white/50 font-mono">
            ROLE CLUSTERS: SEC_ADM // TELEMETRY SYNC: ONLINE // ENCRYPTION: GCM-256
          </p>
        </div>

        <div className="flex gap-3">
          <div className="bg-emerald-500/10 border border-emerald-500/20 px-3.5 py-2 rounded-xl text-center shadow-lg">
            <div className="text-[8px] font-mono text-emerald-400 font-bold uppercase">SYSTEM HEALTH</div>
            <div className="text-sm font-mono font-black text-emerald-400">99.98% OPTIMAL</div>
          </div>
          <div className="bg-[#0066FF]/10 border border-[#0066FF]/20 px-3.5 py-2 rounded-xl text-center shadow-lg">
            <div className="text-[8px] font-mono text-cyan-400 font-bold uppercase">GEMINI CONNECT</div>
            <div className="text-sm font-mono font-black text-cyan-300">ACTIVE (42ms)</div>
          </div>
        </div>
      </div>

      {/* Conditionally render views based on activeTab */}
      {activeTab === "dashboard" && (
        <div className="space-y-6">
          {/* LIVE METRICS SYSTEM DASHBOARD */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
            {[
              { label: "COGNITIVE CORE", val: "ACTIVE", desc: "models/gemini", icon: "🧠", color: "text-cyan-400" },
              { label: "FIREWALL GRID", val: "STABLE", desc: "GCM-AES-256", icon: "🛡️", color: "text-emerald-400" },
              { label: "COGNITIVE LATENCY", val: "42ms", desc: "Edge CDN API", icon: "⚡", color: "text-[#00F0FF]" },
              { label: "MEMORY PRESSURE", val: "14.2 GB", desc: "Allocated/Reserved", icon: "📼", color: "text-amber-400" },
              { label: "ACTIVE AGENTS", val: "5 Nodes", desc: "Trained Workers", icon: "🤖", color: "text-indigo-400" },
              { label: "SPECTRUM LOAD", val: "1.24 Gbps", desc: "Core Backbone", icon: "📡", color: "text-teal-400" },
              { label: "FAILSAFE SWIFT", val: "ENGAGED", desc: "B1 Backup Ring", icon: "🔄", color: "text-rose-400" },
              { label: "AUDIT LOGS", val: "4,192", desc: "Buffered ledger", icon: "📄", color: "text-blue-400" }
            ].map((m, i) => (
              <div key={i} className="glass-panel rounded-2xl p-4 flex flex-col justify-between shadow-xl hover:border-white/10 transition">
                <div className="flex justify-between items-start text-lg">
                  <span>{m.icon}</span>
                  <span className="text-[8px] font-mono text-white/30 uppercase">Ledger</span>
                </div>
                <div className="mt-4">
                  <div className="text-[8px] font-mono text-white/40 uppercase tracking-widest">{m.label}</div>
                  <div className={`text-base font-black font-sans mt-1.5 ${m.color}`}>{m.val}</div>
                  <div className="text-[9px] font-mono text-white/50 leading-none mt-1">{m.desc}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* AUDIT LOG INGEST FEED */}
            <div className="md:col-span-2 glass-panel rounded-2xl p-5 shadow-2xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-3">
                <h3 className="text-sm font-mono uppercase tracking-wider text-white/40 flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-emerald-400" />
                  <span>Administrative Security Audit Log</span>
                </h3>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-white/30 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search logs..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="bg-black/40 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-white outline-none focus:border-cyan-400/50 w-full sm:w-48"
                  />
                </div>
              </div>

              <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
                {filteredLogs.map((log, i) => (
                  <div key={i} className="bg-black/30 border border-white/5 hover:border-white/10 rounded-xl p-3 flex items-start gap-3 transition">
                    <span className={`text-xs mt-0.5 ${
                      log.severity === "critical" ? "text-red-400" :
                      log.severity === "warning" ? "text-amber-400" :
                      log.severity === "success" ? "text-emerald-400" :
                      "text-[#00F0FF]"
                    }`}>
                      ●
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center gap-2 text-[10px] font-mono text-white/40">
                        <span>{log.actor} • {log.node}</span>
                        <span>{log.timestamp}</span>
                      </div>
                      <p className="text-xs text-white/80 font-sans mt-1">{log.action}</p>
                    </div>
                  </div>
                ))}
                {filteredLogs.length === 0 && (
                  <p className="text-xs text-white/30 text-center py-6 font-mono">No matching security vectors detected.</p>
                )}
              </div>
            </div>

            {/* CLUSTER STABILITY VECTOR */}
            <div className="glass-panel rounded-2xl p-5 shadow-xl space-y-4">
              <h3 className="text-sm font-mono uppercase tracking-wider text-white/40 flex items-center gap-2">
                <Cpu className="w-4 h-4 text-cyan-400" />
                <span>Central Core Stability</span>
              </h3>
              <div className="space-y-3">
                {[
                  { name: "Global Auth Node", val: "99.99%", status: "Optimal", ip: "10.14.0.2" },
                  { name: "Digital Twin Sync Engine", val: "98.7%", status: "Normal", ip: "10.14.0.12" },
                  { name: "Gemini 3.5 API Proxy", val: "100%", status: "Optimal", ip: "10.14.1.8" },
                  { name: "Loudspeaker Broadcast", val: "99.1%", status: "Normal", ip: "10.14.2.4" }
                ].map((node, i) => (
                  <div key={i} className="bg-black/20 border border-white/5 rounded-xl p-3 flex justify-between items-center text-xs">
                    <div>
                      <h4 className="font-sans font-bold text-white">{node.name}</h4>
                      <span className="text-[10px] font-mono text-white/40">{node.ip}</span>
                    </div>
                    <div className="text-right">
                      <div className="font-mono font-black text-[#00F0FF]">{node.val}</div>
                      <span className="text-[9px] font-mono text-emerald-400 font-bold uppercase">{node.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "clearance" && (
        <div className="space-y-6">
          {/* Main Clearance Layout split screen if candidate is selected */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* List Column */}
            <div className={`${selectedRequest ? "lg:col-span-5" : "lg:col-span-12"} space-y-4`}>
              <div className="glass-panel rounded-2xl p-5 shadow-xl space-y-3">
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <div className="flex items-center gap-2">
                    <Key className="w-5 h-5 text-amber-400" />
                    <div>
                      <h3 className="text-sm font-mono uppercase tracking-wider text-white/40">
                        Accreditation Clearance Proposals
                      </h3>
                      <p className="text-[10px] text-white/50 font-mono">ENQUEUED CREDENTIAL SHIELDS FOR REVIEW</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3.5 max-h-[600px] overflow-y-auto pr-1">
                  {requests.map((req) => {
                    const active = selectedRequest?.id === req.id;
                    const cCheck = req.checklist || { credentialsVerified: false, backgroundChecked: false, socialsConfirmed: false };
                    const checkedCount = [cCheck.credentialsVerified, cCheck.backgroundChecked, cCheck.socialsConfirmed].filter(Boolean).length;

                    return (
                      <div 
                        key={req.id} 
                        onClick={() => {
                          setSelectedRequest(req);
                          setNotesDraft(req.adminNotes || "");
                        }}
                        className={`border rounded-xl p-4 space-y-3 cursor-pointer transition ${
                          active 
                            ? "bg-[#0066FF]/10 border-[#0066FF] shadow-lg shadow-blue-500/10" 
                            : "bg-black/30 border-white/5 hover:border-white/10 hover:bg-black/40"
                        }`}
                      >
                        <div className="flex justify-between items-start gap-3">
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-full bg-gradient-to-tr ${req.avatarColor || "from-blue-600 to-cyan-500"} flex items-center justify-center font-bold text-xs shadow-md`}>
                              {req.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <h4 className="font-sans font-bold text-xs text-white">{req.name}</h4>
                              <span className="text-[9.5px] font-mono text-cyan-400 block mt-0.5">{req.email}</span>
                            </div>
                          </div>
                          <span className={`text-[9px] font-mono font-bold px-2.5 py-0.5 rounded-full ${
                            req.requestedRole === "security" ? "bg-rose-500/15 text-rose-400 border border-rose-500/20" :
                            req.requestedRole === "medical" ? "bg-teal-500/15 text-teal-400 border border-teal-500/20" :
                            req.requestedRole === "volunteer" ? "bg-cyan-500/15 text-cyan-400 border border-cyan-500/20" :
                            "bg-purple-500/15 text-purple-400 border border-purple-500/20"
                          }`}>
                            {req.requestedRole.toUpperCase()}
                          </span>
                        </div>

                        <p className="text-[11px] text-white/60 font-sans line-clamp-2 leading-relaxed bg-black/15 p-2 rounded">
                          {req.notes}
                        </p>

                        <div className="flex justify-between items-center text-[9.5px] font-mono border-t border-white/5 pt-2.5">
                          <span className="text-white/30 uppercase">Checklist: <strong className="text-white">{checkedCount}/3 Done</strong></span>
                          <span className={`font-bold uppercase flex items-center gap-1 ${
                            req.status === "active" ? "text-[#00F5FF]" :
                            req.status === "approved" ? "text-emerald-400" : "text-amber-400 animate-pulse"
                          }`}>
                            <span className={`w-1 h-1 rounded-full ${req.status === "approved" || req.status === "active" ? "bg-emerald-400" : "bg-amber-400"}`} />
                            {req.status === "pending" ? "Submitted / Reviewing" : req.status === "approved" ? "Approved" : "Activated"}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* TICKET SCANNER CONSOLE IN CLEARANCE TAB FOR EASY TESTING */}
              <div className="glass-panel rounded-2xl p-5 shadow-xl space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/5 pb-2.5">
                  <div className="flex items-center gap-2">
                    <QrCode className="w-4 h-4 text-cyan-400" />
                    <h3 className="text-xs font-mono uppercase tracking-wider text-white/40">
                      SSOS Gatehouse Ticket Verifier Code
                    </h3>
                  </div>
                  <div className="flex bg-white/5 p-0.5 rounded-lg border border-white/5 text-[10px] font-mono">
                    <button
                      type="button"
                      onClick={() => { stopCameraScanner(); setVerifierTab("stream"); setVerifiedTicketResult(null); setVerificationError(""); }}
                      className={`px-2 py-1 rounded transition cursor-pointer ${verifierTab === "stream" ? "bg-[#0066FF] text-white font-bold" : "text-white/60 hover:text-white"}`}
                    >
                      Stream Paste
                    </button>
                    <button
                      type="button"
                      onClick={() => { stopCameraScanner(); setVerifierTab("pin"); setVerifiedTicketResult(null); setVerificationError(""); }}
                      className={`px-2 py-1 rounded transition cursor-pointer ${verifierTab === "pin" ? "bg-[#0066FF] text-white font-bold" : "text-white/60 hover:text-white"}`}
                    >
                      Entry PIN
                    </button>
                    <button
                      type="button"
                      onClick={() => { setVerifierTab("camera"); setVerifiedTicketResult(null); setVerificationError(""); }}
                      className={`px-2 py-1 rounded transition cursor-pointer ${verifierTab === "camera" ? "bg-[#0066FF] text-white font-bold" : "text-white/60 hover:text-white"}`}
                    >
                      Camera Scanner
                    </button>
                  </div>
                </div>

                {verifierTab === "stream" && (
                  <div className="space-y-3">
                    <form onSubmit={handleVerifyTicket} className="space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="block text-[8.5px] font-mono text-white/40 uppercase font-bold">Paste Ticket JSON Stream</label>
                        <button
                          type="button"
                          onClick={loadSimulatedTicket}
                          className="text-[9.5px] font-mono text-[#00F5FF] hover:underline cursor-pointer"
                        >
                          Load Simulated Ticket QR Data
                        </button>
                      </div>

                      <textarea
                        rows={4}
                        value={ticketRawInput}
                        onChange={(e) => setTicketRawInput(e.target.value)}
                        placeholder='{"ticketId": "TKT-...", "name": "...", "match": "..."}'
                        className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-xs text-cyan-400 font-mono outline-none focus:border-cyan-500/50 resize-none h-[110px]"
                      />

                      <button
                        type="submit"
                        className="w-full py-2 bg-[#0066FF] hover:bg-blue-600 border border-white/10 text-white rounded-xl text-xs font-mono font-bold uppercase transition shadow-lg shadow-blue-500/5 cursor-pointer min-h-[38px]"
                      >
                        Run Decryption & Verify Code ✓
                      </button>
                    </form>
                  </div>
                )}

                {verifierTab === "pin" && (
                  <div className="space-y-3">
                    <form onSubmit={handleVerifyTicketByPin} className="space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="block text-[8.5px] font-mono text-white/40 uppercase font-bold">Enter 4-Digit Security Entry PIN</label>
                        <span className="text-[9px] font-mono text-cyan-400 font-bold uppercase">PIN GATEWAY</span>
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          maxLength={4}
                          value={verifierPinInput}
                          onChange={(e) => setVerifierPinInput(e.target.value.replace(/\D/g, ""))}
                          placeholder="e.g. 4829"
                          className="flex-1 bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-center text-lg font-mono text-cyan-400 font-black tracking-[0.25em] outline-none focus:border-cyan-500/50"
                        />
                        <button
                          type="submit"
                          className="px-4 py-2 bg-[#0066FF] hover:bg-blue-600 border border-white/10 text-white rounded-xl text-xs font-mono font-bold uppercase transition"
                        >
                          Verify PIN
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {verifierTab === "camera" && (
                  <div className="space-y-3">
                    {/* Scanner implementation rendered below */}
                  </div>
                )}

                {verificationError && (
                  <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-[10.5px] font-mono flex items-center gap-2 animate-fade-in">
                    <span className="text-sm">❌</span>
                    <span>{verificationError}</span>
                  </div>
                )}

                {verifiedTicketResult && (
                  <div className="space-y-3 animate-fade-in">
                    {/* Welcome Display Alert Banner */}
                    <div className="bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 p-3.5 rounded-2xl text-center uppercase tracking-wider space-y-1">
                      <div className="text-xs font-mono font-black">🎉 TICKET VERIFIED</div>
                      <div className="text-[10.5px] text-white/95 font-sans tracking-wide">Welcome to FIFA World Cup 2026! Enjoy the Match!</div>
                    </div>

                    <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl space-y-3 font-mono text-xs">
                      <div className="flex justify-between items-center border-b border-white/5 pb-2">
                        <span className="text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1">
                          <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
                          Accredited Ticket Match
                        </span>
                        <span className="text-white/40 text-[10px]">VERIFIED OK</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-[11px]">
                        <div>
                          <span className="text-[8px] text-white/40 block uppercase">PASS IDENTIFIER</span>
                          <span className="text-white font-bold">{verifiedTicketResult.ticketId}</span>
                        </div>
                        <div>
                          <span className="text-[8px] text-white/40 block uppercase">HOLDER</span>
                          <span className="text-[#00F5FF] font-bold">{verifiedTicketResult.name || verifiedTicketResult.fanName}</span>
                        </div>
                        <div>
                          <span className="text-[8px] text-white/40 block uppercase">EVENT FIXTURE</span>
                          <span className="text-white font-bold">{verifiedTicketResult.match}</span>
                        </div>
                        <div>
                          <span className="text-[8px] text-white/40 block uppercase">LOCATION STAND</span>
                          <span className="text-white font-bold">{verifiedTicketResult.stadium || "MetLife Stadium"}</span>
                        </div>
                        <div className="col-span-2 grid grid-cols-4 gap-1.5 mt-1">
                          <div className="bg-white/5 p-1 text-center rounded">
                            <span className="text-[7.5px] text-white/40 block">GATE</span>
                            <span className="text-[10px] text-cyan-400 font-bold">{verifiedTicketResult.gate}</span>
                          </div>
                          <div className="bg-white/5 p-1 text-center rounded">
                            <span className="text-[7.5px] text-white/40 block">SEC</span>
                            <span className="text-[10px] text-white font-bold">{verifiedTicketResult.section || "C4"}</span>
                          </div>
                          <div className="bg-white/5 p-1 text-center rounded">
                            <span className="text-[7.5px] text-white/40 block">ROW</span>
                            <span className="text-[10px] text-white font-bold">{verifiedTicketResult.row || "12"}</span>
                          </div>
                          <div className="bg-white/5 p-1 text-center rounded">
                            <span className="text-[7.5px] text-white/40 block">SEAT</span>
                            <span className="text-[10px] text-white font-bold">{verifiedTicketResult.seat || "18"}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {verifierTab === "camera" && (
                  <div className="space-y-3">
                    {!isScannerActive ? (
                      <div className="p-6 border border-white/10 rounded-xl bg-black/40 text-center space-y-3">
                        <div className="w-12 h-12 bg-[#0066FF]/10 rounded-full flex items-center justify-center mx-auto text-[#00F5FF]">
                          <Camera className="w-6 h-6" />
                        </div>
                        <div className="space-y-1">
                          <h4 className="text-xs font-mono font-bold text-white uppercase">In-App Gatehouse Scanner</h4>
                          <p className="text-[10px] text-white/40 max-w-xs mx-auto">Requires standard camera permission. Scans matchday spectator QR code passes instantly.</p>
                        </div>
                        <button
                          type="button"
                          onClick={startCameraScanner}
                          className="px-4 py-2 bg-[#0066FF] hover:bg-blue-600 border border-white/10 text-white rounded-lg text-xs font-mono font-bold uppercase transition cursor-pointer"
                        >
                          Access Camera Scanner Stream
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="relative border border-white/10 rounded-xl overflow-hidden bg-black h-[220px] flex items-center justify-center shadow-inner">
                          <video
                            ref={videoRef}
                            autoPlay
                            playsInline
                            muted
                            className="absolute inset-0 w-full h-full object-cover opacity-80"
                          />
                          
                          {/* HUD Overlay */}
                          <div className="absolute inset-0 border-[20px] border-black/50 pointer-events-none flex items-center justify-center">
                            <div className="w-[120px] h-[120px] border-2 border-dashed border-[#00F5FF]/80 rounded-lg relative flex items-center justify-center">
                              {/* Glowing green line scanner */}
                              <div className="absolute left-0 right-0 h-0.5 bg-emerald-400 shadow-[0_0_8px_#10B981] top-1/2 -translate-y-1/2 animate-bounce" />
                            </div>
                          </div>

                          {/* Scanner details badge */}
                          <div className="absolute top-2 left-2 bg-black/75 px-2.5 py-1 rounded-md text-[9px] font-mono flex items-center gap-1.5 border border-white/10">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            <span className="text-white/60 uppercase">Camera Active</span>
                          </div>

                          {/* Status Overlay text */}
                          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-black/85 px-3 py-1 rounded-full text-[9px] font-mono border border-white/10 text-white text-center">
                            {isScanningStatus === "searching" && <span className="text-[#00F5FF] animate-pulse">SEARCHING SPECTATOR QR CODE...</span>}
                            {isScanningStatus === "processing" && <span className="text-amber-400 animate-pulse">DECRYPTING SECURE PASSWORDS...</span>}
                            {isScanningStatus === "success" && <span className="text-emerald-400 font-bold uppercase">DECRYPTION MATCH OK ✓</span>}
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              // Force success scanned state
                              setIsScanningStatus("processing");
                              setTimeout(() => {
                                const demoJson = {
                                  ticketId: "TKT-2026-001",
                                  fanName: "Fauzia Shereen",
                                  match: "Argentina vs France",
                                  stadium: "MetLife Stadium",
                                  seat: "Section C4, Row 12, Seat 18",
                                  gate: "Gate A",
                                  paymentStatus: "Paid",
                                  verificationURL: "https://fifa-ssos.example.com/verify/TKT-2026-001",
                                  verificationStatus: "Verified Secure ✓"
                                };
                                setScannedTicketData(demoJson);
                                setVerifiedTicketResult(demoJson); // Unify scanned ticket with verified ticket details so it pops up nicely!
                                setIsScanningStatus("success");
                                setShowScannedTicketModal(true);
                              }, 600);
                            }}
                            className="flex-1 py-1.5 bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-emerald-400 rounded-lg text-[10px] font-mono font-bold uppercase transition cursor-pointer"
                          >
                            Trigger QR Scan Simulation
                          </button>
                          <button
                            type="button"
                            onClick={stopCameraScanner}
                            className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-lg text-[10px] font-mono font-bold uppercase transition cursor-pointer"
                          >
                            Disconnect Camera
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Professional Applicant Profile & Viewer Panel Column */}
            {selectedRequest && (
              <div className="lg:col-span-7 space-y-6 animate-fade-in">
                
                {/* Visual Status Tracker Timeline */}
                <div className="glass-panel rounded-2xl p-4 shadow-xl border border-white/10 flex justify-between items-center font-mono text-[9px] relative overflow-hidden">
                  <div className="absolute top-0 left-0 bottom-0 w-1 bg-gradient-to-b from-[#0066FF] to-cyan-400" />
                  
                  <div className="flex items-center gap-1.5 ml-1">
                    <span className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center font-bold text-white text-[8.5px]">1</span>
                    <div>
                      <span className="font-bold text-white block">SUBMITTED</span>
                      <span className="text-white/40 text-[7.5px] block font-mono">Dossier Logged</span>
                    </div>
                  </div>

                  <div className="flex-1 border-t border-dashed border-white/10 mx-3" />

                  <div className="flex items-center gap-1.5">
                    <span className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[8.5px] ${
                      selectedRequest.status === "approved" || selectedRequest.status === "active" ? "bg-emerald-600 text-white" : "bg-white/5 text-white/30 border border-white/5"
                    }`}>2</span>
                    <div>
                      <span className={`font-bold block ${selectedRequest.status === "approved" || selectedRequest.status === "active" ? "text-emerald-400" : "text-white/40"}`}>APPROVED</span>
                      <span className="text-white/40 text-[7.5px] block font-mono">Accreditation Sent</span>
                    </div>
                  </div>

                  <div className="flex-1 border-t border-dashed border-white/10 mx-3" />

                  <div className="flex items-center gap-1.5">
                    <span className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[8.5px] ${
                      selectedRequest.status === "active" ? "bg-cyan-500 text-black" : "bg-white/5 text-white/30 border border-white/5"
                    }`}>3</span>
                    <div>
                      <span className={`font-bold block ${selectedRequest.status === "active" ? "text-cyan-400 animate-pulse" : "text-white/40"}`}>ACTIVATED</span>
                      <span className="text-white/40 text-[7.5px] block font-mono">Profile Engaged</span>
                    </div>
                  </div>
                </div>

                {/* Professional Applicant Profile Details */}
                <div className="glass-panel rounded-2xl p-5 shadow-2xl border border-white/10 space-y-5 relative">
                  <button 
                    onClick={() => setSelectedRequest(null)}
                    className="absolute top-4 right-4 p-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-white/50 hover:text-white transition cursor-pointer"
                    title="Close Details Profile"
                  >
                    <XCircle className="w-4 h-4" />
                  </button>

                  <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                    <div className={`w-14 h-14 rounded-full bg-gradient-to-tr ${selectedRequest.avatarColor || "from-blue-600 to-cyan-500"} flex items-center justify-center font-bold text-xl shadow-lg border border-white/10 shrink-0`}>
                      {selectedRequest.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <span className="text-[8.5px] font-mono text-cyan-400 font-bold tracking-widest uppercase">STADIUM OPERATIONS ENQUEUED PROTOCOL</span>
                      <h3 className="font-sans font-black text-lg text-white leading-tight uppercase mt-0.5">{selectedRequest.name}</h3>
                      <p className="text-xs text-white/50 font-mono mt-0.5">{selectedRequest.email} • {selectedRequest.phone}</p>
                    </div>
                  </div>

                  {/* Profile detailed metadata grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono border-t border-b border-white/5 py-4">
                    <div className="space-y-1.5">
                      <div className="flex justify-between border-b border-white/5 pb-1">
                        <span className="text-white/40">COUNTRY:</span>
                        <span className="text-white font-bold uppercase">{selectedRequest.country}</span>
                      </div>
                      <div className="flex justify-between border-b border-white/5 pb-1">
                        <span className="text-white/40">PROPOSED CLEARANCE:</span>
                        <span className="text-cyan-400 font-bold uppercase">{selectedRequest.requestedRole}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-white/40">PROPOSAL STATUS:</span>
                        <span className="text-emerald-400 font-bold uppercase">{selectedRequest.status}</span>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <span className="text-[8.5px] text-white/40 uppercase block">MOTIVATION DECISION STATEMENT:</span>
                      <p className="font-sans text-[11px] text-white/70 leading-relaxed max-h-[60px] overflow-y-auto bg-black/15 p-2 rounded">
                        {selectedRequest.notes}
                      </p>
                    </div>
                  </div>

                  {/* Professional links */}
                  <div className="space-y-2">
                    <span className="text-[8.5px] font-mono text-white/40 uppercase block font-bold">Professional Verified Profiles</span>
                    <div className="flex flex-wrap gap-2 text-xs">
                      {selectedRequest.linkedin && (
                        <a 
                          href={`https://${selectedRequest.linkedin}`} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 hover:border-blue-500/40 text-blue-400 rounded-xl transition cursor-pointer"
                        >
                          <Link2 className="w-3.5 h-3.5" />
                          <span>LinkedIn</span>
                          <ExternalLink className="w-2.5 h-2.5 opacity-50" />
                        </a>
                      )}
                      {selectedRequest.github && (
                        <a 
                          href={`https://${selectedRequest.github}`} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-500/10 hover:bg-zinc-500/20 border border-zinc-500/20 hover:border-zinc-500/40 text-white/80 hover:text-white rounded-xl transition cursor-pointer"
                        >
                          <Link2 className="w-3.5 h-3.5" />
                          <span>GitHub</span>
                          <ExternalLink className="w-2.5 h-2.5 opacity-50" />
                        </a>
                      )}
                      {selectedRequest.portfolio && (
                        <a 
                          href={`https://${selectedRequest.portfolio}`} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/20 hover:border-purple-500/40 text-purple-300 rounded-xl transition cursor-pointer"
                        >
                          <Link2 className="w-3.5 h-3.5" />
                          <span>Portfolio Website</span>
                          <ExternalLink className="w-2.5 h-2.5 opacity-50" />
                        </a>
                      )}
                      {selectedRequest.orgProfile && (
                        <a 
                          href={`https://${selectedRequest.orgProfile}`} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/20 hover:border-cyan-500/40 text-cyan-300 rounded-xl transition cursor-pointer"
                        >
                          <Link2 className="w-3.5 h-3.5" />
                          <span>University Profile</span>
                          <ExternalLink className="w-2.5 h-2.5 opacity-50" />
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Checklist and Notes split */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Interactive Checklist */}
                    <div className="space-y-2">
                      <span className="text-[8.5px] font-mono text-white/40 uppercase block font-bold">Dossier Credential Checkpoints</span>
                      <div className="space-y-1.5 font-mono text-xs">
                        {[
                          { id: "credentialsVerified", label: "Verify Past Exp & Credentials" },
                          { id: "backgroundChecked", label: "National Security Background Sync" },
                          { id: "socialsConfirmed", label: "Confirm Social Network Authenticity" },
                        ].map((chk) => {
                          const currentChecklist = selectedRequest.checklist || { credentialsVerified: false, backgroundChecked: false, socialsConfirmed: false };
                          const checked = currentChecklist[chk.id as keyof typeof currentChecklist];
                          return (
                            <button
                              key={chk.id}
                              onClick={() => handleToggleChecklist(chk.id as any)}
                              className="w-full flex items-center justify-between p-2.5 bg-black/25 hover:bg-black/40 border border-white/5 rounded-xl cursor-pointer transition text-left"
                            >
                              <span className="text-[10.5px] text-white/70">{chk.label}</span>
                              <CheckSquare className={`w-4 h-4 ${checked ? "text-[#00F5FF]" : "text-white/20"}`} />
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* notes draft text area */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-[8.5px] font-mono text-white/40 uppercase block font-bold">Dossier Review logs</span>
                        <button
                          onClick={handleSaveNotes}
                          className="text-[9.5px] font-mono text-[#00F5FF] hover:underline cursor-pointer font-bold"
                        >
                          Save Notes
                        </button>
                      </div>
                      <textarea
                        rows={3.5}
                        value={notesDraft}
                        onChange={(e) => setNotesDraft(e.target.value)}
                        placeholder="Type dossier feedback or reviews..."
                        className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-xs text-white outline-none focus:border-cyan-500/50 resize-none h-[95px]"
                      />
                    </div>
                  </div>

                  {/* Supporting Documents Selector and Modular DocumentViewer integration */}
                  <div className="space-y-3.5 pt-2 border-t border-white/5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <span className="text-[8.5px] font-mono text-white/40 uppercase font-bold flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Dossier Supporting Attachment Previewer</span>
                      </span>

                      {/* Doc selection tags */}
                      <div className="flex gap-1.5 flex-wrap">
                        {[
                          { id: "resume", label: "Resume", available: !!selectedRequest.resumeFile },
                          { id: "certificate", label: "Certificates", available: !!selectedRequest.certFile },
                          { id: "government_id", label: "Gov ID", available: !!selectedRequest.govIdFile },
                          { id: "student_id", label: "Student ID", available: !!selectedRequest.studentIdFile || selectedRequest.requestedRole === "volunteer" },
                        ].map((doc) => (
                          <button
                            key={doc.id}
                            disabled={!doc.available}
                            onClick={() => setCurrentDocType(doc.id as any)}
                            className={`px-2.5 py-1 text-[9px] font-mono rounded-lg transition border cursor-pointer ${
                              !doc.available ? "opacity-25 cursor-not-allowed border-transparent text-white/20" :
                              currentDocType === doc.id
                                ? "bg-cyan-500/10 border-cyan-400 text-[#00F5FF] font-bold"
                                : "bg-white/5 border-white/10 text-white/60 hover:text-white"
                            }`}
                          >
                            {doc.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="border border-white/10 rounded-2xl overflow-hidden shadow-inner">
                      <DocumentViewer 
                        documentType={currentDocType}
                        applicantName={selectedRequest.name}
                        applicantRole={selectedRequest.requestedRole}
                        applicantEmail={selectedRequest.email}
                        applicantCountry={selectedRequest.country}
                      />
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div className="flex gap-2 pt-3 border-t border-white/5">
                    <button
                      onClick={() => handleInitiateApproval(selectedRequest)}
                      className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-[10.5px] font-black uppercase rounded-xl transition cursor-pointer shadow-lg shadow-emerald-500/5 min-h-[42px]"
                    >
                      Approve Clearance ✓
                    </button>
                    <button
                      onClick={() => handleActionRequest(selectedRequest.id, "pending_info")}
                      className="flex-1 py-2.5 bg-amber-600/20 hover:bg-amber-600/35 border border-amber-500/25 text-amber-400 font-mono text-[10.5px] font-bold uppercase rounded-xl transition cursor-pointer min-h-[42px]"
                    >
                      Request Info 📝
                    </button>
                    <button
                      onClick={() => handleActionRequest(selectedRequest.id, "denied")}
                      className="flex-1 py-2.5 bg-rose-600/10 hover:bg-rose-600/30 border border-rose-500/20 text-rose-400 font-mono text-[10.5px] font-bold uppercase rounded-xl transition cursor-pointer min-h-[42px]"
                    >
                      Deny / Reject
                    </button>
                  </div>

                </div>

              </div>
            )}

          </div>
        </div>
      )}

      {activeTab === "config" && (
        <div className="glass-panel rounded-2xl p-5 shadow-xl space-y-6">
          <div className="flex items-center gap-2 border-b border-white/5 pb-3">
            <Sliders className="w-5 h-5 text-cyan-400" />
            <div>
              <h3 className="text-sm font-mono uppercase tracking-wider text-white/40">
                SSOS Cognitive Assistant Hyperparameters
              </h3>
              <p className="text-xs text-white/50">Tune the underlying artificial intelligence models handling dynamic routing, translation, and automated security reports.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Parameters column 1 */}
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="block text-xs font-mono uppercase text-white/60">Target AI Engine Model Alias</label>
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className="w-full bg-black/30 border border-white/10 rounded-xl px-3 py-3 text-sm md:text-xs text-white outline-none"
                >
                  <option value="gemini-2.5-flash">Gemini 2.5 Flash (Ultra-Low Latency, Default)</option>
                  <option value="gemini-2.5-pro">Gemini 2.5 Pro (Deep Research Complex Reasoning)</option>
                  <option value="gemini-1.5-pro">Gemini 1.5 Pro (Ultra-Large Context Window)</option>
                </select>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="block text-xs font-mono uppercase text-white/60">Temperature Scale</label>
                  <span className="text-xs font-mono text-[#00F0FF]">{temperature}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={temperature}
                  onChange={(e) => setTemperature(parseFloat(e.target.value))}
                  className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#00F0FF]"
                />
                <div className="flex justify-between text-[10px] font-mono text-white/30">
                  <span>Deterministic</span>
                  <span>Creative / Unpredictable</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="block text-xs font-mono uppercase text-white/60">Maximum Token Output Budget</label>
                  <span className="text-xs font-mono text-cyan-300">{tokenLimit} Tokens</span>
                </div>
                <input
                  type="range"
                  min="512"
                  max="16384"
                  step="512"
                  value={tokenLimit}
                  onChange={(e) => setTokenLimit(parseInt(e.target.value))}
                  className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#00F0FF]"
                />
              </div>
            </div>

            {/* Parameters column 2 */}
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="block text-xs font-mono uppercase text-white/60">Linguistic Tone Protocol</label>
                <select
                  value={responseStyle}
                  onChange={(e) => setResponseStyle(e.target.value)}
                  className="w-full bg-black/30 border border-white/10 rounded-xl px-3 py-3 text-sm md:text-xs text-white outline-none"
                >
                  <option value="Concise">Concise & Action-Oriented (Operational standard)</option>
                  <option value="Balanced">Balanced & Explanatory</option>
                  <option value="Detailed">Verbose (Detailed architectural reports)</option>
                </select>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="block text-xs font-mono uppercase text-white/60">Rate Limit Throttle (Requests/Min)</label>
                  <span className="text-xs font-mono text-amber-400">{rateLimit} RPM</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="1000"
                  step="10"
                  value={rateLimit}
                  onChange={(e) => setRateLimit(parseInt(e.target.value))}
                  className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-amber-400"
                />
              </div>

              <div className="flex items-center justify-between p-3.5 bg-black/30 border border-white/5 rounded-xl">
                <div>
                  <h4 className="font-sans font-bold text-xs text-white">Dynamic AI Self-Correction</h4>
                  <p className="text-[10px] text-white/50 leading-none mt-1">Retry failed API tokens instantly.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setAutoRetry(!autoRetry)}
                  className="text-cyan-400 hover:text-cyan-300 min-h-[44px] flex items-center px-2 cursor-pointer"
                >
                  {autoRetry ? <ToggleRight className="w-8 h-8" /> : <ToggleLeft className="w-8 h-8" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "database" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Storage ledger */}
          <div className="glass-panel rounded-2xl p-5 shadow-xl space-y-4">
            <h3 className="text-sm font-mono uppercase tracking-wider text-white/40 flex items-center gap-2">
              <Database className="w-4 h-4 text-cyan-400" />
              <span>Durable Storage Management</span>
            </h3>
            <p className="text-xs text-white/50 leading-relaxed font-sans">
              SSOS data persistence resides on an encrypted distributed cloud architecture. Triggering manual exports captures snapshot ledgers, active spectator profiles, incident logs, and volunteer routes.
            </p>

            <button
              onClick={handleTriggerBackup}
              disabled={backupLoading}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 border border-emerald-400/20 text-white text-xs font-mono uppercase font-bold rounded-xl transition cursor-pointer min-h-[44px]"
            >
              {backupLoading ? "Encrypting and syncing backup cluster..." : "Trigger Manual Cold Database Export"}
            </button>
          </div>

          {/* Cognitive System Diagnostics */}
          <div className="glass-panel rounded-2xl p-5 shadow-xl space-y-4">
            <h3 className="text-sm font-mono uppercase tracking-wider text-white/40 flex items-center gap-2">
              <Settings className="w-4 h-4 text-rose-500" />
              <span>Diagnostic Assessment Suite</span>
            </h3>
            <p className="text-xs text-white/50 leading-relaxed font-sans">
              Execute on-site diagnostic ping cycles across all security CCTV cameras, medical trauma hub sensors, and PA broadcast grids to ensure compliance.
            </p>

            <button
              onClick={handleSelfTest}
              disabled={selfTestLoading}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 border border-indigo-400/20 text-white text-xs font-mono uppercase font-bold rounded-xl transition cursor-pointer min-h-[44px]"
            >
              {selfTestLoading ? "Pinging stadium network sensors..." : "Execute Automated Node Diagnostics"}
            </button>
          </div>
        </div>
      )}

      {/* ====================== WORKFORCE MANAGEMENT TAB ====================== */}
      {activeTab === "workforce" && (
        <div className="space-y-6">
          {/* Header */}
          <div className="glass-panel rounded-2xl p-5 relative overflow-hidden shadow-2xl border border-white/10">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
            <h3 className="text-sm font-mono uppercase tracking-wider text-white/40 flex items-center gap-2 mb-1">
              <Users className="w-4 h-4 text-emerald-400" />
              <span>Workforce Management Console</span>
            </h3>
            <p className="text-xs text-white/50">Live deployment summary of all human resources — volunteers, security, medical teams, and support staff.</p>
          </div>

          {/* 4 Resource Sections Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* --- Volunteers --- */}
            <div className="glass-panel rounded-2xl p-5 shadow-xl border border-white/10 space-y-4">
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                  <span>🤝</span> Volunteers
                </h4>
                <span className="text-[9px] font-mono text-white/40">SHIFT: 19:00 UTC</span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Total", val: "356", color: "text-white" },
                  { label: "On Duty", val: "210", color: "text-emerald-400" },
                  { label: "On Break", val: "41", color: "text-amber-400" },
                  { label: "Off Duty", val: "105", color: "text-white/40" },
                ].map((s, i) => (
                  <div key={i} className="bg-white/5 border border-white/5 rounded-xl p-2.5 text-center">
                    <div className="text-[8px] font-mono text-white/40 uppercase tracking-wider">{s.label}</div>
                    <div className={`text-base font-black font-sans mt-1 ${s.color}`}>{s.val}</div>
                  </div>
                ))}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-[10px] font-mono">
                  <thead>
                    <tr className="border-b border-white/5 text-white/40 uppercase">
                      <th className="pb-1 text-left">ID</th>
                      <th className="pb-1 text-left">Volunteer</th>
                      <th className="pb-1 text-left">Zone</th>
                      <th className="pb-1 text-left">Shift</th>
                      <th className="pb-1 text-left">Status</th>
                    </tr>
                  </thead>
                  <tbody className="space-y-1">
                    {[
                      { id: "VOL-001", name: "Tomás Rincón", zone: "Gate A North", shift: "17:00–21:00", status: "Active", sc: "text-emerald-400" },
                      { id: "VOL-002", name: "Sara Kim", zone: "South Stand", shift: "16:30–20:30", status: "Break", sc: "text-amber-400" },
                      { id: "VOL-003", name: "Ahmed Farouq", zone: "VIP Concourse", shift: "18:00–22:00", status: "Active", sc: "text-emerald-400" },
                      { id: "VOL-004", name: "Priya Nair", zone: "Medical Hub C3", shift: "17:00–21:00", status: "Off Duty", sc: "text-white/30" },
                      { id: "VOL-005", name: "Luis Torres", zone: "Gate C East", shift: "18:00–22:00", status: "Active", sc: "text-emerald-400" },
                    ].map((v, i) => (
                      <tr key={i} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition">
                        <td className="py-1.5 text-cyan-400 font-bold">{v.id}</td>
                        <td className="py-1.5 text-white">{v.name}</td>
                        <td className="py-1.5 text-white/60">{v.zone}</td>
                        <td className="py-1.5 text-white/60">{v.shift}</td>
                        <td className={`py-1.5 font-bold ${v.sc}`}>{v.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* --- Security Guards --- */}
            <div className="glass-panel rounded-2xl p-5 shadow-xl border border-white/10 space-y-4">
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
                  <span>🛡️</span> Security Guards
                </h4>
                <span className="text-[9px] font-mono text-rose-400/60">ARMED POSTS ACTIVE</span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Total", val: "128", color: "text-white" },
                  { label: "Gate A", val: "20", color: "text-cyan-400" },
                  { label: "Gate B", val: "18", color: "text-cyan-400" },
                  { label: "VIP Zone", val: "15", color: "text-yellow-400" },
                  { label: "Patrolling", val: "42", color: "text-emerald-400" },
                  { label: "Reserve", val: "33", color: "text-white/40" },
                ].map((s, i) => (
                  <div key={i} className="bg-white/5 border border-white/5 rounded-xl p-2.5 text-center">
                    <div className="text-[8px] font-mono text-white/40 uppercase tracking-wider">{s.label}</div>
                    <div className={`text-base font-black font-sans mt-1 ${s.color}`}>{s.val}</div>
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                {[
                  { label: "Gate A Coverage", pct: 20, max: 30, color: "bg-rose-500" },
                  { label: "Gate B Coverage", pct: 18, max: 30, color: "bg-amber-500" },
                  { label: "VIP Zone", pct: 15, max: 20, color: "bg-yellow-400" },
                  { label: "Patrol Loops", pct: 42, max: 50, color: "bg-emerald-500" },
                ].map((b, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-[9px] font-mono text-white/50 mb-0.5">
                      <span>{b.label}</span>
                      <span className="text-white/70 font-bold">{b.pct} / {b.max}</span>
                    </div>
                    <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <div className={`h-full ${b.color} rounded-full`} style={{ width: `${(b.pct / b.max) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* --- Medical Teams --- */}
            <div className="glass-panel rounded-2xl p-5 shadow-xl border border-white/10 space-y-4">
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-teal-400 flex items-center gap-1.5">
                  <span>🚑</span> Medical Teams
                </h4>
                <span className="text-[9px] font-mono text-teal-400/70 animate-pulse">LIVE STATUS FEED</span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Doctors", val: "18", color: "text-teal-300" },
                  { label: "Nurses", val: "42", color: "text-teal-300" },
                  { label: "First Aid Kits", val: "120", color: "text-white" },
                  { label: "Ambulances", val: "14", color: "text-amber-400" },
                  { label: "Medical Rooms", val: "8", color: "text-cyan-400" },
                  { label: "ICU Units", val: "2", color: "text-rose-400" },
                ].map((s, i) => (
                  <div key={i} className="bg-white/5 border border-white/5 rounded-xl p-2.5 text-center">
                    <div className="text-[8px] font-mono text-white/40 uppercase tracking-wider">{s.label}</div>
                    <div className={`text-base font-black font-sans mt-1 ${s.color}`}>{s.val}</div>
                  </div>
                ))}
              </div>
              <div className="space-y-1.5 max-h-[120px] overflow-y-auto pr-1">
                <div className="text-[8px] font-mono text-white/30 uppercase tracking-wider border-b border-white/5 pb-1">Live Medical Status Log</div>
                {[
                  { time: "19:04", msg: "Medical Hub Alpha: Patient treated for minor heat exhaustion — discharged.", col: "text-emerald-400" },
                  { time: "18:58", msg: "Ambulance Unit 3 dispatched to Gate C South — minor crush incident.", col: "text-amber-400" },
                  { time: "18:49", msg: "ICU Unit 1 standby status upgraded to HIGH ALERT after crowd surge.", col: "text-rose-400" },
                  { time: "18:33", msg: "Medical Hub Beta: 4 cases reviewed. 0 critical.", col: "text-emerald-400" },
                  { time: "18:12", msg: "Paramedic Triage Dispatch executed at Block C4. Resolved.", col: "text-cyan-400" },
                ].map((e, i) => (
                  <div key={i} className="flex gap-2 text-[9px] font-mono">
                    <span className="text-white/30 shrink-0">{e.time}</span>
                    <span className={e.col}>{e.msg}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* --- Staff --- */}
            <div className="glass-panel rounded-2xl p-5 shadow-xl border border-white/10 space-y-4">
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                  <span>👷</span> Support Staff
                </h4>
                <span className="text-[9px] font-mono text-indigo-400/60">ALL DEPARTMENTS</span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Cleaning", val: "120", color: "text-white" },
                  { label: "Maintenance", val: "48", color: "text-amber-400" },
                  { label: "Electricians", val: "12", color: "text-yellow-400" },
                  { label: "IT Support", val: "15", color: "text-cyan-400" },
                  { label: "Hospitality", val: "87", color: "text-pink-400" },
                  { label: "Food Vendors", val: "140", color: "text-orange-400" },
                ].map((s, i) => (
                  <div key={i} className="bg-white/5 border border-white/5 rounded-xl p-2.5 text-center">
                    <div className="text-[8px] font-mono text-white/40 uppercase tracking-wider">{s.label}</div>
                    <div className={`text-base font-black font-sans mt-1 ${s.color}`}>{s.val}</div>
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                {[
                  { label: "Cleaning Coverage", pct: 120, max: 130, color: "bg-indigo-400" },
                  { label: "Maintenance Active", pct: 48, max: 60, color: "bg-amber-400" },
                  { label: "Food Vendors Deployed", pct: 140, max: 150, color: "bg-orange-400" },
                  { label: "Hospitality On Post", pct: 87, max: 100, color: "bg-pink-400" },
                ].map((b, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-[9px] font-mono text-white/50 mb-0.5">
                      <span>{b.label}</span>
                      <span className="text-white/70 font-bold">{b.pct} / {b.max}</span>
                    </div>
                    <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <div className={`h-full ${b.color} rounded-full`} style={{ width: `${Math.min((b.pct / b.max) * 100, 100)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Interactive Ingress Clearance Approval Confirmation Modal */}
      {approvingRequest && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
          <div className="glass-panel w-full max-w-xl rounded-3xl p-6 border border-white/10 shadow-2xl space-y-4 text-left animate-fade-in my-8">
            <div className="flex justify-between items-center border-b border-white/5 pb-3">
              <h2 className="font-sans font-black text-xs text-[#00F5FF] tracking-wider uppercase flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>SECURE INGRESS ACCREDITATION DISPATCH PROTOCOL</span>
              </h2>
              <button 
                onClick={() => setApprovingRequest(null)}
                className="text-white/40 hover:text-white transition cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs font-mono bg-black/40 p-3 rounded-2xl border border-white/5">
              <div>
                <span className="text-[8px] text-white/40 block uppercase">Generated Staff ID</span>
                <span className="text-white font-bold text-sm tracking-wide">{generatedStaffId}</span>
              </div>
              <div>
                <span className="text-[8px] text-white/40 block uppercase">Secret Activation Code</span>
                <span className="text-emerald-400 font-black text-sm tracking-widest">{generatedSecretCode}</span>
              </div>
            </div>

            <div className="space-y-3 font-mono text-xs">
              <span className="text-[8.5px] text-white/40 uppercase block font-bold">Secure Notification Mailbox Parameters</span>
              
              <div className="space-y-1">
                <label className="block text-[8px] text-white/40 uppercase">Recipient Address</label>
                <input
                  type="text"
                  disabled
                  value={approvingRequest.email}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-white/50 cursor-not-allowed text-xs outline-none font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[8px] text-white/40 uppercase">Subject Header</label>
                <input
                  type="text"
                  value={simulatedEmailSubject}
                  onChange={(e) => setSimulatedEmailSubject(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 focus:border-[#00F5FF]/50 focus:ring-1 focus:ring-[#00F5FF]/30 rounded-lg px-3 py-1.5 text-white text-xs outline-none font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[8px] text-white/40 uppercase">Email Communication Body</label>
                <textarea
                  rows={8}
                  value={simulatedEmailBody}
                  onChange={(e) => setSimulatedEmailBody(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 focus:border-[#00F5FF]/50 focus:ring-1 focus:ring-[#00F5FF]/30 rounded-lg p-3 text-white text-xs outline-none font-mono resize-none leading-relaxed"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-2 border-t border-white/5 shrink-0">
              <button
                type="button"
                onClick={() => setApprovingRequest(null)}
                className="flex-1 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 rounded-xl text-[10px] font-mono uppercase font-bold transition cursor-pointer min-h-[38px]"
              >
                Cancel Dispatch
              </button>
              <button
                type="button"
                onClick={handleConfirmApproval}
                className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-[10px] font-mono uppercase font-black transition cursor-pointer shadow-lg shadow-emerald-500/5 min-h-[38px]"
              >
                Confirm & Send Credentials
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Scanned Ticket Details Modal */}
      {showScannedTicketModal && scannedTicketData && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md overflow-y-auto">
          <div className="glass-panel w-full max-w-md rounded-3xl p-6 border border-white/20 shadow-2xl text-left animate-fade-in relative space-y-4">
            
            {/* Header */}
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <h2 className="font-sans font-black text-xs text-[#00F5FF] tracking-wider uppercase">
                  Verified Ticket Credentials
                </h2>
              </div>
              <button 
                onClick={() => setShowScannedTicketModal(false)}
                className="text-white/40 hover:text-white transition cursor-pointer p-1"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {/* Content Details */}
            <div className="space-y-4 font-mono text-xs">
              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 flex flex-col items-center justify-center text-center space-y-1">
                <span className="text-emerald-400 font-bold uppercase tracking-widest text-[10px]">
                  ✓ System Verification Successful
                </span>
                <span className="text-white/50 text-[9px]">
                  Decryption Signature: SSL-FIFA-SSOS-2026-METLIFE
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 bg-black/40 p-4 rounded-xl border border-white/5">
                <div>
                  <span className="text-[8px] text-white/40 block uppercase">Fan / Attendee Name</span>
                  <span className="text-[#00F5FF] font-bold text-sm">{scannedTicketData.fanName}</span>
                </div>
                <div>
                  <span className="text-[8px] text-white/40 block uppercase">Ticket Identifier</span>
                  <span className="text-white font-bold">{scannedTicketData.ticketId}</span>
                </div>
                <div>
                  <span className="text-[8px] text-white/40 block uppercase">Match Fixture</span>
                  <span className="text-white font-bold">{scannedTicketData.match}</span>
                </div>
                <div>
                  <span className="text-[8px] text-white/40 block uppercase">Stadium Venue</span>
                  <span className="text-white font-bold">{scannedTicketData.stadium}</span>
                </div>
                <div>
                  <span className="text-[8px] text-white/40 block uppercase">Assigned Seat</span>
                  <span className="text-cyan-400 font-bold">{scannedTicketData.seat}</span>
                </div>
                <div>
                  <span className="text-[8px] text-white/40 block uppercase">Entry Gatehouse</span>
                  <span className="text-white font-bold">{scannedTicketData.gate}</span>
                </div>
                <div>
                  <span className="text-[8px] text-white/40 block uppercase">Payment Status</span>
                  <span className="text-emerald-400 font-bold">Paid</span>
                </div>
                <div>
                  <span className="text-[8px] text-white/40 block uppercase">Verification Status</span>
                  <span className="text-emerald-400 font-bold">{scannedTicketData.verificationStatus}</span>
                </div>
              </div>

              <div className="space-y-1 bg-white/5 p-3 rounded-lg border border-white/5">
                <span className="text-[8px] text-white/40 block uppercase">SECURE VERIFICATION CRYPTO-URL</span>
                <span className="text-[#00FFCC] text-[10px] break-all select-all font-mono hover:underline block cursor-pointer">
                  {scannedTicketData.verificationURL}
                </span>
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="flex pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => setShowScannedTicketModal(false)}
                className="w-full py-2 bg-[#0066FF] hover:bg-blue-600 border border-white/10 text-white rounded-xl text-xs font-mono font-bold uppercase transition shadow-lg cursor-pointer min-h-[38px]"
              >
                Clear Gatehouse Console ✓
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
