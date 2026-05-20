import { createHmac, randomBytes } from "node:crypto";
import { createServer } from "node:http";
import { appendFile, mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const PORT = Number.parseInt(process.env.RANKINGS_PORT ?? "4174", 10);
const DATA_PATH =
  process.env.RANKINGS_DATA_PATH ?? path.join(__dirname, "data", "rankings.json");
const ANALYTICS_DATA_PATH =
  process.env.ANALYTICS_DATA_PATH ?? path.join(__dirname, "data", "analytics-events.ndjson");
const SECRET = process.env.RANKINGS_SECRET ?? "dev-ranking-secret-change-me";
const TOKEN_TTL_MS = 1000 * 60 * 3;
const MAX_SCORE = 999;
const TOP_RANKING_LIMIT = 100;
const HISTOGRAM_BUCKETS = 10;
const NAME_PATTERN = /^[A-Z]{3}$/u;
const ANALYTICS_EVENT_TYPES = new Set([
  "session_start",
  "heartbeat",
  "game_start",
  "game_finish",
  "page_hide",
]);
const SESSION_ID_PATTERN = /^[A-Za-z0-9_-]{12,80}$/u;

let writeQueue = Promise.resolve();
let analyticsWriteQueue = Promise.resolve();

function sendJson(response, status, body) {
  const payload = JSON.stringify(body);
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  response.end(payload);
}

function sendError(response, status, message) {
  sendJson(response, status, { error: message });
}

async function readJsonBody(request) {
  const chunks = [];

  for await (const chunk of request) {
    chunks.push(chunk);

    if (Buffer.concat(chunks).byteLength > 4096) {
      throw new Error("Request body is too large.");
    }
  }

  if (chunks.length === 0) {
    return {};
  }

  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function signPayload(payload) {
  return toBase64Url(createHmac("sha256", SECRET).update(payload).digest("base64"));
}

function toBase64Url(value) {
  return value.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/u, "");
}

function fromBase64Url(value) {
  const padded = `${value}${"=".repeat((4 - (value.length % 4)) % 4)}`;
  return padded.replace(/-/g, "+").replace(/_/g, "/");
}

function createId() {
  return randomBytes(16).toString("hex");
}

function createSessionToken() {
  const now = Date.now();
  const payload = toBase64Url(Buffer.from(
    JSON.stringify({
      sid: createId(),
      iat: now,
      exp: now + TOKEN_TTL_MS,
    }),
  ).toString("base64"));

  return `${payload}.${signPayload(payload)}`;
}

function verifySessionToken(token) {
  if (typeof token !== "string") {
    return false;
  }

  const [payload, signature] = token.split(".");

  if (!payload || !signature || signPayload(payload) !== signature) {
    return false;
  }

  try {
    const session = JSON.parse(Buffer.from(fromBase64Url(payload), "base64").toString("utf8"));
    const now = Date.now();

    return (
      typeof session.sid === "string" &&
      Number.isFinite(session.iat) &&
      Number.isFinite(session.exp) &&
      session.iat <= now + 5000 &&
      session.exp >= now
    );
  } catch {
    return false;
  }
}

async function loadRecords() {
  try {
    const raw = await readFile(DATA_PATH, "utf8");
    const parsed = JSON.parse(raw);

    if (!Array.isArray(parsed.records)) {
      return [];
    }

    return parsed.records.filter(isStoredRecord);
  } catch (error) {
    if (error?.code === "ENOENT") {
      return [];
    }

    throw error;
  }
}

function isStoredRecord(record) {
  return (
    record &&
    typeof record.id === "string" &&
    typeof record.name === "string" &&
    Number.isInteger(record.score) &&
    typeof record.createdAt === "string"
  );
}

async function saveRecords(records) {
  await mkdir(path.dirname(DATA_PATH), { recursive: true });
  const tempPath = `${DATA_PATH}.${process.pid}.tmp`;
  const payload = JSON.stringify({ records }, null, 2);
  await writeFile(tempPath, payload, "utf8");
  await rename(tempPath, DATA_PATH);
}

function enqueueWrite(task) {
  writeQueue = writeQueue.then(task, task);
  return writeQueue;
}

function enqueueAnalyticsWrite(task) {
  analyticsWriteQueue = analyticsWriteQueue.then(task, task);
  return analyticsWriteQueue;
}

async function saveAnalyticsEvent(event) {
  await mkdir(path.dirname(ANALYTICS_DATA_PATH), { recursive: true });
  await appendFile(ANALYTICS_DATA_PATH, `${JSON.stringify(event)}\n`, "utf8");
}

function normalizeAnalyticsEvent(body) {
  if (!body || typeof body !== "object") {
    return { error: "Invalid analytics event." };
  }

  const type = typeof body.type === "string" ? body.type : "";
  const sessionId = typeof body.sessionId === "string" ? body.sessionId : "";

  if (!ANALYTICS_EVENT_TYPES.has(type)) {
    return { error: "Unknown analytics event type." };
  }

  if (!SESSION_ID_PATTERN.test(sessionId)) {
    return { error: "Invalid analytics session." };
  }

  const event = {
    id: createId(),
    type,
    sessionId,
    createdAt: new Date().toISOString(),
  };

  copyStringField(event, body, "clientCreatedAt", 40);
  copyStringField(event, body, "path", 256);
  copyStringField(event, body, "referrer", 512);
  copyStringField(event, body, "language", 40);
  copyStringField(event, body, "visibilityState", 20);
  copyDimensionsField(event, body, "viewport");
  copyDimensionsField(event, body, "screen");
  copyIntegerField(event, body, "score", -9999, 9999);
  copyIntegerField(event, body, "correctCount", 0, 9999);
  copyIntegerField(event, body, "missCount", 0, 9999);
  copyIntegerField(event, body, "maxCombo", 0, 9999);
  copyIntegerField(event, body, "durationMs", 0, 1000 * 60 * 60 * 24);
  copyIntegerField(event, body, "sessionDurationMs", 0, 1000 * 60 * 60 * 24);

  return { event };
}

function copyStringField(target, source, key, maxLength) {
  if (typeof source[key] !== "string") {
    return;
  }

  target[key] = source[key].slice(0, maxLength);
}

function copyIntegerField(target, source, key, min, max) {
  const value = Number(source[key]);

  if (!Number.isFinite(value)) {
    return;
  }

  target[key] = Math.min(max, Math.max(min, Math.round(value)));
}

function copyDimensionsField(target, source, key) {
  const value = source[key];

  if (!value || typeof value !== "object") {
    return;
  }

  const width = Number(value.width);
  const height = Number(value.height);

  if (!Number.isFinite(width) || !Number.isFinite(height)) {
    return;
  }

  target[key] = {
    width: Math.min(10000, Math.max(0, Math.round(width))),
    height: Math.min(10000, Math.max(0, Math.round(height))),
  };
}

function compareRecords(a, b) {
  if (b.score !== a.score) {
    return b.score - a.score;
  }

  return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
}

function getTopRankings(records, limit = TOP_RANKING_LIMIT) {
  return [...records].sort(compareRecords).slice(0, limit).map((record, index) => ({
    id: record.id,
    name: record.name,
    score: record.score,
    createdAt: record.createdAt,
    rank: records.filter((candidate) => candidate.score > record.score).length + 1,
    ordinal: index + 1,
  }));
}

function getSummary(records, currentScore = null) {
  const scores = records.map((record) => record.score);
  const total = scores.length;
  const minScore = total > 0 ? Math.min(...scores) : 0;
  const maxScore = total > 0 ? Math.max(...scores) : 0;
  const rangeMin = minScore === maxScore ? minScore - 5 : minScore;
  const rangeMax = minScore === maxScore ? maxScore + 5 : maxScore;
  const bucketSize = Math.max(1, (rangeMax - rangeMin) / HISTOGRAM_BUCKETS);
  const histogram = Array.from({ length: HISTOGRAM_BUCKETS }, (_, index) => ({
    min: Math.round(rangeMin + bucketSize * index),
    max: Math.round(rangeMin + bucketSize * (index + 1)),
    count: 0,
  }));

  for (const score of scores) {
    const bucketIndex = Math.min(
      HISTOGRAM_BUCKETS - 1,
      Math.max(0, Math.floor((score - rangeMin) / bucketSize)),
    );
    histogram[bucketIndex].count += 1;
  }

  const rank =
    typeof currentScore === "number"
      ? records.filter((record) => record.score > currentScore).length + 1
      : null;
  const percentile =
    rank && total > 0 ? (rank === 1 ? 1 : Math.max(1, Math.ceil((rank / total) * 100))) : null;
  const currentBucket =
    typeof currentScore === "number"
      ? Math.min(
          HISTOGRAM_BUCKETS - 1,
          Math.max(0, Math.floor((currentScore - rangeMin) / bucketSize)),
        )
      : null;
  const markerPercent =
    typeof currentScore === "number" && rangeMax > rangeMin
      ? Math.min(100, Math.max(0, ((currentScore - rangeMin) / (rangeMax - rangeMin)) * 100))
      : null;

  return {
    total,
    minScore,
    maxScore,
    histogram,
    rank,
    percentile,
    currentBucket,
    markerPercent,
  };
}

function normalizeSubmission(body) {
  const name = typeof body.name === "string" ? body.name.trim().toUpperCase() : "";
  const score = Number(body.score);

  if (!NAME_PATTERN.test(name) || name === "SEX") {
    return { error: "닉네임은 SEX를 제외한 알파벳 3글자만 사용할 수 있어요." };
  }

  if (!Number.isInteger(score) || score > MAX_SCORE) {
    return { error: "점수 형식이 올바르지 않아요." };
  }

  return { name, score: Math.max(0, score) };
}

async function handleRequest(request, response) {
  const url = new URL(request.url ?? "/", `http://${request.headers.host ?? "localhost"}`);

  if (request.method === "POST" && url.pathname === "/api/analytics/event") {
    const body = await readJsonBody(request);
    const analytics = normalizeAnalyticsEvent(body);

    if (analytics.error) {
      sendError(response, 400, analytics.error);
      return;
    }

    await enqueueAnalyticsWrite(() => saveAnalyticsEvent(analytics.event));
    sendJson(response, 202, { ok: true });
    return;
  }

  if (request.method === "POST" && url.pathname === "/api/rankings/session") {
    const token = createSessionToken();
    sendJson(response, 200, {
      token,
      expiresAt: new Date(Date.now() + TOKEN_TTL_MS).toISOString(),
    });
    return;
  }

  if (request.method === "GET" && url.pathname === "/api/rankings") {
    const records = await loadRecords();
    sendJson(response, 200, { rankings: getTopRankings(records) });
    return;
  }

  if (request.method === "GET" && url.pathname === "/api/rankings/summary") {
    const records = await loadRecords();
    sendJson(response, 200, { summary: getSummary(records) });
    return;
  }

  if (request.method === "POST" && url.pathname === "/api/rankings") {
    const body = await readJsonBody(request);

    if (!verifySessionToken(body.token)) {
      sendError(response, 401, "랭킹 제출 토큰이 만료되었어요.");
      return;
    }

    const submission = normalizeSubmission(body);

    if (submission.error) {
      sendError(response, 400, submission.error);
      return;
    }

    const result = await enqueueWrite(async () => {
      const records = await loadRecords();
      const record = {
        id: createId(),
        name: submission.name,
        score: submission.score,
        createdAt: new Date().toISOString(),
      };
      const nextRecords = [...records, record];
      await saveRecords(nextRecords);

      return {
        record,
        rankings: getTopRankings(nextRecords),
        summary: getSummary(nextRecords, submission.score),
      };
    });

    sendJson(response, 201, result);
    return;
  }

  sendError(response, 404, "Not found.");
}

const server = createServer((request, response) => {
  handleRequest(request, response).catch((error) => {
    console.error(error);
    sendError(response, 500, "랭킹 서버에서 문제가 발생했어요.");
  });
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Rankings API listening on http://127.0.0.1:${PORT}`);
  console.log(`Rankings data path: ${DATA_PATH}`);
  console.log(`Analytics data path: ${ANALYTICS_DATA_PATH}`);
});
