/*
 * Sword World 2.5 Plus (sw25-ru)
 * Copyright (c) 2026 IIP0CTOy. All rights reserved.⁠​‌​​‌​​‌​‌​​‌​​‌​‌​‌​​​​​​‌‌​​​​​‌​​​​‌‌​‌​‌​‌​​​‌​​‌‌‌‌​‌‌‌‌​​‌​​‌​‌‌‌‌​‌‌‌​​‌‌​‌‌‌​‌‌‌​​‌‌​​‌​​​‌‌​‌​‌​​‌​‌‌​‌​‌‌‌​​‌​​‌‌‌​‌​‌​​‌​‌‌‌‌​‌‌​​‌‌​​‌‌​​​‌‌​​‌‌​​​​​​‌‌‌​​​​‌‌​​‌‌​​​‌‌​‌‌​⁠
 * NOT covered by the MIT License of this repository (since 2.4.1-ru.11.3): see LICENSE-RESERVED.txt.
 */
/**
 * [Round 85] Character creation wizard.
 *
 * Steps: name and race → background (pick or roll 2d) → ability dice A–F (three sets to choose
 * from, as the book recommends) → classes within the starting experience (no class above
 * level 2) → the actor is created with race abilities, classes, basic checks and 1200 G.
 * Every PC starts with 3000 experience in total: the background's classes are already paid.
 * Data: background tables and dice of the 12 races (two typos of the Russian books fixed by
 * the «3000 in total» rule: Human Archer and Leprechaun Amateur give 2500, not 2000).
 */
import { L2, lang, isJa } from "./monstergen-i18n.mjs";
import { sameClass, classKey, className, isItem, norm as nm } from "./names.mjs";
import { allStarterPacks, ensureStarterIndexes } from "./starter.mjs";

const RACES = {"Человек":{"dice":{"A":"2d","B":"2d","C":"2d","D":"2d","E":"2d","F":"2d"},"births":[{"roll":"2-4","name":"Магитек","classes":"Конструктор","base":[8,4,9],"exp":2000,"book":"I"},{"roll":"5","name":"Волшебник","classes":"Чародей","base":[6,5,10],"exp":2000,"book":"I"},{"roll":"6","name":"Проворный воин","classes":"Разведчик & Фехтовальщик","base":[10,7,4],"exp":2000,"book":"I"},{"roll":"7","name":"Обычный","classes":"","base":[7,7,7],"exp":3000,"book":"I"},{"roll":"8","name":"Наёмник","classes":"Боец | Громила","base":[7,10,4],"exp":2000,"book":"I"},{"roll":"9-10","name":"Клирик","classes":"Жрец","base":[4,8,9],"exp":2000,"book":"I"},{"roll":"11-12","name":"Манипулятор","classes":"Призыватель","base":[7,4,10],"exp":2000,"book":"I"},{"roll":"※","name":"Авантюрист (с разрешения ГМ)","classes":"","base":null,"exp":3000,"book":"I"},{"roll":"2-4","name":"Лучник","classes":"Стрелок","base":[9,5,7],"exp":2500,"book":"II"},{"roll":"5","name":"Мечник","classes":"Фехтовальщик","base":[9,6,6],"exp":2500,"book":"II"},{"roll":"6","name":"Драчун","classes":"Громила","base":[8,8,5],"exp":2000,"book":"II"},{"roll":"7","name":"Воин","classes":"Боец","base":[7,9,5],"exp":2000,"book":"II"},{"roll":"8","name":"Культурист","classes":"Усилитель","base":[6,8,7],"exp":2500,"book":"II"},{"roll":"9","name":"Поэт","classes":"Бард","base":[5,7,9],"exp":2500,"book":"II"},{"roll":"10-12","name":"Тронутый феей","classes":"Укротитель фей","base":[5,6,10],"exp":2000,"book":"II"},{"roll":"—","name":"Daemon Tamer","classes":"Daemonologist","base":[6,6,9],"exp":2000,"book":"Suppl. 3"},{"roll":"—","name":"Druid","classes":"Druid","base":[5,6,10],"exp":2000,"book":"Suppl. 3"},{"roll":"—","name":"Jockey","classes":"Rider","base":[8,8,5],"exp":2500,"book":"Suppl. 3"},{"roll":"—","name":"Alchemist","classes":"Alchemist","base":[7,6,8],"exp":2500,"book":"Suppl. 3"},{"roll":"2-4","name":"Daemon Tamer","classes":"Daemonologist","base":[3,8,10],"exp":2000,"book":"Suppl. 4"},{"roll":"5","name":"Diviner","classes":"Geomancer","base":[5,9,7],"exp":2500,"book":"Suppl. 4"},{"roll":"6","name":"Alchemist","classes":"Alchemist","base":[8,5,8],"exp":2500,"book":"Suppl. 4"},{"roll":"7","name":"Dancer","classes":"Battle Dancer","base":[10,6,5],"exp":2000,"book":"Suppl. 4"},{"roll":"8","name":"Jockey","classes":"Rider","base":[6,8,7],"exp":2500,"book":"Suppl. 4"},{"roll":"9","name":"Tactician","classes":"Tactician","base":[8,6,7],"exp":2500,"book":"Suppl. 4"},{"roll":"10-12","name":"Druid","classes":"Druid","base":[4,7,10],"exp":2000,"book":"Suppl. 4"}],"book":"I"},"Эльф":{"dice":{"A":"2d","B":"2d","C":"1d","D":"2d","E":"2d","F":"2d"},"births":[{"roll":"2-3","name":"Воин","classes":"Фехтовальщик","base":[12,5,9],"exp":2500,"book":"I"},{"roll":"4","name":"Травник","classes":"Мудрец & Рейнджер","base":[10,5,11],"exp":2000,"book":"I"},{"roll":"5-6","name":"Клирик","classes":"Жрец","base":[9,5,12],"exp":2000,"book":"I"},{"roll":"7","name":"Манипулятор","classes":"Призыватель","base":[9,4,13],"exp":2000,"book":"I"},{"roll":"8-9","name":"Волшебник","classes":"Чародей","base":[10,3,13],"exp":2000,"book":"I"},{"roll":"10-12","name":"Лучник","classes":"Стрелок","base":[13,5,8],"exp":2500,"book":"I"},{"roll":"2-4","name":"Культурист","classes":"Усилитель","base":[11,5,10],"exp":2500,"book":"II"},{"roll":"5-6","name":"Шпион","classes":"Разведчик","base":[12,4,10],"exp":2500,"book":"II"},{"roll":"7","name":"Тронутый феей","classes":"Укротитель фей","base":[10,2,14],"exp":2000,"book":"II"},{"roll":"8-9","name":"Драчун","classes":"Громила","base":[11,4,11],"exp":2000,"book":"II"},{"roll":"10-12","name":"Менестрель","classes":"Бард","base":[9,3,14],"exp":2500,"book":"II"},{"roll":"—","name":"Daemon Tamer","classes":"Daemonologist","base":[10,4,12],"exp":2000,"book":"Suppl. 3"},{"roll":"—","name":"Druid","classes":"Druid","base":[8,5,13],"exp":2000,"book":"Suppl. 3"},{"roll":"—","name":"Jockey","classes":"Rider","base":[12,6,8],"exp":2500,"book":"Suppl. 3"},{"roll":"2-4","name":"Daemon Tamer","classes":"Daemonologist","base":[9,4,13],"exp":2000,"book":"Suppl. 4"},{"roll":"5-6","name":"Diviner","classes":"Geomancer","base":[10,4,12],"exp":2500,"book":"Suppl. 4"},{"roll":"7","name":"Dancer","classes":"Battle Dancer","base":[13,5,8],"exp":2000,"book":"Suppl. 4"},{"roll":"8-9","name":"Tactician","classes":"Tactician","base":[11,4,11],"exp":2500,"book":"Suppl. 4"},{"roll":"10-12","name":"Druid","classes":"Druid","base":[10,3,13],"exp":2000,"book":"Suppl. 4"},{"roll":"2-4","name":"Tactician","classes":"Tactician","base":[10,6,10],"exp":2500,"book":"Suppl. 5"},{"roll":"5-6","name":"Geomancer","classes":"Geomancer","base":[10,5,11],"exp":2500,"book":"Suppl. 5"},{"roll":"7","name":"Wizard","classes":"Sorcerer & Conjurer","base":[9,3,14],"exp":1000,"book":"Suppl. 5"},{"roll":"8-9","name":"Druid","classes":"Druid","base":[9,4,13],"exp":2000,"book":"Suppl. 5"},{"roll":"10-12","name":"Daemon Tamer","classes":"Daemonologist","base":[9,5,12],"exp":2000,"book":"Suppl. 5"}],"book":"I"},"Гном":{"dice":{"A":"2d+6","B":"1d","C":"2d","D":"2d","E":"1d","F":"2d+6"},"births":[{"roll":"2-4","name":"Лучник","classes":"Стрелок","base":[6,8,6],"exp":2500,"book":"I"},{"roll":"5-6","name":"Воин","classes":"Боец","base":[4,11,5],"exp":2000,"book":"I"},{"roll":"7","name":"Драчун","classes":"Громила","base":[5,10,5],"exp":2000,"book":"I"},{"roll":"8-9","name":"Клирик","classes":"Жрец","base":[4,7,9],"exp":2000,"book":"I"},{"roll":"10-12","name":"Магитек","classes":"Конструктор","base":[6,7,7],"exp":2000,"book":"I"},{"roll":"2-4","name":"Учёный","classes":"Мудрец","base":[3,8,9],"exp":2500,"book":"II"},{"roll":"5-6","name":"Странник","classes":"Рейнджер","base":[6,9,5],"exp":2500,"book":"II"},{"roll":"7","name":"Культурист","classes":"Усилитель","base":[5,9,6],"exp":2500,"book":"II"},{"roll":"8-9","name":"Менестрель","classes":"Бард","base":[4,8,8],"exp":2500,"book":"II"},{"roll":"10-12","name":"Тронутый феей","classes":"Укротитель фей","base":[5,6,9],"exp":2000,"book":"II"},{"roll":"—","name":"Druid","classes":"Druid","base":[4,7,9],"exp":2000,"book":"Suppl. 3"},{"roll":"—","name":"Jockey","classes":"Rider","base":[4,10,6],"exp":2500,"book":"Suppl. 3"},{"roll":"—","name":"Alchemist","classes":"Alchemist","base":[5,9,6],"exp":2500,"book":"Suppl. 3"},{"roll":"2-4","name":"Diviner","classes":"Geomancer","base":[6,6,8],"exp":2500,"book":"Suppl. 4"},{"roll":"5-6","name":"Alchemist","classes":"Alchemist","base":[6,7,7],"exp":2500,"book":"Suppl. 4"},{"roll":"7","name":"Dancer","classes":"Battle Dancer","base":[6,10,4],"exp":2000,"book":"Suppl. 4"},{"roll":"8-9","name":"Jockey","classes":"Rider","base":[5,9,6],"exp":2500,"book":"Suppl. 4"},{"roll":"10-12","name":"Tactician","classes":"Tactician","base":[5,8,7],"exp":2500,"book":"Suppl. 4"}],"book":"I"},"Таббит":{"dice":{"A":"1d","B":"1d","C":"1d","D":"2d","E":"2d+6","F":"2d"},"births":[{"roll":"2-5","name":"Манипулятор","classes":"Призыватель","base":[6,6,10],"exp":2000,"book":"I"},{"roll":"6-7","name":"Волшебник","classes":"Чародей","base":[5,7,10],"exp":2000,"book":"I"},{"roll":"8-9","name":"Учёный","classes":"Мудрец","base":[5,8,9],"exp":2500,"book":"I"},{"roll":"10-12","name":"Магитек","classes":"Конструктор","base":[8,5,9],"exp":2000,"book":"I"},{"roll":"2-5","name":"Волшебник","classes":"Чародей & Призыватель","base":[5,6,11],"exp":1000,"book":"II"},{"roll":"6-7","name":"Тронутый феей","classes":"Укротитель фей","base":[7,5,10],"exp":2000,"book":"II"},{"roll":"8-9","name":"Менестрель","classes":"Бард","base":[6,7,9],"exp":2500,"book":"II"},{"roll":"10-12","name":"Аптекарь","classes":"Рейнджер","base":[7,6,9],"exp":2500,"book":"II"},{"roll":"—","name":"Daemon Tamer","classes":"Daemonologist","base":[6,6,10],"exp":2000,"book":"Suppl. 3"},{"roll":"—","name":"Druid","classes":"Druid","base":[5,6,11],"exp":2000,"book":"Suppl. 3"},{"roll":"—","name":"Alchemist","classes":"Alchemist","base":[6,7,9],"exp":2500,"book":"Suppl. 3"},{"roll":"2-4","name":"Daemon Tamer","classes":"Daemonologist","base":[5,6,11],"exp":2000,"book":"Suppl. 4"},{"roll":"5-6","name":"Geomancer","classes":"Geomancer","base":[5,8,9],"exp":2500,"book":"Suppl. 4"},{"roll":"7","name":"Druid","classes":"Druid","base":[7,5,10],"exp":2000,"book":"Suppl. 4"},{"roll":"8-9","name":"Tactician","classes":"Tactician","base":[8,6,8],"exp":2500,"book":"Suppl. 4"},{"roll":"10-12","name":"Alchemist","classes":"Alchemist","base":[7,7,8],"exp":2500,"book":"Suppl. 4"},{"roll":"2-4","name":"Tactician","classes":"Tactician","base":[8,6,8],"exp":2500,"book":"Suppl. 5"},{"roll":"5-6","name":"Daemonologist","classes":"Daemonologist","base":[6,7,9],"exp":2000,"book":"Suppl. 5"},{"roll":"7","name":"Druid","classes":"Druid","base":[7,5,10],"exp":2000,"book":"Suppl. 5"},{"roll":"8-9","name":"Alchemist","classes":"Alchemist","base":[7,7,8],"exp":2500,"book":"Suppl. 5"},{"roll":"10-12","name":"Hobbyist","classes":"Sage & Bard","base":[6,8,8],"exp":2000,"book":"Suppl. 5"}],"book":"I"},"Рунфолк":{"dice":{"A":"2d","B":"1d","C":"2d","D":"2d","E":"2d","F":"1d"},"births":[{"roll":"2-4","name":"Учёный","classes":"Мудрец","base":[8,10,8],"exp":2500,"book":"I"},{"roll":"5-6","name":"Лучник","classes":"Стрелок","base":[12,8,6],"exp":2500,"book":"I"},{"roll":"7","name":"Воин","classes":"Боец | Громила","base":[9,12,5],"exp":2000,"book":"I"},{"roll":"8-9","name":"Магитек","classes":"Конструктор","base":[12,8,6],"exp":2000,"book":"I"},{"roll":"10-12","name":"Волшебник","classes":"Чародей","base":[9,8,9],"exp":2000,"book":"I"},{"roll":"2-4","name":"Шпион","classes":"Разведчик","base":[12,6,8],"exp":2500,"book":"II"},{"roll":"5-6","name":"Культурист","classes":"Усилитель","base":[10,8,8],"exp":2500,"book":"II"},{"roll":"7","name":"Проворный воин","classes":"Фехтовальщик","base":[11,9,6],"exp":2500,"book":"II"},{"roll":"8-9","name":"Менестрель","classes":"Бард","base":[8,9,9],"exp":2500,"book":"II"},{"roll":"10-12","name":"Призыватель","classes":"Призыватель","base":[7,9,10],"exp":2000,"book":"II"},{"roll":"—","name":"Daemon Tamer","classes":"Daemonologist","base":[9,9,8],"exp":2000,"book":"Suppl. 3"},{"roll":"—","name":"Jockey","classes":"Rider","base":[10,11,5],"exp":2500,"book":"Suppl. 3"},{"roll":"—","name":"Alchemist","classes":"Alchemist","base":[10,9,7],"exp":2500,"book":"Suppl. 3"},{"roll":"2-4","name":"Geomancer","classes":"Geomancer","base":[10,10,6],"exp":2500,"book":"Suppl. 4"},{"roll":"5-6","name":"Alchemist","classes":"Alchemist","base":[11,8,7],"exp":2500,"book":"Suppl. 4"},{"roll":"7","name":"Dancer","classes":"Battle Dancer","base":[12,9,5],"exp":2000,"book":"Suppl. 4"},{"roll":"8-9","name":"Jockey","classes":"Rider","base":[9,9,8],"exp":2500,"book":"Suppl. 4"},{"roll":"10-12","name":"Tactician","classes":"Tactician","base":[10,8,8],"exp":2500,"book":"Suppl. 4"},{"roll":"2-4","name":"Alchemist","classes":"Alchemist","base":[11,7,8],"exp":2500,"book":"Suppl. 5"},{"roll":"5-6","name":"Tactician","classes":"Tactician","base":[11,7,8],"exp":2500,"book":"Suppl. 5"},{"roll":"7","name":"Dancer","classes":"Battle Dancer","base":[10,11,5],"exp":2000,"book":"Suppl. 5"},{"roll":"8-9","name":"Geomancer","classes":"Geomancer","base":[8,11,7],"exp":2500,"book":"Suppl. 5"},{"roll":"10-12","name":"Daemonologist","classes":"Daemonologist","base":[9,9,8],"exp":2000,"book":"Suppl. 5"}],"book":"I"},"Найтмар":{"dice":{"A":"2d","B":"2d","C":"1d","D":"1d","E":"2d","F":"2d"},"births":[{"roll":"2-4","name":"Волшебник","classes":"Чародей","base":[5,13,12],"exp":2000,"book":"I"},{"roll":"5-6","name":"Воин","classes":"Боец | Громила","base":[7,15,8],"exp":2000,"book":"I"},{"roll":"7","name":"Проворный воин","classes":"Разведчик & Фехтовальщик","base":[11,13,6],"exp":2000,"book":"I"},{"roll":"8-9","name":"Клирик","classes":"Жрец","base":[6,14,10],"exp":2000,"book":"I"},{"roll":"10-12","name":"Магитек","classes":"Конструктор","base":[9,9,12],"exp":2000,"book":"I"},{"roll":"2-4","name":"Менестрель","classes":"Бард","base":[8,13,9],"exp":2500,"book":"II"},{"roll":"5-6","name":"Культурист","classes":"Усилитель","base":[9,14,7],"exp":2500,"book":"II"},{"roll":"7","name":"Лучник","classes":"Стрелок","base":[10,10,10],"exp":2500,"book":"II"},{"roll":"8-9","name":"Странник","classes":"Рейнджер","base":[9,12,9],"exp":2500,"book":"II"},{"roll":"10-12","name":"Манипулятор","classes":"Призыватель","base":[6,11,13],"exp":2000,"book":"II"},{"roll":"—","name":"Daemon Tamer","classes":"Daemonologist","base":[7,12,11],"exp":2000,"book":"Suppl. 3"},{"roll":"—","name":"Druid","classes":"Druid","base":[8,10,12],"exp":2000,"book":"Suppl. 3"},{"roll":"—","name":"Jockey","classes":"Rider","base":[10,13,7],"exp":2500,"book":"Suppl. 3"},{"roll":"—","name":"Alchemist","classes":"Alchemist","base":[11,9,10],"exp":2500,"book":"Suppl. 3"},{"roll":"2-4","name":"Daemon Tamer","classes":"Daemonologist","base":[7,10,13],"exp":2000,"book":"Suppl. 4"},{"roll":"5-6","name":"Jockey","classes":"Rider","base":[10,12,8],"exp":2500,"book":"Suppl. 4"},{"roll":"7","name":"Dancer","classes":"Battle Dancer","base":[11,12,7],"exp":2000,"book":"Suppl. 4"},{"roll":"8-9","name":"Tactician","classes":"Tactician","base":[9,13,8],"exp":2500,"book":"Suppl. 4"},{"roll":"10-12","name":"Druid","classes":"Druid","base":[8,10,12],"exp":2000,"book":"Suppl. 4"},{"roll":"2-4","name":"Tactician","classes":"Tactician","base":[9,12,9],"exp":2500,"book":"Suppl. 5"},{"roll":"5-6","name":"Dancer","classes":"Battle Dancer","base":[11,11,8],"exp":2000,"book":"Suppl. 5"},{"roll":"7","name":"Daemonologist","classes":"Daemonologist","base":[11,7,12],"exp":2000,"book":"Suppl. 5"},{"roll":"8-9","name":"Druid","classes":"Druid","base":[7,10,13],"exp":2000,"book":"Suppl. 5"},{"roll":"10-12","name":"Geomancer","classes":"Geomancer","base":[10,10,10],"exp":2500,"book":"Suppl. 5"}],"book":"I"},"Ликант":{"dice":{"A":"1d","B":"1d+3","C":"2d","D":"2d","E":"1d+6","F":"1d"},"births":[{"roll":"2-4","name":"Шпион","classes":"Разведчик","base":[13,5,7],"exp":2500,"book":"I"},{"roll":"5-6","name":"Воин","classes":"Боец","base":[10,9,6],"exp":2000,"book":"I"},{"roll":"7","name":"Драчун","classes":"Громила","base":[11,7,7],"exp":2000,"book":"I"},{"roll":"8-9","name":"Проворный воин","classes":"Фехтовальщик","base":[12,6,7],"exp":2500,"book":"I"},{"roll":"10-12","name":"Охотник","classes":"Рейнджер","base":[9,8,8],"exp":2500,"book":"I"},{"roll":"2-4","name":"Менестрель","classes":"Бард","base":[8,9,8],"exp":2500,"book":"II"},{"roll":"5-6","name":"Лучник","classes":"Стрелок","base":[11,8,6],"exp":2500,"book":"II"},{"roll":"7","name":"Культурист","classes":"Усилитель","base":[10,8,7],"exp":2500,"book":"II"},{"roll":"8-9","name":"Учёный","classes":"Мудрец","base":[10,7,8],"exp":2500,"book":"II"},{"roll":"10-12","name":"Клирик","classes":"Жрец","base":[9,7,9],"exp":2000,"book":"II"},{"roll":"—","name":"Druid","classes":"Druid","base":[9,7,9],"exp":2000,"book":"Suppl. 3"},{"roll":"—","name":"Jockey","classes":"Rider","base":[11,8,6],"exp":2500,"book":"Suppl. 3"},{"roll":"2-4","name":"Geomancer","classes":"Geomancer","base":[10,7,8],"exp":2500,"book":"Suppl. 4"},{"roll":"5-6","name":"Alchemist","classes":"Alchemist","base":[12,7,6],"exp":2500,"book":"Suppl. 4"},{"roll":"7","name":"Dancer","classes":"Battle Dancer","base":[13,6,6],"exp":2000,"book":"Suppl. 4"},{"roll":"8-9","name":"Jockey","classes":"Rider","base":[10,8,7],"exp":2500,"book":"Suppl. 4"},{"roll":"10-12","name":"Tactician","classes":"Tactician","base":[9,9,7],"exp":2500,"book":"Suppl. 4"},{"roll":"2-4","name":"Tactician","classes":"Tactician","base":[9,9,7],"exp":2500,"book":"Suppl. 5"},{"roll":"5-6","name":"Alchemist","classes":"Alchemist","base":[10,8,7],"exp":2500,"book":"Suppl. 5"},{"roll":"7","name":"Dancer","classes":"Battle Dancer","base":[12,7,6],"exp":2000,"book":"Suppl. 5"},{"roll":"8-9","name":"Daemonologist","classes":"Daemonologist","base":[10,7,8],"exp":2000,"book":"Suppl. 5"},{"roll":"10-12","name":"Jockey","classes":"Rider","base":[11,8,6],"exp":2500,"book":"Suppl. 5"}],"book":"I"},"Лилдракен":{"dice":{"A":"1d","B":"2d","C":"2d","D":"2d+6","E":"1d","F":"2d"},"births":[{"roll":"2-3","name":"Охотник","classes":"Рейнджер","base":[6,12,7],"exp":2500,"book":"II"},{"roll":"4-5","name":"Драчун","classes":"Громила","base":[6,13,6],"exp":2000,"book":"II"},{"roll":"6-8","name":"Воин","classes":"Боец","base":[5,14,6],"exp":2000,"book":"II"},{"roll":"9-10","name":"Торговец","classes":"Мудрец","base":[5,11,9],"exp":2500,"book":"II"},{"roll":"11-12","name":"Клирик","classes":"Жрец","base":[4,13,8],"exp":2000,"book":"II"},{"roll":"2-4","name":"Лучник","classes":"Стрелок","base":[7,12,6],"exp":2500,"book":"II доп."},{"roll":"5-6","name":"Проворный воин","classes":"Фехтовальщик","base":[6,11,8],"exp":2500,"book":"II доп."},{"roll":"7","name":"Культурист","classes":"Усилитель","base":[5,12,8],"exp":2500,"book":"II доп."},{"roll":"8-9","name":"Волшебник","classes":"Чародей | Призыватель","base":[4,12,9],"exp":2000,"book":"II доп."},{"roll":"10-12","name":"Тронутый феей","classes":"Укротитель фей","base":[3,12,10],"exp":2000,"book":"II доп."},{"roll":"—","name":"Daemon Tamer","classes":"Daemonologist","base":[5,12,8],"exp":2000,"book":"Suppl. 3"},{"roll":"—","name":"Druid","classes":"Druid","base":[4,12,9],"exp":2000,"book":"Suppl. 3"},{"roll":"—","name":"Jockey","classes":"Rider","base":[6,13,6],"exp":2500,"book":"Suppl. 3"},{"roll":"—","name":"Alchemist","classes":"Alchemist","base":[5,13,7],"exp":2500,"book":"Suppl. 3"},{"roll":"2-4","name":"Geomancer","classes":"Geomancer","base":[4,13,8],"exp":2500,"book":"Suppl. 4"},{"roll":"5-6","name":"Alchemist","classes":"Alchemist","base":[5,13,7],"exp":2500,"book":"Suppl. 4"},{"roll":"7","name":"Dancer","classes":"Battle Dancer","base":[6,14,5],"exp":2000,"book":"Suppl. 4"},{"roll":"8-9","name":"Tactician","classes":"Tactician","base":[5,12,8],"exp":2500,"book":"Suppl. 4"},{"roll":"10-12","name":"Druid","classes":"Druid","base":[5,11,9],"exp":2000,"book":"Suppl. 4"},{"roll":"2-4","name":"Alchemist","classes":"Alchemist","base":[6,12,7],"exp":2500,"book":"Suppl. 5"},{"roll":"5-6","name":"Tactician","classes":"Tactician","base":[5,12,8],"exp":2500,"book":"Suppl. 5"},{"roll":"7","name":"Dancer","classes":"Battle Dancer","base":[7,13,5],"exp":2000,"book":"Suppl. 5"},{"roll":"8-9","name":"Druid","classes":"Druid","base":[6,10,9],"exp":2000,"book":"Suppl. 5"},{"roll":"10-12","name":"Geomancer","classes":"Geomancer","base":[6,11,8],"exp":2500,"book":"Suppl. 5"}],"book":"II"},"Граслинг":{"dice":{"A":"2d","B":"2d","C":"1d","D":"2d+6","E":"1d","F":"2d+6"},"births":[{"roll":"2-4","name":"Воришка","classes":"Разведчик","base":[13,0,12],"exp":2500,"book":"II"},{"roll":"5-6","name":"Лёгкий воин","classes":"Фехтовальщик","base":[14,1,10],"exp":2500,"book":"II"},{"roll":"7","name":"Странник","classes":"Рейнджер","base":[12,1,12],"exp":2500,"book":"II"},{"roll":"8-9","name":"Лучник","classes":"Стрелок","base":[14,0,11],"exp":2500,"book":"II"},{"roll":"10-12","name":"Любитель","classes":"Мудрец | Бард","base":[12,0,13],"exp":2500,"book":"II"},{"roll":"2-4","name":"Учёный","classes":"Мудрец","base":[11,1,13],"exp":2500,"book":"II доп."},{"roll":"5-6","name":"Драчун","classes":"Громила","base":[14,2,9],"exp":2000,"book":"II доп."},{"roll":"7","name":"Путешественник","classes":"","base":[11,2,12],"exp":3000,"book":"II доп."},{"roll":"8-9","name":"Шпион","classes":"Фехтовальщик & Разведчик","base":[15,0,10],"exp":2000,"book":"II доп."},{"roll":"10-12","name":"Менестрель","classes":"Бард","base":[12,0,13],"exp":2500,"book":"II доп."},{"roll":"—","name":"Jockey","classes":"Rider","base":[13,1,11],"exp":2500,"book":"Suppl. 3"},{"roll":"—","name":"Alchemist","classes":"Alchemist","base":[13,0,12],"exp":2500,"book":"Suppl. 3"},{"roll":"2-4","name":"Geomancer","classes":"Geomancer","base":[11,1,13],"exp":2500,"book":"Suppl. 4"},{"roll":"5-6","name":"Alchemist","classes":"Alchemist","base":[12,1,12],"exp":2500,"book":"Suppl. 4"},{"roll":"7","name":"Dancer","classes":"Battle Dancer","base":[13,1,11],"exp":2000,"book":"Suppl. 4"},{"roll":"8-9","name":"Jockey","classes":"Rider","base":[12,0,13],"exp":2500,"book":"Suppl. 4"},{"roll":"10-12","name":"Tactician","classes":"Tactician","base":[11,1,13],"exp":2500,"book":"Suppl. 4"},{"roll":"2-4","name":"Apothecary","classes":"Sage & Ranger","base":[13,1,11],"exp":2000,"book":"Suppl. 5"},{"roll":"5-6","name":"Tactician","classes":"Tactician","base":[12,2,11],"exp":2500,"book":"Suppl. 5"},{"roll":"7","name":"Dancer","classes":"Battle Dancer","base":[13,2,10],"exp":2000,"book":"Suppl. 5"},{"roll":"8-9","name":"Geomancer","classes":"Geomancer","base":[11,0,14],"exp":2500,"book":"Suppl. 5"},{"roll":"10-12","name":"Alchemist","classes":"Alchemist","base":[13,1,11],"exp":2500,"book":"Suppl. 5"}],"book":"II"},"Мелия":{"dice":{"A":"1d","B":"1d","C":"1d","D":"2d+6","E":"1d","F":"1d"},"births":[{"roll":"2-4","name":"Странник","classes":"Рейнджер","base":[9,8,12],"exp":2500,"book":"II"},{"roll":"5-6","name":"Клирик","classes":"Жрец","base":[8,8,13],"exp":2000,"book":"II"},{"roll":"7","name":"Тронутый феями","classes":"Укротитель фей","base":[8,7,14],"exp":2000,"book":"II"},{"roll":"8-9","name":"Маг","classes":"Чародей","base":[8,6,15],"exp":2000,"book":"II"},{"roll":"10-12","name":"Манипулятор","classes":"Призыватель","base":[7,6,16],"exp":2000,"book":"II"},{"roll":"2-4","name":"Лучник","classes":"Стрелок","base":[10,7,12],"exp":2500,"book":"II доп."},{"roll":"5-6","name":"Проворный воин","classes":"Фехтовальщик","base":[10,8,11],"exp":2500,"book":"II доп."},{"roll":"7","name":"Волшебник","classes":"Чародей & Призыватель","base":[8,5,16],"exp":1000,"book":"II доп."},{"roll":"8-9","name":"Менестрель","classes":"Бард","base":[7,7,15],"exp":2500,"book":"II доп."},{"roll":"10-12","name":"Культурист","classes":"Усилитель","base":[9,9,11],"exp":2500,"book":"II доп."},{"roll":"—","name":"Daemon Tamer","classes":"Daemonologist","base":[7,7,15],"exp":2000,"book":"Suppl. 3"},{"roll":"—","name":"Druid","classes":"Druid","base":[6,7,16],"exp":2000,"book":"Suppl. 3"},{"roll":"—","name":"Jockey","classes":"Rider","base":[8,9,12],"exp":2500,"book":"Suppl. 3"},{"roll":"—","name":"Alchemist","classes":"Alchemist","base":[9,7,13],"exp":2500,"book":"Suppl. 3"},{"roll":"2-4","name":"Daemon Tamer","classes":"Daemonologist","base":[7,8,14],"exp":2000,"book":"Suppl. 4"},{"roll":"5-6","name":"Geomancer","classes":"Geomancer","base":[8,9,12],"exp":2500,"book":"Suppl. 4"},{"roll":"7","name":"Dancer","classes":"Battle Dancer","base":[9,8,12],"exp":2000,"book":"Suppl. 4"},{"roll":"8-9","name":"Tactician","classes":"Tactician","base":[8,8,13],"exp":2500,"book":"Suppl. 4"},{"roll":"10-12","name":"Druid","classes":"Druid","base":[7,7,15],"exp":2000,"book":"Suppl. 4"},{"roll":"2-4","name":"Dancer","classes":"Battle Dancer","base":[9,8,12],"exp":2000,"book":"Suppl. 5"},{"roll":"5-6","name":"Tactician","classes":"Tactician","base":[7,9,13],"exp":2500,"book":"Suppl. 5"},{"roll":"7","name":"Druid","classes":"Druid","base":[6,7,16],"exp":2000,"book":"Suppl. 5"},{"roll":"8-9","name":"Geomancer","classes":"Geomancer","base":[6,9,14],"exp":2500,"book":"Suppl. 5"},{"roll":"10-12","name":"Daemonologist","classes":"Daemonologist","base":[7,7,15],"exp":2000,"book":"Suppl. 5"}],"book":"II"},"Тиены":{"dice":{"A":"2d","B":"2d","C":"1d","D":"1d+3","E":"2d","F":"2d+3"},"births":[{"roll":"2-4","name":"Кавалер","classes":"Всадник","base":[10,11,7],"exp":2500,"book":"III"},{"roll":"5-6","name":"Драчун","classes":"Громила","base":[9,13,6],"exp":2000,"book":"III"},{"roll":"7","name":"Воин","classes":"Боец","base":[8,12,8],"exp":2000,"book":"III"},{"roll":"8-9","name":"Клирик","classes":"Жрец","base":[7,12,9],"exp":2000,"book":"III"},{"roll":"10-12","name":"Маг","classes":"Чародей","base":[6,12,10],"exp":2000,"book":"III"},{"roll":"2-4","name":"Лучник","classes":"Стрелок","base":[11,12,5],"exp":2500,"book":"III доп."},{"roll":"5-6","name":"Шпион","classes":"Разведчик","base":[10,10,8],"exp":2500,"book":"III доп."},{"roll":"7","name":"Магический воин","classes":"Боец & Чародей","base":[9,11,8],"exp":1000,"book":"III доп."},{"roll":"8-9","name":"Тронутый феей","classes":"Укротитель фей","base":[7,11,10],"exp":2000,"book":"III доп."},{"roll":"10-12","name":"Учёный","classes":"Мудрец","base":[8,11,9],"exp":2500,"book":"III доп."},{"roll":"—","name":"Daemon Tamer","classes":"Daemonologist","base":[7,7,14],"exp":2000,"book":"Suppl. 3"},{"roll":"—","name":"Druid","classes":"Druid","base":[8,10,10],"exp":2000,"book":"Suppl. 3"},{"roll":"—","name":"Alchemist","classes":"Alchemist","base":[9,11,8],"exp":2500,"book":"Suppl. 3"},{"roll":"2-4","name":"Daemon Tamer","classes":"Daemonologist","base":[7,11,10],"exp":2000,"book":"Suppl. 4"},{"roll":"5-6","name":"Geomancer","classes":"Geomancer","base":[8,11,9],"exp":2500,"book":"Suppl. 4"},{"roll":"7","name":"Dancer","classes":"Battle Dancer","base":[10,13,5],"exp":2000,"book":"Suppl. 4"},{"roll":"8-9","name":"Tactician","classes":"Tactician","base":[9,11,8],"exp":2500,"book":"Suppl. 4"},{"roll":"10-12","name":"Druid","classes":"Druid","base":[6,12,10],"exp":2000,"book":"Suppl. 4"},{"roll":"2-4","name":"Geomancer","classes":"Geomancer","base":[10,8,10],"exp":2500,"book":"Suppl. 5"},{"roll":"5-6","name":"Tactician","classes":"Tactician","base":[9,12,7],"exp":2500,"book":"Suppl. 5"},{"roll":"7","name":"Dancer","classes":"Battle Dancer","base":[10,12,6],"exp":2000,"book":"Suppl. 5"},{"roll":"8-9","name":"Daemonologist","classes":"Daemonologist","base":[9,10,9],"exp":2000,"book":"Suppl. 5"},{"roll":"10-12","name":"Druid","classes":"Druid","base":[8,10,10],"exp":2000,"book":"Suppl. 5"}],"book":"III"},"Лепрекон":{"dice":{"A":"2d","B":"1d","C":"2d","D":"2d","E":"2d","F":"2d"},"births":[{"roll":"2-4","name":"Проворный воин","classes":"Фехтовальщик","base":[13,5,5],"exp":2500,"book":"III"},{"roll":"5-6","name":"Лучник","classes":"Стрелок","base":[12,6,5],"exp":2500,"book":"III"},{"roll":"7","name":"Шпион","classes":"Разведчик","base":[14,4,5],"exp":2500,"book":"III"},{"roll":"8-9","name":"Тронутый феями","classes":"Укротитель фей","base":[11,4,8],"exp":2000,"book":"III"},{"roll":"10-12","name":"Проворный воин","classes":"Фехтовальщик","base":[11,5,7],"exp":2500,"book":"III"},{"roll":"2-4","name":"Странник","classes":"Рейнджер","base":[12,5,6],"exp":2500,"book":"III доп."},{"roll":"5-6","name":"Любитель","classes":"Мудрец & Бард","base":[13,4,6],"exp":2000,"book":"III доп."},{"roll":"7","name":"Конструктор","classes":"Конструктор","base":[12,4,7],"exp":2000,"book":"III доп."},{"roll":"8-9","name":"Клирик","classes":"Жрец","base":[10,5,8],"exp":2000,"book":"III доп."},{"roll":"10-12","name":"Маг","classes":"Чародей | Призыватель","base":[11,3,9],"exp":2000,"book":"III доп."},{"roll":"—","name":"Daemon Tamer","classes":"Daemonologist","base":[12,4,7],"exp":2000,"book":"Suppl. 3"},{"roll":"—","name":"Druid","classes":"Druid","base":[11,4,8],"exp":2000,"book":"Suppl. 3"},{"roll":"—","name":"Jockey","classes":"Rider","base":[13,6,4],"exp":2500,"book":"Suppl. 3"},{"roll":"2-4","name":"Daemon Tamer","classes":"Daemonologist","base":[11,3,9],"exp":2000,"book":"Suppl. 4"},{"roll":"5-6","name":"Geomancer","classes":"Geomancer","base":[10,6,7],"exp":2500,"book":"Suppl. 4"},{"roll":"7","name":"Dancer","classes":"Battle Dancer","base":[13,5,5],"exp":2000,"book":"Suppl. 4"},{"roll":"8-9","name":"Alchemist","classes":"Alchemist","base":[14,4,5],"exp":2500,"book":"Suppl. 4"},{"roll":"10-12","name":"Druid","classes":"Druid","base":[12,3,8],"exp":2000,"book":"Suppl. 4"},{"roll":"2-4","name":"Tactician","classes":"Tactician","base":[13,5,5],"exp":2500,"book":"Suppl. 5"},{"roll":"5-6","name":"Geomancer","classes":"Geomancer","base":[12,5,6],"exp":2500,"book":"Suppl. 5"},{"roll":"7","name":"Dancer","classes":"Battle Dancer","base":[14,5,4],"exp":2000,"book":"Suppl. 5"},{"roll":"8-9","name":"Druid","classes":"Druid","base":[11,4,8],"exp":2000,"book":"Suppl. 5"},{"roll":"10-12","name":"Daemonologist","classes":"Daemonologist","base":[12,6,5],"exp":2000,"book":"Suppl. 5"}],"book":"III"}};
Object.assign(RACES, {"Abyssborn":{"dice":{"A":"2d","B":"1d","C":"1d+6","D":"2d","E":"2d","F":"1d"},"births":[{"roll":"2-4","name":"Hunter","classes":"Ranger","base":[8,10,9],"exp":2500,"book":"Rare"},{"roll":"5-6","name":"Spy","classes":"Scout","base":[11,7,9],"exp":2500,"book":"Rare"},{"roll":"7","name":"Mercenary","classes":"Fighter | Grappler","base":[8,11,8],"exp":2000,"book":"Rare"},{"roll":"8-9","name":"Magician","classes":"Sorcerer | Conjurer","base":[6,8,13],"exp":2000,"book":"Rare"},{"roll":"10-12","name":"Artificer","classes":"Artificer","base":[9,9,9],"exp":2000,"book":"Rare"},{"roll":"2-4","name":"Scholar","classes":"Sage","base":[9,10,11],"exp":2500,"book":"Rare (2)"},{"roll":"5-6","name":"Agile Warrior","classes":"Fencer","base":[11,6,10],"exp":2500,"book":"Rare (2)"},{"roll":"7","name":"Dancer","classes":"Battle Dancer","base":[10,8,9],"exp":2000,"book":"Rare (2)"},{"roll":"8-9","name":"Druid","classes":"Druid","base":[7,8,12],"exp":2000,"book":"Rare (2)"},{"roll":"10-12","name":"Daemonologist","classes":"Daemonologist","base":[8,6,13],"exp":2000,"book":"Rare (2)"}],"book":"Rare"},"Alv":{"dice":{"A":"1d","B":"1d+3","C":"2d+3","D":"2d","E":"1d+6","F":"1d"},"births":[{"roll":"2-4","name":"Spy","classes":"Scout","base":[12,5,8],"exp":2500,"book":"Rare"},{"roll":"5-6","name":"Agile Warrior","classes":"Fencer","base":[12,6,7],"exp":2500,"book":"Rare"},{"roll":"7","name":"Magician","classes":"Sorcerer","base":[9,5,11],"exp":2000,"book":"Rare"},{"roll":"8-9","name":"Priest","classes":"Priest","base":[10,6,9],"exp":2000,"book":"Rare"},{"roll":"10-12","name":"Scholar","classes":"Sage","base":[10,5,10],"exp":2500,"book":"Rare"},{"roll":"2-4","name":"Archer","classes":"Ranger","base":[13,4,8],"exp":2500,"book":"Rare (2)"},{"roll":"5-6","name":"Boxer","classes":"Grappler","base":[11,7,7],"exp":2000,"book":"Rare (2)"},{"roll":"7","name":"Conjurer","classes":"Conjurer","base":[9,4,12],"exp":2000,"book":"Rare (2)"},{"roll":"8-9","name":"Daemonologist","classes":"Daemonologist","base":[9,6,10],"exp":2000,"book":"Rare (2)"},{"roll":"10-12","name":"Artificer","classes":"Artificer","base":[9,7,9],"exp":2000,"book":"Rare (2)"},{"roll":"2-5","name":"Geomancer","classes":"Geomancer","base":[11,6,8],"exp":2500,"book":"Rare (3)"},{"roll":"6-8","name":"Dancer","classes":"Battle Dancer","base":[13,5,7],"exp":2000,"book":"Rare (3)"},{"roll":"9-12","name":"Tactician","classes":"Tactician","base":[10,6,9],"exp":2500,"book":"Rare (3)"}],"book":"Rare","impurity":1},"Dark Dwarf":{"dice":{"A":"2d","B":"1d","C":"2d","D":"1d","E":"1d","F":"2d+6"},"births":[{"roll":"2-4","name":"Priest","classes":"Priest","base":[6,10,10],"exp":2000,"book":"Rare"},{"roll":"5-6","name":"Boxer","classes":"Grappler","base":[8,12,6],"exp":2000,"book":"Rare"},{"roll":"7","name":"Warrior","classes":"Fighter","base":[7,11,8],"exp":2000,"book":"Rare"},{"roll":"8-9","name":"Artificer","classes":"Artificer","base":[8,10,8],"exp":2000,"book":"Rare"},{"roll":"10-12","name":"Hunter","classes":"Ranger","base":[9,10,7],"exp":2500,"book":"Rare"},{"roll":"2-4","name":"Jockey","classes":"Rider","base":[8,11,7],"exp":2500,"book":"Rare (2)"},{"roll":"5-6","name":"Alchemist","classes":"Alchemist","base":[9,9,8],"exp":2500,"book":"Rare (2)"},{"roll":"7","name":"Dancer","classes":"Battle Dancer","base":[9,11,6],"exp":2000,"book":"Rare (2)"},{"roll":"8-9","name":"Tactician","classes":"Tactician","base":[8,9,9],"exp":2500,"book":"Rare (2)"},{"roll":"10-12","name":"Daemonologist","classes":"Daemonologist","base":[8,8,10],"exp":2000,"book":"Rare (2)"}],"book":"Rare"},"Fey":{"dice":{"A":"1d","B":"2d+6","C":"1d","D":"1d","E":"1d","F":"2d"},"births":[{"roll":"2-4","name":"Healer","classes":"Fairy Tamer & Ranger","base":[7,8,13],"exp":1500,"book":"Rare"},{"roll":"5-6","name":"Spy","classes":"Fairy Tamer & Scout","base":[9,7,12],"exp":1500,"book":"Rare"},{"roll":"7","name":"Fairy Expert","classes":"Fairy Tamer","base":[6,8,14],"exp":2000,"book":"Rare"},{"roll":"8-9","name":"Sword Dancer","classes":"Fairy Tamer & Fencer","base":[8,9,11],"exp":1500,"book":"Rare"},{"roll":"10-12","name":"Singer","classes":"Fairy Tamer & Bard","base":[5,8,15],"exp":1500,"book":"Rare"}],"book":"Rare"},"Fluorite":{"dice":{"A":"2d","B":"2d","C":"2d+6","D":"2d","E":"1d","F":"2d+6"},"births":[{"roll":"2-4","name":"Warrior","classes":"Fighter","base":[7,3,9],"exp":2000,"book":"Rare"},{"roll":"5-6","name":"Sorcerer","classes":"Sorcerer","base":[7,0,12],"exp":2000,"book":"Rare"},{"roll":"7","name":"Wizard","classes":"Sorcerer & Conjurer","base":[6,0,13],"exp":1000,"book":"Rare"},{"roll":"8-9","name":"Conjurer","classes":"Conjurer","base":[5,1,13],"exp":2000,"book":"Rare"},{"roll":"10-12","name":"Scholar","classes":"Sage","base":[7,1,11],"exp":2500,"book":"Rare"},{"roll":"2-4","name":"Magic Warrior","classes":"Fighter & Sorcerer","base":[7,2,10],"exp":1000,"book":"Rare (2)"},{"roll":"5-6","name":"Priest","classes":"Priest","base":[6,3,10],"exp":2000,"book":"Rare (2)"},{"roll":"7","name":"Fairy Tamer","classes":"Fairy Tamer","base":[5,1,13],"exp":2000,"book":"Rare (2)"},{"roll":"8-9","name":"Druid","classes":"Druid","base":[5,2,12],"exp":2000,"book":"Rare (2)"},{"roll":"10-12","name":"Daemonologist","classes":"Daemonologist","base":[6,1,12],"exp":2000,"book":"Rare (2)"}],"book":"Rare"},"Miakis":{"dice":{"A":"1d","B":"2d","C":"1d","D":"2d","E":"2d+6","F":"2d"},"births":[{"roll":"2-4","name":"Hermit","classes":"Ranger","base":[14,8,3],"exp":2500,"book":"Rare"},{"roll":"5-6","name":"Warrior","classes":"Fencer","base":[16,7,2],"exp":2500,"book":"Rare"},{"roll":"7","name":"Brawler","classes":"Grappler","base":[15,8,2],"exp":2000,"book":"Rare"},{"roll":"8-9","name":"Spy","classes":"Scout","base":[15,6,4],"exp":2500,"book":"Rare"},{"roll":"10-12","name":"Feytouched","classes":"Fairy Tamer","base":[13,6,6],"exp":2000,"book":"Rare"},{"roll":"2-4","name":"Warrior","classes":"Fighter","base":[13,9,3],"exp":2000,"book":"Rare (2)"},{"roll":"5-6","name":"Geomancer","classes":"Geomancer","base":[15,5,5],"exp":2500,"book":"Rare (2)"},{"roll":"7","name":"Archer","classes":"Marksman","base":[17,4,4],"exp":2500,"book":"Rare (2)"},{"roll":"8-9","name":"Tactician","classes":"Tactician","base":[14,7,4],"exp":2500,"book":"Rare (2)"},{"roll":"10-12","name":"Agile Warrior","classes":"Fencer & Scout","base":[16,5,4],"exp":2000,"book":"Rare (2)"}],"book":"Rare"},"Newman":{"dice":{"A":"2d","B":"1d","C":"2d","D":"1d","E":"1d","F":"1d"},"births":[{"roll":"2-4","name":"Feytouched","classes":"Fairy Tamer","base":[7,6,14],"exp":2000,"book":"Rare"},{"roll":"5-6","name":"Scholar","classes":"Sage","base":[7,5,15],"exp":2500,"book":"Rare"},{"roll":"7","name":"Wizard","classes":"Sorcerer","base":[6,7,14],"exp":2000,"book":"Rare"},{"roll":"8-9","name":"Manipulator","classes":"Conjurer","base":[7,7,13],"exp":2000,"book":"Rare"},{"roll":"10-12","name":"Cleric","classes":"Priest","base":[6,8,13],"exp":2000,"book":"Rare"},{"roll":"2-4","name":"Tactician","classes":"Tactician","base":[9,7,11],"exp":2500,"book":"Rare (2)"},{"roll":"5-6","name":"Geomancer","classes":"Geomancer","base":[8,7,12],"exp":2500,"book":"Rare (2)"},{"roll":"7","name":"Druid","classes":"Druid","base":[6,6,15],"exp":2000,"book":"Rare (2)"},{"roll":"8-9","name":"Daemonologist","classes":"Daemonologist","base":[8,6,13],"exp":2000,"book":"Rare (2)"},{"roll":"10-12","name":"Minstrel","classes":"Sage & Bard","base":[5,7,15],"exp":2000,"book":"Rare (2)"}],"book":"Rare"},"Sentian":{"dice":{"A":"1d","B":"2d","C":"1d","D":"2d","E":"2d","F":"2d"},"births":[{"roll":"2-4","name":"Warrior Priest","classes":"Priest & Grappler","base":[8,13,5],"exp":1000,"book":"Rare"},{"roll":"5-6","name":"Warrior Priest","classes":"Priest & Fighter","base":[6,14,6],"exp":1000,"book":"Rare"},{"roll":"7","name":"Cleric","classes":"Priest","base":[7,12,7],"exp":2000,"book":"Rare"},{"roll":"8-9","name":"Theologian","classes":"Priest & Sage","base":[6,11,9],"exp":1500,"book":"Rare"},{"roll":"10-12","name":"Apothecary","classes":"Priest & Ranger","base":[8,10,8],"exp":1500,"book":"Rare"},{"roll":"2-4","name":"Divine Tactician","classes":"Priest & Tactician","base":[5,15,6],"exp":1500,"book":"Rare (2)"},{"roll":"5-6","name":"Divine Musician","classes":"Priest & Bard","base":[5,14,7],"exp":1500,"book":"Rare (2)"},{"roll":"7","name":"Spiritualist","classes":"Priest & Conjurer","base":[4,12,10],"exp":1000,"book":"Rare (2)"},{"roll":"8-9","name":"Techpriest","classes":"Priest & Artificer","base":[9,9,8],"exp":1000,"book":"Rare (2)"},{"roll":"10-12","name":"Daemon Master","classes":"Priest & Daemonologist","base":[7,10,9],"exp":1000,"book":"Rare (2)"}],"book":"Rare"},"Shadow":{"dice":{"A":"1d","B":"1d","C":"2d","D":"2d","E":"2d","F":"2d"},"births":[{"roll":"2-4","name":"Hunter","classes":"Ranger","base":[15,6,6],"exp":2500,"book":"Rare"},{"roll":"5-6","name":"Sworder","classes":"Fencer","base":[17,7,3],"exp":2500,"book":"Rare"},{"roll":"7","name":"Spy","classes":"Scout","base":[16,7,4],"exp":2500,"book":"Rare"},{"roll":"8-9","name":"Boxer","classes":"Grappler","base":[14,8,5],"exp":2000,"book":"Rare"},{"roll":"10-12","name":"Warrior","classes":"Fighter","base":[15,9,3],"exp":2000,"book":"Rare"},{"roll":"2-4","name":"Artificer","classes":"Artificer","base":[17,5,5],"exp":2000,"book":"Rare (2)"},{"roll":"5-6","name":"Archer","classes":"Marksman","base":[18,6,3],"exp":2500,"book":"Rare (2)"},{"roll":"7","name":"Bodybuilder","classes":"Enhancer","base":[16,6,5],"exp":2500,"book":"Rare (2)"},{"roll":"8-9","name":"Alchemist","classes":"Alchemist","base":[14,8,5],"exp":2500,"book":"Rare (2)"},{"roll":"10-12","name":"Rider","classes":"Rider","base":[13,7,7],"exp":2500,"book":"Rare (2)"},{"roll":"2-5","name":"Geomancer","classes":"Geomancer","base":[14,6,7],"exp":2500,"book":"Rare (3)"},{"roll":"6-8","name":"Dancer","classes":"Battle Dancer","base":[17,7,3],"exp":2000,"book":"Rare (3)"},{"roll":"9-12","name":"Tactician","classes":"Tactician","base":[15,8,4],"exp":2500,"book":"Rare (3)"}],"book":"Rare"},"Soleil":{"dice":{"A":"1d","B":"2d","C":"1d+6","D":"2d","E":"1d","F":"2d"},"births":[{"roll":"2-4","name":"Priest","classes":"Priest","base":[9,13,4],"exp":2000,"book":"Rare"},{"roll":"5-6","name":"Agile Warrior","classes":"Fencer","base":[12,12,2],"exp":2500,"book":"Rare"},{"roll":"7","name":"Warrior","classes":"Fighter","base":[10,15,1],"exp":2000,"book":"Rare"},{"roll":"8-9","name":"Boxer","classes":"Grappler","base":[12,14,0],"exp":2000,"book":"Rare"},{"roll":"10-12","name":"Hunter","classes":"Ranger","base":[10,13,3],"exp":2500,"book":"Rare"},{"roll":"2-4","name":"Archer","classes":"Marksman","base":[11,14,1],"exp":2500,"book":"Rare (2)"},{"roll":"5-6","name":"Rider","classes":"Rider","base":[11,13,2],"exp":2500,"book":"Rare (2)"},{"roll":"7","name":"Alchemist","classes":"Alchemist","base":[10,11,5],"exp":2500,"book":"Rare (2)"},{"roll":"8-9","name":"Hobbyist","classes":"Bard","base":[11,11,4],"exp":2500,"book":"Rare (2)"},{"roll":"10-12","name":"Spy","classes":"Scout","base":[12,11,3],"exp":2500,"book":"Rare (2)"},{"roll":"2-5","name":"Geomancer","classes":"Geomancer","base":[10,12,4],"exp":2500,"book":"Rare (3)"},{"roll":"6-8","name":"Dancer","classes":"Battle Dancer","base":[12,13,1],"exp":2000,"book":"Rare (3)"},{"roll":"9-12","name":"Tactician","classes":"Tactician","base":[11,12,3],"exp":2500,"book":"Rare (3)"}],"book":"Rare"},"Spriggan":{"dice":{"A":"1d","B":"2d","C":"1d","D":"1d","E":"2d","F":"1d"},"births":[{"roll":"2-4","name":"Spy","classes":"Scout","base":[11,9,8],"exp":2500,"book":"Rare"},{"roll":"5-6","name":"Agile Warrior","classes":"Fencer","base":[12,9,7],"exp":2500,"book":"Rare"},{"roll":"7","name":"Warrior","classes":"Fighter","base":[10,12,6],"exp":2000,"book":"Rare"},{"roll":"8-9","name":"Boxer","classes":"Grappler","base":[11,12,5],"exp":2000,"book":"Rare"},{"roll":"10-12","name":"Hunter","classes":"Ranger","base":[11,11,6],"exp":2500,"book":"Rare"},{"roll":"2-4","name":"Archer","classes":"Marksman","base":[13,9,6],"exp":2500,"book":"Rare (2)"},{"roll":"5-6","name":"Jockey","classes":"Rider","base":[9,11,8],"exp":2500,"book":"Rare (2)"},{"roll":"7","name":"Dancer","classes":"Battle Dancer","base":[12,10,6],"exp":2000,"book":"Rare (2)"},{"roll":"8-9","name":"Bodybuilder","classes":"Enhancer","base":[11,10,7],"exp":2500,"book":"Rare (2)"},{"roll":"10-12","name":"Priest","classes":"Priest","base":[10,9,9],"exp":2000,"book":"Rare (2)"}],"book":"Rare"},"Valkyrie":{"dice":{"A":"2d","B":"1d","C":"2d","D":"2d","E":"1d","F":"1d+6"},"births":[{"roll":"2-4","name":"Agile Warrior","classes":"Fencer","base":[11,9,6],"exp":2500,"book":"Rare"},{"roll":"5-6","name":"Warrior","classes":"Fighter","base":[9,10,7],"exp":2000,"book":"Rare"},{"roll":"7","name":"Cleric","classes":"Priest","base":[7,9,10],"exp":2000,"book":"Rare"},{"roll":"8-9","name":"Rider","classes":"Rider","base":[9,8,9],"exp":2500,"book":"Rare"},{"roll":"10-12","name":"Scholar","classes":"Sage","base":[7,7,12],"exp":2500,"book":"Rare"},{"roll":"2-4","name":"Archer","classes":"Marksman","base":[12,7,7],"exp":2500,"book":"Rare (2)"},{"roll":"5-6","name":"Hunter","classes":"Ranger","base":[10,9,7],"exp":2500,"book":"Rare (2)"},{"roll":"7","name":"Fairy Tamer","classes":"Fairy Tamer","base":[7,8,11],"exp":2000,"book":"Rare (2)"},{"roll":"8-9","name":"Sorcerer","classes":"Sorcerer | Conjurer","base":[8,6,12],"exp":2000,"book":"Rare (2)"},{"roll":"10-12","name":"Artificer","classes":"Artificer","base":[9,7,10],"exp":2000,"book":"Rare (2)"}],"book":"Rare"},"Weakling":{"dice":{"A":"2d","B":"2d","C":"2d","D":"2d","E":"2d","F":"2d"},"births":[{"roll":"2-4","name":"Spy","classes":"Scout","base":[10,7,6],"exp":2500,"book":"Rare"},{"roll":"5-6","name":"Agile Warrior","classes":"Fencer","base":[9,8,6],"exp":2500,"book":"Rare"},{"roll":"7","name":"Warrior","classes":"Fighter","base":[8,10,5],"exp":2000,"book":"Rare"},{"roll":"8-9","name":"Priest","classes":"Priest","base":[7,9,7],"exp":2000,"book":"Rare"},{"roll":"10-12","name":"Magician","classes":"Sorcerer","base":[7,8,8],"exp":2000,"book":"Rare"},{"roll":"2-4","name":"Bodybuilder","classes":"Enhancer","base":[8,8,7],"exp":2500,"book":"Rare (2)"},{"roll":"5-6","name":"Archer","classes":"Marksman","base":[10,8,5],"exp":2500,"book":"Rare (2)"},{"roll":"7","name":"Boxer","classes":"Grappler","base":[9,9,5],"exp":2000,"book":"Rare (2)"},{"roll":"8-9","name":"Druid","classes":"Druid","base":[7,7,9],"exp":2000,"book":"Rare (2)"},{"roll":"10-12","name":"Daemonologist","classes":"Daemonologist","base":[7,8,8],"exp":2000,"book":"Rare (2)"},{"roll":"2-5","name":"Geomancer","classes":"Geomancer","base":[7,8,8],"exp":2500,"book":"Rare (3)"},{"roll":"6-8","name":"Dancer","classes":"Battle Dancer","base":[10,8,5],"exp":2000,"book":"Rare (3)"},{"roll":"9-12","name":"Tactician","classes":"Tactician","base":[9,7,7],"exp":2500,"book":"Rare (3)"}],"book":"Rare","impurity":2},"Arbor":{"dice":{"A":"2d","B":"2d","C":"1d","D":"1d+3","E":"2d","F":"2d"},"births":[{"roll":"2-4","name":"Fairy Tamer","classes":"Fairy Tamer","base":[9,7,14],"exp":2000,"book":"Barbarous"},{"roll":"5-6","name":"Sorcerer","classes":"Sorcerer","base":[10,7,13],"exp":2000,"book":"Barbarous"},{"roll":"7","name":"Conjurer","classes":"Conjurer","base":[11,7,12],"exp":2000,"book":"Barbarous"},{"roll":"8-9","name":"Priest","classes":"Priest","base":[11,8,11],"exp":2000,"book":"Barbarous"},{"roll":"10-12","name":"Spy","classes":"Scout","base":[12,8,10],"exp":2500,"book":"Barbarous"},{"roll":"2-4","name":"Daemonologist","classes":"Daemonologist","base":[9,8,13],"exp":2000,"book":"Barbarous (2)"},{"roll":"5-6","name":"Geomancer","classes":"Geomancer","base":[10,9,11],"exp":2500,"book":"Barbarous (2)"},{"roll":"7","name":"Druid","classes":"Druid","base":[11,7,12],"exp":2000,"book":"Barbarous (2)"},{"roll":"8-9","name":"Tactician","classes":"Tactician","base":[10,10,10],"exp":2500,"book":"Barbarous (2)"},{"roll":"10-12","name":"Sage","classes":"Sage","base":[10,8,12],"exp":2500,"book":"Barbarous (2)"}],"book":"Barbarous","impurity":2},"Baba Yaga":{"dice":{"A":"2d","B":"1d","C":"1d","D":"1d","E":"2d","F":"1d+6"},"births":[{"roll":"2-4","name":"Sage","classes":"Sage","base":[9,8,9],"exp":2500,"book":"Barbarous"},{"roll":"5-6","name":"Conjurer","classes":"Conjurer","base":[8,8,10],"exp":2000,"book":"Barbarous"},{"roll":"7","name":"Sorcerer","classes":"Sorcerer","base":[7,8,11],"exp":2000,"book":"Barbarous"},{"roll":"8-9","name":"Priest","classes":"Priest","base":[7,10,9],"exp":2000,"book":"Barbarous"},{"roll":"10-12","name":"Fairy Tamer","classes":"Fairy Tamer","base":[7,9,10],"exp":2000,"book":"Barbarous"},{"roll":"2-4","name":"Hunter","classes":"Ranger","base":[10,6,10],"exp":2500,"book":"Barbarous (2)"},{"roll":"5-6","name":"Tactician","classes":"Tactician","base":[8,9,9],"exp":2500,"book":"Barbarous (2)"},{"roll":"7","name":"Daemonologist","classes":"Daemonologist","base":[7,7,12],"exp":2000,"book":"Barbarous (2)"},{"roll":"8-9","name":"Druid","classes":"Druid","base":[9,6,11],"exp":2000,"book":"Barbarous (2)"},{"roll":"10-12","name":"Geomancer","classes":"Geomancer","base":[10,8,8],"exp":2500,"book":"Barbarous (2)"}],"book":"Barbarous","impurity":2},"Basilisk":{"dice":{"A":"1d+6","B":"2d","C":"2d","D":"2d","E":"1d","F":"1d"},"births":[{"roll":"2-4","name":"Bodybuilder","classes":"Enhancer","base":[7,13,13],"exp":2500,"book":"Barbarous"},{"roll":"5-6","name":"Sorcerer","classes":"Sorcerer","base":[6,12,15],"exp":2000,"book":"Barbarous"},{"roll":"7","name":"Warrior","classes":"Fighter","base":[9,12,12],"exp":2000,"book":"Barbarous"},{"roll":"8-9","name":"Shapeshifter","classes":"Heritor","base":[8,11,14],"exp":2500,"book":"Barbarous"},{"roll":"10-12","name":"Sage","classes":"Sage","base":[7,10,16],"exp":2500,"book":"Barbarous"},{"roll":"2-4","name":"Daemonologist","classes":"Daemonologist","base":[6,11,16],"exp":2000,"book":"Barbarous (2)"},{"roll":"5-6","name":"Priest","classes":"Priest","base":[6,13,14],"exp":2000,"book":"Barbarous (2)"},{"roll":"7","name":"Boxer","classes":"Grappler","base":[8,13,12],"exp":2000,"book":"Barbarous (2)"},{"roll":"8-9","name":"Dancer","classes":"Battle Dancer","base":[9,13,11],"exp":2000,"book":"Barbarous (2)"},{"roll":"10-12","name":"Geomancer","classes":"Geomancer","base":[7,12,14],"exp":2500,"book":"Barbarous (2)"}],"book":"Barbarous","impurity":4},"Broken Drake":{"dice":{"A":"1d","B":"1d","C":"2d","D":"2d","E":"2d+6","F":"2d"},"births":[{"roll":"2-4","name":"Scout","classes":"Scout | Ranger","base":[14,11,5],"exp":2500,"book":"Barbarous"},{"roll":"5-6","name":"Conjurer","classes":"Conjurer","base":[10,12,8],"exp":2000,"book":"Barbarous"},{"roll":"7","name":"Warrior","classes":"Fighter","base":[12,14,4],"exp":2000,"book":"Barbarous"},{"roll":"8-9","name":"Sorcerer","classes":"Sorcerer","base":[11,12,7],"exp":2000,"book":"Barbarous"},{"roll":"10-12","name":"Sage","classes":"Sage","base":[11,13,6],"exp":2500,"book":"Barbarous"},{"roll":"2-4","name":"Tactician","classes":"Tactician","base":[12,13,5],"exp":2500,"book":"Barbarous (2)"},{"roll":"5-6","name":"Agile Warrior","classes":"Fencer","base":[14,10,6],"exp":2500,"book":"Barbarous (2)"},{"roll":"7","name":"Dancer","classes":"Battle Dancer","base":[13,11,6],"exp":2000,"book":"Barbarous (2)"},{"roll":"8-9","name":"Priest","classes":"Priest","base":[11,11,8],"exp":2000,"book":"Barbarous (2)"},{"roll":"10-12","name":"Daemonologist","classes":"Daemonologist","base":[10,13,7],"exp":2000,"book":"Barbarous (2)"}],"book":"Barbarous","impurity":3},"Centaur":{"dice":{"A":"2d+6","B":"1d","C":"2d","D":"2d","E":"1d","F":"2d"},"births":[{"roll":"2-4","name":"Bodybuilder","classes":"Enhancer","base":[8,9,9],"exp":2500,"book":"Barbarous"},{"roll":"5-6","name":"Fairy Tamer","classes":"Fairy Tamer","base":[7,9,10],"exp":2000,"book":"Barbarous"},{"roll":"7","name":"Warrior","classes":"Fighter","base":[8,10,8],"exp":2000,"book":"Barbarous"},{"roll":"8-9","name":"Sorcerer","classes":"Sorcerer","base":[7,8,11],"exp":2000,"book":"Barbarous"},{"roll":"10-12","name":"Hunter","classes":"Ranger","base":[9,8,9],"exp":2500,"book":"Barbarous"},{"roll":"2-4","name":"Druid","classes":"Druid","base":[8,7,11],"exp":2000,"book":"Barbarous (2)"},{"roll":"5-6","name":"Agile Warrior","classes":"Fencer","base":[10,8,8],"exp":2500,"book":"Barbarous (2)"},{"roll":"7","name":"Dancer","classes":"Battle Dancer","base":[9,10,7],"exp":2000,"book":"Barbarous (2)"},{"roll":"8-9","name":"Tactician","classes":"Tactician","base":[9,9,8],"exp":2500,"book":"Barbarous (2)"},{"roll":"10-12","name":"Geomancer","classes":"Geomancer","base":[8,8,10],"exp":2500,"book":"Barbarous (2)"}],"book":"Barbarous","impurity":3},"Dark Troll":{"dice":{"A":"2d","B":"1d","C":"2d","D":"2d+6","E":"1d","F":"2d"},"births":[{"roll":"2-4","name":"Bodybuilder","classes":"Enhancer","base":[9,13,8],"exp":2500,"book":"Barbarous"},{"roll":"5-6","name":"Boxer","classes":"Grappler","base":[10,14,6],"exp":2000,"book":"Barbarous"},{"roll":"7","name":"Warrior","classes":"Fighter","base":[9,14,7],"exp":2000,"book":"Barbarous"},{"roll":"8-9","name":"Priest","classes":"Priest","base":[8,13,9],"exp":2000,"book":"Barbarous"},{"roll":"10-12","name":"Spy","classes":"Scout","base":[10,13,7],"exp":2500,"book":"Barbarous"},{"roll":"2-4","name":"Tactician","classes":"Tactician","base":[9,12,9],"exp":2500,"book":"Barbarous (2)"},{"roll":"5-6","name":"Geomancer","classes":"Geomancer","base":[10,12,8],"exp":2500,"book":"Barbarous (2)"},{"roll":"7","name":"Dancer","classes":"Battle Dancer","base":[11,14,5],"exp":2000,"book":"Barbarous (2)"},{"roll":"8-9","name":"Jockey","classes":"Rider","base":[11,12,7],"exp":2500,"book":"Barbarous (2)"},{"roll":"10-12","name":"Hunter","classes":"Ranger","base":[11,13,6],"exp":2500,"book":"Barbarous (2)"}],"book":"Barbarous","impurity":4},"Dawn":{"dice":{"A":"2d+6","B":"2d","C":"1d","D":"2d","E":"2d","F":"1d"},"births":[{"roll":"2-4","name":"Sorcerer","classes":"Sorcerer","base":[9,6,12],"exp":2000,"book":"Barbarous"},{"roll":"5-6","name":"Boxer","classes":"Grappler","base":[11,5,11],"exp":2000,"book":"Barbarous"},{"roll":"7","name":"Assassin","classes":"Fencer","base":[12,6,9],"exp":2500,"book":"Barbarous"},{"roll":"8-9","name":"Spy","classes":"Scout","base":[11,6,10],"exp":2500,"book":"Barbarous"},{"roll":"10-12","name":"Priest","classes":"Priest","base":[10,7,10],"exp":2000,"book":"Barbarous"},{"roll":"2-4","name":"Geomancer","classes":"Geomancer","base":[11,7,9],"exp":2500,"book":"Barbarous (2)"},{"roll":"5-6","name":"Archer","classes":"Marksman","base":[12,4,11],"exp":2500,"book":"Barbarous (2)"},{"roll":"7","name":"Dancer","classes":"Battle Dancer","base":[10,7,10],"exp":2000,"book":"Barbarous (2)"},{"roll":"8-9","name":"Warrior","classes":"Fighter","base":[11,8,8],"exp":2000,"book":"Barbarous (2)"},{"roll":"10-12","name":"Daemonologist","classes":"Daemonologist","base":[11,5,11],"exp":2000,"book":"Barbarous (2)"}],"book":"Barbarous","impurity":2},"Dhampir":{"dice":{"A":"1d","B":"2d","C":"2d+6","D":"1d","E":"2d","F":"1d"},"births":[{"roll":"2-4","name":"Magician","classes":"Sorcerer | Conjurer","base":[10,6,15],"exp":2000,"book":"Barbarous"},{"roll":"5-6","name":"Priest","classes":"Priest","base":[10,8,13],"exp":2000,"book":"Barbarous"},{"roll":"7","name":"Warrior","classes":"Fighter","base":[13,8,10],"exp":2000,"book":"Barbarous"},{"roll":"8-9","name":"Boxer","classes":"Grappler","base":[11,9,11],"exp":2000,"book":"Barbarous"},{"roll":"10-12","name":"Agile Warrior","classes":"Fencer","base":[14,7,10],"exp":2500,"book":"Barbarous"},{"roll":"2-4","name":"Hermit","classes":"Sage","base":[10,9,12],"exp":2500,"book":"Barbarous (2)"},{"roll":"5-6","name":"Tactician","classes":"Tactician","base":[11,9,11],"exp":2500,"book":"Barbarous (2)"},{"roll":"7","name":"Dancer","classes":"Battle Dancer","base":[13,7,11],"exp":2000,"book":"Barbarous (2)"},{"roll":"8-9","name":"Druid","classes":"Druid","base":[12,6,13],"exp":2000,"book":"Barbarous (2)"},{"roll":"10-12","name":"Daemonologist","classes":"Daemonologist","base":[10,7,14],"exp":2000,"book":"Barbarous (2)"}],"book":"Barbarous","impurity":2},"Diablo":{"dice":{"A":"2d","B":"2d","C":"2d+6","D":"2d","E":"1d","F":"1d+6"},"births":[{"roll":"2-4","name":"Bodybuilder","classes":"Enhancer","base":[10,9,9],"exp":2500,"book":"Barbarous"},{"roll":"5-6","name":"Boxer","classes":"Grappler","base":[11,10,7],"exp":2000,"book":"Barbarous"},{"roll":"7","name":"Warrior","classes":"Fighter","base":[10,10,8],"exp":2000,"book":"Barbarous"},{"roll":"8-9","name":"Agile Warrior","classes":"Fencer","base":[12,8,8],"exp":2500,"book":"Barbarous"},{"roll":"10-12","name":"Shapeshifter","classes":"Heritor","base":[9,10,9],"exp":2500,"book":"Barbarous"},{"roll":"2-4","name":"Daemonologist","classes":"Daemonologist","base":[9,9,10],"exp":2000,"book":"Barbarous (2)"},{"roll":"5-6","name":"Archer","classes":"Marksman","base":[12,7,9],"exp":2500,"book":"Barbarous (2)"},{"roll":"7","name":"Dancer","classes":"Battle Dancer","base":[11,11,6],"exp":2000,"book":"Barbarous (2)"},{"roll":"8-9","name":"Officer","classes":"Tactician","base":[9,10,9],"exp":2500,"book":"Barbarous (2)"},{"roll":"10-12","name":"Sage","classes":"Sage","base":[8,10,10],"exp":2500,"book":"Barbarous (2)"}],"book":"Barbarous","impurity":4},"Drake":{"dice":{"A":"1d","B":"1d","C":"2d","D":"2d","E":"2d+6","F":"2d"},"births":[{"roll":"2-4","name":"Bodybuilder","classes":"Enhancer","base":[13,12,7],"exp":2500,"book":"Barbarous"},{"roll":"5-6","name":"Conjurer","classes":"Conjurer","base":[11,12,9],"exp":2000,"book":"Barbarous"},{"roll":"7","name":"Warrior","classes":"Fighter","base":[12,15,5],"exp":2000,"book":"Barbarous"},{"roll":"8-9","name":"Shapeshifter","classes":"Heritor","base":[12,14,6],"exp":2500,"book":"Barbarous"},{"roll":"10-12","name":"Sage","classes":"Sage","base":[11,13,8],"exp":2500,"book":"Barbarous"},{"roll":"2-4","name":"Daemonologist","classes":"Daemonologist","base":[12,12,8],"exp":2000,"book":"Barbarous (2)"},{"roll":"5-6","name":"Sorcerer","classes":"Sorcerer","base":[12,11,9],"exp":2000,"book":"Barbarous (2)"},{"roll":"7","name":"Dancer","classes":"Battle Dancer","base":[14,13,5],"exp":2000,"book":"Barbarous (2)"},{"roll":"8-9","name":"Boxer","classes":"Grappler","base":[13,13,6],"exp":2000,"book":"Barbarous (2)"},{"roll":"10-12","name":"Tactician","classes":"Tactician","base":[11,14,7],"exp":2500,"book":"Barbarous (2)"}],"book":"Barbarous","impurity":4},"Kobold":{"dice":{"A":"2d","B":"2d","C":"1d","D":"1d","E":"2d","F":"2d"},"births":[{"roll":"2-4","name":"Hobbyist","classes":"Sage | Bard","base":[7,4,7],"exp":2500,"book":"Barbarous"},{"roll":"5-6","name":"Scout","classes":"Scout","base":[9,4,5],"exp":2500,"book":"Barbarous"},{"roll":"7","name":"Agile Warrior","classes":"Fencer","base":[8,5,5],"exp":2500,"book":"Barbarous"},{"roll":"8-9","name":"Hunter","classes":"Ranger","base":[7,5,6],"exp":2500,"book":"Barbarous"},{"roll":"10-12","name":"Sorcerer","classes":"Sorcerer","base":[6,4,8],"exp":2000,"book":"Barbarous"},{"roll":"2-4","name":"Officer","classes":"Tactician","base":[8,4,6],"exp":2500,"book":"Barbarous (2)"},{"roll":"5-6","name":"Geomancer","classes":"Geomancer","base":[6,6,6],"exp":2500,"book":"Barbarous (2)"},{"roll":"7","name":"Dancer","classes":"Battle Dancer","base":[7,6,5],"exp":2000,"book":"Barbarous (2)"},{"roll":"8-9","name":"Archer","classes":"Marksman","base":[9,5,4],"exp":2500,"book":"Barbarous (2)"},{"roll":"10-12","name":"Artificer","classes":"Artificer","base":[8,3,7],"exp":2000,"book":"Barbarous (2)"}],"book":"Barbarous","impurity":1},"Lamia":{"dice":{"A":"1d","B":"2d","C":"1d","D":"2d","E":"2d","F":"2d"},"births":[{"roll":"2-4","name":"Scholar","classes":"Sage","base":[9,9,13],"exp":2500,"book":"Barbarous"},{"roll":"5-6","name":"Conjurer","classes":"Conjurer","base":[8,7,16],"exp":2000,"book":"Barbarous"},{"roll":"7","name":"Sorcerer","classes":"Sorcerer","base":[8,8,15],"exp":2000,"book":"Barbarous"},{"roll":"8-9","name":"Warrior","classes":"Fighter | Grappler","base":[10,9,12],"exp":2000,"book":"Barbarous"},{"roll":"10-12","name":"Cleric","classes":"Priest","base":[9,8,14],"exp":2000,"book":"Barbarous"},{"roll":"2-4","name":"Tactician","classes":"Tactician","base":[8,9,14],"exp":2500,"book":"Barbarous (2)"},{"roll":"5-6","name":"Brigand","classes":"Ranger","base":[11,7,13],"exp":2500,"book":"Barbarous (2)"},{"roll":"7","name":"Spy","classes":"Scout","base":[10,8,13],"exp":2500,"book":"Barbarous (2)"},{"roll":"8-9","name":"Druid","classes":"Druid","base":[9,7,15],"exp":2000,"book":"Barbarous (2)"},{"roll":"10-12","name":"Daemonologist","classes":"Daemonologist","base":[7,8,16],"exp":2000,"book":"Barbarous (2)"}],"book":"Barbarous","impurity":2},"Lizardman":{"dice":{"A":"1d","B":"2d","C":"2d","D":"2d","E":"2d","F":"1d"},"births":[{"roll":"2-4","name":"Wanderer","classes":"Ranger","base":[10,9,9],"exp":2500,"book":"Barbarous"},{"roll":"5-6","name":"Brawler","classes":"Grappler","base":[12,8,8],"exp":2000,"book":"Barbarous"},{"roll":"7","name":"Warrior","classes":"Fighter","base":[11,10,7],"exp":2000,"book":"Barbarous"},{"roll":"8-9","name":"Feytouched","classes":"Fairy Tamer","base":[9,8,11],"exp":2000,"book":"Barbarous"},{"roll":"10-12","name":"Cleric","classes":"Priest","base":[9,9,10],"exp":2000,"book":"Barbarous"},{"roll":"2-4","name":"Spy","classes":"Scout","base":[11,8,9],"exp":2500,"book":"Barbarous (2)"},{"roll":"5-6","name":"Swordsman","classes":"Fencer","base":[13,8,7],"exp":2500,"book":"Barbarous (2)"},{"roll":"7","name":"Warrior","classes":"Fighter","base":[10,11,7],"exp":2000,"book":"Barbarous (2)"},{"roll":"8-9","name":"Archer","classes":"Marksman","base":[12,8,8],"exp":2500,"book":"Barbarous (2)"},{"roll":"10-12","name":"Lieutenant","classes":"Tactician","base":[9,9,10],"exp":2500,"book":"Barbarous (2)"}],"book":"Barbarous","impurity":3},"Lycanthrope":{"dice":{"A":"2d※","B":"2d※","C":"2d※","D":"2d+6","E":"2d","F":"2d"},"births":[{"roll":"2-4","name":"Agile Warrior","classes":"Fencer","base":[10,7,5],"exp":2500,"book":"Barbarous"},{"roll":"5-6","name":"Brawler","classes":"Grappler","base":[9,9,4],"exp":2000,"book":"Barbarous"},{"roll":"7","name":"Warrior","classes":"Fighter","base":[8,8,6],"exp":2000,"book":"Barbarous"},{"roll":"8-9","name":"Spy","classes":"Scout","base":[7,8,7],"exp":2500,"book":"Barbarous"},{"roll":"10-12","name":"Hermit","classes":"Ranger","base":[6,10,6],"exp":2500,"book":"Barbarous"},{"roll":"2-4","name":"Agile Warrior","classes":"Fencer","base":[9,8,5],"exp":2500,"book":"Barbarous (2)"},{"roll":"5-6","name":"Boxer","classes":"Grappler","base":[10,8,4],"exp":2000,"book":"Barbarous (2)"},{"roll":"7","name":"Warrior","classes":"Fighter","base":[8,9,5],"exp":2000,"book":"Barbarous (2)"},{"roll":"8-9","name":"Jockey","classes":"Rider","base":[7,8,7],"exp":2500,"book":"Barbarous (2)"},{"roll":"10-12","name":"Bodybuilder","classes":"Enhancer","base":[6,10,6],"exp":2500,"book":"Barbarous (2)"}],"book":"Barbarous","impurity":2},"Scissorscorpion":{"dice":{"A":"1d+6","B":"1d","C":"2d","D":"2d","E":"2d","F":"2d"},"births":[{"roll":"2-4","name":"Artificer","classes":"Artificer","base":[10,8,8],"exp":2000,"book":"Barbarous"},{"roll":"5-6","name":"Archer","classes":"Marksman","base":[12,8,6],"exp":2500,"book":"Barbarous"},{"roll":"7","name":"Warrior","classes":"Fighter","base":[10,10,6],"exp":2000,"book":"Barbarous"},{"roll":"8-9","name":"Shapeshifter","classes":"Heritor","base":[10,9,7],"exp":2500,"book":"Barbarous"},{"roll":"10-12","name":"Hunter","classes":"Ranger","base":[11,9,6],"exp":2500,"book":"Barbarous"},{"roll":"2-4","name":"Sorcerer","classes":"Sorcerer","base":[8,9,9],"exp":2000,"book":"Barbarous (2)"},{"roll":"5-6","name":"Sage","classes":"Sage","base":[9,9,8],"exp":2500,"book":"Barbarous (2)"},{"roll":"7","name":"Dancer","classes":"Battle Dancer","base":[11,10,5],"exp":2000,"book":"Barbarous (2)"},{"roll":"8-9","name":"Tactician","classes":"Tactician","base":[9,9,8],"exp":2500,"book":"Barbarous (2)"},{"roll":"10-12","name":"Alchemist","classes":"Alchemist","base":[10,7,9],"exp":2500,"book":"Barbarous (2)"}],"book":"Barbarous","impurity":4},"Vulcan":{"dice":{"A":"2d","B":"1d","C":"2d","D":"2d+6","E":"2d","F":"1d"},"births":[{"roll":"2-4","name":"Scholar","classes":"Sage","base":[6,9,12],"exp":2500,"book":"Barbarous"},{"roll":"5-6","name":"Brawler","classes":"Grappler","base":[10,10,7],"exp":2000,"book":"Barbarous"},{"roll":"7","name":"Feytouched","classes":"Fairy Tamer","base":[9,7,11],"exp":2000,"book":"Barbarous"},{"roll":"8-9","name":"Warrior","classes":"Fighter","base":[8,11,8],"exp":2000,"book":"Barbarous"},{"roll":"10-12","name":"Tactician","classes":"Tactician","base":[11,8,8],"exp":2500,"book":"Barbarous"},{"roll":"2-4","name":"Spy","classes":"Scout","base":[12,8,7],"exp":2500,"book":"Barbarous (2)"},{"roll":"5-6","name":"Hunter","classes":"Ranger","base":[10,7,10],"exp":2500,"book":"Barbarous (2)"},{"roll":"7","name":"Magic Warrior","classes":"Fencer & Fairy Tamer","base":[9,9,9],"exp":1500,"book":"Barbarous (2)"},{"roll":"8-9","name":"Sorcerer","classes":"Sorcerer","base":[7,7,13],"exp":2000,"book":"Barbarous (2)"},{"roll":"10-12","name":"Daemon Tamer","classes":"Warlock","base":[9,8,10],"exp":2000,"book":"Barbarous (2)"}],"book":"Barbarous","impurity":4},"Magitech Angel":{"dice":{"A":"2d","B":"1d+6","C":"1d+6","D":"2d","E":"2d","F":"2d"},"births":[{"roll":"—","name":"Magitech Angel","classes":"Fighter & Artificer & Sage & Scout","base":[9,9,9],"exp":0,"book":"SW2.0"}],"book":"SW2.0"}});
const AB = [["dex", "A", 0, "Ловкость"], ["agi", "B", 0, "Подвижность"], ["str", "C", 1, "Сила"], ["vit", "D", 1, "Живучесть"], ["int", "E", 2, "Интеллект"], ["mnd", "F", 2, "Дух"]];
// [Round 94] check items are looked up by name: [Russian, English] spellings of each
const BASIC_CHECKS = [["Стойкость", "Fortitude", "生命抵抗力"], ["Воля", "Willpower", "精神抵抗力"], ["Инициатива", "Initiative", "先制"], ["Знание монстров", "Monster Knowledge", "魔物知識", "Знания о монстрах"], ["Проверка смерти", "Death Check", "生死判定"]];
const isCheck = (name, al) => al.some((a) => nm(a) === nm(name)) || (al[0] === "Проверка смерти" && isItem(name, "deathcheck"));
/**
 * [Round 94] Display names for a non-Russian client. RACES / AB stay Russian data (keys, flags);
 * this plain dictionary is only read at use time through disp(). Game terms only.
 */
const EN_NAMES = {
  // races
  "Человек": "Human", "Эльф": "Elf", "Гном": "Dwarf", "Таббит": "Tabbit", "Рунфолк": "Runefolk", "Найтмар": "Nightmare",
  "Ликант": "Lykant", "Лилдракен": "Lildraken", "Граслинг": "Grassrunner", "Мелия": "Meria", "Тиены": "Tiens", "Лепрекон": "Leprechaun",
  // backgrounds
  "Магитек": "Magitech", "Волшебник": "Wizard", "Проворный воин": "Agile Warrior", "Обычный": "Commoner", "Наёмник": "Mercenary",
  "Клирик": "Cleric", "Манипулятор": "Puppeteer", "Авантюрист (с разрешения ГМ)": "Adventurer (with GM permission)", "Лучник": "Archer",
  "Мечник": "Swordsman", "Драчун": "Brawler", "Воин": "Warrior", "Культурист": "Bodybuilder", "Поэт": "Poet",
  "Тронутый феей": "Fairy-touched", "Тронутый феями": "Fairy-touched", "Травник": "Herbalist", "Шпион": "Spy", "Менестрель": "Minstrel",
  "Учёный": "Scholar", "Странник": "Wanderer", "Аптекарь": "Apothecary", "Охотник": "Hunter", "Торговец": "Merchant",
  "Воришка": "Thief", "Лёгкий воин": "Light Warrior", "Любитель": "Amateur", "Путешественник": "Traveler", "Маг": "Mage",
  "Кавалер": "Cavalier", "Магический воин": "Magic Warrior",
  // abilities
  "Ловкость": "Dexterity", "Подвижность": "Agility", "Сила": "Strength", "Живучесть": "Vitality", "Интеллект": "Intelligence", "Дух": "Spirit",
  // book marks
  "II доп.": "II suppl.", "III доп.": "III suppl.",
};
/** Japanese names (races, backgrounds, abilities) for a Japanese client. Game terms only. */
const JA_NAMES = {
  "Человек": "人間", "Эльф": "エルフ", "Гном": "ドワーフ", "Таббит": "タビット", "Рунфолк": "ルーンフォーク", "Найтмар": "ナイトメア",
  "Ликант": "リカント", "Лилдракен": "リルドラケン", "Граслинг": "グラスランナー", "Мелия": "メリア", "Тиены": "ティエンス", "Лепрекон": "レプラカーン",
  "Магитек": "魔動機師", "Волшебник": "魔術師", "Проворный воин": "軽戦士", "Обычный": "一般人", "Наёмник": "傭兵", "Клирик": "神官",
  "Манипулятор": "操霊術師", "Авантюрист (с разрешения ГМ)": "冒険者（GMの許可）", "Лучник": "射手", "Мечник": "剣士", "Драчун": "拳闘士",
  "Воин": "戦士", "Культурист": "練体士", "Поэт": "詩人", "Тронутый феей": "妖精使い", "Тронутый феями": "妖精使い", "Травник": "薬師",
  "Шпион": "密偵", "Менестрель": "吟遊詩人", "Учёный": "学者", "Странник": "野伏", "Аптекарь": "薬師", "Охотник": "狩人", "Торговец": "商人",
  "Воришка": "盗賊", "Лёгкий воин": "軽戦士", "Любитель": "趣味人", "Путешественник": "旅人", "Маг": "魔法使い", "Кавалер": "騎手",
  "Магический воин": "魔法戦士",
  "Ловкость": "器用度", "Подвижность": "敏捷度", "Сила": "筋力", "Живучесть": "生命力", "Интеллект": "知力", "Дух": "精神力",
  "II доп.": "II 追加", "III доп.": "III 追加",
};
/** Russian table name → what the user sees (English or Japanese twin when the client is not Russian). */
const disp = (ru) => {
  if (lang() === "ru") return ru;
  if (isJa() && JA_NAMES[ru]) return JA_NAMES[ru];
  if (isJa() && classKey(ru)) return className(classKey(ru));
  if (EN_NAMES[ru]) return EN_NAMES[ru];
  const k = classKey(ru);
  return k ? className(k) : ru;
};
/** «Боец | Громила», «Разведчик & Фехтовальщик» → display text. */
const dispClasses = (str) => (lang() === "ru"
  ? str.replace(/\|/g, "или").replace(/&/g, "и") || "нет"
  : isJa() ? str.split(/\s*([|&])\s*/).map((t) => (t === "|" ? "または" : t === "&" ? "と" : disp(t))).join("") || "なし"
  : str.split(/\s*([|&])\s*/).map((t) => (t === "|" ? "or" : t === "&" ? "and" : disp(t))).join(" ") || "none");
const START_MONEY = 1200;
// High-level creation: [column, growth rolls, extra exp, money, reputation, abyss shards, average-growth scheme]
const HIGH = [
  ["3-4", 2, 2500, 2500, 30, 1, [1, 1, 0, 0, 0, 0]], ["4-5", 5, 7000, 6000, 80, 2, [1, 1, 1, 1, 1, 0]],
  ["5-6", 9, 13000, 14000, 150, 3, [2, 2, 2, 2, 1, 0]], ["6-7", 13, 20000, 24000, 250, 5, [3, 3, 2, 2, 2, 1]],
  ["7-8", 17, 27000, 36000, 350, 7, [4, 3, 3, 3, 2, 2]], ["8-9", 22, 37000, 54000, 500, 9, [5, 4, 4, 4, 3, 2]],
  ["9-10", 28, 47000, 80000, 700, 12, [6, 5, 5, 5, 4, 3]], ["10-11", 34, 62000, 120000, 900, 15, [7, 6, 6, 6, 5, 4]],
  ["11-12", 44, 82000, 160000, 1300, 21, [10, 9, 7, 7, 6, 5]], ["12-13", 54, 102000, 210000, 1700, 30, [12, 10, 9, 9, 8, 6]],
  ["13-14", 65, 132000, 270000, 2200, 39, [14, 13, 11, 11, 9, 7]], ["14-15", 77, 162000, 350000, 2800, 48, [17, 15, 13, 13, 11, 8]],
  ["15+ A", 90, 197000, 450000, 3500, 57, [20, 17, 15, 15, 13, 10]], ["15+ B", 100, 217000, 500000, 4000, 66, [22, 19, 17, 17, 14, 11]],
  ["15+ C", 110, 247000, 550000, 4500, 75, [25, 22, 18, 18, 15, 12]],
].map(([col, growth, exp, money, rep, abyss, avg]) => ({ col, growth, exp, money, rep, abyss, avg }));
// cumulative experience of a class level: major (A) / minor (B) classes
const EXP_A = [0, 1000, 2000, 3500, 5000, 7000, 9500, 12500, 16500, 21500, 27500, 35000, 44000, 54500, 66500, 80000];
const EXP_B = [0, 500, 1500, 2500, 4000, 5500, 7500, 10000, 13000, 17000, 22000, 28000, 35500, 44500, 55000, 67000];
const esc = (v) => foundry.utils.escapeHTML(String(v ?? ""));
const DV = () => foundry.applications.api.DialogV2;
const d6 = () => Math.floor(Math.random() * 6) + 1;
function rollDice(f) {
  const m = String(f).match(/^(\d)d(?:\+(\d+))?$/);
  if (!m) return Number(f) || 0;
  let t = Number(m[2]) || 0;
  for (let i = 0; i < Number(m[1]); i++) t += d6();
  return t;
}
// [2026-10-07] classes, race abilities and basic checks used to come only from the world
// Items directory: in a world that keeps them in the compendiums the class step was empty
// and background classes were silently dropped. The packs are loaded once per wizard run.
// [Round 95] a content pack of the system when there is one, else the starter pack of the world
const hasCyr = (s) => /[а-яё]/i.test(String(s ?? ""));
const hasJa = (s) => /[\u3040-\u30ff\u4e00-\u9faf]/.test(String(s ?? ""));
const scriptScore = (name) => {
  if (lang() === "ru") return hasCyr(name) ? 2 : hasJa(name) ? 0 : 1;
  if (isJa()) return hasJa(name) ? 2 : !hasCyr(name) ? 1 : 0;
  return !hasCyr(name) && !hasJa(name) ? 2 : 0;
};

const PACK = { skill: "classes", race: "races", check: "checks" };
const EXTRA_PACKS = {
  combatability: ["feats", "ru-combatabilities"],
  ridingtrick: ["stunts", "ru-ridingtricks"],
};
const _packDocs = {};
async function loadPackDocs() {
  await ensureStarterIndexes();
  for (const [key, kind] of Object.entries(PACK)) {
    const docs = [];
    for (const p of allStarterPacks(kind)) {
      try { docs.push(...await p.getDocuments()); } catch (_e) {}
    }
    _packDocs[key] = docs;
  }
  for (const [type, packNames] of Object.entries(EXTRA_PACKS)) {
    const docs = [];
    const matching = game.packs.filter((p) => p.documentName === "Item" && packNames.includes(p.metadata?.name));
    matching.sort((a, b) => scriptScore(b.title) - scriptScore(a.title));
    for (const p of matching) {
      try { docs.push(...await p.getDocuments()); } catch (_e) {}
    }
    _packDocs[type] = docs;
  }
}
const sourceItems = (type) => {
  const packKey = type === "skill" ? "skill" : type === "check" ? "check" : EXTRA_PACKS[type] ? type : "race";
  const world = globalThis.SW25_STARTER_ONLY ? [] : game.items.filter((i) => i.type === type);
  const all = world.concat((_packDocs[packKey] ?? []).filter((d) => d.type === type));
  if (type === "skill") {
    const best = new Map();
    for (const it of all) {
      const k = classKey(it.name) || nm(it.name);
      const prev = best.get(k);
      if (!prev || scriptScore(it.name) > scriptScore(prev.name)) best.set(k, it);
    }
    return [...best.values()];
  }
  const ordered = [...all].sort((a, b) => scriptScore(b.name) - scriptScore(a.name));
  const seen = new Set();
  const out = [];
  for (const d of ordered) {
    const key = EXTRA_PACKS[type] ? nm(d.name) : `${d.name}\0${d.folder?.name ?? ""}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(d);
  }
  return out;
};
const classList = () => sourceItems("skill").sort((a, b) =>
  scriptScore(b.name) - scriptScore(a.name) || a.name.localeCompare(b.name, lang() === "ru" ? "ru" : isJa() ? "ja" : "en")
);
const isMajor = (cls) => String(cls?.system?.exptable ?? "B").toUpperCase() === "A";
const costOf = (cls, lvl) => (isMajor(cls) ? EXP_A : EXP_B)[lvl] ?? 0;
// [Round 94] «Боец» in the table also finds a world class called "Fighter"
const findClass = (name) => classList().find((c) => sameClass(c.name, name));

/** Wizard windows: the content scrolls, the buttons stay on screen (tall tables on 1080p). */
function ensureCgStyle() {
  if (document.getElementById("sw25-chargen-style")) return;
  const st = document.createElement("style");
  st.id = "sw25-chargen-style";
  st.textContent = `.sw25-chargen .dialog-content{max-height:calc(100vh - 220px);overflow-y:auto}.sw25-chargen{max-height:calc(100vh - 20px)}`;
  document.head.appendChild(st);
}

const HB_DICE = ["1d", "1d+3", "1d+6", "2d", "2d+3", "2d+6"];
const _moduleRaces = new Map();
/** Public API for add-on modules to register custom races into the Character Creation Wizard. */
export function registerRace(def) {
  if (!def || typeof def.name !== "string" || !def.name.trim()) return false;
  const id = String(def.id || `mod_${nm(def.name)}`);
  const dice = { A: "2d", B: "2d", C: "2d", D: "2d", E: "2d", F: "2d", ...(def.dice ?? {}) };
  _moduleRaces.set(id, {
    id,
    name: def.name.trim(),
    book: def.book ?? "Module",
    impurity: Number(def.impurity) || 0,
    exp: Number(def.exp) || 3000,
    base: Array.isArray(def.base) && def.base.length === 3 ? def.base.map(Number) : null,
    dice,
    abilities: Array.isArray(def.abilities) ? def.abilities : [],
    languages: Array.isArray(def.languages) ? def.languages : [],
    banned: Array.isArray(def.banned) ? def.banned : [],
    _fromModule: true,
  });
  return true;
}
function getHomebrewRaces() {
  try {
    const raw = game.settings.get("sw25", "homebrewRaces");
    return Array.isArray(raw) ? raw.filter((r) => r && typeof r.name === "string" && r.name.trim()) : [];
  } catch {
    return [];
  }
}
function allCustomRaces() {
  return [..._moduleRaces.values(), ...getHomebrewRaces()];
}
async function saveHomebrewRaces(list) {
  await game.settings.set("sw25", "homebrewRaces", list);
}

async function stepRace() {
  ensureCgStyle();
  const users = game.user.isGM ? game.users.filter((u) => !u.isGM) : [];
  const owner = users.length ? `<div class="form-group"><label>${L2("Игрок-владелец", "Owning player")}</label><select name="owner"><option value="">${L2("— никто (потом) —", "— nobody (later) —")}</option>${users.map((u) => `<option value="${u.id}">${esc(u.name)}</option>`).join("")}</select></div>` : "";
  const hbList = allCustomRaces();
  const hbGroup = hbList.length
    ? `<optgroup label="${L2("Хоумбрю и модули", "Homebrew & modules")}">${hbList.map((r) => `<option value="hb:${esc(r.id)}">${esc(r.name)} (${esc(r.book ?? "Homebrew")})</option>`).join("")}</optgroup>`
    : "";
  const customGroup = `<optgroup label="${L2("Конструктор", "Custom")}"><option value="__homebrew__">★ ${L2("Своя раса (Homebrew)…", "Custom Race (Homebrew)…")}</option></optgroup>`;
  const officialGroup = `<optgroup label="${L2("Официальные расы", "Official races")}">${Object.entries(RACES).map(([n, r]) => `<option value="${esc(n)}">${esc(disp(n))} (${L2("книга", "book")} ${r.book})</option>`).join("")}</optgroup>`;
  return DV().prompt({
    classes: ["sw25-chargen"], window: { resizable: true, title: L2("Создание персонажа · 1/4 · имя и раса", "Character creation · 1/4 · name and race") },
    content: `<form><div class="form-group"><label>${L2("Имя", "Name")}</label><input type="text" name="name" value="${L2("Новый авантюрист", "New Adventurer")}" autofocus></div>
      <div class="form-group"><label>${L2("Создание", "Creation")}</label><select name="hl"><option value="">${L2("Обычное (1–2 уровень, 1200 G)", "Normal (levels 1–2, 1200 G)")}</option>${HIGH.map((h, i) => `<option value="${i}">${L2(`Высокий уровень: ${h.col}`, `High level: ${h.col}`)} · +${h.exp} ${L2("опыта", "exp")} · ${h.money} G</option>`).join("")}</select></div>
      <div class="form-group"><label>${L2("Раса", "Race")}</label><select name="race">${officialGroup}${hbGroup}${customGroup}</select></div>${owner}</form>`,
    ok: { label: L2("Дальше", "Next"), callback: (ev, btn) => ({ name: btn.form.elements.name.value.trim() || L2("Новый авантюрист", "New Adventurer"), race: btn.form.elements.race.value, owner: btn.form.elements.owner?.value || "", high: btn.form.elements.hl.value === "" ? null : HIGH[Number(btn.form.elements.hl.value)] }) },
    rejectClose: false,
  });
}

async function stepHomebrewRace() {
  ensureCgStyle();
  const norm = (x) => String(x ?? "").toLowerCase().replace(/ё/g, "е").trim();
  const abPool = sourceItems("raceability").sort((a, b) => a.name.localeCompare(b.name));
  const lgPool = sourceItems("language").sort((a, b) => a.name.localeCompare(b.name));
  const keyOf = (it) => it.uuid ?? it.id;
  const isTradeCommon = (it) => /trade\s*common|торгов\w*\s*общ|交易共通/i.test(it.name);

  const renderAbRows = (pool) => pool.map((it) => {
    const src = it.folder?.name ? ` <small style="opacity:.7">(${esc(it.folder.name)})</small>` : "";
    return `<label data-n="${esc(norm(it.name + " " + (it.folder?.name ?? "")))}" style="display:block;margin:2px 0"><input type="checkbox" name="hbAb" value="${esc(keyOf(it))}"> <b>${esc(it.name)}</b>${src}</label>`;
  }).join("") || `<p style="opacity:.7">${L2("В мире и компендиумах пока нет расовых способностей.", "No racial abilities found in world or compendiums.")}</p>`;

  const lgRows = lgPool.map((it) => {
    const chk = isTradeCommon(it) ? " checked" : "";
    return `<label data-n="${esc(norm(it.name))}" style="display:inline-block;width:48%;margin:2px 0"><input type="checkbox" name="hbLg" value="${esc(keyOf(it))}"${chk}> ${esc(it.name)}</label>`;
  }).join("") || `<p style="opacity:.7">${L2("Языки не найдены.", "No languages found.")}</p>`;

  const diceSelects = AB.map(([, L, , label]) => `
    <div style="display:flex;flex-direction:column;gap:2px">
      <small><b>${esc(disp(label))}</b> (${L})</small>
      <select name="hbDice${L}">${HB_DICE.map((d) => `<option value="${d}" ${d === "2d" ? "selected" : ""}>${d}</option>`).join("")}</select>
    </div>`).join("");

  const saved = getHomebrewRaces();
  const savedHtml = game.user.isGM && saved.length
    ? `<div class="sw25-hb-saved" style="margin-bottom:8px;padding:6px 8px;border:1px solid #8884;border-radius:6px">
        <small><b>${L2("Сохранённые ХБ-расы мира:", "Saved world homebrew races:")}</b></small>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:4px">
          ${saved.map((r) => `<span class="sw25-hb-chip" data-id="${esc(r.id)}" style="display:inline-flex;align-items:center;gap:4px;padding:2px 6px;border-radius:4px;background:#8882;font-size:.85em">${esc(r.name)} <a class="sw25-hb-del" data-id="${esc(r.id)}" title="${L2("Удалить из мира", "Delete from world")}" style="cursor:pointer;color:#c33">×</a></span>`).join("")}
        </div>
      </div>`
    : "";

  const newAbBtn = game.user.isGM
    ? `<button type="button" class="sw25-hb-newab" style="width:auto;padding:2px 8px;font-size:.85em"><i class="fa-solid fa-plus"></i> ${L2("Собрать новую в конструкторе", "Build new in constructor")}</button>`
    : "";

  const saveRow = game.user.isGM
    ? `<label style="display:flex;align-items:center;gap:6px;margin-top:8px"><input type="checkbox" name="hbSave"> <b>${L2("Сохранить эту расу в мир для всех игроков", "Save this race to the world for all players")}</b></label>`
    : "";

  const res = await DV().wait({
    classes: ["sw25-chargen"],
    window: { resizable: true, title: L2("Своя раса (Homebrew)", "Custom Race (Homebrew)") },
    position: { width: 660 },
    content: `<div class="sw25-hb">
      ${savedHtml}
      <div style="display:grid;grid-template-columns:2fr 1fr 1fr;gap:8px;margin-bottom:8px">
        <div><label><b>${L2("Название расы", "Race name")}</b></label><input type="text" name="hbName" value="${L2("Своя раса", "Custom Race")}" style="width:100%"></div>
        <div><label><b>${L2("Скверна", "Soulscars")}</b></label><input type="number" name="hbImp" min="0" max="5" value="0" style="width:100%"></div>
        <div><label><b>${L2("Стартовый опыт", "Starting XP")}</b></label><input type="number" name="hbExp" min="0" step="500" value="3000" style="width:100%"></div>
      </div>
      <div style="margin-bottom:8px;padding:6px 8px;border:1px solid #8884;border-radius:6px">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px">
          <b>${L2("Основа (Умение / Тело / Разум)", "Base (Skill / Body / Mind)")}</b>
          <label style="display:inline-flex;align-items:center;gap:4px;font-size:.9em"><input type="checkbox" name="hbRollBase"> ${L2("Бросить 2d / 2d / 2d", "Roll 2d / 2d / 2d")}</label>
        </div>
        <div class="sw25-hb-base" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">
          <div><small>${L2("Умение", "Skill")}</small><input type="number" name="hbBase0" min="0" max="30" value="7" style="width:100%"></div>
          <div><small>${L2("Тело", "Body")}</small><input type="number" name="hbBase1" min="0" max="30" value="7" style="width:100%"></div>
          <div><small>${L2("Разум", "Mind")}</small><input type="number" name="hbBase2" min="0" max="30" value="7" style="width:100%"></div>
        </div>
      </div>
      <div style="margin-bottom:8px">
        <b>${L2("Кубы характеристик (A–F)", "Ability dice (A–F)")}</b>
        <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin-top:4px">${diceSelects}</div>
      </div>
      <div style="margin-bottom:8px">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px">
          <b>${L2("Расовые способности (из пула мира и компендиумов)", "Racial abilities (world & compendium pool)")}</b>
          ${newAbBtn}
        </div>
        <input type="search" class="sw25-hb-ab-q" placeholder="${L2("Поиск способности…", "Search ability…")}" style="width:100%;margin-bottom:4px">
        <div class="sw25-hb-ab-list" style="max-height:170px;overflow:auto;padding:4px 6px;border:1px solid #8884;border-radius:4px">${renderAbRows(abPool)}</div>
      </div>
      <div>
        <b>${L2("Стартовые языки", "Starting languages")}</b>
        <div class="sw25-hb-lg-list" style="max-height:105px;overflow:auto;padding:4px 6px;border:1px solid #8884;border-radius:4px;margin-top:4px">${lgRows}</div>
      </div>
      ${saveRow}
    </div>`,
    buttons: [
      {
        action: "ok",
        label: L2("Дальше", "Next"),
        default: true,
        callback: (ev, btn) => {
          const f = btn.form;
          const name = f.elements.hbName?.value?.trim() || L2("Своя раса", "Custom Race");
          const impurity = Math.max(0, Math.min(5, Math.floor(Number(f.elements.hbImp?.value) || 0)));
          const exp = Math.max(0, Math.floor(Number(f.elements.hbExp?.value) || 3000));
          const rollBase = Boolean(f.elements.hbRollBase?.checked);
          const base = rollBase ? null : [0, 1, 2].map((i) => Math.max(0, Math.floor(Number(f.elements[`hbBase${i}`]?.value) || 0)));
          const dice = Object.fromEntries(AB.map(([, L]) => [L, f.elements[`hbDice${L}`]?.value || "2d"]));
          const abKeys = [...f.querySelectorAll('input[name="hbAb"]:checked')].map((c) => c.value);
          const lgKeys = [...f.querySelectorAll('input[name="hbLg"]:checked')].map((c) => c.value);
          const saveToWorld = Boolean(f.elements.hbSave?.checked);
          return { name, impurity, exp, base, dice, abKeys, lgKeys, saveToWorld };
        },
      },
    ],
    render: (ev, dlg) => {
      const root = dlg?.element ?? ev?.target?.element;
      if (!root) return;
      const rollBox = root.querySelector('input[name="hbRollBase"]');
      const baseWrap = root.querySelector(".sw25-hb-base");
      const syncBase = () => {
        if (!baseWrap) return;
        const off = Boolean(rollBox?.checked);
        baseWrap.style.opacity = off ? "0.45" : "1";
        for (const inp of baseWrap.querySelectorAll("input")) inp.disabled = off;
      };
      rollBox?.addEventListener("change", syncBase);
      syncBase();

      const abQ = root.querySelector(".sw25-hb-ab-q");
      abQ?.addEventListener("input", () => {
        const s = norm(abQ.value);
        for (const l of root.querySelectorAll(".sw25-hb-ab-list label")) {
          l.style.display = !s || (l.dataset.n || "").includes(s) ? "block" : "none";
        }
      });

      root.querySelector(".sw25-hb-newab")?.addEventListener("click", () => {
        import("./feats.mjs").then((m) => m.openFeatBuilder("race"));
      });

      for (const del of root.querySelectorAll(".sw25-hb-del")) {
        del.addEventListener("click", async (e) => {
          e.preventDefault();
          const id = del.dataset.id;
          const next = getHomebrewRaces().filter((r) => r.id !== id);
          await saveHomebrewRaces(next);
          del.closest(".sw25-hb-chip")?.remove();
          ui.notifications.info(L2("ХБ-раса удалена из мира.", "Homebrew race removed from the world."));
        });
      }
    },
    rejectClose: false,
  }).catch(() => null);

  if (!res || res === "ok") return null;
  const freshAbPool = sourceItems("raceability");
  const abItems = res.abKeys.map((k) => freshAbPool.find((i) => keyOf(i) === k)).filter(Boolean);
  const lgItems = res.lgKeys.map((k) => lgPool.find((i) => keyOf(i) === k)).filter(Boolean);

  const hb = {
    id: `hb_${Date.now().toString(36)}`,
    name: res.name,
    impurity: res.impurity,
    exp: res.exp,
    base: res.base,
    dice: res.dice,
    abilities: abItems.map((i) => i.name),
    languages: lgItems.map((i) => i.name),
    _abItems: abItems,
    _lgItems: lgItems,
  };

  if (res.saveToWorld && game.user.isGM) {
    const clean = { id: hb.id, name: hb.name, impurity: hb.impurity, exp: hb.exp, base: hb.base, dice: hb.dice, abilities: hb.abilities, languages: hb.languages };
    const list = getHomebrewRaces().filter((r) => norm(r.name) !== norm(hb.name));
    list.push(clean);
    await saveHomebrewRaces(list);
    ui.notifications.info(L2(`Раса «${hb.name}» сохранена в мир и доступна всем игрокам.`, `Race “${hb.name}” saved to the world for all players.`));
  }
  return hb;
}

const SUBRACES = {
  "Эльф": [
    { label: "Standard Elf", sub: "Elf" },
    { label: "Snow Elf", sub: "Snow Elve" },
    { label: "Mist Elf", sub: "Mist Elve" },
  ],
  "Рунфолк": [
    { label: "Normal Runefolk", sub: "Normal Runefolk" },
    { label: "Guardian Type Runefolk", sub: "Guardian Type Runefolk" },
    { label: "Combat Type Runefolk", sub: "Combat Type Runefolk" },
  ],
  "Таббит": [
    { label: "Standard Tabbit", sub: null },
    { label: "Pico Tabbit (Dex/Agi +3, Str/Vit -3)", sub: "Pico Tabbit" },
    { label: "Lupus Tabbit (Agi/Str +3, Int/Mnd -3)", sub: "Lupus Tabbit" },
  ],
  "Лилдракен": [
    { label: "Standard Lildraken", sub: "Lildraken" },
    { label: "Small-Winged Lildraken", sub: "Small-Winged Lildraken" },
    { label: "Hairy Lildraken", sub: "Hairy Lildraken" },
  ],
  "Ликант": [
    { label: "Standard Lykant", sub: "Lykant" },
    { label: "Large Herbivore Lykant", sub: "Large Herbivore Lykant" },
    { label: "Small Herbivore Lykant", sub: "Small Herbivore Lykant" },
  ],
  "Мелия": [
    { label: "Standard Meria", sub: "Meria" },
    { label: "Carnivorous Meria", sub: "Carnivorous Meria" },
    { label: "Fungi Meria", sub: "Fungi Meria" },
  ],
  "Тиены": [
    { label: "Standard Tiens", sub: "Tien" },
    { label: "Tech Tiens", sub: "Tech Tien" },
    { label: "Daemonic Tiens", sub: "Daemonic Tien" },
  ],
  "Лепрекон": [
    { label: "Standard Leprechaun", sub: "Leprechaun" },
    { label: "Leprechaun Nomad", sub: "Leprechaun Nomad" },
    { label: "Leprechaun Explorer", sub: "Leprechaun Explorer" },
  ],
  "Найтмар": [
    { label: "Human parentage (languages)", langFrom: "Human" },
    { label: "Elf parentage (languages)", langFrom: "Elf" },
    { label: "Dwarf parentage (languages)", langFrom: "Dwarf" },
    { label: "Lildraken parentage (languages)", langFrom: "Lildraken" },
  ],
  "Sentian": [
    { label: "First Sword, Lumiere (Humanoid)", sub: "Sentians of the First Sword, Lumiere", dice: { A: "1d", B: "2d", C: "1d", D: "2d", E: "2d", F: "2d" }, impurity: 0 },
    { label: "Second Sword, Ignis (Barbarous, Soulscars 3)", sub: "Sentians of the Second Sword, Ignis", dice: { A: "1d", B: "2d", C: "2d", D: "1d+6", E: "2d", F: "2d" }, impurity: 3, skipLang: "trade common" },
    { label: "Third Sword, Cardia (Humanoid)", sub: "Sentians of the Third Sword, Cardia", dice: { A: "1d", B: "2d", C: "1d", D: "1d", E: "1d+6", F: "1d+6" }, impurity: 0 },
  ],
  "Weakling": [
    { label: "Garuda Weakling (Agility +3)", sub: "Garuda Weakling Racial Abilities" },
    { label: "Tannoz Weakling (Spirit +3)", sub: "Tannoz Weakling Racial Abilities" },
    { label: "Basilisk Weakling (Intelligence +3)", sub: "Basilisk Weakling Racial Abilities" },
    { label: "Minotaur Weakling (Strength +3)", sub: "Minotaur Weakling Racial Abilities" },
    { label: "Merman Weakling (Spirit +3, SW2.0)", sub: "Merman Weakling Racial Abilities" },
  ],
  "Abyssborn": [
    { label: "Abyssal Body", sub: "Abyssal Bastard", onlyItem: "Abyssal Body" },
    { label: "Abyssal Arm", sub: "Abyssal Bastard", onlyItem: "Abyssal Arm" },
    { label: "Abyssal Eye", sub: "Abyssal Bastard", onlyItem: "Abyssal Eye" },
  ],
};

async function stepSubrace(raceName) {
  const opts = SUBRACES[raceName];
  if (!opts?.length) return null;
  const idx = await DV().prompt({
    classes: ["sw25-chargen"],
    window: { resizable: true, title: L2(`Подвид / вариант (${disp(raceName)})`, `Variant / Lineage (${disp(raceName)})`) },
    content: `<form><div class="form-group"><label>${L2("Вариант", "Variant")}</label><select name="sub">${opts.map((o, i) => `<option value="${i}">${esc(o.label)}</option>`).join("")}</select></div></form>`,
    ok: { label: L2("Дальше", "Next"), callback: (ev, btn) => Number(btn.form.elements.sub.value) },
    rejectClose: false,
  }).catch(() => null);
  if (idx === null || idx === undefined || Number.isNaN(idx)) return undefined;
  return opts[idx] ?? opts[0];
}

async function stepBirth(raceName) {
  const r = RACES[raceName];
  const row = (b, i) => `<tr><td><input type="radio" name="birth" value="${i}" ${i === 0 ? "checked" : ""}></td><td>${esc(b.roll)}</td><td><b>${esc(disp(b.name))}</b></td><td>${esc(dispClasses(b.classes))}</td><td>${b.base ? b.base.join(" / ") : "2d / 2d / 2d"}</td><td>${b.exp}</td><td>${esc(disp(b.book))}</td></tr>`;
  const pick = await DV().wait({
    classes: ["sw25-chargen"], window: { resizable: true, title: L2(`Создание персонажа · 2/4 · предыстория (${raceName})`, `Character creation · 2/4 · background (${disp(raceName)})`) },
    position: { width: 640 },
    content: `<form><table style="font-size:.9em"><tr><th></th><th>2d</th><th>${L2("Предыстория", "Background")}</th><th>${L2("Начальные классы", "Starting classes")}</th><th>${L2("Умение / Тело / Разум", "Skill / Body / Mind")}</th><th>${L2("Опыт", "Experience")}</th><th>${L2("Книга", "Book")}</th></tr>${r.births.map(row).join("")}</table>
      <p style="font-size:.85em">${L2("Предыстория даёт начальные классы 1 уровня и основу характеристик. «Опыт» — сколько останется на другие классы.", "The background gives level 1 starting classes and the base ability values. “Experience” is what is left for other classes.")}</p></form>`,
    buttons: [
      { action: "pick", label: L2("Выбрать отмеченную", "Use the selected one"), default: true, callback: (ev, btn) => Number(btn.form.elements.birth.value) },
      { action: "roll", label: L2("Бросить 2d (основная таблица)", "Roll 2d (main table)"), icon: "fa-solid fa-dice", callback: () => "roll" },
    ],
    rejectClose: false,
  }).catch(() => null);
  if (pick === null || pick === undefined) return null;
  let birth;
  let rolled = null;
  if (pick === "roll") {
    rolled = d6() + d6();
    const main = r.births.filter((b) => b.book === r.births[0].book && /\d/.test(b.roll));
    birth = main.find((b) => { const [lo, hi] = b.roll.split("-").map(Number); return rolled >= lo && rolled <= (hi || lo); }) ?? main[0] ?? r.births[0];
    ui.notifications.info(L2(`Предыстория: выпало ${rolled} — ${birth.name}.`, `Background: rolled ${rolled} — ${disp(birth.name)}.`));
  } else birth = r.births[pick];
  // «A или B»: choose one
  let classes = birth.classes ? birth.classes.split("&").map((c) => c.trim()) : [];
  if (birth.classes.includes("|")) {
    const opts = birth.classes.split("|").map((c) => c.trim());
    const one = await DV().wait({
      classes: ["sw25-chargen"], window: { resizable: true, title: L2(`${birth.name}: какой класс?`, `${disp(birth.name)}: which class?`) },
      content: `<p>${L2("Предыстория даёт один из классов на выбор.", "The background gives one of these classes — your choice.")}</p>`,
      buttons: opts.map((c, i) => ({ action: c, label: disp(c), default: i === 0 })),
      rejectClose: false,
    }).catch(() => null);
    if (!one) return null;
    classes = [one];
  }
  const base = birth.base ?? [d6() + d6(), d6() + d6(), d6() + d6()];
  return { birth, classes, base, rolled };
}

async function stepAbilities(raceName, base, diceOverride = null) {
  const dice = diceOverride ?? RACES[raceName].dice;
  for (;;) {
    const sets = [0, 1, 2].map(() => Object.fromEntries(AB.map(([, L]) => [L, rollDice(dice[L])])));
    const total = (s) => AB.reduce((a, [, L, g]) => a + base[g] + s[L], 0);
    const head = `<tr><th></th>${AB.map(([, L, , n]) => `<th>${disp(n)}<br><small>${L}: ${dice[L]}</small></th>`).join("")}<th>${L2("Сумма", "Total")}</th></tr>`;
    const row = (s, i) => `<tr><td><b>${L2("Набор", "Set")} ${i + 1}</b></td>${AB.map(([, L, g]) => `<td style="text-align:center">${base[g] + s[L]} <small>(${base[g]}+${s[L]})</small></td>`).join("")}<td style="text-align:center"><b>${total(s)}</b></td></tr>`;
    const pick = await DV().wait({
      classes: ["sw25-chargen"], window: { resizable: true, title: L2("Создание персонажа · 3/4 · характеристики", "Character creation · 3/4 · abilities") },
      position: { width: 620 },
      content: `<table style="font-size:.9em">${head}${sets.map(row).join("")}</table><p style="font-size:.85em">${L2(`Основа: Умение ${base[0]}, Тело ${base[1]}, Разум ${base[2]}. Книга советует бросить три раза и выбрать один набор. Модификатор = значение / 6 (вниз).`, `Base: Skill ${base[0]}, Body ${base[1]}, Mind ${base[2]}. The book suggests rolling three times and picking one set. Modifier = value / 6 (rounded down).`)}</p>`,
      buttons: [...sets.map((s, i) => ({ action: String(i), label: L2(`Набор ${i + 1}`, `Set ${i + 1}`), default: i === 0 })), { action: "re", label: L2("Перебросить", "Reroll"), icon: "fa-solid fa-dice" }],
      rejectClose: false,
    }).catch(() => null);
    if (pick === null || pick === undefined) return null;
    if (pick !== "re") return sets[Number(pick)];
  }
}

/** High level: the growth rolls, spread over the six abilities (average-table scheme as a start). */
async function stepGrowth(high, base, dice) {
  const vals = AB.map(([k, L, g]) => ({ k, v: base[g] + dice[L] }));
  const order = [...vals].sort((a, b) => b.v - a.v).map((x) => x.k);
  const start = Object.fromEntries(order.map((k, i) => [k, high.avg[i] ?? 0]));
  for (;;) {
    const rows = AB.map(([k, L, g, n]) => `<tr><td>${esc(disp(n))}</td><td style="text-align:center">${base[g] + dice[L]}</td><td><input type="number" name="g-${k}" min="0" value="${start[k]}" style="width:5em"></td></tr>`).join("");
    const res = await DV().wait({
      classes: ["sw25-chargen"], window: { resizable: true, title: L2(`Создание персонажа · рост характеристик (${high.col})`, `Character creation · ability growth (${high.col})`) },
      content: `<p>${L2(`Распределите ${high.growth} роста по характеристикам. Предложена «таблица среднего роста» книги: больше всего — самой высокой.`, `Spread ${high.growth} growths over the abilities. The book's “average growth” scheme is filled in: most to the highest one.`)}</p><table><tr><th></th><th>${L2("Сейчас", "Now")}</th><th>${L2("Рост", "Growth")}</th></tr>${rows}</table>`,
      buttons: [{ action: "ok", label: L2("Дальше", "Next"), default: true, callback: (ev, btn) => Object.fromEntries(AB.map(([k]) => [k, Math.max(0, Math.floor(Number(btn.form.elements[`g-${k}`].value) || 0))])) }],
      rejectClose: false,
    }).catch(() => null);
    if (!res || res === "ok") return null;
    const sum = Object.values(res).reduce((a, b) => a + b, 0);
    if (sum !== high.growth) { ui.notifications.warn(L2(`Распределено ${sum} из ${high.growth}.`, `${sum} of ${high.growth} spread.`)); Object.assign(start, res); continue; }
    return res;
  }
}

/** Combat feat slots: one on each odd adventurer level. */
const slotsFor = (lv) => Math.max(1, Math.ceil(Math.max(1, lv) / 2));
/** Combat feats the world has (made in the talent constructor or imported); auto-granted ones are skipped. */
async function stepFeats(advLv) {
  const slots = slotsFor(advLv);
  const pool = sourceItems("combatability").filter((i) => i.system?.condtype !== "learn").sort((a, b) => a.name.localeCompare(b.name));
  return pickFromWorld(pool, slots,
    L2(`Создание персонажа · боевые таланты (${slots})`, `Character creation · combat feats (${slots})`),
    L2(`Слотов: ${slots} (по одному на 1, 3, 5… уровне авантюриста). Условия получения проверьте по книге. Автоматические таланты классов добавятся сами.`, `Slots: ${slots} (one on adventurer level 1, 3, 5…). Check the requirements in the book. Automatic class feats are added by themselves.`));
}
/** [ru.12.1] Riding stunts: one per Rider level, from the world's Items or compendiums. */
async function stepStunts(riderLv) {
  if (riderLv < 1) return [];
  const pool = sourceItems("ridingtrick").sort((a, b) => a.name.localeCompare(b.name));
  return pickFromWorld(pool, riderLv,
    L2(`Создание персонажа · трюки верховой езды (${riderLv})`, `Character creation · riding stunts (${riderLv})`),
    L2(`Трюков: ${riderLv} (по одному на уровень Всадника). Требования по уровню и предыдущим трюкам проверьте по книге.`, `Stunts: ${riderLv} (one per Rider level). Check the level and prerequisite stunts in the book.`));
}
async function pickFromWorld(pool, slots, title, note) {
  if (!pool.length) return [];
  const keyOf = (f) => f.uuid ?? f.id;
  const rows = pool.map((f) => `<label data-n="${esc(f.name.toLowerCase())}" style="display:block;margin:2px 0"><input type="checkbox" value="${esc(keyOf(f))}"> <b>${esc(f.name)}</b>${f.system?.overview ? ` <small>— ${esc(String(f.system.overview).slice(0, 140))}</small>` : ""}</label>`).join("");
  const res = await DV().wait({
    classes: ["sw25-chargen"], window: { resizable: true, title },
    position: { width: 560 },
    content: `<div class="sw25-cg-feats"><p>${note}</p><input type="search" class="sw25-cg-q" placeholder="${L2("Поиск…", "Search…")}" style="width:100%;margin-bottom:6px"><div style="max-height:360px;overflow:auto">${rows}</div></div>`,
    buttons: [
      { action: "ok", label: L2("Дальше", "Next"), default: true, callback: (ev, btn) => [...btn.form.querySelectorAll(".sw25-cg-feats input[type=checkbox]:checked")].map((c) => c.value) },
      { action: "skip", label: L2("Пропустить", "Skip"), callback: () => [] },
    ],
    render: (ev, dlg) => {
      const root = dlg?.element ?? ev?.target?.element;
      const boxes = [...(root?.querySelectorAll?.(".sw25-cg-feats input[type=checkbox]") ?? [])];
      boxes.forEach((b) => b.addEventListener("change", () => { const n = boxes.filter((x) => x.checked).length; boxes.forEach((x) => { if (!x.checked) x.disabled = n >= slots; }); }));
      const q = root?.querySelector?.(".sw25-cg-q");
      q?.addEventListener("input", () => {
        const s = q.value.trim().toLowerCase();
        for (const l of root.querySelectorAll(".sw25-cg-feats label")) l.style.display = !s || (l.dataset.n || "").includes(s) ? "block" : "none";
      });
    },
    rejectClose: false,
  }).catch(() => null);
  if (res === null || res === undefined) return null;
  return (Array.isArray(res) ? res : []).slice(0, slots).map((k) => pool.find((f) => keyOf(f) === k)).filter(Boolean);
}

// classes a race cannot take: Tabbits and Runefolk cannot be Priests⁠​‌‌‌​​‌‌​‌‌‌​‌‌‌​​‌‌​​‌​​​‌‌​‌​‌​‌‌‌​​‌​​‌‌‌​‌​‌​​‌​‌‌​‌​‌‌​​‌‌​​‌‌​​​‌‌​​‌‌​​​​​​‌‌‌​​​​‌‌​​‌‌​​​‌‌​‌‌​​​‌​‌‌​‌​‌‌​​​‌​⁠
const RACE_BANS = {
  "Таббит": ["priest"],
  "Рунфолк": ["priest", "fairytamer", "druid"],
  "Fey": ["priest", "magitech"],
  "Fluorite": ["enhancer"],
  "Centaur": ["grappler"],
  "Vulcan": ["priest"],
};
async function stepClasses(birthInfo, raceName, high = null, extraBanned = []) {
  const banned = [...(RACE_BANS[raceName] ?? []), ...(Array.isArray(extraBanned) ? extraBanned : [])];
  const free = new Set(birthInfo.classes.map((n) => findClass(n)?.id).filter(Boolean));
  // [ru.12.1] the background's classes on top
  const list = classList().filter((c) => !banned.includes(classKey(c.name))).sort((a, b) => Number(free.has(b.id)) - Number(free.has(a.id)));
  const budget = birthInfo.birth.exp + (high?.exp ?? 0);
  const maxLv = high ? 15 : 2;
  const spent = (levels) => list.reduce((a, c) => a + Math.max(0, costOf(c, levels[c.id] ?? 0) - (free.has(c.id) ? costOf(c, 1) : 0)), 0);
  const rows = list.map((c) => {
    const min = free.has(c.id) ? 1 : 0;
    return `<tr><td>${esc(c.name)}${free.has(c.id) ? L2(" <small>(предыстория)</small>", " <small>(background)</small>") : ""}</td><td>${isMajor(c) ? L2("основной (A)", "major (A)") : L2("малый (B)", "minor (B)")}</td>
      <td><select name="lv-${c.id}" class="sw25-cg-lv">${Array.from({ length: maxLv + 1 }, (_, l) => l).filter((l) => l >= min).map((l) => `<option value="${l}" ${l === min ? "selected" : ""}>${l}</option>`).join("")}</select></td></tr>`;
  }).join("");
  const read = (form) => Object.fromEntries(list.map((c) => [c.id, Number(form.elements[`lv-${c.id}`].value) || 0]));
  const bind = (root) => {
    // DialogV2 has its own <form>: a nested one would be dropped by the browser, so this is a <div>
    const box = root?.querySelector?.(".sw25-cg");
    const form = box?.closest("form");
    if (!box || !form || box.dataset.bound) return;
    box.dataset.bound = "1";
    const upd = () => {
      const left = budget - spent(read(form));
      const el = box.querySelector(".sw25-cg-left");
      el.textContent = left;
      el.style.color = left < 0 ? "#b00" : "";
    };
    box.addEventListener("change", upd);
    upd();
  };
  for (;;) {
    const hook = Hooks.on("renderDialogV2", (app, el) => bind(el));
    const levels = await DV().wait({
      classes: ["sw25-chargen"], window: { resizable: true, title: L2("Создание персонажа · 4/4 · классы", "Character creation · 4/4 · classes") },
      position: { width: 520 },
      content: `<div class="sw25-cg"><p>${high ? L2(`Свободный опыт: <b class="sw25-cg-left">${budget}</b> из ${budget} (предыстория + ${high.exp}). Главный класс — около среднего уровня ${high.col}; Разведчик, Мудрец, Рейнджер — не ниже чем на 2 уровня меньше. Остаток опыта сохранится.`, `Free experience: <b class="sw25-cg-left">${budget}</b> of ${budget} (background + ${high.exp}). Main class around the average level ${high.col}; Scout, Sage, Ranger no more than 2 levels lower. Unspent experience is kept.`) : L2(`Свободный опыт: <b class="sw25-cg-left">${budget}</b> из ${budget}. При создании ни один класс не выше 2 уровня; остаток опыта сохранится.`, `Free experience: <b class="sw25-cg-left">${budget}</b> of ${budget}. No class may start above level 2; unspent experience is kept.`)}</p>
        <div style="max-height:420px;overflow:auto"><table style="font-size:.9em"><tr><th>${L2("Класс", "Class")}</th><th>${L2("Таблица опыта", "Exp table")}</th><th>${L2("Уровень", "Level")}</th></tr>${rows}</table></div></div>`,
      buttons: [{ action: "ok", label: L2("Создать персонажа", "Create character"), default: true, callback: (ev, btn) => read(btn.form) }],
      render: (ev, dlg) => bind(dlg?.element ?? ev?.target),
      rejectClose: false,
    }).catch(() => null);
    Hooks.off("renderDialogV2", hook);
    if (!levels || levels === "ok") return null;
    const left = budget - spent(levels);
    if (left < 0) { ui.notifications.warn(L2(`Не хватает опыта: перерасход ${-left}. Уберите уровень.`, `Not enough experience: ${-left} over budget. Remove a level.`)); continue; }
    return { levels, left };
  }
}

export async function openCharacterWizard() {
  if (!game.user.can("ACTOR_CREATE")) return ui.notifications.warn(L2("У вас нет права создавать персонажей — попросите ГМа запустить мастер и назначить вас владельцем.", "You are not allowed to create characters — ask the GM to run the wizard and make you the owner."));
  await loadPackDocs();
  const s1 = await stepRace();
  if (!s1) return null;
  let hb = null;
  if (s1.race === "__homebrew__") {
    hb = await stepHomebrewRace();
    if (!hb) return null;
  } else if (s1.race.startsWith("hb:")) {
    hb = allCustomRaces().find((r) => r.id === s1.race.slice(3)) ?? null;
    if (!hb) return null;
  }
  const raceName = hb ? hb.name : s1.race;
  const raceLabel = hb ? hb.name : disp(s1.race);
  let sub = null;
  if (!hb && SUBRACES[s1.race]) {
    sub = await stepSubrace(s1.race);
    if (sub === undefined) return null;
  }
  const s2 = hb
    ? {
        birth: { name: L2("Своя раса", "Homebrew"), exp: Number(hb.exp) || 3000, classes: "" },
        classes: [],
        base: Array.isArray(hb.base) && hb.base.length === 3 ? hb.base : [d6() + d6(), d6() + d6(), d6() + d6()],
        rolled: null,
      }
    : await stepBirth(s1.race);
  if (!s2) return null;
  const dice = await stepAbilities(raceName, s2.base, hb ? hb.dice : sub?.dice);
  if (!dice) return null;
  const growth = s1.high ? await stepGrowth(s1.high, s2.base, dice) : {};
  if (!growth) return null;
  const s4 = await stepClasses(s2, raceName, s1.high, hb?.banned);
  if (!s4) return null;
  const advLv = Math.max(0, ...Object.values(s4.levels));
  const feats = await stepFeats(advLv);
  if (!feats) return null;
  const riderLv = Math.max(0, ...classList().filter((c) => classKey(c.name) === "rider").map((c) => s4.levels[c.id] ?? 0));
  const stunts = await stepStunts(riderLv);
  if (!stunts) return null;
  const money = s1.high ? s1.high.money : START_MONEY;

  const abilities = Object.fromEntries(AB.map(([k, L, g]) => [k, { racevalue: s2.base[g], valuebase: dice[L], basename: L, ...(growth[k] ? { valuegrowth: growth[k] } : {}) }]));
  const ownership = { default: 0 };
  if (s1.owner) ownership[s1.owner] = CONST.DOCUMENT_OWNERSHIP_LEVELS.OWNER;
  // [2026-10-07] a player running the wizard must own the new actor, or the next steps (items, HP) fail
  if (!game.user.isGM) ownership[game.user.id] = CONST.DOCUMENT_OWNERSHIP_LEVELS.OWNER;
  const imp = hb ? (Number(hb.impurity) || 0) : (sub?.impurity ?? RACES[s1.race]?.impurity ?? (s1.race === "Найтмар" ? 1 : 0));
  const actor = await Actor.create({
    name: s1.name, type: "character", ownership,
    system: { race: raceLabel, money, abilities, attributes: { born: disp(s2.birth.name), totalexp: (Number(s2.birth.exp) || 3000) + (s1.high?.exp ?? 0), ...(s1.high ? { honer: { rank: "-", value: s1.high.rep } } : {}), ...(imp ? { impurity: imp } : {}) } },
    flags: { sw25: { chargen: { race: raceName, homebrew: Boolean(hb), subrace: sub?.label ?? null, birth: s2.birth.name, base: s2.base, dice } } },
  });
  const copy = (it, patch = {}) => { const o = it.toObject(); delete o._id; delete o.folder; return foundry.utils.mergeObject(o, patch); };
  const items = [];
  for (const c of classList()) { const lv = s4.levels[c.id] ?? 0; if (lv > 0) items.push(copy(c, { system: { skilllevel: lv } })); }
  for (const f of feats) items.push(copy(f));
  for (const f of stunts) items.push(copy(f));
  const norm = (x) => String(x ?? "").toLowerCase().replace(/ё/g, "е");
  const TOP_CATS = new Set(["humanoid races", "rare humanoid races", "barbarous pc races"]);
  const raceTargets = new Set([norm(s1.race), norm(EN_NAMES[s1.race]), norm(JA_NAMES[s1.race])].filter(Boolean));
  const isTopRaceFolder = (f) => !!f && raceTargets.has(norm(f.name)) && (!f.folder || TOP_CATS.has(norm(f.folder.name)));
  const pickRaceItems = (type) => {
    const all = sourceItems(type);
    let list;
    if (type === "language" && sub?.langFrom) {
      const lt = norm(sub.langFrom);
      list = all.filter((i) => norm(i.folder?.name) === lt && (!i.folder?.folder || TOP_CATS.has(norm(i.folder.folder.name))));
    } else {
      const topItems = all.filter((i) => isTopRaceFolder(i.folder) && !(sub?.onlyItem && type === "raceability" && norm(i.name) === "abyssal bastard"));
      const subItems = sub?.sub
        ? all.filter((i) => norm(i.folder?.name) === norm(sub.sub) && (!i.folder?.folder || raceTargets.has(norm(i.folder.folder.name))) && (!sub.onlyItem || type !== "raceability" || norm(i.name) === norm(sub.onlyItem)))
        : [];
      list = topItems.concat(subItems);
      if (type === "language" && sub?.skipLang) {
        list = list.filter((i) => norm(i.name) !== norm(sub.skipLang));
      }
    }
    const pref = list.filter((i) => scriptScore(i.name) >= 2);
    const chosen = pref.length ? pref : list;
    const seen = new Set();
    return chosen.filter((i) => {
      const k = norm(i.name);
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  };
  const resolveHbItems = (type, direct, names) => {
    if (Array.isArray(direct) && direct.length) return direct;
    const wanted = new Set((names ?? []).map(norm).filter(Boolean));
    if (!wanted.size) return [];
    const seen = new Set();
    return sourceItems(type).filter((i) => {
      const k = norm(i.name);
      if (!wanted.has(k) || seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  };
  let raceAbilities = (hb
    ? resolveHbItems("raceability", hb._abItems, hb.abilities)
    : pickRaceItems("raceability")
  ).filter((i) => (Number(i.flags?.sw25?.minAdv) || 1) <= advLv);
  const lizChoices = raceAbilities.filter((i) => i.flags?.sw25?.raceChoice === "lizardman6");
  let lizard11Flag = null;
  if (lizChoices.length > 1 && advLv >= 6) {
    if (advLv < 11) {
      const picked = await DV().wait({
        classes: ["sw25-chargen"],
        window: { resizable: true, title: L2("Ящеролюд (6 уровень): выбор способности", "Lizardman (6th Level): choose one racial ability") },
        content: `<p>${L2("На 6 уровне Ящеролюд выбирает одну из двух способностей:", "At 6th Level, a Lizardman chooses one of these two racial abilities:")}</p>`,
        buttons: lizChoices.map((c, idx) => ({ action: c.name, label: c.name, default: idx === 0 })),
        rejectClose: false,
      }).catch(() => lizChoices[0].name);
      const keep = picked || lizChoices[0].name;
      raceAbilities = raceAbilities.filter((i) => i.flags?.sw25?.raceChoice !== "lizardman6" || i.name === keep);
    } else {
      const picked11 = await DV().wait({
        classes: ["sw25-chargen"],
        window: { resizable: true, title: L2("Ящеролюд (11 уровень): выбор способностей 6 и 11 ур.", "Lizardman (11th Level): choose 6th & 11th level traits") },
        content: `<p>${L2("На 11 уровне можно взять обе способности или улучшить одну из них:", "At 11th Level, choose both traits or an improved version of one:")}</p>`,
        buttons: [
          { action: "both", label: L2("Обе: Cooperation и Revenge", "Both Cooperation & Revenge"), default: true },
          { action: "improved-coop", label: L2("Улучшенная Cooperation", "Improved Cooperation") },
          { action: "improved-rev", label: L2("Улучшенная Revenge", "Improved Revenge") },
        ],
        rejectClose: false,
      }).catch(() => "both");
      lizard11Flag = picked11 || "both";
      if (lizard11Flag === "improved-coop") {
        raceAbilities = raceAbilities.filter((i) => i.flags?.sw25?.raceChoice !== "lizardman6" || norm(i.name) === "cooperation");
      } else if (lizard11Flag === "improved-rev") {
        raceAbilities = raceAbilities.filter((i) => i.flags?.sw25?.raceChoice !== "lizardman6" || norm(i.name) === "revenge");
      }
    }
  }
  const raceLanguages = hb ? resolveHbItems("language", hb._lgItems, hb.languages) : pickRaceItems("language");
  for (const it of raceAbilities) items.push(copy(it));
  for (const it of raceLanguages) items.push(copy(it));
  if (!hb) {
    for (const t of ["weapon", "armor", "accessory", "item"]) {
      for (const it of pickRaceItems(t)) items.push(copy(it));
    }
  }
  const dropped = s2.classes.filter((n) => !findClass(n));
  if (dropped.length) ui.notifications.warn(L2(`Мастер персонажа: не найден класс предыстории (${dropped.join(", ")}) — добавьте его вручную.`, `Character wizard: background class not found (${dropped.map(disp).join(", ")}) — add it manually.`));
  if (lizard11Flag) await actor.setFlag("sw25", "lizardman11", lizard11Flag);
  if (items.length) await actor.createEmbeddedDocuments("Item", items);
  // the system adds its own basic checks a moment after creation: add only what is still missing
  await new Promise((r) => setTimeout(r, 1200));
  const have = actor.items.filter((i) => i.type === "check").map((i) => i.name);
  const pool = sourceItems("check");
  // the name in the client's language first, then the other spelling
  const pickCheck = (al) => { const [a, b] = lang() === "ru" ? al : isJa() ? [al[2], al[1]] : [al[1], al[0]]; return pool.find((i) => i.name === a) ?? pool.find((i) => i.name === b) ?? pool.find((i) => isCheck(i.name, al)); };
  const checks = BASIC_CHECKS.filter((al) => !have.some((n) => isCheck(n, al))).map(pickCheck).filter(Boolean).map((ck) => copy(ck));
  if (checks.length) await actor.createEmbeddedDocuments("Item", checks);
  await actor.update({ "system.hp.value": Number(actor.system.hp?.max) || 0, "system.mp.value": Number(actor.system.mp?.max) || 0 });

  const todo = [feats.length < slotsFor(advLv) ? L2("оставшиеся боевые таланты", "the remaining combat feats") : null,
    stunts.length < riderLv ? L2("трюки Всадника", "Rider stunts") : null, raceLanguages.length ? null : L2("языки", "languages"), L2("покупка снаряжения", "buying equipment"),
    L2("заклинания класса", "class spells"), s1.high ? L2("осколки Бездны", "abyss shards") : null].filter(Boolean).join(L2(", ", ", "));
  const cls = classList().filter((c) => (s4.levels[c.id] ?? 0) > 0).map((c) => `${c.name} ${s4.levels[c.id]}`).join(", ") || L2("нет", "none");
  ChatMessage.create({
    speaker: { alias: L2("Создание персонажа", "Character creation") },
    content: `<div class="sw25-cast-mp"><b>${esc(actor.name)}</b> — ${esc(raceLabel)}, ${esc(disp(s2.birth.name))}${s2.rolled ? ` (2d = ${s2.rolled})` : ""}</div>
      <div class="sw25-cast-mp">${AB.map(([k, L, g, n]) => `${disp(n)} ${s2.base[g] + dice[L]}`).join(" · ")}</div>
      <div class="sw25-cast-mp">${L2(`Классы: ${esc(cls)} · свободный опыт ${s4.left} · ${money} G на снаряжение`, `Classes: ${esc(cls)} · free experience ${s4.left} · ${money} G for equipment`)}</div>
      ${s1.high ? `<div class="sw25-cast-mp">${L2(`Высокий уровень ${s1.high.col}: рост характеристик ×${s1.high.growth}, репутация ${s1.high.rep}, осколков Бездны ${s1.high.abyss}.`, `High level ${s1.high.col}: ${s1.high.growth} ability growths, reputation ${s1.high.rep}, ${s1.high.abyss} abyss shards.`)}</div>` : ""}
      <div class="sw25-cast-mp">${L2(`Боевых талантов: ${feats.length} из ${slotsFor(advLv)}.`, `Combat feats: ${feats.length} of ${slotsFor(advLv)}.`)}${feats.length ? ` (${esc(feats.map((f) => f.name).join(", "))})` : ""}</div>
      ${riderLv ? `<div class="sw25-cast-mp">${L2(`Трюков верховой езды: ${stunts.length} из ${riderLv}.`, `Riding stunts: ${stunts.length} of ${riderLv}.`)}${stunts.length ? ` (${esc(stunts.map((f) => f.name).join(", "))})` : ""}</div>` : ""}
      <div class="sw25-cast-mp"><i>${L2(`Дальше вручную: ${todo}.`, `Next, by hand: ${todo}.`)}</i></div>`,
  });
  actor.sheet.render(true);
  return actor;
}

export function registerChargen() {
  if (!game.settings.settings.has("sw25.homebrewRaces")) {
    game.settings.register("sw25", "homebrewRaces", {
      scope: "world",
      config: false,
      type: Array,
      default: [],
    });
  }
  game.sw25 = Object.assign(game.sw25 ?? {}, {
    chargen: { open: openCharacterWizard, RACES, getHomebrewRaces, saveHomebrewRaces, registerRace },
    names: { classKey, className, sameClass, isItem, norm: nm },
  });
  Hooks.on("renderActorDirectory", (app, html) => {
    const root = html instanceof HTMLElement ? html : html?.[0];
    if (!root || root.querySelector(".sw25-chargen") || !game.user.can("ACTOR_CREATE")) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sw25-chargen";
    // [ru.12.2] its own row, one line (the sidebar is narrow)
    btn.style.cssText = "flex:1 1 100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis";
    btn.title = L2("Мастер создания персонажа", "Character creation wizard");
    btn.innerHTML = `<i class="fa-solid fa-wand-magic-sparkles"></i> ${L2("Мастер создания персонажа", "Character creation wizard")}`;
    btn.addEventListener("click", () => openCharacterWizard());
    const host = root.querySelector(".header-actions") ?? root.querySelector(".directory-header") ?? root;
    host.appendChild(btn);
  });
}
