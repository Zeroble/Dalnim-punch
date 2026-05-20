export type RankingEntry = {
  id: string;
  name: string;
  score: number;
  createdAt: string;
  rank: number;
  ordinal: number;
};

export type HistogramBucket = {
  min: number;
  max: number;
  count: number;
};

export type RankingSummary = {
  total: number;
  minScore: number;
  maxScore: number;
  histogram: HistogramBucket[];
  rank: number | null;
  percentile: number | null;
  currentBucket: number | null;
  markerPercent: number | null;
};

export type RankingSubmitResponse = {
  record: {
    id: string;
    name: string;
    score: number;
    createdAt: string;
  };
  rankings: RankingEntry[];
  summary: RankingSummary;
};

const RANKING_NAME_STORAGE_KEY = "dalnim-ranking-name";

export async function requestRankingSession() {
  try {
    const response = await fetch("/api/rankings/session", {
      method: "POST",
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      throw new Error("Failed to create ranking session.");
    }

    const body = (await response.json()) as { token?: string };

    return typeof body.token === "string" ? body.token : null;
  } catch {
    return null;
  }
}

export async function submitRankingRecord(token: string, name: string, score: number) {
  const response = await fetch("/api/rankings", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      token,
      name,
      score,
    }),
  });
  const body = (await response.json()) as RankingSubmitResponse | { error?: string };

  if (!response.ok) {
    throw new Error("error" in body && body.error ? body.error : "랭킹 저장에 실패했어요.");
  }

  return body as RankingSubmitResponse;
}

export async function fetchTopRankings() {
  const response = await fetch("/api/rankings", {
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to load rankings.");
  }

  const body = (await response.json()) as { rankings?: RankingEntry[] };

  return Array.isArray(body.rankings) ? body.rankings : [];
}

export function isValidRankingName(name: string) {
  return /^[A-Z]{3}$/u.test(name) && name !== "SEX";
}

export function normalizeRankingNameInput(value: string) {
  return value
    .replace(/[^A-Za-z]/gu, "")
    .slice(0, 3)
    .toUpperCase();
}

export function getStoredRankingName() {
  try {
    const storedName = localStorage.getItem(RANKING_NAME_STORAGE_KEY);
    const normalizedName = normalizeRankingNameInput(storedName ?? "");

    return isValidRankingName(normalizedName) ? normalizedName : "";
  } catch {
    return "";
  }
}

export function storeRankingName(name: string) {
  try {
    localStorage.setItem(RANKING_NAME_STORAGE_KEY, name);
  } catch {
    // Some browsers disable storage in private or restricted contexts.
  }
}
