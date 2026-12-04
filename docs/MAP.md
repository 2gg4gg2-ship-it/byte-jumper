# Карта кода «Байт-прыгуна»

Это файл для Клауда: как быстро найти нужный код. Правила слоёв: `docs/ARCHITECTURE.md`. Нижний блок между `AUTO:START` и `AUTO:END` создаётся скриптом: **не правь его руками**, после любых правок кода запускай `python3 docs/tools/make_map.py`, потом `python3 docs/tools/make_map.py --check` (должно быть «MAP.md актуален»).

## Быстрый поиск: «хочу изменить X, куда идти»

| Хочу изменить | Файл и место |
|---|---|
| Высоту прыжка, гравитацию, скорость, размер героя, сердца | `engine.js`, константы в начале (`G, JV, HG, HMAX, PX, PW, PH`), `prm` |
| Сложность 100 уровней, длину уровня | `engine.js`: `levelD`, `target`, `prm` |
| Сценарий конкретного уровня 1–29 (какие препятствия) | `levels.js`: строки блоков (`f b B bb W p c s sb`), `build`, `INTRO` |
| Как рисуются препятствия/платформы уровня | `levelview.js`: `draw`, `plat`, `item` |
| Фон, цвета, HUD, сердца, джойстик, кнопки боя | `art.js` (палитра `TH/C`, `bg`, `hud`, `arenaHud`, `joy`, `jump`, `rejectBtn`) |
| Атаки и ИИ босса, фазы, ключи | `arena.js`: набор `kitN` (N = номер босса), общие `aim`, `hit`, `fall`, `dropPlat`, `step` |
| Как выглядит босс | `bossart.js`: `draw`, ветка `id===N` |
| Героя (кадры, бег, эмоции, урон, эволюции) | `spark.js` (кадры в `spark/spark.png`, таблица `ATL`) |
| Тексты сюжета, имена боссов, финалы | `docs/STORY_BIBLE.md` → `story.js` (генерируется из него, `story.js` руками не правь) |
| Книгу «История», пролог | `storyui.js` |
| Помехи на экране | `fx.js` (сила = число побеждённых боссов) |
| Меню, экран уровней, пауза, звук, сохранение, управление пальцами | `game.js`: `menu`, `levels`, `start`, `loop`, `finish`, `load/save`, обработчики pointer |
| Качество на слабых телефонах | `core.js`: `tick`, `dprFor` |
| Оболочку Android (WebView, кнопка «Назад») | `MainActivity.kt`; мост из JS один: `Android.exit()` |
| Версию приложения | `app/build.gradle.kts` (строки `versionCode = N`, `versionName = "X.Y.Z"` со знаком `=`), `README.md`, `docs/CHANGELOG.md` |
| Что в CI | `.github/workflows/build.yml` (не входит в zip!) |

## Границы между файлами (не нарушай)

- **Логика без DOM:** `engine.js`, `levels.js`, `arena.js`, `core.js`, `story.js`. Их можно проверять в node. Они ничего не рисуют.
- **Рисование без логики:** `art.js`, `bossart.js`, `levelview.js`, `spark.js`, `fx.js`. Они ничего не решают про игру.
- **Экраны, ввод, сохранение, склейка:** `game.js`, `storyui.js`.
- Модули ищут друг друга по глобальным именам (`GameEngine`, `GameArena`, …). Порядок `<script>` в `index.html` важен (он есть в авто-блоке ниже). Новый файл: добавь в `index.html` до `game.js`.
- Пути `app/src/main/assets/features/game/*` нельзя менять: игру позже вернут в Kairema (`docs/RETURN_TO_KAIREMA.md`).

<!-- AUTO:START -->
Версия в сборке: **0.24.0** (versionCode 116). Файл: `app/build.gradle.kts`.

### Индекс файлов игры и оболочки (`app/src/main/assets`)

| Файл | Строк | Что делает (первый комментарий) |
|---|---|---|
| `features/game/abilities.js` | 28 | СПОСОБНОСТИ ГЕРОЯ (слой 1, логика): реестр-таблица, без DOM и без эффектов ===== Способность открывается, когда побеждён нужный босс (поле boss). |
| `features/game/arena.js` | 279 | АРЕНА БОССА: логика без DOM. |
| `features/game/arenabg.js` | 232 | ФОНЫ АРЕН БОССОВ 1–10 (0.16.6–0.16.7): только canvas, без логики. |
| `features/game/art.js` | 441 | ГРАФИКА «БАЙТ-ПРЫГУНА» (0.7.1): строгая палитра чёрный / серый / белый, красный только для опасности и акцентов ===== Всё рисуется кодом на canvas, картинок нет, сеть не  |
| `features/game/boss12.js` | 227 | БОССЫ 1 и 2 по документу v3 (раздел 4): «404» в шахте из файлов и «Колосс» в башне из ярусов. |
| `features/game/boss12view.js` | 57 | РИСОВАНИЕ БОССОВ 1–2 (боссы 404 и Колосс): только canvas, без логики. |
| `features/game/boss345arena.js` | 148 | РИСОВАНИЕ АРЕНЫ БОССОВ 3–5 (0.23.0): фон, платформы, стены-тарифы, лаг-колонны, весы. |
| `features/game/boss345art.js` | 118 | РИСОВАНИЕ БОССОВ 3–5 (0.23.0): спрайты по фазам и снаряды/предметы. |
| `features/game/boss36.js` | 299 | БОССЫ 3–6 (0.23.0: боссы 3–5 пересобраны по docs/design/BOSSES_3-5_TD.md) ===== 3 «Stale» — ярусы устаревают; фаза 1: 1 зона, фаза 2: 2 зоны и копии героя, фаза 3: обмен  |
| `features/game/boss36view.js` | 29 | РИСОВАНИЕ БОССОВ 3–6: только canvas, без логики. |
| `features/game/boss678arena.js` | 94 | АРЕНЫ БОССОВ 6–8 (0.24.0, ТД docs/design/BOSSES_6-8_TD.md, раздел 1.1, 2.1, 3.1): только canvas, без логики. |
| `features/game/boss678art.js` | 113 | СПРАЙТЫ И СНАРЯДЫ БОССОВ 6–8 (0.24.0, ТД docs/design/BOSSES_6-8_TD.md, разделы 1.2–3.2): только canvas, без логики. |
| `features/game/boss710.js` | 255 | БОССЫ 7–10 (0.24.0: бои 7 и 8 пересобраны по docs/design/BOSSES_6-8_TD.md; 9 и 10 без изменений) ===== 7 «Фоновый процесс» (Тень) — кольцо: эхо-копия с задержкой 0,5 с; с |
| `features/game/boss710view.js` | 48 | РИСОВАНИЕ БОССОВ 7–10: только canvas, без логики. |
| `features/game/bossart.js` | 224 | РИСУНКИ БОССОВ (0.7.1): десять тел в одной палитре: серый металл, красное око, белые блики ===== Только рисование (canvas), без логики и DOM. |
| `features/game/chapterart.js` | 511 | chapterart.js: облик уровней по главам (слой 2, рисование). |
| `features/game/chapterhud.js` | 39 | HUD по главам (0.20.1): окна «ЖИЗНИ» и «БАЙТЫ», сердце и значок байта берут цвет главы и свою форму сердца (каждые 10 уровней). |
| `features/game/controls.js` | 28 | Управление прыжком и жесты (0.20.2). |
| `features/game/core.js` | 43 | ЯДРО ИГРЫ (слой 0): фиксированный шаг, авто-качество, страж ошибок, безопасное хранилище, статистика кадров ===== Ядро ничего не знает об игре и не трогает DOM. |
| `features/game/engine.js` | 330 | ИГРА «Байт-прыгун»: движок (чистая логика, без DOM) ===== Тут физика, уровни, генератор участков, баги, бонусы и босс «Ошибка 404». |
| `features/game/flags.js` | 73 | СОХРАНЕНИЕ, ФЛАГИ И РЕЖИМ ПОМЕХ (слой 1, логика): только данные, без DOM, без localStorage ===== Версия сохранения 2. |
| `features/game/fx.js` | 34 | ЭФФЕКТ «ПОМЕХИ»: с каждым побеждённым боссом на экране больше глюков |
| `features/game/game.css` | 119 | Игра «Байт-прыгун»: меню, уровни, плашка «Нет сети». Цвета только из токенов, поэтому работает в тёмной и светлой теме. |
| `features/game/game.js` | 428 | ИГРА «Байт-прыгун»: экраны, рисование, звук, сохранение ===== Офлайн-игра внутри приложения: пока нет сети или просто для отдыха. |
| `features/game/levels.js` | 338 | УРОВНИ 1–29: сценарии, у каждого уровня своя изюминка (чистая логика, без DOM) ===== Уровень = строка блоков: f плоско, b/B баг, bb два бага, W высокая стена (держи прыжо |
| `features/game/levelview.js` | 263 | РИСОВАНИЕ УРОВНЕЙ (режим «уровень»): новые препятствия, платформы, подсказки ===== Фон, земля, байты, баги, HUD и герой берутся из GameArt / GameSpark (общий стиль 0.7.x: |
| `features/game/menu.css` | 237 | menu.css: главное меню и экран «Уровни» в направлении «Чертёж / Синий экран» (слой 3, рисуют menu.js и game.js). |
| `features/game/menu.js` | 151 | menu.js: слой 3 (экраны). |
| `features/game/music.js` | 173 | music.js: фоновая музыка (слой 3, звук). |
| `features/game/skins.js` | 21 | skins.js — слой 2 (рисование). |
| `features/game/spark.js` | 91 | ИСКРА: утверждённая графика героя (атлас spark/spark.png, чёрно-белая) и выбор кадра по состоянию ===== Кадры из утверждённых листов автора: idle, r0–r7 (бег), e0–e3 (эво |
| `features/game/story.js` | 8 | ИСТОРИЯ «Кенотаф: Нулевой Ключ»: только данные, без DOM. Сгенерировано из docs/STORY_BIBLE.md (текст автора) |
| `features/game/storyui.js` | 46 | ЭКРАНЫ ИСТОРИИ: читалка страниц (пролог) и «Книга истории» из меню ===== Спойлеры: главы и боссы, до которых игрок не дошёл, закрыты. |
| `features/game/ui.css` | 125 | ui.css: оформление игровых экранов (уровни, история, архив, пауза, вступления, финал) в направлении «тёплая мастерская-архив». |
| `index.html` | 44 |  |
| `shim/shim.css` | 18 | shim.css: тёмная тема и каркас экрана, которые в Kairema даёт core. Для игры в Kairema не нужен. |
| `shim/shim.js` | 25 | shim.js: заглушка ядра Kairema для отдельной игры «Байт-прыгун» ===== Игра (features/game) написана для приложения Kairema и ждёт от него несколько готовых функций: $, el |

### Kotlin (`app/src/main/java`)

| Файл | Строк | Описание |
|---|---|---|
| `com/bytejumper/app/MainActivity.kt` | 91 | Оболочка игры: показывает assets/index.html в WebView. |
| ↳ мосты JS→Kotlin | | `exit`, `vibrate`, `pattern` |

### Порядок подключения скриптов (`index.html`): важен, модули ищут друг друга по глобальным именам

`shim/shim.js` → `features/game/core.js` → `features/game/engine.js` → `features/game/levels.js` → `features/game/flags.js` → `features/game/abilities.js` → `features/game/story.js` → `features/game/arena.js` → `features/game/fx.js` → `features/game/spark.js` → `features/game/art.js` → `features/game/bossart.js` → `features/game/boss12.js` → `features/game/arenabg.js` → `features/game/skins.js` → `features/game/chapterart.js` → `features/game/chapterhud.js` → `features/game/boss12view.js` → `features/game/boss36.js` → `features/game/boss345arena.js` → `features/game/boss345art.js` → `features/game/boss678arena.js` → `features/game/boss678art.js` → `features/game/boss36view.js` → `features/game/boss710.js` → `features/game/boss710view.js` → `features/game/levelview.js` → `features/game/music.js` → `features/game/menu.js` → `features/game/controls.js` → `features/game/game.js` → `features/game/storyui.js`


### Модули и их API (глобальное имя → что отдаёт наружу)

| Файл | Глобальное имя | Публичный API (`return{...}` в конце модуля) |
|---|---|---|
| `abilities.js` | `GameAbilities` | LIST,byId,opened,available,spend,newRun}; |
| `arena.js` | `GameArena` | create,step,layout,kitOrder,reject:S=>{if(S&&S.b12)return;if(S&&S.b36){GameBoss36.reject(S);return}if(S&&S.b710){GameBoss710.reject(S);return}reject(S)},SPD}})(); |
| `arenabg.js` | `GameArenaBg` | draw,plat}})(); |
| `art.js` | `GameArt` | theme,bg,voidFill,seg,item,shadow,parts,hud,arenaHud,arenaBg,plat,joy,jump,rejectBtn,glowDot,cham,panel,rgba,hs,TH,C,SC,WH,errPops}})(); |
| `boss12.js` | `GameBoss12` | create,step,layout,reject,SPD}})(); |
| `boss12view.js` | `GameBoss12View` | draw}})(); |
| `boss345arena.js` | `GameBoss345Arena` | PAL,pal,bg,world}; |
| `boss345art.js` | `GameBoss345Art` | items,boss}; |
| `boss36.js` | `GameBoss36` | create,layout,step,reject,progress,NEED,platY,SPD,phaseOf}; |
| `boss36view.js` | `GameBoss36View` | draw}; |
| `boss678arena.js` | `GameBoss678Arena` | bg,world}; |
| `boss678art.js` | `GameBoss678Art` | items,boss,hud}; |
| `boss710.js` | `GameBoss710` | create,layout,step,reject,progress,NEED,CEIL,phaseOf}; |
| `boss710view.js` | `GameBoss710View` | draw}; |
| `bossart.js` | `GameBossArt` | draw}})(); |
| `chapterart.js` | `GameChapter` | bg,bug,spike,chOf,PAL,retro,proj,kit,cooler,bus,ram,ambient,plat,block,wall,coin,booster,pad,wallPillar,resident,dropWarn,dropBlock,mover,bg2,groundTile,groundTile1}})(); |
| `chapterhud.js` | `GameChapterHud` | win,heart,byte,XBTN}})(); |
| `controls.js` | `GameControls` | create,swipe} |
| `core.js` | `GameCore` | perf,tick,settle,dprFor,steps,frame,stats:st,guard,fatal,resetErrors,errors,store}})(); |
| `engine.js` | `GameEngine` | create,step,stars,mulOf,dist,target,prm,levelD,PX,PW,PH,GY,G,JV,HMAX,HG,gMul,solid,inPit,gateSt,hopE,CEIL,PADV,STOMP,PEAK_TAP,PEAK_FULL,pointers,JUMP_BUF,COYOTE}})(); |
| `flags.js` | `GameFlags` | VERSION,ownerCodeOk,MODES,MODE_LABEL,CHOICES,FIXABLE_MIN,migrate,kfOf,kfAdd,choose,fixable,LOOKS,unlocked,look,lookFilter,lookName,nextLook,nextMode, |
| `fx.js` | `GameFX` | draw,shake,strength,squash,dust,trail}})(); |
| `game.js` | `Game` | open,state:()=>sv,setForm}})(); |
| `levels.js` | `GameLevels` | countObs,has,build,INTRO,LOST,DEF}})(); |
| `levelview.js` | `GameLevelView` | draw,buffBadge}})(); |
| `menu.js` | `GameMenu` | render,info,SHELL_NEED}})(); |
| `music.js` | `GameMusic` |  |
| `skins.js` | `GameSkin` | of,T} |
| `spark.js` | `GameSpark` | draw,portrait,icon,whenReady,ready:()=>ok,form:v=>{if(v!=null)form=Math.max(0,Math.min(3,v\|0));return form},ATL}})(); |
| `story.js` | `GameStory` | prologue:D.prologue,intro:D.intro,laws:D.laws,world:D.world,chars:D.chars,finals:D.finals,stages:D.stages,chapters:D.chapters, |
| `storyui.js` | `GameStoryUI` | read,book}})(); |
| `shim.js` | `Hooks` |  |

### Где искать функции (имя и номер строки; вложенные функции первого уровня)

Номера строк меняются при правках: после изменений перезапусти `python3 docs/tools/make_map.py`.

- **`abilities.js`**: `byId` L15, `opened` L17, `available` L19, `spend` L21, `newRun` L25
- **`arena.js`**: `layout` L13, `create` L21, `mul` L32, `clamp` L33, `band` L34, `aim` L36, `hit` L38, `fall` L42, `shot` L45, `kit1` L47, `kit2` L60, `row` L62, `kit4` L73, `dmg` L80, `nearPl` L81, `wallTel` L83, `kit5` L85, `coins` L87, `WLIM` L92, `addWin` L93, `erase` L94, `reject` L95, `kit6` L98, `newSeq` L105, `kit7` L107, `kit8` L114, `kit9` L119, `kit10` L125, `kitOrder` L131, `digitSeq` L133, `attack` L139, `dropPlat` L140, `near` L143
- **`arenabg.js`**: `glow` L5, `wrap` L6, `shaft` L8, `tower` L21, `mirror` L29, `rgbaOf` L43, `conveyor` L45, `scales` L63, `shelves` L79, `ring` L88, `ribbon` L107, `at` L125, `frozen` L139, `dlg` L151, `voidSeals` L167, `draw` L190, `plat` L193
- **`art.js`**: `hs` L8, `idx` L43, `theme` L45, `mixHex` L46, `rgba` L47, `hasDoc` L50, `kOf` L51, `layer` L52, `blit` L57, `blob` L61, `glowDot` L63, `cham` L67, `paintTowers` L70, `towers` L81, `ring` L90, `fog` L94, `bg` L100, `newMid` L129, `stackStrip` L144, `paint` L146, `packets` L150, `rails` L153, `newer` L157, `gridStrip` L170, `paint` L172, `frameStrip` L178, `paint` L180, `logStrip` L184, `paint` L187, `skyBand` L191, `bsodMid` L198, `finaleMid` L210, `cloudBank` L221, `dumpExtra` L226, `wx` L227, `dumpScrap` L238, `wx` L239, `chip` L255, `drift` L256, `voidFill` L279, `paintGround` L284, `seg` L303, `crystal` L310, `item` L311, `shadow` L341, `parts` L343, `heart` L350, `panel` L351, `hearts` L352, `icon` L355, `face` L357, `hud` L358, `arenaHud` L377, `joy` L386, `jump` L390, `rejectBtn` L393, `arenaBg` L398, `GameArtQ` L406, `winPaint` L412, `plat` L427, `errWin` L429, `errPops` L437
- **`boss12.js`**: `clamp` L7, `rng` L8, `create` L11, `say` L25, `BY` L28, `buildShaft` L29, `buildTower` L45, `hit` L54, `fall` L57, `over` L62, `addWarn` L63, `pushPlayer` L64, `movePlayer` L67, `trackStand` L92, `tickPlats` L96, `bossPos` L102, `shard` L105, `step1` L110, `tierY` L155, `PHASE2` L156, `step2` L157, `popBlock` L212, `step` L218, `layout` L222, `reject` L224
- **`boss12view.js`**: `draw` L5
- **`boss345arena.js`**: `pal` L6, `bg` L9, `bg3` L15, `bg4` L28, `bg5` L42, `world` L54, `plat` L61, `glass` L74, `matte` L82, `rail` L90, `tray` L103, `strip` L111, `beam` L118, `wall` L130, `lag` L138
- **`boss345art.js`**: `items` L7, `boss` L43, `stale` L48, `jelly` L69, `throne` L91
- **`boss36.js`**: `clamp` L9, `over` L10, `rng` L11, `say` L17, `phaseOf` L18, `layout` L21, `create` L37, `progress` L54, `onPhase` L64, `hit` L73, `fall` L74, `movePlayer` L85, `platY` L108, `warn` L114, `step3` L115, `cart` L148, `series` L151, `step4` L154, `spawnWall` L188, `wallsStep` L191, `step5` L203, `winPeriod` L246, `dropRows` L248, `spawnPaper` L255, `step6` L260, `step` L280, `reject` L288
- **`boss36view.js`**: `draw` L6
- **`boss678arena.js`**: `pal` L12, `bg` L15, `world` L29, `rows6` L34, `ring7` L58, `lenta8` L66
- **`boss678art.js`**: `items` L10, `windows` L16, `papers` L23, `echo` L29, `darkBytes` L35, `mems` L42, `boss` L52, `boss6` L56, `boss7` L76, `boss8` L89, `hud` L107
- **`boss710.js`**: `clamp` L13, `over` L14, `rng` L15, `say` L18, `layout` L20, `create` L31, `progress` L47, `hit` L56, `fall` L57, `movePlayer` L65, `mark` L91, `phaseOf` L92, `onPhase` L94, `darkBytes` L102, `newOrder` L103, `echoStep` L105, `step7` L115, `eraseTriple` L141, `step8` L149, `step9` L196, `step10` L210, `step` L238, `reject` L246
- **`boss710view.js`**: `world910` L7, `draw` L22
- **`bossart.js`**: `box` L7, `grad` L11, `glow` L12, `eyeGlow` L13, `slit` L14, `metalG` L16, `eyeSlit` L17, `arch` L20, `frame` L29, `door` L34, `stack` L56, `glass` L77, `body` L78, `jelly` L94, `throne` L114, `clerk` L134, `shadow` L159, `scribe` L170, `sphere` L187, `kernel` L200, `draw` L211
- **`chapterart.js`**: `wr` L8, `rnd` L9, `chOf` L10, `H_` L102, `bg` L103, `cmix` L113, `kit` L114, `cmetal` L116, `cedge` L117, `cdot` L118, `shard` L120, `tri` L122, `motif` L156, `box` L158, `bar` L159, `bug` L203, `dart` L211, `proj` L219, `cooler` L221, `bus` L236, `ram` L260, `ambient` L270, `retro` L283, `path` L328, `limb` L398, `layer` L445
- **`chapterhud.js`**: `kitOf` L5, `win` L7, `heartPath` L22, `heart` L30, `byte` L37
- **`controls.js`**: `create` L8, `swipe` L19
- **`core.js`**: `level` L11, `settle` L12, `tick` L13, `dprFor` L23, `steps` L25, `frame` L28, `guard` L31, `fatal` L34, `resetErrors` L35
- **`engine.js`**: `gMul` L24, `mul` L30, `clamp` L31, `prm` L34, `levelD` L37, `target` L38, `create` L39, `byte` L55, `place` L56, `gen` L58, `inPit` L83, `solid` L84, `nearMiss` L87, `hit` L91, `lose` L97, `fall` L99, `bossStep` L111, `pOn` L123, `gateSt` L125, `hopE` L127, `platStep` L128, `nearestHz` L155, `buffAuto` L156, `step` L161, `stars` L318, `dist` L319, `spdAt` L322, `pointers` L323
- **`flags.js`**: `isObj` L11, `uniqInts` L12, `glitchMode` L14, `kfOf` L19, `kfAdd` L21, `migrate` L22, `choose` L50, `starsOf` L56, `unlocked` L57, `look` L58, `lookFilter` L60, `lookName` L61, `nextLook` L62, `fixable` L63, `nextMode` L64, `fxQuality` L66, `ownerCodeOk` L69
- **`fx.js`**: `strength` L5, `glyph` L9, `draw` L10, `shake` L28, `squash` L30, `dust` L31, `trail` L32
- **`game.js`**: `mk` L12, `T` L13, `fxDraw` L17, `arenaFx` L19, `save` L25, `beep` L28, `buzz` L44, `open` L53, `btn` L61, `setForm` L63, `menu` L65, `play` L70, `archive` L74, `start` L136, `cs` L149, `size` L150, `reset` L158, `intro` L164, `lvIntro` L169, `closeOv` L174, `overlay` L175, `pauseInfo` L179, `pause` L180, `dieFx` L186, `finish` L187, `finale` L218, `choose` L220, `loop` L226, `drawCopy` L244, `drawArena` L248, `draw` L305, `askExit` L370, `exitApp` L372, `xHit` L373, `gestDown` L375, `gestUp` L376, `pd` L379, `pu` L380, `puc` L381, `lp` L384, `pdA` L385, `pmA` L388, `puA` L389, `kd` L394, `ku` L396, `vis` L397, `blr` L398, `rs` L399, `stop` L401, `hideChip` L407, `showChip` L408
- **`levels.js`**: `countObs` L137, `has` L138, `num` L139, `build` L140, `tA` L151, `mod` L152, `byte` L153, `row` L154, `arc` L155, `plat` L156
- **`levelview.js`**: `A` L6, `lines` L8, `wrapX` L13, `extra` L15, `dashed` L21, `plat` L23, `buffBadge` L36, `pingLabels` L43, `item` L47, `juiceBack` L117, `juiceFront` L125, `arcs` L155, `chasers` L163, `lagzones` L175, `ghostAt` L188, `nearRing` L196, `registryCards` L200, `draw` L210
- **`menu.js`**: `mk` L10, `reduced` L11, `teeth` L15, `svg` L29, `fmt` L30, `btn` L32, `ib` L36, `count` L38, `info` L43, `background` L49, `chip` L52, `top` L53, `hero` L60, `stage` L62, `draw` L71, `segs` L73, `diag` L79, `playBtn` L92, `shellBtn` L94, `grid` L99, `footText` L105, `refreshFoot` L106, `sheet` L109, `close` L111, `row` L114, `sw` L115, `set` L117, `seg` L119, `upd` L121, `settings` L124, `shell` L128, `render` L141
- **`music.js`**: `cfg` L51, `mid` L58, `ctx` L60, `note` L70, `piano` L75, `harpsi` L76, `hit` L78, `beat` L84, `dg` L88, `beatKick` L119, `sched` L125, `audible` L130, `fade` L131, `go` L136, `halt` L141, `sync` L142, `restartAt` L144, `bgOff` L153, `bgOn` L154, `unlock` L160
- **`skins.js`**: `of` L18
- **`spark.js`**: `has` L16, `put` L19, `state` L22, `burst` L24, `emo` L25, `trail` L29, `cracks` L39, `runPose` L48, `draw` L51, `portrait` L86, `icon` L88, `whenReady` L89
- **`storyui.js`**: `mk` L4, `read` L5, `show` L10, `book` L17, `sec` L23, `card` L24, `lock` L25

### Боссы: что где (id босса = уровень/10; тексты берутся из `story.js` ← `docs/STORY_BIBLE.md`, механика описана в `docs/BOSSES.md`)

| id | Имя | Набор атак (`arena.js`) | Комментарий к набору | Рисунок (`bossart.js`, ветка `id===N`) |
|---|---|---|---|---|
| 1 | Потерянный Страж | `kit1` L47 | глава 1: Потерянный Страж: медленные обломки, очереди, веера, «растерянность» 404 | L215 |
| 2 | Колосс Переполнения | `kit2` L60 | глава 2: Колосс Переполнения: ряды шаров с дырой и падающие стек-блоки | L216 |
| 3 | Хозяин Устаревшего Кэша | `kit3` L67 | глава 3: Stale: веера по 3 (фазы 1–2, раз в 2,5 с); фаза 3: веера и ровные очереди по очереди. Инвалидация, копия и байты: staleTick и step | ветка else (общий) |
| 4 | Пакетный Шторм | `kit4` L73 | глава 4: Таймаут: 7 повторов серии пакетов по рельсам, лаг-зоны | L219 |
| 5 | Монарх Лимита | `kit5` L85 | глава 5: Монарх Лимита: монеты, стеклянные стены-ценники, баланс токенов | L219 |
| 6 | Стиратель Реестра | `kit6` L98 | глава 6: Стиратель Реестра: окна «Отклонить» (кнопка), ложные окна, заряд | L219 |
| 7 | Тень | `kit7` L107 | глава 7: Тень: эхо-след, переворот гравитации, «Тьма» с тремя байтами по порядку | ветка else (общий) |
| 8 | Летописец Забвения | `kit8` L114 | глава 8: Летописец Забвения: паттерны боссов 1–6, ИИ берёт те, от которых игрок страдает больше; фаза 4 «Дамп» | L221 |
| 9 | Страж Тишины | `kit9` L119 | глава 9: Страж Тишины: осколки, серии «Замри» (длина растёт после успеха), фальшивый HUD | L221 |
| 10 | Кернел | `kit10` L125 | глава 10: Кернел: Память (призраки), Терминал (окна и исчезающие платформы), Ядро (паттерны 1–9 по 8 с), Ноль (мост) | ветка else (общий) |

Уровни 1–99: сценарии в `levels.js`, рисование в `levelview.js`, сложность `levelD` в `engine.js`. Фон/палитра: `art.js`. Герой: `spark.js` (кадры в `spark/spark.png`).

### Ключи localStorage

- `kairema.game.v1`: game.js

### Тесты (`docs/tests`)

- `balance.js` (42 строк): Баланс уровней: node docs/tests/balance.js [L1,L2,...] Два бота с одинаковым поиском, но разными кнопками: - полный: тап и удержание (как бот в bot.js); - короткий: тольк
- `boss12.test.js` (83 строк): Тест боссов 1 и 2 (v3, раздел 4) без браузера: node docs/tests/boss12.test.js
- `boss345.test.js` (73 строк): Тест логики боссов 3–5 (0.23.0) без браузера: node docs/tests/boss345.test.js Проверяет правила из docs/design/BOSSES_3-5_TD.md: фазы, зоны, лаг, обрыв, серии, токены, ст
- `boss678.test.js` (83 строк): Тест логики боссов 6–8 (0.24.0) без браузера: node docs/tests/boss678.test.js Проверяет правила docs/design/BOSSES_6-8_TD.md (раздел 5): фазы, стирание полок, окна, бумаж
- `boss810.test.js` (19 строк): Тест механик боссов 7–10 (0.22.0) без браузера: node docs/tests/boss810.test.js — новые арены в boss710.js
- `bot.js` (40 строк): Тест-бот для уровней: поиск лучом по макро-действиям (отпустить / нажать / держать), шаг 5 кадров, горизонт 0,75 с.
- `buffs.test.js` (54 строк): Баффы кода (0.20.0): PATCH, DEBUG, COMPILE, PING. Проверка логики (движок), без рисования. Запуск: node docs/tests/buffs.test.js
- `controls.test.js` (110 строк): Управление прыжком (0.20.2): источники касаний и клавиш, жесты, окна прыжка в движке.
- `engine.test.js` (141 строк): Тест логики без браузера: node docs/tests/engine.test.js
- `feel.test.js` (76 строк): Ощущение игры (0.17.22): облики за Потеряшек и звёзды, событие посадки на платформу (для проседания), погоня за спиной на 25 и 27.
- `levels.test.js` (73 строк): Тесты уровней 1–29: node docs/tests/levels.test.js (долго: бот ищет путь лучом, ~1 мин)
- `levels1117.test.js` (24 строк): Уровни 11–17 (0.13.7): «азартные» сценарии.
- `levels15.test.js` (15 строк): Уровни 1–5 (0.13.2): препятствий не меньше чем в 1,5 раза больше, чем в 0.13.0, длина не больше прежней, полный бот проходит с потерей не больше одного сердца, простой бо
- `levels2549.old.json` (122 строк): 
- `levels2549.test.js` (37 строк): Уровни 25–49 (0.17.0): длительность растёт по главам, как в Red Ball 4 (не длиннее прежней: уровень 49 — не длиннее прежней); отдельных препятствий на 1000 px не меньше 1
- `levels5359.test.js` (25 строк): Уровни 53–59 (0.19.0, глава 6 «Реестр»): вручную.
- `levels6165.test.js` (28 строк): Уровни 61–65 (0.20.11, глава 7 «Изнанка»): вручную, ритм 88 BPM (bt), постоянная скорость (fix).
- `levels69.test.js` (15 строк): Уровни 6–9 (0.13.3): препятствий не меньше чем в 1,5 раза больше, чем в 0.13.0, длина не больше прежней, полный бот проходит с потерей не больше двух сердец, простой бот 
- `owner.test.py` (73 строк): Доступ владельца (0.24.0): без флага экран «Уровни» закрыт; 5 нажатий на заголовок открывают окно кода; верный код открывает все уровни и боссы, ещё раз верный код снимае
- `parkour.test.js` (101 строк): Тест новых паркур-блоков (батут, хрупкий блок, провод, магнитная стена, портал-инвертор, потолочные шипы, ускоритель) без браузера: node docs/tests/parkour.test.js.
- `pointers.test.js` (61 строк): Байты-указатели и отскок от Потеряшки (0.17.20).
- `ramp.test.js` (29 строк): Лестница уровней 11–29 (0.17.21), правило docs/ai/LEVEL_RAMP.md.
- `simplebot.js` (19 строк): Простой бот (контроль сложности): видит только ближайшую опасность впереди и ставит один тап, когда она ближе 95 px.
- `standalone.test.py` (130 строк): Тест отдельной игры: запускается без Kairema, меню, игра, пауза, «Назад», нет ошибок страницы.
- `systems.test.js` (46 строк): Системы «движка 2.0»: сохранение и миграции, флаги выборов, режимы помех, реестр способностей.
- `touch.test.py` (53 строк): Касания и клавиши в живой игре (0.20.2): два пальца, клавиша, пауза и потеря фокуса не ломают уровень.
- `ui.test.js` (58 строк): ui.test.js: статический аудит оформления (без браузера).
- `ui.test.py` (54 строк): Браузерные проверки оформления 0.17.13: шапка с «назад» не уезжает при прокрутке (уровни, архив, история), музыка играет и выключается переключателем «Звук», пауза показы

### Документы (`docs`)

- `ARCHITECTURE.md`: Архитектура «Байт-прыгуна»
- `BOSSES.md`: Боссы и сложность уровней (проект механик)
- `CHANGELOG.md`: История версий
- `CLAUDE_GUIDE.md`: Руководство для Клауда: как работать с «Байт-прыгуном»
- `MAP.md`: Карта кода «Байт-прыгуна»
- `PLAN.md`: План: три части
- `PROMPT_FOR_NEW_CLAUDE.md`: Промпт для нового Клауда (скопируй в начало чата)
- `RETURN_TO_KAIREMA.md`: Как вернуть игру в Kairema
- `STORY.md`: Сюжет
- `STORY_BIBLE.md`: Кенотаф: Нулевой Ключ
<!-- AUTO:END -->
