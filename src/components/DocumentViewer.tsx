import React, { useState } from "react";
import { 
  ZoomIn, ZoomOut, RotateCw, Maximize2, Minimize2, Download, FileText, 
  Award, ShieldCheck, CreditCard, CheckCircle2, RefreshCw 
} from "lucide-react";

interface DocumentViewerProps {
  documentType: "resume" | "certificate" | "government_id" | "student_id";
  applicantName: string;
  applicantRole: string;
  applicantEmail: string;
  applicantCountry: string;
  onCloseFullscreen?: () => void;
}

export default function DocumentViewer({ 
  documentType, 
  applicantName, 
  applicantRole,
  applicantEmail,
  applicantCountry
}: DocumentViewerProps) {
  const [zoom, setZoom] = useState<number>(100);
  const [rotation, setRotation] = useState<number>(0);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 15, 160));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 15, 70));
  const handleRotate = () => setRotation(prev => (prev + 90) % 360);

  const handleDownload = () => {
    // Generate simple text download to simulate download behavior perfectly
    const documentContent = `
=========================================
FIFA WORLD CUP 2026 - ACCREDITATION PORTAL
=========================================
DOCUMENT: ${documentType.toUpperCase()}
APPLICANT: ${applicantName}
REQUESTED ROLE: ${applicantRole.toUpperCase()}
EMAIL: ${applicantEmail}
COUNTRY: ${applicantCountry}
STATUS: SECURE AUDIT CHECKPASSED
TIMESTAMP: ${new Date().toISOString()}
=========================================
    `;
    const blob = new Blob([documentContent], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `FIFA_SSOS_${applicantName.replace(/\s+/g, "_")}_${documentType}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const renderDocumentContent = () => {
    switch (documentType) {
      case "resume":
        return (
          <div className="bg-white text-gray-800 p-8 rounded shadow-lg font-sans text-left space-y-4 border border-gray-200 w-full max-w-[650px] min-h-[500px]">
            <div className="border-b-2 border-blue-600 pb-3 flex justify-between items-start">
              <div>
                <h1 className="text-xl font-bold uppercase tracking-tight text-gray-900">{applicantName}</h1>
                <p className="text-xs font-mono text-blue-600 uppercase font-black">{applicantRole} Clearance Dossier</p>
              </div>
              <div className="text-right text-[10px] font-mono text-gray-500">
                <p>{applicantEmail}</p>
                <p>{applicantCountry}</p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-gray-900 border-b border-gray-300 pb-1">Professional Profile</h2>
                <p className="text-[11px] text-gray-600 mt-1 leading-relaxed">
                  Highly dedicated and security-screened professional seeking accreditation clearance to support stadium operations, crowd safety parameters, and team logistical tasks for the upcoming FIFA World Cup 2026 matches. Proven capacity in team coordinates and real-time incident resolution.
                </p>
              </div>

              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-gray-900 border-b border-gray-300 pb-1">Operational Experience</h2>
                <div className="space-y-2 mt-1.5">
                  <div>
                    <div className="flex justify-between text-[11px] font-bold text-gray-800">
                      <span>Operations Lead — Event Co-director</span>
                      <span>2023 - Present</span>
                    </div>
                    <p className="text-[10px] text-gray-500 font-mono">Stadium Operations Hub</p>
                    <p className="text-[10px] text-gray-600 leading-relaxed mt-0.5">
                      Coordinated high-volume spectator gates, monitored crowd vector densities, and supported medical/safety dispatches during major sports fixtures.
                    </p>
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] font-bold text-gray-800">
                      <span>Logistics Specialist</span>
                      <span>2021 - 2023</span>
                    </div>
                    <p className="text-[10px] text-gray-500 font-mono">Regional Sports Association</p>
                    <p className="text-[10px] text-gray-600 leading-relaxed mt-0.5">
                      Managed accreditation badge allocations for volunteers and contractors. Designed and audited stadium egress plans.
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-gray-900 border-b border-gray-300 pb-1">Education & Certifications</h2>
                <div className="grid grid-cols-2 gap-3 mt-1.5 text-[10.5px]">
                  <div>
                    <p className="font-bold text-gray-800">B.S. Sports Management</p>
                    <p className="text-gray-500">University of Stadium Logistics</p>
                  </div>
                  <div>
                    <p className="font-bold text-gray-800">First Aid & Safety Responders Code</p>
                    <p className="text-gray-500">Red Cross Federation</p>
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-gray-900 border-b border-gray-300 pb-1">Technical Skills</h2>
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {["Crowd Control", "Incident Command", "Multilingual Support", "Accreditation Auditing", "Database Management", "Logistical Coordination"].map((skill, idx) => (
                    <span key={idx} className="bg-gray-100 text-gray-700 border border-gray-200 text-[9px] px-2 py-0.5 rounded-full font-mono font-medium">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-3 flex justify-between items-center text-[9px] font-mono text-gray-400">
              <span>FIFA ACCREDITATION CORE SYSTEM 2026</span>
              <span className="text-blue-600 font-bold">DIGITAL RECORD ID: {Math.floor(Math.random() * 900000) + 100000}</span>
            </div>
          </div>
        );

      case "certificate":
        return (
          <div className="bg-gradient-to-br from-[#0c1630] to-[#040812] text-white p-8 rounded-2xl shadow-2xl border-2 border-yellow-500/30 text-center space-y-6 w-full max-w-[550px] min-h-[420px] flex flex-col justify-between relative overflow-hidden">
            {/* Holographic Watermarks */}
            <div className="absolute top-[-50px] left-[-50px] w-48 h-48 bg-yellow-500/5 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-[-50px] right-[-50px] w-48 h-48 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

            <div className="space-y-2 relative">
              <div className="w-12 h-12 bg-yellow-500/10 border border-yellow-500/20 rounded-full flex items-center justify-center text-yellow-500 mx-auto mb-2 text-xl shadow-lg">
                🏆
              </div>
              <h1 className="text-base font-mono font-black text-yellow-500 tracking-widest uppercase">FIFA STAFF CERTIFICATE</h1>
              <p className="text-[10px] font-mono text-white/50 tracking-widest uppercase">WORLD CUP ACCREDITATION OFFICE</p>
            </div>

            <div className="space-y-2 relative">
              <p className="text-xs font-serif italic text-white/70">This certifies that operations parameters have verified</p>
              <h2 className="text-xl font-sans font-black tracking-tight text-white uppercase">{applicantName}</h2>
              <p className="text-[10px] font-mono text-cyan-400 leading-relaxed font-bold tracking-wider uppercase max-w-xs mx-auto bg-cyan-950/30 border border-cyan-800/20 py-1.5 rounded-lg px-3">
                Clearance: {applicantRole.toUpperCase()} OPERATIONS
              </p>
            </div>

            <div className="text-[10.5px] text-white/60 font-sans max-w-sm mx-auto relative leading-relaxed">
              Granted with complete authorization and administrative trust to operate stadium nodes, coordinate team dispatches, and enforce safety protocols at all FIFA 2026 tournament matches.
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-white/10 pt-4 text-left font-mono relative">
              <div>
                <span className="text-[8px] text-white/40 block uppercase">REGISTRATION ID</span>
                <span className="text-xs text-white font-bold">FIFA-SSOS-CRT-{Math.floor(Math.random() * 90000) + 10000}</span>
              </div>
              <div className="text-right">
                <span className="text-[8px] text-white/40 block uppercase">ISSUE STAGE TIMESTAMP</span>
                <span className="text-xs text-emerald-400 font-bold">VERIFIED SECURE ✓</span>
              </div>
            </div>
          </div>
        );

      case "government_id":
        return (
          <div className="bg-[#1e1e24] text-white p-6 rounded-2xl shadow-xl border border-white/10 w-full max-w-[480px] min-h-[280px] flex flex-col justify-between font-mono relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-2xl pointer-events-none" />
            
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-cyan-400" />
                <div>
                  <span className="text-[10px] font-black text-white block uppercase tracking-wider">INTERNATIONAL PASS</span>
                  <span className="text-[7px] text-white/40 block uppercase">GOVERNMENT SECURITY DEPT</span>
                </div>
              </div>
              <span className="text-[8.5px] font-bold text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded">
                SECURE ID CARD
              </span>
            </div>

            <div className="grid grid-cols-12 gap-4 py-4 items-center">
              <div className="col-span-4 flex justify-center">
                <div className="w-20 h-20 rounded-lg border-2 border-white/20 bg-white/5 flex items-center justify-center relative overflow-hidden shadow-inner">
                  <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500 to-indigo-600 opacity-20" />
                  <span className="font-sans font-black text-2xl text-white select-none z-10">
                    {applicantName.charAt(0).toUpperCase()}
                  </span>
                  <div className="absolute bottom-1 right-1 w-2.5 h-2.5 rounded-full bg-emerald-500 border border-[#1e1e24]" />
                </div>
              </div>
              <div className="col-span-8 space-y-2 text-xs">
                <div>
                  <span className="text-[7.5px] text-white/40 block uppercase">NAME</span>
                  <span className="font-bold text-white uppercase">{applicantName}</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[7.5px] text-white/40 block uppercase">COUNTRY</span>
                    <span className="font-bold text-white uppercase">{applicantCountry}</span>
                  </div>
                  <div>
                    <span className="text-[7.5px] text-white/40 block uppercase">CARD ID</span>
                    <span className="font-bold text-white">ID-{Math.floor(Math.random() * 90000000) + 10000000}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-white/10 pt-3 flex justify-between items-center text-[7.5px] text-white/30 font-bold uppercase tracking-widest">
              <span>FIFA COGNITIVE RECOGNITION ACTIVE</span>
              <span className="text-emerald-400">STATE LEVEL SECURITY CLEARANCE</span>
            </div>
          </div>
        );

      case "student_id":
        return (
          <div className="bg-[#0f172a] text-white p-6 rounded-2xl shadow-xl border border-[#3b82f6]/20 w-full max-w-[450px] min-h-[260px] flex flex-col justify-between font-mono relative overflow-hidden">
            <div className="absolute -top-12 -left-12 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />
            
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-400" />
                <div>
                  <span className="text-[10px] font-black text-white block uppercase tracking-wider">UNIVERSITY PORTAL</span>
                  <span className="text-[7px] text-white/40 block uppercase">OFFICE OF THE REGISTRAR</span>
                </div>
              </div>
              <span className="text-[8.5px] font-bold text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded">
                STUDENT BADGE
              </span>
            </div>

            <div className="grid grid-cols-12 gap-4 py-4 items-center">
              <div className="col-span-4 flex justify-center">
                <div className="w-20 h-20 rounded-full border-2 border-blue-400/40 bg-white/5 flex items-center justify-center relative overflow-hidden shadow-inner">
                  <div className="absolute inset-0 bg-gradient-to-tr from-blue-500 to-indigo-500 opacity-25" />
                  <span className="font-sans font-black text-2xl text-white select-none z-10">
                    {applicantName.charAt(0).toUpperCase()}
                  </span>
                </div>
              </div>
              <div className="col-span-8 space-y-2 text-xs">
                <div>
                  <span className="text-[7.5px] text-white/40 block uppercase">STUDENT</span>
                  <span className="font-bold text-white uppercase">{applicantName}</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[7.5px] text-white/40 block uppercase">CAMPUS CARD</span>
                    <span className="font-bold text-white">#U-{Math.floor(Math.random() * 900000) + 100000}</span>
                  </div>
                  <div>
                    <span className="text-[7.5px] text-white/40 block uppercase">EXPIRY DEPT</span>
                    <span className="font-bold text-yellow-500">2027-06</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-white/10 pt-3 flex justify-between items-center text-[7.5px] text-white/30 font-bold uppercase tracking-widest">
              <span>STATUS: MATRICULATED</span>
              <span className="text-blue-400">COGNITIVE VERIFICATION OK</span>
            </div>
          </div>
        );
    }
  };

  const viewerBody = (
    <div className="flex flex-col bg-[#05070c]/98 border border-white/15 rounded-2xl overflow-hidden w-full h-full text-white">
      {/* Document Controls Top Bar */}
      <div className="bg-[#0b101d] border-b border-white/10 px-4 py-3 flex items-center justify-between text-xs font-mono shrink-0">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-cyan-400" />
          <span className="font-bold uppercase tracking-wide">
            Preview: {documentType.replace("_", " ")}
          </span>
        </div>

        {/* Dynamic Zoom/Rotate action indicators */}
        <div className="flex items-center gap-1">
          <button
            onClick={handleZoomOut}
            title="Zoom Out"
            className="p-1.5 hover:bg-white/5 rounded-lg text-white/60 hover:text-white transition cursor-pointer min-h-[32px] min-w-[32px] flex items-center justify-center border border-white/5"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-[10px] font-mono text-white/40 px-1 min-w-[36px] text-center">
            {zoom}%
          </span>
          <button
            onClick={handleZoomIn}
            title="Zoom In"
            className="p-1.5 hover:bg-white/5 rounded-lg text-white/60 hover:text-white transition cursor-pointer min-h-[32px] min-w-[32px] flex items-center justify-center border border-white/5"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <div className="w-px h-4 bg-white/10 mx-1" />
          <button
            onClick={handleRotate}
            title="Rotate 90°"
            className="p-1.5 hover:bg-white/5 rounded-lg text-white/60 hover:text-white transition cursor-pointer min-h-[32px] min-w-[32px] flex items-center justify-center border border-white/5"
          >
            <RotateCw className="w-4 h-4" />
          </button>
          <button
            onClick={handleDownload}
            title="Download Document Copy"
            className="p-1.5 hover:bg-emerald-500/10 border border-emerald-500/20 hover:border-emerald-500/40 rounded-lg text-emerald-400 hover:text-emerald-300 transition cursor-pointer min-h-[32px] min-w-[32px] flex items-center justify-center"
          >
            <Download className="w-4 h-4" />
          </button>
          <div className="w-px h-4 bg-white/10 mx-1" />
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            title={isFullscreen ? "Exit Fullscreen" : "Fullscreen Preview"}
            className="p-1.5 hover:bg-cyan-500/10 border border-cyan-500/20 hover:border-cyan-500/40 rounded-lg text-cyan-400 hover:text-cyan-300 transition cursor-pointer min-h-[32px] min-w-[32px] flex items-center justify-center"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Canvas View Container with Drag & Scroll Option */}
      <div className="flex-1 bg-black/60 p-6 overflow-auto flex items-center justify-center relative custom-scrollbar select-none min-h-[320px]">
        {/* Document Frame styling */}
        <div 
          className="transition-transform duration-200 ease-out origin-center flex items-center justify-center shadow-2xl"
          style={{
            transform: `scale(${zoom / 100}) rotate(${rotation}deg)`
          }}
        >
          {renderDocumentContent()}
        </div>
      </div>

      {/* Verification footer banner */}
      <div className="bg-[#070a13] border-t border-white/5 px-4 py-2 flex items-center justify-between text-[8px] font-mono text-white/30 shrink-0 uppercase tracking-widest">
        <span>Verified Cryptographic Document Digest OK</span>
        <span className="flex items-center gap-1 text-emerald-400 font-bold">
          <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
          Secure Preview Mode (Non-Downloading)
        </span>
      </div>
    </div>
  );

  if (isFullscreen) {
    return (
      <div className="fixed inset-0 z-[100] bg-black/95 p-4 flex flex-col justify-between backdrop-blur-md animate-fade-in">
        <div className="absolute top-4 right-4 z-50">
          <button 
            onClick={() => setIsFullscreen(false)}
            className="p-2 bg-rose-500/10 border border-rose-500/20 rounded-full text-rose-400 hover:bg-rose-500/20 transition min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer"
          >
            <Minimize2 className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 max-w-5xl w-full mx-auto my-6">
          {viewerBody}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full min-h-[350px]">
      {viewerBody}
    </div>
  );
}
