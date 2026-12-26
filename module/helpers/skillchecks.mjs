/*
 * Sword World 2.5 Plus (sw25-ru)
 * Built-in Skill Checks section for character sheets (adapted from sw25-skill-checks by Minhi98, integrated with permission).
 */
import { L2 } from "./monstergen-i18n.mjs";
import { classKey } from "./names.mjs";

const EXT_MODULE_ID = "sw25-skill-checks";
const SCROLL_SELECTORS = [".n-body", ".sheet-body", ".tab.check", ".tab.battle", ".window-content"];

export const ABILITIES = [
  { key: "dex", label: "SW25.Ability.Dex.long", fallback: ["Ловкость", "Dexterity"] },
  { key: "agi", label: "SW25.Ability.Agi.long", fallback: ["Подвижность", "Agility"] },
  { key: "str", label: "SW25.Ability.Str.long", fallback: ["Сила", "Strength"] },
  { key: "vit", label: "SW25.Ability.Vit.long", fallback: ["Живучесть", "Vitality"] },
  { key: "int", label: "SW25.Ability.Int.long", fallback: ["Интеллект", "Intelligence"] },
  { key: "mnd", label: "SW25.Ability.Mnd.long", fallback: ["Дух", "Spirit"] },
];

export const CHECKS = [
  // Dexterity
  { key: "conceal", ability: "dex", ref: "CR1 p102", time: "minute", name: ["Сокрытие", "Conceal"], desc: ["Замести следы или спрятать предмет / проход.", "Cover tracks, or hide items and entrances."] },
  { key: "firstAid", ability: "dex", ref: "CR1 p102", time: "tenMinutes", name: ["Первая помощь", "First Aid"], desc: ["Привести персонажа без сознания в чувство.", "Wake an unconscious character."] },
  { key: "disableDevice", ability: "dex", notes: ["natural", "tools"], ref: "CR1 p102", time: "minute", name: ["Взлом и обезвреживание", "Disable Device"], desc: ["Вскрытие замков, обезвреживание ловушек и механизмов.", "Open locks; disarm traps and devices."] },
  { key: "pickpocket", ability: "dex", ref: "CR1 p102", time: "round", name: ["Карманная кража", "Pickpocket"], desc: ["Незаметно стащить кошелёк или предмет.", "Steal goods or belongings."] },
  { key: "disguise", ability: "dex", notes: ["disguise"], ref: "CR1 p102", time: "tenMinutes", name: ["Маскировка", "Disguise"], desc: ["Изменить внешность гримом и одеждой.", "Change makeup and clothing."] },
  { key: "accuracy", ability: "dex", dup: "battle", ref: "CR1 p102", time: "instant", name: ["Точность", "Accuracy"], desc: ["Попадание оружием в бою.", "Hit with a weapon."] },
  { key: "setTrap", ability: "dex", notes: ["natural", "tools"], ref: "CR1 p102", time: "tenMinutes", name: ["Установка ловушек", "Set Trap"], desc: ["Установить и взвести ловушку.", "Place and arm traps."] },

  // Agility
  { key: "tumble", ability: "agi", notes: ["metal"], ref: "CR1 p104", time: "instant", name: ["Страховка (Падение)", "Tumble"], desc: ["Смягчить приземление и снизить урон от падения.", "Take less damage from a fall."] },
  { key: "hide", ability: "agi", notes: ["metal"], ref: "CR1 p104", time: "minute", name: ["Скрытность", "Hide"], desc: ["Держаться в тени и двигаться бесшумно.", "Stay in the shadows and move silently."] },
  { key: "evasion", ability: "agi", dup: "battle", ref: "CR1 p104", time: "instant", name: ["Уклонение", "Evasion"], desc: ["Увернуться от атаки оружием или снаряда.", "Dodge weapon attacks and projectiles."] },
  { key: "acrobatics", ability: "agi", notes: ["metal"], ref: "CR1 p104", time: "minute", name: ["Акробатика", "Acrobatics"], desc: ["Удержать равновесие на скользкой или узкой опоре.", "Keep your balance on bad footing."] },
  { key: "riding", ability: "agi", ref: "CR3 p82", time: "minute", name: ["Верховая езда", "Riding"], desc: ["Управление ездовым животным / маунтом.", "Control a mount ridden with the Rider class."] },
  { key: "swim", ability: "agi", adv: true, ref: "CR2 p40", time: "minuteOrRound", name: ["Плавание", "Swim"], desc: ["Переплыть воду и действовать на плаву.", "Swim across water, and cope better while in it."] },
  { key: "initiative", ability: "agi", dup: "item", fxKey: "init", ref: "CR1 p104", time: "instant", name: ["Инициатива", "Initiative"], desc: ["Определяет, какая сторона ходит первой в бою.", "Decide who acts first in combat."] },
  { key: "jump", ability: "agi", adv: true, notes: ["tn10"], ref: "CR1 p104", time: "round", name: ["Прыжок", "Jump"], desc: ["Прыжок в длину или в высоту.", "Leap far or high."] },
  { key: "climbAgi", ability: "agi", notes: ["tn10"], ref: "CR1 p104, p111", time: "minute", name: ["Лазание", "Climb"], desc: ["Карабкаться по стенам и скалам (за счёт подвижности).", "Climb walls and cliffs."] },
  { key: "follow", ability: "agi", notes: ["metal"], ref: "CR1 p104", time: "tenMinutes", name: ["Слежка", "Follow"], desc: ["Тайно преследовать цель, не выдавая себя.", "Trail another party without being noticed."] },

  // Strength
  { key: "climbStr", ability: "str", adv: true, notes: ["tn10"], ref: "CR1 p111", time: "minute", name: ["Лазание", "Climb"], desc: ["Карабкаться по стенам и скалам (на чистой силе).", "Climb walls and cliffs."] },
  { key: "strength", ability: "str", adv: true, ref: "CR1 p111", time: "round", name: ["Проверка Силы", "Strength"], desc: ["Выбить дверь, сдвинуть или удержать тяжесть.", "Do something by raw strength."] },

  // Vitality
  { key: "death", ability: "vit", adv: true, dup: "button", ref: "CR1 p110", time: "instant", name: ["Проверка смерти", "Death"], desc: ["При ОЖ ≤ 0 решает, выживет ли персонаж.", "At 0 HP or less, decides whether the character lives."] },
  { key: "fortitude", ability: "vit", adv: true, dup: "item", fxKey: "vitres", ref: "CR1 p110", time: "instant", name: ["Стойкость", "Fortitude"], desc: ["Сопротивление ядам, болезням и физическим воздействиям.", "Resist poison and disease."] },

  // Intelligence
  { key: "track", ability: "int", ref: "CR1 p106", time: "minute", name: ["Выслеживание", "Track"], desc: ["Найти отпечатки ног и следы и понять, куда они ведут.", "Find footprints and other traces, and where they lead."] },
  { key: "notice", ability: "int", notes: ["natural"], ref: "CR1 p106", time: "instant", name: ["Внимательность", "Notice"], desc: ["Заметить странность или скрытую деталь без поиска.", "Spot something unusual or unnatural."] },
  { key: "investigation", ability: "int", ref: "CR2 p40", time: "hour", name: ["Сбор сведений", "Investigation"], desc: ["Расспросить контакты и жителей ради зацепки.", "Use your contacts to get a clue from an NPC."] },
  { key: "listen", ability: "int", notes: ["natural"], ref: "CR1 p106", time: "round", name: ["Прислушивание", "Listen"], desc: ["Расслышать речь или шорох за дверью / вдалеке.", "Hear speech and sounds through walls or far away."] },
  { key: "dangerSense", ability: "int", ref: "CR1 p106", time: "instant", name: ["Чутьё опасности", "Danger Sense"], desc: ["Почувствовать надвигающуюся угрозу или засаду.", "Sense danger that is about to strike."] },
  { key: "insight", ability: "int", ref: "CR1 p106", time: "instant", name: ["Эрудиция (Проницательность)", "Insight"], desc: ["Вспомнить, известно ли персонажу что-то о предмете или теме.", "Find out whether you know about a subject."] },
  { key: "weakness", ability: "int", ref: "CR3 p82", time: "instant", name: ["Сокрытие уязвимости", "Weakness"], desc: ["Скрыть уязвимое место своего скакуна от врагов.", "Keep enemies from learning your mount's weak point."] },
  { key: "detect", ability: "int", adv: true, ref: "CR1 p106", time: "round", name: ["Распознавание", "Detect"], desc: ["Распознать ложь, иллюзию или маскировку.", "See through lies, illusions and disguises."] },
  { key: "banish", ability: "int", ref: "ML p34", name: ["Изгнание", "Banish"], desc: ["Отправить призванного демона обратно в его мир.", "Send a summoned Daemon back to its realm."] },
  { key: "search", ability: "int", notes: ["natural"], ref: "CR1 p106", time: "tenMinutes", name: ["Обыск", "Search"], desc: ["Обыскать помещение на предмет тайников, дверей и улик.", "Find traps, hidden doors and hidden objects."] },
  { key: "cartography", ability: "int", notes: ["natural"], ref: "CR1 p106", time: "tenMinutes", name: ["Картография", "Cartography"], desc: ["Составить точную карту местности или план этажа.", "Draw a map or floor plan."] },
  { key: "meteorology", ability: "int", ref: "CR1 p106", time: "minute", name: ["Метеорология", "Meteorology"], desc: ["Предсказать погоду по небу и ветру.", "Forecast the weather."] },
  { key: "pathology", ability: "int", ref: "CR1 p106", time: "tenMinutes", name: ["Патология", "Pathology"], desc: ["Определить болезнь, её стадию и лечение.", "Identify a disease, how far it has gone, and its cure."] },
  { key: "evocation", ability: "int", ref: "CR3 p82", time: "instant", name: ["Алхимический приворот", "Evocation"], desc: ["Применение эвокаций Алхимика.", "Use an Evocation."] },
  { key: "literature", ability: "int", ref: "CR1 p106", time: "tenMinutes", name: ["Литература", "Literature"], desc: ["Найти нужные сведения в архиве, библиотеке или книге.", "Find a passage in a library or book."] },
  { key: "engineering", ability: "int", ref: "CR1 p106", time: "tenMinutes", name: ["Инженерия (Структура)", "Engineering"], desc: ["По материалам и устройству понять эпоху и создателей.", "Tell from materials and build which civilization made something."] },
  { key: "appraise", ability: "int", ref: "CR1 p106", time: "tenMinutes", name: ["Оценка", "Appraise"], desc: ["Определить назначение, ценность и свойства предмета.", "Examine an item or tool to learn its use and effects."] },
  { key: "spellcasting", ability: "int", notes: ["armor"], dup: "magic", invoke: true, ref: "CR1 p106", time: "instant", name: ["Колдовство", "Spellcasting"], desc: ["Проверка сотворения заклинаний.", "Cast magic."] },
  { key: "monsterKnowledge", ability: "int", notes: ["rider"], dup: "item", fxKey: "mknow", ref: "CR1 p106", time: "instant", name: ["Знание монстров", "Monster Knowledge"], desc: ["Опознать встреченного монстра и его слабое место.", "Identify the monsters you meet."] },
  { key: "herbology", ability: "int", ref: "CR1 p106", time: "minute", name: ["Травничество (Фармакология)", "Herbology"], desc: ["Распознать травы, зелья, яды и их действие.", "Judge how well herbs and medicines work."] },
  { key: "spotTraps", ability: "int", notes: ["natural"], ref: "CR1 p106", time: "instant", name: ["Обнаружение ловушек", "Spot Traps"], desc: ["Вовремя заметить ловушку до срабатывания.", "Notice a trap in the moment."] },

  // Spirit
  { key: "performance", ability: "mnd", ref: "CR2 p40", time: "instant", name: ["Исполнение", "Performance"], desc: ["Исполнение волшебных мелодий и финалов Барда.", "Perform Spellsongs and Finales."] },
  { key: "willpower", ability: "mnd", adv: true, dup: "item", fxKey: "mndres", ref: "CR1 p110", time: "instant", name: ["Сила воли", "Willpower"], desc: ["Сопротивление магии и ментальным эффектам.", "Endure magic and other effects on the spirit."] },
];

export const PACKAGES = [
  { key: "technique", ability: "dex", name: ["Техника", "Technique"], checks: ["conceal", "firstAid", "disableDevice", "pickpocket", "disguise", "setTrap"] },
  { key: "movement", ability: "agi", name: ["Передвижение", "Movement"], checks: ["tumble", "hide", "acrobatics", "climbAgi", "follow", "initiative", "riding"] },
  { key: "observation", ability: "int", name: ["Наблюдение", "Observation"], checks: ["track", "notice", "listen", "dangerSense", "search", "meteorology", "spotTraps"] },
  { key: "knowledge", ability: "int", name: ["Знания", "Knowledge"], checks: ["insight", "cartography", "appraise", "pathology", "literature", "engineering", "herbology", "monsterKnowledge", "weakness"] },
];

const NOTES = {
  natural: ["Рейнджер: только в природной среде", "Ranger: natural environments only"],
  tools: ["−4 без Инструментов разведчика", "−4 without Scout's Tools"],
  metal: ["−4 в металлической броне", "−4 in metal armor"],
  disguise: ["−4 при маскировке другого существа", "−4 when disguising someone else"],
  tn10: ["Базовая сложность 10 (до модификаторов)", "Target Number 10 (before modifiers)"],
  rider: ["Всадник не определяет уязвимое место", "Rider cannot identify the weak point"],
  armor: ["Штраф зависит от надетой брони", "Penalty depends on the armor worn"],
};

const TIMES = {
  instant: ["Мгновенно", "Instant"],
  round: ["10 секунд (1 раунд)", "10 seconds (1 round)"],
  minute: ["1 минута (6 раундов)", "1 minute (6 rounds)"],
  tenMinutes: ["10 минут (60 раундов)", "10 minutes (60 rounds)"],
  hour: ["1 час", "1 hour"],
  minuteOrRound: ["1 минута (6 раундов) или 10 секунд (1 раунд)", "1 minute (6 rounds) or 10 seconds (1 round)"],
};

const DUPS = {
  item: ["Уже есть среди базовых проверок системы (вкладка «Проверки»).", "The system also has this as a default check (Check tab)."],
  battle: ["Уже бросается на вкладке «Бой».", "The system also rolls this on the Battle tab."],
  button: ["Уже бросается кнопкой проверки смерти.", "The system also rolls this with its death check button."],
  magic: ["Уже бросается из параметров магии / заклинаний.", "The system also rolls this from the casting values."],
};

/**
 * Built-in rulebook eligibility by canonical class key (module/helpers/names.mjs).
 * Trailing "*" marks restricted / natural-environment-only checks (unrestricted classes win first).
 */
const CLASS_CHECKS = {
  scout: ["conceal", "disableDevice", "pickpocket", "disguise", "setTrap", "tumble", "hide", "acrobatics", "climbAgi", "follow", "initiative", "track", "notice", "listen", "dangerSense", "search", "meteorology", "spotTraps", "cartography", "appraise"],
  ranger: ["conceal", "firstAid", "disableDevice*", "setTrap*", "tumble", "hide", "acrobatics", "climbAgi", "follow", "track", "notice*", "listen*", "dangerSense", "search*", "meteorology", "spotTraps*", "cartography*", "pathology", "herbology"],
  sage: ["insight", "cartography", "appraise", "pathology", "literature", "engineering", "herbology", "monsterKnowledge"],
  rider: ["firstAid", "tumble", "riding", "weakness", "cartography", "monsterKnowledge*"],
  alchemist: ["insight", "literature", "herbology", "evocation"],
  bard: ["insight", "performance"],
  geomancer: ["search", "meteorology"],
  warleader: ["initiative"],
  daemonruler: ["banish", "spellcasting"],
  darkhunter: ["monsterKnowledge*"],
  fighter: ["accuracy", "evasion"],
  grappler: ["accuracy", "evasion"],
  fencer: ["accuracy", "evasion"],
  battledancer: ["accuracy", "evasion"],
  shooter: ["accuracy"],
  sorcerer: ["spellcasting"],
  conjurer: ["spellcasting"],
  priest: ["spellcasting"],
  magitech: ["spellcasting"],
  fairytamer: ["spellcasting"],
  druid: ["spellcasting"],
  abyssgazer: ["spellcasting"],
};

const RIDER_SEARCH_CMD = ["track", "notice", "listen", "dangerSense", "search", "spotTraps"];

const esc = (s) => foundry.utils.escapeHTML(String(s ?? ""));
const num = (v) => Number(v) || 0;
const signed = (n) => (n >= 0 ? `+${n}` : `${n}`);
const sameName = (s) => String(s ?? "").trim().toLocaleLowerCase();

function abilityName(abKey) {
  const row = ABILITIES.find((a) => a.key === abKey);
  if (!row) return abKey;
  const tr = game.i18n?.localize?.(row.label);
  return tr && tr !== row.label ? tr : L2(row.fallback[0], row.fallback[1]);
}

/* ---------------- Description fallback parser (Homebrew classes) ---------------- */

const ALIASES = {
  climb: "climbAgi",
  climbing: "climbAgi",
  concealment: "conceal",
  danger: "dangerSense",
  disablingdevice: "disableDevice",
  spottrap: "spotTraps",
};

const normalizeToken = (s) =>
  String(s ?? "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\bchecks?\b/g, "")
    .replace(/проверк[аиуеой]*/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, "")
    .replace(/s$/, "");

let _lookup = null;
function getLookup() {
  if (_lookup) return _lookup;
  _lookup = new Map();
  const add = (name, key) => {
    const n = normalizeToken(name);
    if (n && !_lookup.has(n)) _lookup.set(n, key);
  };
  for (const [alias, key] of Object.entries(ALIASES)) add(alias, key);
  for (const c of CHECKS) {
    add(c.name[0], c.key);
    add(c.name[1], c.key);
    add(c.key.replace(/([A-Z])/g, " $1"), c.key);
  }
  return _lookup;
}

function htmlToText(html) {
  const marked = String(html ?? "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|li|div|h[1-6]|ul|ol|tr)>/gi, "\n")
    .replace(/<li[^>]*>/gi, "\n");
  const div = document.createElement("div");
  div.innerHTML = marked;
  return div.textContent ?? "";
}

const CONDITIONAL = /※|must learn|requires?\b|only (?:if|after|when)|требует|если изучен/i;

export function parsePackagesFromDescription(html) {
  const text = htmlToText(html);
  const start = text.search(/skill\s+packages?|check\s+packages?|пакет\S*\s+(?:навыков|проверок)/i);
  if (start < 0) return null;
  const rest = text.slice(start);
  const end = rest.search(/\n\s*(?:\*|source\s*:|note\s*:|источник\s*:|примечани\S*\s*:|weapon restrictions|armou?r restrictions)/i);
  const body = end >= 0 ? rest.slice(0, end) : rest;

  const map = getLookup();
  const checks = new Map();
  let skipping = false;

  for (let line of body.split("\n")) {
    line = line.replace(/\([^)]*\)/g, " ").replace(/^[\s•·\-–—]+/, "").trim();
    if (!line) continue;
    let list = line;
    const labelled = line.match(/^([^:,]{1,60}):\s*(.*)$/);
    if (labelled) {
      const [, label, after] = labelled;
      if (/standard value|базовое значение/i.test(label)) continue;
      skipping = CONDITIONAL.test(label);
      list = after;
    } else if (/package|пакет/i.test(line) && !line.includes(",")) {
      skipping = CONDITIONAL.test(line);
      continue;
    }
    if (skipping || !list) continue;

    for (let token of list.split(/[,;、，]/)) {
      token = token.trim().replace(/\.$/, "");
      if (!token) continue;
      const natural = /[*＊]/.test(token);
      const key = map.get(normalizeToken(token.replace(/[*＊]/g, "")));
      if (!key) continue;
      const prev = checks.get(key);
      if (!prev || (prev.natural && !natural)) checks.set(key, { natural });
    }
  }
  return checks.size ? checks : null;
}

function hasSearchCommandStunt(actor) {
  return (actor?.items ?? []).some(
    (i) => i.type === "ridingtrick" && /search\s*command|команд\S*\s+поиск|探索指令/i.test(String(i.name ?? ""))
  );
}

/**
 * Detect the best eligible class on `actor` for every check, combining:
 * 1) Built-in SW2.5 rulebook mapping by canonical `classKey(skill.name)` (works in RU/EN/JA/KO even with blank descriptions)
 * 2) Description parser `parsePackagesFromDescription` (works for Homebrew classes with Skill Packages text)
 */
export function detectBestClasses(actor) {
  const skills = actor?.itemTypes?.skill ?? actor?.items?.filter((i) => i.type === "skill") ?? [];
  const byKey = new Map(CHECKS.map((c) => [c.key, c]));
  const matchedClasses = [];
  const picks = new Map();
  const riderObs = hasSearchCommandStunt(actor);

  for (const item of skills) {
    if (num(item.system?.skilllevel) <= 0) continue;
    const found = new Map();
    const ck = classKey(item.name);
    if (ck && CLASS_CHECKS[ck]) {
      for (const entry of CLASS_CHECKS[ck]) {
        const natural = entry.endsWith("*");
        const k = natural ? entry.slice(0, -1) : entry;
        found.set(k, { natural });
      }
      if (ck === "rider" && riderObs) {
        for (const k of RIDER_SEARCH_CMD) found.set(k, { natural: false });
      }
    }
    const parsed = parsePackagesFromDescription(item.system?.description);
    if (parsed) {
      for (const [k, v] of parsed) {
        const prev = found.get(k);
        if (!prev || (prev.natural && !v.natural)) found.set(k, v);
      }
    }
    if (!found.size) continue;
    matchedClasses.push(item);

    for (const [key, { natural }] of found) {
      const check = byKey.get(key);
      if (!check) continue;
      const base = check.invoke
        ? num(item.system?.skillbase?.invoke ?? item.system?.skillbase?.[check.ability])
        : num(item.system?.skillbase?.[check.ability]);
      const prev = picks.get(key);
      const better =
        !prev ||
        (prev.natural && !natural) ||
        (prev.natural === natural && base > prev.base);
      if (better) picks.set(key, { item, base, natural });
    }
  }
  return { classes: matchedClasses, picks };
}

/* ---------------- State & Resolution ---------------- */

function visibleChecks() {
  const dups = game.settings.get("sw25", "skillChecksDuplicates");
  return CHECKS.filter((c) => dups || !c.dup);
}

/** Read state from built-in `flags.sw25.skillChecks.<key>`, falling back to external module `flags["sw25-skill-checks"].checks.<key>`. */
function getState(actor, check, autoPicks) {
  const own = actor.flags?.sw25?.skillChecks?.[check.key];
  const ext = actor.flags?.[EXT_MODULE_ID]?.checks?.[check.key];
  const saved = own ?? ext ?? {};
  let skill = saved.skill;
  if (skill === undefined || skill === null || skill === "" || skill === "auto") {
    skill = check.adv ? "adv" : (autoPicks?.get(check.key)?.item?.id ?? "none");
  }
  return {
    skill,
    auto: saved.skill === undefined || saved.skill === null || saved.skill === "" || saved.skill === "auto",
    mod: num(saved.mod),
    star: Boolean(saved.star),
  };
}

function armorPackageBonus(actor, checkKey) {
  let bonus = 0;
  for (const it of actor?.items ?? []) {
    if (it.type !== "armor" || it.system?.equip !== true) continue;
    for (const ab of it.flags?.sw25?.upg?.plan?.abyss ?? []) {
      if (ab?.spec?.key !== "pack" || !ab.p) continue;
      const pkg = PACKAGES.find((p) => p.key === ab.p);
      if (pkg?.checks.includes(checkKey)) bonus += 1;
    }
  }
  return bonus;
}

function resolveBase(actor, check, state) {
  const fxBonus = (check.fxKey ? num(actor.system?.effect?.[check.fxKey]) : 0) + armorPackageBonus(actor, check.key);
  if (state.skill === "none") {
    return { base: num(actor.system?.effect?.allck) + fxBonus, source: null, missing: false };
  }
  if (state.skill === "adv") {
    return { base: num(actor.system?.abilities?.[check.ability]?.advbase) + fxBonus, source: "adv", missing: false };
  }
  const item = actor.items.get(state.skill);
  if (!item || item.type !== "skill") return { base: 0, source: null, missing: true };
  const raw = check.invoke
    ? num(item.system?.skillbase?.invoke ?? item.system?.skillbase?.[check.ability])
    : num(item.system?.skillbase?.[check.ability]);
  return { base: raw + fxBonus, source: item.id, missing: false };
}

const formulaFor = (total) => (total ? `2d6${total > 0 ? "+" : ""}${total}` : "2d6");

function describeCheck(actor, check, autoPicks) {
  const state = getState(actor, check, autoPicks);
  const res = resolveBase(actor, check, state);
  const name = L2(check.name[0], check.name[1]);
  const rollLabel = L2(`Проверка: ${name}`, `${name} Check`);
  const total = res.base + state.mod;
  const formula = formulaFor(total);

  const ref = check.ref ? `<p class="sw25sc-tip-ref">${esc(check.ref)}</p>` : "";
  const extra = [
    check.time && TIMES[check.time] ? `<i class="fa-solid fa-hourglass-half"></i> ${esc(L2(TIMES[check.time][0], TIMES[check.time][1]))}` : null,
    ...(check.notes ?? []).map((n) => (NOTES[n] ? `• ${esc(L2(NOTES[n][0], NOTES[n][1]))}` : null)),
    check.dup && DUPS[check.dup] ? `<em>${esc(L2(DUPS[check.dup][0], DUPS[check.dup][1]))}</em>` : null,
  ].filter(Boolean);

  const tipHtml = `<strong>${esc(rollLabel)}</strong>`
    + `<p>${esc(L2(check.desc[0], check.desc[1]))}</p>${ref}`
    + (extra.length ? `<hr><p class="sw25sc-tip-extra">${extra.join("<br>")}</p>` : "");

  const rollAttrs = `data-roll="${formula}" data-label="${esc(rollLabel)}" data-checktype=""`;
  return { check, state, res, name, rollLabel, total, formula, tipHtml, rollAttrs };
}

/* ---------------- Markup Builders ---------------- */

function groupMarkup(abilityLabel, abilityMod, rows, title = null) {
  const ability = `${esc(abilityLabel)} <em>${signed(abilityMod)}</em>`;
  const name = title
    ? `<span class="sw25sc-group-title"><span class="sw25sc-group-name">${esc(title)}</span><span class="sw25sc-group-sub">${ability}</span></span>`
    : `<span>${ability}</span>`;
  return `
      <div class="sw25sc-group">
        <h4 class="sw25sc-group-head${title ? " sw25sc-two-line" : ""}">
          <span></span>
          ${name}
          <small>${esc(L2("Класс", "Class"))}</small>
          <small>${esc(L2("База", "Base"))}</small>
          <small>${esc(L2("Мод", "Mod"))}</small>
        </h4>
        <ol class="sw25sc-list">${rows.join("")}</ol>
      </div>`;
}

function buildRow(d, skills, advLevel, editable) {
  const { check, state, res } = d;
  const advLabel = game.i18n?.localize?.("SW25.Attributes.Advlevel") || L2("Ур. авантюриста", "Adventurer Level");
  const opts = [
    `<option value="none"${state.skill === "none" ? " selected" : ""}>${esc(L2("— (чистые 2d6)", "— (plain 2d6)"))}</option>`,
    `<option value="adv"${state.skill === "adv" ? " selected" : ""}>${esc(advLabel)} ${advLevel}</option>`,
    ...skills.map((s) => `<option value="${esc(s.id)}"${state.skill === s.id ? " selected" : ""}>${esc(s.name)} ${num(s.system?.skilllevel)}</option>`),
  ];
  if (res.missing) {
    opts.unshift(`<option value="${esc(state.skill)}" selected>${esc(L2("(класс удалён)", "(class removed)"))}</option>`);
  }

  const marks = (check.notes ?? []).length ? `<sup>*</sup>` : "";
  const dupMark = check.dup ? ` <i class="fa-solid fa-clone sw25sc-dup-mark"></i>` : "";

  const starTip = esc(state.star ? L2("Убрать с вкладки «Бой»", "Remove from the Battle tab") : L2("Показать на вкладке «Бой»", "Show in the Battle tab"));
  const starIcon = `<i class="${state.star ? "fa-solid" : "fa-regular"} fa-star"></i>`;
  const star = editable
    ? `<a class="sw25sc-star n-star${state.star ? " on" : ""}" data-tooltip="${starTip}">${starIcon}</a>`
    : `<span class="sw25sc-star n-star${state.star ? " on" : ""}">${state.star ? starIcon : ""}</span>`;

  const classes = ["sw25sc-row"];
  if (!res.source) classes.push("sw25sc-unassigned");
  if (res.missing) classes.push("sw25sc-missing");
  if (check.dup) classes.push("sw25sc-dup");

  return `
    <li class="${classes.join(" ")}" data-sw25sc-key="${check.key}">
      ${star}
      <span class="sw25sc-name rollable" ${d.rollAttrs} data-tooltip-html="${esc(d.tipHtml)}" data-tooltip="${esc(d.tipHtml)}" data-tooltip-class="sw25sc-tooltip" data-tooltip-direction="UP">${esc(d.name)}${marks}${dupMark}</span>
      <select class="sw25sc-skill" ${editable ? "" : "disabled"}>${opts.join("")}</select>
      <span class="sw25sc-base rollable" ${d.rollAttrs} data-tooltip-text="${esc(d.formula)}" data-tooltip="${esc(d.formula)}">${d.total}</span>
      <input class="sw25sc-mod" type="number" step="1" value="${state.mod}" ${editable ? "" : "disabled"}/>
    </li>`;
}

function buildSection(actor, { editable, autoPicks }) {
  const skills = [...(actor.itemTypes?.skill ?? actor.items.filter((i) => i.type === "skill"))]
    .sort((a, b) => a.name.localeCompare(b.name));
  const advLevel = num(actor.system?.attributes?.advlevel?.value);
  const checks = visibleChecks();
  const byKey = new Map(checks.map((c) => [c.key, c]));
  const view = game.settings.get("sw25", "skillChecksView") === "package" ? "package" : "ability";
  const showDups = Boolean(game.settings.get("sw25", "skillChecksDuplicates"));
  const abilityMod = (key) => num(actor.system?.abilities?.[key]?.mod);

  const groups = [];
  if (view === "package") {
    for (const pkg of PACKAGES) {
      const rows = pkg.checks
        .filter((k) => byKey.has(k))
        .map((k) => buildRow(describeCheck(actor, byKey.get(k), autoPicks), skills, advLevel, editable));
      if (!rows.length) continue;
      groups.push(groupMarkup(abilityName(pkg.ability), abilityMod(pkg.ability), rows, L2(pkg.name[0], pkg.name[1])));
    }
  } else {
    for (const ab of ABILITIES) {
      const rows = checks
        .filter((c) => c.ability === ab.key)
        .map((c) => buildRow(describeCheck(actor, c, autoPicks), skills, advLevel, editable));
      if (!rows.length) continue;
      groups.push(groupMarkup(abilityName(ab.key), abilityMod(ab.key), rows));
    }
  }

  const viewBtn = (v, icon, label, tip) => `
    <a class="sw25sc-view${view === v ? " active" : ""}" data-view="${v}" data-tooltip="${esc(tip)}">
      <i class="fa-solid ${icon}"></i> ${esc(label)}
    </a>`;

  const syncBtn = editable
    ? `<a class="sw25sc-sync" data-tooltip="${esc(L2("Авто-привязка лучших классов персонажа по пакетам навыков", "Auto-assign each check to the character's best eligible class"))}"><i class="fa-solid fa-arrows-rotate"></i></a>`
    : "";
  const dupBtn = `<a class="sw25sc-duptoggle${showDups ? " active" : ""}" data-tooltip="${esc(L2("Показать / скрыть проверки, уже встроенные в лист (⧉)", "Show / hide checks already on the sheet (⧉)"))}"><i class="fa-solid fa-clone"></i></a>`;

  return `
    <section class="n-card sw25sc-card sw25sc-view-${view}">
      <h3>${esc(L2("Проверки навыков", "Skill Checks"))}</h3>
      <div class="sw25sc-tools">
        ${syncBtn}
        ${dupBtn}
        <div class="sw25sc-views">
          ${viewBtn("ability", "fa-table-list", L2("По хар-кам", "By ability"), L2("Сгруппировать проверки по характеристикам", "Group checks by ability"))}
          ${viewBtn("package", "fa-layer-group", L2("По пакетам", "By package"), L2("Показать 4 пакета: Техника, Передвижение, Наблюдение, Знания", "Show the 4 check packages: Technique, Movement, Observation, Knowledge"))}
        </div>
      </div>
      <div class="sw25sc-groups">${groups.join("")}</div>
    </section>`;
}

/* ---------------- DOM Helpers & Battle Tab ---------------- */

function findIn(html, selector) {
  const nodes = html?.jquery ? html.toArray() : [html];
  for (const el of nodes) {
    if (!(el instanceof HTMLElement)) continue;
    if (el.matches(selector)) return el;
    const found = el.querySelector(selector);
    if (found) return found;
  }
  return null;
}

function fromHTML(markup) {
  const tpl = document.createElement("template");
  tpl.innerHTML = markup.trim();
  return [...tpl.content.children];
}

function addBattleRows(app, actor, battleList, editable, autoPicks) {
  for (const el of battleList.querySelectorAll(".n-chk-name[data-sw25sc-orig]")) {
    el.textContent = el.dataset.sw25scOrig;
    el.dataset.tooltip = el.dataset.sw25scOrig;
  }
  const starred = visibleChecks().map((c) => describeCheck(actor, c, autoPicks)).filter((d) => d.state.star);
  if (!starred.length) return;

  const systemRows = [...battleList.querySelectorAll(":scope > li.n-chk-row:not(.sw25sc-chk-row)")];
  const originalName = (el) => (el.dataset.sw25scOrig ??= el.textContent.trim());
  const systemNames = new Set(systemRows.map((li) => {
    const el = li.querySelector(".n-chk-name");
    return el ? sameName(originalName(el)) : "";
  }));

  const ourCount = {};
  for (const d of starred) ourCount[sameName(d.name)] = (ourCount[sameName(d.name)] ?? 0) + 1;

  const clashing = new Set();
  const rows = starred.map((d) => {
    const key = sameName(d.name);
    const notes = [];
    if (ourCount[key] > 1) notes.push(abilityName(d.check.ability));
    if (systemNames.has(key)) { notes.push(L2("Навык", "Skill Check")); clashing.add(key); }
    const label = notes.length ? `${d.name} (${notes.join(", ")})` : d.name;

    const unpin = editable
      ? `<a class="sw25sc-unpin n-chk-x" data-tooltip="${esc(L2("Убрать с вкладки «Бой»", "Remove from the Battle tab"))}"><i class="fa-solid fa-xmark"></i></a>`
      : "";
    const rowId = `sc:${d.check.key}`;
    return `
      <li class="n-chk-row sw25sc-chk-row" data-item-id="${esc(rowId)}" data-sw25sc-key="${d.check.key}">
        <span class="sw25sc-chk-icon"><i class="fa-solid fa-dice"></i></span>
        <span class="n-chk-name" data-tooltip-html="${esc(d.tipHtml)}" data-tooltip="${esc(d.tipHtml)}" data-tooltip-class="sw25sc-tooltip">${esc(label)}</span>
        <a class="rollable n-btn" ${d.rollAttrs}><b>${signed(d.total)}</b></a>
        ${unpin}
      </li>`;
  });

  for (const li of systemRows) {
    const nameEl = li.querySelector(".n-chk-name");
    if (!nameEl || !clashing.has(sameName(originalName(nameEl)))) continue;
    const label = `${originalName(nameEl)} (${L2("Проверка", "Check")})`;
    nameEl.textContent = label;
    nameEl.dataset.tooltip = label;
  }

  const nodes = fromHTML(rows.join(""));
  const hint = battleList.querySelector(":scope > .n-empty");
  for (const node of nodes) battleList.insertBefore(node, hint);

  // Add the same one-off modifier box (.n-chk-mod) that SW25CharacterSheetNew adds to native check rows
  app._chkMod ??= {};
  for (const li of nodes) {
    const btn = li.querySelector("a.rollable");
    if (btn && !li.querySelector(".n-chk-mod")) {
      const inp = document.createElement("input");
      inp.type = "number";
      inp.step = "1";
      inp.className = "n-chk-mod";
      const rowId = li.dataset.itemId;
      inp.value = app._chkMod[rowId] ?? 0;
      inp.dataset.tooltip = L2("Модификатор только на этот бросок (потом сбросится в 0)", "Modifier for this roll only (then back to 0)");
      inp.addEventListener("change", (ev) => {
        ev.stopPropagation();
        app._chkMod[rowId] = Math.round(Number(inp.value) || 0);
        inp.value = app._chkMod[rowId];
      });
      inp.addEventListener("input", () => {
        app._chkMod[rowId] = Math.round(Number(inp.value) || 0);
      });
      btn.before(inp);
    }
    li.querySelector(".sw25sc-unpin")?.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      saveCheck(app, li.dataset.sw25scKey, { star: false });
    });
  }
}

/* ---------------- Scroll & Persistence ---------------- */

function rememberScroll(app) {
  const root = app.element?.[0] ?? app.element;
  if (!root?.querySelector) return;
  app._sw25scScroll = SCROLL_SELECTORS.map((sel) => [sel, root.querySelector(sel)?.scrollTop ?? 0]);
}

function restoreScroll(app) {
  const saved = app._sw25scScroll;
  if (!saved) return;
  delete app._sw25scScroll;
  const root = app.element?.[0] ?? app.element;
  requestAnimationFrame(() => {
    for (const [sel, top] of saved) {
      const el = root?.querySelector?.(sel);
      if (el && top) el.scrollTop = top;
    }
  });
}

function rerenderSheets() {
  for (const app of Object.values(ui.windows ?? {})) {
    if ((app.actor ?? app.document)?.type === "character") app.render(false);
  }
}

async function saveCheck(app, key, patch) {
  const actor = app.actor ?? app.document;
  if (!actor) return;
  rememberScroll(app);
  const prev = actor.flags?.sw25?.skillChecks?.[key] ?? actor.flags?.[EXT_MODULE_ID]?.checks?.[key] ?? {};
  const merged = { ...prev, ...patch };
  const update = {};
  for (const [field, value] of Object.entries(merged)) {
    update[`flags.sw25.skillChecks.${key}.${field}`] = value;
  }
  await actor.update(update);
}

async function syncAllClasses(app) {
  const actor = app.actor ?? app.document;
  if (!actor) return;
  const { classes, picks } = detectBestClasses(actor);
  if (!classes.length || !picks.size) {
    ui.notifications.warn(L2(
      "Проверки навыков: у персонажа пока нет классов с подходящими пакетами проверок.",
      "Skill Checks: none of this character's classes grants skill check packages."
    ));
    return;
  }
  const update = {};
  for (const [key, { item }] of picks) {
    update[`flags.sw25.skillChecks.${key}.skill`] = item.id;
  }
  rememberScroll(app);
  await actor.update(update);
  const clsText = classes.map((c) => `${c.name} ${num(c.system?.skilllevel)}`).join(", ");
  ui.notifications.info(L2(
    `Проверки навыков: привязано проверок (${picks.size}) по классам: ${clsText}.`,
    `Skill Checks: assigned ${picks.size} checks from ${clsText}.`
  ));
}

function activateSectionListeners(app, section) {
  section.querySelector(".sw25sc-sync")?.addEventListener("click", async (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
    const btn = ev.currentTarget;
    if (btn.classList.contains("busy")) return;
    btn.classList.add("busy");
    try {
      await syncAllClasses(app);
    } finally {
      btn.classList.remove("busy");
    }
  });

  section.querySelector(".sw25sc-duptoggle")?.addEventListener("click", async (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
    rememberScroll(app);
    const cur = Boolean(game.settings.get("sw25", "skillChecksDuplicates"));
    await game.settings.set("sw25", "skillChecksDuplicates", !cur);
  });

  for (const btn of section.querySelectorAll(".sw25sc-view")) {
    btn.addEventListener("click", async (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      if (btn.classList.contains("active")) return;
      rememberScroll(app);
      await game.settings.set("sw25", "skillChecksView", btn.dataset.view);
    });
  }

  for (const row of section.querySelectorAll(".sw25sc-row")) {
    const key = row.dataset.sw25scKey;
    const select = row.querySelector(".sw25sc-skill");
    const input = row.querySelector(".sw25sc-mod");

    row.querySelector("a.sw25sc-star")?.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      saveCheck(app, key, { star: !ev.currentTarget.classList.contains("on") });
    });

    for (const el of [select, input]) {
      if (!el) continue;
      el.addEventListener("change", (ev) => ev.stopPropagation());
      el.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter") { ev.preventDefault(); ev.currentTarget.blur(); }
      });
    }
    select?.addEventListener("change", () => saveCheck(app, key, { skill: select.value }));
    input?.addEventListener("change", () => saveCheck(app, key, { mod: num(input.value) }));
  }
}

/* ---------------- Scoped Styles ---------------- */

const SKILL_CHECKS_CSS = `
.sw25sc-card, .sw25sc-chk-row {
  --sc-ink: var(--sw-ink, #14242b);
  --sc-soft: var(--sw-ink-soft, #4a5f66);
  --sc-line: var(--sw-vellum-line, #9fb1ab);
  --sc-chip: var(--sw-steel-3, #17323d);
  --sc-chip-ink: var(--sw-pale, #e9f1d6);
  --sc-hi: var(--sw-brass, #d2a94e);
  --sc-hi-ink: var(--sw-brass-ink, #3a2a06);
  --sc-num: var(--sw-f-num, "Oswald", sans-serif);
  --sc-label: var(--sw-f-label, inherit);
}
.sw25sc-card { position: relative; margin-top: 8px; color: var(--sc-ink); }
.sw25pc .sw25sc-card { padding: 8px 10px; border: 1px solid var(--sc-line); border-radius: 6px; background: rgba(255,255,255,.35); }
.sw25pc .sw25sc-card > h3 { margin: 0 0 6px; font-size: 14px; font-weight: 700; border-bottom: 1px solid var(--sc-line); padding-bottom: 3px; }
.sw25sc-card.sw25sc-inside { margin-top: 12px; padding-top: 8px; border-top: 1px solid var(--sc-line); }
.sw25sc-card.sw25sc-inside > h3 { margin: 0 0 6px; font-size: 14px; border: 0; }
.sw25sc-card .sw25sc-group-head, .sw25sc-card .sw25sc-row {
  display: grid;
  grid-template-columns: 22px minmax(0, 1fr) minmax(90px, 132px) 44px 48px;
  gap: 6px;
  align-items: center;
}
.sw25sc-groups { columns: 2 310px; column-gap: 18px; margin-top: 2px; }
.sw25sc-group { break-inside: avoid; margin-bottom: 8px; }
.sw25sc-group-head {
  margin: 4px 0 2px; padding: 1px 2px 1px 0; border: 0; border-radius: 3px;
  background: rgba(0, 0, 0, .07); font-family: var(--sc-label); font-size: 13px; font-weight: 700;
}
.sw25sc-group-head em { font-style: normal; font-family: var(--sc-num); color: var(--sc-soft); margin-left: 4px; }
.sw25sc-group-head small { font-size: 11px; font-weight: 500; letter-spacing: .05em; text-transform: uppercase; color: var(--sc-soft); }
.sw25sc-group-head small:nth-of-type(n+2) { text-align: center; }
.sw25sc-list { list-style: none; margin: 0; padding: 0; }
.sw25sc-row { padding: 2px 2px; border-bottom: 1px dotted var(--sc-line); }
.sw25sc-row:last-child { border-bottom: 0; }
.sw25sc-row.sw25sc-unassigned .sw25sc-name { color: var(--sc-soft); }
.sw25sc-row.sw25sc-missing select { outline: 1px solid #c9343f; }
.sw25sc-name { cursor: pointer; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-size: 13.5px; }
.sw25sc-name:hover { text-shadow: 0 0 6px var(--sc-hi); }
.sw25sc-name sup { color: var(--sc-soft); margin-left: 1px; }
.sw25sc-row select.sw25sc-skill { width: 100%; height: 24px; font-size: 12px; padding: 0 2px; }
.sw25sc-row input.sw25sc-mod { width: 100%; height: 24px; text-align: center; padding: 0 2px; }
.sw25sc-base {
  display: flex; align-items: center; justify-content: center; height: 25px; cursor: pointer;
  border-radius: 4px; background: var(--sc-chip); color: var(--sc-chip-ink);
  font-family: var(--sc-num); font-size: 15px; box-shadow: 1px 2px 0 rgba(0, 0, 0, .28);
}
.sw25sc-base:hover { background: var(--sc-hi); color: var(--sc-hi-ink); text-shadow: none; }
.sw25sc-row .sw25sc-star { width: 22px; height: 22px; font-size: 12.5px; color: var(--sc-line); display: inline-grid; place-items: center; }
.sw25sc-row a.sw25sc-star { cursor: pointer; }
.sw25sc-row .sw25sc-star.on { color: #c8960c; }
.sw25sc-dup-mark { font-size: 10px; color: var(--sc-soft); margin-left: 3px; }
.sw25sc-chk-icon {
  flex: 0 0 24px; width: 24px; height: 24px; display: inline-grid; place-items: center; border-radius: 4px;
  background: var(--sc-chip); color: var(--sc-chip-ink); font-size: 12px;
}
.sw25sc-tools { position: absolute; top: 5px; right: 8px; display: flex; align-items: center; gap: 5px; }
.sw25sc-views { display: flex; border: 1px solid var(--sc-line); border-radius: 4px; overflow: hidden; font-size: 12px; }
.sw25sc-views .sw25sc-view { padding: 1px 8px; color: var(--sc-soft); cursor: pointer; white-space: nowrap; }
.sw25sc-views .sw25sc-view + .sw25sc-view { border-left: 1px solid var(--sc-line); }
.sw25sc-views .sw25sc-view:hover { color: var(--sc-ink); text-shadow: none; }
.sw25sc-views .sw25sc-view.active { background: var(--sc-chip); color: var(--sc-chip-ink); cursor: default; }
.sw25sc-card .sw25sc-group-head.sw25sc-two-line { align-items: end; padding-top: 3px; padding-bottom: 2px; }
.sw25sc-group-title { display: flex; flex-direction: column; min-width: 0; line-height: 1.2; }
.sw25sc-group-name, .sw25sc-group-sub { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sw25sc-group-sub { font-weight: 400; font-size: 11.5px; color: var(--sc-soft); }
.sw25sc-group-sub em { margin-left: 3px; }
.sw25sc-tooltip { max-width: 320px; text-align: left; line-height: 1.35; }
.sw25sc-tooltip p { margin: 3px 0 0; }
.sw25sc-tooltip .sw25sc-tip-ref { font-style: italic; opacity: .8; }
.sw25sc-tooltip hr { margin: 6px 0 4px; border: 0; border-top: 1px solid currentColor; opacity: .35; }
.sw25sc-tooltip .sw25sc-tip-extra { margin: 0; font-size: .92em; }
.sw25sc-tooltip .sw25sc-tip-extra .fa-hourglass-half { width: 1em; text-align: center; opacity: .85; }
.sw25sc-sync, .sw25sc-duptoggle {
  display: inline-grid; place-items: center; width: 22px; height: 20px; border-radius: 4px; cursor: pointer;
  border: 1px solid var(--sc-line); color: var(--sc-soft); font-size: 11px;
}
.sw25sc-sync:hover, .sw25sc-duptoggle:hover, .sw25sc-duptoggle.active {
  color: var(--sc-chip-ink); background: var(--sc-chip); text-shadow: none;
}
.sw25sc-sync.busy i { animation: fa-spin 1s linear infinite; }
`;

function injectStyles() {
  if (document.getElementById("sw25-skillchecks-style")) return;
  const style = document.createElement("style");
  style.id = "sw25-skillchecks-style";
  style.textContent = SKILL_CHECKS_CSS;
  document.head.appendChild(style);
}

/* ---------------- Registration ---------------- */

export function registerSkillChecks() {
  injectStyles();

  game.settings.register("sw25", "skillChecksPlacement", {
    name: L2("Проверки навыков: расположение на листе", "Skill Checks: placement on character sheet"),
    hint: L2(
      "Отдельная карточка под секцией «Проверки», внутри секции «Проверки» или скрыть.",
      "Show as its own card below the Check section, inside the Check section, or hide."
    ),
    scope: "client",
    config: true,
    type: String,
    choices: {
      after: L2("Отдельная карточка под «Проверками»", "Own card below Check"),
      inside: L2("Внутри секции «Проверки»", "Inside the Check section"),
      off: L2("Скрыть", "Hidden"),
    },
    default: "after",
    onChange: rerenderSheets,
  });

  game.settings.register("sw25", "skillChecksDuplicates", {
    name: L2("Проверки навыков: показывать дублирующие (⧉)", "Skill Checks: show duplicate system checks (⧉)"),
    hint: L2(
      "Также перечислять проверки, которые уже есть на листе (Точность, Уклонение, Инициатива, Стойкость, Сила воли, Колдовство, Знание монстров, Проверка смерти).",
      "Also list the checks the sheet already rolls (Accuracy, Evasion, Initiative, Death, Fortitude, Spellcasting, Monster Knowledge, Willpower), marked with ⧉."
    ),
    scope: "client",
    config: true,
    type: Boolean,
    default: true,
    onChange: rerenderSheets,
  });

  game.settings.register("sw25", "skillChecksView", {
    scope: "client",
    config: false,
    type: String,
    default: "ability",
    onChange: rerenderSheets,
  });

  game.sw25 = Object.assign(game.sw25 ?? {}, {
    skillChecks: { CHECKS, PACKAGES, detectBestClasses },
  });

  Hooks.on("renderActorSheet", (app, html) => {
    // Step aside cleanly if the external sw25-skill-checks module is still active in this world
    if (game.modules.get(EXT_MODULE_ID)?.active) return;

    const actor = app.actor ?? app.document;
    if (actor?.type !== "character") return;
    const placement = game.settings.get("sw25", "skillChecksPlacement");
    if (placement === "off") return;

    const editable = Boolean(app.isEditable);
    const { picks: autoPicks } = detectBestClasses(actor);

    try {
      const checkTab = findIn(html, '.tab[data-tab="check"]');
      if (checkTab) {
        checkTab.querySelector(".sw25sc-card")?.remove();
        const [section] = fromHTML(buildSection(actor, { editable, autoPicks }));
        const checksCard = checkTab.querySelector(".n-checks-card");
        if (checksCard && placement === "inside") {
          section.classList.remove("n-card");
          section.classList.add("sw25sc-inside");
          checksCard.append(section);
        } else if (checksCard) {
          checksCard.after(section);
        } else {
          checkTab.append(section);
        }
        activateSectionListeners(app, section);
      }
    } catch (err) {
      console.error("SW25 | could not render Skill Checks section", err);
    }

    try {
      const battleList = findIn(html, '.tab[data-tab="battle"] .n-skillchecks ol.n-chk');
      if (battleList) {
        battleList.querySelectorAll(".sw25sc-chk-row").forEach((li) => li.remove());
        addBattleRows(app, actor, battleList, editable, autoPicks);
      }
    } catch (err) {
      console.error("SW25 | could not render starred Skill Checks on Battle tab", err);
    }

    restoreScroll(app);
  });
}
