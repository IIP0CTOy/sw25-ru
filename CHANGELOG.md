# CHANGELOG

## 2.4.1-ru.12.7
- Shop redesign & features: rebuilt the Shop window into a 2-column Steel & Brass split-counter synced with the buyer's character sheet theme, auto-opened gear catalog with item icons, `B / A / S / SS` rank chips, `Fits Str & G` filter, item preview button, live `Before -> After` purse balance, inline stat picker (`DEX..SPI`) for ability-enhancing rings & bracelets (+1/+2 passive & 1-click Shatter button on character sheets), and sell protection for upgraded / cursed gear.
- Smithy engine upgrades: expanded the GM Smithy price setup to 4 rank tiers (`B / A / S / SS`), added Reputation-cost support (honoring Adventurer Rank free thresholds), rank-dependent stat deltas (`fSS`), metallic-only armor filtering (`metalOnly`), Personal / Dedicated Equipment toggle (including +2 Max HP / +2 Max MP calculation on dedicated accessories), and check-package / spellcasting enhancement modifiers.
- Built-in Skill Checks: integrated the Skill Checks & Check Packages section on the `Check` and `Battle` tabs (adapted from `sw25-skill-checks` by Minhi98, integrated with author's permission), with automatic class detection across RU/EN/JA/KO.
- Built-in Character Sheet Themes & default sheet fix: integrated 10 colour presets + custom pickers (adapted from `sw25-character-themes` by NotAMonkey, integrated with author's permission) via the sheet header, Foundry v14 `Sheet Configuration`, and `Description` tab; ensured `SW25 — new sheet` is the default sheet for player characters in new and existing worlds.
- Animation & Sprite module API: added `item.system.equipped` (derived alias of `item.system.equip`) and `item.isEquipped`, standardized `flags.sw25` (`itemid`, `itemUuid`, `itemType`, `kind`) across all item roll cards, and added `sw25.rollItem`, `sw25.contestResolved`, and `sw25.applyDamage` hooks.

## 2.4.1-ru.12.6
- Character Creation Wizard: added **Custom Race (Homebrew)** builder (name, Soulscars, starting XP, Skill/Body/Mind base or 2d/2d/2d roll, A–F ability dice, searchable racial ability & language pool from world + compendiums, GM shortcut to Talent Constructor, and saving world-wide homebrew races for players).
- Combat safety: automatically clean up orphaned `Combatant` entries (and linked tokens) when an Actor is deleted during combat, plus a workaround for Foundry v14 `Combat._onDeleteTokens` in scene-linked combats.
- Single-button UX & MP spend: removed duplicate `.applyeffect` hand buttons on the new/compact sheet; `USE` / `Turn on`–`Turn off` consistently checks and spends MP (including Mana Save and Mako stones) and applies self-buffs without requiring a target.
- Foundry v14 fixes: fixed `Steel Wings` and constructor toggles (`!featOf(item)` in `useTechnique`, valid `units: "seconds"` reset, round + out-of-combat `worldTime` expiry), `Beetleskin` duration parsing (`3r`/`18r`/`1h`), `Lethal Strike` + `nextRound` v14 `start` schema & `EmbeddedCollection` guard, and removed v14 deprecation warnings (`ui.controls.initialize()`, `renderChatMessage`, `roll.evaluate({ async: true })`).
- Add-on module compatibility: added theme-friendly CSS token inheritance (`--sw-ink` / `--sw-ink-soft`) in `sw25-sheet-new.css` without `!important`, and exposed `game.sw25.names` (`classKey`, `sameClass`, etc.) and `game.sw25.chargen.registerRace(def)`.

## 2.4.1-ru.12.5
- Standard Combat: integrated the Sword World Standard Combat HUD tracker (by NotAMonkeys, used with author's permission) — world toggle in the Combat Tracker for the GM, local hide/show button in scene token controls, draggable & horizontally resizable HUD with zoom controls, Foundry v14 `DialogV2` battlefield config, and RU/EN/JA localization.
- Character wizard & starter compendiums: fixed `starterPack` in `starter.mjs` to respect non-Russian client languages (preferring active non-Russian module packs and matching-language `world.sw25-*` starter packs before falling back to `ru-*`).
- Abyss Gazer: added `abskill: "abyssgazer"` in `actor.mjs`, class aliases in `names.mjs`, and `abyssgazer: "abyssal"` in `SCHOOL_OF` (`spellcast.mjs`) for Spell power and School spells.
- Spells: `Metamagic/Targets` (`Магия/Цели` / `Метамагия/Цели` / `魔法拡大/数`) multiplies MP cost by `targets.length` when targeting multiple creatures (including `makoSplit`).
- Fixes: `syncEquipEffects` limited to equippable item types (`weapon`, `armor`, `accessory`); bard `songTargets` filters selected targets by side before falling back to the 30m aura scan; `makoSplit` keeps spent stone MP when the total points field is temporarily cleared while typing; replaced missing `icons/svg/ring.svg` with `icons/svg/aura.svg` on generated equipment effects.

## 2.4.1-ru.12.4
- System manifest: bump version to 2.4.1-ru.12.4 and update download URL.
- Foundry v15 compatibility: qualify deprecated globals (renderTemplate, loadTemplates, ActorSheet, ItemSheet, Actors, Items, DocumentSheetConfig, ActiveEffectConfig).

## 2.4.1-ru.12.3
- Damage cards: the GM can apply the damage again (after an undo), with a confirmation.
- New monsters: token bars show when the owner hovers the token.
- Guns: a healing bullet misses only on a fumble; the bullet's damage or healing shows on the shot's card.
- Damage rows on attack cards show the power total next to the applied value.
- New sheet: XP and class level fields in settings mode show their values.
- Guns: a loaded bullet shows as an effect «Loaded: …» on the shooter; the bullet's text opens on the shot card.
- House option (off by default): a successful Monster Knowledge check at the start of a combat shows that monster's HP/MP bars to everyone on hover.

## 2.4.1-ru.12.2
- Spells: a «School spells» button on the Spells tab adds every spell of the character's school up to the class level from the compendiums (known ones skipped, fairy elements and priest notes in the dialog).
- Shop: the catalog opens right in the shop as a price list — world items and every gear compendium, with search, rank, price and the main numbers (weapon power and critical value, grip, armor Defense and Evasion, Strength); a click puts the item in the cart.
- Talents with a choice («…/**»): when such a talent lands on a character, it asks for the weapon category, armor category or magic system; armor bonuses work only while that armor is worn.
- Talents declared with a spell: casting check and critical value modifiers, asked before the MP is spent; a talent can ignore critical immunity.
- Monsters immune to criticals from edged weapons and from all magic (golems and the like) are handled for spells too.
- Potions and herbs that restore HP or MP: one click on the sheet uses one on the target (or yourself), rolls the recovery with the Ranger bonus and applies it.
- GM: «Update sheets from compendiums» in the Actors sidebar — items taken from compendiums earlier get the newer rules and effects (quantity, equipment, upgrades and choices made stay).
- Loot: prices written as «5,000G» and loot tables on separate lines are read correctly.
- Fixes: racial abilities no longer lose their always-on bonuses (the «equipped» switch ignored them); the «Creations» button only for conjurers, with creation names in the client's language; the undo button on damage cards only for the GM; «(Power)» without the stray space; the character wizard button on one line; fumble counter label and hint.

## 2.4.1-ru.12.1
- Talent constructor: a talent can be saved as a riding stunt (Rider tab); new example «Mounted» — a toggle for riding.
- Fencer attacks get Critical Value −1 (never below 8); a monster just made in the generator shows its real numbers on its sheet; Perception and habitat are read from monster text without «Reaction».
- Character wizard: a step for riding stunts, background classes on top; shop: the open character is the buyer, a mark when Strength is too low; generator: «Ally» makes a friendly token, mount tables by level are read; toggles on the sheet show on/off; one-round effects end with the combat; monster spellcasters list spells in the client's language only.
- A player hit by a monster can press «Damage» on the card: the GM's client rolls and applies it, once.
- New «compact sheet» for characters (the «Sheet» button): the same sheet with a header a third smaller, for small screens.
- Targets: after an area spell, a line or a song the player's own targets come back (the next attack no longer goes at the song's allies).
- Attacks: a declared talent is spent only when the attack really happens; «Counter» only answers a melee attack against Evasion and counts the defender's always-on talents; dual and follow-up attacks with bows, crossbows and guns spend ammunition; dice flipped after the roll count in the contest.
- Ammunition: silver, element and «lost only on a critical» also work when the damage is rolled from the sheet; «two rolls, best» needs two shots; an attack on several targets gets the arrow back only when every target evaded; a weapon's old «resource» link is not spent again.
- Bullets: a magitech bullet's effects land on the target; a spell put on a weapon stays there if the cast did not happen.
- Fixes: ± buttons on the sheet no longer change another field; a failed counter counts 12 on any dice; the effects window keeps bonuses to named checks; «+2 to X and +1 to Y» in effect text; monster spellcasters see compendium spells; monster knowledge keeps different monsters with one name apart; area picking can't hang; the one-off check modifier survives a cancelled roll.

## 2.4.1-ru.12
- Shooting: ammunition made in the item constructor (for bows, crossbows or guns: accuracy, damage, power and critical modifiers, magic damage, silvered, element, recovery after the shot).
- Bow and crossbow attacks spend the chosen ammunition and apply its modifiers; recoverable ammunition comes back on a miss; magic arrows deal magic damage and shot protection reduces it.
- Guns: a max magazine on the weapon sheet, loaded bullets, reload (a major action); a shot or a bullet spell needs a loaded bullet.
- Attack buttons under each weapon on the sheet: declared talents and attack forms are armed for the next attack (right click pins one), ammunition is picked there too — no dialog on every attack. Shift+click, or a client setting, brings the talent dialog back.
- Talent constructor: the remaining attack forms work — attack instead of evading (a button on the enemy's melee attack card, for characters and monsters), two accuracy rolls with the better one kept, damage ×2 on a margin, armor piercing (tiers I–III), a spell put on the weapon that goes off with the next melee attack.
- Monster generator: critical immunity (from edged weapons or from everything), also recognised in ability text; armor piercing III ignores it.
- Smithy: a GM setup window with prices by item rank and the count of upgrades and curses the smith can use.
- Check rows on the «Battle» tab: a one-off modifier field for the next roll.
- Fix: the new character sheet's tabs (abilities, items, spells, effects, description) lost their card background in 2.4.1-ru.11.3.

## 2.4.1-ru.11.3
- Smithy: custom forging of weapons (Min. Strength and Power together, up to ±3); armor shot protection with a number of uses, cutting gun shot damage, and repairs; redetermining an Abyss curse for Abyss Shards.
- Smithy: what an item already has is no longer charged again.
- Combat tracker: a side initiative bar shows who acts first; the GM rolls it with a button there.
- Targets stay selected after damage or an effect is applied (a client setting brings back the old clearing).
- Licence: the system's own modules are now under their own licence (all rights reserved, free to use in games) — see LICENSE-RESERVED.txt. Font licence (OFL) added.
- Console: no more deprecation warnings about effect modes.
- Fixes: the magic level no longer grows on repeated recalculation; player requests to the GM are handled one at a time; equipment effects stay in step on quick toggling; a card whose item was deleted says so; typed notes are shown safely.

## 2.4.1-ru.11.2
- Declared talents: their damage bonus also counts when the damage is rolled from the sheet (an attack without a target).
- Talent constructor: new "Power roll result" stat; a declared talent's critical value change now works; a "1 round" talent's accuracy bonus counts for the attack it is declared with.

## 2.4.1-ru.11.1
- The new character sheet is the default; XP and class levels can be edited in its header (settings mode).
- Accuracy and Evasion: only classes that can make the check add their level and ability bonus (Accuracy also by weapon type); without one it is plain 2d. The attack panel follows the equipped weapon.
- Spells cast as a Minor Action make no Spellcasting check.
- Magitech bullets: the bullet is loaded first, its damage or effect comes with the next gun shot that hits.
- Smithy: no +N on shields or on items already magic; Abyss Enhancement also takes Abyss Shards (3 / 6).

## 2.4.1-ru.11
- Talent constructor: combat feats and racial abilities from simple steps; declared talents are offered before the accuracy roll.
- Dual attack with [Dual Wielding]: two attacks at −2, one button applies all hits.
- Creations (golems, undead, familiars), golem enhancing items, «Enhance golem».
- Monster generator: live stat block preview and a «Creation» section.
- Weapon and armour upgrades (GM), Abyss enhancements and curses made in the item constructor.
- Smithy: +1 / +2 for money, prices set by the GM.
- Adventurer rank and disgrace, sword shards on monsters, mako stones pay MP.
- Character wizard: high-level creation and a combat feat step.
- English names follow the English fan translation (Marksman, Tactician…).
- Fixes: quick damage clicks no longer lose hits or apply twice, damage to the chosen section, «Luck» ± and 6-6 / 1-1, compact card summaries, shields with two-handed weapons, doubled experience, dialog windows scroll.
- Foundry v14 support.

## 2.4.1-ru.10
- Character wizard fixes (race and background restrictions, Monster Knowledge check in Russian).
- Weapons made with the item builder or imported from ytsheet: accuracy and damage now use the attack class of the sheet (or the highest warrior class) with Dex / Str. Before, damage got no class + Strength bonus and accuracy used the adventurer level.
- Foundry VTT v14 only (minimum version 14).
- Weapons: an attack class left as «-» on the sheet no longer zeroes accuracy and damage; the highest warrior class is used.
- Multi-section monsters: when the targeted section is destroyed, attacks go to the main section (or another one still standing) instead of the dead one.
- Enhancer techniques with a Japanese duration (「30秒（3ラウンド）」) now expire after their rounds instead of staying on.

## 2.4.1-ru.9
- Japanese interface: the new windows, chat cards and settings of this fork are translated (about 900 strings); the built-in guide has a Japanese version.
- Starter compendiums in Japanese (classes, checks, racial abilities, Enhancer techniques): the language button 日本語, or automatically for a Japanese GM. Check names match the default names of the original system (生命抵抗力, 精神抵抗力, 先制, 魔物知識, 生死判定).
- Character creation wizard: Japanese race, background and ability names; Japanese check names are recognised.
- Checks accept Japanese class lists (「スカウト、レンジャー」, 「…または…」) and 戦士系技能 / 魔法使い系技能（魔力）.
- Monster generator: in Japanese, ytsheet fields (intelligence, perception, habitat, languages…) keep their original wording.
- System title: «Sword World 2.5 Plus» (id stays sw25-ru — worlds, modules and the manifest URL are unchanged).
- Readme in Japanese; the fan-work notice uses the exact wording of the publisher's guideline.

## 2.4.1-ru.8
- Item Piles integration (quantity, price, money; non-loot item types filtered).
- Licence: `module/helpers/sections.mjs` (multi-section monsters) is no longer under MIT — all rights reserved, see LICENSE-SECTIONS.txt. Versions up to 2.4.1-ru.7 remain under MIT.

## 2.4.1-ru.7 (sw25-ru, first public beta)
Fork of 2.4.1 for Foundry v13–v14, maintained by IIP0CTOy.
- Russian interface; English interface reworked.
- Automation: checks, attacks and spells in one click (cost, roll, target save, damage/effect); timed effects that expire in combat; regeneration and damage over time.
- Class resources: bard songs and finales, alchemist cards, Enhancer techniques, rider stunts, and more.
- Multi-section monsters; area and line abilities.
- Item constructor (players can use it for their own characters), monster generator (manual entry, pasted stat block, ytsheet JSON).
- Character creation wizard, rest, growth, loot, shop, end-of-session rewards (to sheets or as a chat summary).
- Starter compendiums (114 entries) and invented sample characters and monsters.

## 2.4.1
- Korean support  by [CC8788](https://github.com/CC8788)

## 2.4.0
- ビブリオマンサー対応  by [keyslock](https://github.com/keyslock)  from [#50](https://github.com/jeannjeann/sw25-fvtt/pull/50)
- UXアップデート  by [keyslock](https://github.com/keyslock)  from [#50](https://github.com/jeannjeann/sw25-fvtt/pull/50)

## 2.3.2
- loot count bug fix & daemon cancel Mp add  by [keyslock](https://github.com/keyslock)  from [#49](https://github.com/jeannjeann/sw25-fvtt/pull/49)

## 2.3.1
- UXアップデート  by [keyslock](https://github.com/keyslock)  from [#48](https://github.com/jeannjeann/sw25-fvtt/pull/48)
- Bug fix  by [keyslock](https://github.com/keyslock)  from [#48](https://github.com/jeannjeann/sw25-fvtt/pull/48)

## 2.3.0
- UXアップデート  by [keyslock](https://github.com/keyslock)  from [#47](https://github.com/jeannjeann/sw25-fvtt/pull/47)

## 2.2.2
- bug fix

## 2.2.1
- English localize update  by [kuouvadis](https://github.com/kuouvadis)  from [#44](https://github.com/jeannjeann/sw25-fvtt/pull/44)
- bug fix  by [keyslock](https://github.com/keyslock)  from [#45](https://github.com/jeannjeann/sw25-fvtt/pull/45)

## 2.2.0
- UXアップデート  by [keyslock](https://github.com/keyslock)  from [#42](https://github.com/jeannjeann/sw25-fvtt/pull/42)
- 複数の機能追加  by [keyslock](https://github.com/keyslock)  from [#42](https://github.com/jeannjeann/sw25-fvtt/pull/42)
- 各アイテムデータ構造変更  by [keyslock](https://github.com/keyslock)  from [#42](https://github.com/jeannjeann/sw25-fvtt/pull/42)
- bug fix  by [keyslock](https://github.com/keyslock)  from [#42](https://github.com/jeannjeann/sw25-fvtt/pull/42)

**！注意！**  アイテムデータの変更が行われており、自動または手動でのデータ変換をできるようにしています。しかし、データ破損の可能性もあるため、ワールドデータや辞典データはバックアップを行ってから導入してください。

## 2.1.5
- bug fix

## 2.1.4
- bug fix

## 2.1.3
- bug fix

## 2.1.2
- bug fix

## 2.1.1
- bug fix  by [keyslock](https://github.com/keyslock)  from [#40](https://github.com/jeannjeann/sw25-fvtt/pull/40)

## 2.1.0
- v13一部対応  by [Ryotai](https://github.com/ryotai-trpg)  from [#38](https://github.com/jeannjeann/sw25-fvtt/pull/38)
- bug fix

## 2.0.0  Rquire Foundry VTT ver.12 or newer
- v12互換性向上  by [Ryotai](https://github.com/ryotai-trpg)  from [#35](https://github.com/jeannjeann/sw25-fvtt/pull/35)
- v11非互換
- bug fix

## 1.4.1
- UX修正  by [keyslock](https://github.com/keyslock)  from [#37](https://github.com/jeannjeann/sw25-fvtt/pull/37)
- bug fix  by [keyslock](https://github.com/keyslock)  from [#37](https://github.com/jeannjeann/sw25-fvtt/pull/37)
- bug fix

## 1.4.0
- 複数のUX修正  by [keyslock](https://github.com/keyslock)  from [#34](https://github.com/jeannjeann/sw25-fvtt/pull/34)
- 複数のアイテムの仕様変更  by [keyslock](https://github.com/keyslock)  from [#34](https://github.com/jeannjeann/sw25-fvtt/pull/34)
- bug fix  by [keyslock](https://github.com/keyslock)  from [#34](https://github.com/jeannjeann/sw25-fvtt/pull/34)

## 1.3.0
- 複数のUX修正  by [keyslock](https://github.com/keyslock)  from [#33](https://github.com/jeannjeann/sw25-fvtt/pull/33)

## 1.2.1
- ローカライズ修正  by [Ryotai](https://github.com/ryotai-trpg)

## 1.2.0
- アイテムのデフォルトアイコンを設定  by [Ryotai](https://github.com/ryotai-trpg)
- MP消費のキャンセル機能追加  by [keyslock](https://github.com/keyslock)
- 適用時のチャット表示変更  by [keyslock](https://github.com/keyslock)
- 「種族特徴」アイテムに詳細を追加  by [keyslock](https://github.com/keyslock)
- HPとMPが上限を越えないように修正  by [keyslock](https://github.com/keyslock)
- 魔物アクターの召還魔神化に対応  by [keyslock](https://github.com/keyslock)
- ターゲット未選択時のダイアログ表示機能を追加  by [keyslock](https://github.com/keyslock)
- ロール結果およびバフを適用後にターゲットを解除するよう挙動を変更
- 同梱マニュアルを削除してリンク先を参照するよう変更
- 同梱サンプルとマクロを削除
- bug and UX fix  by [keyslock](https://github.com/keyslock)
- bug fix  by [Ryotai](https://github.com/ryotai-trpg)
- bug fix

## 1.1.0
- フェロー、魔神行動表に対応
- NPC設定項目追加
- UX fix
- bug fix  by [keyslock](https://github.com/keyslock)
- bug fix

## 1.0.0
- 魔装、蛮族特殊能力、奈落魔法、操気に対応
- UX Fix by [Airamhh](https://github.com/Airamhh)
- bug fix
- β表記を削除

## 0.13.0
- 複数のターゲットへの適用機能を追加
- bug fix

## 0.12.2
- UI fix by [Airamhh](https://github.com/Airamhh)
- bug fix

## 0.12.1
- bug fix

## 0.12.0
- 武器の矢弾消費機能を追加  by [Airamhh](https://github.com/Airamhh)
- bug fix

## 0.11.1
- bug fix

## 0.11.0
- リソースの上限と下限の設定を追加
- NPCに言語の項目を追加
- Polyglotモジュールに対応
- bug fix

## 0.10.6
- bug fix

## 0.10.5
- 適用ボタンのカスタム機能を追加  by [Airamhh](https://github.com/Airamhh)
- bug fix

## 0.10.4
- 判定結果の微調整機能と適用あり時の半減機能を追加  by [keyslock](https://github.com/keyslock)
- バフ・デバフ「魔法行使」「魔法威力」に「すべて」を追加
- bug fix

## 0.10.3
- 魔法リストの折りたたみ機能を追加
- 魔物能力の威力ロールに魔力バフが影響するよう修正
- 能力値バフが命中とダメージに反映されない問題を修正
- bug fix

## 0.10.2
- バフ・デバフ「魔法行使」と「魔法威力」を追加
- バフ・デバフ「特技等」を追加し、「呪歌・終律 / 演奏」「呪歌・終律 / 威力」「賦術」を追加
- 成長ロール機能を調整  by [keyslock](https://github.com/keyslock)
- bug fix

## 0.10.1
- 半減後修正の計算ロジック変更
- バフ・デバフ「戦闘関連」に「武器半減後修正」「魔法半減後修正」を追加
- 技能による判定アイテムのグループ化を追加
- ゆとシートインポートマクロを削除
- update English manual by [kuouvadis](https://github.com/kuouvadis)
- bug fix

## 0.10.0
- ロール要求機能を追加
- 威力ロール結果の微調整機能を追加
- 成長ロール機能を追加  by [keyslock](https://github.com/keyslock)
- バフ参照元を修正  by [keyslock](https://github.com/keyslock)
- マニュアルアップデート
- UI fix
- bug fix

## 0.9.2
- 戦利品ロールに対応
- バフ・デバフの「判定」カテゴリに「戦利品」を追加
- 汎用の「その他の特技」アイテムを追加
- ゆとシートIIインポートマクロ更新  by [keyslock](https://github.com/keyslock)
- マニュアルアップデート
- bug fix

## 0.9.1
- バフ・デバフ「MP軽減」に「すべて」を追加（練技アイテムのMP消費再設定が必要）
- ゆとシートIIインポートマクロ更新  by [keyslock](https://github.com/keyslock)
- マニュアルアップデート
- update English manual by [kuouvadis](https://github.com/kuouvadis)
- bug fix

## 0.9.0
- 薬草、ポーション、修理具における判定と威力ロールの技能、能力値のデフォルト値を設定
- MP消費機能を追加
- バフ・デバフに「MP軽減」を追加（魔法アイテムのMP消費再設定が必要）
- 魔法の属性に「精神効果、毒」を追加
- ゆとシートIIインポートマクロ更新  by [keyslock](https://github.com/keyslock)
  - 複数部位魔物対応
  - 魔物特殊能力対応（β版）
- マニュアルアップデート
- bug fix

## 0.8.1
- Token Action HUDサポート
- バフ・デバフ参照元表示修正
- Add English sample
- bug fix

## 0.8.0
- v12サポート（α版、警告残存）
- Minor bug fix

## 0.7.5
- bug fix (Monster sheet, NPC sheet, Monster effect)

## 0.7.4
- UI fix by [HikariNoTsurugi](https://github.com/HikariNoTsurugi)
- UI minor fix
- bug fix

## 0.7.3
- UI fix by [HikariNoTsurugi](https://github.com/HikariNoTsurugi)

## 0.7.2
- ゆとシートIIインポートマクロ更新
- 武器カテゴリに投擲追加
- 武器と魔法における判定と威力ロールの技能、能力値のデフォルト値を設定
- マニュアルアップデート
- UI fix
- bug fix


## 0.7.1
- バフ・デバフ属性キーに魔法C値修正を追加
- 装備品の装備チェックとバフ・デバフの連動機能追加
- 威力ロール後の操作ボタンにクリティカル有効な半減ボタンを追加
- 威力ロールのクリレイパラメーターにオプション追加（運命変転に対応）
- キャラクターのイニシアチブロールを設定
- ゆとシートIIインポートマクロの機能更新
- マニュアルアップデート
- update English localization by [kuouvadis](https://github.com/kuouvadis)
- update English manual by [kuouvadis](https://github.com/kuouvadis)
- UI fix
- bug fix

## 0.7.0
- UIを一部変更
- ゲーム設定を新設（バフ・デバフ用の設定項目を追加）
- バフ・デバフの属性キーを拡張
- 魔物へのバフ・デバフの適用項目を拡大
- 一部バフの挙動変更（バフ・デバフ属性キーの再設定が必要な項目あり）
- マニュアルアップデート
- bug fix

## 0.6.7
- マニュアルアップデート
- update English localization by [kuouvadis](https://github.com/kuouvadis)
- update English manual by [kuouvadis](https://github.com/kuouvadis)
- bug fix

## 0.6.6
- 威力ロール用チャットコマンドを追加（要「Chat Commander」モジュール）
- マニュアルアップデート

## 0.6.5
- PC作成時にデフォルトの判定アイテムを追加
- 魔物作成時にデフォルトの魔物能力を追加
- コマ設定の初期値を調整
- マニュアルアップデート

## 0.6.4
- ロール結果適用に確定ダメージボタンを追加
- bug fix（魔法データ処理）

## 0.6.3
- バフ・デバフにおいて各能力値のボーナスだけを変化させる属性キーを追加
- 魔物へのバフ・デバフにおいて、一部の属性キー（最大HP、最大MP、防護点、魔法防御、ダメージ軽減）が適用可能に変更
- UI改良（魔物能力一覧に修正値入力欄追加）
- マニュアルアップデート
- bug fix

## 0.6.2
- bug fix（他キャラクターへのロール結果適用とバフ適用のバグフィックス）

## 0.6.1
- update English localization by [kuouvadis](https://github.com/kuouvadis)
- update English manual by [kuouvadis](https://github.com/kuouvadis)

## 0.6.0
- バフ・デバフ機能実装
- マニュアルアップデート
- bug fix（威力ロール計算ロジック他）
- beta version

## 0.5.2
- ゆとシートIIから一部データをインポートするマクロを同梱
- マニュアルアップデート

## 0.5.1
- English localization by [kuouvadis](https://github.com/kuouvadis)
- add English manual by [kuouvadis](https://github.com/kuouvadis)

## 0.5.0
- 汎用威力表に対応
- 威力ロールでの首切り刀対応
- マニュアルアップデート

## 0.4.0
- ロール結果をターゲットアクターに適用する機能を追加
- マニュアルアップデート
- bug fix

## 0.3.0
- キャラクターシートの一覧で、技能、判定、リソース、言語を除くアイテムの名前クリックで説明展開
- キャラクターシートの一覧に編集、削除ボタンがないリストで、説明展開時に各ボタンを表示
- 各アイテムでのアイコンクリック時の選択肢に「すべて」を追加
- 「すべて」選択時に説明と有効にしているロールを行うボタンを表示
- 威力ロール結果のチャット表示部分に「半減」「Cなし」ボタンを追加
- マニュアルアップデート

## 0.2.0
- 限定的権限での表示内容を調整
- 魔物の防護点項目を独立
- サンプルデータの不具合修正
- マニュアルアップデート

## 0.1.0
- first release, alpha version