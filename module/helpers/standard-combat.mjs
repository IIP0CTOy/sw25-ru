/**
 * Sword World 2.5 Standard Combat Tracker
 *
 * Adapted and integrated from the "Sword World Standard Combat" module
 * by NotAMonkeys (used with author's permission).
 */
import { L2 } from "./monstergen-i18n.mjs";

const SYSTEM_NS = "sw25";
const LEGACY_MODULE_ID = "sword-world-standard-combat";
const TRACKER_ID = "swsc-position-tracker";
const CONTROL_TOOL_ID = "swscTracker";
const CELL_PX = 55;

let positionBarElement = null;
let refreshFrame = null;
let lastPositionSignature = "";
let tickerMonitorActive = false;
let hudVisible = true;
let _registered = false;

const COLOR_SCHEMES = {
  classic: {
    muted: "#999da4",
    background: "rgba(25, 26, 29, 0.97)",
    border: "#414348",
    text: "#dedede",
    title: "#e4d3ad",
    ally: "#9dbbd4",
    enemy: "#d49a91",
    skirmish: "#96564e",
    gold: "#c6a96b",
  },
  midnight: {
    muted: "#91a6c5",
    background: "rgba(14, 20, 34, 0.97)",
    border: "#34445e",
    text: "#dce6f5",
    title: "#a9c8f2",
    ally: "#72b9ef",
    enemy: "#e58c9b",
    skirmish: "#526eaa",
    gold: "#8eaddb",
  },
  forest: {
    muted: "#9caf9e",
    background: "rgba(20, 29, 24, 0.97)",
    border: "#405348",
    text: "#dce5dc",
    title: "#c4d8a8",
    ally: "#91c5a0",
    enemy: "#d99b87",
    skirmish: "#587b55",
    gold: "#b4bd78",
  },
  crimson: {
    muted: "#bda5a8",
    background: "rgba(31, 19, 22, 0.97)",
    border: "#604047",
    text: "#eadfe0",
    title: "#e8b8b8",
    ally: "#a8c4d9",
    enemy: "#ef9999",
    skirmish: "#984b54",
    gold: "#d6a06d",
  },
  royal: {
    muted: "#aa9cbe",
    background: "rgba(26, 20, 39, 0.97)",
    border: "#514267",
    text: "#e5dff0",
    title: "#d2b7f0",
    ally: "#9cbbe8",
    enemy: "#df9bb7",
    skirmish: "#76548f",
    gold: "#d5b875",
  },
  desert: {
    muted: "#b9a98f",
    background: "rgba(39, 31, 24, 0.97)",
    border: "#675442",
    text: "#eee2ce",
    title: "#e8c995",
    ally: "#a6c4c7",
    enemy: "#d99b79",
    skirmish: "#936344",
    gold: "#d7b36e",
  },
  monochrome: {
    muted: "#a8a8a8",
    background: "rgba(20, 20, 20, 0.97)",
    border: "#505050",
    text: "#e0e0e0",
    title: "#ffffff",
    ally: "#c4cbd2",
    enemy: "#a0a0a0",
    skirmish: "#666666",
    gold: "#c0c0c0",
  },
};

const TRACKER_SETTINGS = {
  scColorScheme: { type: String, default: "classic" },
  scAlignment: { type: String, default: "center" },
  scVertical: { type: String, default: "bottom" },
  scOffsetX: { type: Number, default: 0 },
  scOffsetY: { type: Number, default: 84 },
  scFont: { type: String, default: "Signika" },
  scFontSize: { type: Number, default: 12 },
  scTitleSize: { type: Number, default: 13 },
  scUiScale: { type: Number, default: 100 },
  scCustomPos: { type: Object, default: null },
  scCustomWidth: { type: Number, default: 0 },
};

function esc(v) {
  return foundry.utils.escapeHTML(String(v ?? ""));
}

function getTrackerSetting(key) {
  try {
    return game.settings.get(SYSTEM_NS, key);
  } catch {
    return TRACKER_SETTINGS[key]?.default;
  }
}

export function isStandardCombatEnabled() {
  try {
    return Boolean(game.settings.get(SYSTEM_NS, "standardCombat"));
  } catch {
    return false;
  }
}

function isCombatStarted() {
  const combat = game.combat;
  if (!combat) return false;
  if (typeof combat.started === "boolean") return combat.started;
  return Number(combat.round || 0) > 0;
}

function isTrackerActive() {
  return isStandardCombatEnabled() && isCombatStarted();
}

function registerTrackerSettings() {
  game.settings.register(SYSTEM_NS, "standardCombat", {
    name: L2("Стандартный бой (трекер позиций)", "Standard Combat (position tracker)"),
    hint: L2(
      "Включает горизонтальный трекер позиций Standard Combat для всех игроков во время боя. Также переключается кнопкой в трекере боя.",
      "Enables the horizontal Standard Combat position tracker for all players during combat. Can also be toggled from the Combat Tracker."
    ),
    scope: "world",
    config: true,
    type: Boolean,
    default: false,
    onChange: () => {
      refreshCombatAvailability();
      ui.combat?.render();
    },
  });

  const defs = [
    {
      key: "scColorScheme",
      type: String,
      default: "classic",
      name: L2("Стандартный бой: цветовая схема", "Standard Combat: color scheme"),
      choices: {
        classic: L2("Классическая", "Classic"),
        midnight: L2("Полночь", "Midnight"),
        forest: L2("Лесная", "Forest"),
        crimson: L2("Багровая", "Crimson"),
        royal: L2("Королевская", "Royal"),
        desert: L2("Пустынная", "Desert"),
        monochrome: L2("Монохром", "Monochrome"),
      },
    },
    {
      key: "scAlignment",
      type: String,
      default: "center",
      name: L2("Стандартный бой: выравнивание", "Standard Combat: horizontal alignment"),
      choices: {
        left: L2("Слева", "Left"),
        center: L2("По центру", "Center"),
        right: L2("Справа", "Right"),
      },
    },
    {
      key: "scVertical",
      type: String,
      default: "bottom",
      name: L2("Стандартный бой: расположение", "Standard Combat: vertical placement"),
      choices: {
        bottom: L2("Снизу", "Bottom"),
        top: L2("Сверху", "Top"),
      },
    },
    {
      key: "scOffsetX",
      type: Number,
      default: 0,
      name: L2("Стандартный бой: сдвиг по X (px)", "Standard Combat: horizontal offset (px)"),
    },
    {
      key: "scOffsetY",
      type: Number,
      default: 84,
      name: L2("Стандартный бой: отступ по Y (px)", "Standard Combat: vertical offset (px)"),
    },
    {
      key: "scFont",
      type: String,
      default: "Signika",
      name: L2("Стандартный бой: шрифт", "Standard Combat: font family"),
      choices: {
        Signika: "Signika",
        Arial: "Arial",
        Roboto: "Roboto",
        Georgia: "Georgia",
        monospace: "Monospace",
        serif: "Serif",
      },
    },
    {
      key: "scFontSize",
      type: Number,
      default: 12,
      name: L2("Стандартный бой: размер шрифта", "Standard Combat: base font size"),
      choices: { 10: "10px", 11: "11px", 12: "12px", 13: "13px", 14: "14px", 15: "15px", 16: "16px" },
    },
    {
      key: "scTitleSize",
      type: Number,
      default: 13,
      name: L2("Стандартный бой: размер заголовка", "Standard Combat: title font size"),
      choices: { 11: "11px", 12: "12px", 13: "13px", 14: "14px", 15: "15px", 16: "16px", 18: "18px", 20: "20px" },
    },
    {
      key: "scUiScale",
      type: Number,
      default: 100,
      name: L2("Стандартный бой: масштаб панели (%)", "Standard Combat: UI scale (%)"),
      hint: L2("Масштаб всего трекера Standard Combat. 100% — стандартный размер.", "Resize the Standard Combat tracker. 100% is the normal size."),
      range: { min: 70, max: 140, step: 5 },
    },
  ];

  const defaultHint = L2("Настройка отображения трекера Standard Combat.", "Customize your Standard Combat tracker.");
  const posKeys = new Set(["scAlignment", "scVertical", "scOffsetX", "scOffsetY"]);
  for (const d of defs) {
    game.settings.register(SYSTEM_NS, d.key, {
      name: d.name,
      hint: d.hint || defaultHint,
      scope: "client",
      config: true,
      type: d.type,
      default: d.default,
      ...(d.choices ? { choices: d.choices } : {}),
      ...(d.range ? { range: d.range } : {}),
      onChange: async () => {
        if (posKeys.has(d.key) && getTrackerSetting("scCustomPos")) {
          await game.settings.set(SYSTEM_NS, "scCustomPos", null);
        }
        applyTrackerSettings();
      },
    });
  }

  game.settings.register(SYSTEM_NS, "scCustomPos", {
    scope: "client",
    config: false,
    type: Object,
    default: null,
  });

  game.settings.register(SYSTEM_NS, "scCustomWidth", {
    scope: "client",
    config: false,
    type: Number,
    default: 0,
  });
}

function getUiZoomFactor() {
  return Math.min(1.4, Math.max(0.7, (Number(getTrackerSetting("scUiScale")) || 100) / 100));
}

function applyTrackerSettings() {
  if (!positionBarElement) return;

  const css = positionBarElement.style;
  const selectedScheme = getTrackerSetting("scColorScheme") || "classic";
  const scheme = COLOR_SCHEMES[selectedScheme] || COLOR_SCHEMES.classic;

  css.setProperty("--swsc-bg", scheme.background);
  css.setProperty("--swsc-border", scheme.border);
  css.setProperty("--swsc-text", scheme.text);
  css.setProperty("--swsc-muted", scheme.muted || scheme.text);
  css.setProperty("--swsc-title", scheme.title);
  css.setProperty("--swsc-ally", scheme.ally);
  css.setProperty("--swsc-enemy", scheme.enemy);
  css.setProperty("--swsc-skirmish", scheme.skirmish);
  css.setProperty("--swsc-gold", scheme.gold);

  css.setProperty("--swsc-font-family", String(getTrackerSetting("scFont") || "Signika"));
  css.setProperty("--swsc-font-size", `${Number(getTrackerSetting("scFontSize")) || 12}px`);
  css.setProperty("--swsc-title-size", `${Number(getTrackerSetting("scTitleSize")) || 13}px`);

  const zoom = getUiZoomFactor();
  css.zoom = `${Math.round(zoom * 100)}%`;

  const customWidth = Number(getTrackerSetting("scCustomWidth")) || 0;
  const maxViewportWidth = Math.max(380, Math.floor((window.innerWidth - 24) / zoom));
  if (customWidth >= 380) {
    css.width = `${Math.min(maxViewportWidth, customWidth)}px`;
    css.maxWidth = "none";
  } else {
    const safeDefaultMax = Math.max(420, Math.min(920, Math.floor((window.innerWidth - 640) / zoom)));
    css.width = "fit-content";
    css.maxWidth = `${Math.min(maxViewportWidth, safeDefaultMax)}px`;
  }

  const customPos = getTrackerSetting("scCustomPos");
  if (customPos && Number.isFinite(customPos.left) && Number.isFinite(customPos.top)) {
    const rect = positionBarElement.getBoundingClientRect();
    const maxLeft = Math.max(0, (window.innerWidth - rect.width) / zoom);
    const maxTop = Math.max(0, (window.innerHeight - rect.height) / zoom);
    const left = Math.max(0, Math.min(maxLeft, Number(customPos.left)));
    const top = Math.max(0, Math.min(maxTop, Number(customPos.top)));
    css.left = `${left}px`;
    css.top = `${top}px`;
    css.right = "auto";
    css.bottom = "auto";
    css.transform = "none";
    return;
  }

  const alignment = getTrackerSetting("scAlignment");
  const offsetX = Number(getTrackerSetting("scOffsetX")) || 0;
  const offsetY = Math.max(0, Number(getTrackerSetting("scOffsetY")) || 0);

  css.left =
    alignment === "left"
      ? `calc(0% + ${offsetX}px)`
      : alignment === "right"
        ? `calc(100% - ${offsetX}px)`
        : `calc(50% + ${offsetX}px)`;
  css.right = "auto";
  css.transform =
    alignment === "left"
      ? "none"
      : alignment === "right"
        ? "translateX(-100%)"
        : "translateX(-50%)";

  const vertical = getTrackerSetting("scVertical");
  css.top = vertical === "top" ? `${offsetY}px` : "auto";
  css.bottom = vertical === "bottom" ? `${offsetY}px` : "auto";
}

function refreshSceneControls() {
  if (ui.controls?.initialize) {
    ui.controls.initialize();
  }
}

function tearDownHudDom() {
  stopLiveMonitor();
  if (refreshFrame !== null) {
    cancelAnimationFrame(refreshFrame);
    refreshFrame = null;
  }
  positionBarElement?.remove();
  positionBarElement = null;
  lastPositionSignature = "";
}

function refreshCombatAvailability() {
  if (!isTrackerActive() || !hudVisible) {
    tearDownHudDom();
  } else if (!positionBarElement || !positionBarElement.isConnected) {
    createPositionBar();
    startLiveMonitor();
  } else {
    lastPositionSignature = "";
    refreshPositionBar();
    startLiveMonitor();
  }
  refreshSceneControls();
}

function setHudVisible(enabled) {
  hudVisible = Boolean(enabled);
  refreshCombatAvailability();
}

function getBattlefieldConfig() {
  const scene = canvas.scene;
  if (!scene) return null;

  const dims = canvas.dimensions;
  const gridSize = Number(canvas.grid?.size || dims?.size || scene.grid?.size || 100);
  const sceneX = Number(dims?.sceneX ?? dims?.sceneRect?.x ?? 0);
  const sceneWidth = Number(dims?.sceneWidth || scene.width || dims?.width || scene.dimensions?.width || 4000);
  const sceneHeight = Number(dims?.sceneHeight || scene.height || dims?.height || scene.dimensions?.height || 3000);
  if (!gridSize || !sceneWidth) return null;

  const totalSquares = Math.max(1, Math.floor(sceneWidth / gridSize));
  const savedConfig =
    scene.getFlag(game.system.id, "battlefieldConfig") ??
    scene.flags?.[SYSTEM_NS]?.battlefieldConfig ??
    scene.flags?.[LEGACY_MODULE_ID]?.battlefieldConfig ??
    {};
  const metersPerSquare = Math.max(0.1, Number(savedConfig.metersPerSquare) || 3);

  return {
    gridSize,
    sceneX,
    sceneWidth,
    sceneHeight,
    totalSquares,
    metersPerSquare,
    totalMeters: totalSquares * metersPerSquare,
  };
}

function getLiveTokenCoordinates(token) {
  const doc = token.document || token;
  return {
    x: Number.isFinite(token.x) ? token.x : Number(doc.x || 0),
    y: Number.isFinite(token.y) ? token.y : Number(doc.y || 0),
  };
}

function getTokenPosition(token, config) {
  const doc = token.document || token;
  const live = getLiveTokenCoordinates(token);
  const tokenWidth = Number(doc.width || 1) * config.gridSize;
  const tokenCenterX = live.x - config.sceneX + tokenWidth / 2;
  const column = Math.round(tokenCenterX / config.gridSize - 0.5);
  const safeColumn = Math.max(0, Math.min(config.totalSquares - 1, column));

  return {
    column: safeColumn,
    meters: (safeColumn + 0.5) * config.metersPerSquare,
    x: live.x,
    y: live.y,
  };
}

function getTokenGridRange(token, config) {
  const doc = token.document || token;
  const position = getLiveTokenCoordinates(token);
  const left = position.x - config.sceneX;
  const right = left + Number(doc.width || 1) * config.gridSize;

  const firstColumn = Math.max(0, Math.floor(left / config.gridSize));
  const lastColumn = Math.min(
    config.totalSquares - 1,
    Math.max(firstColumn, Math.ceil(right / config.gridSize) - 1)
  );
  return { firstColumn, lastColumn };
}

function getTokenFaction(token) {
  const disposition = token.document?.disposition ?? token.disposition;
  if (disposition === CONST.TOKEN_DISPOSITIONS.FRIENDLY) return "friendly";
  if (disposition === CONST.TOKEN_DISPOSITIONS.HOSTILE) return "hostile";
  return "neutral";
}

function getRelevantTokens() {
  const tokens = canvas.tokens?.placeables || [];
  const combat = game.combat;
  const defeatedTokenIds = new Set();
  if (combat) {
    for (const c of combat.combatants) {
      if (c.isDefeated && c.tokenId) defeatedTokenIds.add(c.tokenId);
    }
  }
  return tokens.filter((token) => {
    const doc = token.document || token;
    if (doc.hidden) return false;
    if (doc.id && defeatedTokenIds.has(doc.id)) return false;
    return true;
  });
}

function getCombatantCounts(tokens) {
  let allies = 0;
  let enemies = 0;
  for (const token of tokens) {
    const faction = getTokenFaction(token);
    if (faction === "friendly") allies++;
    else if (faction === "hostile") enemies++;
  }
  return { allies, enemies };
}

function getSkirmishData(config, tokens) {
  const friendly = tokens.filter((token) => getTokenFaction(token) === "friendly");
  const hostile = tokens.filter((token) => getTokenFaction(token) === "hostile");

  const engagedPairs = [];
  const skirmishColumns = new Set();
  let allyRearPosition = null;
  let enemyRearPosition = null;

  for (const friend of friendly) {
    for (const enemy of hostile) {
      const friendRange = getTokenGridRange(friend, config);
      const enemyRange = getTokenGridRange(enemy, config);

      const firstColumn = Math.min(friendRange.firstColumn, enemyRange.firstColumn);
      const lastColumn = Math.max(friendRange.lastColumn, enemyRange.lastColumn);
      if (lastColumn - firstColumn + 1 > 3) continue;

      engagedPairs.push({ friend, enemy, firstColumn, lastColumn, friendRange, enemyRange });
      for (let column = firstColumn; column <= lastColumn; column++) {
        skirmishColumns.add(column);
      }

      const friendRear = friendRange.firstColumn * config.gridSize;
      const enemyRear = (enemyRange.lastColumn + 1) * config.gridSize;
      if (allyRearPosition === null || friendRear < allyRearPosition) allyRearPosition = friendRear;
      if (enemyRearPosition === null || enemyRear > enemyRearPosition) enemyRearPosition = enemyRear;
    }
  }

  return {
    active: engagedPairs.length > 0,
    columns: skirmishColumns,
    allyRearPosition,
    enemyRearPosition,
  };
}

function formatDistance(value) {
  return Number(value.toFixed(2)).toString();
}

function enableTrackerDragging(tracker) {
  const handles = tracker.querySelectorAll(".swsc-header, .swsc-footer");
  for (const handle of handles) {
    handle.addEventListener("pointerdown", (ev) => {
      if (ev.button !== 0) return;
      if (ev.target?.closest("button, a, input, select, textarea")) return;

      ev.preventDefault();
      const zoom = getUiZoomFactor();
      const rect = tracker.getBoundingClientRect();
      const startLeft = rect.left / zoom;
      const startTop = rect.top / zoom;
      const startX = ev.clientX;
      const startY = ev.clientY;
      let moved = false;

      tracker.style.left = `${startLeft}px`;
      tracker.style.top = `${startTop}px`;
      tracker.style.right = "auto";
      tracker.style.bottom = "auto";
      tracker.style.transform = "none";

      const onMove = (moveEv) => {
        const dx = (moveEv.clientX - startX) / zoom;
        const dy = (moveEv.clientY - startY) / zoom;
        if (!moved && Math.hypot(moveEv.clientX - startX, moveEv.clientY - startY) < 3) return;
        moved = true;
        tracker.classList.add("swsc-dragging");

        const curRect = tracker.getBoundingClientRect();
        const maxLeft = Math.max(0, (window.innerWidth - curRect.width) / zoom);
        const maxTop = Math.max(0, (window.innerHeight - curRect.height) / zoom);
        const nextLeft = Math.max(0, Math.min(maxLeft, startLeft + dx));
        const nextTop = Math.max(0, Math.min(maxTop, startTop + dy));
        tracker.style.left = `${nextLeft}px`;
        tracker.style.top = `${nextTop}px`;
      };

      const onUp = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);
        tracker.classList.remove("swsc-dragging");
        if (moved) {
          const left = Number.parseFloat(tracker.style.left);
          const top = Number.parseFloat(tracker.style.top);
          if (Number.isFinite(left) && Number.isFinite(top)) {
            game.settings.set(SYSTEM_NS, "scCustomPos", { left, top });
          }
        }
      };

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    });
  }

  tracker.querySelector(".swsc-header")?.addEventListener("dblclick", async (ev) => {
    if (ev.target?.closest("button, a, input, select, textarea")) return;
    await game.settings.set(SYSTEM_NS, "scCustomPos", null);
    applyTrackerSettings();
  });
}

async function adjustUiScale(delta) {
  const cur = Number(getTrackerSetting("scUiScale")) || 100;
  const next = Math.min(140, Math.max(70, Math.round((cur + delta) / 5) * 5));
  if (next === cur) return;
  await game.settings.set(SYSTEM_NS, "scUiScale", next);
}

function enableTrackerResizing(tracker) {
  const MIN_WIDTH = 380;
  const handles = tracker.querySelectorAll(".swsc-resize-edge, .swsc-resize-corner");

  for (const handle of handles) {
    handle.addEventListener("pointerdown", (ev) => {
      if (ev.button !== 0) return;
      ev.preventDefault();
      ev.stopPropagation();

      const side = handle.dataset.resize || "right";
      const zoom = getUiZoomFactor();
      const rect = tracker.getBoundingClientRect();
      const startLeft = rect.left / zoom;
      const startTop = rect.top / zoom;
      const startWidth = rect.width / zoom;
      const startRight = startLeft + startWidth;
      const startX = ev.clientX;
      let resized = false;

      tracker.style.left = `${startLeft}px`;
      tracker.style.top = `${startTop}px`;
      tracker.style.right = "auto";
      tracker.style.bottom = "auto";
      tracker.style.transform = "none";
      tracker.style.maxWidth = "none";
      tracker.style.width = `${startWidth}px`;
      tracker.classList.add("swsc-resizing");

      const maxViewportWidth = Math.max(MIN_WIDTH, (window.innerWidth - 20) / zoom);

      const onMove = (moveEv) => {
        const dx = (moveEv.clientX - startX) / zoom;
        if (Math.abs(moveEv.clientX - startX) >= 2) resized = true;

        if (side === "left") {
          const maxLeft = Math.max(0, startRight - MIN_WIDTH);
          const nextLeft = Math.max(0, Math.min(maxLeft, startLeft + dx));
          const nextWidth = Math.max(MIN_WIDTH, Math.min(maxViewportWidth, startRight - nextLeft));
          tracker.style.left = `${startRight - nextWidth}px`;
          tracker.style.width = `${nextWidth}px`;
        } else {
          const maxRightWidth = Math.max(MIN_WIDTH, window.innerWidth / zoom - startLeft - 10);
          const nextWidth = Math.max(MIN_WIDTH, Math.min(maxViewportWidth, maxRightWidth, startWidth + dx));
          tracker.style.width = `${nextWidth}px`;
        }
      };

      const onUp = async () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);
        tracker.classList.remove("swsc-resizing");
        if (!resized) return;

        const width = Math.round(tracker.getBoundingClientRect().width / zoom);
        await game.settings.set(SYSTEM_NS, "scCustomWidth", Math.max(MIN_WIDTH, width));
        if (side === "left" || getTrackerSetting("scCustomPos")) {
          const left = Number.parseFloat(tracker.style.left);
          const top = Number.parseFloat(tracker.style.top);
          if (Number.isFinite(left) && Number.isFinite(top)) {
            await game.settings.set(SYSTEM_NS, "scCustomPos", { left, top });
          }
        }
      };

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    });

    handle.addEventListener("dblclick", async (ev) => {
      ev.stopPropagation();
      await game.settings.set(SYSTEM_NS, "scCustomWidth", 0);
      applyTrackerSettings();
    });
  }
}

function scrollToActiveTokens(tracker) {
  const scroller = tracker.querySelector(".swsc-ruler-scroll");
  const ruler = tracker.querySelector(".swsc-ruler");
  if (!scroller || !ruler || scroller.scrollWidth <= scroller.clientWidth) return;

  const occupied = [...ruler.querySelectorAll(".swsc-position")].filter((el) =>
    el.querySelector(".swsc-token")
  );
  if (!occupied.length) {
    scroller.scrollLeft = Math.max(0, (scroller.scrollWidth - scroller.clientWidth) / 2);
    return;
  }

  const first = occupied[0];
  const last = occupied[occupied.length - 1];
  const centerX = (first.offsetLeft + last.offsetLeft + last.offsetWidth) / 2;
  scroller.scrollLeft = Math.max(0, centerX - scroller.clientWidth / 2);
}

function createPositionBar() {
  if (!isTrackerActive() || !hudVisible) return;

  positionBarElement?.remove();

  const tracker = document.createElement("div");
  tracker.id = TRACKER_ID;

  const configButtonHtml = game.user.isGM
    ? `<button class="swsc-config-button" type="button" title="${esc(L2("Настроить поле боя", "Configure Battlefield"))}"><i class="fa-solid fa-sliders"></i> <span>${esc(L2("Поле", "Field"))}</span></button>`
    : "";

  const scaleControlsHtml = `
    <div class="swsc-scale-group">
      <button class="swsc-scale-button" data-delta="-10" type="button" title="${esc(L2("Уменьшить масштаб", "Zoom out"))}">−</button>
      <button class="swsc-scale-button" data-delta="10" type="button" title="${esc(L2("Увеличить масштаб", "Zoom in"))}">+</button>
    </div>
  `;

  const dragHint = esc(
    L2(
      "Перетащите за шапку; тяните край для сжатия/расширения (двойной клик — сброс)",
      "Drag header to move; drag edges to resize width (double-click to reset)"
    )
  );
  const resizeHint = esc(L2("Потяните, чтобы сжать или расширить (двойной клик — сброс)", "Drag to resize width (double-click to reset)"));

  tracker.innerHTML = `
    <div class="swsc-header" title="${dragHint}">
      <div class="swsc-header-left">
        ${configButtonHtml}
        ${scaleControlsHtml}
      </div>
      <div class="swsc-title">${esc(L2("Стандартный бой", "Standard Combat"))}</div>
      <div class="swsc-status">${esc(L2("Нет схватки", "No Skirmish"))}</div>
    </div>
    <div class="swsc-ruler-scroll">
      <div class="swsc-ruler"></div>
    </div>
    <div class="swsc-footer"></div>
    <div class="swsc-resize-edge swsc-resize-left" data-resize="left" title="${resizeHint}"></div>
    <div class="swsc-resize-edge swsc-resize-right" data-resize="right" title="${resizeHint}"></div>
    <div class="swsc-resize-corner" data-resize="corner" title="${resizeHint}"></div>
  `;

  document.body.appendChild(tracker);

  tracker.querySelector(".swsc-config-button")?.addEventListener("click", openBattlefieldConfig);
  for (const btn of tracker.querySelectorAll(".swsc-scale-button")) {
    btn.addEventListener("click", () => adjustUiScale(Number(btn.dataset.delta) || 0));
  }
  enableTrackerDragging(tracker);
  enableTrackerResizing(tracker);

  positionBarElement = tracker;
  applyTrackerSettings();
  refreshPositionBar();
  applyTrackerSettings();
  scrollToActiveTokens(tracker);
}

function refreshPositionBar() {
  if (!hudVisible || !isTrackerActive()) return;
  if (!canvas.scene || !canvas.tokens) return;

  if (!positionBarElement || !positionBarElement.isConnected) {
    createPositionBar();
    return;
  }

  const config = getBattlefieldConfig();
  if (!config) return;

  const ruler = positionBarElement.querySelector(".swsc-ruler");
  const status = positionBarElement.querySelector(".swsc-status");
  const footer = positionBarElement.querySelector(".swsc-footer");
  if (!ruler || !status || !footer) return;

  ruler.innerHTML = "";

  const tokens = getRelevantTokens();
  const skirmish = getSkirmishData(config, tokens);
  const counts = getCombatantCounts(tokens);
  const unit = L2("м", "m");

  for (let column = 0; column < config.totalSquares; column++) {
    const cell = document.createElement("div");
    cell.className = "swsc-position";
    cell.dataset.column = String(column);
    if (skirmish.columns.has(column)) cell.classList.add("swsc-skirmish-zone");

    const startDistance = column * config.metersPerSquare;
    const endDistance = (column + 1) * config.metersPerSquare;

    cell.innerHTML = `
      <div class="swsc-distance">${formatDistance(startDistance)}–${formatDistance(endDistance)}${esc(unit)}</div>
      <div class="swsc-occupants"></div>
    `;

    const occupants = cell.querySelector(".swsc-occupants");
    for (const token of tokens) {
      const position = getTokenPosition(token, config);
      if (position.column !== column) continue;

      const tokenElement = document.createElement("div");
      const faction = getTokenFaction(token);
      tokenElement.className = `swsc-token swsc-${faction}`;

      const tokenName = token.document?.name || token.name || "Token";
      tokenElement.textContent = tokenName;
      tokenElement.title = tokenName;
      occupants.appendChild(tokenElement);
    }

    ruler.appendChild(cell);
  }

  const centerMarker = document.createElement("div");
  centerMarker.className = "swsc-center-marker";
  centerMarker.style.left = `${(config.totalSquares * CELL_PX) / 2}px`;
  ruler.appendChild(centerMarker);

  if (skirmish.active) {
    const allyLabel = document.createElement("div");
    allyLabel.className = "swsc-zone-label swsc-ally-rear-guard";
    allyLabel.textContent = L2("Тыл союзников", "Ally Rear Guard");
    allyLabel.style.left = `${Math.max(0, (skirmish.allyRearPosition / config.gridSize) * CELL_PX)}px`;
    ruler.appendChild(allyLabel);

    const enemyLabel = document.createElement("div");
    enemyLabel.className = "swsc-zone-label swsc-enemy-rear-guard";
    enemyLabel.textContent = L2("Тыл врагов", "Enemy Rear Guard");
    enemyLabel.style.left = `${Math.min(config.totalSquares * CELL_PX, (skirmish.enemyRearPosition / config.gridSize) * CELL_PX)}px`;
    ruler.appendChild(enemyLabel);
  }

  status.textContent = skirmish.active ? L2("Схватка!", "Skirmish!") : L2("Нет схватки", "No Skirmish");
  status.classList.toggle("swsc-skirmish", skirmish.active);

  footer.innerHTML = `
    <span class="swsc-ally-count">${esc(L2("Союзники", "Allies"))}: ${counts.allies}</span>
    <span class="swsc-count-divider">|</span>
    <span class="swsc-enemy-count">${esc(L2("Враги", "Enemies"))}: ${counts.enemies}</span>
  `;
}

async function openBattlefieldConfig() {
  if (!game.user.isGM || !isTrackerActive() || !hudVisible) return;

  const config = getBattlefieldConfig();
  if (!config) {
    ui.notifications.warn(L2("Не удалось прочитать размеры текущей сцены.", "The current scene dimensions could not be read."));
    return;
  }

  const unit = esc(L2("м", "m"));
  const content = `
    <form class="swsc-config-form">
      <p>${esc(L2("Параметры определены по текущей сцене:", "The following values were detected from the current Foundry scene."))}</p>
      <div class="swsc-config-preview">
        <div><strong>${esc(L2("Ширина сцены", "Scene width"))}:</strong> ${config.sceneWidth}px</div>
        <div><strong>${esc(L2("Высота сцены", "Scene height"))}:</strong> ${config.sceneHeight}px</div>
        <div><strong>${esc(L2("Размер клетки", "Grid size"))}:</strong> ${config.gridSize}px</div>
        <div><strong>${esc(L2("Клеток по горизонтали", "Horizontal squares"))}:</strong> ${config.totalSquares}</div>
        <div><strong>${esc(L2("Общая длина поля боя", "Total battlefield length"))}:</strong> ${formatDistance(config.totalMeters)}${unit}</div>
      </div>
      <div class="form-group">
        <label for="swsc-meters-per-square">${esc(L2("Метров на клетку", "Meters per square"))}</label>
        <input id="swsc-meters-per-square" name="metersPerSquare" type="number" min="0.1" step="0.1" value="${config.metersPerSquare}" required />
      </div>
      <p class="notes">${esc(L2("Схватка возникает, когда обе стороны занимают диапазон не более 3 горизонтальных клеток.", "A skirmish requires both sides to occupy a total span of three horizontal grid squares or fewer."))}</p>
    </form>
  `;

  const metersPerSquare = await foundry.applications.api.DialogV2.wait({
    classes: ["sw25-sc-dialog"],
    position: { width: 420 },
    window: { title: L2("Настройка поля боя", "Configure Battlefield") },
    content,
    buttons: [
      {
        action: "save",
        label: L2("Сохранить", "Save Configuration"),
        default: true,
        callback: (_ev, btn) => Number(btn.form?.querySelector('input[name="metersPerSquare"]')?.value),
      },
      {
        action: "cancel",
        label: L2("Отмена", "Cancel"),
      },
    ],
    rejectClose: false,
  });

  if (metersPerSquare === undefined || metersPerSquare === null || metersPerSquare === "cancel") return;
  if (!Number.isFinite(metersPerSquare) || metersPerSquare <= 0) {
    ui.notifications.warn(L2("Введите корректную дистанцию больше нуля.", "Enter a valid distance greater than zero."));
    return;
  }

  await canvas.scene.setFlag(game.system.id, "battlefieldConfig", { metersPerSquare });
  lastPositionSignature = "";
  refreshPositionBar();
  ui.notifications.info(L2("Настройки поля боя сохранены.", "Battlefield configuration saved."));
}

function getPositionSignature() {
  const tokens = getRelevantTokens();
  return tokens
    .map((token) => {
      const doc = token.document || token;
      const position = getLiveTokenCoordinates(token);
      return [
        doc.id,
        position.x.toFixed(2),
        position.y.toFixed(2),
        doc.width,
        doc.height,
        doc.disposition,
        doc.name,
      ].join(":");
    })
    .join("|");
}

function monitorTokenPositions() {
  if (!hudVisible || !isTrackerActive()) return;
  if (!canvas.scene || !canvas.tokens) return;

  const currentSignature = getPositionSignature();
  if (currentSignature === lastPositionSignature) return;

  lastPositionSignature = currentSignature;
  schedulePositionRefresh();
}

function schedulePositionRefresh() {
  if (!hudVisible || !isTrackerActive()) return;
  if (refreshFrame !== null) return;

  refreshFrame = requestAnimationFrame(() => {
    refreshFrame = null;
    if (!hudVisible || !isTrackerActive()) return;
    refreshPositionBar();
  });
}

function startLiveMonitor() {
  stopLiveMonitor();
  if (!hudVisible || !isTrackerActive()) return;

  const ticker = canvas.app?.ticker;
  if (!ticker) return;

  lastPositionSignature = getPositionSignature();
  ticker.add(monitorTokenPositions);
  tickerMonitorActive = true;
}

function stopLiveMonitor() {
  if (tickerMonitorActive && canvas.app?.ticker) {
    canvas.app.ticker.remove(monitorTokenPositions);
  }
  tickerMonitorActive = false;
}

/**
 * Compact bar in Foundry's Combat Tracker letting the GM toggle Standard Combat
 * on or off for the whole table at any time.
 */
export function renderStandardCombatBar(root) {
  root.querySelector(".sw25-standard-bar")?.remove();
  const on = isStandardCombatEnabled();
  const gm = game.user.isGM;
  if (!on && !gm) return;

  const bar = document.createElement("div");
  bar.className = "sw25-standard-bar";
  bar.style.cssText =
    "display:flex;gap:6px;align-items:center;flex-wrap:wrap;padding:4px 6px;margin:2px 0;border-radius:4px;background:rgba(0,0,0,.25)";

  const status = on
    ? L2("Стандартный бой включён", "Standard Combat is on")
    : L2("Стандартный бой выключен", "Standard Combat is off");
  const color = on ? "color:#9ae6b4" : "";

  bar.innerHTML = `<i class="fas fa-swords"></i><b style="flex:1;${color}">${esc(status)}</b>`;

  if (gm) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.style.cssText = "flex:0 0 auto;width:auto;line-height:1.6;padding:0 8px";
    btn.innerHTML = on
      ? `<i class="fa-solid fa-toggle-off"></i> ${esc(L2("Выключить", "Turn off"))}`
      : `<i class="fa-solid fa-toggle-on"></i> ${esc(L2("Включить", "Turn on"))}`;
    btn.addEventListener("click", async (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      await game.settings.set(SYSTEM_NS, "standardCombat", !on);
    });
    bar.append(btn);
  }

  const sideBarEl = root.querySelector(".sw25-side-bar");
  const anchor = root.querySelector("ol.combat-tracker, .combat-tracker, #combat-tracker");
  if (sideBarEl) sideBarEl.after(bar);
  else if (anchor) anchor.before(bar);
  else root.prepend(bar);
}

export function registerStandardCombat() {
  if (_registered) return;
  _registered = true;

  registerTrackerSettings();

  Hooks.on("getSceneControlButtons", (controls) => {
    if (!isTrackerActive()) return;

    const tool = {
      name: CONTROL_TOOL_ID,
      title: L2("Показать/скрыть трекер Standard Combat", "Toggle Standard Combat HUD"),
      icon: "fas fa-swords",
      button: true,
      toggle: true,
      active: hudVisible,
      onChange: (_event, active) => setHudVisible(active),
    };

    if (!Array.isArray(controls) && controls.tokens?.tools) {
      controls.tokens.tools[CONTROL_TOOL_ID] = tool;
      return;
    }

    if (Array.isArray(controls)) {
      const tokenControls = controls.find((c) => c.name === "token");
      if (!tokenControls) return;
      tokenControls.tools ||= [];
      const existingIndex = tokenControls.tools.findIndex((t) => t.name === CONTROL_TOOL_ID);
      if (existingIndex >= 0) tokenControls.tools[existingIndex] = tool;
      else tokenControls.tools.push(tool);
    }
  });

  Hooks.once("ready", () => {
    refreshCombatAvailability();
  });

  Hooks.on("canvasReady", () => {
    refreshCombatAvailability();
  });

  Hooks.on("canvasTearDown", () => {
    tearDownHudDom();
  });

  Hooks.on("createCombat", refreshCombatAvailability);
  Hooks.on("deleteCombat", refreshCombatAvailability);
  Hooks.on("updateCombat", refreshCombatAvailability);

  for (const hookName of ["createCombatant", "deleteCombatant", "updateCombatant", "createToken", "deleteToken", "updateToken"]) {
    Hooks.on(hookName, () => {
      lastPositionSignature = "";
      schedulePositionRefresh();
    });
  }

  Hooks.on("updateScene", (scene) => {
    if (scene.id === canvas.scene?.id) {
      lastPositionSignature = "";
      schedulePositionRefresh();
    }
  });

  window.addEventListener("resize", () => applyTrackerSettings());
}
