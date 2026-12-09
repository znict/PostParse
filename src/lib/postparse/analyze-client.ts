"use client";

import { signIn as nextSignIn, signOut as nextSignOut } from "next-auth/react";
import {
  isApiError,
  type Analysis,
  type AnonymousAnalysis,
  type ApiEnvelope,
  type ApiErrorCode,
  type HistoryPage,
  type Stage,
  type UsageSummary,
} from "@/lib/postparse/contracts";

export type {
  Analysis,
  AnalysisAction,
  AnalysisDeadline,
  AnalysisReply,
  AnalysisSummary,
  AnonymousAnalysis,
  ApiErrorBody,
  ApiErrorCode,
  ApiSuccessBody,
  CodeReference,
  DocumentType,
  HistoryPage,
  Plan,
  Stage,
  UsageSummary,
} from "@/lib/postparse/contracts";

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/heic",
  "image/heif",
  "application/pdf",
];

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

export class ApiClientError extends Error {
  readonly code: ApiErrorCode;
  readonly status: number;
  readonly requestId: string | null;

  constructor(
    code: ApiErrorCode,
    message: string,
    status: number,
    requestId: string | null,
  ) {
    super(message);
    this.name = "ApiClientError";
    this.code = code;
    this.status = status;
    this.requestId = requestId;
  }
}

export function validateUpload(file: File): string | null {
  if (!ALLOWED_TYPES.includes(file.type))
    return "Choose a JPG, PNG, HEIC, or PDF file.";
  if (file.size === 0) return "This file is empty. Choose another file.";
  if (file.size > MAX_UPLOAD_BYTES)
    return "Your file is too large. Choose a file under 10 MB.";
  return null;
}

function envelopeError(
  payload: ApiEnvelope<unknown>,
  status: number,
  requestId: string | null,
): ApiClientError | null {
  if (!isApiError(payload)) return null;
  return new ApiClientError(
    payload.error.code,
    payload.error.message,
    status,
    payload.error.requestId || requestId,
  );
}

async function readEnvelope<T>(response: Response): Promise<T> {
  const requestId = response.headers.get("x-request-id");
  let payload: ApiEnvelope<T>;
  try {
    payload = (await response.json()) as ApiEnvelope<T>;
  } catch {
    throw new ApiClientError(
      "ANALYSIS_FAILED",
      "We could not read the server response. Please try again.",
      response.status,
      requestId,
    );
  }
  const error = envelopeError(payload, response.status, requestId);
  if (error) throw error;
  if (!("data" in payload))
    throw new ApiClientError(
      "ANALYSIS_FAILED",
      "We could not read the server response. Please try again.",
      response.status,
      requestId,
    );
  return payload.data;
}

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(path, {
    method: "GET",
    credentials: "same-origin",
    headers: { accept: "application/json" },
    cache: "no-store",
  });
  return readEnvelope<T>(response);
}

async function postJson<T>(path: string): Promise<T> {
  const response = await fetch(path, {
    method: "POST",
    credentials: "same-origin",
    headers: { accept: "application/json" },
  });
  return readEnvelope<T>(response);
}

async function sendJson<T>(
  path: string,
  method: "DELETE" | "PATCH",
  body: unknown,
): Promise<T> {
  const response = await fetch(path, {
    method,
    credentials: "same-origin",
    headers: { accept: "application/json", "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  return readEnvelope<T>(response);
}

function uploadError(file: File): ApiClientError | null {
  const message = validateUpload(file);
  if (!message) return null;
  return new ApiClientError(
    message.startsWith("Your file is too large")
      ? "FILE_TOO_LARGE"
      : "UNSUPPORTED_MEDIA",
    message,
    0,
    null,
  );
}

function sendAnalysisRequest<T>(
  path: string,
  file: File,
  fields: Record<string, string>,
  onProgress: (stage: Stage) => void,
  signal: AbortSignal,
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const request = new XMLHttpRequest();
    let settled = false;
    let readingTimer: ReturnType<typeof setTimeout> | undefined;

    const cleanup = () => {
      if (readingTimer) clearTimeout(readingTimer);
      signal.removeEventListener("abort", onAbort);
    };

    const fail = (error: Error) => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(error);
    };

    const onAbort = () => {
      request.abort();
      fail(new DOMException("Canceled", "AbortError"));
    };

    request.open("POST", path);
    request.responseType = "json";
    request.setRequestHeader("accept", "application/json");

    onProgress("uploading");

    request.upload.onload = () => {
      if (settled) return;
      onProgress("reading");
      readingTimer = setTimeout(() => {
        if (!settled) onProgress("decoding");
      }, 1200);
    };

    request.onerror = () => {
      fail(
        new ApiClientError(
          "ANALYSIS_FAILED",
          "We could not reach the server. Please check your connection and try again.",
          0,
          null,
        ),
      );
    };

    request.onload = () => {
      if (settled) return;
      const requestId = request.getResponseHeader("x-request-id");
      const payload = request.response as ApiEnvelope<T> | null;
      if (!payload) {
        fail(
          new ApiClientError(
            "ANALYSIS_FAILED",
            "We could not read the server response. Please try again.",
            request.status,
            requestId,
          ),
        );
        return;
      }
      const error = envelopeError(payload, request.status, requestId);
      if (error) {
        fail(error);
        return;
      }
      if (!("data" in payload)) {
        fail(
          new ApiClientError(
            "ANALYSIS_FAILED",
            "We could not read the server response. Please try again.",
            request.status,
            requestId,
          ),
        );
        return;
      }
      settled = true;
      cleanup();
      onProgress("done");
      resolve(payload.data);
    };

    signal.addEventListener("abort", onAbort, { once: true });
    if (signal.aborted) {
      onAbort();
      return;
    }

    const form = new FormData();
    form.append("file", file);
    for (const [key, value] of Object.entries(fields)) {
      if (value) form.append(key, value);
    }
    request.send(form);
  });
}

export interface AnalyzeClient {
  analyze(
    file: File,
    options: { receivedAt: string | null },
    onProgress: (stage: Stage) => void,
    signal: AbortSignal,
  ): Promise<Analysis>;
  analyzeAnonymous(
    file: File,
    options: { receivedAt: string | null; turnstileToken: string },
    onProgress: (stage: Stage) => void,
    signal: AbortSignal,
  ): Promise<AnonymousAnalysis>;
  getAnalysis(id: string): Promise<Analysis | null>;
  history(limit?: number): Promise<Analysis[]>;
  usage(): Promise<UsageSummary>;
}

export const analyzeClient: AnalyzeClient = {
  analyze(file, options, onProgress, signal) {
    const invalid = uploadError(file);
    if (invalid) return Promise.reject(invalid);

    return sendAnalysisRequest<Analysis>(
      "/api/analyze",
      file,
      { receivedAt: options.receivedAt ?? "" },
      onProgress,
      signal,
    );
  },

  analyzeAnonymous(file, options, onProgress, signal) {
    const invalid = uploadError(file);
    if (invalid) return Promise.reject(invalid);

    if (!options.turnstileToken) {
      return Promise.reject(
        new ApiClientError(
          "ANALYSIS_FAILED",
          "Complete the quick verification, then try again.",
          0,
          null,
        ),
      );
    }

    return sendAnalysisRequest<AnonymousAnalysis>(
      "/api/analyze/anonymous",
      file,
      {
        receivedAt: options.receivedAt ?? "",
        turnstileToken: options.turnstileToken,
      },
      onProgress,
      signal,
    );
  },

  async getAnalysis(id) {
    try {
      return await getJson<Analysis>(`/api/analysis/${encodeURIComponent(id)}`);
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 404) return null;
      throw error;
    }
  },

  async history(limit = 25) {
    const page = await getJson<HistoryPage>(`/api/history?limit=${limit}`);
    return page.items;
  },

  async usage() {
    return getJson<UsageSummary>("/api/usage");
  },
};

export interface AuthClient {
  signIn(
    provider: "email" | "google",
    options?: { email?: string; callbackUrl?: string },
  ): Promise<void>;
  signOut(): Promise<void>;
}

export const authClient: AuthClient = {
  async signIn(provider, options) {
    const callbackUrl = options?.callbackUrl ?? "/app";
    if (provider === "email") {
      const email = options?.email?.trim();
      if (!email) throw new Error("Enter your email address to continue.");
      const result = await nextSignIn("resend", {
        email,
        redirect: false,
        callbackUrl,
      });
      if (result?.error) {
        throw new Error(
          "We could not send a sign-in link. Check the address and try again.",
        );
      }
      return;
    }
    await nextSignIn("google", { callbackUrl });
  },
  async signOut() {
    await nextSignOut({ callbackUrl: "/signin" });
  },
};

export interface BillingClient {
  checkout(): Promise<{ url: string }>;
  portal(): Promise<{ url: string }>;
}

export const billingClient: BillingClient = {
  checkout: () => postJson<{ url: string }>("/api/stripe/checkout"),
  portal: () => postJson<{ url: string }>("/api/stripe/portal"),
};

export interface AccountClient {
  deleteDocument(id: string): Promise<{ deleted: boolean }>;
  updateReceivedAt(
    documentId: string,
    receivedAt: string | null,
  ): Promise<{ documentId: string; receivedAt: string | null }>;
  deleteAccount(): Promise<{ deleted: boolean }>;
}

export const accountClient: AccountClient = {
  deleteDocument: (id) =>
    sendJson<{ deleted: boolean }>(
      `/api/documents/${encodeURIComponent(id)}`,
      "DELETE",
      {},
    ),
  updateReceivedAt: (documentId, receivedAt) =>
    sendJson<{ documentId: string; receivedAt: string | null }>(
      `/api/documents/${encodeURIComponent(documentId)}`,
      "PATCH",
      { receivedAt },
    ),
  deleteAccount: () =>
    sendJson<{ deleted: boolean }>("/api/account", "DELETE", {
      confirm: "DELETE",
    }),
};
