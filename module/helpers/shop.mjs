/*
 * Sword World 2.5 Plus (sw25-ru)
 * Copyright (c) 2026 IIP0CTOy. All rights reserved.⁠​‌​​‌​​‌​‌​​‌​​‌​‌​‌​​​​​​‌‌​​​​​‌​​​​‌‌​‌​‌​‌​​​‌​​‌‌‌‌​‌‌‌‌​​‌​​‌​‌‌‌‌​‌‌‌​​‌‌​‌‌‌​‌‌‌​​‌‌​​‌​​​‌‌​‌​‌​​‌​‌‌​‌​‌‌‌​​‌​​‌‌‌​‌​‌​​‌​‌‌‌‌​​‌‌​​​‌​​‌‌​‌​‌​​‌‌​​​‌​​‌‌‌​​​​​‌‌​​‌​​​‌‌‌​​‌⁠
 * NOT covered by the MIT License of this repository (since 2.4.1-ru.11.3): see LICENSE-RESERVED.txt.
 */
/**
 * [Round 92] Shop: drag items (from a compendium, the Items directory or another sheet) into the window,⁠​‌‌‌​​‌‌​‌‌‌​‌‌‌​​‌‌​​‌​​​‌‌​‌​‌​‌‌‌​​‌​​‌‌‌​‌​‌​​‌​‌‌​‌​​‌‌​​​‌​​‌‌​‌​‌​​‌‌​​​‌​​‌‌‌​​​​​‌‌​​‌​​​‌‌‌​​‌​​‌​‌‌​‌​‌‌​​​‌​⁠
 * press «Buy» — the price is taken from system.price and subtracted from the buyer's system.money,
 * the items go into the buyer's inventory (a stack grows if the same item is already there).
 * Replaces the Japanese «買い物» macro. UI follows the system language (ru / en).
 */
import { L2 } from "./monstergen-i18n.mjs";
import { priceFactor, disgraceEffect } from "./ranks.mjs";
import { checkEquipRequirement, effectiveStrength } from "./equipreq.mjs";
import { THEMES, resolveActorThemeKey } from "./themes.mjs";

const esc = (s) => foundry.utils.escapeHTML?.(String(s ?? "")) ?? String(s ?? "");
/** «1,660G», "570 G", 570 -> number (0 when unknown). */
export function parsePrice(v) {
  if (typeof v === "number") return Number.isFinite(v) && v > 0 ? v : 0;
  const n = parseInt(String(v ?? "").normalize("NFKC").replace(/[,\s]/g, "").replace(/[^\d-].*$/, ""), 10);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/* ---------------- Ability-Enhancing Ring / Bracelet ---------------- */

const RING_ABILITIES = [
  ["dex", "Dex", ["Ловкость", "Dexterity"], ["ЛВК", "DEX"]],
  ["agi", "Agi", ["Подвижность", "Agility"], ["ПРВ", "AGI"]],
  ["str", "Str", ["Сила", "Strength"], ["СИЛ", "STR"]],
  ["vit", "Vit", ["Живучесть", "Vitality"], ["ВЫН", "VIT"]],
  ["int", "Int", ["Интеллект", "Intelligence"], ["ИНТ", "INT"]],
  ["mnd", "Mnd", ["Дух", "Spirit"], ["ДУХ", "SPI"]],
];

function abilityLabel(ab) {
  const row = RING_ABILITIES.find(([k]) => k === ab);
  if (!row) return String(ab ?? "");
  const key = `SW25.Ability.${row[1]}.long`;
  const loc = game.i18n?.localize?.(key);
  return loc && loc !== key ? loc : L2(row[2][0], row[2][1]);
}

function cleanRingBaseName(name) {
  return String(name ?? "").replace(/Ability-\s+Enhancing/gi, "Ability-Enhancing").trim();
}

/** Detect Ability-Enhancing Ring (+1 / shatter +13) or Bracelet / Larger Ring (+2 / shatter +14). */
export function abilityRingSpec(name) {
  const s = cleanRingBaseName(name);
  if (!s) return null;
  if (/\b(?:larger|great)\s+ability-\s*enhancing\s*ring\b/i.test(s)
    || /\bability-\s*enhancing\s*bracelet\b/i.test(s)
    || /больш\S*\s+кольцо\s+(?:повышения\s+|усиления\s+)?характеристик/i.test(s)
    || /браслет\s+(?:повышения\s+|усиления\s+)?характеристик/i.test(s)
    || /大いなる能力増強の指輪|能力増強の腕輪/.test(s)) {
    return { bonus: 2, shatter: 14 };
  }
  if (/\bability-\s*enhancing\s*ring\b/i.test(s)
    || /кольцо\s+(?:повышения\s+|усиления\s+)?характеристик/i.test(s)
    || /能力増強の指輪/.test(s)) {
    return { bonus: 1, shatter: 13 };
  }
  return null;
}

function ringInfoOf(item) {
  if (!item || item.type !== "accessory") return null;
  const f = item.flags?.sw25?.abilityRing;
  if (f?.ab) return { ab: f.ab, bonus: Number(f.bonus) || 1, shatter: Number(f.shatter) || 13 };
  const spec = abilityRingSpec(item.name);
  if (!spec) return null;
  for (const e of item.effects ?? []) {
    for (const ch of e.system?.changes ?? e.changes ?? []) {
      const m = /^system\.abilities\.(dex|agi|str|vit|int|mnd)\.efvaluemodify$/.exec(String(ch?.key ?? ""));
      if (m) return { ab: m[1], bonus: spec.bonus, shatter: spec.shatter };
    }
  }
  return null;
}

function needsRingConfig(item) {
  return Boolean(item?.type === "accessory" && !ringInfoOf(item) && (item.effects?.size ?? 0) === 0 && abilityRingSpec(item.name));
}

function mkRingTransferEffect(label, ab, bonus, equipped) {
  return {
    name: label,
    type: "base",
    img: "icons/equipment/finger/ring-band-gold.webp",
    transfer: true,
    disabled: !equipped,
    system: {
      changes: [
        {
          key: `system.abilities.${ab}.efvaluemodify`,
          type: "add",
          value: Number(bonus) || 1,
          priority: null,
        },
      ],
    },
    flags: { sw25: { abilityRingFx: true } },
  };
}

async function pickRingAbility(itemName, spec, suffix = "") {
  const DialogV2 = foundry.applications?.api?.DialogV2;
  if (!DialogV2) return null;
  let picked = null;
  const content = `<div style="min-width:300px">
    <p style="margin:0 0 8px">${L2(
      `Выберите характеристику для <b>${esc(itemName)}${esc(suffix)}</b> (+${spec.bonus}, при разбивании +${spec.shatter}):`,
      `Choose the ability for <b>${esc(itemName)}${esc(suffix)}</b> (+${spec.bonus}, shatters for +${spec.shatter}):`
    )}</p>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
      ${RING_ABILITIES.map(([ab]) => `<button type="button" class="sw25-ring-pick" data-ab="${ab}" style="width:100%"><b>${esc(abilityLabel(ab))}</b> (+${spec.bonus})</button>`).join("")}
    </div>
  </div>`;
  await DialogV2.wait({
    window: { title: `${itemName}${suffix}` },
    position: { width: 380 },
    content,
    render: (ev, dlg) => {
      const el = dlg?.element ?? ev?.target?.element;
      el?.querySelectorAll(".sw25-ring-pick").forEach((btn) => btn.addEventListener("click", (e) => {
        e.preventDefault();
        picked = btn.dataset.ab;
        dlg.close();
      }));
    },
    buttons: [{ action: "cancel", label: L2("Отмена", "Cancel") }],
    rejectClose: false,
  });
  return picked;
}

const _configuringRings = new Set();

export async function configureAbilityRingItem(item) {
  if (!item || !needsRingConfig(item) || _configuringRings.has(item.uuid)) return false;
  const spec = abilityRingSpec(item.name);
  if (!spec) return false;
  _configuringRings.add(item.uuid);
  try {
    const base = cleanRingBaseName(item.name);
    const ab = await pickRingAbility(base, spec);
    if (!ab) return false;
    const abName = abilityLabel(ab);
    const fullName = /\([^)]+\)\s*$/.test(base) ? base : `${base} (${abName})`;
    await item.update({
      name: fullName,
      "flags.sw25.abilityRing": { ab, bonus: spec.bonus, shatter: spec.shatter },
    });
    await item.createEmbeddedDocuments("ActiveEffect", [
      mkRingTransferEffect(fullName, ab, spec.bonus, item.system?.equip === true),
    ]);
    return true;
  } finally {
    _configuringRings.delete(item.uuid);
  }
}

export async function shatterAbilityRing(actor, item) {
  const DialogV2 = foundry.applications?.api?.DialogV2;
  const info = ringInfoOf(item);
  if (!DialogV2 || !actor || !item || item.actor?.id !== actor.id || !info) return false;
  const abName = abilityLabel(info.ab);
  const ok = await DialogV2.confirm({
    window: { title: L2("Разбить украшение", "Shatter accessory") },
    content: `<p>${L2(
      `Разбить <b>${esc(item.name)}</b>? Предмет будет уничтожен, а <b>${esc(abName)}</b> получит <b>+${info.shatter}</b> на 1 раунд.`,
      `Shatter <b>${esc(item.name)}</b>? The item will be destroyed and <b>${esc(abName)}</b> will gain <b>+${info.shatter}</b> for 1 round.`
    )}</p>`,
    rejectClose: false,
  });
  if (!ok) return false;

  const itemName = item.name;
  const itemImg = item.img || "icons/equipment/finger/ring-band-gold.webp";
  const qty = Number(item.system?.quantity) || 1;
  if ("quantity" in (item.system ?? {}) && qty > 1) {
    await item.update({
      "system.quantity": qty - 1,
      ...(item.system?.equip ? { "system.equip": false } : {}),
    });
  } else {
    await item.delete();
  }

  const c = game.combat;
  const nowTime = Math.floor(Number(game.time?.worldTime) || 0);
  const start = c?.started
    ? {
        combat: c.id,
        combatant: c.combatant?.id ?? null,
        initiative: Number.isFinite(c.combatant?.initiative) ? c.combatant.initiative : null,
        round: Math.max(0, Math.floor(Number(c.round) || 0)),
        turn: Math.max(0, Math.floor(Number(c.turn) || 0)),
        time: nowTime,
      }
    : { combat: null, combatant: null, initiative: null, round: null, turn: null, time: nowTime };

  await actor.createEmbeddedDocuments("ActiveEffect", [
    {
      name: `${itemName} (${L2("разбито", "shattered")})`,
      type: "base",
      img: itemImg,
      disabled: false,
      transfer: false,
      duration: { value: 1, units: "rounds", expiry: "turnStart", expired: false },
      start,
      system: {
        changes: [
          {
            key: `system.abilities.${info.ab}.efvaluemodify`,
            type: "add",
            value: Number(info.shatter) || 13,
            priority: null,
          },
        ],
      },
      flags: { sw25: { sourceName: itemName, abilityRingShatter: true } },
    },
  ]);

  await ChatMessage.create({
    speaker: ChatMessage.getSpeaker({ actor }),
    content: `<div class="sw25-cast-mp"><i class="fa-solid fa-burst"></i> <b>${esc(actor.name)}</b> ${L2("разбивает", "shatters")} <b>${esc(itemName)}</b>: <b>${esc(abName)} +${info.shatter}</b> ${L2("(1 раунд)", "(1 round)")}</div>`,
  });
  return true;
}

/* ---------------- Sell guard helpers ---------------- */

function sellStatusOf(item) {
  const upg = item?.flags?.sw25?.upg;
  const abyss = (upg?.plan?.abyss ?? []).filter((x) => x?.spec || x?.curse?.spec);
  const hasAbyss = abyss.length > 0;
  const hasUpg = Boolean(upg && (Number(upg.plan?.plus) || Number(upg.plan?.strMod) || (upg.plan?.enh ?? []).length || hasAbyss));
  const carriedCurse = abyss.some((x) => {
    const cs = x?.curse?.spec;
    if (!cs?.carried) return false;
    const side = item.type === "weapon" ? cs.weapon : cs.armor;
    return !side?.off;
  }) || (item?.effects?.some((e) => e.flags?.sw25?.carried) === true);
  return { hasUpg, hasAbyss, carriedCurse };
}

/* ---------------- Shop ---------------- */

function buyers(startActor = null) {
  const list = game.actors.filter((a) => a.type === "character" && a.isOwner);
  const preferred = startActor?.documentName === "Actor" && startActor.type === "character" && startActor.isOwner ? startActor : null;
  // [ru.12.1] then a character whose sheet is open, then the newest character (not simply the first by name)
  const open = Object.values(ui.windows ?? {}).map((w) => w.actor ?? w.document).find((a) => a?.documentName === "Actor" && a.type === "character" && a.isOwner);
  const newest = [...list].sort((a, b) => (b._stats?.createdTime ?? 0) - (a._stats?.createdTime ?? 0))[0];
  const def = preferred
    ?? canvas?.tokens?.controlled?.map((t) => t.actor).find((a) => a?.type === "character" && a.isOwner)
    ?? (game.user.character?.isOwner ? game.user.character : null) ?? open ?? newest ?? null;
  return { list, def };
}

async function resolveCartRings(lines) {
  const picks = new Map();
  for (const l of lines) {
    if (!needsRingConfig(l.item)) continue;
    if (l.ringAb && RING_ABILITIES.some(([k]) => k === l.ringAb)) {
      picks.set(l, Array(l.qty).fill(l.ringAb));
      continue;
    }
    const spec = abilityRingSpec(l.item.name);
    const base = cleanRingBaseName(l.item.name);
    const chosen = [];
    for (let k = 0; k < l.qty; k++) {
      const ab = await pickRingAbility(base, spec, l.qty > 1 ? ` (${k + 1}/${l.qty})` : "");
      if (!ab) return null;
      chosen.push(ab);
    }
    picks.set(l, chosen);
  }
  return picks;
}

/** Put purchased items into the actor: grow an existing stack or create a new item. */
async function giveItems(actor, lines, ringPicks = null) {
  const create = [];
  const srcOf = (i) => i._stats?.compendiumSource ?? i.flags?.core?.sourceId ?? null;
  for (const l of lines) {
    const src = l.item;
    if (ringPicks?.has(l)) {
      const spec = abilityRingSpec(src.name);
      const base = cleanRingBaseName(src.name);
      const counts = new Map();
      for (const ab of ringPicks.get(l)) counts.set(ab, (counts.get(ab) || 0) + 1);
      for (const [ab, cnt] of counts) {
        const abName = abilityLabel(ab);
        const fullName = /\([^)]+\)\s*$/.test(base) ? base : `${base} (${abName})`;
        const has = actor.items.find((i) => i.type === "accessory" && "quantity" in (i.system ?? {}) && !i.system.equip
          && !i.flags?.sw25?.upg && i.flags?.sw25?.abilityRing?.ab === ab && Number(i.flags?.sw25?.abilityRing?.bonus) === spec.bonus);
        if (has && "quantity" in (src.system ?? {})) {
          await has.update({ "system.quantity": (Number(has.system.quantity) || 0) + cnt });
          continue;
        }
        const data = src.toObject();
        delete data._id; delete data.folder; delete data.sort; delete data.ownership;
        data.name = fullName;
        if (data.system && "equip" in data.system) data.system.equip = false;
        data.flags = foundry.utils.mergeObject(data.flags ?? {}, {
          sw25: { abilityRing: { ab, bonus: spec.bonus, shatter: spec.shatter } },
        });
        data.effects = [mkRingTransferEffect(fullName, ab, spec.bonus, false)];
        if ("quantity" in (data.system ?? {})) { data.system.quantity = cnt; create.push(data); }
        else for (let k = 0; k < cnt; k++) create.push(foundry.utils.deepClone(data));
      }
      continue;
    }
    // stack only onto a plain copy of the same thing: not equipped, not upgraded, not in a golem,
    // and from the same source when both know theirs
    const from = src.uuid?.startsWith("Compendium.") ? src.uuid : srcOf(src);
    const has = actor.items.find((i) => i.type === src.type && i.name === src.name && "quantity" in (i.system ?? {}) && !i.system.equip
      && !i.flags?.sw25?.upg && !i.flags?.sw25?.inGolem && (!from || !srcOf(i) || srcOf(i) === from));
    if (has && "quantity" in (src.system ?? {})) {
      await has.update({ "system.quantity": (Number(has.system.quantity) || 0) + l.qty });
      continue;
    }
    const data = src.toObject();
    delete data._id; delete data.folder; delete data.sort; delete data.ownership;
    if (data.system && "equip" in data.system) data.system.equip = false;
    if ("quantity" in (data.system ?? {})) { data.system.quantity = l.qty; create.push(data); }
    else for (let k = 0; k < l.qty; k++) create.push(foundry.utils.deepClone(data));
  }
  if (create.length) await actor.createEmbeddedDocuments("Item", create);
}

/* ---------------- Shop Theme & Styles (Steel & Brass + Actor Theme Sync) ---------------- */

function _hexRgb(h) {
  const m = /^#([0-9a-f]{6})$/i.exec(String(h ?? "").trim());
  if (!m) return null;
  const x = m[1];
  return { r: parseInt(x.slice(0, 2), 16), g: parseInt(x.slice(2, 4), 16), b: parseInt(x.slice(4, 6), 16) };
}
function _hexLum(h) {
  const c = _hexRgb(h);
  return c ? (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255 : 0.5;
}
function _hexMix(a, b, t) {
  const x = _hexRgb(a), y = _hexRgb(b);
  if (!x || !y) return a;
  const ch = (k) => Math.round(x[k] * (1 - t) + y[k] * t).toString(16).padStart(2, "0");
  return `#${ch("r")}${ch("g")}${ch("b")}`;
}

function applyShopTheme(el, actor) {
  if (!el) return;
  const key = actor ? resolveActorThemeKey(actor) : "default";
  const pal = key !== "default" ? (THEMES[key] ?? actor?.system?.color) : null;
  const mBg = _hexRgb(pal?.main?.bg) ? pal.main.bg : null;
  const mTx = _hexRgb(pal?.main?.text) ? pal.main.text : null;
  const sBg = _hexRgb(pal?.sub?.bg) ? pal.sub.bg : null;
  const sTx = _hexRgb(pal?.sub?.text) ? pal.sub.text : null;

  const vars = (!mBg || !mTx || !sBg || !sTx)
    ? {
        "--sh-win": "#0f2430",
        "--sh-border": "#2a4a5c",
        "--sh-bar": "#0a1922",
        "--sh-bar-txt": "#d9e5ec",
        "--sh-hero": "linear-gradient(135deg, #c79a44 0%, #9b7024 100%)",
        "--sh-hero-txt": "#111b22",
        "--sh-pane": "#132c3a",
        "--sh-cart": "#0d202b",
        "--sh-card": "#eef2f4",
        "--sh-card-txt": "#12232e",
        "--sh-pill": "#1b394b",
        "--sh-pill-txt": "#dbe7ee",
        "--sh-accent": "#cfa14a",
        "--sh-accent-txt": "#101c24",
      }
    : (() => {
        const darkM = _hexLum(mBg) < 0.5;
        const darkS = _hexLum(sBg) < 0.45;
        const accent = darkM ? _hexMix(mBg, mTx, 0.72) : _hexMix(mBg, mTx, 0.82);
        const accentTxt = _hexLum(accent) > 0.52 ? "#111820" : "#ffffff";
        const heroA = darkM ? _hexMix(mBg, mTx, 0.24) : _hexMix(mBg, mTx, 0.74);
        const heroB = darkM ? _hexMix(mBg, "#000000", 0.22) : _hexMix(heroA, "#000000", 0.28);
        const heroTxt = _hexLum(heroA) > 0.52 ? "#14181f" : "#f8fafc";
        return {
          "--sh-win": darkM ? mBg : sBg,
          "--sh-border": _hexMix(mBg, mTx, 0.32),
          "--sh-bar": darkM ? _hexMix(mBg, "#000000", 0.38) : _hexMix(mBg, mTx, 0.82),
          "--sh-bar-txt": darkM ? mTx : "#f8fafc",
          "--sh-hero": `linear-gradient(135deg, ${heroA} 0%, ${heroB} 100%)`,
          "--sh-hero-txt": heroTxt,
          "--sh-pane": darkM ? _hexMix(mBg, mTx, 0.06) : sBg,
          "--sh-cart": darkM ? _hexMix(mBg, "#000000", 0.24) : _hexMix(sBg, sTx, 0.07),
          "--sh-card": darkS ? _hexMix(sBg, sTx, 0.09) : _hexMix(sBg, "#ffffff", 0.65),
          "--sh-card-txt": sTx,
          "--sh-pill": darkM ? _hexMix(mBg, mTx, 0.14) : _hexMix(sBg, sTx, 0.13),
          "--sh-pill-txt": darkM ? mTx : sTx,
          "--sh-accent": accent,
          "--sh-accent-txt": accentTxt,
        };
      })();

  for (const [k, v] of Object.entries(vars)) el.style.setProperty(k, v);
}

function ensureShopDialogStyles() {
  if (document.getElementById("sw25-shop-dlg-style")) return;
  const st = document.createElement("style");
  st.id = "sw25-shop-dlg-style";
  st.textContent = `
    .sw25-shop-dlg .window-content { padding:0 !important; overflow:hidden; background:transparent; }
    .sw25-shop-dlg .dialog-content { padding:0 !important; margin:0 !important; gap:0 !important; }
    .sw25-shop-dlg .form-footer { display:none !important; }
    .sw25-shop {
      background:var(--sh-win); color:var(--sh-pill-txt); width:100%; box-sizing:border-box;
      font-size:12.5px; line-height:1.35; display:flex; flex-direction:column;
    }
    .sw25-shop * { box-sizing:border-box; }
    .sw25-shop-hero {
      background:var(--sh-hero); color:var(--sh-hero-txt);
      padding:10px 14px; border-bottom:1px solid var(--sh-border);
      display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px;
    }
    .sw25-shop-avatar {
      width:42px; height:42px; border-radius:10px; object-fit:cover; flex:0 0 auto;
      background:var(--sh-win); border:2px solid rgba(255,255,255,.35);
    }
    .sw25-shop-hero select.shop-buyer {
      background:rgba(0,0,0,.2); color:var(--sh-hero-txt); border:1px solid rgba(255,255,255,.3);
      border-radius:8px; padding:3px 8px; font-weight:700; font-size:13.5px; height:28px; width:auto; max-width:210px; cursor:pointer;
    }
    .sw25-shop-hero select.shop-buyer option { background:#102430; color:#eef2f4; }
    .sw25-shop-strpill {
      display:inline-flex; align-items:center; gap:4px; padding:2px 8px; border-radius:999px;
      background:rgba(0,0,0,.22); font-size:11px; font-weight:700; white-space:nowrap;
    }
    .sw25-shop-modes {
      display:inline-flex; padding:2px; border-radius:999px;
      background:rgba(0,0,0,.22); border:1px solid rgba(255,255,255,.25);
    }
    .sw25-shop-modes button.shop-mode {
      width:auto; margin:0; border:0; border-radius:999px; padding:4px 12px; height:26px; line-height:18px;
      font-size:12px; font-weight:700; cursor:pointer; background:transparent; color:var(--sh-hero-txt); box-shadow:none;
    }
    .sw25-shop-modes button.shop-mode.active {
      background:var(--sh-win); color:var(--sh-bar-txt);
    }
    .sw25-shop-purse {
      display:inline-flex; align-items:center; gap:6px; padding:4px 12px; border-radius:999px;
      background:var(--sh-win); color:var(--sh-bar-txt); border:1px solid rgba(255,255,255,.3);
      font-weight:700; font-size:12.5px; font-variant-numeric:tabular-nums;
    }
    .sw25-shop-delta {
      padding:1px 7px; border-radius:999px; font-size:11px; font-weight:700; color:#fff;
    }
    .sw25-shop-split {
      display:grid; grid-template-columns:minmax(0, 1.48fr) minmax(295px, 1fr);
      min-height:430px;
    }
    @media (max-width: 720px) {
      .sw25-shop-split { grid-template-columns:1fr; }
    }
    .sw25-shop-left {
      background:var(--sh-pane); padding:11px 12px; display:flex; flex-direction:column; gap:8px; min-width:0;
      border-right:1px solid var(--sh-border);
    }
    .sw25-shop-right {
      background:var(--sh-cart); padding:11px 12px; display:flex; flex-direction:column; justify-content:space-between; gap:10px; min-width:0;
    }
    .sw25-shop-pillbtn {
      width:auto; flex:0 0 auto; margin:0; height:25px; line-height:23px; padding:0 9px;
      border-radius:999px; border:1px solid var(--sh-border);
      background:var(--sh-pill); color:var(--sh-pill-txt); font-size:11.5px; font-weight:700; cursor:pointer; box-shadow:none;
    }
    .sw25-shop-pillbtn:hover { filter:brightness(1.08); text-shadow:none; }
    .sw25-shop-pillbtn.active {
      background:var(--sh-accent); color:var(--sh-accent-txt); border-color:var(--sh-accent);
    }
    .sw25-shop-pillbtn.fit-on {
      background:#15803d; color:#fff; border-color:#22c55e;
    }
    .sw25-shop-search {
      width:100%; height:28px; border-radius:8px; padding:0 10px; font-size:12px;
      background:var(--sh-pill); color:var(--sh-pill-txt); border:1px solid var(--sh-border);
    }
    .sw25-shop-rk {
      display:inline-flex; align-items:center; justify-content:center; padding:1px 6px; border-radius:4px;
      font-size:10.5px; font-weight:800; line-height:1.3; letter-spacing:.02em;
    }
    .sw25-shop-rk.rk-B  { background:#334155; color:#e2e8f0; border:1px solid #64748b; }
    .sw25-shop-rk.rk-A  { background:#1e3a5f; color:#93c5fd; border:1px solid #3b82f6; }
    .sw25-shop-rk.rk-S  { background:#422c0a; color:#fcd34d; border:1px solid #d97706; }
    .sw25-shop-rk.rk-SS { background:#3b1238; color:#f5d0fe; border:1px solid #c026d3; }
    button.sw25-shop-rk { width:auto; margin:0; height:22px; cursor:pointer; opacity:.62; box-shadow:none; }
    button.sw25-shop-rk.active { opacity:1; outline:2px solid var(--sh-accent); outline-offset:1px; }
    .sw25-shop-scroll {
      overflow-y:auto; max-height:405px; padding-right:3px; display:flex; flex-direction:column; gap:6px;
    }
    .sw25-shop-scroll::-webkit-scrollbar { width:6px; }
    .sw25-shop-scroll::-webkit-scrollbar-thumb { background:rgba(148,163,184,.35); border-radius:999px; }
    .sw25-shop-grp-hdr {
      display:inline-block; padding:2px 10px; border-radius:999px; margin:4px 0 3px;
      background:var(--sh-bar); color:var(--sh-bar-txt); font-size:11px; font-weight:700; letter-spacing:.03em;
    }
    .sw25-shop-card {
      background:var(--sh-card); color:var(--sh-card-txt);
      border:1px solid rgba(0,0,0,.12); border-radius:10px; padding:6px 8px;
      display:flex; align-items:center; justify-content:space-between; gap:8px;
      transition:filter .12s, border-color .12s;
    }
    .sw25-shop-card.clickable { cursor:pointer; }
    .sw25-shop-card.clickable:hover { filter:brightness(.97); }
    .sw25-shop-card.in-cart { border-color:var(--sh-accent); box-shadow:0 0 0 1px var(--sh-accent); }
    .sw25-shop-thumb {
      width:34px; height:34px; border-radius:8px; object-fit:cover; flex:0 0 auto;
      background:var(--sh-pill); border:1px solid rgba(0,0,0,.18);
    }
    .sw25-shop-chip {
      display:inline-flex; align-items:center; gap:3px; padding:1px 6px; border-radius:4px;
      background:rgba(128,128,128,.16); font-size:10.5px; font-weight:600; white-space:nowrap;
    }
    .sw25-shop-chip.warn { background:#fef3c7; color:#92400e; border:1px solid #f59e0b; }
    .sw25-shop-eye {
      width:26px; height:26px; border-radius:7px; display:inline-flex; align-items:center; justify-content:center;
      background:rgba(128,128,128,.16); color:inherit; opacity:.75; cursor:pointer; flex:0 0 auto;
    }
    .sw25-shop-eye:hover { opacity:1; background:rgba(128,128,128,.28); }
    .sw25-shop-addbtn {
      width:auto; margin:0; padding:0 9px; height:27px; line-height:25px; border-radius:8px; border:0;
      background:var(--sh-accent); color:var(--sh-accent-txt); font-size:11.5px; font-weight:800;
      font-variant-numeric:tabular-nums; white-space:nowrap; cursor:pointer; flex:0 0 auto; box-shadow:none;
    }
    .sw25-shop-addbtn.short { background:rgba(220,38,38,.15); color:#dc2626; border:1px solid rgba(220,38,38,.35); }
    .sw25-shop-cart-card {
      background:var(--sh-card); color:var(--sh-card-txt); border:1px solid rgba(0,0,0,.13);
      border-radius:10px; padding:7px 9px; display:flex; flex-direction:column; gap:5px;
    }
    .sw25-shop-step {
      width:23px; height:23px; padding:0; margin:0; border-radius:6px; border:0;
      background:rgba(128,128,128,.2); color:inherit; font-weight:800; font-size:12px; line-height:23px; cursor:pointer; box-shadow:none;
    }
    .sw25-shop-step.wide { width:auto; padding:0 6px; font-size:11px; }
    .sw25-shop-step:hover { background:rgba(128,128,128,.32); text-shadow:none; }
    .sw25-shop-ringpill {
      width:auto; margin:0; padding:1px 6px; height:20px; line-height:16px; border-radius:5px;
      border:1px solid rgba(128,128,128,.35); background:transparent; color:inherit;
      font-size:10.5px; font-weight:800; cursor:pointer; box-shadow:none;
    }
    .sw25-shop-ringpill.active {
      background:var(--sh-accent); color:var(--sh-accent-txt); border-color:var(--sh-accent);
    }
    .sw25-shop-receipt {
      background:var(--sh-pane); border:1px solid var(--sh-border); border-radius:11px;
      padding:10px 11px; display:flex; flex-direction:column; gap:7px;
    }
    .sw25-shop-checkout {
      width:100%; margin:0; height:36px; border-radius:10px; border:0; cursor:pointer;
      background:var(--sh-accent); color:var(--sh-accent-txt);
      font-size:13px; font-weight:800; display:flex; align-items:center; justify-content:center; gap:7px;
      box-shadow:0 2px 6px rgba(0,0,0,.25);
    }
    .sw25-shop-checkout:hover { filter:brightness(1.06); text-shadow:none; }
    .sw25-shop-checkout.sell { background:#15803d; color:#fff; }
    .sw25-shop-checkout.short { background:#7f1d1d; color:#fecaca; }
  `;
  document.head.appendChild(st);
}

export async function openShop(startActor = null) {
  ensureShopDialogStyles();
  const DialogV2 = foundry.applications?.api?.DialogV2;
  const { list, def } = buyers(startActor);
  if (!list.length) return ui.notifications.warn(L2("Нет персонажей, которыми вы владеете.", "You own no characters."));
  const GEAR = ["weapon", "armor", "accessory", "item"];
  const SKIP_PACKS = new Set(["races", "ru-races", "sw25-races", "sw25-abyss", "classes", "ru-classes", "sw25-classes", "feats", "ru-combatabilities", "stunts", "ru-ridingtricks", "spells", "ru-spells", "techniques", "ru-enhancearts"]);
  const cart = [];     // {item, price, qty, fixed, ringAb?}
  const sellCart = []; // {item, price, qty, maxQty, fixed}
  let mode = "buy";
  let buyerId = def?.id ?? list[0].id;
  const actor = () => game.actors.get(buyerId);
  const fmtG = (n) => `${Number(n || 0).toLocaleString()} G`;
  let refreshCatalogView = null;

  const actorClassesLine = (a) => {
    if (!a) return "";
    const skills = (a.items ?? []).filter((i) => i.type === "skill" && Number(i.system?.skilllevel) > 0)
      .sort((x, y) => (Number(y.system?.skilllevel) || 0) - (Number(x.system?.skilllevel) || 0));
    return skills.length
      ? skills.map((s) => `${s.name} ${s.system.skilllevel}`).join(" · ")
      : (a.system?.race ? String(a.system.race) : "");
  };

  const content = `<div class="sw25-shop">
    <div class="sw25-shop-hero">
      <div style="display:flex;align-items:center;gap:10px;min-width:0">
        <img class="sw25-shop-avatar shop-avatar" src="icons/svg/mystery-man.svg" alt="">
        <div style="min-width:0">
          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px">
            <select class="shop-buyer">${list.map((a) => `<option value="${a.id}"${a.id === buyerId ? " selected" : ""}>${esc(a.name)}</option>`).join("")}</select>
            <span class="sw25-shop-strpill shop-str-pill"></span>
          </div>
          <div class="shop-actor-sub" style="font-size:11px;opacity:.86;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:340px"></div>
        </div>
      </div>
      <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px">
        <div class="sw25-shop-modes">
          <button type="button" class="shop-mode active" data-mode="buy"><i class="fa-solid fa-cart-shopping"></i> ${L2("Покупка", "Buy")}</button>
          <button type="button" class="shop-mode" data-mode="sell"><i class="fa-solid fa-sack-dollar"></i> ${L2("Продажа 50%", "Sell 50%")}</button>
        </div>
        <div class="sw25-shop-purse">
          <i class="fa-solid fa-coins"></i>
          <span class="shop-money">0 G</span>
          <span class="sw25-shop-delta shop-delta" style="display:none"></span>
        </div>
      </div>
    </div>

    <div class="sw25-shop-split">
      <div class="sw25-shop-left">
        <div class="shop-buy-tools" style="display:flex;flex-direction:column;gap:6px">
          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px">
            <div class="shop-cats" style="display:flex;flex-wrap:wrap;gap:4px;align-items:center"></div>
            <div style="flex:1 1 150px;min-width:140px">
              <input type="search" class="sw25-shop-search shop-world-q" placeholder="${esc(L2("Поиск снаряжения…", "Search gear…"))}">
            </div>
          </div>
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px">
            <div class="shop-type-bar" style="display:flex;flex-wrap:wrap;gap:4px"></div>
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:5px">
              <div class="shop-rank-bar" style="display:flex;gap:3px;align-items:center"></div>
              <button type="button" class="sw25-shop-pillbtn shop-fafford-btn" title="${esc(L2("Скрыть слишком дорогие или тяжёлые предметы", "Hide items too expensive or heavy to equip"))}">✓ ${L2("По Силе и G", "Fits Str & G")}</button>
            </div>
          </div>
        </div>

        <div class="shop-sell-banner" style="display:none;padding:6px 10px;border-radius:8px;background:var(--sh-pill);border:1px solid var(--sh-border);font-size:11.5px;justify-content:space-between;align-items:center;gap:8px">
          <span>${L2("Нажмите на неэкипированный предмет инвентаря для добавления к продаже:", "Click an unequipped inventory item to add it to the sell receipt:")}</span>
          <b>50% G</b>
        </div>

        <div class="sw25-shop-scroll shop-world-list"></div>
        <div class="sw25-shop-scroll shop-owned-list" style="display:none"></div>
      </div>

      <div class="sw25-shop-right">
        <div style="display:flex;flex-direction:column;gap:7px;min-height:0">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
            <div style="display:flex;align-items:center;gap:6px;font-weight:800;font-size:11.5px;text-transform:uppercase;letter-spacing:.04em">
              <i class="fa-solid fa-receipt"></i>
              <span class="shop-cart-hdr">${L2("Корзина покупки", "Shopping Cart")}</span>
              <span class="shop-cart-cnt" style="padding:1px 7px;border-radius:999px;background:var(--sh-accent);color:var(--sh-accent-txt);font-size:11px">0</span>
            </div>
            <a class="shop-clear" style="font-size:11px;opacity:.75;cursor:pointer;text-decoration:underline;display:none">${L2("Очистить", "Clear")}</a>
          </div>

          <div class="sw25-shop-scroll shop-rows" style="max-height:265px"></div>

          <div class="shop-drop" style="border:1px dashed var(--sh-border);border-radius:8px;padding:7px 10px;text-align:center;font-size:11px;opacity:.78;user-select:none">
            <i class="fa-solid fa-download"></i> ${L2("Или перетащите предмет из чарника / списка сюда", "Or drag & drop any item from a sheet / directory here")}
          </div>
        </div>

        <div class="sw25-shop-receipt">
          <label class="shop-guild-row" style="display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:11.5px;cursor:pointer;user-select:none" title="${esc(L2("Позор повышает цены Гильдии", "Disgrace raises the Guild's prices"))}">
            <span style="display:flex;align-items:center;gap:5px"><input type="checkbox" class="shop-guild" checked> ${L2("Лавка Гильдии (учёт Позора)", "Guild Shop (Disgrace rules)")}</span>
            <span class="shop-guild-mult" style="font-family:monospace;font-weight:700;padding:1px 6px;border-radius:4px;background:rgba(128,128,128,.2)">×1.0</span>
          </label>
          <div style="border-top:1px solid var(--sh-border);padding-top:6px;display:flex;flex-direction:column;gap:3px;font-size:12px">
            <div style="display:flex;justify-content:space-between"><span style="opacity:.78">${L2("В кошельке:", "Current Purse:")}</span><span class="shop-rcp-cur" style="font-weight:600;font-variant-numeric:tabular-nums">0 G</span></div>
            <div style="display:flex;justify-content:space-between"><span class="shop-rcp-sum-lbl" style="opacity:.78">${L2("К оплате:", "Total Cost:")}</span><span class="shop-total" style="font-weight:700;font-variant-numeric:tabular-nums">0 G</span></div>
            <div style="display:flex;justify-content:space-between;font-size:13.5px;font-weight:800;padding-top:2px"><span>${L2("Баланс после:", "Balance After:")}</span><span class="shop-rcp-after" style="font-variant-numeric:tabular-nums">0 G</span></div>
          </div>
          <button type="button" class="sw25-shop-checkout shop-buy"><i class="fa-solid fa-coins"></i> <span class="shop-buy-lbl">${L2("Купить", "Buy")}</span></button>
        </div>
      </div>
    </div>
  </div>`;

  let root = null;
  const activeCart = () => (mode === "sell" ? sellCart : cart);
  const base = () => activeCart().reduce((s, l) => s + l.price * l.qty, 0);
  let guild = true;
  const factor = () => (mode === "buy" && guild ? priceFactor(actor()) : 1);
  const total = () => Math.ceil(base() * (factor() ?? 1));

  const paintOwned = () => {
    if (!root) return;
    const box = root.querySelector(".shop-owned-list");
    if (!box) return;
    const a = actor();
    const own = (a?.items ?? []).filter((i) => GEAR.includes(i.type) && !i.system?.equip && !i.flags?.sw25?.inGolem && !i.flags?.sw25?.enh && !i.flags?.sw25?.curse && !i.flags?.sw25?.golemPart);
    box.innerHTML = own.length
      ? own.map((i) => {
          const qty = Number(i.system?.quantity) || 1;
          const sp = Math.floor(parsePrice(i.system?.price) / 2);
          const st = sellStatusOf(i);
          const inSell = sellCart.find((x) => x.item.id === i.id)?.qty || 0;
          const upgBadge = st.hasUpg && !st.hasAbyss ? `<span class="sw25-shop-chip" style="background:#dbeafe;color:#1e40af">${L2("Улучш.", "Upgraded")}</span>` : "";
          const abBadge = st.hasAbyss ? `<span class="sw25-shop-chip" style="background:#f3e8ff;color:#6b21a8">${L2("Бездна", "Abyss")}</span>` : "";
          const curseBadge = st.carriedCurse ? `<span class="sw25-shop-chip" style="background:#fee2e2;color:#991b1b" title="${esc(L2("Проклятие Бездны («при себе»)", "Abyss Curse (“while carried”)"))}"><i class="fa-solid fa-skull"></i> ${L2("Проклято", "Cursed")}</span>` : "";
          const locked = st.carriedCurse && !game.user.isGM;
          const img = i.img || "icons/svg/item-bag.svg";
          return `<div class="sw25-shop-card shop-si${locked ? "" : " clickable"}${inSell ? " in-cart" : ""}" data-id="${esc(i.id)}" style="${locked ? "opacity:.58;cursor:not-allowed" : ""}">
            <div style="display:flex;align-items:center;gap:8px;min-width:0">
              <img class="sw25-shop-thumb" src="${esc(img)}" alt="">
              <div style="min-width:0">
                <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap">
                  <span style="font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(i.name)}</span>
                  <span style="opacity:.7;font-size:11px">×${qty}</span>
                  ${inSell ? `<span style="padding:0 6px;border-radius:999px;background:var(--sh-accent);color:var(--sh-accent-txt);font-size:10.5px;font-weight:800">${L2("в чеке", "in cart")}: ×${inSell}</span>` : ""}
                </div>
                <div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:2px">${upgBadge}${abBadge}${curseBadge}</div>
              </div>
            </div>
            <span class="sw25-shop-addbtn" style="${locked ? "background:rgba(128,128,128,.25);color:inherit" : "background:#15803d;color:#fff"}">${locked ? `<i class="fa-solid fa-lock"></i>` : (sp > 0 ? `+${fmtG(sp)}` : "— G")}</span>
          </div>`;
        }).join("")
      : `<div style="text-align:center;opacity:.65;padding:24px 8px">${L2("Нет неэкипированного снаряжения для продажи", "No unequipped gear to sell")}</div>`;
  };

  const paint = () => {
    if (!root) return;
    const q = (sel) => root.querySelector(sel);
    const a = actor();
    applyShopTheme(q(".sw25-shop"), a);

    // Hero buyer info
    const gold = Number(a?.system?.money) || 0;
    const av = q(".shop-avatar");
    if (av) av.src = a?.img || "icons/svg/mystery-man.svg";
    const eff = a ? effectiveStrength(a) : { str: 0, raw: 0, half: false };
    const strEl = q(".shop-str-pill");
    if (strEl) {
      strEl.textContent = eff.half
        ? `💪 ${L2("Сила экип.", "Wield Str")}: ${eff.str} (${eff.raw}/2)`
        : `💪 ${L2("Сила экип.", "Wield Str")}: ${eff.str}`;
    }
    const subEl = q(".shop-actor-sub");
    if (subEl) subEl.textContent = actorClassesLine(a);

    const f = factor(), e = mode === "buy" ? disgraceEffect(a) : null;
    const sum = f == null ? 0 : total();
    const after = mode === "sell" ? gold + sum : gold - sum;
    const cur = activeCart();
    const cnt = cur.reduce((s, l) => s + l.qty, 0);

    q(".shop-money").textContent = fmtG(gold);
    const deltaEl = q(".shop-delta");
    if (deltaEl) {
      if (cur.length && f != null) {
        deltaEl.style.display = "";
        deltaEl.textContent = `→ ${fmtG(after)}`;
        deltaEl.style.background = (mode === "buy" && after < 0) ? "#991b1b" : (mode === "sell" ? "#166534" : "rgba(255,255,255,.16)");
      } else {
        deltaEl.style.display = "none";
      }
    }

    // Cart header & rows
    const cHdr = q(".shop-cart-hdr");
    if (cHdr) cHdr.textContent = mode === "sell" ? L2("К продаже (50%)", "Sell Receipt (50%)") : L2("Корзина покупки", "Shopping Cart");
    const cCnt = q(".shop-cart-cnt");
    if (cCnt) cCnt.textContent = String(cnt);
    const cClr = q(".shop-clear");
    if (cClr) cClr.style.display = cur.length ? "" : "none";

    q(".shop-rows").innerHTML = cur.length
      ? cur.map((l, i) => {
          const r = mode === "buy" ? checkEquipRequirement(l.item, a) : { ok: true };
          const st = mode === "sell" ? sellStatusOf(l.item) : null;
          const isRing = mode === "buy" && needsRingConfig(l.item);
          const editPrice = !l.fixed || game.user.isGM;
          const unitEff = mode === "buy" && f != null ? Math.ceil(l.price * f) : l.price;
          const img = l.item.img || "icons/svg/item-bag.svg";
          const sellTag = st?.hasAbyss ? `<span class="sw25-shop-chip" style="background:#f3e8ff;color:#6b21a8">${L2("Бездна", "Abyss")}</span>`
            : st?.hasUpg ? `<span class="sw25-shop-chip" style="background:#dbeafe;color:#1e40af">${L2("Улучш.", "Upgraded")}</span>` : "";

          return `<div class="sw25-shop-cart-card" data-i="${i}">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
              <div style="display:flex;align-items:center;gap:6px;min-width:0">
                <img src="${esc(img)}" alt="" style="width:24px;height:24px;border-radius:5px;object-fit:cover;flex:0 0 auto;background:var(--sh-pill)">
                <span style="font-weight:700;font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(l.item.name)}</span>
                ${sellTag}
              </div>
              <a data-del="${i}" title="${esc(L2("Убрать", "Remove"))}" style="opacity:.65;cursor:pointer;padding:0 3px"><i class="fa-solid fa-xmark"></i></a>
            </div>
            ${!r.ok ? `<div class="sw25-shop-chip warn" style="width:fit-content"><i class="fa-solid fa-triangle-exclamation"></i> ${esc(L2(`Нужна Сила ${r.req} (у вас ${r.str}) — только в руки`, `Needs Str ${r.req} (yours ${r.str}) — hold only`))}</div>` : ""}
            ${isRing ? `<div style="display:flex;flex-wrap:wrap;align-items:center;gap:3px">
              <span style="font-size:10.5px;opacity:.75;margin-right:2px">${L2("Стат:", "Stat:")}</span>
              ${RING_ABILITIES.map(([ab, , , sh]) => `<button type="button" class="sw25-shop-ringpill${(l.ringAb || "dex") === ab ? " active" : ""}" data-ring="${i}:${ab}">${L2(sh[0], sh[1])}</button>`).join("")}
            </div>` : ""}
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
              <div style="display:inline-flex;align-items:center;gap:4px">
                <button type="button" class="sw25-shop-step" data-step="${i}:-1">−</button>
                <span style="min-width:20px;text-align:center;font-weight:800;font-variant-numeric:tabular-nums">${l.qty}</span>
                <button type="button" class="sw25-shop-step" data-step="${i}:1">+</button>
                ${mode === "buy" && l.item.type === "item" ? `<button type="button" class="sw25-shop-step wide" data-step="${i}:5">+5</button>` : ""}
              </div>
              <div style="display:flex;align-items:center;gap:5px;font-variant-numeric:tabular-nums">
                ${editPrice ? `<input data-f="price" type="number" min="0" value="${l.price}" title="${esc(L2("Цена за 1 шт., G", "Unit price, G"))}" style="width:62px;height:22px;font-size:11.5px;text-align:right;padding:0 4px;border-radius:5px;border:1px solid rgba(128,128,128,.4);background:rgba(255,255,255,.7);color:#111">` : ""}
                <b style="font-size:12px">${mode === "sell" ? "+" : ""}${fmtG(unitEff * l.qty)}</b>
              </div>
            </div>
          </div>`;
        }).join("")
      : `<div style="text-align:center;opacity:.62;padding:26px 8px;border:1px solid var(--sh-border);border-radius:10px">${mode === "sell" ? L2("Выберите предметы слева для продажи", "Click items on the left to sell") : L2("Корзина пуста — выберите снаряжение в каталоге слева", "Cart is empty — pick gear from the catalog on the left")}</div>`;

    // Modes & panes visibility
    root.querySelectorAll(".shop-mode").forEach((b) => b.classList.toggle("active", b.dataset.mode === mode));
    const buyTools = q(".shop-buy-tools"), sellBanner = q(".shop-sell-banner");
    const listEl = q(".shop-world-list"), ownedEl = q(".shop-owned-list");
    if (buyTools) buyTools.style.display = mode === "buy" ? "flex" : "none";
    if (sellBanner) sellBanner.style.display = mode === "sell" ? "flex" : "none";
    if (listEl) listEl.style.display = mode === "buy" ? "flex" : "none";
    if (ownedEl) {
      ownedEl.style.display = mode === "sell" ? "flex" : "none";
      if (mode === "sell") paintOwned();
    }

    // Receipt summary
    const guildRow = q(".shop-guild-row");
    if (guildRow) guildRow.style.display = mode === "buy" ? "flex" : "none";
    const gMult = q(".shop-guild-mult");
    if (gMult) {
      gMult.textContent = f == null ? L2("Отказ", "Refused") : `×${Number(f).toFixed(1)}`;
      gMult.style.background = (f == null || f > 1) ? "#92400e" : "rgba(128,128,128,.2)";
      gMult.style.color = (f == null || f > 1) ? "#fef3c7" : "inherit";
    }
    q(".shop-rcp-cur").textContent = fmtG(gold);
    q(".shop-rcp-sum-lbl").textContent = mode === "sell" ? L2("Выручка:", "Sell Payout:") : L2("К оплате:", "Total Cost:");
    q(".shop-total").textContent = mode === "sell"
      ? `+${fmtG(sum)}`
      : (f == null ? "—" : (f === 1 ? fmtG(sum) : `${fmtG(sum)} (${base()} ×${f})`));
    q(".shop-total").title = e && !e.prevented ? L2("Позор: наценка Гильдии", "Disgrace: Guild surcharge") : "";

    const rAfter = q(".shop-rcp-after");
    if (rAfter) {
      rAfter.textContent = f == null ? "—" : fmtG(after);
      rAfter.style.color = (mode === "buy" && after < 0) ? "#f87171" : (mode === "sell" && sum > 0 ? "#4ade80" : "inherit");
    }

    const buyBtn = q(".shop-buy"), buyLbl = q(".shop-buy-lbl");
    if (buyBtn && buyLbl) {
      buyBtn.classList.toggle("sell", mode === "sell");
      buyBtn.classList.toggle("short", mode === "buy" && (f == null || after < 0));
      if (mode === "buy" && f == null) {
        buyLbl.textContent = L2("Гильдия не обслуживает", "Guild Refuses Service");
      } else if (mode === "buy" && after < 0) {
        buyLbl.textContent = L2(`Не хватает ${fmtG(Math.abs(after))}`, `Short by ${fmtG(Math.abs(after))}`);
      } else if (mode === "sell") {
        buyLbl.textContent = `${L2("Продать выбранное", "Sell Selected")} · +${fmtG(sum)}`;
      } else {
        buyLbl.textContent = `${L2("Купить снаряжение", "Purchase Gear")} · ${fmtG(sum)}`;
      }
    }

    if (mode === "buy") refreshCatalogView?.();
  };

  const addSellItem = (item) => {
    const a = actor();
    if (!item || !a || item.actor?.id !== a.id) return ui.notifications.warn(L2("Можно продавать только вещи выбранного персонажа.", "You can only sell items owned by the selected character."));
    if (!GEAR.includes(item.type)) return ui.notifications.warn(L2("Этот тип предмета нельзя продать.", "This item type cannot be sold."));
    if (item.system?.equip) return ui.notifications.warn(L2("Сначала снимите экипированный предмет.", "Unequip the item before selling it."));
    if (item.flags?.sw25?.inGolem) return ui.notifications.warn(L2("Предмет установлен в големе.", "This item is installed in a golem."));
    const st = sellStatusOf(item);
    if (st.carriedCurse && !game.user.isGM) {
      return ui.notifications.warn(L2("Проклятие Бездны («при себе») не позволяет избавиться от этого предмета.", "An Abyss Curse (“while carried”) prevents parting with this item."));
    }
    const maxQty = Math.max(1, Number(item.system?.quantity) || 1);
    const basePrice = parsePrice(item.system?.price);
    const sellPrice = Math.floor(basePrice / 2);
    const ex = sellCart.find((l) => l.item.id === item.id);
    if (ex) {
      if (ex.qty < maxQty) ex.qty += 1;
      else ui.notifications.warn(L2(`У персонажа всего ${maxQty} шт.`, `The character only has ${maxQty}.`));
    } else {
      sellCart.push({ item, price: sellPrice, qty: 1, maxQty, fixed: basePrice > 0 });
    }
    paint();
  };

  const addItem = async (data) => {
    if (data?.type !== "Item") return ui.notifications.warn(L2("Можно перетаскивать только предметы.", "Only items can be dropped here."));
    const item = data.uuid ? await fromUuid(data.uuid) : null;
    if (!item) return;
    if (mode === "sell") return addSellItem(item);
    const price = parsePrice(item.system?.price);
    if (!price) ui.notifications.warn(L2(`У «${item.name}» не указана цена — введите её в корзине.`, `“${item.name}” has no price — enter it in the cart.`));
    if (needsRingConfig(item)) {
      cart.push({ item, price, qty: 1, fixed: price > 0, ringAb: "dex" });
    } else {
      const ex = cart.find((l) => l.item.uuid === item.uuid);
      if (ex) ex.qty += 1; else cart.push({ item, price, qty: 1, fixed: price > 0 });
    }
    paint();
  };

  let buying = false;
  const buy = async () => {
    if (buying) return false;
    buying = true;
    try { return mode === "sell" ? await doSell() : await doBuy(); } finally { buying = false; }
  };
  const doSell = async () => {
    const a = actor();
    if (!a) return false;
    if (!sellCart.length) { ui.notifications.warn(L2("Корзина продажи пуста.", "The sell cart is empty.")); return false; }
    if (sellCart.some((l) => l.price <= 0)) { ui.notifications.warn(L2("Укажите цену продажи для всех предметов.", "Enter a sell price for all items.")); return false; }
    let warnSpecial = false;
    for (const l of sellCart) {
      const live = a.items.get(l.item.id);
      const have = Number(live?.system?.quantity ?? 1);
      if (!live || live.system?.equip || l.qty > have) {
        ui.notifications.warn(L2(`Предмет «${l.item.name}» больше недоступен для продажи.`, `“${l.item.name}” is no longer available to sell.`));
        return false;
      }
      const st = sellStatusOf(live);
      if (st.carriedCurse && !game.user.isGM) {
        ui.notifications.warn(L2("Проклятие Бездны («при себе») не позволяет избавиться от этого предмета.", "An Abyss Curse (“while carried”) prevents parting with this item."));
        return false;
      }
      if (st.hasUpg || st.hasAbyss) warnSpecial = true;
    }
    if (warnSpecial) {
      const ok = await DialogV2.confirm({
        window: { title: L2("Продажа улучшенного снаряжения", "Sell upgraded gear") },
        content: `<p>${L2("В корзине есть предметы с улучшениями кузнеца или Бездны. Продать их?", "Some items in the sell cart have smithy upgrades or Abyss enhancements. Sell them anyway?")}</p>`,
        rejectClose: false,
      });
      if (!ok) return false;
    }
    const gain = sellCart.reduce((s, l) => s + l.price * l.qty, 0), gold = Number(a.system?.money) || 0;
    const rows = sellCart.map((l) => `${esc(l.item.name)}${l.qty > 1 ? ` ×${l.qty}` : ""} — +${l.price * l.qty} G`).join("<br>");
    for (const l of sellCart) {
      const live = a.items.get(l.item.id);
      if (!live) continue;
      if ("quantity" in (live.system ?? {})) {
        const curQ = Number(live.system.quantity) || 1;
        if (curQ > l.qty) await live.update({ "system.quantity": curQ - l.qty });
        else await live.delete();
      } else {
        await live.delete();
      }
    }
    await a.update({ "system.money": gold + gain });
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: a }),
      content: `<p><b>${esc(a.name)}</b> ${L2("продаёт", "sells")}:</p><p>${rows}</p><hr><p>${L2("Итого", "Total")}: <b>+${gain} G</b> (${gold} → ${gold + gain} G)</p>`,
    });
    sellCart.length = 0;
    paint();
    return true;
  };
  const doBuy = async () => {
    const a = actor();
    if (!a) return false;
    if (!cart.length) { ui.notifications.warn(L2("Корзина пуста.", "The cart is empty.")); return false; }
    const sum = total(), gold = Number(a.system.money) || 0;
    if (factor() == null) { ui.notifications.warn(L2(`${a.name}: из-за позора Гильдия не обслуживает.`, `${a.name}: the Guild refuses service because of the disgrace.`)); return false; }
    if (cart.some((l) => !l.price)) { ui.notifications.warn(L2("У некоторых предметов не указана цена.", "Some items have no price.")); return false; }
    if (gold < sum) { ui.notifications.error(L2(`${a.name}: не хватает денег (${gold} G из ${sum} G).`, `${a.name} cannot afford it (${gold} G of ${sum} G).`)); return false; }
    const ringPicks = await resolveCartRings(cart);
    if (!ringPicks) return false;
    await a.update({ "system.money": gold - sum });
    try { await giveItems(a, cart, ringPicks); }
    catch (err) {
      console.error(err);
      await a.update({ "system.money": gold });
      ui.notifications.error(L2("Не удалось выдать предметы — деньги возвращены.", "Could not hand out the items — the money was refunded."));
      return false;
    }
    const rows = cart.map((l) => {
      if (ringPicks.has(l)) {
        const baseName = cleanRingBaseName(l.item.name);
        return ringPicks.get(l).map((ab) => `${esc(`${baseName} (${abilityLabel(ab)})`)} — ${l.price} G`).join("<br>");
      }
      return `${esc(l.item.name)}${l.qty > 1 ? ` ×${l.qty}` : ""} — ${l.price * l.qty} G`;
    }).join("<br>");
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: a }),
      content: `<p><b>${esc(a.name)}</b> ${L2("покупает", "buys")}:</p><p>${rows}</p><hr><p>${L2("Итого", "Total")}: <b>${sum} G</b> (${gold} → ${gold - sum} G)</p>`,
    });
    cart.length = 0;
    paint();
    return true;
  };

  const dlg = new DialogV2({
    classes: ["sw25-shop-dlg"],
    window: { title: L2("Магазин Гильдии", "Adventurer's Guild Shop"), resizable: true },
    position: { width: 880 },
    content,
    buttons: [
      { action: "close", label: L2("Закрыть", "Close") },
    ],
  });
  await dlg.render(true);
  root = dlg.element;
  root.classList.add("sw25-shop-dlg");

  const drop = root.querySelector(".shop-drop");
  drop.addEventListener("dragover", (e) => { e.preventDefault(); drop.style.background = "rgba(255,255,255,.1)"; });
  drop.addEventListener("dragleave", () => { drop.style.background = ""; });
  const onDrop = async (e) => {
    e.preventDefault(); drop.style.background = "";
    let data; try { data = JSON.parse(e.dataTransfer.getData("text/plain")); } catch { return; }
    await addItem(data);
  };

  // Auto-loaded gear catalog (compendiums + world gear)
  (async () => {
    const STAT_FIELDS = ["img", "system.power", "system.cvalue", "system.usage", "system.hit", "system.dmod", "system.pp", "system.dodge", "system.reqstr"];
    const cats = [];
    for (const p of game.packs) {
      if (p.documentName !== "Item" || !p.visible || SKIP_PACKS.has(p.metadata?.name)) continue;
      let idx; try { idx = await p.getIndex({ fields: ["system.price", "flags.sw25.enh", "flags.sw25.curse"] }); } catch { continue; }
      if (idx.some((e) => GEAR.includes(e.type) && !e.flags?.sw25?.enh && !e.flags?.sw25?.curse && parsePrice(e.system?.price) > 0)) cats.push(p);
    }
    const lng = game.i18n.lang;
    const cyr = (p) => /[\u0400-\u04FF]/.test(p.title);
    const show = [...cats].sort((a, b) => Number(lng === "ru" ? cyr(b) : !cyr(b)) - Number(lng === "ru" ? cyr(a) : !cyr(a)));
    const world = game.items.filter((i) => GEAR.includes(i.type) && parsePrice(i.system?.price) > 0 && i.testUserPermission(game.user, "OBSERVER"));
    if (!root?.isConnected) return;

    const bar = root.querySelector(".shop-cats");
    const typeBar = root.querySelector(".shop-type-bar");
    const rankBar = root.querySelector(".shop-rank-bar");
    const affordBtn = root.querySelector(".shop-fafford-btn");
    const qInput = root.querySelector(".shop-world-q");
    const listEl = root.querySelector(".shop-world-list");
    if (!bar || !listEl) return;

    const TYPE_BTNS = [
      ["all", ["Все", "All"]],
      ["weapon", ["⚔️ Оружие", "⚔️ Weapons"]],
      ["armor", ["🛡️ Броня", "🛡️ Armor"]],
      ["accessory", ["💍 Аксессуары", "💍 Accessories"]],
      ["item", ["🎒 Вещи", "🎒 Gear"]],
    ];
    let fType = "all", fRank = "", fAfford = false;
    const multiSources = (world.length > 0 ? 1 : 0) + show.length > 1;
    let curSrc = multiSources ? "all" : (show[0]?.collection ?? (world.length ? "world" : ""));

    bar.innerHTML = (multiSources ? `<button type="button" class="sw25-shop-pillbtn" data-src="all">${L2("Все", "All")}</button>` : "")
      + (world.length ? `<button type="button" class="sw25-shop-pillbtn" data-src="world"><i class="fa-solid fa-globe"></i> ${L2("Мир", "World")} (${world.length})</button>` : "")
      + show.map((p) => `<button type="button" class="sw25-shop-pillbtn" data-src="${esc(p.collection)}" data-pack="${esc(p.collection)}" title="${esc(L2("Shift+клик — открыть окно компендиума", "Shift+click to open compendium window"))}"><i class="fa-solid fa-book-open"></i> ${esc(p.title)}</button>`).join("");

    typeBar.innerHTML = TYPE_BTNS.map(([t, l]) => `<button type="button" class="sw25-shop-pillbtn shop-ftype" data-type="${t}">${L2(l[0], l[1])}</button>`).join("");
    rankBar.innerHTML = ["B", "A", "S", "SS"].map((rk) => `<button type="button" class="sw25-shop-rk rk-${rk} shop-frank-chip" data-rk="${rk}" title="${esc(L2(`Ранг ${rk}`, `Rank ${rk}`))}">${rk}</button>`).join("");

    const path = (f) => { const n = []; while (f) { n.unshift(f.name); f = f.folder; } return n.join(" / ") || L2("Прочее", "Other"); };
    const cache = new Map();
    const rowsOfSingle = async (src) => {
      if (cache.has(src)) return cache.get(src);
      let out = [];
      if (src === "world") {
        out = world.map((i) => ({ uuid: i.uuid, img: i.img, name: i.name, type: i.type, sys: i.system, price: i.system?.price, rank: i.system?.rank, g: path(i.folder) }));
      } else {
        const p = game.packs.get(src);
        if (p) {
          const idx = await p.getIndex({ fields: ["system.price", "system.rank", "folder", "flags.sw25.enh", "flags.sw25.curse", ...STAT_FIELDS] });
          out = [...idx].filter((e) => GEAR.includes(e.type) && !e.flags?.sw25?.enh && !e.flags?.sw25?.curse && parsePrice(e.system?.price) > 0)
            .map((e) => ({ uuid: e.uuid, img: e.img, name: e.name, type: e.type, sys: e.system, price: e.system?.price, rank: e.system?.rank, g: path(p.folders.get(e.folder)) }));
        }
      }
      cache.set(src, out);
      return out;
    };
    const rowsOf = async (src) => {
      if (!src) return [];
      if (src !== "all") return rowsOfSingle(src);
      const chunks = await Promise.all([
        ...(world.length ? [rowsOfSingle("world")] : []),
        ...show.map((p) => rowsOfSingle(p.collection)),
      ]);
      return chunks.flat();
    };

    const sg = (n) => (n > 0 ? `+${n}` : `${n}`);
    const statChips = (r, effStr) => {
      const s = r.sys ?? {}, n = (v) => Number(v) || 0, chips = [];
      if (r.type === "weapon") {
        if (s.power !== null && s.power !== undefined && s.power !== "") chips.push({ t: `⚡ k${s.power}@${n(s.cvalue) || 10}` });
        const u = CONFIG.SW25?.weaponUsages?.[s.usage]; if (u) chips.push({ t: game.i18n.localize(u) });
        if (n(s.hit)) chips.push({ t: `${L2("Точн", "Acc")} ${sg(n(s.hit))}` });
        if (n(s.dmod)) chips.push({ t: `${L2("Урон", "Dmg")} ${sg(n(s.dmod))}` });
      } else if (r.type === "armor") {
        chips.push({ t: `🛡️ ${L2("Защ", "Def")} ${n(s.pp)}` });
        if (n(s.dodge)) chips.push({ t: `${L2("Укл", "Eva")} ${sg(n(s.dodge))}` });
      }
      const rStr = parseInt(String(s.reqstr ?? "").replace(/[^\d]/g, ""), 10) || 0;
      if (["weapon", "armor"].includes(r.type) && rStr > 0) {
        const warn = rStr > effStr;
        chips.push({ t: `${warn ? "⚠️ " : "💪 "}${L2("Сила", "Str")} ${rStr}`, warn });
      }
      return chips;
    };

    let currentRows = [];
    const renderRows = () => {
      if (!root?.isConnected) return;
      const a = actor();
      const gold = Number(a?.system?.money) || 0;
      const fac = factor();
      const effStr = a ? effectiveStrength(a).str : 99;
      const q = (qInput?.value ?? "").trim().toLowerCase();

      bar.querySelectorAll("[data-src]").forEach((b) => b.classList.toggle("active", b.dataset.src === curSrc));
      typeBar.querySelectorAll(".shop-ftype").forEach((b) => b.classList.toggle("active", b.dataset.type === fType));
      rankBar.querySelectorAll(".shop-frank-chip").forEach((b) => b.classList.toggle("active", b.dataset.rk === fRank));
      affordBtn?.classList.toggle("fit-on", fAfford);

      const cartCounts = new Map();
      for (const c of cart) cartCounts.set(c.item.uuid, (cartCounts.get(c.item.uuid) || 0) + c.qty);

      const groups = new Map();
      for (const r of currentRows) {
        if (q && !r.name.toLowerCase().includes(q)) continue;
        if (fType !== "all" && r.type !== fType) continue;
        const rk = String(r.rank ?? "").trim().toUpperCase();
        if (fRank && rk !== fRank) continue;
        const pNum = parsePrice(r.price);
        const effP = fac == null ? pNum : Math.ceil(pNum * fac);
        const rStr = parseInt(String(r.sys?.reqstr ?? "").replace(/[^\d]/g, ""), 10) || 0;
        const reqOk = checkEquipRequirement({ type: r.type, system: { reqstr: rStr } }, a).ok;
        if (fAfford && (fac == null || effP > gold || !reqOk)) continue;
        if (!groups.has(r.g)) groups.set(r.g, []);
        groups.get(r.g).push({ r, rk, pNum, effP, reqOk });
      }

      if (!groups.size) {
        listEl.innerHTML = `<div style="text-align:center;opacity:.65;padding:28px 8px">${currentRows.length ? L2("Ничего не найдено под выбранные фильтры", "No items match the current filters") : L2("В мире пока нет каталогов снаряжения — перетащите предметы в корзину", "No gear catalogs found — drag & drop items into the cart")}</div>`;
        return;
      }

      listEl.innerHTML = [...groups].map(([gName, arr]) => `
        <div class="shop-wg" style="display:flex;flex-direction:column;gap:5px">
          <div><span class="sw25-shop-grp-hdr">${esc(gName)}</span></div>
          ${arr.map(({ r, rk, effP }) => {
            const cnt = cartCounts.get(r.uuid) || 0;
            const short = fac == null || effP > gold;
            const chips = statChips(r, effStr);
            const img = r.img || "icons/svg/item-bag.svg";
            const rkCls = ["B", "A", "S", "SS"].includes(rk) ? `rk-${rk}` : "rk-B";
            return `<div class="sw25-shop-card clickable shop-wi${cnt ? " in-cart" : ""}" data-uuid="${esc(r.uuid)}" title="${esc(L2("Клик — добавить в корзину", "Click to add to cart"))}">
              <div style="display:flex;align-items:center;gap:8px;min-width:0">
                <img class="sw25-shop-thumb" src="${esc(img)}" alt="">
                <div style="min-width:0">
                  <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap">
                    ${rk ? `<span class="sw25-shop-rk ${rkCls}">${esc(rk)}</span>` : ""}
                    <span style="font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(r.name)}</span>
                    ${cnt ? `<span style="padding:0 6px;border-radius:999px;background:var(--sh-accent);color:var(--sh-accent-txt);font-size:10.5px;font-weight:800">×${cnt}</span>` : ""}
                  </div>
                  ${chips.length ? `<div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:2px">${chips.map((c) => `<span class="sw25-shop-chip${c.warn ? " warn" : ""}">${esc(c.t)}</span>`).join("")}</div>` : ""}
                </div>
              </div>
              <div style="display:flex;align-items:center;gap:5px;flex:0 0 auto">
                <a class="sw25-shop-eye shop-eye" data-uuid="${esc(r.uuid)}" title="${esc(L2("Открыть карточку предмета", "Preview item sheet"))}"><i class="fa-solid fa-eye"></i></a>
                <button type="button" class="sw25-shop-addbtn${short ? " short" : ""}">+ ${effP ? fmtG(effP) : "— G"}</button>
              </div>
            </div>`;
          }).join("")}
        </div>`).join("");
    };

    const loadSource = async (src) => {
      curSrc = src;
      try {
        currentRows = (await rowsOf(src)).slice().sort((x, y) => String(x.g ?? "").localeCompare(String(y.g ?? "")) || String(x.name ?? "").localeCompare(String(y.name ?? "")));
      } catch (err) {
        console.error("SW25 | shop catalog", err);
        currentRows = [];
      }
      renderRows();
    };

    refreshCatalogView = renderRows;

    bar.addEventListener("click", (e) => {
      const b = e.target.closest("[data-src]"); if (!b) return;
      if (b.dataset.pack && e.shiftKey) return game.packs.get(b.dataset.pack)?.render(true);
      loadSource(b.dataset.src);
    });
    typeBar.addEventListener("click", (e) => {
      const b = e.target.closest(".shop-ftype"); if (!b) return;
      fType = b.dataset.type || "all";
      renderRows();
    });
    rankBar.addEventListener("click", (e) => {
      const b = e.target.closest(".shop-frank-chip"); if (!b) return;
      fRank = fRank === b.dataset.rk ? "" : b.dataset.rk;
      renderRows();
    });
    affordBtn?.addEventListener("click", () => { fAfford = !fAfford; renderRows(); });
    qInput?.addEventListener("input", renderRows);
    listEl.addEventListener("click", async (e) => {
      const eye = e.target.closest(".shop-eye");
      if (eye) {
        e.preventDefault(); e.stopPropagation();
        const doc = await fromUuid(eye.dataset.uuid);
        doc?.sheet?.render(true);
        return;
      }
      const r = e.target.closest(".shop-wi");
      if (r) addItem({ type: "Item", uuid: r.dataset.uuid });
    });

    await loadSource(curSrc);
  })();

  root.querySelector(".sw25-shop").addEventListener("drop", onDrop);
  root.querySelector(".sw25-shop").addEventListener("dragover", (e) => e.preventDefault());
  root.addEventListener("change", (e) => {
    const t = e.target;
    if (t.classList.contains("shop-buyer")) { buyerId = t.value; sellCart.length = 0; return paint(); }
    if (t.classList.contains("shop-guild")) { guild = t.checked; return paint(); }
    const card = t.closest("[data-i]"); if (!card || !t.dataset.f) return;
    const cur = activeCart(), l = cur[Number(card.dataset.i)]; if (!l) return;
    if (t.dataset.f === "price" && l.fixed && !game.user.isGM) return paint();
    let v = Math.max(t.dataset.f === "qty" ? 1 : 0, parseInt(t.value, 10) || 0);
    if (t.dataset.f === "qty" && l.maxQty) v = Math.min(l.maxQty, v);
    l[t.dataset.f] = v;
    paint();
  });
  root.addEventListener("click", (e) => {
    const mb = e.target.closest(".shop-mode");
    if (mb) { mode = mb.dataset.mode; paint(); return; }
    if (e.target.closest(".shop-clear")) { e.preventDefault(); activeCart().length = 0; paint(); return; }
    const si = e.target.closest(".shop-si");
    if (si) { const it = actor()?.items?.get(si.dataset.id); if (it) addSellItem(it); return; }
    if (e.target.closest(".shop-buy")) { e.preventDefault(); buy(); return; }
    const rng = e.target.closest("[data-ring]");
    if (rng) {
      const [ix, ab] = rng.dataset.ring.split(":");
      if (cart[Number(ix)]) { cart[Number(ix)].ringAb = ab; paint(); }
      return;
    }
    const stp = e.target.closest("[data-step]");
    if (stp) {
      const [ix, d] = stp.dataset.step.split(":").map(Number);
      const cur = activeCart(), l = cur[ix];
      if (l) {
        const next = l.qty + d;
        if (next <= 0) cur.splice(ix, 1);
        else l.qty = l.maxQty ? Math.min(l.maxQty, next) : next;
        paint();
      }
      return;
    }
    const b = e.target.closest("[data-del]"); if (!b) return;
    activeCart().splice(Number(b.dataset.del), 1); paint();
  });
  paint();
}

function injectCharacterSheetShopUI(app, html) {
  const actor = app?.actor ?? app?.document;
  if (!actor || actor.type !== "character" || !actor.isOwner) return;
  const root = html instanceof HTMLElement ? html : html?.[0];
  if (!root) return;

  // 1) Quick Shop & Smithy buttons next to system.money on the Items tab
  // Note: on .sw25n, .grid-span-3 has display:none in CSS, so insert directly into .grid before .resource-label!
  const moneyInput = root.querySelector('.tab[data-tab="items"] input[name="system.money"]');
  const moneyGrid = moneyInput?.closest(".grid") ?? null;
  if (moneyGrid && !moneyGrid.querySelector(".sw25-sheet-shop-bar")) {
    const isNewSheet = Boolean(root.classList?.contains("sw25n") || root.closest?.(".sw25n") || root.querySelector?.(".sw25n"));
    const bar = document.createElement("div");
    bar.className = "sw25-sheet-shop-bar";

    const sBtn = document.createElement("button");
    sBtn.type = "button";
    sBtn.className = "sw25-sheet-shop-btn";
    sBtn.innerHTML = `<i class="fa-solid fa-coins"></i> ${L2("Магазин", "Shop")}`;
    sBtn.addEventListener("click", (ev) => { ev.preventDefault(); openShop(actor); });

    const fBtn = document.createElement("button");
    fBtn.type = "button";
    fBtn.className = "sw25-sheet-forge-btn";
    fBtn.innerHTML = `<i class="fa-solid fa-hammer"></i> ${L2("Кузница", "Smithy")}`;
    fBtn.addEventListener("click", (ev) => { ev.preventDefault(); game.sw25?.forge?.(actor); });

    bar.append(sBtn, fBtn);
    if (isNewSheet) {
      bar.style.cssText = "display:flex;gap:8px;align-items:center;margin-right:auto";
      moneyGrid.prepend(bar);
    } else {
      bar.style.cssText = "display:flex;gap:6px;align-items:center;height:100%";
      const btnCss = "width:auto;flex:0 0 auto;padding:0 10px;height:26px;line-height:24px;font-size:12px;cursor:pointer";
      sBtn.style.cssText = btnCss;
      fBtn.style.cssText = btnCss;
      const span3 = moneyGrid.querySelector(".grid-span-3") ?? moneyGrid;
      span3.appendChild(bar);
    }
  }

  // 2) Shatter (or configure) button on Ability-Enhancing Ring / Bracelet rows
  for (const row of root.querySelectorAll("li.item[data-item-id]")) {
    if (row.querySelector(".sw25-ring-shatter, .sw25-ring-cfg")) continue;
    const it = actor.items.get(row.dataset.itemId);
    if (!it || it.type !== "accessory") continue;
    const info = ringInfoOf(it);
    const uncfg = !info && needsRingConfig(it);
    if (!info && !uncfg) continue;

    const acts = row.querySelector(".n-row-acts");
    const topCtrls = row.querySelector(":scope > .flexrow .item-controls");
    const topFlex = row.querySelector(":scope > .flexrow");
    const a = document.createElement("a");
    if (info) {
      const tip = L2(
        `Разбить: +${info.shatter} (${abilityLabel(info.ab)}) на 1 раунд`,
        `Shatter: +${info.shatter} (${abilityLabel(info.ab)}) for 1 round`
      );
      a.className = acts ? "n-btn sw25-ring-shatter" : "item-control sw25-ring-shatter";
      a.title = tip;
      a.dataset.tooltip = tip;
      if (acts) {
        a.innerHTML = `<i class="fa-solid fa-burst"></i> +${info.shatter}`;
      } else {
        a.style.cssText = "color:#d9534f;margin-right:4px";
        a.innerHTML = `<i class="fa-solid fa-burst"></i>`;
      }
      a.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        shatterAbilityRing(actor, it);
      });
    } else {
      const tip = L2("Выбрать характеристику", "Choose ability");
      a.className = acts ? "n-btn sw25-ring-cfg" : "item-control sw25-ring-cfg";
      a.title = tip;
      a.dataset.tooltip = tip;
      if (!acts) a.style.cssText = "margin-right:4px";
      a.innerHTML = `<i class="fa-solid fa-wand-magic-sparkles"></i>`;
      a.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        configureAbilityRingItem(it);
      });
    }

    if (acts) acts.prepend(a);
    else if (topCtrls) { topCtrls.style.flex = "0 0 auto"; topCtrls.prepend(a); }
    else if (topFlex) topFlex.appendChild(a);
  }
}

export function registerShop() {
  if (!document.getElementById("sw25-shop-sheet-style")) {
    const st = document.createElement("style");
    st.id = "sw25-shop-sheet-style";
    st.textContent = `
      .sw25n .n-body > .tab.items > div > .grid { display:flex; align-items:center; gap:8px; }
      .sw25n .n-body > .tab.items > div > .grid .sw25-sheet-shop-btn,
      .sw25n .n-body > .tab.items > div > .grid .sw25-sheet-forge-btn {
        width:auto; flex:0 0 auto; display:inline-flex; align-items:center; gap:6px;
        height:34px; padding:0 14px; border-radius:999px; cursor:pointer;
        background:var(--sw-well); border:1px solid var(--sw-ctl-line); color:var(--sw-brass-hi);
        font-family:var(--sw-f-label); font-weight:700; font-size:13.5px; letter-spacing:.04em;
      }
      .sw25n .n-body > .tab.items > div > .grid .sw25-sheet-shop-btn:hover,
      .sw25n .n-body > .tab.items > div > .grid .sw25-sheet-forge-btn:hover {
        background:var(--sw-brass); color:var(--sw-brass-ink); border-color:var(--sw-brass); text-shadow:none;
      }
    `;
    document.head.appendChild(st);
  }
  game.sw25 ??= {};
  game.sw25.shop = openShop;
  game.sw25.rings = { shatter: shatterAbilityRing, configure: configureAbilityRingItem, spec: abilityRingSpec };
  Hooks.on("renderItemDirectory", (app, html) => {
    const root = html instanceof HTMLElement ? html : html?.[0];
    if (!root || root.querySelector(".sw25-shop-btn")) return;
    const btn = document.createElement("button");
    btn.type = "button"; btn.className = "sw25-shop-btn";
    btn.innerHTML = `<i class="fa-solid fa-coins"></i> ${L2("Магазин", "Shop")}`;
    btn.addEventListener("click", () => openShop());
    (root.querySelector(".header-actions, .directory-header .action-buttons, header") ?? root).appendChild(btn);
  });
  Hooks.on("renderActorSheet", injectCharacterSheetShopUI);
  Hooks.on("createItem", (item, _options, userId) => {
    if (userId !== game.user.id) return;
    if (!item.actor || item.actor.type !== "character") return;
    if (needsRingConfig(item)) configureAbilityRingItem(item);
  });
}
