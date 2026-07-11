export interface SecuritySettings {
  debug: boolean;
  allowedHostsEmpty: boolean;
  secureSslRedirect: boolean;
  csrfCookieSecure: boolean;
  sessionCookieSecure: boolean;
  xFrameOptions: "DENY" | "SAMEORIGIN" | "ALLOW";
  secretKeySafe: boolean;
}

export interface FilesState {
  modelsSecure: boolean;
  formsSecure: boolean;
  templatesSecure: boolean;
}

export interface ZapAlert {
  id: string;
  severity: "HIGH" | "MEDIUM" | "LOW" | "INFO";
  title: string;
  owasp: string;
  description: string;
  impact: string;
  remediation: string;
}

export interface ScanResult {
  score: number;
  alerts: ZapAlert[];
  timestamp: string;
}

export type TabType = "dashboard" | "editor" | "zap" | "simulator" | "ai";
