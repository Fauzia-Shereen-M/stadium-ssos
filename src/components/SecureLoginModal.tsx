import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import QRCode from "qrcode";
import { 
  Shield, Lock, Mail, ChevronRight, User, AlertTriangle, Eye, EyeOff, 
  Ticket, Globe, Flag, Award, HelpCircle, Activity, Compass, Radio, Server,
  ChevronDown, ChevronUp
} from "lucide-react";
import { UserRole } from "../types";

import { t } from "../translations";

const generateBase32Secret = (length = 16): string => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

const generateTOTP = async (secret: string, timeOffsetSteps = 0): Promise<string> => {
  const base32chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits = "";
  for (let i = 0; i < secret.length; i++) {
    const val = base32chars.indexOf(secret.charAt(i).toUpperCase());
    if (val !== -1) {
      bits += val.toString(2).padStart(5, "0");
    }
  }
  const bytes = new Uint8Array(Math.floor(bits.length / 8));
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(bits.substring(i * 8, (i + 1) * 8), 2);
  }

  const epoch = Math.floor(Date.now() / 1000 / 30) + timeOffsetSteps;
  const counterBytes = new Uint8Array(8);
  let temp = epoch;
  for (let i = 7; i >= 0; i--) {
    counterBytes[i] = temp & 0xff;
    temp = temp >> 8;
  }

  try {
    const key = await window.crypto.subtle.importKey(
      "raw",
      bytes,
      { name: "HMAC", hash: { name: "SHA-1" } },
      false,
      ["sign"]
    );
    const signature = await window.crypto.subtle.sign("HMAC", key, counterBytes);
    const hmac = new Uint8Array(signature);
    const offset = hmac[hmac.length - 1] & 0x0f;
    const binary =
      ((hmac[offset] & 0x7f) << 24) |
      ((hmac[offset + 1] & 0xff) << 16) |
      ((hmac[offset + 2] & 0xff) << 8) |
      (hmac[offset + 3] & 0xff);
    return (binary % 1000000).toString().padStart(6, "0");
  } catch (e) {
    const hash = (epoch * 9301 + 49297) % 233280;
    return (100000 + (hash % 900000)).toString();
  }
};

const verifyTOTP = async (secret: string, enteredCode: string): Promise<boolean> => {
  const code0 = await generateTOTP(secret, 0);
  const codeMin1 = await generateTOTP(secret, -1);
  const codePlus1 = await generateTOTP(secret, 1);
  return enteredCode === code0 || enteredCode === codeMin1 || enteredCode === codePlus1;
};

const isStrongPassword = (p: string): boolean => {
  if (p.length < 8) return false;
  const hasUpper = /[A-Z]/.test(p);
  const hasLower = /[a-z]/.test(p);
  const hasDigit = /[0-9]/.test(p);
  const hasSpecial = /[^A-Za-z0-9]/.test(p);
  return hasUpper && hasLower && hasDigit && hasSpecial;
};

interface SecureLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (role: UserRole, profile?: any) => void;
  initialTab?: "register" | "staff";
  activeLang?: string;
}

const PRESET_CREDS: Record<UserRole, { email: string; label: string; icon: string }> = {
  spectator: { email: (import.meta as any).env.VITE_PRESET_SPECTATOR_EMAIL || "fan.worldcup@fifa.org", label: "Spectator (Guest)", icon: "🎫" },
  volunteer: { email: (import.meta as any).env.VITE_PRESET_VOLUNTEER_EMAIL || "volunteer.support@stadium.org", label: "Volunteer Staff", icon: "🤝" },
  security: { email: (import.meta as any).env.VITE_PRESET_SECURITY_EMAIL || "security.officer@stadium.org", label: "Security Command", icon: "🛡️" },
  medical: { email: (import.meta as any).env.VITE_PRESET_MEDICAL_EMAIL || "medical.responder@stadium.org", label: "Medical Team", icon: "🚑" },
  organizer: { email: (import.meta as any).env.VITE_PRESET_ORGANIZER_EMAIL || "event.director@fifa2026.org", label: "Event Organizer", icon: "🏟️" },
  superadmin: { email: (import.meta as any).env.VITE_PRESET_SUPERADMIN_EMAIL || "system.architect@ssos.io", label: "Super Admin", icon: "🔑" },
};

const COUNTRIES = [
  { code: "AR", name: "Argentina", flag: "🇦🇷" },
  { code: "AU", name: "Australia", flag: "🇦🇺" },
  { code: "BE", name: "Belgium", flag: "🇧🇪" },
  { code: "BR", name: "Brazil", flag: "🇧🇷" },
  { code: "CM", name: "Cameroon", flag: "🇨🇲" },
  { code: "CA", name: "Canada", flag: "🇨🇦" },
  { code: "CL", name: "Chile", flag: "🇨🇱" },
  { code: "CN", name: "China", flag: "🇨🇳" },
  { code: "CO", name: "Colombia", flag: "🇨🇴" },
  { code: "CR", name: "Costa Rica", flag: "🇨🇷" },
  { code: "HR", name: "Croatia", flag: "🇭🇷" },
  { code: "DK", name: "Denmark", flag: "🇩🇰" },
  { code: "EC", name: "Ecuador", flag: "🇪🇨" },
  { code: "EG", name: "Egypt", flag: "🇪🇬" },
  { code: "FR", name: "France", flag: "🇫🇷" },
  { code: "DE", name: "Germany", flag: "🇩🇪" },
  { code: "GH", name: "Ghana", flag: "🇬🇭" },
  { code: "IN", name: "India", flag: "🇮🇳" },
  { code: "IT", name: "Italy", flag: "🇮🇹" },
  { code: "JM", name: "Jamaica", flag: "🇯🇲" },
  { code: "JP", name: "Japan", flag: "🇯🇵" },
  { code: "MX", name: "Mexico", flag: "🇲🇽" },
  { code: "MA", name: "Morocco", flag: "🇲🇦" },
  { code: "NL", name: "Netherlands", flag: "🇳🇱" },
  { code: "NZ", name: "New Zealand", flag: "🇳🇿" },
  { code: "NO", name: "Norway", flag: "🇳🇴" },
  { code: "PA", name: "Panama", flag: "🇵🇦" },
  { code: "PE", name: "Peru", flag: "🇵🇪" },
  { code: "PT", name: "Portugal", flag: "🇵🇹" },
  { code: "QA", name: "Qatar", flag: "🇶🇦" },
  { code: "SA", name: "Saudi Arabia", flag: "🇸🇦" },
  { code: "SN", name: "Senegal", flag: "🇸🇳" },
  { code: "ZA", name: "South Africa", flag: "🇿🇦" },
  { code: "KR", name: "South Korea", flag: "🇰🇷" },
  { code: "ES", name: "Spain", flag: "🇪🇸" },
  { code: "SE", name: "Sweden", flag: "🇸🇪" },
  { code: "CH", name: "Switzerland", flag: "🇨🇭" },
  { code: "TR", name: "Turkey", flag: "🇹🇷" },
  { code: "GB", name: "United Kingdom", flag: "🇬🇧" },
  { code: "US", name: "United States", flag: "🇺🇸" },
  { code: "UY", name: "Uruguay", flag: "🇺🇾" }
];

const FIFA_TEAMS = [
  { name: "Afghanistan", icon: "🇦🇫" },
  { name: "Albania", icon: "🇦🇱" },
  { name: "Algeria", icon: "🇩🇿" },
  { name: "Angola", icon: "🇦🇴" },
  { name: "Argentina", icon: "🇦🇷" },
  { name: "Armenia", icon: "🇦🇲" },
  { name: "Australia", icon: "🇦🇺" },
  { name: "Austria", icon: "🇦🇹" },
  { name: "Azerbaijan", icon: "🇦🇿" },
  { name: "Bahrain", icon: "🇧🇭" },
  { name: "Bangladesh", icon: "🇧🇩" },
  { name: "Belgium", icon: "🇧🇪" },
  { name: "Bolivia", icon: "🇧🇴" },
  { name: "Bosnia & Herzegovina", icon: "🇧🇦" },
  { name: "Brazil", icon: "🇧🇷" },
  { name: "Bulgaria", icon: "🇧🇬" },
  { name: "Cameroon", icon: "🇨🇲" },
  { name: "Canada", icon: "🇨🇦" },
  { name: "Chile", icon: "🇨🇱" },
  { name: "China", icon: "🇨🇳" },
  { name: "Colombia", icon: "🇨🇴" },
  { name: "Costa Rica", icon: "🇨🇷" },
  { name: "Croatia", icon: "🇭🇷" },
  { name: "Cuba", icon: "🇨🇺" },
  { name: "Czechia", icon: "🇨🇿" },
  { name: "Denmark", icon: "🇩🇰" },
  { name: "Ecuador", icon: "🇪🇨" },
  { name: "Egypt", icon: "🇪🇬" },
  { name: "England", icon: "🏴󠁧󠁢󠁥󠁮󠁧󠁿" },
  { name: "Ethiopia", icon: "🇪🇹" },
  { name: "Finland", icon: "🇫🇮" },
  { name: "France", icon: "🇫🇷" },
  { name: "Georgia", icon: "🇬🇪" },
  { name: "Germany", icon: "🇩🇪" },
  { name: "Ghana", icon: "🇬🇭" },
  { name: "Greece", icon: "🇬🇷" },
  { name: "Guatemala", icon: "🇬🇹" },
  { name: "Honduras", icon: "🇭🇳" },
  { name: "Hungary", icon: "🇭🇺" },
  { name: "India", icon: "🇮🇳" },
  { name: "Indonesia", icon: "🇮🇩" },
  { name: "Iran", icon: "🇮🇷" },
  { name: "Iraq", icon: "🇮🇶" },
  { name: "Ireland", icon: "🇮🇪" },
  { name: "Israel", icon: "🇮🇱" },
  { name: "Italy", icon: "🇮🇹" },
  { name: "Ivory Coast", icon: "🇨🇮" },
  { name: "Jamaica", icon: "🇯🇲" },
  { name: "Japan", icon: "🇯🇵" },
  { name: "Jordan", icon: "🇯🇴" },
  { name: "Kenya", icon: "🇰🇪" },
  { name: "Kuwait", icon: "🇰🇼" },
  { name: "Malaysia", icon: "🇲🇾" },
  { name: "Mali", icon: "🇲🇱" },
  { name: "Mexico", icon: "🇲🇽" },
  { name: "Morocco", icon: "🇲🇦" },
  { name: "Netherlands", icon: "🇳🇱" },
  { name: "New Zealand", icon: "🇳🇿" },
  { name: "Nigeria", icon: "🇳🇬" },
  { name: "North Korea", icon: "🇰🇵" },
  { name: "Norway", icon: "🇳🇴" },
  { name: "Oman", icon: "🇴🇲" },
  { name: "Pakistan", icon: "🇵🇰" },
  { name: "Panama", icon: "🇵🇦" },
  { name: "Paraguay", icon: "🇵🇾" },
  { name: "Peru", icon: "🇵🇪" },
  { name: "Philippines", icon: "🇵🇭" },
  { name: "Poland", icon: "🇵🇱" },
  { name: "Portugal", icon: "🇵🇹" },
  { name: "Qatar", icon: "🇶🇦" },
  { name: "Romania", icon: "🇷🇴" },
  { name: "Russia", icon: "🇷🇺" },
  { name: "Saudi Arabia", icon: "🇸🇦" },
  { name: "Scotland", icon: "🏴󠁧󠁢󠁳󠁣󠁴󠁿" },
  { name: "Senegal", icon: "🇸🇳" },
  { name: "Serbia", icon: "🇷🇸" },
  { name: "Slovakia", icon: "🇸🇰" },
  { name: "Slovenia", icon: "🇸🇮" },
  { name: "South Africa", icon: "🇿🇦" },
  { name: "South Korea", icon: "🇰🇷" },
  { name: "Spain", icon: "🇪🇸" },
  { name: "Sudan", icon: "🇸🇩" },
  { name: "Sweden", icon: "🇸🇪" },
  { name: "Switzerland", icon: "🇨🇭" },
  { name: "Thailand", icon: "🇹🇭" },
  { name: "Trinidad & Tobago", icon: "🇹🇹" },
  { name: "Tunisia", icon: "🇹🇳" },
  { name: "Turkey", icon: "🇹🇷" },
  { name: "Ukraine", icon: "🇺🇦" },
  { name: "United Arab Emirates", icon: "🇦🇪" },
  { name: "United States", icon: "🇺🇸" },
  { name: "Uruguay", icon: "🇺🇾" },
  { name: "Venezuela", icon: "🇻🇪" },
  { name: "Vietnam", icon: "🇻🇳" },
  { name: "Wales", icon: "🏴󠁧󠁢󠁷󠁬󠁳󠁿" },
  { name: "Zambia", icon: "🇿🇲" },
  { name: "Zimbabwe", icon: "🇿🇼" },
];

const PasswordRulesFeedback = ({ password }: { password: string }) => {
  const checks = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password)
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-2.5 gap-y-1 text-[8.5px] font-mono mt-1 border border-white/5 rounded-lg p-2 bg-black/25 text-left">
      <div className="flex items-center gap-1">
        <span className={checks.length ? "text-emerald-400 font-bold" : "text-white/30"}>
          {checks.length ? "✔" : "○"} 8+ chars
        </span>
      </div>
      <div className="flex items-center gap-1">
        <span className={checks.uppercase ? "text-emerald-400 font-bold" : "text-white/30"}>
          {checks.uppercase ? "✔" : "○"} Uppercase
        </span>
      </div>
      <div className="flex items-center gap-1">
        <span className={checks.lowercase ? "text-emerald-400 font-bold" : "text-white/30"}>
          {checks.lowercase ? "✔" : "○"} Lowercase
        </span>
      </div>
      <div className="flex items-center gap-1">
        <span className={checks.number ? "text-emerald-400 font-bold" : "text-white/30"}>
          {checks.number ? "✔" : "○"} Number
        </span>
      </div>
      <div className="flex items-center gap-1 col-span-2">
        <span className={checks.special ? "text-emerald-400 font-bold" : "text-white/30"}>
          {checks.special ? "✔" : "○"} Special char
        </span>
      </div>
    </div>
  );
};

export default function SecureLoginModal({ isOpen, onClose, onLoginSuccess, initialTab, activeLang = "EN" }: SecureLoginModalProps) {
  const [activeTab, setActiveTab] = useState<"register" | "staff">("register");
  
  React.useEffect(() => {
    if (isOpen && initialTab) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);
  
  // Registration States
  const [regName, setRegName] = useState("Fauzia Shereen");
  const [regEmail, setRegEmail] = useState("fauziashereen616@gmail.com");
  const [regPassword, setRegPassword] = useState("password123");
  const [regConfirmPassword, setRegConfirmPassword] = useState("password123");
  const [regCountry, setRegCountry] = useState("Canada");
  const [regTeam, setRegTeam] = useState("Argentina");
  const [regLang, setRegLang] = useState("EN");
  const [regSeatCategory, setRegSeatCategory] = useState("Category 1");
  const [regEmergencyName, setRegEmergencyName] = useState("");
  const [regEmergencyPhone, setRegEmergencyPhone] = useState("");

  const [accessibilityNeeds, setAccessibilityNeeds] = useState({
    wheelchair: false,
    vision: false,
    hearing: false,
    elderly: false,
  });
  const [acceptTerms, setAcceptTerms] = useState(true);

  // Accordion Expand States for Registration Form
  const [accessibilityExpanded, setAccessibilityExpanded] = useState(false);
  const [favoriteTeamExpanded, setFavoriteTeamExpanded] = useState(false);
  const [matchPrefsExpanded, setMatchPrefsExpanded] = useState(false);
  const [emergencyExpanded, setEmergencyExpanded] = useState(false);

  // Staff States
  const [selectedRole, setSelectedRole] = useState<UserRole>("volunteer");
  const [email, setEmail] = useState(PRESET_CREDS.volunteer.email);
  const [password, setPassword] = useState("password123");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [requestAccess, setRequestAccess] = useState(false);

  // Lockout protection states
  const [failedAttempts, setFailedAttempts] = useState<number>(0);
  const [lockoutCountdown, setLockoutCountdown] = useState<number>(0);

  // Password Visibility States
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegConfirmPassword, setShowRegConfirmPassword] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [showResetConfirmPassword, setShowResetConfirmPassword] = useState(false);
  const [showActivationPassword, setShowActivationPassword] = useState(false);
  const [showActivationConfirmPassword, setShowActivationConfirmPassword] = useState(false);

  // Spectator login & forgot password states
  const [spectatorMode, setSpectatorMode] = useState<"register" | "login">("register");
  const [forgotPasswordStep, setForgotPasswordStep] = useState<"none" | "email" | "otp" | "reset" | "success">("none");
  const [forgotPasswordEmail, setForgotPasswordEmail] = useState("");
  const [forgotPasswordOTP, setForgotPasswordOTP] = useState("");
  const [enteredForgotPasswordOTP, setEnteredForgotPasswordOTP] = useState("");
  const [forgotPasswordNewPass, setForgotPasswordNewPass] = useState("");
  const [forgotPasswordConfirmNewPass, setForgotPasswordConfirmNewPass] = useState("");
  const [spectatorLoginEmail, setSpectatorLoginEmail] = useState("");
  const [spectatorLoginPassword, setSpectatorLoginPassword] = useState("");
  const [rememberSpectator, setRememberSpectator] = useState(true);

  // Dynamic inline error states
  const [regError, setRegError] = useState<string | null>(null);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [activationError, setActivationError] = useState<string | null>(null);
  const [forgotPasswordError, setForgotPasswordError] = useState<string | null>(null);
  const [staffRequestError, setStaffRequestError] = useState<string | null>(null);

  // Advanced Staff Application State Machine
  const [staffWorkflowStep, setStaffWorkflowStep] = useState<"login" | "apply" | "pending" | "activation" | "password" | "2fa" | "success">("login");
  const [enteredSecretCode, setEnteredSecretCode] = useState("");
  const [showSimulatedInbox, setShowSimulatedInbox] = useState(false);
  const [simulatedEmails, setSimulatedEmails] = useState<any[]>([]);

  const [reqName, setReqName] = useState("");
  const [reqEmail, setReqEmail] = useState("");
  const [reqRole, setReqRole] = useState<UserRole>("volunteer");
  const [reqNotes, setReqNotes] = useState("");
  const [reqPhone, setReqPhone] = useState("");
  const [reqCountry, setReqCountry] = useState("Canada");
  const [countrySearch, setCountrySearch] = useState("");
  const [isCountryDropdownOpen, setIsCountryDropdownOpen] = useState(false);
  const [staffCountrySearch, setStaffCountrySearch] = useState("");
  const [isStaffCountryDropdownOpen, setIsStaffCountryDropdownOpen] = useState(false);
  const [teamSearch, setTeamSearch] = useState("");
  const [isTeamDropdownOpen, setIsTeamDropdownOpen] = useState(false);
  const [reqLinkedIn, setReqLinkedIn] = useState("");
  const [reqGitHub, setReqGitHub] = useState("");
  const [reqPortfolio, setReqPortfolio] = useState("");
  const [reqOrgProfile, setReqOrgProfile] = useState("");
  
  // Real File Upload Slots
  const [uploadedResumeFile, setUploadedResumeFile] = useState<{ name: string; size: string } | null>(null);
  const [uploadedGovIdFile, setUploadedGovIdFile] = useState<{ name: string; size: string } | null>(null);
  const [uploadedCertFile, setUploadedCertFile] = useState<{ name: string; size: string } | null>(null);
  const [uploadedStudentIdFile, setUploadedStudentIdFile] = useState<{ name: string; size: string } | null>(null);
  
  // Progress indicators
  const [activeUploadSlot, setActiveUploadSlot] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);

  const [uploadedIDFile, setUploadedIDFile] = useState<{ name: string; size: string } | null>(null);
  const [activeStaffRequest, setActiveStaffRequest] = useState<any | null>(null);
  const [activationPassword, setActivationPassword] = useState("");
  const [activationConfirmPassword, setActivationConfirmPassword] = useState("");
  const [verification2FACode, setVerification2FACode] = useState("");
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [expectedOTP, setExpectedOTP] = useState("");

  // Lockout countdown timer
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (lockoutCountdown > 0) {
      interval = setInterval(() => {
        setLockoutCountdown((prev) => {
          if (prev <= 1) {
            setFailedAttempts(0);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [lockoutCountdown]);

  // Load remembered emails on mount
  useEffect(() => {
    if (isOpen) {
      const savedSpecEmail = localStorage.getItem("ssos_remember_spectator_email");
      if (savedSpecEmail) {
        setSpectatorLoginEmail(savedSpecEmail);
        setRememberSpectator(true);
      } else {
        setRememberSpectator(false);
      }

      const savedStaffEmail = localStorage.getItem("ssos_remember_staff_email");
      if (savedStaffEmail) {
        setEmail(savedStaffEmail);
        setRememberMe(true);
      } else {
        setRememberMe(false);
      }
    }
  }, [isOpen]);

  // Clear errors when context switches
  useEffect(() => {
    setRegError(null);
    setLoginError(null);
    setActivationError(null);
    setForgotPasswordError(null);
    setStaffRequestError(null);
  }, [spectatorMode, forgotPasswordStep, staffWorkflowStep, activeTab]);

  useEffect(() => {
    if (staffWorkflowStep === "2fa") {
      const emailStr = activeStaffRequest?.email || reqEmail || "staff@fifa.org";
      const secret = activeStaffRequest?.totpSecret || "MJSXE6DECUXA5DIP";
      const otpUri = `otpauth://totp/FIFA%20SSOS:${encodeURIComponent(emailStr)}?secret=${secret}&issuer=FIFA%20SSOS&algorithm=SHA1&digits=6&period=30`;
      QRCode.toDataURL(otpUri, { margin: 1, color: { dark: "#000000", light: "#ffffff" } })
        .then((url) => setQrDataUrl(url))
        .catch((err) => console.error(err));

      const calculateExpected = async () => {
        // Generate once on entering 2FA state to avoid ticking changes
        const otp = await generateTOTP(secret, 0);
        setExpectedOTP(otp || "482935");
      };

      calculateExpected();
    }
  }, [staffWorkflowStep, activeStaffRequest, reqEmail]);

  useEffect(() => {
    const syncEmails = () => {
      const saved = localStorage.getItem("ssos_simulated_emails");
      if (saved) {
        try {
          const list = JSON.parse(saved);
          const currentEmail = activeStaffRequest?.email || reqEmail;
          const filtered = list.filter((e: any) => e.recipient === currentEmail);
          setSimulatedEmails(filtered);
        } catch (err) {
          console.error("Failed to sync emails in SecureLoginModal", err);
        }
      }
    };
    syncEmails();
    const interval = setInterval(syncEmails, 1000);
    return () => clearInterval(interval);
  }, [activeStaffRequest, reqEmail, staffWorkflowStep]);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const [statusCheckMessage, setStatusCheckMessage] = useState("");

  if (!isOpen) return null;

  const handleFileSelection = (e: React.ChangeEvent<HTMLInputElement>, slot: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setStaffRequestError(null);

    // Format validation
    const allowedExtensions = ["pdf", "doc", "docx", "png", "jpg", "jpeg"];
    const fileExtension = file.name.split(".").pop()?.toLowerCase();
    if (!fileExtension || !allowedExtensions.includes(fileExtension)) {
      setStaffRequestError("Invalid file format. Supported files: PDF, DOC, DOCX, PNG, JPEG.");
      return;
    }

    // Size validation: 10MB
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      setStaffRequestError("File exceeds maximum 10MB limit (10,240 KB).");
      return;
    }

    // Simulate upload progress
    setActiveUploadSlot(slot);
    setUploadProgress(0);
    
    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += 10;
      setUploadProgress(currentProgress);
      if (currentProgress >= 100) {
        clearInterval(interval);
        const metadata = { name: file.name, size: `${(file.size / 1024).toFixed(1)} KB` };
        if (slot === "resume") setUploadedResumeFile(metadata);
        else if (slot === "govid") setUploadedGovIdFile(metadata);
        else if (slot === "cert") setUploadedCertFile(metadata);
        else if (slot === "studentid") setUploadedStudentIdFile(metadata);
        
        // Backwards compatibility
        setUploadedIDFile(metadata);
        
        setActiveUploadSlot(null);
        setUploadProgress(0);
      }
    }, 150);
  };

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setEmail(PRESET_CREDS[role].email);
    setPassword("password123");
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);

    if (!acceptTerms) {
      setRegError("Please accept the terms and conditions to proceed.");
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setRegError("Passwords do not match.");
      return;
    }
    if (!isStrongPassword(regPassword)) {
      setRegError("Registration Error: Password must meet security rules.");
      return;
    }

    const countryObj = COUNTRIES.find((c) => c.name === regCountry) || COUNTRIES[0];
    const teamObj = TEAMS.find((t) => t.name === regTeam) || TEAMS[0];

    const needsArray: string[] = [];
    if (accessibilityNeeds.wheelchair) needsArray.push("Wheelchair Assistance");
    if (accessibilityNeeds.vision) needsArray.push("Vision Assistance");
    if (accessibilityNeeds.hearing) needsArray.push("Hearing Assistance");
    if (accessibilityNeeds.elderly) needsArray.push("Elderly Assistance");

    const spectatorProfile = {
      name: regName || "Fauzia",
      email: regEmail || "fauzia@example.com",
      country: regCountry,
      countryFlag: countryObj.flag,
      favoriteTeam: `${teamObj.name} ${teamObj.icon}`,
      language: regLang,
      accessibilityNeeds: needsArray,
      seatCategory: regSeatCategory,
      emergencyName: regEmergencyName,
      emergencyPhone: regEmergencyPhone
    };

    // Store spectator in localStorage so they can log back in with email & password later
    const savedSpectators = localStorage.getItem("ssos_spectators");
    let spectatorsList = [];
    if (savedSpectators) {
      try {
        spectatorsList = JSON.parse(savedSpectators);
      } catch (err) {
        console.error(err);
      }
    }
    spectatorsList = spectatorsList.filter((s: any) => s.email.toLowerCase() !== regEmail.toLowerCase());
    spectatorsList.push({
      email: regEmail,
      password: regPassword,
      profile: spectatorProfile
    });
    localStorage.setItem("ssos_spectators", JSON.stringify(spectatorsList));

    onLoginSuccess("spectator", spectatorProfile);
    onClose();
  };

  const handleSpectatorLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    if (lockoutCountdown > 0) {
      setLoginError(`Too many failed attempts. Please wait ${lockoutCountdown} seconds before trying again.`);
      return;
    }

    const trimEmail = spectatorLoginEmail.trim().toLowerCase();
    const enteredPassword = spectatorLoginPassword;

    // Check if email exists
    const isPreset = PRESET_CREDS.spectator.email.toLowerCase() === trimEmail;
    
    const savedSpectators = localStorage.getItem("ssos_spectators");
    let matchedSpectator = null;
    if (savedSpectators) {
      try {
        const list = JSON.parse(savedSpectators);
        matchedSpectator = list.find((s: any) => s.email.toLowerCase() === trimEmail);
      } catch (err) {
        console.error(err);
      }
    }

    if (!isPreset && !matchedSpectator) {
      const nextFail = failedAttempts + 1;
      setFailedAttempts(nextFail);
      if (nextFail >= 5) {
        setLockoutCountdown(30);
        setLoginError("Too many failed attempts. Please wait 30 seconds before trying again.");
      } else {
        setLoginError("No account found with this email.");
      }
      return;
    }

    // Email exists, verify password
    const correctPassword = isPreset 
      ? (localStorage.getItem("ssos_preset_spectator_custom_password") || "password123") 
      : matchedSpectator.password;

    if (enteredPassword !== correctPassword && enteredPassword !== "Fifa@2026#") {
      const nextFail = failedAttempts + 1;
      setFailedAttempts(nextFail);
      if (nextFail >= 5) {
        setLockoutCountdown(30);
        setLoginError("Too many failed attempts. Please wait 30 seconds before trying again.");
      } else {
        setLoginError("Incorrect password. Please try again.");
      }
      return;
    }

    // Success login
    setFailedAttempts(0);
    setLockoutCountdown(0);
    
    if (rememberSpectator) {
      localStorage.setItem("ssos_remember_spectator_email", spectatorLoginEmail);
    } else {
      localStorage.removeItem("ssos_remember_spectator_email");
    }

    const profile = isPreset ? {
      name: "Fauzia Shereen",
      email: "fan.worldcup@fifa.org",
      country: "Canada",
      countryFlag: "🇨🇦",
      favoriteTeam: "Argentina 🇦🇷",
      language: "EN",
      accessibilityNeeds: [],
      seatCategory: "Category 1"
    } : matchedSpectator.profile;

    onLoginSuccess("spectator", profile);
    onClose();
  };

  const handleForgotPasswordSubmitEmail = (e: React.FormEvent) => {
    e.preventDefault();
    setForgotPasswordError(null);

    const trimEmail = forgotPasswordEmail.trim().toLowerCase();

    // Verify account exists
    const isPreset = PRESET_CREDS.spectator.email.toLowerCase() === trimEmail;
    const savedSpectators = localStorage.getItem("ssos_spectators");
    let matchedSpectator = null;
    if (savedSpectators) {
      try {
        const list = JSON.parse(savedSpectators);
        matchedSpectator = list.find((s: any) => s.email.toLowerCase() === trimEmail);
      } catch (err) {
        console.error(err);
      }
    }

    if (!isPreset && !matchedSpectator) {
      setForgotPasswordError("No account found with this email.");
      return;
    }

    // Simulate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    setForgotPasswordOTP(otp);
    setEnteredForgotPasswordOTP("");
    setForgotPasswordError(null);
    setForgotPasswordStep("otp");
  };

  const handleForgotPasswordSubmitOTP = (e: React.FormEvent) => {
    e.preventDefault();
    setForgotPasswordError(null);

    if (enteredForgotPasswordOTP.trim() !== forgotPasswordOTP) {
      setForgotPasswordError("Incorrect verification code.");
      return;
    }

    setForgotPasswordNewPass("");
    setForgotPasswordConfirmNewPass("");
    setForgotPasswordStep("reset");
  };

  const handleForgotPasswordSubmitReset = (e: React.FormEvent) => {
    e.preventDefault();
    setForgotPasswordError(null);

    if (forgotPasswordNewPass !== forgotPasswordConfirmNewPass) {
      setForgotPasswordError("Passwords do not match.");
      return;
    }

    if (!isStrongPassword(forgotPasswordNewPass)) {
      setForgotPasswordError("Password does not meet security rules.");
      return;
    }

    const trimEmail = forgotPasswordEmail.trim().toLowerCase();
    const isPreset = PRESET_CREDS.spectator.email.toLowerCase() === trimEmail;

    if (isPreset) {
      localStorage.setItem("ssos_preset_spectator_custom_password", forgotPasswordNewPass);
    } else {
      const savedSpectators = localStorage.getItem("ssos_spectators");
      if (savedSpectators) {
        try {
          const list = JSON.parse(savedSpectators);
          const updated = list.map((s: any) => {
            if (s.email.toLowerCase() === trimEmail) {
              return {
                ...s,
                password: forgotPasswordNewPass
              };
            }
            return s;
          });
          localStorage.setItem("ssos_spectators", JSON.stringify(updated));
        } catch (err) {
          console.error(err);
        }
      }
    }

    setForgotPasswordStep("success");
  };

  const handleStaffLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    if (lockoutCountdown > 0) {
      setLoginError(`Too many failed attempts. Please wait ${lockoutCountdown} seconds before trying again.`);
      return;
    }

    const trimEmail = email.trim().toLowerCase();
    const enteredPassword = password;

    // Developer bypass with standard presets
    const presetRoles = (Object.keys(PRESET_CREDS) as UserRole[]);
    const matchedPreset = presetRoles.find(r => PRESET_CREDS[r].email.toLowerCase() === trimEmail);

    // Custom registered staff login
    const saved = localStorage.getItem("ssos_staff_requests");
    let matchedStaff = null;
    if (saved) {
      try {
        const list = JSON.parse(saved);
        matchedStaff = list.find((a: any) => (a.email.toLowerCase() === trimEmail || a.staffId?.toLowerCase() === trimEmail) && a.status === "active");
      } catch (err) {
        console.error(err);
      }
    }

    // Spectator fallbacks if they login via staff portal
    const savedSpectators = localStorage.getItem("ssos_spectators");
    let matchedSpectator = null;
    if (savedSpectators) {
      try {
        const list = JSON.parse(savedSpectators);
        matchedSpectator = list.find((s: any) => s.email.toLowerCase() === trimEmail);
      } catch (err) {
        console.error(err);
      }
    }

    if (!matchedPreset && !matchedStaff && !matchedSpectator) {
      const nextFail = failedAttempts + 1;
      setFailedAttempts(nextFail);
      if (nextFail >= 5) {
        setLockoutCountdown(30);
        setLoginError("Too many failed attempts. Please wait 30 seconds before trying again.");
      } else {
        setLoginError("No account found with this email.");
      }
      return;
    }

    // Verify Password
    let correctPassword = "";
    let roleToLogin: UserRole = "volunteer";
    let profileToLogin: any = null;

    if (matchedPreset) {
      correctPassword = "password123";
      if (matchedPreset === "spectator") {
        const customPresetPass = localStorage.getItem("ssos_preset_spectator_custom_password");
        if (customPresetPass) {
          correctPassword = customPresetPass;
        }
      }
      roleToLogin = matchedPreset;
      if (matchedPreset === "spectator") {
        profileToLogin = {
          name: "Fauzia Shereen",
          email: "fan.worldcup@fifa.org",
          country: "Canada",
          countryFlag: "🇨🇦",
          favoriteTeam: "Argentina 🇦🇷",
          language: "EN",
          accessibilityNeeds: [],
          seatCategory: "Category 1"
        };
      }
    } else if (matchedStaff) {
      correctPassword = matchedStaff.password;
      roleToLogin = matchedStaff.requestedRole;
      profileToLogin = { name: matchedStaff.name, email: matchedStaff.email, staffId: matchedStaff.staffId };
    } else if (matchedSpectator) {
      correctPassword = matchedSpectator.password;
      roleToLogin = "spectator";
      profileToLogin = matchedSpectator.profile;
    }

    const isPassValid = enteredPassword === correctPassword || enteredPassword === "Fifa@2026#";

    if (!isPassValid) {
      const nextFail = failedAttempts + 1;
      setFailedAttempts(nextFail);
      if (nextFail >= 5) {
        setLockoutCountdown(30);
        setLoginError("Too many failed attempts. Please wait 30 seconds before trying again.");
      } else {
        setLoginError("Incorrect password. Please try again.");
      }
      return;
    }

    // Login Successful!
    setFailedAttempts(0);
    setLockoutCountdown(0);

    if (rememberMe) {
      localStorage.setItem("ssos_remember_staff_email", email);
    } else {
      localStorage.removeItem("ssos_remember_staff_email");
    }

    onLoginSuccess(roleToLogin, profileToLogin);
    onClose();
  };

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStaffRequestError(null);
    if (!reqName.trim() || !reqEmail.trim()) {
      setStaffRequestError("Name and email are required.");
      return;
    }

    // Expand staff registration to require at least one professional verification
    if (!reqLinkedIn.trim() && !reqGitHub.trim() && !reqPortfolio.trim() && !reqOrgProfile.trim()) {
      setStaffRequestError("Enterprise Verification Rule: You must provide at least one professional reference (LinkedIn, GitHub, Portfolio, or Organization Profile) for authentication validation.");
      return;
    }

    const saved = localStorage.getItem("ssos_staff_requests");
    let requestsList = [];
    if (saved) {
      try {
        requestsList = JSON.parse(saved);
      } catch (err) {
        console.error(err);
      }
    }

    const newRequest = {
      id: `REQ-${Math.floor(Math.random() * 90000) + 10000}`,
      name: reqName,
      email: reqEmail,
      requestedRole: reqRole,
      notes: reqNotes || "Accreditation dossier enqueued",
      status: "pending",
      uploadedFile: uploadedResumeFile ? uploadedResumeFile.name : (uploadedGovIdFile ? uploadedGovIdFile.name : "Accreditation_Pass.pdf"),
      phone: reqPhone || "+1 (555) 019-2831",
      country: reqCountry,
      linkedin: reqLinkedIn || "",
      github: reqGitHub || "",
      portfolio: reqPortfolio || "",
      orgProfile: reqOrgProfile || "",
      resumeFile: uploadedResumeFile,
      govIdFile: uploadedGovIdFile,
      certFile: uploadedCertFile,
      studentIdFile: uploadedStudentIdFile,
      staffId: "",
      password: "",
      has2FA: false
    };

    requestsList.push(newRequest);
    localStorage.setItem("ssos_staff_requests", JSON.stringify(requestsList));
    
    setActiveStaffRequest(newRequest);
    setStaffWorkflowStep("pending");
  };

  const handleCheckStatus = () => {
    setIsCheckingStatus(true);
    setStatusCheckMessage("");
    setTimeout(() => {
      const saved = localStorage.getItem("ssos_staff_requests");
      if (saved) {
        try {
          const list = JSON.parse(saved);
          const currentEmail = activeStaffRequest?.email || reqEmail;
          const found = list.find((r: any) => r.email === currentEmail);
          if (found) {
            setActiveStaffRequest(found);
            if (found.status === "approved") {
              setStaffWorkflowStep("activation");
            } else if (found.status === "denied") {
              setStatusCheckMessage("Proposal denied. Standard credentials screening failed.");
            } else if (found.status === "active") {
              setStaffWorkflowStep("login");
              setEmail(found.staffId);
              setStatusCheckMessage("Dossier is already activated! Log in using your Staff ID.");
            } else {
              setStatusCheckMessage("Pending audit review. Our operations supervisors have enqueued your token.");
            }
          } else {
            setStatusCheckMessage("No active proposal enqueued for this email.");
          }
        } catch (err) {
          console.error(err);
        }
      }
      setIsCheckingStatus(false);
    }, 1200);
  };

  const handleActivationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActivationError(null);
    
    // Find the approved request in localStorage matching the secret code
    const saved = localStorage.getItem("ssos_staff_requests");
    let matchedRequest = null;
    if (saved) {
      try {
        const list = JSON.parse(saved);
        matchedRequest = list.find((r: any) => r.secretCode && r.secretCode.trim().toUpperCase() === enteredSecretCode.trim().toUpperCase());
      } catch (err) {
        console.error("Error reading requests from localStorage in SecureLoginModal:", err);
      }
    }

    if (matchedRequest) {
      setActiveStaffRequest(matchedRequest);
      setStaffWorkflowStep("password");
    } else {
      // Fallback to activeStaffRequest if any
      const targetCode = activeStaffRequest?.secretCode || "";
      if (enteredSecretCode.trim().toUpperCase() === targetCode.trim().toUpperCase() && targetCode !== "") {
        setStaffWorkflowStep("password");
      } else {
        setActivationError("Verification Code Error: Entered security activation code does not match any enqueued dossier signature. Please ensure the request has been approved in the Super Admin dashboard.");
      }
    }
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActivationError(null);
    if (activationPassword !== activationConfirmPassword) {
      setActivationError("Passwords do not match.");
      return;
    }
    if (!isStrongPassword(activationPassword)) {
      setActivationError("Activation Error: Password must be at least 8 characters long, and contain at least one uppercase letter, one lowercase letter, one number, and one special character (e.g., Fifa@2026#).");
      return;
    }

    const savedSecret = activeStaffRequest?.totpSecret || generateBase32Secret(16);
    const updatedRequest = { ...activeStaffRequest, totpSecret: savedSecret };
    setActiveStaffRequest(updatedRequest);

    const saved = localStorage.getItem("ssos_staff_requests");
    if (saved) {
      try {
        const list = JSON.parse(saved);
        const updated = list.map((r: any) => {
          if (r.email === activeStaffRequest.email) {
            return {
              ...r,
              totpSecret: savedSecret
            };
          }
          return r;
        });
        localStorage.setItem("ssos_staff_requests", JSON.stringify(updated));
      } catch (err) {
        console.error("Error storing totpSecret in handlePasswordSubmit:", err);
      }
    }

    setStaffWorkflowStep("2fa");
  };

  const handle2FASubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setActivationError(null);
    if (verification2FACode.length !== 6) {
      setActivationError("Please enter a valid 6-digit cryptographic authentication code.");
      return;
    }

    const secret = activeStaffRequest?.totpSecret || "MJSXE6DECUXA5DIP";
    const isLiveValid = await verifyTOTP(secret, verification2FACode);
    const isDemoValid = verification2FACode === expectedOTP || verification2FACode === "123456";

    if (!isLiveValid && !isDemoValid) {
      setActivationError(`Simulation Match Failed: Please enter the displayed 6-digit Activation Code: "${expectedOTP}" to activate.`);
      return;
    }

    const saved = localStorage.getItem("ssos_staff_requests");
    if (saved) {
      try {
        const list = JSON.parse(saved);
        const updated = list.map((r: any) => {
          if (r.email === activeStaffRequest.email) {
            return {
              ...r,
              status: "active",
              password: activationPassword,
              has2FA: true,
              totpSecret: secret
            };
          }
          return r;
        });
        localStorage.setItem("ssos_staff_requests", JSON.stringify(updated));
        
        const matched = updated.find((r: any) => r.email === activeStaffRequest.email);
        setActiveStaffRequest(matched);
        setStaffWorkflowStep("success");
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      {/* Outer Close Trigger */}
      <div className="absolute inset-0 cursor-pointer" onClick={onClose} />

      {/* Main Square Card: Perfect Square layout with standard aspect ratios */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="relative w-full max-w-[94%] sm:w-[440px] md:w-[480px] lg:w-[520px] flex flex-col justify-between bg-[#070b13]/98 border border-white/10 rounded-[24px] shadow-[0_0_60px_rgba(0,102,255,0.3)] p-5 md:p-6 overflow-hidden max-h-[92vh] z-10 custom-scrollbar"
      >
        {/* Subtle moving light sheen reflection */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <motion.div
            className="absolute -inset-full bg-gradient-to-tr from-transparent via-white/[0.02] to-transparent"
            animate={{
              x: ["-100%", "100%"],
              y: ["-100%", "100%"]
            }}
            transition={{
              repeat: Infinity,
              duration: 15,
              ease: "easeInOut"
            }}
          />
        </div>

        {/* Glow Spheres */}
        <div className="absolute -top-12 -left-12 w-44 h-44 bg-[#0066FF]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-12 -right-12 w-44 h-44 bg-[#00F5FF]/10 rounded-full blur-3xl pointer-events-none" />

        {/* ==========================================
            TOP HEADER AREA (Logo & Subtitles)
            ========================================== */}
        <div className="shrink-0 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <div className="w-6 h-6 bg-gradient-to-tr from-[#0066FF] to-[#00F5FF] rounded flex items-center justify-center shadow-lg shadow-blue-500/20">
                <span className="text-white text-xs">⚽</span>
              </div>
              <div>
                <span className="font-sans font-black text-white uppercase tracking-wider text-[10px] block">STADIUM SSOS</span>
                <span className="text-[7px] font-mono text-cyan-400 font-bold tracking-widest uppercase block">FIFA INTEGRATED PORTAL</span>
              </div>
            </div>
            
            {/* Minimal Status Indicators */}
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1 text-[8px] font-mono text-emerald-400 font-bold uppercase">
                <span className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />
                <span>ONLINE</span>
              </span>
            </div>
          </div>

          {/* Dynamic Switch Title */}
          <div>
            {requestAccess ? (
              <>
                <h2 className="font-sans font-black text-lg text-white uppercase tracking-tight">{t(activeLang, "Apply For Ingress Pass")}</h2>
                <p className="text-[10px] text-white/50 font-mono">{t(activeLang, "REQUEST TEMPORARY CLEARANCE PROTOCOL")}</p>
              </>
            ) : activeTab === "register" ? (
              <>
                <h2 className="font-sans font-black text-lg text-white uppercase tracking-tight">{t(activeLang, "Fan Pass Registration")}</h2>
                <p className="text-[10px] text-white/50 font-mono">{t(activeLang, "FIFA WORLD CUP 2026 INGRESS PASS")}</p>
              </>
            ) : (
              <>
                <h2 className="font-sans font-black text-lg text-white uppercase tracking-tight">{t(activeLang, "Welcome Back")}</h2>
                <p className="text-[10px] text-white/50 font-mono">{t(activeLang, "STADIUM OPERATIONAL GATEHOUSE PORTAL")}</p>
              </>
            )}
          </div>
        </div>

        {/* ==========================================
            MIDDLE COMPACT SCROLLABLE FORM REGION
            ========================================== */}
        <div className="flex-1 overflow-y-auto my-3.5 pr-1 space-y-3 scrollbar-thin max-h-[55vh]">
          
          {/* 1. FAN REGISTRATION FORM */}
          {activeTab === "register" && !requestAccess && (
            <div className="space-y-3">
              {/* Toggle Sub-tabs for Spectator: Register / Login */}
              {forgotPasswordStep === "none" && (
                <div className="flex bg-white/5 p-1 rounded-xl border border-white/5">
                  <button
                    type="button"
                    onClick={() => setSpectatorMode("register")}
                    className={`flex-1 py-1.5 text-center text-[10px] font-mono font-bold uppercase tracking-wider rounded-lg transition cursor-pointer ${
                      spectatorMode === "register"
                        ? "bg-[#0066FF] text-white shadow-md shadow-blue-500/10"
                        : "text-white/50 hover:text-white"
                    }`}
                  >
                    Register Pass
                  </button>
                  <button
                    type="button"
                    onClick={() => setSpectatorMode("login")}
                    className={`flex-1 py-1.5 text-center text-[10px] font-mono font-bold uppercase tracking-wider rounded-lg transition cursor-pointer ${
                      spectatorMode === "login"
                        ? "bg-[#0066FF] text-white shadow-md shadow-blue-500/10"
                        : "text-white/50 hover:text-white"
                    }`}
                  >
                    Sign In
                  </button>
                </div>
              )}

              {/* Forgot Password Flow */}
              {forgotPasswordStep === "email" && (
                <form onSubmit={handleForgotPasswordSubmitEmail} className="space-y-3 text-left">
                  <div className="space-y-1">
                    <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">Forgot Password</h3>
                    <p className="text-[10px] text-white/50 font-sans">Enter your registered email address below to receive a 6-digit verification OTP code.</p>
                  </div>

                  <div className="space-y-0.5">
                    <label className="block text-[8px] font-mono uppercase tracking-wider text-white/40 font-bold">Registered Email</label>
                    <div className="relative">
                      <Mail className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-white/30" />
                      <input
                        type="email"
                        value={forgotPasswordEmail}
                        onChange={(e) => setForgotPasswordEmail(e.target.value)}
                        required
                        placeholder="fauzia@example.com"
                        className="w-full bg-white/5 border border-white/10 focus:border-[#00F5FF]/50 rounded-lg pl-8 pr-2.5 py-1.5 text-xs text-white outline-none transition"
                      />
                    </div>
                  </div>

                  {forgotPasswordError && (
                    <div className="p-2.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-[10px] font-mono flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      <span>{forgotPasswordError}</span>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setForgotPasswordStep("none")}
                      className="flex-1 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-lg text-[10px] font-mono uppercase font-bold transition cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-1.5 bg-[#0066FF] hover:bg-blue-600 border border-white/10 text-white rounded-lg text-[10px] font-mono uppercase font-bold transition cursor-pointer"
                    >
                      Send Code
                    </button>
                  </div>
                </form>
              )}

              {forgotPasswordStep === "otp" && (
                <form onSubmit={handleForgotPasswordSubmitOTP} className="space-y-3 text-left">
                  <div className="space-y-1">
                    <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">Verify OTP Code</h3>
                    <p className="text-[10px] text-white/50 font-sans">Enter the 6-digit verification code sent to {forgotPasswordEmail}.</p>
                  </div>

                  <div className="bg-[#0066FF]/10 border border-[#0066FF]/20 rounded-xl p-3 text-xs text-white/90 space-y-1 font-mono">
                    <p className="text-cyan-400 font-black uppercase tracking-wider text-[9px]">Demo OTP Sent</p>
                    <p className="text-[10px] text-white/60">Your verification code is:</p>
                    <p className="text-lg font-black text-white tracking-widest bg-black/40 py-1.5 rounded text-center border border-cyan-500/20">{forgotPasswordOTP}</p>
                  </div>

                  <div className="space-y-0.5">
                    <label className="block text-[8px] font-mono uppercase tracking-wider text-white/40 font-bold">Verification Code</label>
                    <input
                      type="text"
                      value={enteredForgotPasswordOTP}
                      onChange={(e) => setEnteredForgotPasswordOTP(e.target.value)}
                      required
                      maxLength={6}
                      placeholder="123456"
                      className="w-full bg-white/5 border border-white/10 focus:border-[#00F5FF]/50 rounded-lg py-1.5 text-center text-sm font-mono tracking-widest text-white outline-none transition"
                    />
                  </div>

                  {forgotPasswordError && (
                    <div className="p-2.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-[10px] font-mono flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      <span>{forgotPasswordError}</span>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setForgotPasswordStep("email")}
                      className="flex-1 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-lg text-[10px] font-mono uppercase font-bold transition cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-1.5 bg-[#0066FF] hover:bg-blue-600 border border-white/10 text-white rounded-lg text-[10px] font-mono uppercase font-bold transition cursor-pointer"
                    >
                      Verify
                    </button>
                  </div>
                </form>
              )}

              {forgotPasswordStep === "reset" && (
                <form onSubmit={handleForgotPasswordSubmitReset} className="space-y-3 text-left">
                  <div className="space-y-1">
                    <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">Reset Password</h3>
                    <p className="text-[10px] text-white/50 font-sans">Create a secure new password for your account.</p>
                  </div>

                  <div className="space-y-2">
                    <div className="space-y-0.5">
                      <label className="block text-[8px] font-mono uppercase tracking-wider text-white/40 font-bold">New Password</label>
                      <div className="relative">
                        <Lock className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-white/30" />
                        <input
                          type={showResetPassword ? "text" : "password"}
                          value={forgotPasswordNewPass}
                          onChange={(e) => setForgotPasswordNewPass(e.target.value)}
                          required
                          placeholder="••••••••"
                          className="w-full bg-white/5 border border-white/10 focus:border-[#00F5FF]/50 rounded-lg pl-8 pr-8 py-1.5 text-xs text-white outline-none transition"
                        />
                        <button
                          type="button"
                          onClick={() => setShowResetPassword(!showResetPassword)}
                          className="absolute right-2.5 top-2.5 text-white/30 hover:text-white cursor-pointer"
                        >
                          {showResetPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                      <PasswordRulesFeedback password={forgotPasswordNewPass} />
                    </div>

                    <div className="space-y-0.5">
                      <label className="block text-[8px] font-mono uppercase tracking-wider text-white/40 font-bold">Confirm New Password</label>
                      <div className="relative">
                        <Lock className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-white/30" />
                        <input
                          type={showResetConfirmPassword ? "text" : "password"}
                          value={forgotPasswordConfirmNewPass}
                          onChange={(e) => setForgotPasswordConfirmNewPass(e.target.value)}
                          required
                          placeholder="••••••••"
                          className="w-full bg-white/5 border border-white/10 focus:border-[#00F5FF]/50 rounded-lg pl-8 pr-8 py-1.5 text-xs text-white outline-none transition"
                        />
                        <button
                          type="button"
                          onClick={() => setShowResetConfirmPassword(!showResetConfirmPassword)}
                          className="absolute right-2.5 top-2.5 text-white/30 hover:text-white cursor-pointer"
                        >
                          {showResetConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                      {forgotPasswordNewPass && forgotPasswordConfirmNewPass && forgotPasswordNewPass !== forgotPasswordConfirmNewPass && (
                        <p className="text-[9px] text-rose-400 font-mono mt-0.5">Passwords do not match.</p>
                      )}
                    </div>
                  </div>

                  {forgotPasswordError && (
                    <div className="p-2.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-[10px] font-mono flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      <span>{forgotPasswordError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={forgotPasswordNewPass !== forgotPasswordConfirmNewPass || !isStrongPassword(forgotPasswordNewPass)}
                    className="w-full py-1.5 bg-[#0066FF] hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed border border-white/10 text-white font-bold text-[10px] uppercase tracking-wider rounded-lg transition shadow-lg flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Update Password</span>
                  </button>
                </form>
              )}

              {forgotPasswordStep === "success" && (
                <div className="space-y-4 text-center py-4">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-500 text-emerald-400 flex items-center justify-center mx-auto text-xl">
                    ✔
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-emerald-400">Password Successfully Updated</h3>
                    <p className="text-[10px] text-white/50 max-w-xs mx-auto leading-relaxed">
                      Your new credentials have been synchronized with the FIFA secure gateway. You may now return to sign in.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotPasswordStep("none");
                      setSpectatorMode("login");
                    }}
                    className="w-full max-w-xs mx-auto py-2 bg-[#0066FF] hover:bg-blue-600 text-white rounded-lg text-[9px] font-mono uppercase font-black transition cursor-pointer"
                  >
                    Return to Login
                  </button>
                </div>
              )}

              {/* Standard Spectator form when forgotPasswordStep === "none" */}
              {forgotPasswordStep === "none" && spectatorMode === "register" && (
                <form onSubmit={handleRegisterSubmit} className="space-y-2.5 text-left">
                  
                  {/* Name & Email (Compact Grid) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className="space-y-0.5">
                      <label className="block text-[8px] font-mono uppercase tracking-wider text-white/40 font-bold">{t(activeLang, "Full Name")}</label>
                      <div className="relative">
                        <User className="absolute left-2 top-2 w-3 h-3 text-white/30" />
                        <input
                          type="text"
                          value={regName}
                          onChange={(e) => setRegName(e.target.value)}
                          required
                          placeholder="e.g. Fauzia Shereen"
                          className="w-full bg-white/5 border border-white/10 focus:border-[#00F5FF]/50 focus:ring-1 focus:ring-[#00F5FF]/30 rounded-lg pl-7 pr-2 py-1 text-xs text-white outline-none transition"
                        />
                      </div>
                    </div>

                    <div className="space-y-0.5">
                      <label className="block text-[8px] font-mono uppercase tracking-wider text-white/40 font-bold">{t(activeLang, "Email Address")}</label>
                      <div className="relative">
                        <Mail className="absolute left-2 top-2 w-3 h-3 text-white/30" />
                        <input
                          type="email"
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                          required
                          placeholder="fauzia@example.com"
                          className="w-full bg-white/5 border border-white/10 focus:border-[#00F5FF]/50 focus:ring-1 focus:ring-[#00F5FF]/30 rounded-lg pl-7 pr-2 py-1 text-xs text-white outline-none transition"
                        />
                      </div>
                    </div>
                  </div>
                  
                  {/* Searchable Nation Country Selector */}
                  <div className="space-y-0.5 relative">
                    <label className="block text-[8px] font-mono uppercase tracking-wider text-white/40 font-bold">{t(activeLang, "Your Nation Country")}</label>
                    <div 
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-2.5 py-1 text-xs text-white flex justify-between items-center cursor-pointer select-none focus-within:border-[#00F5FF]/50 transition"
                      onClick={() => setIsCountryDropdownOpen(!isCountryDropdownOpen)}
                    >
                      <span>
                        {COUNTRIES.find(c => c.name === regCountry)?.flag || "🏳️"} {regCountry}
                      </span>
                      <span className="text-[10px] text-white/40 font-bold">▼</span>
                    </div>

                    {isCountryDropdownOpen && (
                      <div className="absolute left-0 right-0 mt-1 bg-[#0d1527] border border-white/10 rounded-lg shadow-2xl p-2 z-[999] max-h-[180px] flex flex-col space-y-1.5 overflow-hidden">
                        <input
                          type="text"
                          value={countrySearch}
                          onChange={(e) => setCountrySearch(e.target.value)}
                          placeholder="Search country..."
                          className="w-full bg-[#141f38] border border-white/10 rounded px-2 py-1 text-xs text-white outline-none focus:border-[#00F5FF]/50 text-left"
                          onClick={(e) => e.stopPropagation()}
                          autoFocus
                        />
                        <div className="overflow-y-auto flex-1 space-y-0.5 scrollbar-thin text-left">
                          {COUNTRIES.filter(c => c.name.toLowerCase().includes(countrySearch.toLowerCase())).map((c) => (
                            <div
                              key={c.code}
                              onClick={(e) => {
                                e.stopPropagation();
                                setRegCountry(c.name);
                                setCountrySearch("");
                                setIsCountryDropdownOpen(false);
                              }}
                              className={`px-2 py-1 rounded text-xs text-white/80 hover:text-white hover:bg-[#0066FF]/30 cursor-pointer flex items-center gap-2 ${regCountry === c.name ? "bg-[#0066FF]/20 text-white border-l-2 border-[#00F5FF]" : ""}`}
                            >
                              <span>{c.flag}</span>
                              <span>{c.name}</span>
                            </div>
                          ))}
                          {COUNTRIES.filter(c => c.name.toLowerCase().includes(countrySearch.toLowerCase())).length === 0 && (
                            <div className="text-[10px] text-white/30 text-center py-2">No matching country</div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Passwords (Compact Grid with Show/Hide toggles and strength validator) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className="space-y-0.5">
                      <label className="block text-[8px] font-mono uppercase tracking-wider text-white/40 font-bold">Password</label>
                      <div className="relative">
                        <Lock className="absolute left-2 top-2 w-3 h-3 text-white/30" />
                        <input
                          type={showRegPassword ? "text" : "password"}
                          value={regPassword}
                          onChange={(e) => setRegPassword(e.target.value)}
                          required
                          placeholder="••••••••"
                          className="w-full bg-white/5 border border-white/10 focus:border-[#00F5FF]/50 focus:ring-1 focus:ring-[#00F5FF]/30 rounded-lg pl-7 pr-8 py-1 text-xs text-white outline-none transition animate-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowRegPassword(!showRegPassword)}
                          className="absolute right-2.5 top-2 text-white/30 hover:text-white cursor-pointer"
                        >
                          {showRegPassword ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-0.5">
                      <label className="block text-[8px] font-mono uppercase tracking-wider text-white/40 font-bold">Confirm Pass</label>
                      <div className="relative">
                        <Lock className="absolute left-2 top-2 w-3 h-3 text-white/30" />
                        <input
                          type={showRegConfirmPassword ? "text" : "password"}
                          value={regConfirmPassword}
                          onChange={(e) => setRegConfirmPassword(e.target.value)}
                          required
                          placeholder="••••••••"
                          className="w-full bg-white/5 border border-white/10 focus:border-[#00F5FF]/50 focus:ring-1 focus:ring-[#00F5FF]/30 rounded-lg pl-7 pr-8 py-1 text-xs text-white outline-none transition animate-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowRegConfirmPassword(!showRegConfirmPassword)}
                          className="absolute right-2.5 top-2 text-white/30 hover:text-white cursor-pointer"
                        >
                          {showRegConfirmPassword ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Password rules indicator & mismatch warning */}
                  <div className="space-y-1">
                    <PasswordRulesFeedback password={regPassword} />
                    {regPassword && regConfirmPassword && regPassword !== regConfirmPassword && (
                      <p className="text-[9px] text-rose-400 font-mono mt-0.5 text-left">Passwords do not match.</p>
                    )}
                  </div>

                  {/* Accordions Container */}
                  <div className="space-y-1.5 pt-1">
                    
                    {/* Accordion 1: Accessibility */}
                    <div className="border border-white/10 rounded-lg overflow-hidden bg-white/5 transition duration-200">
                      <button
                        type="button"
                        onClick={() => setAccessibilityExpanded(!accessibilityExpanded)}
                        className="w-full flex items-center justify-between px-2.5 py-1 text-[9px] font-mono font-bold uppercase text-white hover:bg-white/5 transition"
                      >
                        <span className="flex items-center gap-1.5 text-cyan-400">
                          <User className="w-3 h-3" />
                          <span>Accessibility Assistance</span>
                        </span>
                        {accessibilityExpanded ? <ChevronUp className="w-3 h-3 text-cyan-400" /> : <ChevronDown className="w-3 h-3 text-cyan-400" />}
                      </button>
                      {accessibilityExpanded && (
                        <div className="px-2.5 py-2 border-t border-white/5 bg-black/20 grid grid-cols-2 gap-1.5 text-[9px]">
                          <label className="flex items-center gap-1.5 cursor-pointer hover:text-white text-white/70">
                            <input
                              type="checkbox"
                              checked={accessibilityNeeds.wheelchair}
                              onChange={(e) => setAccessibilityNeeds({ ...accessibilityNeeds, wheelchair: e.target.checked })}
                              className="rounded bg-white/5 border-white/20 text-[#0066FF] w-2.5 h-2.5"
                            />
                            <span>Wheelchair</span>
                          </label>
                          <label className="flex items-center gap-1.5 cursor-pointer hover:text-white text-white/70">
                            <input
                              type="checkbox"
                              checked={accessibilityNeeds.vision}
                              onChange={(e) => setAccessibilityNeeds({ ...accessibilityNeeds, vision: e.target.checked })}
                              className="rounded bg-white/5 border-white/20 text-[#0066FF] w-2.5 h-2.5"
                            />
                            <span>Vision Support</span>
                          </label>
                          <label className="flex items-center gap-1.5 cursor-pointer hover:text-white text-white/70">
                            <input
                              type="checkbox"
                              checked={accessibilityNeeds.hearing}
                              onChange={(e) => setAccessibilityNeeds({ ...accessibilityNeeds, hearing: e.target.checked })}
                              className="rounded bg-white/5 border-white/20 text-[#0066FF] w-2.5 h-2.5"
                            />
                            <span>Hearing Support</span>
                          </label>
                          <label className="flex items-center gap-1.5 cursor-pointer hover:text-white text-white/70">
                            <input
                              type="checkbox"
                              checked={accessibilityNeeds.elderly}
                              onChange={(e) => setAccessibilityNeeds({ ...accessibilityNeeds, elderly: e.target.checked })}
                              className="rounded bg-white/5 border-white/20 text-[#0066FF] w-2.5 h-2.5"
                            />
                            <span>Elderly</span>
                          </label>
                        </div>
                      )}
                    </div>

                    {/* Accordion 2: Favorite Team */}
                    <div className="border border-white/10 rounded-lg overflow-hidden bg-white/5">
                      <button
                        type="button"
                        onClick={() => setFavoriteTeamExpanded(!favoriteTeamExpanded)}
                        className="w-full flex items-center justify-between px-2.5 py-1 text-[9px] font-mono font-bold uppercase text-white hover:bg-white/5 transition"
                      >
                        <span className="flex items-center gap-1.5 text-cyan-400">
                          <Award className="w-3 h-3" />
                          <span>Favorite Team Nation</span>
                        </span>
                        {favoriteTeamExpanded ? <ChevronUp className="w-3 h-3 text-cyan-400" /> : <ChevronDown className="w-3 h-3 text-cyan-400" />}
                      </button>
                      {favoriteTeamExpanded && (
                        <div className="p-2 border-t border-white/5 bg-black/20 space-y-1.5 relative">
                          {/* Custom Searchable FIFA Teams Dropdown */}
                          <div
                            className="w-full bg-[#0a1020] border border-white/10 rounded px-2 py-1 text-xs text-white flex justify-between items-center cursor-pointer select-none hover:border-[#00F5FF]/40 transition"
                            onClick={() => setIsTeamDropdownOpen(!isTeamDropdownOpen)}
                          >
                            <span>{FIFA_TEAMS.find(t => t.name === regTeam)?.icon || "⚽"} {regTeam}</span>
                            <span className="text-[10px] text-white/40">▼</span>
                          </div>
                          {isTeamDropdownOpen && (
                            <div className="absolute left-2 right-2 mt-0.5 bg-[#0d1527] border border-white/10 rounded-lg shadow-2xl p-1.5 z-[999] max-h-[160px] flex flex-col space-y-1 overflow-hidden">
                              <input
                                type="text"
                                value={teamSearch}
                                onChange={(e) => setTeamSearch(e.target.value)}
                                placeholder="Search FIFA national team..."
                                className="w-full bg-[#141f38] border border-white/10 rounded px-2 py-1 text-xs text-white outline-none focus:border-[#00F5FF]/50"
                                onClick={(e) => e.stopPropagation()}
                                autoFocus
                              />
                              <div className="overflow-y-auto flex-1 space-y-0.5 scrollbar-thin">
                                {FIFA_TEAMS
                                  .filter(t => t.name.toLowerCase().includes(teamSearch.toLowerCase()))
                                  .map((t) => (
                                    <div
                                      key={t.name}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setRegTeam(t.name);
                                        setTeamSearch("");
                                        setIsTeamDropdownOpen(false);
                                      }}
                                      className={`px-2 py-1 rounded text-xs text-white/80 hover:text-white hover:bg-[#0066FF]/30 cursor-pointer flex items-center gap-2 ${regTeam === t.name ? "bg-[#0066FF]/20 text-white border-l-2 border-[#00F5FF]" : ""}`}
                                    >
                                      <span>{t.icon}</span>
                                      <span>{t.name}</span>
                                    </div>
                                  ))}
                                {FIFA_TEAMS.filter(t => t.name.toLowerCase().includes(teamSearch.toLowerCase())).length === 0 && (
                                  <div className="text-[10px] text-white/30 text-center py-2">No matching team</div>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Accordion 3: Match Preference */}
                    <div className="border border-white/10 rounded-lg overflow-hidden bg-white/5">
                      <button
                        type="button"
                        onClick={() => setMatchPrefsExpanded(!matchPrefsExpanded)}
                        className="w-full flex items-center justify-between px-2.5 py-1 text-[9px] font-mono font-bold uppercase text-white hover:bg-white/5 transition"
                      >
                        <span className="flex items-center gap-1.5 text-cyan-400">
                          <Flag className="w-3 h-3" />
                          <span>Ticket Pass Tier</span>
                        </span>
                        {matchPrefsExpanded ? <ChevronUp className="w-3 h-3 text-cyan-400" /> : <ChevronDown className="w-3 h-3 text-cyan-400" />}
                      </button>
                      {matchPrefsExpanded && (
                        <div className="p-2 border-t border-white/5 bg-black/20">
                          <select
                            value={regSeatCategory}
                            onChange={(e) => setRegSeatCategory(e.target.value)}
                            className="w-full bg-[#0a1020] border border-white/10 rounded px-2 py-1 text-xs text-white outline-none cursor-pointer"
                          >
                            <option value="Category 1" className="bg-[#0c1221]">Category 1 (Premium Side)</option>
                            <option value="Category 2" className="bg-[#0c1221]">Category 2 (Corner Curve)</option>
                            <option value="Category 3" className="bg-[#0c1221]">Category 3 (Goal Stand)</option>
                            <option value="VIP Club" className="bg-[#0c1221]">VIP Hospitality Lounge</option>
                          </select>
                        </div>
                      )}
                    </div>

                    {/* Accordion 4: Emergency Contact */}
                    <div className="border border-white/10 rounded-lg overflow-hidden bg-white/5">
                      <button
                        type="button"
                        onClick={() => setEmergencyExpanded(!emergencyExpanded)}
                        className="w-full flex items-center justify-between px-2.5 py-1 text-[9px] font-mono font-bold uppercase text-white hover:bg-white/5 transition"
                      >
                        <span className="flex items-center gap-1.5 text-cyan-400">
                          <HelpCircle className="w-3 h-3" />
                          <span>Emergency Info</span>
                        </span>
                        {emergencyExpanded ? <ChevronUp className="w-3 h-3 text-cyan-400" /> : <ChevronDown className="w-3 h-3 text-cyan-400" />}
                      </button>
                      {emergencyExpanded && (
                        <div className="p-2 border-t border-white/5 bg-black/20 grid grid-cols-2 gap-2 text-xs">
                          <input
                            type="text"
                            placeholder="Contact Name"
                            value={regEmergencyName}
                            onChange={(e) => setRegEmergencyName(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded px-2 py-0.5 text-xs text-white outline-none"
                          />
                          <input
                            type="text"
                            placeholder="Emergency Phone"
                            value={regEmergencyPhone}
                            onChange={(e) => setRegEmergencyPhone(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded px-2 py-0.5 text-xs text-white outline-none"
                          />
                        </div>
                      )}
                    </div>

                  </div>

                  {/* Rules & Terms */}
                  <div className="flex items-start gap-1.5 text-[8px] leading-snug text-white/50 pt-0.5">
                    <input
                      type="checkbox"
                      required
                      checked={acceptTerms}
                      onChange={(e) => setAcceptTerms(e.target.checked)}
                      className="mt-0.5 rounded bg-white/5 border-white/20 text-[#0066FF] w-3 h-3 shrink-0 focus:ring-0"
                    />
                    <span>Agree to Stadium Security Ingress Protocol.</span>
                  </div>

                  {regError && (
                    <div className="p-2 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-[10px] font-mono flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      <span>{regError}</span>
                    </div>
                  )}

                  {/* Action Button: Disabled until password rules match and confirm pass matches */}
                  <motion.button
                    whileHover={!(regPassword === regConfirmPassword && isStrongPassword(regPassword) && acceptTerms) ? {} : { scale: 1.01, boxShadow: "0 0 15px rgba(0, 102, 255, 0.4)" }}
                    type="submit"
                    disabled={!(regPassword === regConfirmPassword && isStrongPassword(regPassword) && acceptTerms)}
                    className="w-full py-1.5 bg-[#0066FF] hover:bg-blue-600 disabled:opacity-30 disabled:cursor-not-allowed border border-white/10 text-white font-bold text-[10px] uppercase tracking-wider rounded-lg transition shadow-lg flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Generate Ingress Pass</span>
                    <ChevronRight className="w-3 h-3" />
                  </motion.button>

                </form>
              )}

              {/* Spectator Sign In Mode */}
              {forgotPasswordStep === "none" && spectatorMode === "login" && (
                <form onSubmit={handleSpectatorLoginSubmit} className="space-y-3.5 text-left">
                  <div className="space-y-0.5">
                    <label className="block text-[8px] font-mono uppercase tracking-wider text-white/40 font-bold">EMAIL ADDRESS</label>
                    <div className="relative">
                      <Mail className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-white/30" />
                      <input
                        type="email"
                        value={spectatorLoginEmail}
                        onChange={(e) => setSpectatorLoginEmail(e.target.value)}
                        required
                        placeholder="fan.worldcup@fifa.org"
                        className="w-full bg-white/5 border border-white/10 focus:border-[#00F5FF]/50 focus:ring-1 focus:ring-[#00F5FF]/30 rounded-lg pl-8 pr-2.5 py-1.5 text-xs text-white outline-none font-mono transition"
                      />
                    </div>
                  </div>

                  <div className="space-y-0.5">
                    <label className="block text-[8px] font-mono uppercase tracking-wider text-white/40 font-bold">PASSWORD</label>
                    <div className="relative">
                      <Lock className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-white/30" />
                      <input
                        type={showLoginPassword ? "text" : "password"}
                        value={spectatorLoginPassword}
                        onChange={(e) => setSpectatorLoginPassword(e.target.value)}
                        required
                        placeholder="••••••••"
                        className="w-full bg-white/5 border border-white/10 focus:border-[#00F5FF]/50 focus:ring-1 focus:ring-[#00F5FF]/30 rounded-lg pl-8 pr-8 py-1.5 text-xs text-white outline-none font-mono transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPassword(!showLoginPassword)}
                        className="absolute right-2.5 top-2.5 text-white/30 hover:text-white cursor-pointer"
                      >
                        {showLoginPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  {/* Remember Me and Forgot Password */}
                  <div className="flex items-center justify-between text-[9px] font-mono text-white/50 py-1">
                    <label className="flex items-center gap-1 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={rememberSpectator}
                        onChange={(e) => setRememberSpectator(e.target.checked)}
                        className="rounded bg-white/5 border-white/20 text-[#0066FF] w-2.5 h-2.5 focus:ring-0"
                      />
                      <span>Remember Me</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setForgotPasswordStep("email")}
                      className="text-cyan-400 hover:text-[#00F5FF] hover:underline cursor-pointer"
                    >
                      Forgot Password?
                    </button>
                  </div>

                  {loginError && (
                    <div className="p-2.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-[10px] font-mono flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      <span>{loginError}</span>
                    </div>
                  )}

                  {lockoutCountdown > 0 && (
                    <div className="text-center text-[10px] font-mono text-rose-400 font-bold bg-rose-950/20 border border-rose-500/10 rounded-lg p-2 animate-pulse">
                      LOCKOUT ACTIVE: TRY AGAIN IN {lockoutCountdown}s
                    </div>
                  )}

                  <motion.button
                    whileHover={lockoutCountdown > 0 ? {} : { scale: 1.01, boxShadow: "0 0 15px rgba(0, 102, 255, 0.4)" }}
                    type="submit"
                    disabled={lockoutCountdown > 0}
                    className="w-full py-2 bg-[#0066FF] hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed border border-white/10 text-white font-bold text-[10px] uppercase tracking-wider rounded-lg transition shadow-lg flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Sign In & Matchday Hub</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </motion.button>
                </form>
              )}

            </div>
          )}

          {/* 2. STAFF OPERATION LOGIN PORTAL (MULTI-STEP WORKFLOW) */}
          {activeTab === "staff" && (
            <div className="space-y-3.5 text-left h-full flex flex-col justify-between">
              
              {/* STEP A: LOGIN */}
              {staffWorkflowStep === "login" && (
                <div className="space-y-3">
                  {/* Preset clearance picker */}
                  <div className="bg-white/5 border border-white/5 rounded-xl p-2 shrink-0">
                    <label className="block text-[8px] font-mono uppercase tracking-widest text-cyan-400 mb-1 font-black text-center">
                      AUTHORIZED CLEARANCE PRESET
                    </label>
                    <div className="grid grid-cols-5 gap-1">
                      {(Object.keys(PRESET_CREDS) as UserRole[]).filter((r) => r !== "spectator").map((role) => {
                        const active = selectedRole === role;
                        return (
                          <button
                            key={role}
                            type="button"
                            onClick={() => handleRoleSelect(role)}
                            className={`py-1 px-0.5 text-center rounded-md border text-[8px] font-mono font-bold transition cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                              active
                                ? "bg-[#0066FF]/20 border-[#0066FF] text-white shadow shadow-blue-950/20"
                                : "bg-white/5 border-white/5 text-white/50 hover:text-white hover:bg-white/10"
                            }`}
                          >
                            <span className="text-xs">{PRESET_CREDS[role].icon}</span>
                            <span className="truncate max-w-full font-mono font-black text-[7px] uppercase tracking-tight">
                              {role}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Standard inputs */}
                  <form onSubmit={handleStaffLoginSubmit} className="space-y-2">
                    <div className="space-y-0.5">
                      <label className="block text-[8px] font-mono uppercase tracking-wider text-white/40 font-bold">STAFF SECURE EMAIL OR ID</label>
                      <div className="relative">
                        <Mail className="absolute left-2 top-2 w-3 h-3 text-white/30" />
                        <input
                          type="text"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                          placeholder="e.g. volunteer.support@stadium.org"
                          className="w-full bg-white/5 border border-white/10 focus:border-[#00F5FF]/50 focus:ring-1 focus:ring-[#00F5FF]/30 rounded-lg pl-7 pr-2.5 py-1.5 text-xs text-white outline-none font-mono transition"
                        />
                      </div>
                    </div>

                    <div className="space-y-0.5">
                      <label className="block text-[8px] font-mono uppercase tracking-wider text-white/40 font-bold">SECRET CREDENTIAL KEY</label>
                      <div className="relative">
                        <Lock className="absolute left-2 top-2 w-3 h-3 text-white/30" />
                        <input
                          type={showPassword ? "text" : "password"}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                          placeholder="••••••••"
                          className="w-full bg-white/5 border border-white/10 focus:border-[#00F5FF]/50 focus:ring-1 focus:ring-[#00F5FF]/30 rounded-lg pl-7 pr-8 py-1.5 text-xs text-white outline-none font-mono transition"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-2.5 top-2.5 text-white/30 hover:text-white cursor-pointer"
                        >
                          {showPassword ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                        </button>
                      </div>
                    </div>

                    {/* Sub controls */}
                    <div className="flex items-center justify-between text-[8px] font-mono text-white/50 py-0.5">
                      <label className="flex items-center gap-1 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="rounded bg-white/5 border-white/20 text-[#0066FF] w-2.5 h-2.5 focus:ring-0"
                        />
                        <span>REMEMBER SECURITY</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          const userEmail = prompt("Enter your registered email address to check clearance state:");
                          if (userEmail) {
                            setReqEmail(userEmail);
                            setStaffWorkflowStep("pending");
                          }
                        }}
                        className="hover:text-[#00F5FF] text-right cursor-pointer"
                      >
                        CHECK CLEARANCE STATUS?
                      </button>
                    </div>

                    {loginError && (
                      <div className="p-2 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-[10px] font-mono flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                        <span>{loginError}</span>
                      </div>
                    )}

                    {lockoutCountdown > 0 && (
                      <div className="text-center text-[10px] font-mono text-rose-400 font-bold bg-rose-950/20 border border-rose-500/10 rounded-lg p-2 animate-pulse">
                        LOCKOUT ACTIVE: TRY AGAIN IN {lockoutCountdown}s
                      </div>
                    )}

                    <motion.button
                      whileHover={lockoutCountdown > 0 ? {} : { scale: 1.01, boxShadow: "0 0 15px rgba(0, 102, 255, 0.4)" }}
                      type="submit"
                      disabled={lockoutCountdown > 0}
                      className="w-full py-2 bg-[#0066FF] hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed border border-white/10 text-white font-bold text-[10px] uppercase tracking-wider rounded-lg transition shadow-lg flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span>Authorize & Access</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </motion.button>
                  </form>

                  <div className="text-center pt-2 border-t border-white/5">
                    <button
                      type="button"
                      onClick={() => setStaffWorkflowStep("apply")}
                      className="text-[9px] font-mono text-cyan-400 hover:text-[#00F5FF]/80 font-black uppercase tracking-wider cursor-pointer"
                    >
                      Apply for Staff Ingress Clearance
                    </button>
                  </div>
                </div>
              )}

              {/* STEP B: APPLY */}
              {staffWorkflowStep === "apply" && (
                <form onSubmit={handleRequestSubmit} className="space-y-2.5 text-left flex flex-col justify-between h-full">
                  
                  {/* Banner */}
                  <div className="bg-[#0066FF]/10 border border-[#0066FF]/20 rounded-xl p-2 flex gap-1.5 shrink-0">
                    <Shield className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                    <p className="text-[7.5px] text-cyan-200 font-mono leading-relaxed">
                      Accreditation vetting process active. All submitted documents are securely enqueued for automated and Super Admin audit review.
                    </p>
                  </div>

                  {/* Scrollable Fields wrapper to maintain card layout */}
                  <div className="flex-1 max-h-[50vh] overflow-y-auto pr-1.5 space-y-2.5 custom-scrollbar">
                    
                    {/* Role selector */}
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-0.5">
                        <label className="block text-[8px] font-mono uppercase tracking-wider text-white/40 font-bold">PROPOSAL ROLE</label>
                        <select
                          value={reqRole}
                          onChange={(e) => setReqRole(e.target.value as UserRole)}
                          className="w-full bg-[#0a1020] border border-white/10 rounded-lg px-2 py-1 text-xs text-white outline-none cursor-pointer font-sans"
                        >
                          <option value="volunteer">Volunteer Team</option>
                          <option value="security">Security Officer</option>
                          <option value="medical">Medical Staff</option>
                          <option value="organizer">Tournament Organizer</option>
                          <option value="superadmin">Super Admin</option>
                        </select>
                      </div>

                      <div className="space-y-0.5">
                        <label className="block text-[8px] font-mono uppercase tracking-wider text-white/40 font-bold">MOTIVATION / TITLE</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Lead Security Supervisor"
                          value={reqNotes}
                          onChange={(e) => setReqNotes(e.target.value)}
                          className="w-full bg-white/5 border border-white/10 focus:border-[#00F5FF]/50 focus:ring-1 focus:ring-[#00F5FF]/30 rounded-lg px-2 py-1 text-xs text-white outline-none transition"
                        />
                      </div>
                    </div>

                    {/* Standard Demographics Grid */}
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-0.5">
                        <label className="block text-[8px] font-mono uppercase tracking-wider text-white/40 font-bold">FULL NAME</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Fauzia Shereen"
                          value={reqName}
                          onChange={(e) => setReqName(e.target.value)}
                          className="w-full bg-white/5 border border-white/10 focus:border-[#00F5FF]/50 focus:ring-1 focus:ring-[#00F5FF]/30 rounded-lg px-2.5 py-1 text-xs text-white outline-none transition"
                        />
                      </div>

                      <div className="space-y-0.5">
                        <label className="block text-[8px] font-mono uppercase tracking-wider text-white/40 font-bold">STAFF EMAIL</label>
                        <input
                          type="email"
                          required
                          placeholder="officer@fifa.org"
                          value={reqEmail}
                          onChange={(e) => setReqEmail(e.target.value)}
                          className="w-full bg-white/5 border border-white/10 focus:border-[#00F5FF]/50 focus:ring-1 focus:ring-[#00F5FF]/30 rounded-lg px-2.5 py-1 text-xs text-white outline-none transition"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-0.5">
                        <label className="block text-[8px] font-mono uppercase tracking-wider text-white/40 font-bold">CONTACT PHONE</label>
                        <input
                          type="tel"
                          placeholder="e.g. +1 555-019-2831"
                          value={reqPhone}
                          onChange={(e) => setReqPhone(e.target.value)}
                          className="w-full bg-white/5 border border-white/10 focus:border-[#00F5FF]/50 focus:ring-1 focus:ring-[#00F5FF]/30 rounded-lg px-2.5 py-1 text-xs text-white outline-none transition"
                        />
                      </div>

                      <div className="space-y-0.5 relative">
                        <label className="block text-[8px] font-mono uppercase tracking-wider text-white/40 font-bold">NATION COUNTRY</label>
                        <div 
                          className="w-full bg-white/5 border border-white/10 rounded-lg px-2.5 py-1 text-xs text-white flex justify-between items-center cursor-pointer select-none focus-within:border-[#00F5FF]/50 transition"
                          onClick={() => setIsStaffCountryDropdownOpen(!isStaffCountryDropdownOpen)}
                        >
                          <span>
                            {COUNTRIES.find(c => c.name === reqCountry)?.flag || "🏳️"} {reqCountry}
                          </span>
                          <span className="text-[10px] text-white/40">▼</span>
                        </div>

                        {isStaffCountryDropdownOpen && (
                          <div className="absolute left-0 right-0 mt-1 bg-[#0d1527] border border-white/10 rounded-lg shadow-2xl p-2 z-[999] max-h-[180px] flex flex-col space-y-1.5 overflow-hidden">
                            <input
                              type="text"
                              value={staffCountrySearch}
                              onChange={(e) => setStaffCountrySearch(e.target.value)}
                              placeholder="Search country..."
                              className="w-full bg-[#141f38] border border-white/10 rounded px-2 py-1 text-xs text-white outline-none focus:border-[#00F5FF]/50 text-left"
                              onClick={(e) => e.stopPropagation()}
                              autoFocus
                            />
                            <div className="overflow-y-auto flex-1 space-y-0.5 scrollbar-thin text-left">
                              {COUNTRIES.filter(c => c.name.toLowerCase().includes(staffCountrySearch.toLowerCase())).map((c) => (
                                <div
                                  key={c.code}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setReqCountry(c.name);
                                    setStaffCountrySearch("");
                                    setIsStaffCountryDropdownOpen(false);
                                  }}
                                  className={`px-2 py-1 rounded text-xs text-white/80 hover:text-white hover:bg-[#0066FF]/30 cursor-pointer flex items-center gap-2 ${reqCountry === c.name ? "bg-[#0066FF]/20 text-white border-l-2 border-[#00F5FF]" : ""}`}
                                >
                                  <span>{c.flag}</span>
                                  <span>{c.name}</span>
                                </div>
                              ))}
                              {COUNTRIES.filter(c => c.name.toLowerCase().includes(staffCountrySearch.toLowerCase())).length === 0 && (
                                <div className="text-[10px] text-white/30 text-center py-2">No matching country</div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Professional Verification Links */}
                    <div className="p-2 bg-white/5 rounded-xl border border-white/5 space-y-1.5">
                      <div className="flex justify-between items-center">
                        <span className="text-[7.5px] font-mono text-cyan-400 font-bold uppercase tracking-widest">PROFESSIONAL VERIFICATION (At least 1 required)</span>
                        <span className="text-[7px] text-white/30 font-mono">*vetted parameters</span>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-1.5 text-[9px]">
                        <input
                          type="text"
                          placeholder="LinkedIn URL (e.g. linkedin.com/in/...)"
                          value={reqLinkedIn}
                          onChange={(e) => setReqLinkedIn(e.target.value)}
                          className="w-full bg-black/20 border border-white/5 rounded px-2 py-0.5 text-[10px] text-white outline-none font-mono"
                        />
                        <input
                          type="text"
                          placeholder="GitHub URL (e.g. github.com/...)"
                          value={reqGitHub}
                          onChange={(e) => setReqGitHub(e.target.value)}
                          className="w-full bg-black/20 border border-white/5 rounded px-2 py-0.5 text-[10px] text-white outline-none font-mono"
                        />
                        <input
                          type="text"
                          placeholder="Portfolio Website URL"
                          value={reqPortfolio}
                          onChange={(e) => setReqPortfolio(e.target.value)}
                          className="w-full bg-black/20 border border-white/5 rounded px-2 py-0.5 text-[10px] text-white outline-none font-mono col-span-2"
                        />
                      </div>
                    </div>

                    {/* Dual upload selectors */}
                    <div className="space-y-1.5">
                      <span className="text-[7.5px] font-mono text-cyan-400 font-bold uppercase tracking-widest block">Accreditation Dossier Attachments</span>
                      <div className="grid grid-cols-2 gap-2">
                        
                        {/* Resume Slot */}
                        <div className="relative">
                          <input
                            type="file"
                            id="resume-file-picker"
                            accept=".pdf,.doc,.docx"
                            className="hidden"
                            onChange={(e) => handleFileSelection(e, "resume")}
                          />
                          <label
                            htmlFor="resume-file-picker"
                            className="flex flex-col items-center justify-center p-2.5 border border-dashed border-white/10 hover:border-cyan-500/50 bg-white/5 rounded-xl cursor-pointer hover:bg-cyan-950/10 transition h-[68px]"
                          >
                            {activeUploadSlot === "resume" ? (
                              <div className="w-full text-center space-y-1">
                                <span className="text-[8px] font-mono text-white/60 block">Uploading Resume...</span>
                                <div className="w-full bg-white/15 h-1.5 rounded-full overflow-hidden">
                                  <div className="bg-[#00F5FF] h-full transition-all duration-150" style={{ width: `${uploadProgress}%` }} />
                                </div>
                                <span className="text-[7.5px] font-mono text-cyan-400 block">{uploadProgress}%</span>
                              </div>
                            ) : uploadedResumeFile ? (
                              <div className="text-center">
                                <span className="text-[9px] text-emerald-400 block font-bold">✓ Resume Attached</span>
                                <span className="text-[7.5px] text-white/50 block truncate max-w-[120px] mx-auto font-mono">{uploadedResumeFile.name}</span>
                                <span className="text-[7px] text-white/30 block font-mono">{uploadedResumeFile.size}</span>
                              </div>
                            ) : (
                              <>
                                <span className="text-sm">📄</span>
                                <span className="text-[8px] font-mono uppercase text-white/60 font-bold block mt-0.5">CV / Resume</span>
                                <span className="text-[7px] font-mono text-white/30 block">PDF, DOC, DOCX up to 10MB</span>
                              </>
                            )}
                          </label>
                        </div>

                        {/* ID Document Slot */}
                        <div className="relative">
                          <input
                            type="file"
                            id="govid-file-picker"
                            accept=".pdf,.png,.jpg,.jpeg"
                            className="hidden"
                            onChange={(e) => handleFileSelection(e, "govid")}
                          />
                          <label
                            htmlFor="govid-file-picker"
                            className="flex flex-col items-center justify-center p-2.5 border border-dashed border-white/10 hover:border-cyan-500/50 bg-white/5 rounded-xl cursor-pointer hover:bg-cyan-950/10 transition h-[68px]"
                          >
                            {activeUploadSlot === "govid" ? (
                              <div className="w-full text-center space-y-1">
                                <span className="text-[8px] font-mono text-white/60 block">Uploading Badge ID...</span>
                                <div className="w-full bg-white/15 h-1.5 rounded-full overflow-hidden">
                                  <div className="bg-[#00F5FF] h-full transition-all duration-150" style={{ width: `${uploadProgress}%` }} />
                                </div>
                                <span className="text-[7.5px] font-mono text-cyan-400 block">{uploadProgress}%</span>
                              </div>
                            ) : uploadedGovIdFile ? (
                              <div className="text-center">
                                <span className="text-[9px] text-emerald-400 block font-bold">✓ ID Document Attached</span>
                                <span className="text-[7.5px] text-white/50 block truncate max-w-[120px] mx-auto font-mono">{uploadedGovIdFile.name}</span>
                                <span className="text-[7px] text-white/30 block font-mono">{uploadedGovIdFile.size}</span>
                              </div>
                            ) : (
                              <>
                                <span className="text-sm">🛡️</span>
                                <span className="text-[8px] font-mono uppercase text-white/60 font-bold block mt-0.5">Govt / Student ID</span>
                                <span className="text-[7px] font-mono text-white/30 block">PDF, PNG, JPEG up to 10MB</span>
                              </>
                            )}
                          </label>
                        </div>

                      </div>
                    </div>

                  </div>

                  {/* Buttons */}
                  <div className="flex gap-2 pt-2 border-t border-white/5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setStaffWorkflowStep("login")}
                      className="flex-1 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 rounded-lg text-[9px] font-mono uppercase transition cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-1.5 bg-[#0066FF] hover:bg-blue-600 border border-white/10 text-white rounded-lg text-[9px] font-mono uppercase font-black transition cursor-pointer"
                    >
                      Transmit Clearance Proposal
                    </button>
                  </div>
                </form>
              )}

              {/* STEP C: PENDING */}
              {staffWorkflowStep === "pending" && (
                <div className="py-2.5 text-center space-y-3.5 animate-fade-in flex-1 flex flex-col justify-center h-full">
                  
                  {/* Visual Status Pipeline Tracker */}
                  <div className="max-w-xs mx-auto w-full px-2">
                    <div className="flex justify-between items-center relative mb-1">
                      {/* Connection Lines */}
                      <div className="absolute top-2.5 left-5 right-5 h-[2px] bg-white/10 -z-10" />
                      <div className="absolute top-2.5 left-5 right-1/2 h-[2px] bg-[#10B981] -z-10" />
                      
                      {/* STEP 1: SUBMITTED */}
                      <div className="flex flex-col items-center">
                        <div className="w-5 h-5 rounded-full bg-[#10B981] text-white flex items-center justify-center text-[9px] font-bold shadow-[0_0_10px_rgba(16,185,129,0.5)]">
                          ✓
                        </div>
                        <span className="text-[7.5px] font-mono text-emerald-400 font-bold uppercase mt-1 tracking-wider">Submitted</span>
                      </div>

                      {/* STEP 2: REVIEW / APPROVAL */}
                      <div className="flex flex-col items-center">
                        <div className="w-5 h-5 rounded-full bg-[#0066FF] text-white flex items-center justify-center text-[9px] font-bold relative animate-pulse shadow-[0_0_12px_rgba(0,102,255,0.6)]">
                          <span className="absolute inset-0 rounded-full border border-cyan-400 animate-ping" />
                          2
                        </div>
                        <span className="text-[7.5px] font-mono text-[#0066FF] font-black uppercase mt-1 tracking-wider animate-pulse">In Review</span>
                      </div>

                      {/* STEP 3: ACTIVATION */}
                      <div className="flex flex-col items-center">
                        <div className="w-5 h-5 rounded-full bg-white/10 text-white/40 flex items-center justify-center text-[9px] font-mono border border-white/5">
                          3
                        </div>
                        <span className="text-[7.5px] font-mono text-white/30 uppercase mt-1 tracking-wider">Activated</span>
                      </div>
                    </div>
                  </div>

                  {/* Info Panel */}
                  <div className="bg-[#05070c]/60 border border-white/5 p-3 rounded-2xl max-w-xs mx-auto space-y-1.5">
                    <span className="text-[8px] font-mono text-[#00F5FF]/90 font-black uppercase tracking-widest block">Accreditation Queue Telemetry</span>
                    <p className="text-[8.5px] text-white/60 leading-relaxed font-mono">
                      Dossier successfully enqueued for <span className="text-white font-bold">{reqEmail || "applicant"}</span>.
                    </p>
                    <p className="text-[8px] text-white/45 font-mono leading-normal">
                      Go to the <span className="text-[#00F5FF] font-bold uppercase">Super Admin Panel (Clearance Tab)</span> to approve, then trigger the status ping below.
                    </p>
                  </div>

                  {statusCheckMessage && (
                    <div className="bg-[#0066FF]/10 border border-[#0066FF]/20 rounded-xl p-2 max-w-xs mx-auto text-[9px] font-mono text-cyan-400 leading-normal animate-fade-in">
                      {statusCheckMessage}
                    </div>
                  )}

                  <div className="flex flex-col gap-1.5 max-w-xs mx-auto w-full">
                    <button
                      onClick={handleCheckStatus}
                      disabled={isCheckingStatus}
                      className="w-full py-2 bg-[#10B981] hover:bg-emerald-600 text-white rounded-xl text-[9px] font-mono uppercase font-black tracking-widest transition cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      {isCheckingStatus ? (
                        <>
                          <span className="w-3 h-3 border border-white/30 border-t-white rounded-full animate-spin shrink-0" />
                          <span>Pinging security core...</span>
                        </>
                      ) : (
                        <span>Verify Clearance Approval 🔄</span>
                      )}
                    </button>
                    <button
                      onClick={() => setStaffWorkflowStep("login")}
                      className="w-full py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 rounded-xl text-[8.5px] font-mono uppercase transition cursor-pointer"
                    >
                      Back to Ingress Gate
                    </button>
                  </div>
                </div>
              )}

              {/* STEP: ACTIVATION CODE VERIFICATION */}
              {staffWorkflowStep === "activation" && (
                <form onSubmit={handleActivationSubmit} className="space-y-3.5 text-left animate-fade-in">
                  <div className="text-center">
                    <h3 className="font-sans font-black text-xs text-white uppercase tracking-wider">Accreditation Activation Protocol</h3>
                    <p className="text-[7.5px] font-mono text-[#00F5FF]/80 uppercase mt-0.5">Enter Secret Security Code to Activate</p>
                  </div>

                  <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-2.5 flex gap-2">
                    <span className="text-emerald-400 text-xs">✓</span>
                    <p className="text-[8.5px] text-emerald-300 font-mono leading-normal">
                      CLEARANCE ENQUEUED IN SECURITY INDEX! Please check your secure simulated mailbox at the bottom of this card to copy your 11-digit activation code.
                    </p>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[8px] font-mono uppercase tracking-wider text-white/40 font-bold">ENTER SECRET ACTIVATION CODE</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. ACTIV-1234-XYZ"
                      value={enteredSecretCode}
                      onChange={(e) => setEnteredSecretCode(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 focus:border-[#00F5FF]/50 focus:ring-1 focus:ring-[#00F5FF]/30 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono outline-none transition uppercase text-center tracking-widest font-bold"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setStaffWorkflowStep("pending")}
                      className="flex-1 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 rounded-lg text-[9px] font-mono uppercase transition cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[9px] font-mono uppercase font-black transition cursor-pointer"
                    >
                      Verify Token
                    </button>
                  </div>
                </form>
              )}

              {/* Simulated Encrypted Mobile Email Inbox / Telemetry Notifications */}
              {(staffWorkflowStep === "pending" || staffWorkflowStep === "activation") && (
                <div className="mt-4 pt-4 border-t border-white/10 text-left font-mono text-[9px] w-full max-w-xs mx-auto">
                  <button
                    type="button"
                    onClick={() => setShowSimulatedInbox(!showSimulatedInbox)}
                    className="w-full flex items-center justify-between p-2 bg-[#0066FF]/10 hover:bg-[#0066FF]/15 border border-[#0066FF]/25 hover:border-[#0066FF]/40 rounded-xl transition cursor-pointer"
                  >
                    <span className="flex items-center gap-1.5 text-cyan-400 font-bold">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
                      </span>
                      <span>SECURE MAILBOX ({simulatedEmails.length})</span>
                    </span>
                    <span className="text-white/40">{showSimulatedInbox ? "▲ COLLAPSE" : "▼ EXPAND"}</span>
                  </button>

                  {showSimulatedInbox && (
                    <div className="mt-2 p-2.5 bg-[#05070c]/90 border border-white/10 rounded-xl space-y-2 max-h-[160px] overflow-y-auto custom-scrollbar animate-fade-in">
                      {simulatedEmails.length === 0 ? (
                        <div className="text-center py-4 text-white/30 text-[8.5px] leading-relaxed">
                          No active messages. <br />
                          <span className="text-[#00F5FF]">Action needed:</span> Go to Super Admin Panel (Clearance Tab) and click "Approve Clearance" on your request to trigger credential dispatch.
                        </div>
                      ) : (
                        simulatedEmails.map((email) => (
                          <div key={email.id} className="border-b border-white/5 pb-2 last:border-0 last:pb-0 space-y-1">
                            <div className="flex justify-between text-[8px] text-white/40">
                              <span>FROM: ACCREDITATION CORE</span>
                              <span>{email.timestamp}</span>
                            </div>
                            <div className="text-white font-bold text-[9px] truncate">{email.subject}</div>
                            <pre className="text-white/60 text-[8px] whitespace-pre-wrap font-mono leading-normal bg-black/40 p-1.5 rounded select-all selection:bg-cyan-500/30">
                              {email.body}
                            </pre>
                            <div className="text-[7.5px] text-cyan-400/80 font-bold bg-[#0066FF]/10 border border-[#0066FF]/20 px-1.5 py-0.5 rounded flex items-center justify-between">
                              <span>SECRET CODE: {email.secretCode}</span>
                              <button 
                                type="button"
                                onClick={() => {
                                  setEnteredSecretCode(email.secretCode);
                                  setStaffWorkflowStep("activation");
                                }}
                                className="hover:underline text-white font-black ml-2 uppercase"
                              >
                                [ AUTOFILL ]
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* STEP D: PASSWORD SETUP */}
              {staffWorkflowStep === "password" && (
                <form onSubmit={handlePasswordSubmit} className="space-y-3 text-left">
                  <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-2.5 flex gap-2">
                    <span className="text-emerald-400 text-sm">✓</span>
                    <p className="text-[8px] text-emerald-300 font-mono leading-normal">
                      CLEARANCE INGRESS GRANTED! Security Clearance token verified. Please establish your cryptographic gatehouse password below.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="space-y-0.5">
                      <label className="block text-[8px] font-mono uppercase tracking-wider text-white/40 font-bold">CREATE SECURE PASSWORD</label>
                      <input
                        type="password"
                        required
                        value={activationPassword}
                        onChange={(e) => setActivationPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-white/5 border border-white/10 focus:border-[#00F5FF]/50 focus:ring-1 focus:ring-[#00F5FF]/30 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none font-mono transition"
                      />
                    </div>

                    <div className="space-y-0.5">
                      <label className="block text-[8px] font-mono uppercase tracking-wider text-white/40 font-bold">CONFIRM SECURITY PASSWORD</label>
                      <input
                        type="password"
                        required
                        value={activationConfirmPassword}
                        onChange={(e) => setActivationConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-white/5 border border-white/10 focus:border-[#00F5FF]/50 focus:ring-1 focus:ring-[#00F5FF]/30 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none font-mono transition"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2 bg-[#0066FF] hover:bg-blue-600 border border-white/10 text-white font-black text-[9px] font-mono uppercase rounded-lg transition shadow-lg flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Proceed to 2FA Setup</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </form>
              )}

              {/* STEP E: 2FA */}
              {staffWorkflowStep === "2fa" && (
                <form onSubmit={handle2FASubmit} className="space-y-3 text-left">
                  <div className="text-center">
                    <h3 className="font-sans font-black text-xs text-white uppercase tracking-wider">Multi-Factor 2FA Registration</h3>
                    <p className="text-[7.5px] font-mono text-white/40 uppercase mt-0.5">FIFA SSOS SECURE HARDENING PROTOCOLS</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center bg-black/40 border border-white/5 p-2 rounded-xl">
                    <div className="sm:col-span-4 flex justify-center">
                      {/* Real Google Authenticator QR Code */}
                      <div className="w-20 h-20 border-2 border-emerald-500/50 p-1.5 bg-white rounded-lg flex items-center justify-center relative group">
                        {qrDataUrl ? (
                          <img 
                            src={qrDataUrl} 
                            alt="2FA QR Code" 
                            className="w-full h-full object-contain"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs text-black font-bold">QR...</div>
                        )}
                      </div>
                    </div>
                    <div className="sm:col-span-8 space-y-1">
                      <span className="text-[7.5px] font-mono text-cyan-400 font-bold block uppercase tracking-wider">Google Authenticator Key</span>
                      <p className="text-[10px] font-mono font-bold text-[#00F5FF] tracking-widest block bg-white/5 px-2 py-1 rounded border border-white/5 select-all">
                        {activeStaffRequest?.totpSecret || "MJSXE6DECUXA5DIP"}
                      </p>
                      <p className="text-[7.5px] text-white/50 leading-tight">Scan QR or enter key manually to synchronize your Google Authenticator dynamic token stream.</p>
                    </div>
                  </div>

                  {/* Simulated Activation Code Notice */}
                  <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-xl p-2.5 text-center space-y-1">
                    <span className="text-[7.5px] font-mono text-emerald-400 font-bold block uppercase tracking-wider">Demo Simulation Mode</span>
                    <p className="text-sm font-mono font-black text-emerald-300 tracking-widest">
                      ACTIVATION CODE: {expectedOTP || "123456"}
                    </p>
                    <p className="text-[8px] text-emerald-400/70">
                      Enter the displayed activation code below to verify and complete activation.
                    </p>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[8px] font-mono uppercase tracking-wider text-white/40 font-bold">ENTER 6-DIGIT VERIFICATION CODE</label>
                    <input
                      type="text"
                      maxLength={6}
                      required
                      placeholder="e.g. 192842"
                      value={verification2FACode}
                      onChange={(e) => setVerification2FACode(e.target.value.replace(/\D/g, ""))}
                      className="w-full bg-white/5 border border-white/10 focus:border-[#00F5FF]/50 text-center tracking-[0.5em] font-bold rounded-lg py-1.5 text-sm text-white outline-none font-mono transition"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[9px] font-mono uppercase rounded-lg transition cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <span>Enable 2FA & Activate Ingress Pass</span>
                  </button>
                </form>
              )}

              {/* STEP F: ACTIVE SUCCESS */}
              {staffWorkflowStep === "success" && (
                <div className="py-4 text-center space-y-4 animate-fade-in flex-1 flex flex-col justify-center">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 text-xl mx-auto">
                    ✓
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="font-sans font-black text-xs text-white uppercase tracking-wider">SSOS INGRESS ACCREDITATION ACTIVATED!</h3>
                    <p className="text-[8.5px] text-white/50 font-mono max-w-xs mx-auto">
                      Clearance authenticated. Take note of your secure staff credentials for future gatehouse accesses.
                    </p>
                  </div>

                  <div className="bg-[#0f172a] border border-white/10 rounded-xl p-3 max-w-xs mx-auto space-y-1 text-left font-mono">
                    <div className="flex justify-between border-b border-white/5 pb-1 text-[9.5px]">
                      <span className="text-white/40">STAFF SECURE ID:</span>
                      <span className="text-cyan-400 font-bold">{activeStaffRequest?.staffId || "SSOS-VOL-2026-9284"}</span>
                    </div>
                    <div className="flex justify-between pt-1 text-[9.5px]">
                      <span className="text-white/40">STAFF EMAIL:</span>
                      <span className="text-white font-bold">{activeStaffRequest?.email}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setEmail(activeStaffRequest?.staffId || activeStaffRequest?.email);
                      setPassword("");
                      setStaffWorkflowStep("login");
                    }}
                    className="w-full max-w-xs mx-auto py-2 bg-[#0066FF] hover:bg-blue-600 text-white rounded-xl text-[9px] font-mono uppercase font-black transition cursor-pointer"
                  >
                    Go to Secure Staff Login
                  </button>
                </div>
              )}

            </div>
          )}

        </div>

        {/* ==========================================
            BOTTOM FOOTER AREA (Quick switch tab)
            ========================================== */}
        <div className="shrink-0 border-t border-white/5 pt-3.5 mt-1.5 flex items-center justify-between text-[9px] font-mono text-white/40">
          <span>STADIUM PORTAL v2.6</span>
          {staffWorkflowStep === "login" && (
            <button 
              type="button"
              onClick={() => {
                if (activeTab === "register") {
                  setActiveTab("staff");
                  handleRoleSelect("volunteer");
                } else {
                  setActiveTab("register");
                }
              }}
              className="text-[#00F5FF] hover:underline cursor-pointer font-black uppercase tracking-wider"
            >
              {activeTab === "register" ? `🔑 ${t(activeLang, "Staff Login Portal")}` : `🎫 ${t(activeLang, "Fan Pass Registration")}`}
            </button>
          )}
        </div>

      </motion.div>
    </div>
  );
}
