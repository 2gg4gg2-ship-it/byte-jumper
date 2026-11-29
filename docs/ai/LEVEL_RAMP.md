# LEVEL RAMP — binding rules for every Claude (owner, 2026-11-29)

## 0. The rule above all others: never cheapen the level project
Owner's words (translated): "Never make the levels cheaper. Levels must be individual, interesting, complex, with real mechanics, not one row of spikes. Quality like Red Ball 4, Geometry Dash and Vector. Long term: levels up to 100 must be passable by professional players."

- Do NOT remove, simplify or replace a mechanic to save tokens, time, length or to make a test pass.
- Do NOT delete the Lost One (`L`) or any mechanic token from a level to shorten its `seq`.
- Do NOT squeeze gaps (`a:N`) to make a level harder or to make a bot pass. Gaps are only widened.
- If a level cannot be made without a cut you think is needed, STOP and ask the owner. Never decide a cut yourself.
- Cost is not a reason. A longer level with the same mechanics is always preferred over a shorter, poorer one.

## 1. Ramp for levels 11–29 (0.17.21)
- Levels 1–9 are the reference (owner: "the first 10 are the ideal"). Do not change them. Arenas 10, 20, 30 are not DEF levels.
- Obstacles (`bug wall gate hop proj spike laser drop mov saw frag mg` + pits): each level not below the previous one by more than 2.
- Length (door x, `GE.create(...).target`): each level not shorter than the previous one by more than 3%. Lengthen by widening gaps; never shorten.
- Level 25 must be at least as strong as level 9 (48 obstacles, 6992 px) in both obstacles and length.
- Speed: `dif` field in `DEF[N]` (0..1). `levelD` in `engine.js` reads it. `dif` must not decrease from level to level.
- Variety: at least 5 hazard kinds per level; 9 for the late levels is the target.
- Levels 26–29 are the hand-made late game: the ramp rules above are not forced there; any length or count change is reported to the owner.

## 2. Bot and playability checks (must pass before delivery)
- Full bot (`docs/tests/bot.js`): wins with at most 3 lost hearts. Levels 11–13 with 2-frame input lag (`lag:2`): at most 2 hearts.
- Simple bot (`docs/tests/simplebot.js`): must die (no level can be cleared by taps alone).
- Wall rule: the gap before and after a `Wl` is at least 150 px.
- A bot failure is fixed by widening the gap before the failing hazard (+30 px per step). Never shrink a gap, never remove a mechanic, never make the bot smarter to hide a hard spot.

## 3. Procedure
1. Read only the level you change: `grep -n "^  N:{" app/src/main/assets/features/game/levels.js`.
2. Add mechanics first (in the owner's style, see `LEVELS.md`), then add length by widening gaps.
3. Run `node docs/tests/ramp.test.js` (5–8 min, run in background), `levels1117.test.js`, `levels2549.test.js`, `levels.test.js`.
4. Report to the owner per level: obstacles, length, `dif`, full bot result, simple bot result.

## 5. Погоня и разнообразие (0.18.0)
- Погоня делается токеном `ch kind,len,h,rate,body` внутри seq: отрезок длиной len px, где преследователь догоняет героя. `shadow` — Тень (глава 2, уровни 11–20, касание, если стоишь ниже 24 px); `glitch` — стена Сбоя (глава 3, уровни 21–30, ниже 40 px). Один вид на десяток уровней, как просил владелец.
- Погоня меняет только сложность: касание спиной = удар (сердце), отскок на 300 px назад. Прыжок успевает, если он поднимает героя выше высоты преследователя, пока тот проносится под ним. Уровни 1–10 без погони (эталон).
- Сейчас: Тень на 12 (rate .4), 15 и 18 (rate .5), отрезок 2600 px; Сбой на 22 и 28 (2200 px, rate .45) и 25 (2000 px, rate .45).
- Разнообразие: шипы не должны быть основной массой препятствий. Замена одного шипа в кластере на `U` (баг) или `Fr:0` (хрупкий блок) сохраняет число препятствий и порядок токенов; длина растёт на 1–2 %. Выбор доли замен на каждом уровне — тестом (полный бот, бот 412 px, бот с задержкой): 11 и 12 без замен (с заменами не проходят правила), 15 и 25 — в половине кластеров, остальные — во всех.
- Это не удешевление: ни одного механизма не убрано, промежутки не сжаты.

## 4. Scene recipe (three blocks, from the owner's notes)
- Take one mechanic (e.g. flashing platforms on level 34). Build three mini-scenes of 5–7 s around it: simple (teach) -> medium (add an enemy) -> hard (timed or moving). Join them with flat platforms and bytes.
- Hidden reward: the Lost One and gold bytes sit on an optional risky route (edge of a falling plate, upper byte arc, last-moment jump). The main path stays honest and passable.
- Do not "cut to 25–30%" to make a level denser: that is a cheapening, see section 0. Make it denser by adding real obstacles and mechanics instead.
- Not applied to levels yet (planned, owner to choose levels): risky placement of the Lost One and gold bytes.
