import gameMarkup from "./game.html?raw";
import {
  startAnalyticsSession,
  trackGameFinish,
  trackGameStart,
  trackPageHide,
  type GameAnalyticsStats,
} from "./analytics";
import {
  fetchTopRankings,
  getStoredRankingName,
  isValidRankingName,
  normalizeRankingNameInput,
  requestRankingSession,
  storeRankingName,
  submitRankingRecord,
  type RankingEntry,
  type RankingSubmitResponse,
  type RankingSummary,
} from "./rankings";
import "./styles.css";

type ScreenState = "main" | "countdown" | "playing" | "finished";
type ItemType = "fish" | "glass";
type Direction = "left" | "right";

type GameItem = {
  id: number;
  type: ItemType;
  isGolden: boolean;
  progress: number;
  removing?: {
    direction: Direction;
    startedAt: number;
  };
};

type VisualFeedback = {
  startedAt: number;
};

type PunchState = {
  direction: Direction;
  startedAt: number;
  itemProgress: number;
};

type GameState = {
  screen: ScreenState;
  score: number;
  combo: number;
  correctCount: number;
  missCount: number;
  maxCombo: number;
  timeLeft: number;
  items: GameItem[];
  feedback: VisualFeedback | null;
  punch: PunchState | null;
  countdownStartedAt: number;
  lastCountdownBeep: number;
  startedAt: number;
  lastFrameAt: number;
  nextItemId: number;
};

type LoadedAssets = {
  background: HTMLImageElement;
  catPunch: HTMLImageElement;
  glassShardLayers: HTMLImageElement[];
  itemSprites: Record<ItemType, Record<"normal" | "golden", HTMLImageElement>>;
};

type SoundName = "get" | "hit" | "bip";
type LoadedSounds = Record<SoundName, AudioBuffer | null>;

type CoverTransform = {
  drawX: number;
  drawY: number;
  drawWidth: number;
  drawHeight: number;
  scale: number;
};

type CanvasMetrics = {
  width: number;
  height: number;
  dpr: number;
};

type HudView = {
  score: string;
  combo: string;
  time: string;
  quickRestartHidden: boolean;
  quickRestartDisabled: boolean;
  quickRestartLabel: string;
};

type DebugGameApi = {
  getScore: () => number;
  setScore: (score: number) => number;
};

declare global {
  interface Window {
    dalnimGame?: DebugGameApi;
  }
}

const GAME_SECONDS = 30;
const GAME_FONT_FAMILY = '"PF Stardust 3.0", sans-serif';
const QUEUE_SIZE = 10;
const SPAWN_PROGRESS = QUEUE_SIZE + 3;
const ITEM_SPACING_FACTOR = 5.8;
const COUNTDOWN_STEP_MS = 500;
const COUNTDOWN_TOTAL_MS = COUNTDOWN_STEP_MS * 3;
const REMOVE_DURATION = 420;
const FISH_REMOVE_DURATION = 680;
const PUNCH_DURATION = 380;
const NORMAL_CORRECT_SCORE = 1;
const GOLDEN_CORRECT_SCORE = 3;
const NORMAL_MISS_SCORE = -3;
const GOLDEN_MISS_SCORE = -9;
const COMBO_BONUS_INTERVAL = 5;
const RESULT_TOUCH_GUARD_MS = 500;
const IMAGE_PATHS = {
  background: "/assets/images/background.jpg",
  catPunch: "/assets/images/cat_punch.png",
  normalFish: "/assets/images/normal_fish.png",
  goldenFish: "/assets/images/golden_fish.png",
  normalGlass: "/assets/images/normal_glass.png",
  goldenGlass: "/assets/images/golden_glass.png",
  glassShardLayers: [
    "/assets/images/glass_floor_stage_1.png",
    "/assets/images/glass_floor_stage_2.png",
    "/assets/images/glass_floor_stage_3.png",
    "/assets/images/glass_floor_stage_4.png",
    "/assets/images/glass_floor_stage_5.png",
  ],
};
const AUDIO_PATHS: Record<SoundName, string> = {
  get: "/assets/audio/get.wav",
  hit: "/assets/audio/hit.wav",
  bip: "/assets/audio/bip.wav",
};
const BGM_PATH = "/assets/audio/bgm-game.mp3";
const SFX_VOLUME = 0.82;
const SOUND_ENABLED_STORAGE_KEY = "dalnim-sound-enabled";
const EDGE_TOP = { x: 552, y: 0 };
const EDGE_BOTTOM = { x: 220, y: 1449 };
const EDGE_VECTOR = {
  x: EDGE_BOTTOM.x - EDGE_TOP.x,
  y: EDGE_BOTTOM.y - EDGE_TOP.y,
};
const EDGE_LENGTH = Math.hypot(EDGE_VECTOR.x, EDGE_VECTOR.y);
const EDGE_UNIT = {
  x: EDGE_VECTOR.x / EDGE_LENGTH,
  y: EDGE_VECTOR.y / EDGE_LENGTH,
};
const TABLE_NORMAL = {
  x: EDGE_UNIT.y,
  y: -EDGE_UNIT.x,
};
const TABLE_ITEM_INSET = 200;
const FISH_PILE_PROGRESS = 0;
const FISH_PILE_OFFSET = { x: 400, y: 18 };
const FISH_PILE_ITEM_SIZE = 110;
const FISH_PILE_TARGET_SCALE = 0.7;
const FLOOR_REWARD_SCORE_INTERVAL = 30;
const FISH_PILE_APPEAR_MS = 520;
const GLASS_SHARD_APPEAR_MS = 560;
const FISH_PILE_FISH = [
  { x: 0, y: -40, rotation: 0.36, scale: 1, isGolden: false },
  { x: -96, y: 30, rotation: -0.38, scale: 1, isGolden: false },
  { x: -44, y: -8, rotation: 0.2, scale: 1, isGolden: true },
  { x: 28, y: -20, rotation: -0.22, scale: 1, isGolden: false },
  { x: -4, y: 42, rotation: 0.04, scale: 1, isGolden: false },
];

const app = document.querySelector<HTMLDivElement>("#app");

if (!app) {
  throw new Error("App root was not found.");
}

app.innerHTML = gameMarkup.replace("__GAME_SECONDS__", String(GAME_SECONDS));

const canvas = app.querySelector<HTMLCanvasElement>(".game-canvas");
const stageWrap = app.querySelector<HTMLElement>(".stage-wrap");
const scoreNode = app.querySelector<HTMLElement>("[data-score]");
const comboNode = app.querySelector<HTMLElement>("[data-combo]");
const timeNode = app.querySelector<HTMLElement>("[data-time]");
const playHudNodes = Array.from(
  app.querySelectorAll<HTMLElement>("[data-play-hud]"),
);
const soundToggleButton = app.querySelector<HTMLButtonElement>(
  "[data-sound-toggle]",
);
const soundToggleIcon = app.querySelector<HTMLImageElement>(
  "[data-sound-toggle-icon]",
);
const nicknameOpenButton = app.querySelector<HTMLButtonElement>(
  "[data-nickname-open]",
);
const quickRestartButton = app.querySelector<HTMLButtonElement>(
  "[data-quick-restart]",
);
const mainOverlay = app.querySelector<HTMLElement>("[data-main-overlay]");
const resultOverlay = app.querySelector<HTMLElement>("[data-result-overlay]");
const finalScoreNode = app.querySelector<HTMLElement>("[data-final-score]");
const finalCorrectNode = app.querySelector<HTMLElement>("[data-final-correct]");
const finalMissNode = app.querySelector<HTMLElement>("[data-final-miss]");
const finalMaxComboNode = app.querySelector<HTMLElement>(
  "[data-final-max-combo]",
);
const startButton = app.querySelector<HTMLButtonElement>("[data-start]");
const showExplanationButton = app.querySelector<HTMLButtonElement>(
  "[data-show-explanation]",
);
const explanationOverlay = app.querySelector<HTMLElement>(
  "[data-explanation-overlay]",
);
const closeExplanationButton = app.querySelector<HTMLButtonElement>(
  "[data-close-explanation]",
);
const nicknameOverlay = app.querySelector<HTMLElement>(
  "[data-nickname-overlay]",
);
const closeNicknameButton = app.querySelector<HTMLButtonElement>(
  "[data-close-nickname]",
);
const nicknameForm = app.querySelector<HTMLFormElement>("[data-nickname-form]");
const nicknameInput = app.querySelector<HTMLInputElement>(
  "[data-nickname-input]",
);
const nicknameMessageNode = app.querySelector<HTMLElement>(
  "[data-nickname-message]",
);
const explanationPrevButton = app.querySelector<HTMLButtonElement>(
  "[data-explanation-prev]",
);
const explanationNextButton = app.querySelector<HTMLButtonElement>(
  "[data-explanation-next]",
);
const explanationPageLabel = app.querySelector<HTMLElement>(
  "[data-explanation-page-label]",
);
const explanationPages = Array.from(
  app.querySelectorAll<HTMLElement>("[data-explanation-page]"),
);
const mainRankingsButton = app.querySelector<HTMLButtonElement>(
  "[data-main-rankings]",
);
const restartButton = app.querySelector<HTMLButtonElement>("[data-restart]");
const rankingForm = app.querySelector<HTMLFormElement>("[data-ranking-form]");
const rankingNameInput = app.querySelector<HTMLInputElement>(
  "[data-ranking-name]",
);
const rankingSubmitButton = app.querySelector<HTMLButtonElement>(
  "[data-ranking-submit]",
);
const rankingMessageNode = app.querySelector<HTMLElement>(
  "[data-ranking-message]",
);
const rankingResultNode = app.querySelector<HTMLElement>(
  "[data-ranking-result]",
);
const rankingPercentNode = app.querySelector<HTMLElement>(
  "[data-ranking-percent]",
);
const rankingChartNode = app.querySelector<HTMLElement>("[data-ranking-chart]");
const fullRankingsButton = app.querySelector<HTMLButtonElement>(
  "[data-full-rankings]",
);
const rankingsOverlay = app.querySelector<HTMLElement>(
  "[data-rankings-overlay]",
);
const closeRankingsButton = app.querySelector<HTMLButtonElement>(
  "[data-close-rankings]",
);
const fullRankingListNode = app.querySelector<HTMLOListElement>(
  "[data-full-ranking-list]",
);

if (
  !canvas ||
  !stageWrap ||
  !scoreNode ||
  !comboNode ||
  !timeNode ||
  playHudNodes.length === 0 ||
  !soundToggleButton ||
  !soundToggleIcon ||
  !nicknameOpenButton ||
  !quickRestartButton ||
  !mainOverlay ||
  !resultOverlay ||
  !finalScoreNode ||
  !finalCorrectNode ||
  !finalMissNode ||
  !finalMaxComboNode ||
  !startButton ||
  !showExplanationButton ||
  !explanationOverlay ||
  !closeExplanationButton ||
  !nicknameOverlay ||
  !closeNicknameButton ||
  !nicknameForm ||
  !nicknameInput ||
  !nicknameMessageNode ||
  !explanationPrevButton ||
  !explanationNextButton ||
  !explanationPageLabel ||
  explanationPages.length === 0 ||
  !mainRankingsButton ||
  !restartButton ||
  !rankingForm ||
  !rankingNameInput ||
  !rankingSubmitButton ||
  !rankingMessageNode ||
  !rankingResultNode ||
  !rankingPercentNode ||
  !rankingChartNode ||
  !fullRankingsButton ||
  !rankingsOverlay ||
  !closeRankingsButton ||
  !fullRankingListNode
) {
  throw new Error("Game UI was not created correctly.");
}

const context = canvas.getContext("2d");

if (!context) {
  throw new Error("Canvas 2D context is not available.");
}

const state: GameState = {
  screen: "main",
  score: 0,
  combo: 0,
  correctCount: 0,
  missCount: 0,
  maxCombo: 0,
  timeLeft: GAME_SECONDS,
  items: [],
  feedback: null,
  punch: null,
  countdownStartedAt: 0,
  lastCountdownBeep: 0,
  startedAt: 0,
  lastFrameAt: performance.now(),
  nextItemId: 1,
};

let assets: LoadedAssets;
let hasLoadedAssets = false;
let isSoundEnabled = getStoredSoundEnabled();
const bgm = createBgm();
let audioContext: AudioContext | null = null;
let soundLoadPromise: Promise<void> | null = null;
const sounds: LoadedSounds = {
  get: null,
  hit: null,
  bip: null,
};
let animationFrame = 0;
let rankingToken: string | null = null;
let latestRankings: RankingEntry[] = [];
let explanationPageIndex = 0;
let resultTouchGuardUntil = 0;
let quickRestartEnabledAt = Number.POSITIVE_INFINITY;
let fishPileVisibleCount = 1;
let fishPileAppearStartedAt = [Number.NEGATIVE_INFINITY];
let glassShardVisibleCount = 0;
let glassShardAppearStartedAt: number[] = [];
let canvasMetrics: CanvasMetrics = {
  width: 1,
  height: 1,
  dpr: 1,
};
let lastHudView: HudView | null = null;

function loadAssets(): Promise<LoadedAssets> {
  return Promise.all([
    loadImage(IMAGE_PATHS.background),
    loadImage(IMAGE_PATHS.catPunch),
    loadImage(IMAGE_PATHS.normalFish),
    loadImage(IMAGE_PATHS.goldenFish),
    loadImage(IMAGE_PATHS.normalGlass),
    loadImage(IMAGE_PATHS.goldenGlass),
    Promise.all(IMAGE_PATHS.glassShardLayers.map(loadImage)),
  ]).then(
    ([
      background,
      catPunch,
      normalFish,
      goldenFish,
      normalGlass,
      goldenGlass,
      glassShardLayers,
    ]) => ({
      background,
      catPunch,
      glassShardLayers,
      itemSprites: {
        fish: {
          normal: normalFish,
          golden: goldenFish,
        },
        glass: {
          normal: normalGlass,
          golden: goldenGlass,
        },
      },
    }),
  );
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Failed to load ${src}`));
    image.src = src;
  });
}

function getAudioContext() {
  if (audioContext) {
    return audioContext;
  }

  const AudioContextConstructor =
    window.AudioContext ??
    (window as Window & { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;

  if (!AudioContextConstructor) {
    return null;
  }

  audioContext = new AudioContextConstructor();
  return audioContext;
}

function loadSounds() {
  if (soundLoadPromise) {
    return soundLoadPromise;
  }

  const context = getAudioContext();

  if (!context) {
    soundLoadPromise = Promise.resolve();
    return soundLoadPromise;
  }

  soundLoadPromise = Promise.all(
    Object.entries(AUDIO_PATHS).map(async ([name, src]) => {
      try {
        const response = await fetch(src);
        const audioData = await response.arrayBuffer();
        sounds[name as SoundName] = await context.decodeAudioData(audioData);
      } catch (error: unknown) {
        console.warn(
          error instanceof Error
            ? error.message
            : `Failed to load sound ${src}`,
        );
      }
    }),
  ).then(() => undefined);

  return soundLoadPromise;
}

function createBgm() {
  const audio = new Audio(BGM_PATH);
  audio.loop = true;
  audio.preload = "auto";
  audio.volume = 0.15;
  audio.muted = !isSoundEnabled;
  return audio;
}

function playSound(name: SoundName) {
  if (!isSoundEnabled) {
    return;
  }

  primeSoundSystem();

  const context = getAudioContext();
  const buffer = sounds[name];

  if (!context || !buffer) {
    return;
  }

  const source = context.createBufferSource();
  const gain = context.createGain();
  source.buffer = buffer;
  gain.gain.value = SFX_VOLUME;
  source.connect(gain);
  gain.connect(context.destination);
  source.start();
}

function primeSoundSystem() {
  if (!isSoundEnabled) {
    return;
  }

  const context = getAudioContext();

  if (!context) {
    return;
  }

  if (context.state === "suspended") {
    void context.resume().catch(() => {
      // Browsers may block audio until the first user gesture finishes.
    });
  }

  void loadSounds();
}

function startBgm() {
  if (!isSoundEnabled) {
    return;
  }

  primeSoundSystem();

  if (!bgm.paused) {
    return;
  }

  void bgm.play().catch(() => {
    // Browsers may block audio until the first user gesture finishes.
  });
}

function getStoredSoundEnabled() {
  try {
    return localStorage.getItem(SOUND_ENABLED_STORAGE_KEY) !== "off";
  } catch {
    return true;
  }
}

function storeSoundEnabled(enabled: boolean) {
  try {
    localStorage.setItem(SOUND_ENABLED_STORAGE_KEY, enabled ? "on" : "off");
  } catch {
    // Some browsers disable storage in private or restricted contexts.
  }
}

function setSoundEnabled(enabled: boolean, shouldStore = true) {
  isSoundEnabled = enabled;
  bgm.muted = !enabled;

  if (!enabled) {
    bgm.pause();
    void audioContext?.suspend().catch(() => {
      // Some browsers keep the context state locked during page transitions.
    });
  } else {
    primeSoundSystem();
    startBgm();
  }

  if (shouldStore) {
    storeSoundEnabled(enabled);
  }

  syncSoundToggle();
}

function syncSoundToggle() {
  soundToggleButton.setAttribute("aria-pressed", String(isSoundEnabled));
  soundToggleButton.setAttribute(
    "aria-label",
    isSoundEnabled ? "소리 끄기" : "소리 켜기",
  );
  soundToggleIcon.src = isSoundEnabled
    ? "/assets/images/yes_sound.svg"
    : "/assets/images/no_sound.svg";
}

function showExplanation(pageIndex = 0) {
  explanationPageIndex = Math.max(
    0,
    Math.min(explanationPages.length - 1, pageIndex),
  );
  explanationOverlay.hidden = false;
  renderExplanationPage();
}

function hideExplanation() {
  explanationOverlay.hidden = true;
}

function showNicknameSettings() {
  const storedName = getStoredRankingName();
  nicknameOverlay.hidden = false;
  nicknameInput.value = storedName;
  nicknameMessageNode.textContent = storedName
    ? "현재 닉네임을 바꿀 수 있어요."
    : "알파벳 3글자만 사용할 수 있어요.";
  nicknameMessageNode.classList.remove("is-error");
  nicknameInput.focus({ preventScroll: true });
  nicknameInput.select();
}

function hideNicknameSettings() {
  nicknameOverlay.hidden = true;
}

function syncNicknameButton() {
  const storedName = getStoredRankingName();
  nicknameOpenButton.setAttribute(
    "aria-label",
    storedName ? `닉네임 변경: ${storedName}` : "닉네임 설정",
  );
}

function renderExplanationPage() {
  explanationPages.forEach((page, index) => {
    page.hidden = index !== explanationPageIndex;
  });

  explanationPrevButton.disabled = explanationPageIndex === 0;
  explanationNextButton.textContent =
    explanationPageIndex === explanationPages.length - 1 ? "닫기" : "다음";
  explanationPageLabel.textContent = `${explanationPageIndex + 1} / ${explanationPages.length}`;
}

function makeItem(progress = SPAWN_PROGRESS): GameItem {
  const roll = Math.random();
  const type: ItemType = roll < 0.5 ? "fish" : "glass";
  const isGolden = roll < 0.05 || (roll >= 0.5 && roll < 0.55);
  const item = {
    id: state.nextItemId,
    type,
    isGolden,
    progress,
  };
  state.nextItemId += 1;
  return item;
}

function fillQueue() {
  while (getActiveItemCount() < QUEUE_SIZE) {
    state.items.push(makeItem());
  }
}

function getActiveItemCount() {
  return state.items.filter((item) => !item.removing).length;
}

function startGame() {
  const now = performance.now();
  state.screen = "countdown";
  state.score = 0;
  state.combo = 0;
  state.correctCount = 0;
  state.missCount = 0;
  state.maxCombo = 0;
  state.timeLeft = GAME_SECONDS;
  state.items = [];
  state.feedback = null;
  state.punch = null;
  state.countdownStartedAt = now;
  state.lastCountdownBeep = 3;
  state.startedAt = 0;
  state.lastFrameAt = now;
  state.nextItemId = 1;
  fishPileVisibleCount = 1;
  fishPileAppearStartedAt = [Number.NEGATIVE_INFINITY];
  glassShardVisibleCount = 0;
  glassShardAppearStartedAt = [];
  quickRestartEnabledAt = now + 5000;
  rankingToken = null;
  latestRankings = [];
  hideExplanation();
  hideNicknameSettings();
  resetRankingUi();
  void createRankingSession();
  startBgm();
  playSound("bip");
  for (let index = 0; index < QUEUE_SIZE; index += 1) {
    state.items.push(makeItem(index + 1));
  }
  setOverlayState();
  syncHud();
  trackGameStart();
}

function beginPlaying(now: number) {
  state.screen = "playing";
  state.startedAt = now;
  state.lastFrameAt = now;
  setOverlayState();
  syncHud();
}

function finishGame() {
  state.screen = "finished";
  state.timeLeft = 0;
  state.feedback = null;
  state.punch = null;
  resultTouchGuardUntil = performance.now() + RESULT_TOUCH_GUARD_MS;
  finalScoreNode.textContent = String(state.score);
  finalCorrectNode.textContent = String(state.correctCount);
  finalMissNode.textContent = String(state.missCount);
  finalMaxComboNode.textContent = String(state.maxCombo);
  trackGameFinish(getGameAnalyticsStats());
  prepareRankingSubmission();
  setOverlayState();
  syncHud();
}

function getGameAnalyticsStats(now = performance.now()): GameAnalyticsStats {
  return {
    score: state.score,
    correctCount: state.correctCount,
    missCount: state.missCount,
    maxCombo: state.maxCombo,
    durationMs: state.startedAt > 0 ? Math.round(now - state.startedAt) : 0,
  };
}

function getPageHideAnalyticsStats() {
  return state.screen === "main" ? undefined : getGameAnalyticsStats();
}

function setOverlayState() {
  mainOverlay.hidden = state.screen !== "main";
  resultOverlay.hidden = state.screen !== "finished";
  nicknameOpenButton.hidden = state.screen !== "main";
  soundToggleButton.hidden = state.screen === "finished";
  soundToggleButton.disabled = state.screen === "finished";
  syncHudVisibility();
  syncQuickRestartButton();
  syncNicknameButton();
}

function syncHudVisibility() {
  const shouldShowPlayHud =
    state.screen === "countdown" || state.screen === "playing";

  for (const node of playHudNodes) {
    node.hidden = !shouldShowPlayHud;
  }
}

function syncQuickRestartButton() {
  const isLocked = performance.now() < quickRestartEnabledAt;
  const isPlayScreen =
    state.screen === "countdown" || state.screen === "playing";
  const shouldShowRestart = isPlayScreen && !isLocked;
  const hidden = !shouldShowRestart;
  const disabled = !shouldShowRestart;
  const label = isLocked ? "게임 시작 5초 후 재시작 가능" : "빠른 재시작";

  if (lastHudView?.quickRestartHidden !== hidden) {
    quickRestartButton.hidden = hidden;
  }

  if (lastHudView?.quickRestartDisabled !== disabled) {
    quickRestartButton.disabled = disabled;
  }

  if (lastHudView?.quickRestartLabel !== label) {
    quickRestartButton.setAttribute("aria-label", label);
  }

  lastHudView = {
    score: lastHudView?.score ?? "",
    combo: lastHudView?.combo ?? "",
    time: lastHudView?.time ?? "",
    quickRestartHidden: hidden,
    quickRestartDisabled: disabled,
    quickRestartLabel: label,
  };
}

function blockResultInputDuringGuard(event: Event) {
  if (performance.now() >= resultTouchGuardUntil) {
    return;
  }

  event.preventDefault();
  event.stopPropagation();
  event.stopImmediatePropagation();
}

function skipActiveAnimations() {
  if (!state.punch && !state.items.some((item) => item.removing)) {
    return;
  }

  state.punch = null;
  state.items = state.items.filter((item) => !item.removing);

  for (let index = 0; index < state.items.length; index += 1) {
    state.items[index].progress = index + 1;
  }

  fillQueue();
}

function handleAction(direction: Direction) {
  if (state.screen !== "playing") {
    return;
  }

  const currentItem = state.items.find((item) => !item.removing);
  if (!currentItem) {
    return;
  }

  const expected = currentItem.type === "glass" ? "left" : "right";
  const now = performance.now();

  if (direction === expected) {
    skipActiveAnimations();

    const itemToRemove = state.items.find((item) => !item.removing);
    if (!itemToRemove) {
      return;
    }

    playSound("get");
    state.combo += 1;
    state.correctCount += 1;
    state.maxCombo = Math.max(state.maxCombo, state.combo);
    state.score += getCorrectScore(itemToRemove);
    state.punch = {
      direction,
      startedAt: now,
      itemProgress: itemToRemove.progress,
    };
    itemToRemove.removing = {
      direction,
      startedAt: now,
    };
  } else {
    playSound("hit");
    state.combo = 0;
    state.missCount += 1;
    state.score = Math.max(
      0,
      state.score +
        (currentItem.isGolden ? GOLDEN_MISS_SCORE : NORMAL_MISS_SCORE),
    );
    state.feedback = {
      startedAt: now,
    };
  }

  syncHud();
}

function getCorrectScore(item: GameItem) {
  const baseScore = item.isGolden ? GOLDEN_CORRECT_SCORE : NORMAL_CORRECT_SCORE;
  const comboBonus = state.combo % COMBO_BONUS_INTERVAL === 0 ? 1 : 0;

  return baseScore + comboBonus;
}

function update(now: number) {
  const deltaSeconds = Math.min((now - state.lastFrameAt) / 1000, 0.05);
  state.lastFrameAt = now;

  if (state.screen === "playing") {
    const elapsedSeconds = (now - state.startedAt) / 1000;
    state.timeLeft = Math.max(0, GAME_SECONDS - elapsedSeconds);

    let activeIndex = 0;

    for (const item of state.items) {
      if (item.removing) {
        continue;
      }

      const target = activeIndex + 1;
      item.progress +=
        (target - item.progress) * Math.min(1, deltaSeconds * 10);
      activeIndex += 1;
    }

    state.items = state.items.filter((item) => {
      if (!item.removing) {
        return true;
      }

      return now - item.removing.startedAt < getRemoveDuration(item);
    });
    fillQueue();

    if (state.feedback && now - state.feedback.startedAt > 520) {
      state.feedback = null;
    }

    if (state.punch && now - state.punch.startedAt > PUNCH_DURATION) {
      state.punch = null;
    }

    if (state.timeLeft <= 0) {
      finishGame();
    }
  } else if (state.screen === "countdown") {
    const elapsed = now - state.countdownStartedAt;
    const countdownCount = getCountdownCount(elapsed);

    if (
      elapsed < COUNTDOWN_TOTAL_MS &&
      countdownCount !== state.lastCountdownBeep
    ) {
      state.lastCountdownBeep = countdownCount;
      playSound("bip");
    }

    if (elapsed >= COUNTDOWN_TOTAL_MS) {
      beginPlaying(now);
    }
  }

  syncHud();
}

function syncHud() {
  const score = String(state.score);
  const combo = String(state.combo);
  const time = String(Math.ceil(state.timeLeft));

  if (lastHudView?.score !== score) {
    scoreNode.textContent = score;
  }

  if (lastHudView?.combo !== combo) {
    comboNode.textContent = combo;
  }

  if (lastHudView?.time !== time) {
    timeNode.textContent = time;
  }

  syncQuickRestartButton();

  lastHudView = {
    score,
    combo,
    time,
    quickRestartHidden:
      lastHudView?.quickRestartHidden ?? quickRestartButton.hidden,
    quickRestartDisabled:
      lastHudView?.quickRestartDisabled ?? quickRestartButton.disabled,
    quickRestartLabel:
      lastHudView?.quickRestartLabel ??
      quickRestartButton.getAttribute("aria-label") ??
      "",
  };
}

function setDebugScore(score: number) {
  const normalizedScore = Math.max(0, Math.floor(Number(score) || 0));
  state.score = normalizedScore;
  syncHud();

  if (hasLoadedAssets) {
    draw();
  }

  return state.score;
}

function installDebugApi() {
  window.dalnimGame = {
    getScore: () => state.score,
    setScore: setDebugScore,
  };
}

function getCountdownCount(elapsed: number) {
  return Math.max(1, 3 - Math.floor(elapsed / COUNTDOWN_STEP_MS));
}

async function createRankingSession() {
  rankingToken = await requestRankingSession();
}

async function ensureRankingToken() {
  if (rankingToken) {
    return rankingToken;
  }

  await createRankingSession();

  if (!rankingToken) {
    throw new Error("랭킹 서버와 연결하지 못했어요. 다시 시도해 주세요.");
  }

  return rankingToken;
}

function resetRankingUi() {
  rankingForm.hidden = false;
  rankingResultNode.hidden = true;
  rankingNameInput.value = getStoredRankingName();
  rankingNameInput.disabled = false;
  rankingSubmitButton.disabled = false;
  rankingSubmitButton.textContent = "저장";
  rankingMessageNode.textContent = "알파벳 3글자만 사용할 수 있어요.";
  rankingMessageNode.classList.remove("is-error");
  rankingPercentNode.textContent = "";
  rankingChartNode.innerHTML = "";
  fullRankingListNode.innerHTML = "";
  rankingsOverlay.hidden = true;
}

function prepareRankingSubmission() {
  const storedName = getStoredRankingName();

  if (storedName) {
    rankingForm.hidden = true;
    rankingResultNode.hidden = false;
    rankingPercentNode.textContent = `${storedName} 이름으로 랭킹을 저장하고 있어요.`;
    rankingChartNode.innerHTML = "";
    void submitRankingWithName(storedName, true);
    return;
  }

  rankingForm.hidden = false;
  rankingResultNode.hidden = true;
  rankingNameInput.value = "";
  rankingNameInput.disabled = false;
  rankingSubmitButton.disabled = false;
  rankingSubmitButton.textContent = "저장";
  rankingMessageNode.textContent = "이름을 저장하면 온라인 랭킹에 기록돼요.";
  rankingMessageNode.classList.remove("is-error");
  rankingNameInput.focus({ preventScroll: true });
}

async function submitRanking(name: string) {
  const token = await ensureRankingToken();

  return submitRankingRecord(token, name, state.score);
}

async function submitRankingWithName(name: string, rememberName: boolean) {
  try {
    const result = await submitRanking(name);

    if (rememberName) {
      storeRankingName(name);
    }

    renderRankingResult(result);
  } catch (error: unknown) {
    rankingForm.hidden = false;
    rankingResultNode.hidden = true;
    rankingNameInput.value = name;
    rankingNameInput.disabled = false;
    rankingSubmitButton.disabled = false;
    rankingSubmitButton.textContent = "저장";
    rankingMessageNode.textContent =
      error instanceof Error ? error.message : "랭킹을 저장하지 못했어요.";
    rankingMessageNode.classList.add("is-error");
  }
}

function renderRankingResult(result: RankingSubmitResponse) {
  latestRankings = result.rankings;
  rankingForm.hidden = true;
  rankingResultNode.hidden = false;
  renderRankingSummary(result.summary);
}

function renderRankingSummary(summary: RankingSummary) {
  const totalText = summary.total.toLocaleString("ko-KR");
  const percentileText = summary.percentile
    ? summary.percentile.toFixed(1)
    : "-";
  rankingPercentNode.textContent = `전체 ${totalText}명중, 상위 ${percentileText}%`;
  renderHistogram(summary);
}

function renderHistogram(summary: RankingSummary) {
  const maxCount = Math.max(
    1,
    ...summary.histogram.map((bucket) => bucket.count),
  );
  const markerPercent = summary.markerPercent ?? 0;
  const chartPoints = summary.histogram.map((bucket, index) => {
    const x =
      summary.histogram.length <= 1
        ? 50
        : 6 + (index / (summary.histogram.length - 1)) * 88;
    const y = 88 - (bucket.count / maxCount) * 72;

    return {
      x,
      y,
      bucket,
    };
  });
  const curvePath = createSmoothChartPath(chartPoints);
  const markerX = 6 + (Math.min(100, Math.max(0, markerPercent)) / 100) * 88;
  rankingChartNode.innerHTML = `
    <svg class="chart-graph" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <polyline class="chart-grid-line" points="6,16 94,16"></polyline>
      <polyline class="chart-grid-line" points="6,52 94,52"></polyline>
      <polyline class="chart-grid-line" points="6,88 94,88"></polyline>
      <path class="chart-line-shadow" d="${curvePath}"></path>
      <path class="chart-line" d="${curvePath}"></path>
      <line class="score-marker-line" x1="${markerX}" y1="12" x2="${markerX}" y2="90"></line>
    </svg>
  `;
}

function createSmoothChartPath(points: Array<{ x: number; y: number }>) {
  if (points.length === 0) {
    return "";
  }

  if (points.length === 1) {
    const point = points[0];
    return `M ${point.x.toFixed(2)} ${point.y.toFixed(2)}`;
  }

  const commands = [`M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`];

  for (let index = 0; index < points.length - 1; index += 1) {
    const current = points[index];
    const next = points[index + 1];
    const previous = points[index - 1] ?? current;
    const afterNext = points[index + 2] ?? next;
    const smoothing = 0.18;
    const controlOne = {
      x: current.x + (next.x - previous.x) * smoothing,
      y: current.y + (next.y - previous.y) * smoothing,
    };
    const controlTwo = {
      x: next.x - (afterNext.x - current.x) * smoothing,
      y: next.y - (afterNext.y - current.y) * smoothing,
    };

    commands.push(
      `C ${controlOne.x.toFixed(2)} ${controlOne.y.toFixed(2)}, ${controlTwo.x.toFixed(2)} ${controlTwo.y.toFixed(2)}, ${next.x.toFixed(2)} ${next.y.toFixed(2)}`,
    );
  }

  return commands.join(" ");
}

function renderRankingList(
  node: HTMLOListElement,
  rankings: RankingEntry[],
  emptyText: string,
) {
  if (rankings.length === 0) {
    node.innerHTML = `<li class="ranking-empty">${emptyText}</li>`;
    return;
  }

  node.innerHTML = rankings
    .map(
      (entry) => `
        <li class="ranking-row">
          <span class="ranking-rank">${entry.rank}</span>
          <span class="ranking-name">${escapeHtml(entry.name)}</span>
          <span class="ranking-score">${entry.score}점</span>
        </li>
      `,
    )
    .join("");
}

async function showFullRankings() {
  rankingsOverlay.hidden = false;
  renderRankingList(
    fullRankingListNode,
    latestRankings,
    "랭킹을 불러오는 중이에요.",
  );

  try {
    latestRankings = await fetchTopRankings();
    renderRankingList(
      fullRankingListNode,
      latestRankings,
      "아직 랭킹이 없어요.",
    );
  } catch {
    renderRankingList(fullRankingListNode, [], "랭킹을 불러오지 못했어요.");
  }
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}

function syncCanvasMetrics() {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.max(1, rect.width);
  const height = Math.max(1, rect.height);
  const pixelWidth = Math.max(1, Math.floor(width * dpr));
  const pixelHeight = Math.max(1, Math.floor(height * dpr));

  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }

  context.setTransform(dpr, 0, 0, dpr, 0, 0);
  canvasMetrics = { width, height, dpr };
}

function handleResize() {
  syncCanvasMetrics();

  if (hasLoadedAssets) {
    draw();
  }
}

function getCoverTransform(width: number, height: number): CoverTransform {
  const scale = Math.max(
    width / assets.background.width,
    height / assets.background.height,
  );
  const drawWidth = assets.background.width * scale;
  const drawHeight = assets.background.height * scale;

  return {
    drawX: (width - drawWidth) / 2,
    drawY: (height - drawHeight) / 2,
    drawWidth,
    drawHeight,
    scale,
  };
}

function imagePointToCanvas(x: number, y: number, transform: CoverTransform) {
  return {
    x: transform.drawX + x * transform.scale,
    y: transform.drawY + y * transform.scale,
  };
}

function edgeImagePoint(progress: number) {
  const clamped = Math.max(-0.15, Math.min(1.7, progress));
  const y = 900 - clamped * 860;
  const lineProgress = y / assets.background.height;
  const x = EDGE_TOP.x + (EDGE_BOTTOM.x - EDGE_TOP.x) * lineProgress;

  return {
    x: x + TABLE_NORMAL.x * TABLE_ITEM_INSET,
    y: y + TABLE_NORMAL.y * TABLE_ITEM_INSET,
  };
}

function draw() {
  const { width, height } = canvasMetrics;
  const transform = getCoverTransform(width, height);

  context.clearRect(0, 0, width, height);

  drawGlassShardLayer(transform);
  drawFishPile(transform);
  drawItems(transform);

  if (state.punch) {
    drawPunch(transform, state.punch, height);
  }

  if (state.feedback) {
    drawBadFlash(state.feedback, width, height);
  }

  if (state.screen === "countdown") {
    drawCountdown(width, height);
  }

  if (state.screen === "main") {
    drawIdleItems(transform);
  }
}

function drawCountdown(width: number, height: number) {
  const elapsed = performance.now() - state.countdownStartedAt;
  const count = getCountdownCount(elapsed);
  const stepProgress = (elapsed % COUNTDOWN_STEP_MS) / COUNTDOWN_STEP_MS;
  const scale = 1 + (1 - easeOutCubic(stepProgress)) * 0.42;

  context.save();
  context.fillStyle = "rgba(24, 14, 8, 0.28)";
  context.fillRect(0, 0, width, height);
  context.translate(width / 2, height / 2);
  context.scale(scale, scale);
  context.font = `1000 ${110 * Math.min(1.2, Math.max(0.78, width / 420))}px ${GAME_FONT_FAMILY}`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.lineWidth = 9;
  context.strokeStyle = "rgba(86, 45, 12, 0.78)";
  context.fillStyle = "#fff0a8";
  context.strokeText(String(count), 0, 0);
  context.fillText(String(count), 0, 0);
  context.restore();
}

function drawIdleItems(transform: CoverTransform) {
  const previewItems: GameItem[] = [
    { id: -1, type: "glass", isGolden: false, progress: 1 },
    { id: -2, type: "fish", isGolden: false, progress: 2 },
    { id: -3, type: "glass", isGolden: true, progress: 3 },
  ];

  for (const item of previewItems) {
    drawItem(item, transform, performance.now());
  }
}

function drawItems(transform: CoverTransform) {
  const now = performance.now();

  for (let index = state.items.length - 1; index >= 0; index -= 1) {
    drawItem(state.items[index], transform, now);
  }
}

function drawGlassShardLayer(transform: CoverTransform) {
  const now = performance.now();
  const visibleLayerCount = syncGlassShardLayerAppearance(now);

  for (let index = 0; index < visibleLayerCount; index += 1) {
    const layer = assets.glassShardLayers[index];
    const appearProgress = Math.min(
      1,
      Math.max(
        0,
        (now - glassShardAppearStartedAt[index]) / GLASS_SHARD_APPEAR_MS,
      ),
    );

    context.save();
    context.globalAlpha = easeOutCubic(appearProgress);
    context.drawImage(
      layer,
      transform.drawX,
      transform.drawY,
      transform.drawWidth,
      transform.drawHeight,
    );
    context.restore();
  }
}

function drawFishPile(transform: CoverTransform) {
  const point = edgeImagePoint(FISH_PILE_PROGRESS);
  const canvasPoint = imagePointToCanvas(point.x, point.y, transform);
  const baseScale = getFishPileBaseScale(transform);
  const centerX = canvasPoint.x + FISH_PILE_OFFSET.x * transform.scale;
  const centerY = canvasPoint.y + FISH_PILE_OFFSET.y * transform.scale;
  const now = performance.now();
  const visibleFishCount = syncFishPileAppearance(now);

  for (let index = 0; index < visibleFishCount; index += 1) {
    const fish = FISH_PILE_FISH[index];
    const appearProgress = Math.min(
      1,
      Math.max(0, (now - fishPileAppearStartedAt[index]) / FISH_PILE_APPEAR_MS),
    );
    const easedAppear = easeOutCubic(appearProgress);
    const width =
      FISH_PILE_ITEM_SIZE * baseScale * fish.scale * (0.72 + easedAppear * 0.28);
    const height = width;
    const sprite = fish.isGolden
      ? assets.itemSprites.fish.golden
      : assets.itemSprites.fish.normal;

    context.save();
    context.globalAlpha = easedAppear;
    context.translate(
      centerX + fish.x * transform.scale,
      centerY + fish.y * transform.scale,
    );
    context.rotate(fish.rotation);
    context.drawImage(
      sprite,
      -width / 2,
      -height / 2,
      width,
      height,
    );
    context.restore();
  }
}

function syncFishPileAppearance(now: number) {
  const targetCount = getFishPileCount();

  if (targetCount < fishPileVisibleCount) {
    fishPileVisibleCount = targetCount;
    fishPileAppearStartedAt = fishPileAppearStartedAt.slice(0, targetCount);
  }

  if (targetCount > fishPileVisibleCount) {
    for (let index = fishPileVisibleCount; index < targetCount; index += 1) {
      fishPileAppearStartedAt[index] = now;
    }

    fishPileVisibleCount = targetCount;
  }

  if (fishPileAppearStartedAt.length === 0) {
    fishPileAppearStartedAt[0] = Number.NEGATIVE_INFINITY;
  }

  return fishPileVisibleCount;
}

function getFishPileCount() {
  const rewardMilestones = getFloorRewardMilestones();

  return Math.min(
    FISH_PILE_FISH.length,
    1 + Math.floor(rewardMilestones / 2),
  );
}

function syncGlassShardLayerAppearance(now: number) {
  const targetCount = getGlassShardLayerCount();

  if (targetCount < glassShardVisibleCount) {
    glassShardVisibleCount = targetCount;
    glassShardAppearStartedAt = glassShardAppearStartedAt.slice(0, targetCount);
  }

  if (targetCount > glassShardVisibleCount) {
    for (let index = glassShardVisibleCount; index < targetCount; index += 1) {
      glassShardAppearStartedAt[index] = now;
    }

    glassShardVisibleCount = targetCount;
  }

  return glassShardVisibleCount;
}

function getGlassShardLayerCount() {
  const rewardMilestones = getFloorRewardMilestones();
  const shardStage = Math.ceil(rewardMilestones / 2);

  return Math.min(assets.glassShardLayers.length, shardStage);
}

function getFloorRewardMilestones() {
  return Math.floor(state.score / FLOOR_REWARD_SCORE_INTERVAL);
}

function getFishPileBaseScale(transform: CoverTransform) {
  return Math.max(1.12, Math.min(1.62, transform.scale * 1.38));
}

function drawItem(item: GameItem, transform: CoverTransform, now: number) {
  let progress = item.progress;
  let alpha = 1;
  let knockX = 0;
  let knockY = 0;
  let rotation = item.type === "fish" ? -0.18 : 0;
  let removeProgress = 0;

  if (item.removing) {
    const duration = getRemoveDuration(item);
    const t = Math.min(1, (now - item.removing.startedAt) / duration);
    const side = item.removing.direction === "left" ? -1 : 1;
    removeProgress = t;
    knockX = side * t * (item.type === "fish" ? 240 : 150);
    knockY = item.removing.direction === "left" ? t * 76 : -t * 28;
    rotation += side * t * 0.9;
    alpha = 1 - t;
  }

  const point = edgeImagePoint((progress - 1) / ITEM_SPACING_FACTOR);
  const canvasPoint = imagePointToCanvas(point.x, point.y, transform);
  const scale = Math.max(1.44, Math.min(2.16, transform.scale * 1.84));
  const sprite =
    assets.itemSprites[item.type][item.isGolden ? "golden" : "normal"];
  const baseWidth = (item.type === "fish" ? 128 : 82) * scale;
  const fishPileWidth =
    FISH_PILE_ITEM_SIZE * getFishPileBaseScale(transform) * FISH_PILE_TARGET_SCALE;
  const shrinkProgress =
    item.removing && item.type === "fish"
      ? Math.max(0, (removeProgress - 0.5) / 0.5)
      : 0;
  const shrinkScale =
    item.removing && item.type === "fish"
      ? 1 - easeOutCubic(shrinkProgress) * (1 - fishPileWidth / baseWidth)
      : 1;
  const width = baseWidth * shrinkScale;
  const height = width;

  context.save();
  context.globalAlpha = alpha;
  context.translate(
    canvasPoint.x + knockX * scale,
    canvasPoint.y + knockY * scale,
  );
  context.rotate(rotation);

  context.drawImage(sprite, -width / 2, -height / 2, width, height);

  context.restore();
}

function getRemoveDuration(item: GameItem) {
  return item.type === "fish" ? FISH_REMOVE_DURATION : REMOVE_DURATION;
}

function drawPunch(
  transform: CoverTransform,
  punch: PunchState,
  stageHeight: number,
) {
  const elapsed = performance.now() - punch.startedAt;
  const t = Math.min(1, elapsed / PUNCH_DURATION);
  const point = edgeImagePoint((punch.itemProgress - 1) / ITEM_SPACING_FACTOR);
  const canvasPoint = imagePointToCanvas(point.x, point.y, transform);
  const side = punch.direction === "left" ? -1 : 1;
  const width = 300 * transform.scale;
  const imageHeight = width * (assets.catPunch.height / assets.catPunch.width);
  const sweep = easeOutCubic(t);
  const pivotX = canvasPoint.x;
  const pivotY = stageHeight + 44 * transform.scale;
  const startRotation = side * -0.52;
  const endRotation = side * 1.92;
  const rotation = startRotation + (endRotation - startRotation) * sweep;
  const alpha = Math.min(1, t * 8, (1 - t) * 8);

  context.save();
  context.globalAlpha = Math.max(0, alpha);
  context.translate(pivotX, pivotY);
  context.rotate(rotation);
  if (punch.direction === "left") {
    context.scale(-1, 1);
  }
  context.drawImage(
    assets.catPunch,
    -width * 0.52,
    -imageHeight * 0.96,
    width,
    imageHeight,
  );
  context.restore();
}

function drawBadFlash(
  feedback: VisualFeedback,
  stageWidth: number,
  stageHeight: number,
) {
  const elapsed = performance.now() - feedback.startedAt;
  const t = Math.min(1, elapsed / 520);
  context.save();
  context.globalAlpha = Math.max(0, 0.34 * (1 - t));
  context.fillStyle = "#ff3d2f";
  context.fillRect(0, 0, stageWidth, stageHeight);
  context.restore();
}

function easeOutCubic(value: number) {
  return 1 - (1 - value) ** 3;
}

function frame(now: number) {
  update(now);
  draw();
  animationFrame = requestAnimationFrame(frame);
}

startButton.addEventListener("click", startGame);
showExplanationButton.addEventListener("click", () => {
  showExplanation();
});
closeExplanationButton.addEventListener("click", hideExplanation);
explanationPrevButton.addEventListener("click", () => {
  showExplanation(explanationPageIndex - 1);
});
explanationNextButton.addEventListener("click", () => {
  if (explanationPageIndex === explanationPages.length - 1) {
    hideExplanation();
    return;
  }

  showExplanation(explanationPageIndex + 1);
});
explanationOverlay.addEventListener("pointerdown", (event) => {
  if (event.target === explanationOverlay) {
    hideExplanation();
  }
});
soundToggleButton.addEventListener("pointerdown", (event) => {
  event.stopPropagation();
});
soundToggleButton.addEventListener("click", (event) => {
  event.stopPropagation();
  setSoundEnabled(!isSoundEnabled);
});
nicknameOpenButton.addEventListener("pointerdown", (event) => {
  event.stopPropagation();
});
nicknameOpenButton.addEventListener("click", (event) => {
  event.stopPropagation();
  showNicknameSettings();
});
closeNicknameButton.addEventListener("click", hideNicknameSettings);
nicknameOverlay.addEventListener("pointerdown", (event) => {
  if (event.target === nicknameOverlay) {
    hideNicknameSettings();
  }
});
quickRestartButton.addEventListener("pointerdown", (event) => {
  event.stopPropagation();
});
quickRestartButton.addEventListener("click", (event) => {
  event.stopPropagation();
  if (quickRestartButton.disabled) {
    return;
  }

  startGame();
});
mainRankingsButton.addEventListener("click", () => {
  void showFullRankings();
});
restartButton.addEventListener("click", startGame);
resultOverlay.addEventListener("pointerdown", blockResultInputDuringGuard, {
  capture: true,
});
resultOverlay.addEventListener("pointerup", blockResultInputDuringGuard, {
  capture: true,
});
resultOverlay.addEventListener("click", blockResultInputDuringGuard, {
  capture: true,
});
rankingNameInput.addEventListener("input", () => {
  const normalizedName = normalizeRankingNameInput(rankingNameInput.value);

  if (rankingNameInput.value !== normalizedName) {
    rankingNameInput.value = normalizedName;
  }
});
nicknameInput.addEventListener("input", () => {
  const normalizedName = normalizeRankingNameInput(nicknameInput.value);

  if (nicknameInput.value !== normalizedName) {
    nicknameInput.value = normalizedName;
  }
});
nicknameForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = normalizeRankingNameInput(nicknameInput.value);
  nicknameInput.value = name;

  if (!isValidRankingName(name)) {
    nicknameMessageNode.textContent = "SEX를 제외한 알파벳 3글자만 가능해요.";
    nicknameMessageNode.classList.add("is-error");
    return;
  }

  storeRankingName(name);
  rankingNameInput.value = name;
  nicknameMessageNode.textContent = `${name} 닉네임으로 저장했어요.`;
  nicknameMessageNode.classList.remove("is-error");
  syncNicknameButton();
  hideNicknameSettings();
});
rankingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = normalizeRankingNameInput(rankingNameInput.value);
  rankingNameInput.value = name;

  if (!isValidRankingName(name)) {
    rankingMessageNode.textContent =
      "닉네임은 SEX를 제외한 알파벳 3글자만 가능해요.";
    rankingMessageNode.classList.add("is-error");
    return;
  }

  rankingSubmitButton.disabled = true;
  rankingNameInput.disabled = true;
  rankingSubmitButton.textContent = "저장 중";
  rankingMessageNode.textContent = "랭킹을 저장하고 있어요.";
  rankingMessageNode.classList.remove("is-error");

  void submitRankingWithName(name, true);
});
fullRankingsButton.addEventListener("click", () => {
  void showFullRankings();
});
closeRankingsButton.addEventListener("click", () => {
  rankingsOverlay.hidden = true;
});
rankingsOverlay.addEventListener("pointerdown", (event) => {
  if (event.target === rankingsOverlay) {
    rankingsOverlay.hidden = true;
  }
});
window.addEventListener("pointerdown", startBgm, { once: true });
window.addEventListener("keydown", startBgm, { once: true });
stageWrap.addEventListener("pointerdown", (event) => {
  if (state.screen !== "playing") {
    return;
  }

  event.preventDefault();
  const bounds = stageWrap.getBoundingClientRect();
  const direction: Direction =
    event.clientX - bounds.left < bounds.width / 2 ? "left" : "right";
  handleAction(direction);
});

window.addEventListener("keydown", (event) => {
  const target = event.target;
  const isTextInput =
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement ||
    (target instanceof HTMLElement && target.isContentEditable);

  if (isTextInput) {
    return;
  }

  if (event.key === "a" || event.key === "A" || event.key === "ArrowLeft") {
    event.preventDefault();
    handleAction("left");
  }

  if (event.key === "d" || event.key === "D" || event.key === "ArrowRight") {
    event.preventDefault();
    handleAction("right");
  }

  if (
    (event.key === "Enter" || event.key === " ") &&
    state.screen !== "playing"
  ) {
    if (
      !explanationOverlay.hidden ||
      !nicknameOverlay.hidden ||
      !rankingsOverlay.hidden ||
      document.activeElement === nicknameInput ||
      document.activeElement === nicknameOpenButton ||
      document.activeElement === rankingNameInput ||
      document.activeElement === soundToggleButton ||
      document.activeElement === quickRestartButton
    ) {
      return;
    }

    event.preventDefault();
    startGame();
  }

  if (event.key === "Escape") {
    explanationOverlay.hidden = true;
    nicknameOverlay.hidden = true;
    rankingsOverlay.hidden = true;
  }
});

window.addEventListener("resize", handleResize);
setOverlayState();
syncHud();
syncSoundToggle();
syncNicknameButton();
renderExplanationPage();
installDebugApi();
startAnalyticsSession();
loadAssets()
  .then((loadedAssets) => {
    assets = loadedAssets;
    hasLoadedAssets = true;
    syncCanvasMetrics();
    startBgm();
    animationFrame = requestAnimationFrame(frame);
  })
  .catch((error: unknown) => {
    console.error(
      error instanceof Error ? error.message : "이미지를 불러오지 못했어요.",
    );
  });

window.addEventListener("pagehide", () => {
  trackPageHide(getPageHideAnalyticsStats());
  cancelAnimationFrame(animationFrame);
});
