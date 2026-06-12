export type TechStack = {
  frontend: string;
  backend: string;
  database: string;
  deployment: string;
};

export type StylePref = {
  vibe: string[];
  colors: string;
  typography: string;
  reference: string;
};

export type WizardData = {
  appName: string;
  appIdea: string;
  problem: string;
  targetUser: string;
  appType: string;
  firstAction: string;
  techStack: TechStack;
  features: string[];
  advantages: string[];
  retention: string[];
  style: StylePref;
};

export const EMPTY_WIZARD_DATA: WizardData = {
  appName: "",
  appIdea: "",
  problem: "",
  targetUser: "",
  appType: "",
  firstAction: "",
  techStack: { frontend: "", backend: "", database: "", deployment: "" },
  features: [],
  advantages: [],
  retention: [],
  style: { vibe: [], colors: "", typography: "", reference: "" },
};

export type AiAction =
  | "detect-type"
  | "suggest-problem"
  | "suggest-first-action"
  | "suggest-stack"
  | "suggest-features"
  | "suggest-advantages"
  | "suggest-retention"
  | "suggest-style"
  | "generate-schema";

export type AiSuggestRequest = {
  action: AiAction;
  appName: string;
  appIdea: string;
  problem?: string;
  targetUser?: string;
  appType?: string;
  firstAction?: string;
  features?: string[];
  styleReference?: string;
  // Data URL (image/jpeg base64) foto aplikasi kompetitor — opsional, untuk analisis vision.
  imageDataUrl?: string;
};

export type DbSchemaSuggestion = {
  tables: { name: string; description: string }[];
  mermaid: string;
};
