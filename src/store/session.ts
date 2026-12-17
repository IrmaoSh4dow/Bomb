export interface LiveSession {
  code: string;
  strikes: number;
  solved: string[];
  deadline: number;
  status: "playing" | "won" | "lost";
  lossReason: "time" | "strikes" | null;
  elapsed?: number;
}

const KEY = "hqr-session-v1";

export function loadSession(): LiveSession | null {
  if (typeof sessionStorage === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LiveSession;
    if (!parsed || typeof parsed.code !== "string" || typeof parsed.deadline !== "number") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveSession(session: LiveSession): void {
  sessionStorage.setItem(KEY, JSON.stringify(session));
}

export function clearSession(): void {
  sessionStorage.removeItem(KEY);
}
