/*
 * Sword World 2.5 Plus (sw25-ru)
 * Built-in per-character colour themes for New, Compact, and Classic character sheets
 * (presets adapted from sw25-character-themes by NotAMonkey, integrated with permission).
 */
import { L2 } from "./monstergen-i18n.mjs";

const EXT_MODULE_ID = "sw25-character-themes";

/** Untouched template.json default (classic beige) — keeps Steel & Brass on .sw25n unless explicitly chosen. */
const TEMPLATE_DEFAULT = {
  main: { bg: "#f4ecd9", text: "#3c1913" },
  sub: { bg: "#fbf7ec", text: "#241f19" },
};

export const THEMES = {
  parchment: {
    label: ["Классический пергамент", "Classic Parchment"],
    main: { bg: "#efe6d8", text: "#241b14" },
    sub: { bg: "#f7f3e8", text: "#29231b" },
  },
  midnight: {
    label: ["Полночь", "Midnight"],
    main: { bg: "#202b3b", text: "#f1f4fa" },
    sub: { bg: "#121a27", text: "#e2e8f0" },
  },
  forest: {
    label: ["Зачарованный лес", "Enchanted Forest"],
    main: { bg: "#315747", text: "#f2f7ed" },
    sub: { bg: "#e8f0e5", text: "#20382c" },
  },
  ocean: {
    label: ["Глубокий океан", "Deep Ocean"],
    main: { bg: "#24516a", text: "#f0f8ff" },
    sub: { bg: "#e6f1f5", text: "#183746" },
  },
  crimson: {
    label: ["Багрянец и слоновая кость", "Crimson & Ivory"],
    main: { bg: "#762f3b", text: "#fff4e9" },
    sub: { bg: "#f6e9e4", text: "#45232a" },
  },
  royal: {
    label: ["Королевский аметист", "Royal Amethyst"],
    main: { bg: "#51416f", text: "#faf5ff" },
    sub: { bg: "#eee8f5", text: "#302342" },
  },
  rose: {
    label: ["Розовый сад", "Rose Garden"],
    main: { bg: "#a45f70", text: "#fff8f5" },
    sub: { bg: "#f7e9ec", text: "#4b2933" },
  },
  slate: {
    label: ["Серебристый сланец", "Silver Slate"],
    main: { bg: "#424b57", text: "#f5f7fa" },
    sub: { bg: "#e9edf1", text: "#252d36" },
  },
  gold: {
    label: ["Античное золото", "Antique Gold"],
    main: { bg: "#80612b", text: "#fff8e8" },
    sub: { bg: "#f4edda", text: "#403016" },
  },
};

const CUSTOM_CSS_PROPS = [
  "--main-bg-color",
  "--main-text-color",
  "--sub-bg-color",
  "--sub-text-color",
  "--background-color",
  "--base-text-color",
  "--sw-steel-1",
  "--sw-steel-2",
  "--sw-steel-3",
  "--sw-pale",
  "--sw-mute",
  "--sw-brass",
  "--sw-brass-hi",
  "--sw-brass-ink",
  "--sw-brass-mid",
  "--sw-brass-fade",
  "--sw-brass-sub",
  "--sw-portrait-hi",
  "--sw-vellum",
  "--sw-vellum-2",
  "--sw-vellum-line",
  "--sw-ink",
  "--sw-ink-soft",
  "--sw-well",
  "--sw-ctl",
  "--sw-ctl-line",
  "--sw-field-bg",
  "--sw-surface-tint",
];

const esc = (s) => foundry.utils.escapeHTML(String(s ?? ""));

function validHex(value) {
  const v = String(value ?? "").trim();
  return /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : null;
}

function rgb(hex) {
  const h = validHex(hex);
  if (!h) return null;
  return {
    r: parseInt(h.slice(1, 3), 16),
    g: parseInt(h.slice(3, 5), 16),
    b: parseInt(h.slice(5, 7), 16),
  };
}

function rgbaChannels(hex) {
  const c = rgb(hex);
  return c ? `${c.r}, ${c.g}, ${c.b}` : "20, 36, 43";
}

function luminance(hex) {
  const c = rgb(hex);
  if (!c) return 0.5;
  return (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255;
}

function mix(a, b, amount) {
  const x = rgb(a);
  const y = rgb(b);
  if (!x || !y) return a;
  const ch = (k) => Math.round(x[k] * (1 - amount) + y[k] * amount).toString(16).padStart(2, "0");
  return `#${ch("r")}${ch("g")}${ch("b")}`;
}

function samePalette(a, b) {
  return ["main", "sub"].every((part) =>
    ["bg", "text"].every((kind) => validHex(a?.[part]?.[kind]) === validHex(b?.[part]?.[kind]))
  );
}

function worldDefaultTheme() {
  try {
    const v = game.settings.get("sw25", "defaultCharacterTheme");
    return v && (v === "default" || THEMES[v]) ? v : "default";
  } catch {
    return "default";
  }
}

/**
 * Determine which theme key applies to `actor`:
 * - "default": Steel & Brass on .sw25n (no CSS override)
 * - one of THEMES keys
 * - "custom": user-modified system.color pickers
 */
export function resolveActorThemeKey(actor) {
  const color = actor?.system?.color ?? {};
  const flag = actor?.flags?.sw25?.theme;

  if (flag === "default") {
    return samePalette(color, TEMPLATE_DEFAULT) ? "default" : "custom";
  }
  if (flag && THEMES[flag] && samePalette(color, THEMES[flag])) return flag;
  for (const [key, theme] of Object.entries(THEMES)) {
    if (samePalette(color, theme)) return key;
  }
  if (samePalette(color, TEMPLATE_DEFAULT)) return worldDefaultTheme();
  const hasAll = validHex(color?.main?.bg) && validHex(color?.main?.text) && validHex(color?.sub?.bg) && validHex(color?.sub?.text);
  return hasAll ? "custom" : worldDefaultTheme();
}

export async function saveActorThemeKey(actor, key) {
  if (!actor || key === "custom") return;
  const pal = key === "default" ? TEMPLATE_DEFAULT : THEMES[key];
  if (!pal) return;
  await actor.update({
    "flags.sw25.theme": key,
    "system.color.main.bg": pal.main.bg,
    "system.color.main.text": pal.main.text,
    "system.color.sub.bg": pal.sub.bg,
    "system.color.sub.text": pal.sub.text,
  });
}

export function applyActorTheme(app) {
  const actor = app?.actor ?? app?.document;
  const element = app?.element?.[0] ?? app?.element;
  const root = element?.matches?.(".sw25pc, .sw25n")
    ? element
    : element?.querySelector?.(".sw25pc.sw25n, .sw25pc, .sw25n");
  if (!actor || actor.type !== "character" || !root) return;

  const key = resolveActorThemeKey(actor);
  const style = root.style;

  if (key === "default" && root.classList.contains("sw25n")) {
    for (const p of CUSTOM_CSS_PROPS) style.removeProperty(p);
    delete root.dataset.sw25Theme;
    return;
  }

  const c = THEMES[key] ?? actor.system?.color;
  const mainBg = validHex(c?.main?.bg);
  const mainText = validHex(c?.main?.text);
  const subBg = validHex(c?.sub?.bg);
  const subText = validHex(c?.sub?.text);
  if (!mainBg || !mainText || !subBg || !subText) return;

  root.dataset.sw25Theme = key;
  style.setProperty("--main-bg-color", rgbaChannels(mainBg));
  style.setProperty("--main-text-color", rgbaChannels(mainText));
  style.setProperty("--sub-bg-color", rgbaChannels(subBg));
  style.setProperty("--sub-text-color", rgbaChannels(subText));
  style.setProperty("--background-color", subBg);
  style.setProperty("--base-text-color", subText);

  if (root.classList.contains("sw25n")) {
    const darkMain = luminance(mainBg) < 0.5;
    const darkSub = luminance(subBg) < 0.45;
    const brass = mix(mainBg, mainText, darkMain ? 0.72 : 0.18);
    const brassInk = luminance(brass) > 0.5 ? (darkMain ? mainBg : mainText) : "#ffffff";
    const brassMid = mix(brass, mainBg, 0.42);
    const midRgb = rgbaChannels(brassMid);

    style.setProperty("--sw-steel-1", mainBg);
    style.setProperty("--sw-steel-2", darkMain ? mix(mainBg, "#000000", 0.42) : mix(mainBg, mainText, 0.14));
    style.setProperty("--sw-steel-3", darkMain ? mix(mainBg, mainText, 0.16) : mix(mainBg, mainText, 0.78));
    style.setProperty("--sw-pale", darkMain ? mainText : mainBg);
    style.setProperty("--sw-mute", mix(mainText, mainBg, 0.36));
    style.setProperty("--sw-well", darkMain ? mix(mainBg, "#000000", 0.52) : mix(mainBg, mainText, 0.82));
    style.setProperty("--sw-ctl", darkMain ? mix(mainBg, mainText, 0.12) : mix(mainBg, mainText, 0.72));
    style.setProperty("--sw-ctl-line", mix(mainBg, mainText, 0.38));
    style.setProperty("--sw-portrait-hi", mix(mainBg, mainText, 0.25));

    style.setProperty("--sw-brass", brass);
    style.setProperty("--sw-brass-hi", darkMain ? mainText : mix(brass, "#ffffff", 0.55));
    style.setProperty("--sw-brass-ink", brassInk);
    style.setProperty("--sw-brass-mid", brassMid);
    style.setProperty("--sw-brass-fade", `rgba(${midRgb}, 0.18)`);
    style.setProperty("--sw-brass-sub", mix(brassInk, brass, 0.18));

    style.setProperty("--sw-vellum", subBg);
    style.setProperty("--sw-vellum-2", mix(subBg, subText, darkSub ? 0.10 : 0.08));
    style.setProperty("--sw-vellum-line", mix(subBg, subText, 0.28));
    style.setProperty("--sw-ink", subText);
    style.setProperty("--sw-ink-soft", mix(subText, subBg, 0.34));
    style.setProperty("--sw-field-bg", darkSub ? mix(subBg, subText, 0.10) : mix(subBg, "#ffffff", 0.68));
    style.setProperty("--sw-surface-tint", darkSub ? mix(subBg, subText, 0.06) : "rgba(255, 255, 255, 0.35)");
  }
}

function syncColorInputs(root, palette) {
  const fields = {
    "system.color.main.bg": palette.main.bg,
    "system.color.main.text": palette.main.text,
    "system.color.sub.bg": palette.sub.bg,
    "system.color.sub.text": palette.sub.text,
  };
  for (const [name, value] of Object.entries(fields)) {
    const input = root.querySelector(`input[name="${name}"]`);
    if (input) input.value = value;
  }
}

function swatchesFor(key, actor) {
  if (key === "default") return ["#234a59", "#d2a94e", "#e6ece8", "#14242b"];
  const pal = THEMES[key] ?? actor?.system?.color;
  const list = [pal?.main?.bg, pal?.main?.text, pal?.sub?.bg, pal?.sub?.text].map(validHex).filter(Boolean);
  return list.length === 4 ? list : ["#234a59", "#d2a94e", "#e6ece8", "#14242b"];
}

function rerenderCharacterSheets() {
  for (const app of Object.values(ui.windows ?? {})) {
    const a = app?.actor ?? app?.document;
    if (a?.type === "character") app.render(false);
  }
}

/** 1-click Palette Dialog opened from the "Theme" button in the character sheet title bar. */
export async function openThemeDialog(actor) {
  const DialogV2 = foundry.applications?.api?.DialogV2;
  if (!DialogV2 || !actor || actor.type !== "character" || !actor.isOwner) return;

  const curKey = resolveActorThemeKey(actor);
  const curColor = actor.system?.color ?? TEMPLATE_DEFAULT;
  const allEntries = [
    ["default", { label: ["Сталь и латунь (по умолчанию)", "Steel & Brass (Default)"] }],
    ...Object.entries(THEMES),
  ];

  const rowsHtml = allEntries.map(([k, t]) => {
    const sw = swatchesFor(k, actor).map((h) => `<span style="width:16px;height:16px;border-radius:3px;border:1px solid #8886;background:${h};display:inline-block"></span>`).join("");
    const active = curKey === k;
    return `<button type="button" class="sw25-th-pick${active ? " active" : ""}" data-theme="${k}" style="display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;padding:5px 8px;text-align:left;${active ? "outline:2px solid #d2a94e;font-weight:700" : ""}">
      <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(L2(t.label[0], t.label[1]))}</span>
      <span style="display:inline-flex;gap:3px;flex:0 0 auto">${sw}</span>
    </button>`;
  }).join("");

  const content = `<div class="sw25-themedlg" style="min-width:400px">
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:10px">${rowsHtml}</div>
    <fieldset style="padding:6px 8px;border:1px solid #8886;border-radius:6px">
      <legend style="font-size:12px;font-weight:700;padding:0 4px">${esc(L2("Свои цвета (ручная настройка)", "Custom colours"))}</legend>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:12px">
        <label style="display:flex;align-items:center;gap:6px"><input type="color" class="th-c" data-path="main.bg" value="${esc(validHex(curColor.main?.bg) ?? "#234a59")}"> ${esc(L2("Шапка: фон", "Header BG"))}</label>
        <label style="display:flex;align-items:center;gap:6px"><input type="color" class="th-c" data-path="main.text" value="${esc(validHex(curColor.main?.text) ?? "#e9f1d6")}"> ${esc(L2("Шапка: текст", "Header Text"))}</label>
        <label style="display:flex;align-items:center;gap:6px"><input type="color" class="th-c" data-path="sub.bg" value="${esc(validHex(curColor.sub?.bg) ?? "#e6ece8")}"> ${esc(L2("Карточки: фон", "Cards BG"))}</label>
        <label style="display:flex;align-items:center;gap:6px"><input type="color" class="th-c" data-path="sub.text" value="${esc(validHex(curColor.sub?.text) ?? "#14242b")}"> ${esc(L2("Карточки: текст", "Cards Text"))}</label>
      </div>
    </fieldset>
  </div>`;

  const dlg = new DialogV2({
    window: { title: `${L2("Тема листа", "Sheet Theme")}: ${actor.name}`, icon: "fa-solid fa-palette" },
    position: { width: 460 },
    content,
    buttons: [{ action: "close", label: L2("Закрыть", "Close") }],
  });
  await dlg.render(true);
  const el = dlg.element;
  if (!el) return;

  el.querySelectorAll(".sw25-th-pick").forEach((btn) => {
    btn.addEventListener("click", async (ev) => {
      ev.preventDefault();
      const k = btn.dataset.theme;
      await saveActorThemeKey(actor, k);
      el.querySelectorAll(".sw25-th-pick").forEach((b) => {
        const on = b.dataset.theme === k;
        b.style.outline = on ? "2px solid #d2a94e" : "";
        b.style.fontWeight = on ? "700" : "";
      });
      const pal = k === "default" ? { main: { bg: "#234a59", text: "#e9f1d6" }, sub: { bg: "#e6ece8", text: "#14242b" } } : THEMES[k];
      if (pal) {
        el.querySelector('[data-path="main.bg"]').value = pal.main.bg;
        el.querySelector('[data-path="main.text"]').value = pal.main.text;
        el.querySelector('[data-path="sub.bg"]').value = pal.sub.bg;
        el.querySelector('[data-path="sub.text"]').value = pal.sub.text;
      }
      rerenderCharacterSheets();
    });
  });

  el.querySelectorAll("input.th-c").forEach((inp) => {
    inp.addEventListener("change", async () => {
      const mbg = el.querySelector('[data-path="main.bg"]').value;
      const mtxt = el.querySelector('[data-path="main.text"]').value;
      const sbg = el.querySelector('[data-path="sub.bg"]').value;
      const stxt = el.querySelector('[data-path="sub.text"]').value;
      await actor.update({
        "flags.sw25.theme": "custom",
        "system.color.main.bg": mbg,
        "system.color.main.text": mtxt,
        "system.color.sub.bg": sbg,
        "system.color.sub.text": stxt,
      });
      el.querySelectorAll(".sw25-th-pick").forEach((b) => { b.style.outline = ""; b.style.fontWeight = ""; });
      rerenderCharacterSheets();
    });
  });
}

/** Enable and populate the native "Theme" dropdowns inside Foundry v14's "Sheet Configuration" dialog! */
function onRenderDocumentSheetConfig(app, element) {
  if (game.modules.get(EXT_MODULE_ID)?.active) return;
  const doc = app?.document;
  if (!doc || doc.documentName !== "Actor" || doc.type !== "character") return;
  const root = element instanceof HTMLElement ? element : element?.[0];
  if (!root) return;

  const docSelect = root.querySelector('select[name="theme"]');
  const defSelect = root.querySelector('select[name="defaultTheme"]');

  const buildOptions = (selectedKey, includeCustom = true) => {
    const opts = [
      `<option value="default"${selectedKey === "default" ? " selected" : ""}>${esc(L2("Сталь и латунь (по умолчанию)", "Steel & Brass (Default)"))}</option>`,
      ...Object.entries(THEMES).map(([k, t]) => `<option value="${k}"${selectedKey === k ? " selected" : ""}>${esc(L2(t.label[0], t.label[1]))}</option>`),
    ];
    if (includeCustom) {
      opts.push(`<option value="custom"${selectedKey === "custom" ? " selected" : ""}>${esc(L2("Свои цвета", "Custom colours"))}</option>`);
    }
    return opts.join("");
  };

  const curActorTheme = resolveActorThemeKey(doc);
  if (docSelect) {
    docSelect.disabled = !doc.isOwner;
    docSelect.innerHTML = buildOptions(curActorTheme, true);
    const hint = docSelect.closest(".form-group")?.querySelector(".hint");
    if (hint) hint.textContent = L2("Цветовая палитра листа этого персонажа.", "Colour palette for this character's sheet.");
  }

  const curWorldDefault = worldDefaultTheme();
  if (defSelect) {
    defSelect.disabled = !game.user.isGM;
    defSelect.innerHTML = buildOptions(curWorldDefault, false);
    const hint = defSelect.closest(".form-group")?.querySelector(".hint");
    if (hint) hint.textContent = L2("Палитра по умолчанию для всех персонажей в мире (только ГМ).", "Default colour palette for all character sheets in this world (GM Only).");
  }

  // Persist to Actor / World setting when changed or submitted
  docSelect?.addEventListener("change", async () => {
    if (!doc.isOwner || docSelect.value === "custom") return;
    await saveActorThemeKey(doc, docSelect.value);
    rerenderCharacterSheets();
  });

  defSelect?.addEventListener("change", async () => {
    if (!game.user.isGM) return;
    await game.settings.set("sw25", "defaultCharacterTheme", defSelect.value || "default");
    rerenderCharacterSheets();
  });
}

function injectThemeControl(app, html) {
  if (game.modules.get(EXT_MODULE_ID)?.active) return;

  const actor = app?.actor ?? app?.document;
  if (!actor || actor.type !== "character") return;
  const root = html instanceof HTMLElement ? html : html?.[0];
  if (!root?.querySelector) return;

  applyActorTheme(app);
  if (!actor.isOwner || root.querySelector(".sw25-theme-picker")) return;

  const descTab = root.querySelector('.tab[data-tab="description"]');
  if (!descTab) return;

  const selected = resolveActorThemeKey(actor);
  const picker = document.createElement("div");
  picker.className = "sw25-theme-picker";
  picker.innerHTML = `
    <div class="sw25-theme-heading">
      <label><i class="fa-solid fa-palette"></i> ${esc(L2("Тема листа", "Sheet theme"))}</label>
      <span>${esc(L2("Готовая палитра персонажа или свои цвета в режиме правки", "Choose a palette for this character or customize colours in edit mode"))}</span>
    </div>
    <div class="sw25-theme-controls">
      <select class="sw25-theme-select">
        <option value="default"${selected === "default" ? " selected" : ""}>${esc(L2("Сталь и латунь (по умолчанию)", "Steel & Brass (Default)"))}</option>
        ${Object.entries(THEMES).map(([k, t]) => `<option value="${k}"${selected === k ? " selected" : ""}>${esc(L2(t.label[0], t.label[1]))}</option>`).join("")}
        <option value="custom"${selected === "custom" ? " selected" : ""}>${esc(L2("Свои цвета", "Custom colours"))}</option>
      </select>
      <div class="sw25-theme-swatches" aria-hidden="true"></div>
    </div>
  `;

  const select = picker.querySelector(".sw25-theme-select");
  const swatches = picker.querySelector(".sw25-theme-swatches");
  const paintSwatches = (k) => {
    swatches.innerHTML = swatchesFor(k, actor)
      .map((hex) => `<span style="background:${hex}" title="${hex}"></span>`)
      .join("");
  };
  paintSwatches(selected);

  select.addEventListener("change", async (ev) => {
    ev.stopPropagation();
    const val = select.value;
    paintSwatches(val);
    if (val === "custom") return;
    select.disabled = true;
    try {
      await saveActorThemeKey(actor, val);
      const pal = val === "default" ? TEMPLATE_DEFAULT : THEMES[val];
      if (pal) syncColorInputs(root, pal);
      applyActorTheme(app);
    } finally {
      select.disabled = false;
    }
  });

  for (const inp of descTab.querySelectorAll('input[type="color"][name^="system.color."]')) {
    inp.addEventListener("change", () => {
      actor.setFlag("sw25", "theme", "custom");
    });
  }

  const colorInput = descTab.querySelector('input[name="system.color.main.bg"]');
  const colorFieldset = colorInput?.closest("fieldset.category");
  if (colorFieldset) {
    const firstSub = colorFieldset.querySelector("fieldset.subcategory");
    if (firstSub) colorFieldset.insertBefore(picker, firstSub);
    else colorFieldset.appendChild(picker);
  } else {
    const rightCol = descTab.querySelector(".grid-span-3") ?? descTab.querySelector(".property-bio")?.parentElement ?? descTab;
    const bio = descTab.querySelector(".property-bio");
    if (rightCol && rightCol !== descTab) rightCol.appendChild(picker);
    else if (bio) bio.before(picker);
    else descTab.appendChild(picker);
  }
}

const THEME_PICKER_CSS = `
.sw25-theme-picker {
  grid-column: 1 / -1;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 12px;
  margin: 4px 0 8px;
  padding: 8px 10px;
  border: 1px solid var(--sw-vellum-line, #a99b82);
  border-radius: 7px;
  background: var(--sw-surface-tint, rgba(0, 0, 0, 0.04));
  color: var(--sw-ink, inherit);
}
.sw25-theme-heading { display: flex; flex-direction: column; gap: 1px; min-width: 160px; flex: 1 1 180px; }
.sw25-theme-heading label { font-weight: 700; font-size: 13px; color: var(--sw-ink, inherit); }
.sw25-theme-heading span { font-size: 11px; color: var(--sw-ink-soft, inherit); opacity: .85; }
.sw25-theme-controls { display: flex; align-items: center; gap: 8px; flex: 1 1 210px; justify-content: flex-end; }
.sw25-theme-select { flex: 1 1 150px; min-width: 140px; height: 26px; font-size: 12.5px; }
.sw25-theme-swatches { display: flex; gap: 4px; flex: 0 0 auto; }
.sw25-theme-swatches span { width: 18px; height: 18px; border: 1px solid rgba(128,128,128,.55); border-radius: 4px; }
`;

export function registerThemes() {
  game.settings.register("sw25", "defaultCharacterTheme", {
    name: L2("Тема листа персонажа по умолчанию", "Default character sheet theme"),
    hint: L2("Цветовая палитра по умолчанию для всех персонажей, у которых не выбрана своя тема.", "Default colour palette for character sheets without an individual override."),
    scope: "world",
    config: true,
    type: String,
    choices: {
      default: L2("Сталь и латунь (по умолчанию)", "Steel & Brass (Default)"),
      ...Object.fromEntries(Object.entries(THEMES).map(([k, t]) => [k, L2(t.label[0], t.label[1])])),
    },
    default: "default",
    onChange: rerenderCharacterSheets,
  });

  if (!document.getElementById("sw25-themes-style")) {
    const style = document.createElement("style");
    style.id = "sw25-themes-style";
    style.textContent = THEME_PICKER_CSS;
    document.head.appendChild(style);
  }

  game.sw25 = Object.assign(game.sw25 ?? {}, {
    themes: { THEMES, applyActorTheme, resolveActorThemeKey, open: openThemeDialog },
  });

  Hooks.on("renderActorSheet", injectThemeControl);
  Hooks.on("renderDocumentSheetConfig", onRenderDocumentSheetConfig);
  Hooks.on("getActorSheetHeaderButtons", (app, buttons) => {
    if (game.modules.get(EXT_MODULE_ID)?.active) return;
    const actor = app?.actor ?? app?.document;
    if (!actor || actor.type !== "character" || !actor.isOwner) return;
    buttons.unshift({
      label: L2("Тема", "Theme"),
      class: "sw25-theme-hdr-btn",
      icon: "fa-solid fa-palette",
      onclick: () => openThemeDialog(actor),
    });
  });
}
