/*
 * Sword World 2.5 Plus (sw25-ru)
 * Copyright (c) 2026 IIP0CTOy. All rights reserved.⁠​‌​​‌​​‌​‌​​‌​​‌​‌​‌​​​​​​‌‌​​​​​‌​​​​‌‌​‌​‌​‌​​​‌​​‌‌‌‌​‌‌‌‌​​‌​​‌​‌‌‌‌​‌‌‌​​‌‌​‌‌‌​‌‌‌​​‌‌​​‌​​​‌‌​‌​‌​​‌​‌‌​‌​‌‌‌​​‌​​‌‌‌​‌​‌​​‌​‌‌‌‌​​‌‌‌​​​​​‌‌​​​‌​​‌‌​​‌​​‌‌​​‌‌​​​‌‌‌​​‌​​‌‌​​​​⁠
 * NOT covered by the MIT License of this repository (since 2.4.1-ru.11.3): see LICENSE-RESERVED.txt.
 */
import { SW25ActorSheet } from "./actor-sheet.mjs";
import { dailyCheck, dailyMark } from "../helpers/rest.mjs";
import { isItem, findClassItem } from "../helpers/names.mjs";
import { canon } from "../helpers/ability-names.mjs";
import { starterPack } from "../helpers/starter.mjs";
import { makoSplit, makoCommit } from "../helpers/mako.mjs";
import { L2 } from "../helpers/monstergen-i18n.mjs";
import { featOf } from "../helpers/feats.mjs";

/**
 * SW25-RU — new character sheet (redesign).
 *
 * A thin subclass of SW25ActorSheet: same getData(), same handlers, different
 * template and a single tab group. It is registered as a SECOND sheet for
 * characters (sw25.mjs), so the classic sheet stays the default and either can
 * be picked per actor from the window's "Sheet" button.
 *
 * Fellow mode (system.toFellow) is not supported by this sheet.
 */

// The stylesheet is injected here instead of system.json "styles" so that the
// sheet works after a plain F5, without relaunching the world.
// TODO: move to system.json once the redesign is accepted.
const CSS_PATH = "systems/sw25-ru/css/sw25-sheet-new.css";
if (!document.querySelector(`link[data-sw25n]`)) {
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.dataset.sw25n = "1";
  link.href = foundry.utils.getRoute(CSS_PATH);
  document.head.appendChild(link);
}

// Item types that can be starred onto the Combat tab: checks go to the
// "Checks" card, everything else to the Favourites card.
const STARRABLE = new Set([
  "spell", "enhancearts", "magicalsong", "ridingtrick", "alchemytech",
  "phasearea", "tactics", "infusion", "barbarousskill", "essenceweave",
  "combatability", "raceability", "otherfeature", "item", "check",
]);

/* ---------------------------------------------------------------------------
 * Techniques (enhancearts) in one click: pay MP, put the item's template
 * effect(s) on the actor for the technique's duration, post a short card.
 * Techniques that roll power keep the classic castSpell() path.
 * ------------------------------------------------------------------------- */
const esc = (v) => foundry.utils.escapeHTML(String(v ?? ""));
// strings live in lang/*.json under SW25.NewSheet
const T = (k, d) => (d ? game.i18n.format(`SW25.NewSheet.${k}`, d) : game.i18n.localize(`SW25.NewSheet.${k}`));

/** "30 секунд (3 р.)" / "3r" -> 3, "3 минуты (18 р.)" / "3m" -> 18, "1 час" / "1h" -> 360, instant/unknown -> null */
function techniqueRounds(time) {
  const t = String(time ?? "").normalize("NFKC").toLowerCase().trim();   // 「30秒（3ラウンド）」 -> "(3ラウンド)"
  let m = t.match(/\((\d+)\s*(?:р|r|ラウンド)/);
  if (m) return Number(m[1]);
  m = t.match(/(?:^|\b)(\d+)\s*(?:раунд\w*|rounds?|r\b|р(?:\.|\b)|ラウンド)/);
  if (m) return Number(m[1]);
  m = t.match(/(?:^|\b)(\d+)\s*(?:час\w*|hours?|hrs?|h\b|ч(?:\.|\b)|時間)/);
  if (m) return Number(m[1]) * 360;
  m = t.match(/(?:^|\b)(\d+)\s*(?:мин\w*|minutes?|mins?|m\b|м(?:\.|\b)|分)/);
  if (m) return Number(m[1]) * 6;
  m = t.match(/(?:^|\b)(\d+)\s*(?:дн\w*|день|дня|суток|days?|d\b|日)/);
  if (m) return Number(m[1]) * 8640;
  m = t.match(/(?:^|\b)(\d+)\s*(?:сек\w*|seconds?|secs?|s\b|с(?:\.|\b)|秒)/);
  if (m) return Math.max(1, Math.round(Number(m[1]) / 10));
  return null;
}

// Fallback for owned copies when neither the item nor the compendium entry
// carries an ActiveEffect (the compendium is the source of truth).
const TECH_FX = {
  "кошачьи глаза": [["system.attributes.efhitmod", 1]],
  "медвежья мышца": [["system.abilities.str.efmodify", 2]],
};
// Book default: a technique costs 3 MP unless stated otherwise.
const TECH_MP = 3;
const techKey = (name) => String(name ?? "").trim().toLowerCase().replace(/ё/g, "е");

/**
 * Effect templates for a technique: the item's own effects, else the effects
 * of its compendium source (owned copies sometimes lose them), else the small
 * built-in table above.
 */
async function techniqueTemplates(item) {
  let list = item.effects.map((e) => e.toObject());
  if (!list.length) {
    let src = null;
    const uuid = item._stats?.compendiumSource ?? item.flags?.core?.sourceId;
    try {
      if (uuid) src = await fromUuid(uuid);
    } catch (_e) {
      src = null;
    }
    if (!src) {
      const pack = starterPack("techniques");
      if (pack && !pack.index.size) await pack.getIndex();
      const entry = pack?.index.find((x) => techKey(canon(x.name)) === techKey(canon(item.name)));
      if (entry) src = await pack.getDocument(entry._id);
    }
    if (src?.effects?.size) list = src.effects.map((e) => e.toObject());
  }
  if (!list.length) {
    const ch = TECH_FX[techKey(canon(item.name))];
    if (ch) {
      list = [
        {
          name: item.name,
          system: { changes: ch.map(([key, value]) => ({ key, type: "add", value, phase: "initial" })) },
        },
      ];
    }
  }
  return list;
}

export async function useTechnique(actor, item) {
  // old owned copies have an empty base cost (shown as 1): use the book value
  const blank = String(item.system.basempcost ?? "").trim() === "";
  const cost = blank
    ? (item.type === "raceability" ? 0 : Math.max(1, TECH_MP - (Number(actor.system.attributes?.efmpall) || 0)))
    : Number(item.system.mpcost) || 0;
  const mp = Number(actor.system.mp?.value) || 0;
  const split = await makoSplit(actor, cost, item.name);   // a mako stone may pay part of it
  if (!split) return null;
  if (split.mp > mp) {
    const other = cost - split.mp;
    ui.notifications.warn(other
      ? L2(`${item.name}: не хватает ОМ — требуется ${cost}, доступно ${mp + other} (${mp} своих + ${other}).`, `${item.name}: not enough MP — ${cost} needed, ${mp + other} available (${mp} own + ${other}).`)
      : T("NoMp", { name: item.name, cost, mp }));
    return null;
  }
  const rounds = techniqueRounds(item.system.time);

  // Template effects live on the item; the active copy lives on the actor.
  const c = game.combat;
  const nowTime = Math.floor(Number(game.time?.worldTime) || 0);
  const startInfo = rounds
    ? (c?.started
      ? {
          combat: c.id,
          combatant: c.combatant?.id ?? null,
          initiative: Number.isFinite(c.combatant?.initiative) ? c.combatant.initiative : null,
          round: Math.max(0, Math.floor(Number(c.round) || 0)),
          turn: Math.max(0, Math.floor(Number(c.turn) || 0)),
          time: nowTime,
        }
      : { combat: null, combatant: null, initiative: null, round: null, turn: null, time: nowTime })
    : null;
  const effects = (await techniqueTemplates(item)).map((d) => {
    delete d._id;
    d.name = item.name;
    d.img = item.img;
    d.transfer = false;
    d.disabled = false;
    d.origin = item.uuid;
    d.duration = rounds
      ? { value: rounds, units: "rounds", expiry: "turnStart", expired: false }
      : (d.duration?.value ? d.duration : { value: null, units: "seconds", expiry: null, expired: false });
    d.start = rounds ? startInfo : null;
    d.flags = foundry.utils.mergeObject(d.flags ?? {}, {
      sw25: { techFx: true, sourceName: actor.name, sourceId: `Actor.${actor.id}` },
    });
    return d;
  });

  // Timed technique without numbers (darkvision, wings, ...): a marker effect,
  // so the chip is visible on the sheet and expires with the duration.
  const marker = !effects.length && !!rounds;
  if (marker) {
    effects.push({
      name: item.name,
      img: item.img,
      transfer: false,
      disabled: false,
      origin: item.uuid,
      duration: { value: rounds, units: "rounds", expiry: "turnStart", expired: false },
      start: startInfo,
      flags: { sw25: { techFx: true, marker: true, sourceName: actor.name, sourceId: `Actor.${actor.id}` } },
    });
  }

  if (effects.length) {
    // using the same technique again refreshes it instead of stacking⁠​‌‌‌​​‌‌​‌‌‌​‌‌‌​​‌‌​​‌​​​‌‌​‌​‌​‌‌‌​​‌​​‌‌‌​‌​‌​​‌​‌‌​‌​​‌‌‌​​​​​‌‌​​​‌​​‌‌​​‌​​‌‌​​‌‌​​​‌‌‌​​‌​​‌‌​​​​​​‌​‌‌​‌​‌‌​​​‌​⁠
    const dup = actor.effects.filter((x) => x.origin === item.uuid).map((x) => x.id);
    if (dup.length) await actor.deleteEmbeddedDocuments("ActiveEffect", dup);
    await actor.createEmbeddedDocuments("ActiveEffect", effects);
  }

  // "Восстановление": heal HP equal to the Enhancer class level.
  let heal = "";
  if (isItem(item.name, "recovery")) {
    const cls = findClassItem(actor, "enhancer");
    const lv = Number(cls?.system.skilllevel) || 0;
    const hp = Number(actor.system.hp?.value) || 0;
    const max = Number(actor.system.hp?.max) || hp;
    const to = Math.min(max, hp + lv);
    if (lv && to !== hp) await actor.update({ "system.hp.value": to });
    heal = lv ? T("HpHealed", { n: to - hp, from: hp, to }) : T("NoEnhancer");
  }
  if (split.mp) await actor.update({ "system.mp.value": mp - split.mp });
  const makoLine = await makoCommit(split.use);

  const lines = [
    split.mp ? T("MpSpent", { cost: split.mp, from: mp, to: mp - split.mp }) : "",
    makoLine,
    heal,
    heal
      ? ""
      : marker
      ? T("Marker", { n: rounds })
      : effects.length
      ? (rounds ? T("Applied", { n: rounds }) : T("AppliedNoTime"))
      : T("Manual"),
  ];
  await ChatMessage.create({
    speaker: ChatMessage.getSpeaker({ actor }),
    flavor: `${esc(item.name)} <small>(${esc(game.i18n.localize("TYPES.Item.enhancearts"))}${
      item.system.time ? ` · ${esc(item.system.time)}` : ""
    })</small>`,
    content:
      lines.filter(Boolean).map((l) => `<div class="sw25-cast-mp">${l}</div>`).join("") +
      (item.system.description ? `<div class="sw25-cast-mp"><small>${item.system.description}</small></div>` : ""),
    flags: { sw25: { classAbility: true, itemid: item.id } },
  });
  return true;
}

export class SW25CharacterSheetNew extends SW25ActorSheet {
  /** @override */
  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      classes: ["sw25", "sheet", "actor", "sw25n-app"],
      width: 860,
      height: 860,
      tabs: [
        {
          navSelector: ".sheet-tabs",
          contentSelector: ".sheet-body",
          initial: "battle",
        },
      ],
    });
  }

  /** @override */
  get template() {
    return "systems/sw25-ru/templates/actor/actor-character-sheet-new.hbs";
  }

  /**
   * One-click techniques. Everything else goes to the classic handler.
   * Shift+click keeps the old behaviour (plain item card).
   * @override
   */
  async _onRoll(event) {
    const el = event.currentTarget;
    if (el?.dataset?.rollType === "item" && !event.shiftKey) {
      const item = this.actor.items.get(el.closest(".item")?.dataset.itemId);
      if (item?.type === "raceability" && item.flags?.sw25?.raceHeal === "adv5") {
        event.preventDefault();
        const advLv = Math.max(
          0,
          ...this.actor.items.filter((i) => i.type === "skill").map((i) => Number(i.system?.skilllevel) || 0),
          Number(this.actor.system?.attributes?.advlevel?.value) || 0
        );
        const minAdv = Number(item.flags?.sw25?.minAdv) || 6;
        if (advLv < minAdv) {
          ui.notifications?.warn?.(L2(`${item.name}: доступно с ${minAdv} уровня авантюриста.`, `${item.name}: requires Adventurer Level ${minAdv}+.`));
          return;
        }
        const daily = await dailyCheck(this.actor, item);
        if (!daily.ok) return;
        const heal = advLv * 5;
        const cur = Number(this.actor.system?.hp?.value) || 0;
        const max = Number(this.actor.system?.hp?.max) || cur;
        const next = Math.min(max, cur + heal);
        await this.actor.update({ "system.hp.value": next });
        if (daily.info) await dailyMark(this.actor, item, daily);
        const act = advLv >= 11 ? L2("Малое действие", "Minor Action") : L2("Основное действие", "Major Action");
        await ChatMessage.create({
          speaker: ChatMessage.getSpeaker({ actor: this.actor }),
          flavor: esc(item.name),
          content: `<div class="sw25-cast-mp"><b>${esc(item.name)}</b> (${act}) — HP: <b>${cur} → ${next}</b> (+${next - cur}, ${L2("ур.", "Lv")} ${advLv} &times; 5 = ${heal})</div>`,
        });
        return true;
      }
      if (
        (item?.type === "raceability" && !featOf(item) && !item.system.usepower && !item.system.usedice && (item.effects?.size ?? 0) > 1) ||
        (["combatability", "ridingtrick"].includes(item?.type) && !featOf(item) && !item.system.usepower && !item.system.usedice && (item.effects?.size ?? 0) > 0 && Array.from(item.effects).every((e) => !e.transfer))
      ) {
        return this._onApplyEffect(event);
      }
      const isRaceUse =
        item?.type === "raceability" &&
        !featOf(item) &&
        !item.system.usepower &&
        !item.system.usedice &&
        (Number(item.system.basempcost) > 0 || item.effects?.size === 1);
      if (
        (item?.type === "enhancearts" && !item.system.usepower) ||
        isRaceUse
      ) {
        event.preventDefault();
        const daily = await dailyCheck(this.actor, item);
        if (!daily.ok) return;
        const used = await useTechnique(this.actor, item);
        if (daily.info && used !== null) await dailyMark(this.actor, item, daily);
        return used;
      }
    }
    // [ru.12] one-off modifier typed in a check row of the «Battle» tab: added to this roll only
    const row = el?.closest?.(".n-chk-row");
    const mod = row ? Math.round(Number(this._chkMod?.[row.dataset.itemId]) || 0) : 0;
    if (!mod || !el.classList.contains("rollable")) return super._onRoll(event);
    const { roll, label } = el.dataset;
    el.dataset.roll = `${roll}${mod > 0 ? "+" : ""}${mod}`;
    el.dataset.label = `${label ?? ""} [${L2("мод.", "mod")} ${mod > 0 ? "+" : ""}${mod}]`;
    const n0 = game.messages.size;
    try { return await super._onRoll(event); }
    finally {
      el.dataset.roll = roll; el.dataset.label = label;
      // a cancelled roll keeps the modifier
      if (game.messages.size > n0) {
        delete this._chkMod[row.dataset.itemId];
        const inp = row.querySelector(".n-chk-mod"); if (inp) inp.value = 0;
      }
    }
  }

  /** @override */
  activateListeners(html) {
    super.activateListeners(html);

    const root = html[0];
    if (!root) return;

    // [ru.12.1] «School spells»: a caster adds every spell of their school up to the class level in one dialog
    const spTab = root.querySelector('.tab[data-tab="spells"]');
    if (spTab && this.actor.isOwner && findClassItem(this.actor, "sorcerer", "conjurer", "priest", "magitech", "fairytamer", "druid", "daemonruler")) {
      const b = document.createElement("button");
      b.type = "button"; b.className = "n-btn n-school-spells";
      b.innerHTML = `<i class="fa-solid fa-book-sparkles"></i> ${L2("Заклинания школы", "School spells")}`;
      b.dataset.tooltip = L2("Добавить все заклинания своей школы до уровня класса (уже известные пропускаются)", "Add every spell of your school up to the class level (known ones are skipped)");
      b.addEventListener("click", async (ev) => { ev.preventDefault(); const { openSchoolSpells } = await import("../helpers/spellcast.mjs"); openSchoolSpells(this.actor); });
      spTab.prepend(b);
    }

    // [ru.12.1] one-click self/action buttons and constructor toggles: keep a single button (remove duplicate .applyeffect)
    for (const row of root.querySelectorAll("li.item[data-item-id]")) {
      const it = this.actor.items.get(row.dataset.itemId);
      if (!it) continue;
      if (
        ["enhancearts", "raceability", "combatability", "ridingtrick", "tactics", "phasearea", "essenceweave"].includes(it.type) &&
        !(it.type === "enhancearts" && it.system.usepower)
      ) {
        row.querySelector(".applyeffect")?.remove();
      }
      const f = featOf(it);
      const isToggle = Boolean(f && f.kind === "race" && f.how === "toggle");
      const isActionable =
        isToggle ||
        Boolean(f && ((f.kind === "race" && f.how === "use") || (f.kind === "feat" && f.how === "button"))) ||
        it.flags?.sw25?.raceHeal === "adv5" ||
        (["raceability", "combatability", "ridingtrick"].includes(it.type) &&
          !f &&
          !it.system.usepower &&
          !it.system.usedice &&
          (Number(it.system.basempcost) > 0 ||
            ((it.effects?.size ?? 0) > 0 && (it.type === "raceability" || Array.from(it.effects).every((e) => !e.transfer)))));
      let btn = row.querySelector(".n-btn-use");
      if (isActionable && !btn) {
        const acts = row.querySelector(".n-row-acts");
        if (acts) {
          btn = document.createElement("a");
          btn.className = "rollable n-btn n-btn-use";
          btn.dataset.rollType = "item";
          btn.textContent = game.i18n.localize("SW25.Use");
          const star = acts.querySelector(".n-star");
          if (star) star.before(btn); else acts.appendChild(btn);
        }
      }
      if (!isToggle || !btn) continue;
      const on = it.effects.some((e) => e.flags?.sw25?.featToggle && !e.disabled && !e.flags?.sw25?.growthOf);
      btn.textContent = on ? L2("Выключить", "Turn off") : L2("Включить", "Turn on");
      btn.classList.toggle("n-on", on);
      row.classList.toggle("n-toggle-on", on);
    }

    // [ru.12] a one-off modifier field (with arrows) in each check row of the «Battle» tab
    this._chkMod ??= {};
    for (const row of root.querySelectorAll(".n-skillchecks li.n-chk-row")) {
      const btn = row.querySelector("a.rollable");
      if (!btn) continue;
      const inp = document.createElement("input");
      inp.type = "number"; inp.step = "1"; inp.className = "n-chk-mod";
      inp.value = this._chkMod[row.dataset.itemId] ?? 0;
      inp.dataset.tooltip = L2("Модификатор только на этот бросок (потом сбросится в 0)", "Modifier for this roll only (then back to 0)");
      inp.addEventListener("change", (ev) => { ev.stopPropagation(); this._chkMod[row.dataset.itemId] = Math.round(Number(inp.value) || 0); inp.value = this._chkMod[row.dataset.itemId]; });
      inp.addEventListener("input", () => { this._chkMod[row.dataset.itemId] = Math.round(Number(inp.value) || 0); });
      btn.before(inp);
    }

    // [ru.11.1] header XP field (settings mode); it has no form name so it does not clash with the
    // same field on the «Checks» tab
    root.querySelector("input.n-exp")?.addEventListener("change", (event) => {
      const v = Number(event.currentTarget.value);
      if (Number.isFinite(v)) this.actor.update({ "system.attributes.totalexp": v });
    });

    // "Breakdown" popovers are native <details>: keep only one open and close
    // them when the user clicks anywhere outside (works for mouse and touch).
    root.addEventListener("click", (event) => {
      const inside = event.target.closest?.("details.n-more");
      for (const d of root.querySelectorAll("details.n-more[open]")) {
        if (d !== inside) d.removeAttribute("open");
      }
    });

    // Favourite star on every spell / technique / feature row. The rows come
    // from the classic partials, so the star is added here; the click itself is
    // handled by the inherited delegated ".changebookmark" listener, which
    // toggles item.system.bookmark.
    if (this.isEditable) {
      const rows = root.querySelectorAll(
        ".tab.spells li.item[data-item-id], .tab.features li.item[data-item-id], .tab.items li.item[data-item-id], .tab.check .n-checks-card li.item[data-item-id]"
      );
      for (const li of rows) {
        if (li.classList.contains("items-header") || li.querySelector(".n-star")) continue;
        const item = this.actor.items.get(li.dataset.itemId);
        if (!item || !STARRABLE.has(item.type)) continue;
        // Check rows: the name itself is the roll button, so the star goes
        // next to it (inside it a click would also roll the check).
        const name =
          item.type === "check"
            ? li.querySelector(":scope > .flexrow") ?? li
            : li.querySelector(".item-name");
        if (!name) continue;
        const on = !!item.system.bookmark;
        const star = document.createElement("a");
        star.className = `changebookmark n-star${on ? " on" : ""}`;
        star.dataset.tooltip = T(on ? "Unstar" : "Star");
        star.innerHTML = `<i class="${on ? "fa-solid" : "fa-regular"} fa-star"></i>`;
        name.prepend(star);
      }
    }
  }
}

/**
 * [ru.12.1] The same new sheet with a compact header (about a third of the height): a sheet of its own in
 * the «Sheet» choice, so each player picks it for their character. Only a CSS class differs.
 */
export class SW25CharacterSheetCompact extends SW25CharacterSheetNew {
  /** @override */
  static get defaultOptions() {
    const o = super.defaultOptions;
    return foundry.utils.mergeObject(o, { classes: [...o.classes, "sw25n-compact"], height: 760 });
  }
}
