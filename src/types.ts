export type UserRole = "spectator" | "volunteer" | "security" | "medical" | "organizer" | "superadmin";

export interface AIInsight {
  confidence: number;
  reasoning: string;
  expectedImpact: string;
  recommendedAction: string;
  textResponse: string;
}

export interface Ticket {
  id: string;
  match: string;
  date: string;
  gate: string;
  section: string;
  row: string;
  seat: string;
  qrCode: string;
}

export interface Task {
  id: string;
  title: string;
  location: string;
  status: "pending" | "in-progress" | "completed";
  priority: "low" | "medium" | "high";
  assignedTo?: string;
}

export interface HelpRequest {
  id: string;
  spectatorName: string;
  location: string;
  type: "navigation" | "medical" | "security" | "general";
  description: string;
  status: "open" | "assigned" | "resolved";
  timestamp: string;
}

export interface Incident {
  id: string;
  title: string;
  location: string;
  severity: "low" | "medium" | "high" | "critical";
  status: "reported" | "investigating" | "resolved";
  reportedTime: string;
  details: string;
}

export interface MedicalCase {
  id: string;
  patientName: string;
  age?: number;
  location: string;
  condition: string;
  severity: "moderate" | "severe" | "critical";
  status: "queued" | "dispatching" | "treating" | "resolved";
  assignedTeam?: string;
  timestamp: string;
}

export interface StadiumStats {
  activeSpectators: number;
  capacity: number;
  aiStatus: "online" | "degraded" | "offline";
  weather: {
    temp: number;
    condition: string;
    wind: string;
    humidity: string;
  };
  parking: {
    totalSpaces: number;
    occupiedSpaces: number;
    zones: { [key: string]: number }; // percentage full
  };
  medicalTeams: {
    total: number;
    active: number;
  };
  crowdDensity: {
    zoneA: number; // 0-100
    zoneB: number;
    zoneC: number;
    zoneD: number;
  };
}
