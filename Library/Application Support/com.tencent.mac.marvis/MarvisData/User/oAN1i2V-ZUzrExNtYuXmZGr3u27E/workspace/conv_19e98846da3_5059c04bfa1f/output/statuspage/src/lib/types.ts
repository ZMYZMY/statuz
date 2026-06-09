// Data types for Statuz

export type ComponentStatus = "operational" | "degraded" | "outage" | "maintenance";

export interface ServiceComponent {
  id: string;
  name: string;
  status: ComponentStatus;
  monitorUrl?: string;
  monitorInterval?: number;
  updatedAt: string;
}

export interface MonitoringLog {
  id: string;
  componentId: string;
  statusCode: number | null;
  success: boolean;
  responseMs: number;
  errorMsg: string | null;
  checkedAt: string;
}

export interface Incident {
  id: string;
  title: string;
  description: string;
  status: "investigating" | "identified" | "monitoring" | "resolved";
  severity: "minor" | "major" | "critical";
  componentIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface StatusPage {
  id: string;
  name: string;
  slug: string;
  components: ServiceComponent[];
  incidents: Incident[];
}

export const STATUS_LABELS: Record<ComponentStatus, string> = {
  operational: "Operational",
  degraded: "Degraded Performance",
  outage: "Major Outage",
  maintenance: "Under Maintenance",
};

export const STATUS_COLORS: Record<ComponentStatus, string> = {
  operational: "bg-green-500",
  degraded: "bg-yellow-500",
  outage: "bg-red-500",
  maintenance: "bg-blue-500",
};

export const INCIDENT_STATUS_LABELS: Record<Incident["status"], string> = {
  investigating: "Investigating",
  identified: "Identified",
  monitoring: "Monitoring",
  resolved: "Resolved",
};