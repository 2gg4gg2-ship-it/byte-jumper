# LEVELS — how to build / rebuild a level (file: `features/game/levels.js`, logic layer, no DOM)
> BINDING: never cheapen levels (no removed mechanics, no squeezed gaps to save tokens). Ramp rules: `docs/ai/LEVEL_RAMP.md`.
A level = `DEF[N] = {seq:'token token …'}` + intro text `INTRO[N]` + Lost One `LOST[N]`. `build()` walks tokens left→right with cursor `c` (px, world coords, base screen 600 px). Unknown token throws. Levels 10,20,… are bosses (arena, not here). Hearts: 5 per level.

## Physics you design for (px, speed is automatic: player never controls x)
Speed v0→vmax grows with level (≈200→240 px/s L1, 206→276 L5). Tap jump ≈105–110 px long, 66 px high, 0.53 s. Hold jump ≈160 px long, 123 px high, 0.78 s. Boost: ×1.4 speed, jump ×1.18. Because x speed is known, TIME of arrival at any x is known: moving things (lasers, lifts, gates, drops) get phases from it (`tA(x)`), so they are always passable. Never use random phases.

## Tokens (exact-placement set, preferred) — cursor moves by the shown amount
`ch:glitch,len,h,rate,body` погоня (0.18.1): стена Сбоя, единственный преследователь; нулевой ширины, см. LEVEL_RAMP.md §5 · `Lg:len` зона лага (0.18.1): нулевой ширины, внутри герой идёт на 0.7 хода, дымка на экране, tA учитывает её · `a:N` gap (may be negative = overlap hazards into one combo) · `K:n` n spikes ×18 px · `U[:1]` bug 30 px (1 = big) · `Wl` wall 24 px, 74 high (hold jump) · `P:g` pit width g · `ba:dx,w,n,h,amp[,g]` byte arc above c+dx (does NOT move c; amp = arc height; g=1 gold) · `br:w,n,h` byte row · `Jp` pad 44 px · `Fr:h` fragile block 40 px (breaks from above/below, side hit hurts) · `Zr:dx,w,h` light wire over c+dx (does not move c; fall onto it, +25% speed) · `Mg:h` magnet wall 14 px (cling 1.2 s in air; hurts on ground) · `Pi:len` inverter portal 40 px (walk on ceiling len px) · `Bo` booster 90 px · `cb` / `cx:n` ceiling bug / spikes (hurt only on ceiling) · `L` Lost One (340 px) · `k` checkpoint (+1 heart) · `i` container (drop weight) · `t:key` tip text · `n` lore.
Legacy "spaced" tokens (with built-in margins, easy but boring): `x:n` spikes, `bb`, `b`, `d` decoy, `W`, `p:g`, `c:` platform chain over pit, `g:pass|jump` gate, `v` volley, `h` ghost hoppers, `lz`, `fb`, `fx`, `sw`, `m`/`mf` moving block, `r:n,gap` rhythm row, `j fr zl mg pi bo` (spaced versions of new blocks). Cost table (px): W 340, x:2 306, x:3 324, bb:120 440, b 300, d 280, p:80 360, g 330, L 340, j 394, bo 440, fr 410, zl 650, mg 424, pi 350.

## Design recipe (this is what the owner calls "азарт")
1. Build in SECTIONS of 800–1000 px; each section = one idea (rhythm of spikes → pad over wall → wire over pit → magnet/ceiling trick). Sections differ; no row of 5 identical spikes twice.
2. Combos: put hazards at distances where one tap-jump or one hold-jump chains into the next (gap ≈ 100–190 px after landing). Use negative `a:` and `ba:` arcs to hint the path (bytes show the jump line).
3. Rhythm: alternate easy beat / hard beat; end each section with a breath (flat 150+ px, `ba` reward), then escalate.
4. Teach then twist: first use of a block alone (with `t:` tip), then combined. New block each ~level, never all at once.
5. Fairness: every gap solvable with tap OR hold; no blind jumps; ≥ 0.5 s warning for timed things (already done by phases).
6. Length: ramp rules in `LEVEL_RAMP.md` (levels 11–29 may be lengthened for the ramp; otherwise not longer than the old level unless the owner asks) (L1 ≈ 20 s, L5 ≈ 45 s are the owner's reference; `levelD`/`target` in `engine.js` set difficulty/length for generated levels).
7. Owner targets: ≥ 1.5× obstacle count vs old; full bot (`bot.js`) clears 1–5 with ≤1 heart lost, 6–9 ≤2; simple bot (`simplebot.js`) must not clear.

## Ритм-уровни (0.19.0, главы 53–59)
- `DEF[N].fix:1` — постоянная скорость: `P.v0 = P.vmax`, `acc = 0` (после `sp`). Ритм держится на всём уровне.
- `DEF[N].bpm:96` — темп главы; сетка ударов = `vmax·60/bpm` px (≈210 px).
- `bt k,off` — курсор сдвигается так, чтобы препятствие на смещении `off` (как у следующего токена: U 15, K 9, Wl 12, P 0, s 130, bb 130, cb 130, cx 120) встало на сетку; `k` — полу-удары (`bt:1,15 U` = через 105 px). Отрицательный k допустим.
- `s n,w,dh,bug,lost` — ступени; `lost=1` ставит Потеряшку на верхнюю ступень (верхний путь). Низ всегда проходим.
- Не ставь в ритм-уровнях `Lg`, `zl`, `bo`, `mm`: они меняют скорость и сбивают сетку.
- Реплики на бегу — `t:key` с `txt` уровня (тип tip). Уровень 56 без них.
- Музыка: `GameMusic.restart(t)` ставит такт на мировую секунду t; вызывается при «Вперёд», после смерти и после паузы.

## Баффы на уровнях (0.20.0)
- Каждый построенный уровень получает два предмета баффа (patch, debug, compile, ping) на долях 0,25 и 0,75 длины. `D.pu` переопределяет: `[[доля, 'имя', высота], ...]`. Предметы не входят в `seq`, поэтому хэш цифр 1–9 не меняется.
- DEBUG срабатывает только у ямы (в 120 px). Замедление у одиночной опасности меняло ход бота и роняло уровень 45, поэтому оно сделано узким.
- Расстановка 0,33/0,66 ломала уровни 11 и 13 при задержке ввода 2 кадра (потеря 3 при лимите 2). Поэтому 0,25/0,75.
- Меняешь баффы или их расстановку: перепроверь `levels1117.test.js`, `levels.test.js` (уровень 45) и `levels5359.test.js` (тюнинг 53–59 сделан с текущими баффами).

## Щит и магнит (0.20.2)
- С 40 по 59 уровень получает четыре дополнительных предмета (`levels.js` build, EXTRA): магнит на 25 %, щит на 45 %, магнит на 65 %, щит на 85 % длины. Щит гасит один удар (`p.sh`), магнит тянет байты 6 с (`p.mag`).
- Щиты облегчают уровни: 42 и 58 после добавления стали легче (42: 2 сердца, 58: 2), их перенастроили поиском вставок (42: 4 сердца, 58: 3). `D.pu` переопределяет только баффы, щиты добавляются отдельно.
- При окне прыжка 0,06 с (0.20.3) уровни 11–13 с задержкой ввода 2 кадра труднее; см. docs/ai/CONTROLS.md.
- Уровень 43 проходится дальним зрением с 3 сердцами при расстановке выше; при другой расстановке щитов бот умирает — перепроверяй `levels2549.test.js`.

## Procedure
1. `grep -n "^  N:{" levels.js` (read only that level's `seq`). Copy one similar level as the base.
2. Edit `seq`. Run `node docs/tests/levels15.test.js` (levels 1–5), `levels69.test.js`, `levels1117.test.js` (whichever range), then background `levels.test.js`.
3. If the full bot loses > allowed hearts: find the spot (print `S.x` at each hit — see DEBUGGING.md), widen that gap by 15–25 px or swap the combo. Do NOT make the bot smarter to hide a hard spot.
4. Update `INTRO[N]` only if a new block is introduced (short: what is new). Update tests' length/obstacle tables if the owner approved a new length.
5. CHANGELOG + STATUS + version + zip (WORKFLOW.md).
## Adding a new token
Add `name(args){it.push({...});c+=width}` in the `B` table of `build()`; width = hazard footprint + margin; add to `OBS` regex if it counts as an obstacle; collision in `engine.js` (MECHANICS.md); drawing in `levelview.js`; a test in `parkour.test.js`.

## Глава 7 «Изнанка» (0.20.11): уровни 61–65
- `fix:1`, `bpm:88`. 61 с `dark:1`. Введение — названия этапов из библии (§11), реплик не выдумано. Уровень 60 — арена босса 6, не DEF.
- Бот, seed 1: 61 — 3, 62 — 2, 63 — 3, 64 — 2, 65 — 2 сердца; простой бот гибнет. Цель 2–4 (`levels6165.test.js`).
- Потеряшек 61–65 нет (в библии нет имён и текстов): `GameLevels.LOST` для них пуст.
- Не сделано из библии (нужно решение владельца): отражения (61), звук (62), параллельная полоса Тени (63), отражённое управление (65).
- Сложность на ритм-уровнях не меняй `sp`: он меняет и скорость, и сетку `bt`, поэтому рывки непредсказуемы (62 и 64 при 1,04 дают 0 сердец). Правь вставками препятствий на полутакте.
- Уровень 42: `sp:1.08` (было 1.2), полный бот 4 → 2, цель в `levels2549.test.js` — 2.
