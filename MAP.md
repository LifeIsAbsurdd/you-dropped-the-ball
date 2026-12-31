# You Dropped The Ball — Codebase Map (`v131 WIP`)

Quick-reference guide to every file in `/workspace/ydtb-site`, exact script load order, shared globals, and where to jump for any change.

> **Classic scripts only.** All files load via `<script src="...?v=131cpXX">` in `index.html` so both GitHub Pages and the single-file Google Drive backup (`/workspace/pack_ydtb_single.mjs`) work identically with zero bundler step.

---

## 1. Script Load Order & Module Directory

### Entry, Styles & Libraries
| # | File | Lines | Owns | Key Globals / Exports |
|---|------|------:|------|-----------------------|
| — | `index.html` | 67 | Page shell, `#c` canvas, build meta `ydtb-build`, cache-busted script tags | — |
| — | `css/styles.css` | 36 | Fonts (`Press Start 2P`, `Silkscreen`), viewport layout, canvas styling | — |
| 1 | `js/vendor/matter.min.js` | 6 | Matter.js 2D rigid-body physics engine | `window.Matter` |
| 2 | `js/core/assets-manifest.js` | 1 | Asset URL manifest | `window.YDTB_ASSETS` |
| 3 | `js/scene/apt-shaders.js` | 2,727 | WebGL2 vertex + split fragment shaders: interior (`FRAG_INT_SRC`), exterior (`FRAG_EXT_SRC`), weather/glass (`FRAG_WEATHER_SRC`) | `window.REAL_APT_SHADERS` |
| 4 | `js/scene/cat-3d.js` | 2,606 | V2.4 procedural 3D articulated cat rig, fur shader patch, coats, motion states | `window.REAL_APT_CAT_V2` |

### 3D Street Vehicles (`js/vehicles/`)
All 9 files share geometry primitives and Safe Max helpers via `window.YDTB_VEHICLES_COMMON`.
| # | File | Lines | Owns | Key Globals / Exports |
|---|------|------:|------|-----------------------|
| 5 | `js/vehicles/vehicles-common.js` | 637 | `CabMeshBuilder`, `PAL`, vector math, deduplicated Safe Max helpers (`lightHelpers` / `darkHelpers`) & palettes (`FLEET`, `SPORT`, `B1`) | `window.YDTB_VEHICLES_COMMON` |
| 6 | `js/vehicles/cab.js` | 852 | NYC Yellow Cab tiers | `buildCabCurrent`, `buildCabSafeMax`, `buildCabUltra`, `CabModels` |
| 7 | `js/vehicles/fleet.js` | 446 | Core NYC street fleet: Pickup, Bus, Sedan, Delivery Van | `buildPickupSafeMax`, `buildBusSafeMax`, `buildSedanSafeMax`, `buildDeliveryVanSafeMax`, `FleetModels` |
| 8 | `js/vehicles/sports-car.js` | 252 | Sports Car | `buildSportsCarSafeMax`, `SportsCarModel` |
| 9 | `js/vehicles/batch1.js` | 952 | Truck+Boat, Fire Truck, Ice Cream Truck, Muscle Car, Ambulance | `buildTruckBoatSafeMax`, `buildFireTruckSafeMax`, `buildIceCreamTruckSafeMax`, `buildMuscleCarSafeMax`, `buildAmbulanceSafeMax`, `Batch1Models` |
| 10 | `js/vehicles/batch2.js` | 874 | Truck+JetSki, Garbage Truck, Food Truck, SUV, Stretch Limo | `buildTruckJetSkiSafeMax`, `buildGarbageTruckSafeMax`, `buildFoodTruckSafeMax`, `buildSuvSafeMax`, `buildStretchLimoSafeMax`, `Batch2Models` |
| 11 | `js/vehicles/batch3.js` | 946 | Mail Truck, Concrete Mixer, Camper Van, Hatchback, Tow Truck | `buildMailTruckSafeMax`, `buildConcreteMixerSafeMax`, `buildCamperVanSafeMax`, `buildHatchbackSafeMax`, `buildTowTruckSafeMax`, `Batch3Models` |
| 12 | `js/vehicles/beater.js` | 407 | Beat-Up Commuter Sedan + steelie wheel helper | `buildBeaterSedanSafeMax` |
| 13 | `js/vehicles/police.js` | 729 | NYC Police Car (#23) + lightbar flash overlays | `buildPoliceCarSafeMax`, `buildPoliceCarFlashData`, `PoliceCarModel` |

### 3D Apartment & Street Scene Geometry (`js/scene/`)
Internal shared namespace: `window._YDTB_SCENE`. Final public API assembled in `bus-stop.js` as `window.REAL_APT_SCENE`.
| # | File | Lines | Owns | Key Exports |
|---|------|------:|------|-------------|
| 14 | `js/scene/scene-common.js` | 155 | Room dimensions (`XW`, `WIN`, `STOOL`, `DESK`, `BULB`, `CAL`, `CORK`, `ALBUM_SPOT`, `STANDING_SPOTS`), vector math, `MeshBuilder` | `_YDTB_SCENE.*` |
| 15 | `js/scene/textures.js` | 1,092 | Procedural 2D canvases: crooked painting, corkboard (`CORK_LAYOUT`), DTB pack art loader, props atlas | `makePaintingCanvas`, `makeCorkboardCanvas`, `makePropsAtlas` |
| 16 | `js/scene/room.js` | 1,640 | Static room geometry (floor, walls, baseboards, window frame, desk, 80s PC/CRT/power cord, stool, calendar, corkboard) + `pcPluggedIn` | `buildStaticScene`, `ensureOutwardCCW`, `window.pcPluggedIn` |
| 17 | `js/scene/door.js` | 417 | Front door canvas/brass PLAY plaque/mesh, Edison bulb, sunbeams, 4-layer weather curtains, window glass | `buildDoorMesh`, `buildWeatherCurtainsMesh`, `buildWindowGlassMesh` |
| 18 | `js/scene/traffic.js` | 1,411 | Street fleet spawner, wheel-arch fixer, breakdown lane routing, car poses, traffic lull schedule, police flash meshes | `updateStreetCarPoses`, `buildStreetCarsMesh`, `buildPoliceFlashMeshes` |
| 19 | `js/scene/street-audio.js` | 342 | Spatial WebAudio street traffic synthesizer & blocked-speed horn mini-event | `hornEventStep`, `streetAudioSpatial`, `updateStreetTrafficAudio` |
| 20 | `js/scene/cat-album.js` | 414 | Cat V2 mesh/coat/tail animation wrapper, DTB pack stack mesh, 3D Card Album mesh | `buildCatMesh`, `buildPackStackMesh`, `buildAlbumMesh` |
| 21 | `js/scene/pedestrians.js` | 2,205 | Living street pedestrians, wind flag, breakdown event/director, crooked painting mini-game 3D nail/hammer mesh | `buildLivingStreetMeshes`, `evaluateLivingStreetFrame`, `buildPaintingMiniGameMesh` |
| 22 | `js/scene/bus-stop.js` | 303 | NYC Bus Stop shelter/glass/adults meshes + assembles `window.REAL_APT_SCENE` | `window.REAL_APT_SCENE` |

### WebGL2 Renderer
| # | File | Lines | Owns | Key Globals / Exports |
|---|------|------:|------|-----------------------|
| 23 | `js/apt/apt-renderer.js` | 1,840 | WebGL2 context, GPU-baked wall/floor/wood textures, 3 shader programs (`progInt`, `progExt`, `progWeather`), VBO uploads, draw loop | `window.REAL_APT_GL` |

### Apartment Runtime, Camera, Physics & Overlays (`js/apt/`)
Internal shared namespace: `window._YDTB_APT`. Final public API exported in `overlays-export.js` as `window.REAL_APT`.
| # | File | Lines | Owns | Key Functions |
|---|------|------:|------|---------------|
| 24 | `js/apt/state-camera.js` | 726 | Room state, painting mini-game logic, camera/standing spots, weather/time/solar cycle, 3D→2D projection | `getTimeInfo`, `setWeather`, `proj`, `unprojFloor` |
| 25 | `js/apt/cat-physics.js` | 1,075 | Apartment SFX, cat purr audio, cat AI wandering, grab/carry/throw/bump/settle/airStep physics | `aiStep`, `airStep`, `placeHeldRoom`, `releaseCat` |
| 26 | `js/apt/painters.js` | 1,289 | 2D fallback room painters (hallway, door, window, desk, stool, bulb, cat) + shared UI button helpers | `buildRoom`, `drawCat`, `drawWeatherButton` |
| 27 | `js/apt/render-loop.js` | 753 | Camera transitions (`camStep`), DPR-aware host backing store, bloom pass, main `draw()` frame loop | `camStep`, `syncBackingStore`, `draw` |
| 28 | `js/apt/input.js` | 1,029 | Hotspots, pointer/wheel/touch handlers, 3D cat inspect mode, zoomWindow/Calendar/Corkboard/PC, PC close guard | `onPointerDown`, `zoomWindow`, `zoomPc`, `stepBack` |
| 29 | `js/apt/pc-desktop.js` | 196 | CRT scanline overlay, glass quad projection, live PC OS rendering on monitor | `drawPcOsOnGlass`, `drawPcDesktop` |
| 30 | `js/apt/calendar.js` | 1,015 | Wall calendar month art, bill lookups, canvas renderer, sharp close-up calendar overlay, month navigation & clicks | `renderCalendarCanvas`, `drawSharpCalendar`, `onCalendarClick` |
| 31 | `js/apt/corkboard-album.js` | 998 | 3D Card Album grab/zoom animation & room overlay; Corkboard live state, hits, hand picker, sharp overlay | `computeAlbumPose`, `openAlbumFromRoom`, `drawSharpCorkboard` |
| 32 | `js/apt/overlays-export.js` | 303 | 2D window weather overlay (`drawWindowWeather`) & `window.REAL_APT` public API export | `window.REAL_APT` |

### Data & Music Worker
| # | File | Lines | Owns | Key Globals |
|---|------|------:|------|-------------|
| 33 | `js/core/music-worker.js` | 7 | Procedural music synthesizer engine + Web Worker source (spawned via Blob URL; works in single-file HTML) | `window.YDTB_MUSIC_WORKER_ENG`, `window.YDTB_MUSIC_WORKER_ONMESSAGE` |
| 34 | `data/levels-campaign.js` | 12 | Campaign levels 11–19 (`YDTB1:...` serialized definitions) | `window.YDTB_LEVELS_11_19` |
| 35 | `data/levels-test20.js` | 723 | Dev Mode Test Levels 21–42 (20 hand-crafted levels) | `window.YDTB_V123_L20` |

### Core Game Logic, Screens & DTB Engine (`js/core/` — 31 focused modules)
Internal shared namespace: `window._YDTB_CORE` (`_C`). Key shared state variables: `currentScreen`, `runBank`, `levelIndex`, `ballsLeft`, `activeBalls`, `boardObjects`, `boardCups`, `simFrame`, `dropState`, `ctx2d`, `uiHitboxes`, `levelEarned`, `activeSkin`, `cameraMode`, `SAVE_KEY_RUN`, `SAVE_KEY_CHECKPOINT`, `SAVE_KEY_SETTINGS`.

| # | File | Lines | Owns | Key Functions / Exports |
|---|------|------:|------|-------------------------|
| 36 | `js/core/state-saves.js` | 1,488 | Matter.js bindings, game constants, seeded RNG, campaign level configs & boss-arena defs | `createSeededRng`, `Ra`, `p0`, `Er` |
| 37 | `js/core/dtb-boss-ai.js` | 1,443 | DTB Boss AI, procedural boss art, boss HUD & boss entity render | `generateBossArt`, `drawBossHud`, `drawBossEntity` |
| 38 | `js/core/audio-items.js` | 1,635 | localStorage save/load snapshots, ball items, WebAudio SFX, music worker bridge & pixel text draw | `buildSaveSnapshot`, `loadSavedRun`, `restoreSaveSnapshot`, `flushAllSaves`, `playSfxCue`, `playSampledSfx`, `drawPixelText` |
| 39 | `js/core/dtb-board-setup.js` | 2,353 | DTB board geometry, sky/backgrounds, level init, walls, panes, slots, cups, pegs, bumpers, paddles & hippo | `resetBoardObjects`, `formatDollars`, `formatWorth`, `hippoFull` |
| 40 | `js/core/dtb-obstacles-rings.js` | 2,701 | DTB rings & hazard triggers, acid/sharks/megalodon, star combo, splitters, ghosts, conveyors, geysers & spinners | `updateBoardTriggers`, `drawBoardObjects`, `awardBonusMoney`, `fillRect2d` |
| 41 | `js/core/dtb-collision-sim.js` | 2,496 | DTB physics tick, cup stages, ball/ring/cup collisions, glass shatter & win/loss flow | `stepPhysicsFrame`, `rebuildLevelPhysics`, `startLevel`, `dropCurrentBall`, `payLevelDebt`, `handleModalAction` |
| 42 | `js/core/dtb-fx-hud.js` | 1,698 | DTB special items & FX (acid/grenade/water), DTB HUD buttons & item shop | `useSpecialItem`, `detonateGrenade`, `drawDtbHud`, `getHudButtons`, `handleHudButton`, `openItemShop`, `buyShopItem` |
| 43 | `js/core/dtb-save-packlab.js` | 1,201 | Ball skins/themes, debounced economy save, redo pricing, pack open & dev pack lab | `setBallSkin`, `scheduleEconomySave`, `useRedo`, `openOwnedPack`, `drawPackLabScreen`, `drawUiButton` |
| 44 | `js/core/card-holo-fx.js` | 1,645 | Card holo shader/canvas, burst/shatter FX, card collection counts & save, PC desktop/bills/stores menus | `drawCardHoloOverlay`, `handlePcDesktopTap`, `drawPcBillsScreen`, `drawPcStoresMenu`, `v122SaveCol` |
| 45 | `js/core/tradeup-screen.js` | 2,523 | Choir audio, Wildcard picker, Trade-Up UI & 4 reveal FX, pixel glyph font, Data/Profile & PC Other menu | `v124Wild*`, `v123T*`, `v122Tr*`, `drawDataProfileScreen`, `drawPcOtherMenu` |
| 46 | `js/core/album-viewer.js` | 1,423 | Card Album flip viewer, binder rings, slabs & pages | `AVpage`, `AVflip`, `AVmatUpgrade`, `v122FlipDraw` |
| 47 | `js/core/casino-plinko-slots.js` | 2,414 | Legacy pack-open test, Plinko, Slot Machine & Gamble Lab | Plinko, slots, gamble lab |
| 48 | `js/core/casino-roulette-tut.js` | 1,452 | Roulette, How-to-Play tutorial & casino idle/throw animations | Roulette & tutorial |
| 49 | `js/core/economy-rent.js` | 2,695 | Rent & early-pay, bills, paycheck, worldtimeapi sync, transitions, hand-card mini-game & furniture shop | `refreshRentStatus`, `getBillsForDate`, `payBillByKind`, `payElectricBill`, `drawPaycheckScreen`, `transitionToScreen`, `addItemToStoreCart` |
| 50 | `js/core/bony-cards-store.js` | 1,125 | Bony Cards dark-mode TCG storefront, cart & checkout | `bcStore`, `bcCheckout`, `bcDone`, `drawPackStorePage` |
| 51 | `js/core/web-stores-room2d.js` | 2,483 | Paws & Co web pages, 2D apartment furniture layout, media & 2D cat/domicile UI | `a0`, Paws & Co, 2D room |
| 52 | `js/core/pack-vortex-v122.js` | 1,351 | Pack opening v122 vortex animation & pack selection | `v122Vortex`, `v122Suck`, `v122BH` |
| 53 | `js/core/store-screen-routing.js` | 1,421 | PC store screen rendering, navigation & pointer routing | `drawWebStorePage`, `renderActiveWebStore`, `handleWebStoreTap`, `renderMenuFrame`, `handleMenuTap` |
| 54 | `js/core/menus-items.js` | 2,053 | DTB main renderer, modal dialogs, items/shop equip drawer & pause/redo HUD handlers | `renderDtbFrame`, `buildModalLayout`, `drawModalDialog` |
| 55 | `js/core/editor-ui.js` | 1,515 | Level loader (`Y4`), `#led` level editor UI, buttons & floor/plate builders | `Y4`, `#led` editor UI |
| 56 | `js/core/editor-objects-io.js` | 1,413 | Level editor object palette, vessels & saved levels export/import | Editor palette & export/import |
| 57 | `js/core/main-loop-input.js` | 1,404 | Main loop boot init, rAF ticker & pointer/touch/key input helpers (`_C._mlParts` #1) | rAF loop & input |
| 58 | `js/core/main-loop-screens.js` | 1,932 | Main loop screen renderers & interactive UI dispatchers (`_C._mlParts` #2) | Screen dispatch |
| 59 | `js/core/main-loop-frame.js` | 1,411 | Main loop frame draw, HUD overlays & event bindings (`_C._mlParts` #3) | Frame draw & events |
| 60 | `js/core/main-loop-api.js` | 1,081 | `window.GAME` public bridge API & main-loop `_C.e6` boot trigger (`_C._mlParts` #4) | `window.GAME` |
| 61 | `js/core/dev-inspect.js` | 1,131 | Dev test levels 21–42 runner, dev pack test, Holo Viewer, 3D Card Inspect, Tap Flipper | `v123L20Play`, `hvOpen`, `ciYaw`, `ciPitch`, `ciDraw` |
| 62 | `js/core/pack-opening-v3.js` | 1,638 | v126 "Just One MORE!" v3 pack opening engine & environment | `window.V126JOM` |
| 63 | `js/core/pc-dtb-desktop.js` | 1,121 | v126 DTB OS v1.0 desktop chrome, icons, scroll & Search Browser (`_C._dtbOs` #1) | `SB_*`, `dtbWindow`, `dsk*` |
| 64 | `js/core/pc-dtb-sets.js` | 1,624 | v126 DTB OS Card Sets app (`_C._dtbOs` #2) | `cs*`, `fs*`, `dtbSets*` |
| 65 | `js/core/pc-dtb-apps.js` | 1,095 | v126 DTB OS `dtb6Apps` (Paycheck, Bills, Ledger, Bank & Settings apps) (`_C._dtbOs` #3) | `dtb6Apps` |
| 66 | `js/core/hand-game-boot.js` | 490 | v129 hand-game helpers/rules & `apartment-3d` bridge hooks | Hand-game & boot bridge |

### Tail Helpers
| # | File | Lines | Owns | Key Globals |
|---|------|------:|------|-------------|
| 67 | `js/core/perf-predecode.js` | 59 | Background image pre-decoding for smooth card/UI frames | — |
| 68 | `js/core/wip-fps.js` | 42 | WIP FPS + frame-time ms overlay (`#ydtb-wip-fps`) | — |
| 69 | `js/apt/eviction-tent.js` | 1,026 | Eviction tent scene & transition logic | `window.REAL_TENT` |

---

## 2. "Where to Change X" Quick Index

| Feature / Task | Primary File(s) |
|---|---|
| **DTB rings (one-time trigger, drawing, reset)** | `js/core/dtb-obstacles-rings.js` (`updateBoardTriggers`, `drawBoardObjects`, `awardBonusMoney`) & `js/core/dtb-board-setup.js` (`resetBoardObjects`) |
| **DTB physics tick, ball drop, cups, scoring & reveal flow** | `js/core/dtb-collision-sim.js` (`stepPhysicsFrame`, `rebuildLevelPhysics`, `startLevel`, `dropCurrentBall`, `payLevelDebt`) & `js/core/dtb-fx-hud.js` (`drawDtbHud`, `handleHudButton`) |
| **DTB Boss AI & boss art** | `js/core/dtb-boss-ai.js` (`generateBossArt`, `drawBossHud`, `drawBossEntity`) |
| **Card album flip-up prompt / album pages** | `js/core/album-viewer.js` (`AVpage`, `AVflip`) & `js/apt/corkboard-album.js` (3D grab/open) |
| **Monitor power button & first-launch monitor state** | `js/scene/room.js` (3D CRT chin LED square, extra.w=4 tag), `js/scene/apt-shaders.js` (CRT power animation uniforms `uCrtV/uCrtH/uCrtLine/uCrtFlash`, LED `uMonLed` red/green), `js/apt/apt-renderer.js` (uploads them; fractional `uPowerOn` glow), `js/apt/pc-desktop.js` (`monPwr*` state, pcZoom-only square button tap, CRT on/off animation, off-screen green "STEP AWAY" text that steps back via `transitionToScreen("main")`, first-launch pop-up; keys `glassdrop.live121.monitorPower`, `glassdrop.live121.monitorPowerHintDone`), `js/apt/render-loop.js` (glow level, no static freeze during animation), `js/core/economy-rent.js` (sit-down startup audio only while monitor on) |
| **Rent, early-pay prices, bills, paycheck & economy** | `js/core/economy-rent.js` (`refreshRentStatus`, `getBillsForDate`, `payBillByKind`, `payElectricBill`, `drawPaycheckScreen`) & `js/apt/calendar.js` (`getCalendarBillsForDay`) |
| **Wall calendar (past days X'd out, 24 month pictures)** | `js/apt/calendar.js` (`CALENDAR_MONTH_IMAGES`, `renderCalendarCanvas`, `drawSharpCalendar`) |
| **Stool camera head-turn clamping** | `js/apt/state-camera.js` (`winCloseLook`) & `js/apt/input.js` (pointer drag) |
| **3D Card Inspect (PC optimization & holo)** | `js/core/dev-inspect.js` (`ciYaw`/`ciPitch`, `ciDraw`) & `js/core/card-holo-fx.js` (`drawCardHoloOverlay`) |
| **Dark stormy night, room lighting & lightning** | `js/apt/render-loop.js` (`draw`, `lightMix`), `js/scene/apt-shaders.js` (`FRAG_INT_SRC`, `FRAG_EXT_SRC`), `js/apt/apt-renderer.js` |
| **Weather curtains & window glass raindrops** | `js/scene/apt-shaders.js` (`FRAG_WEATHER_SRC`), `js/scene/door.js`, `js/apt/apt-renderer.js` (`progWeather`) |
| **Cat behavior, sill paws, petting view & coat** | `js/apt/cat-physics.js` (AI/physics), `js/scene/cat-3d.js` (rig/pose), `js/scene/cat-album.js` (mesh wrapper) |
| **Individual street vehicles** | `js/vehicles/<group>.js` (mesh) + `js/scene/traffic.js` (spawning/routing) |
| **Pedestrians, breakdown & NYC bus stop** | `js/scene/pedestrians.js` & `js/scene/bus-stop.js` |
| **Street traffic spatial audio & horns** | `js/scene/street-audio.js` |
| **Bony Cards storefront & PC web stores** | `js/core/bony-cards-store.js` (`bcStore`, `bcCheckout`) & `js/core/store-screen-routing.js` (`renderActiveWebStore`, `handleWebStoreTap`) |
| **PC DTB OS desktop, Card Sets & apps** | `js/core/pc-dtb-desktop.js`, `js/core/pc-dtb-sets.js`, `js/core/pc-dtb-apps.js` |
| **Trade-Up, Wildcard picker & Data/Profile** | `js/core/tradeup-screen.js` (`v124Wild*`, `v123T*`, `drawDataProfileScreen`) |
| **Pack opening (v3 & v122 vortex)** | `js/core/pack-opening-v3.js` & `js/core/pack-vortex-v122.js` |
| **Casino (Plinko, Slots, Roulette, Gamble Lab)** | `js/core/casino-plinko-slots.js` & `js/core/casino-roulette-tut.js` |
| **Level editor & saved levels** | `js/core/editor-ui.js` & `js/core/editor-objects-io.js` |
| **Campaign & dev test level data** | `data/levels-campaign.js` & `data/levels-test20.js` |
| **Saves / localStorage** | `js/core/audio-items.js` (`buildSaveSnapshot`, `loadSavedRun`, `restoreSaveSnapshot`, `flushAllSaves`) & `js/core/dtb-save-packlab.js` (`scheduleEconomySave`) |
| **Music synthesizer & SFX** | `js/core/music-worker.js` & `js/core/audio-items.js` (`playSfxCue`, `playSampledSfx`, `ensureAudioContext`) |
| **Main rAF loop & `window.GAME` bridge** | `js/core/main-loop-input.js`, `js/core/main-loop-screens.js`, `js/core/main-loop-frame.js`, `js/core/main-loop-api.js` |
| **Eviction tent** | `js/apt/eviction-tent.js` |
| **Single-file Google Drive backup packer** | `/workspace/pack_ydtb_single.mjs` |
