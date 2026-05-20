type AnalyticsEventType =
  | "session_start"
  | "heartbeat"
  | "game_start"
  | "game_finish"
  | "page_hide";

type Dimensions = {
  width: number;
  height: number;
};

type AnalyticsEventPayload = {
  type: AnalyticsEventType;
  sessionId: string;
  clientCreatedAt: string;
  path: string;
  referrer: string;
  language: string;
  visibilityState: DocumentVisibilityState;
  viewport: Dimensions;
  screen: Dimensions;
  score?: number;
  correctCount?: number;
  missCount?: number;
  maxCombo?: number;
  durationMs?: number;
  sessionDurationMs?: number;
};

export type GameAnalyticsStats = {
  score: number;
  correctCount: number;
  missCount: number;
  maxCombo: number;
  durationMs: number;
};

const ANALYTICS_ENDPOINT = "/api/analytics/event";
const HEARTBEAT_INTERVAL_MS = 30_000;

const sessionId = createSessionId();
const sessionStartedAt = performance.now();
let heartbeatTimer = 0;
let hasSentPageHide = false;

export function startAnalyticsSession() {
  trackAnalyticsEvent("session_start");

  heartbeatTimer = window.setInterval(() => {
    trackAnalyticsEvent("heartbeat");
  }, HEARTBEAT_INTERVAL_MS);
}

export function trackGameStart() {
  trackAnalyticsEvent("game_start");
}

export function trackGameFinish(stats: GameAnalyticsStats) {
  trackAnalyticsEvent("game_finish", stats);
}

export function trackPageHide(stats?: Partial<GameAnalyticsStats>) {
  if (hasSentPageHide) {
    return;
  }

  hasSentPageHide = true;

  if (heartbeatTimer) {
    window.clearInterval(heartbeatTimer);
  }

  trackAnalyticsEvent(
    "page_hide",
    {
      ...stats,
      sessionDurationMs: getSessionDurationMs(),
    },
    true,
  );
}

function trackAnalyticsEvent(
  type: AnalyticsEventType,
  fields: Partial<AnalyticsEventPayload> = {},
  preferBeacon = false,
) {
  const payload = JSON.stringify({
    ...getBasePayload(type),
    ...fields,
  });

  if (preferBeacon && navigator.sendBeacon) {
    const blob = new Blob([payload], { type: "application/json" });

    if (navigator.sendBeacon(ANALYTICS_ENDPOINT, blob)) {
      return;
    }
  }

  void fetch(ANALYTICS_ENDPOINT, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: payload,
    keepalive: preferBeacon,
  }).catch(() => {
    // Analytics must never interrupt gameplay.
  });
}

function getBasePayload(type: AnalyticsEventType): AnalyticsEventPayload {
  return {
    type,
    sessionId,
    clientCreatedAt: new Date().toISOString(),
    path: `${window.location.pathname}${window.location.search}`,
    referrer: document.referrer,
    language: navigator.language,
    visibilityState: document.visibilityState,
    viewport: {
      width: window.innerWidth,
      height: window.innerHeight,
    },
    screen: {
      width: window.screen.width,
      height: window.screen.height,
    },
  };
}

function getSessionDurationMs() {
  return Math.max(0, Math.round(performance.now() - sessionStartedAt));
}

function createSessionId() {
  if (crypto.randomUUID) {
    return crypto.randomUUID();
  }

  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);

  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}
