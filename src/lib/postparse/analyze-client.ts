export type Stage = "uploading" | "reading" | "decoding" | "done";
export type Analysis = {
  id: string;
  documentId: string;
  userId: string;
  summary: {
    title: string;
    explanation: string;
    source: string;
    amount: number | null;
    confidence: "low" | "high";
  };
  deadlines: {
    label: string;
    date: string;
    source: string;
    daysLeft: number;
    derivation: string;
  }[];
  actions: { step: string; howTo: string; urgency: "soon" | "normal" }[];
  replies: { scenario: string; draftText: string }[];
  model: string;
  inputTokens: number;
  outputTokens: number;
  createdAt: string;
};
export const sampleAnalysis: Analysis = {
  id: "sample",
  documentId: "sample-letter",
  userId: "demo",
  summary: {
    title: "Your HOA is asking for a response",
    explanation:
      "This fictional letter asks you to contact your association about a maintenance request. It does not state an amount due. Check your original letter before taking action.",
    source:
      "Please respond within 30 days of this letter, dated 11/02/2026, about the maintenance request.",
    amount: null,
    confidence: "low",
  },
  deadlines: [
    {
      label: "Respond to the association",
      date: "12/02/2026",
      source: "Please respond within 30 days of this letter, dated 11/02/2026",
      daysLeft: 22,
      derivation:
        "Notice dated 11/02/2026 + 30 days. Sample countdown as of 11/10/2026.",
    },
  ],
  actions: [
    {
      step: "Check the request",
      howTo:
        "Read your original letter and confirm which maintenance item needs attention.",
      urgency: "soon",
    },
    {
      step: "Ask for clarification",
      howTo:
        "Use the contact details on your original letter to ask what documentation is needed.",
      urgency: "normal",
    },
  ],
  replies: [
    {
      scenario: "Ask for more details",
      draftText:
        "Hello, I received your maintenance letter. Could you please clarify the work requested and the documentation you need from me? Please also confirm the response deadline. Thank you.",
    },
  ],
  model: "local-fixture",
  inputTokens: 0,
  outputTokens: 0,
  createdAt: "2026-11-10T12:00:00.000Z",
};
export interface AnalyzeClient {
  analyze(
    file: File,
    onProgress: (stage: Stage) => void,
    signal: AbortSignal,
  ): Promise<{ id: string }>;
  getAnalysis(id: string): Promise<Analysis | null>;
  history(): Promise<Analysis[]>;
  usage(): Promise<{ count: number; limit: number; plan: "free" | "pro" }>;
}
let completed = false;
export function validateUpload(file: File): string | null {
  if (
    !["image/jpeg", "image/png", "image/heic", "application/pdf"].includes(
      file.type,
    )
  )
    return "Choose a JPG, PNG, HEIC, or PDF file.";
  if (file.size === 0) return "This file is empty. Choose another file.";
  if (file.size > 10 * 1024 * 1024)
    return "Your file is too large. Choose a file under 10 MB.";
  return null;
}
export const analyzeClient: AnalyzeClient = {
  async analyze(file, onProgress, signal) {
    const error = validateUpload(file);
    if (error) throw new Error(error);
    for (const stage of ["uploading", "reading", "decoding", "done"] as const) {
      signal.throwIfAborted();
      onProgress(stage);
      await new Promise<void>((resolve, reject) => {
        const abort = () => {
          clearTimeout(timer);
          reject(new DOMException("Canceled", "AbortError"));
        };
        const timer = setTimeout(() => {
          signal.removeEventListener("abort", abort);
          resolve();
        }, 650);
        signal.addEventListener("abort", abort, { once: true });
      });
    }
    signal.throwIfAborted();
    completed = true;
    return { id: "sample" };
  },
  async getAnalysis(id) {
    return id === "sample" ? sampleAnalysis : null;
  },
  async history() {
    return completed ? [sampleAnalysis] : [];
  },
  async usage() {
    return { count: completed ? 1 : 0, limit: 3, plan: "free" };
  },
};
export interface AuthClient {
  signIn(
    provider: "email" | "google",
    email?: string,
  ): Promise<{ message: string }>;
  enterDemo(): Promise<void>;
  signOut(): Promise<void>;
}
export const authClient: AuthClient = {
  async signIn(provider) {
    return {
      message:
        provider === "email"
          ? "Email sign-in is not connected in this preview. No email was sent. You can explore the demo below."
          : "Google sign-in is not connected in this preview. You can explore the demo below.",
    };
  },
  async enterDemo() {
    document.cookie = `postparse_demo=1; Path=/; SameSite=Lax; Max-Age=3600${location.protocol === "https:" ? "; Secure" : ""}`;
  },
  async signOut() {
    completed = false;
    document.cookie = "postparse_demo=; Path=/; SameSite=Lax; Max-Age=0";
  },
};
export interface BillingClient {
  checkout(): Promise<{ message: string }>;
}
export const billingClient: BillingClient = {
  async checkout() {
    return {
      message:
        "Checkout is not connected in this preview. You have not been charged.",
    };
  },
};
