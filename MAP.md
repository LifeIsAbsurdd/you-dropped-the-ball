# You Dropped The Ball — Codebase Map (`131cp84`)

Quick-reference guide to every file in `/workspace/ydtb-site`, exact script load order, shared globals, and where to jump for any change.

> **Classic scripts only.** All files load via `<script src="...?v=131cpXX">` in `index.html` so both GitHub Pages and the single-file Google Drive backup (`/workspace/pack_ydtb_single.mjs`) work identically with zero bundler step.

---

## 1. Script Load Order & Module Directory

The numbered rows below follow all 105 scripts in `index.html` in exact load order.

### Entry & Styles

| # | File | Lines | Owns | Key Globals / Exports |
|---|------|------:|------|-----------------------|
| — | `index.html` | 121 | Page shell, `#c` canvas, build meta `ydtb-build`, cache-busted script tags | — |
| — | `css/styles.css` | 36 | Fonts (`Press Start 2P`, `Silkscreen`), viewport layout, canvas styling | — |

### Entry & Libraries

| # | File | Lines | Owns | Key Globals / Exports |
|---|------|------:|------|-----------------------|
| 1 | `js/core/fresh-start.js` | 62 | Loaded first; `fresh=1` clears saves, browser storage, caches and service workers, then removes itself from the URL | — |
| 2 | `js/vendor/matter.min.js` | 6 | Matter.js 2D rigid-body physics engine | `window.Matter` |
| 3 | `js/core/assets-manifest.js` | 1 | Asset URL manifest | `ASSETS` |
| 4 | `js/scene/apt-shaders.js` | 2,811 | WebGL2 vertex + split fragment shaders: interior (`FRAG_INT_SRC`), exterior (`FRAG_EXT_SRC`), weather/glass (`FRAG_WEATHER_SRC`) | `window.REAL_APT_SHADERS` |

### Hallway Shaders, Textures & Doors, and 3D Cat

| # | File | Lines | Owns | Key Globals / Exports |
|---|------|------:|------|-----------------------|
| 5 | `js/scene/hallway-dtb-room-shader.js` | 59 | Dark DTB room shader: doorway light wedge and glowing eyes | `window.YDTB_DTB_ROOM_SHADER` |
| 6 | `js/scene/dtb-eyes-intro.js` | 50 | Pupil turn-in animation when the DTB door opens | `window.YDTB_DTB_EYES_INTRO` |
| 7 | `js/scene/hallway-window-night.js` | 68 | Hallway window night sky: 18 stars per window; moon only in `win_se` | `window.YDTB_HALL_WINDOW_NIGHT` |
| 8 | `js/scene/hallway-window-sky.js` | 88 | Hallway window sky, drifting clouds and clear glass | `window.YDTB_HALL_WINDOW_SKY` |
| 9 | `js/scene/hallway-walk-tiles.js` | 156 | Cracked and bloodied floor markings at hallway walk spots | `window.YDTB_HALL_WALK_TILES` |
| 10 | `js/scene/hallway-textures.js` | 101 | Hallway plaster and floor photo textures | `window.YDTB_HALL_TEXTURES` |
| 11 | `js/scene/hall-door-textures.js` | 73 | Hallway door paint and chipped-paint masks | `window.YDTB_HALL_DOOR_TEXTURES` |
| 12 | `js/scene/hall-door-coded-shader.js` | 52 | Shader for worn green paint on coded hallway doors | `window.YDTB_HALL_DOOR_CODED_GLSL` |
| 13 | `js/scene/hall-door-lights.js` | 17 | Fixed section lighting for coded hallway doors | `window.YDTB_HALL_DOOR_LIGHTS` |
| 14 | `js/scene/hall-door-coded.js` | 313 | Coded hallway door geometry, hardware and section ranges | `window.YDTB_HALL_DOOR_CODED` |
| 15 | `js/scene/hallway-shader.js` | 261 | Hallway walls, floors, windows and lighting shader | `window.REAL_APT_SHADERS.FRAG_HALL_SRC` |
| 16 | `js/scene/cat-3d.js` | 2,608 | V2.4 procedural 3D articulated cat rig, fur shader patch, coats, motion states | `window.CAT_RIG_V2`, `window.CAT_MOTION_V2`, `window.CAT_SHADER_V2_4` |

### 3D Street Vehicles (`js/vehicles/`)

All 9 files share geometry primitives and Safe Max helpers via `window.YDTB_VEHICLES_COMMON`.

| # | File | Lines | Owns | Key Globals / Exports |
|---|------|------:|------|-----------------------|
| 17 | `js/vehicles/vehicles-common.js` | 637 | `CabMeshBuilder`, `PAL`, vector math, deduplicated Safe Max helpers (`lightHelpers` / `darkHelpers`) & palettes (`FLEET`, `SPORT`, `B1`) | `window.YDTB_VEHICLES_COMMON` |
| 18 | `js/vehicles/cab.js` | 852 | NYC Yellow Cab tiers | `buildCabCurrent`, `buildCabSafeMax`, `buildCabUltra`, `CabModels` |
| 19 | `js/vehicles/fleet.js` | 446 | Core NYC street fleet: Pickup, Bus, Sedan, Delivery Van | `buildPickupSafeMax`, `buildBusSafeMax`, `buildSedanSafeMax`, `buildDeliveryVanSafeMax`, `FleetModels` |
| 20 | `js/vehicles/sports-car.js` | 252 | Sports Car | `buildSportsCarSafeMax`, `SportsCarModel` |
| 21 | `js/vehicles/batch1.js` | 952 | Truck+Boat, Fire Truck, Ice Cream Truck, Muscle Car, Ambulance | `buildTruckBoatSafeMax`, `buildFireTruckSafeMax`, `buildIceCreamTruckSafeMax`, `buildMuscleCarSafeMax`, `buildAmbulanceSafeMax`, `Batch1Models` |
| 22 | `js/vehicles/batch2.js` | 874 | Truck+JetSki, Garbage Truck, Food Truck, SUV, Stretch Limo | `buildTruckJetSkiSafeMax`, `buildGarbageTruckSafeMax`, `buildFoodTruckSafeMax`, `buildSuvSafeMax`, `buildStretchLimoSafeMax`, `Batch2Models` |
| 23 | `js/vehicles/batch3.js` | 946 | Mail Truck, Concrete Mixer, Camper Van, Hatchback, Tow Truck | `buildMailTruckSafeMax`, `buildConcreteMixerSafeMax`, `buildCamperVanSafeMax`, `buildHatchbackSafeMax`, `buildTowTruckSafeMax`, `Batch3Models` |
| 24 | `js/vehicles/beater.js` | 407 | Beat-Up Commuter Sedan + steelie wheel helper | `buildBeaterSedanSafeMax` |
| 25 | `js/vehicles/police.js` | 729 | NYC Police Car (#23) + lightbar flash overlays | `buildPoliceCarSafeMax`, `buildPoliceCarFlashData`, `PoliceCarModel` |

### 3D Apartment & Street Scene Geometry (`js/scene/`)

Internal shared namespace: `window._YDTB_SCENE`. Final public API assembled in `bus-stop.js` as `window.REAL_APT_SCENE`.

| # | File | Lines | Owns | Key Globals / Exports |
|---|------|------:|------|-----------------------|
| 26 | `js/scene/scene-common.js` | 155 | Room dimensions (`XW`, `WIN`, `STOOL`, `DESK`, `BULB`, `CAL`, `CORK`, `ALBUM_SPOT`, `STANDING_SPOTS`), vector math, `MeshBuilder` | `_YDTB_SCENE.*` |
| 27 | `js/scene/cork-painters.js` | 347 | Corkboard note and perk-card painters shared by the texture and lifted-paper views | `drawCorkNote`, `drawCorkPerkCard` |
| 28 | `js/scene/textures.js` | 932 | Procedural 2D canvases: crooked painting, corkboard (`CORK_LAYOUT`) using corkboard painters, DTB pack art loader, props atlas | `makePaintingCanvas`, `makeCorkboardCanvas`, `makePropsAtlas` |
| 29 | `js/scene/room.js` | 1,620 | Static room geometry (floor, walls, baseboards, window frame, desk, 80s PC/CRT/power cord, stool, calendar, corkboard) + `pcPluggedIn` | `buildStaticScene`, `ensureOutwardCCW`, `window.pcPluggedIn` |
| 30 | `js/scene/door.js` | 418 | Front door canvas/brass PLAY plaque/mesh, Edison bulb, sunbeams, 4-layer weather curtains, window glass | `buildDoorMesh`, `buildWeatherCurtainsMesh`, `buildWindowGlassMesh` |
| 31 | `js/scene/apt-door-model.js` | 193 | Shared flat apartment door model, wood grain, peephole and hardware | `buildAptDoorModel`, `makeAptDoorSlabCanvas` |
| 32 | `js/scene/traffic.js` | 1,362 | Street fleet spawner, wheel-arch fixer, breakdown lane routing, car poses, traffic lull schedule, police flash meshes | `updateStreetCarPoses`, `buildPoliceFlashMeshes` |
| 33 | `js/scene/street-audio.js` | 344 | Spatial WebAudio street traffic synthesizer & blocked-speed horn mini-event | `hornEventStep`, `streetAudioSpatial`, `updateStreetTrafficAudio` |
| 34 | `js/scene/cat-album.js` | 414 | Cat V2 mesh/coat/tail animation wrapper, DTB pack stack mesh, 3D Card Album mesh | `buildCatMesh`, `buildPackStackMesh`, `buildAlbumMesh` |
| 35 | `js/scene/pedestrians.js` | 2,205 | Living street pedestrians, wind flag, breakdown event/director, crooked painting mini-game 3D nail/hammer mesh | `buildLivingStreetMeshes`, `evaluateLivingStreetFrame`, `buildPaintingMiniGameMesh` |
| 36 | `js/scene/bus-stop.js` | 304 | NYC Bus Stop shelter/glass/adults meshes + assembles `window.REAL_APT_SCENE` | `window.REAL_APT_SCENE` |

### Hallway Scene & Rendering

| # | File | Lines | Owns | Key Globals / Exports |
|---|------|------:|------|-----------------------|
| 37 | `js/scene/hallway.js` | 470 | Apartment exit and loop hallway geometry, spots, doors, windows and lights | `buildHallwayScene`, `getVisibleHallSections` |
| 38 | `js/scene/hallway-dtb-room.js` | 99 | DTB room geometry and eyes; drawn only when the door is open or the camera is inside | `buildDtbRoomMesh`, `dtbRoomVisible` |
| 39 | `js/apt/hallway-return.js` | 83 | Walking back into the apartment, closing the door and turning around | `window.YDTB_HALL_RETURN` |
| 40 | `js/scene/hallway-visibility.js` | 134 | Visibility through connected hallway openings and camera frustum culling | `window.YDTB_HALL_VISIBILITY` |
| 41 | `js/scene/dtb-door-finish.js` | 40 | DTB door leaf lighting and perimeter seams | `window.YDTB_DTB_DOOR_FINISH` |
| 42 | `js/apt/hallway-render.js` | 204 | Hallway shader setup, drawing and culling | `window.YDTB_HALL_RENDER` |
| 43 | `js/apt/enter-door-handoff.js` | 36 | Transition from hallway to apartment rendering when returning through the door | `window.YDTB_ENTER_DOOR_HANDOFF` |

### WebGL2 Renderer

| # | File | Lines | Owns | Key Globals / Exports |
|---|------|------:|------|-----------------------|
| 44 | `js/apt/apt-renderer.js` | 1,913 | WebGL2 context, GPU-baked wall/floor/wood textures, 3 shader programs (`progInt`, `progExt`, `progWeather`), VBO uploads, draw loop | `window.REAL_APT_GL` |

### Apartment Runtime, Camera, Physics & Hallway Input (`js/apt/`)

Internal shared namespace: `window._YDTB_APT`. Final public API exported in `overlays-export.js` as `window.REAL_APT`.

| # | File | Lines | Owns | Key Globals / Exports |
|---|------|------:|------|-----------------------|
| 45 | `js/apt/state-camera.js` | 763 | Room state, painting mini-game logic, camera/standing spots, weather/time/solar cycle, 3D→2D projection | `getTimeInfo`, `setWeather`, `proj`, `unprojFloor` |
| 46 | `js/apt/cat-physics.js` | 1,080 | Apartment SFX, cat purr audio, cat AI wandering, grab/carry/throw/bump/settle/airStep physics | `aiStep`, `airStep`, `placeHeldRoom`, `releaseCat` |
| 47 | `js/apt/painters.js` | 1,289 | 2D fallback room painters (hallway, door, window, desk, stool, bulb, cat) + shared UI button helpers | `buildRoom`, `drawCat`, `drawWeatherButton` |
| 48 | `js/apt/bulb-halo-occlusion.js` | 59 | Draws the bulb halo only when the bulb is visible | `bulbHaloVisible` |
| 49 | `js/apt/render-loop.js` | 852 | Camera transitions (`camStep`), DPR-aware host backing store, bloom pass, main `draw()` frame loop | `camStep`, `syncBackingStore`, `draw` |
| 50 | `js/apt/input.js` | 1,093 | Hotspots, pointer/wheel/touch handlers, 3D cat inspect mode, zoomWindow/Calendar/Corkboard/PC, PC close guard | `onPointerDown`, `zoomWindow`, `zoomPc`, `stepBack` |
| 51 | `js/apt/pc-desktop.js` | 537 | CRT scanline overlay, glass quad projection, live PC OS rendering on monitor | `drawPcOsOnGlass`, `drawPcDesktop` |
| 52 | `js/apt/calendar.js` | 2,312 | Wall calendar month art, bill lookups, canvas renderer, sharp close-up calendar overlay, month navigation & clicks | `renderCalendarCanvas`, `drawSharpCalendar`, `onCalendarClick` |
| 53 | `js/apt/corkboard-album.js` | 1,105 | 3D Card Album grab/zoom animation & room overlay; Corkboard live state, hits, hand picker, sharp overlay | `computeAlbumPose`, `openAlbumFromRoom`, `drawSharpCorkboard` |
| 54 | `js/apt/leave-tap-queue.js` | 47 | Remembers the latest floor tap while leaving the apartment | `leaveTapQueue` |
| 55 | `js/apt/leave-door-gate.js` | 84 | Controls door opening and hallway visibility when leaving the apartment | `leaveDoorGate` |
| 56 | `js/apt/hallway-walk-end-facing.js` | 109 | Sets the final camera direction at the end of a hallway walk | `window.YDTB_HALL_WALK_END_FACING` |
| 57 | `js/apt/hallway-path-walk.js` | 248 | Continuous corner-rounded walking between hallway spots | `window.YDTB_HALL_PATH_WALK` |
| 58 | `js/apt/hallway-view.js` | 497 | Hallway view state, walking, target hit-testing and apartment entry/exit | `enterHallway`, `walkToHallwaySpot`, `exitHallway` |
| 59 | `js/apt/dtb-door-launch.js` | 271 | DTB door launch, swing, fade and return to the hallway | `dtbDoorLaunch` |
| 60 | `js/apt/overlays-export.js` | 318 | 2D window weather overlay (`drawWindowWeather`) & `window.REAL_APT` public API export | `window.REAL_APT` |

### Data & Music Worker

| # | File | Lines | Owns | Key Globals / Exports |
|---|------|------:|------|-----------------------|
| 61 | `js/core/music-worker.js` | 7 | Procedural music synthesizer engine + Web Worker source (spawned via Blob URL; works in single-file HTML) | `window.YDTB_MUSIC_WORKER_ENG`, `window.YDTB_MUSIC_WORKER_ONMESSAGE` |
| 62 | `data/levels-campaign.js` | 12 | Campaign levels 11–19 (`YDTB1:...` serialized definitions) | `window.YDTB_LEVELS_11_19` |
| 63 | `data/levels-test20.js` | 723 | Dev Mode Test Levels 21–42 (20 hand-crafted levels) | `window.YDTB_V123_L20` |

### Core Game Logic, Screens & DTB Engine

Internal shared namespace: `window._YDTB_CORE` (`_C`). Key shared state variables: `currentScreen`, `runBank`, `levelIndex`, `ballsLeft`, `activeBalls`, `boardObjects`, `boardCups`, `simFrame`, `dropState`, `ctx2d`, `uiHitboxes`, `levelEarned`, `activeSkin`, `cameraMode`, `SAVE_KEY_RUN`, `SAVE_KEY_CHECKPOINT`, `SAVE_KEY_SETTINGS`.

| # | File | Lines | Owns | Key Globals / Exports |
|---|------|------:|------|-----------------------|
| 64 | `js/core/state-saves.js` | 1,487 | Matter.js bindings, game constants, seeded RNG, campaign level configs & boss-arena defs | `createSeededRng`, `Ra`, `p0`, `Er` |
| 65 | `js/core/dtb-boss-ai.js` | 1,442 | DTB Boss AI, procedural boss art, boss HUD & boss entity render | `generateBossArt`, `drawBossHud`, `drawBossEntity` |
| 66 | `js/core/audio-items.js` | 1,727 | localStorage save/load snapshots, ball items, WebAudio SFX, music worker bridge & pixel text draw | `buildSaveSnapshot`, `loadSavedRun`, `restoreSaveSnapshot`, `flushAllSaves`, `playSfxCue`, `playSampledSfx`, `drawPixelText` |
| 67 | `js/core/dtb-board-setup.js` | 2,379 | DTB board geometry, sky/backgrounds, level init, walls, panes, slots, cups, pegs, bumpers, paddles & hippo | `resetBoardObjects`, `formatDollars`, `formatWorth`, `hippoFull` |
| 68 | `js/core/dtb-obstacles-rings.js` | 2,700 | DTB rings & hazard triggers, acid/sharks/megalodon, star combo, splitters, ghosts, conveyors, geysers & spinners | `updateBoardTriggers`, `drawBoardObjects`, `awardBonusMoney`, `fillRect2d` |
| 69 | `js/core/dtb-collision-sim.js` | 2,495 | DTB physics tick, cup stages, ball/ring/cup collisions, glass shatter & win/loss flow | `stepPhysicsFrame`, `rebuildLevelPhysics`, `startLevel`, `dropCurrentBall`, `payLevelDebt`, `handleModalAction` |
| 70 | `js/core/dtb-fx-hud.js` | 1,697 | DTB special items & FX (acid/grenade/water), DTB HUD buttons & item shop | `useSpecialItem`, `detonateGrenade`, `drawDtbHud`, `getHudButtons`, `handleHudButton`, `openItemShop`, `buyShopItem` |
| 71 | `js/core/dtb-save-packlab.js` | 1,201 | Ball skins/themes, debounced economy save, redo pricing, pack open & dev pack lab | `setBallSkin`, `scheduleEconomySave`, `useRedo`, `openOwnedPack`, `drawPackLabScreen`, `drawUiButton` |
| 72 | `js/core/card-holo-fx.js` | 1,475 | Card holo shader/canvas, burst/shatter FX, card collection counts & save, PC desktop/bills/stores menus | `drawCardHoloOverlay`, `handlePcDesktopTap`, `drawPcBillsScreen`, `drawPcStoresMenu`, `v122SaveCol` |
| 73 | `js/core/card-zoom.js` | 677 | Shared card zoom view | `openCardZoom`, `closeCardZoom`, `drawCardZoom` |
| 74 | `js/core/tradeup-screen.js` | 2,560 | Choir audio, Wildcard picker, Trade-Up UI & 4 reveal FX, pixel glyph font, Data/Profile & PC Other menu | `v124Wild*`, `v123T*`, `v122Tr*`, `drawDataProfileScreen`, `drawPcOtherMenu` |
| 75 | `js/core/album-viewer.js` | 1,475 | Card Album flip viewer, binder rings, slabs & pages | `AVpage`, `AVflip`, `AVmatUpgrade`, `v122FlipDraw` |
| 76 | `js/core/casino-plinko-slots.js` | 2,428 | Legacy pack-open test, Plinko, Slot Machine & Gamble Lab | Plinko, slots, gamble lab |
| 77 | `js/core/casino-roulette-tut.js` | 1,451 | Roulette, How-to-Play tutorial & casino idle/throw animations | Roulette & tutorial |
| 78 | `js/core/economy-rent.js` | 2,683 | Rent & early-pay, bills, paycheck, worldtimeapi sync, transitions, hand-card mini-game & furniture shop | `refreshRentStatus`, `getBillsForDate`, `payBillByKind`, `payElectricBill`, `drawPaycheckScreen`, `transitionToScreen`, `addItemToStoreCart` |
| 79 | `js/core/bony-cards-store.js` | 1,124 | Bony Cards dark-mode TCG storefront, cart & checkout | `bcStore`, `bcCheckout`, `bcDone`, `drawPackStorePage` |
| 80 | `js/core/tent-state.js` | 39 | Eviction tent state derived from saved rent payments, and welcome message | `tentState` |
| 81 | `js/apt/tent-launch.js` | 123 | Launching DTB from the tent and returning to the tent | `tentLaunch` |
| 82 | `js/apt/tent-view.js` | 73 | Eviction tent view, 2D fallback, hotspots and banner | `drawTentView` |
| 83 | `js/apt/tent-input.js` | 27 | Eviction tent tap handling | `handleTentTap` |
| 84 | `js/core/web-stores-room2d.js` | 2,383 | Paws & Co web pages, 2D apartment furniture layout, media & 2D cat/domicile UI | `a0`, Paws & Co, 2D room |
| 85 | `js/core/pack-vortex-v122.js` | 1,349 | Pack opening v122 vortex animation & pack selection | `v122Vortex`, `v122Suck`, `v122BH` |
| 86 | `js/core/store-screen-routing.js` | 1,433 | PC store screen rendering, navigation & pointer routing | `drawWebStorePage`, `renderActiveWebStore`, `handleWebStoreTap`, `renderMenuFrame`, `handleMenuTap` |
| 87 | `js/core/menus-items.js` | 2,052 | DTB main renderer, modal dialogs, items/shop equip drawer & pause/redo HUD handlers | `renderDtbFrame`, `buildModalLayout`, `drawModalDialog` |
| 88 | `js/core/editor-ui.js` | 1,514 | Level loader (`Y4`), `#led` level editor UI, buttons & floor/plate builders | `Y4`, `#led` editor UI |
| 89 | `js/core/editor-objects-io.js` | 1,412 | Level editor object palette, vessels & saved levels export/import | Editor palette & export/import |
| 90 | `js/core/main-loop-input.js` | 1,403 | Main loop boot init, rAF ticker & pointer/touch/key input helpers (`_C._mlParts` #1) | rAF loop & input |
| 91 | `js/core/main-loop-screens.js` | 1,931 | Main loop screen renderers & interactive UI dispatchers (`_C._mlParts` #2) | Screen dispatch |
| 92 | `js/core/main-loop-frame.js` | 1,410 | Main loop frame draw, HUD overlays & event bindings (`_C._mlParts` #3) | Frame draw & events |
| 93 | `js/core/main-loop-api.js` | 1,080 | `window.GAME` public bridge API & main-loop `_C.e6` boot trigger (`_C._mlParts` #4) | `window.GAME` |
| 94 | `js/core/dev-inspect.js` | 1,343 | Dev test levels 21–42 runner, dev pack test, Holo Viewer, 3D Card Inspect, Tap Flipper | `v123L20Play`, `hvOpen`, `ciYaw`, `ciPitch`, `ciDraw` |
| 95 | `js/core/pack-opening-v3.js` | 1,637 | v126 "Just One MORE!" v3 pack opening engine & environment | `window.V126JOM` |
| 96 | `js/core/pc-dtb-desktop.js` | 1,117 | v126 DTB OS v1.0 desktop chrome, icons, scroll & Search Browser (`_C._dtbOs` #1) | `SB_*`, `dtbWindow`, `dsk*` |
| 97 | `js/core/pc-dtb-sets.js` | 1,662 | v126 DTB OS Card Sets app (`_C._dtbOs` #2) | `cs*`, `fs*`, `dtbSets*` |
| 98 | `js/core/pc-dtb-apps.js` | 1,094 | v126 DTB OS `dtb6Apps` (Paycheck, Bills, Ledger, Bank & Settings apps) (`_C._dtbOs` #3) | `dtb6Apps` |
| 99 | `js/core/hand-game-boot.js` | 498 | v129 hand-game helpers/rules & `apartment-3d` bridge hooks; level music tracks for levels 2, 10 and 12 | Hand-game & boot bridge |

### Tail Helpers & Eviction Tent Renderer

| # | File | Lines | Owns | Key Globals / Exports |
|---|------|------:|------|-----------------------|
| 100 | `js/core/perf-predecode.js` | 58 | Background image pre-decoding for smooth card/UI frames | — |
| 101 | `js/core/wip-fps.js` | 42 | WIP FPS + frame-time ms overlay (`#ydtb-wip-fps`) | — |
| 102 | `js/scene/tent-shader.js` | 242 | Eviction tent vertex and fragment shaders | `_YDTB_TENT.TENT_VERT`, `_YDTB_TENT.TENT_FRAG` |
| 103 | `js/scene/tent.js` | 583 | Eviction tent geometry, texture atlas and math helpers | `_YDTB_TENT.buildStaticTentMesh`, `_YDTB_TENT.buildTentAtlas` |
| 104 | `js/apt/tent-render.js` | 220 | Eviction tent WebGL2 renderer | `_YDTB_TENT.createRenderer` |
| 105 | `js/apt/eviction-tent.js` | 6 | Initializes the eviction tent renderer from `js/apt/tent-render.js` | `window.REAL_TENT` |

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
| **Eviction tent** | `js/core/tent-state.js`, `js/scene/tent.js`, `js/apt/tent-render.js`, `js/apt/tent-view.js`, `js/apt/tent-input.js`, `js/apt/tent-launch.js`, `js/apt/eviction-tent.js` |
| **Single-file Google Drive backup packer** | `/workspace/pack_ydtb_single.mjs` |
| **Hallway geometry, rendering & visibility** | `js/scene/hallway.js`, `js/apt/hallway-render.js`, `js/scene/hallway-visibility.js` |
| **Hallway walking & apartment door transitions** | `js/apt/hallway-view.js`, `js/apt/hallway-path-walk.js`, `js/apt/hallway-return.js` |
| **Level music recordings** | `js/core/hand-game-boot.js` (`TRACKS`); `audio/` |
| **Fresh start** | `js/core/fresh-start.js` |

---

## 3. Repository Files & Folders

| Path | Tracked Files | Contents |
|---|---:|---|
| `.nojekyll` | 1 | Disables Jekyll processing on GitHub Pages |
| `CREDITS.md` | 1 | Texture and other asset credits |
| `MAP.md` | 1 | This codebase map |
| `index.html` | 1 | Game entry page published to GitHub Pages |
| `assets/` | 309 | Images, fonts, sound effects and videos: 5 `.jpg`, 4 `.mp3`, 2 `.mp4`, 27 `.ogg`, 12 `.png`, 1 `.wav`, 251 `.webp`, 7 `.woff2`. Referenced through `js/core/assets-manifest.js` and game scripts. |
| `audio/` | 3 | Level music: `level_02.mp3`, `level_10.mp3`, `level_12.mp3` |
| `css/` | 1 | Game stylesheet |
| `data/` | 2 | Campaign and development test level definitions |
| `js/apt/` | 25 | Apartment, hallway and tent views, input and rendering |
| `js/core/` | 38 | Game systems, UI and startup |
| `js/scene/` | 30 | 3D scene geometry, models, textures and shaders |
| `js/vehicles/` | 9 | 3D street vehicle models |
| `js/vendor/` | 1 | Third-party Matter.js library |

Total: **422 tracked files**.

The single-file packer `/workspace/pack_ydtb_single.mjs` and the smoke-test harness `/workspace/ydtb_smoke.mjs` live outside this repository.
