import React from "react";
import { UserRole } from "../types";
import AICopilot from "./AICopilot";

interface AIAssistantPanelProps {
  role: UserRole;
  context?: any;
}

export default function AIAssistantPanel({ role, context }: AIAssistantPanelProps) {
  return (
    <div className="w-full h-full min-h-[480px]">
      <AICopilot role={role} context={context} mode="embedded" />
    </div>
  );
}
