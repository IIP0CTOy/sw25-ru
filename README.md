# Sword World 2.5 Plus for Foundry VTT v14 (`sw25-ru`)

[Русский](README-RU.md) · [日本語](README-JA.md)

![Foundry v14](https://img.shields.io/badge/Foundry-v14-informational)
![Languages](https://img.shields.io/badge/Languages-EN%20%7C%20RU%20%7C%20JA%20%7C%20KO-blue)
[![Support on Boosty](https://img.shields.io/badge/Boosty-Support%20the%20Author-f15f2c)](https://boosty.to/iipoctoy_foundry_vvt)

**Sword World 2.5 Plus (`sw25-ru`)** is an unofficial, fan-made system for **Sword World 2.5** on **Foundry VTT v14** — focused on deep rules automation, fast GM prep, and smooth table play, with **English, Russian, Japanese, and Korean** interface support.

> **Beta.** Actively played and improved. Found a bug? Please open an [Issue](https://github.com/IIP0CTOy/sw25-ru/issues).

![Multi-section Dragon Shrine Combat](docs/images/dragon-shrine-combat.png)

---

## Contents
- [Quick Start (5 Minutes)](#quick-start-5-minutes)
- [Feature Showcase](#feature-showcase)
  - [Character Creation Wizard](#character-creation-wizard)
  - [Combat, Shooting & Magic](#combat-shooting--magic)
  - [Item & Talent Constructors](#item--talent-constructors)
  - [Live Monster Generator](#live-monster-generator)
  - [Shop & Smithy](#shop--smithy)
- [ytsheet JSON Import](#ytsheet-json-import)
- [What Is Included (Starter Pack)](#what-is-included-starter-pack)
- [Installation](#installation)
- [Support & Credits](#support--credits)
- [Rights, Disclaimer & Licence](#rights-disclaimer--licence)

---

## Quick Start (5 Minutes)

1. **Install the system** in Foundry VTT (see [Installation](#installation)) and create a world.
2. **Create & share the starter compendiums in your language (Mandatory!):**
   - On first GM login, open the **Compendium Packs** sidebar and click **`SW25: starter compendiums`** (choose your language if prompted: EN / RU / JA).
   - **Important:** Right-click the created starter compendiums (or the **`SW25 — Starter`** folder) → **Configure Ownership** and grant **Observer** (or **Owner**) access to **All Players**. Without this step, players will not see classes, skill checks, or racial abilities in the Character Creation Wizard.
3. **Create a character in a few clicks:**
   - Open the **Actors** sidebar → click **Character creation wizard** → pick race, background, rolled stat set, classes, and combat feats.
4. **Add your own content from rulebooks:**
   - Use the built-in **Item constructor**, **Talent constructor**, **Monster generator**, or **ytsheet JSON import** — no macros or manual JSON editing needed.

![Starter Compendiums](docs/images/starter-compendiums.png)

---

## Feature Showcase

### Character Creation Wizard
Build level 1 or high-level characters step-by-step: race, background, 3 rolled ability sets, class levels with free EXP tracking, combat feats, and riding stunts.

![Character Creation Wizard](docs/images/chargen.gif)

---

### Combat, Shooting & Magic
- **Declared Feats & Attack Forms:** Dual Wielding (`−2`, unified damage card), Counter (attack instead of evading), Armor Piercing (tiers I–III), two accuracy rolls (keep best), Fencer crit `−1`, and multi-target attacks.
- **Bows, Crossbows & Guns:** Ammunition types, gun magazines and reloading (Major Action), recoverable arrows on a miss, magitech & healing bullets.
- **Magic & Multi-Section Monsters:** One-click **School spells** loader, pre-cast metamagic/feat declarations, automatic MP & **Mako Stones** splitting, per-target Willpower resistance, critical immunities, and multi-part monster support (including `token-parts` integration).
- **Conjurer Creations:** Golems, undead, and familiars with material/MP checks and golem enhancement parts.
- **Quality of Life:** Side-based initiative bar, Standard Combat distance HUD, `3h / 6h / Full` rest buttons, one-click healing herbs & potions, and compact sheet mode.

![Spellcasting against multi-section monsters](docs/images/spellcast.gif)

---

### Item & Talent Constructors
Create weapons, armour, shields, accessories, ammunition, spells, alchemist evocations, bard songs, upgrades, abyss curses, combat feats, racial abilities, and riding stunts using guided forms.

![Item Constructor](docs/images/item-constructor.png)

![Talent Constructor](docs/images/talent-constructor.png)

---

### Live Monster Generator
Enter numbers manually or paste a stat block — see a **live stat-block preview** as you type, add multiple sections, Sword Shards scaling, and templated unique skills.

![Monster Generator](docs/images/monster-generator.gif)

---

### Shop & Smithy
- **Shop:** Browse world items and gear compendiums as a searchable price list with rank, stats, Minimum Strength warnings, and a shopping cart.
- **Smithy:** Forge custom weapons (`±3` Power / Min. Strength), apply `+1 / +2` upgrades, silvering, elemental fairy weapons, shot protection, repairs, and reversible Abyss enhancements/curses.

![In-Game Shop](docs/images/shop.png)

![Smithy](docs/images/smithy.png)

---

## ytsheet JSON Import
Already have characters or monsters on **ytsheet**? Export them as JSON and import them directly into `sw25-ru` — classes, stats, weapons, spells, and monster sections are mapped automatically.

---

## What Is Included (Starter Pack)
The automation needs a minimum of game terms to work. The system creates a starter set of **114 entries** on first GM login:

| Kind | Entries | What each entry holds |
|---|---|---|
| Classes | 19 | name, class category, experience table (A/B) |
| Skill checks | 43 | name, the class and ability it uses |
| Racial abilities | 22 | name, race, one-line summary in our own words |
| Enhancer techniques | 30 | name, MP cost, duration, numeric modifier, one-line summary |

Also included: sample characters/monsters invented for this project and a built-in guide. Weapons, armour, spells, feats, and rulebook monsters are **not** included — you add them from your own rulebooks via the constructors or `ytsheet` import.

---

## Installation
1. In Foundry VTT: **Game Systems** → **Install System**.
2. Paste the manifest URL:
   ```text
   https://github.com/IIP0CTOy/sw25-ru/releases/latest/download/system.json
   ```
3. Optional recommended modules:
   - `ru-ru` — Russian interface for Foundry VTT core.
   - [Rideable](https://foundryvtt.com/packages/rideable) — move a rider and mount together.
   - `token-parts` — visual multi-part rings and HP bars on multi-section monsters.

---

## Support & Credits
- **Support the author:** [Boosty](https://boosty.to/iipoctoy_foundry_vvt) (cards from any country, including Japan).
- **Original system:** Fork of [sw25-fvtt](https://github.com/jeannjeann/sw25-fvtt) by [Jean.N](https://github.com/jeannjeann) and contributors (`kuouvadis`, `HikariNoTsurugi`, `keyslock`, `Airamhh`, `Ryotai`, `CC8788`).
- **Icons:** MingCute Icon (`https://www.mingcute.com/`), Apache License 2.0. © 2025 MingCute Design.

---

## Rights, Disclaimer & Licence
Sword World 2.5 is © GroupSNE and © KADOKAWA. This is an unofficial fan work, free of charge and not for profit; it is not affiliated with or endorsed by GroupSNE or KADOKAWA.

本作は、「グループＳＮＥ」及び「株式会社ＫＡＤＯＫＡＷＡ」が権利を有する『ソード・ワールド2.0／2.5』の、二次創作です。  
(C)GroupSNE (C)KADOKAWA

The system does not replace the rulebooks and contains no rulebook text, setting text, monster entries, spell/item descriptions, or illustrations/maps from the books.

**Licence:** Program code is [MIT](LICENSE.txt), covering code only. Exception: the system's own modules (multi-section monsters since `2.4.1-ru.8`; talent and item constructors, smithy, monster generator, character wizard, new sheet, and others since `2.4.1-ru.11.3`) are under their own licence ([LICENSE-RESERVED.txt](LICENSE-RESERVED.txt)) — all rights reserved: free to use in your games, copying into other packages is not permitted.

If you are a rights holder and want something changed or removed, please open an [issue](https://github.com/IIP0CTOy/sw25-ru/issues).
