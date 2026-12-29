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
| 1 | `js/matter.min.js` | 6 | Matter.js 2D rigid-body physics engine | `window.Matter` |
| 2 | `js/assets-manifest.js` | 1 | Asset URL manifest | `window.YDTB_ASSETS` |
| 3 | `js/apt-shaders.js` | 2,727 | WebGL2 vertex + split fragment shaders: interior (`FRAG_INT_SRC`), exterior (`FRAG_EXT_SRC`), weather/glass (`FRAG_WEATHER_SRC`) | `window.REAL_APT_SHADERS` |
| 4 | `js/cat-3d.js` | 2,606 | V2.4 procedural 3D articulated cat rig, fur shader patch, coats, motion states | `window.REAL_APT_CAT_V2` |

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
| 23 | `js/apt-renderer.js` | 1,840 | WebGL2 context, GPU-baked wall/floor/wood textures, 3 shader programs (`progInt`, `progExt`, `progWeather`), VBO uploads, draw loop | `window.REAL_APT_GL` |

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
| 33 | `js/music-worker.js` | 7 | Procedural music synthesizer engine + Web Worker source (spawned via Blob URL; works in single-file HTML) | `window.YDTB_MUSIC_WORKER_ENG`, `window.YDTB_MUSIC_WORKER_ONMESSAGE` |
| 34 | `data/levels-campaign.js` | 12 | Campaign levels 11–19 (`YDTB1:...` serialized definitions) | `window.YDTB_LEVELS_11_19` |
| 35 | `data/levels-test20.js` | 723 | Dev Mode Test Levels 21–42 (20 hand-crafted levels) | `window.YDTB_V123_L20` |

### Core Game Logic, Screens & DTB Engine (`js/core/`)
Internal shared namespace: `window._YDTB_CORE`.
| # | File | Lines | Owns | Key Areas |
|---|------|------:|------|-----------|
| 36 | `js/core/state-audio.js` | 4,541 | Matter.js destructuring, game state/constants, localStorage save/load, SFX & music worker bridge | Audio, saves, core draw helpers (`G`) |
| 37 | `js/core/physics-setup.js` | 5,043 | DTB board setup, pegs, bumpers, slots, piggy banks, sharks, wind zones, ghosts, sticky stairs, rings | Level geometry & obstacle spawners |
| 38 | `js/core/physics-sim.js` | 5,374 | DTB physics tick, ball/ring/cup collisions, scoring, win/loss flow | Collision & scoring engine |
| 39 | `js/core/tradeup-holo.js` | 4,154 | Card holo shader/canvas (`k1`), trade-up screen, wildcard picker, 4 reveal FX, pixel glyph font, Data/Profile screen | `k1`, `v124Wild*`, `v123T*`, `Tk` |
| 40 | `js/core/album-packs.js` | 7,943 | Card Album flip viewer (`AVpage`, `AVflip`), pack opening flow, rent/economy/bills/report card | Album, economy, rent |
| 41 | `js/core/stores-bony.js` | 6,347 | Bony Cards dark-mode TCG storefront (`bcStore`), online web stores, web browser pages | `bcStore`, `q8`, `lA` |
| 42 | `js/core/menus-editor.js` | 4,952 | Main menu, level select, dev menu, level editor (`#led`), saved levels export/import | `zt`, `vr`, `Y4` loader, editor |
| 43 | `js/core/main-loop.js` | 5,796 | Main `requestAnimationFrame` game loop, global pointer/key dispatch, HUD & screen router | rAF loop & screen routing |
| 44 | `js/core/dev-inspect.js` | 1,130 | Dev test levels 21–42 runner, dev pack test, Holo Viewer, 3D Card Inspect (`ciYaw`/`ciPitch`), Tap Flipper | `v123L20Play`, `hvOpen`, `ci*` |
| 45 | `js/core/pack-opening-v3.js` | 1,637 | v126 "Just One MORE!" v3 pack opening engine & environment | Pack opening v3 |
| 46 | `js/core/pc-dtb-os.js` | 3,809 | v126 DTB OS v1.0 PC desktop apps, browser, Card Sets | DTB OS PC UI |
| 47 | `js/core/hand-game-boot.js` | 489 | v129 hand-game helpers/rules & `apartment-3d` bridge hooks | Hand-game & boot bridge |

### Tail Helpers
| # | File | Lines | Owns | Key Globals |
|---|------|------:|------|-------------|
| 48 | `js/perf-predecode.js` | 59 | Background image pre-decoding for smooth card/UI frames | — |
| 49 | `js/wip-fps.js` | 42 | WIP FPS + frame-time ms overlay (`#ydtb-wip-fps`) | — |
| 50 | `js/eviction-tent.js` | 1,026 | Eviction tent scene & transition logic | `window.REAL_TENT` |

---

## 2. "Where to Change X" Quick Index

| Feature / Task | Primary File(s) |
|---|---|
| **DTB rings (disappear after ball passes through)** | `js/core/physics-sim.js` (collision/scoring) & `js/core/physics-setup.js` (ring creation) |
| **Card album flip-up prompt / album pages** | `js/core/album-packs.js` (`AVpage`, `AVflip`) & `js/apt/corkboard-album.js` (3D grab/open) |
| **Monitor power button & first-launch monitor state** | `js/scene/room.js` (3D CRT bezel/LED), `js/apt/pc-desktop.js` (screen on/off), `js/core/pc-dtb-os.js` |
| **Rent, early-pay prices, bills & economy** | `js/core/album-packs.js` & `js/apt/calendar.js` (`getCalendarBillsForDay`) |
| **Wall calendar (past days X'd out, 24 month pictures)** | `js/apt/calendar.js` (`CALENDAR_MONTH_IMAGES`, `renderCalendarCanvas`, `drawSharpCalendar`) |
| **Stool camera head-turn clamping** | `js/apt/state-camera.js` (`winCloseLook`) & `js/apt/input.js` (pointer drag) |
| **3D Card Inspect (PC optimization & holo)** | `js/core/dev-inspect.js` (`ciYaw`/`ciPitch`) & `js/core/tradeup-holo.js` (`k1`) |
| **Dark stormy night, room lighting & lightning** | `js/apt/render-loop.js` (`draw`, `lightMix`), `js/apt-shaders.js` (`FRAG_INT_SRC`, `FRAG_EXT_SRC`), `js/apt-renderer.js` |
| **Weather curtains & window glass raindrops** | `js/apt-shaders.js` (`FRAG_WEATHER_SRC`), `js/scene/door.js`, `js/apt-renderer.js` (`progWeather`) |
| **Cat behavior, sill paws, petting view & coat** | `js/apt/cat-physics.js` (AI/physics), `js/cat-3d.js` (rig/pose), `js/scene/cat-album.js` (mesh wrapper) |
| **Individual street vehicles** | `js/vehicles/<group>.js` (mesh) + `js/scene/traffic.js` (spawning/routing) |
| **Pedestrians, breakdown & NYC bus stop** | `js/scene/pedestrians.js` & `js/scene/bus-stop.js` |
| **Street traffic spatial audio & horns** | `js/scene/street-audio.js` |
| **Bony Cards storefront & PC web stores** | `js/core/stores-bony.js` |
| **Trade-Up & Wildcard picker** | `js/core/tradeup-holo.js` |
| **Pack opening (v3)** | `js/core/pack-opening-v3.js` |
| **Level editor & saved levels** | `js/core/menus-editor.js` |
| **Campaign & dev test level data** | `data/levels-campaign.js` & `data/levels-test20.js` |
| **Saves / localStorage** | `js/core/state-audio.js` |
| **Music synthesizer & SFX** | `js/music-worker.js` & `js/core/state-audio.js` |
| **Eviction tent** | `js/eviction-tent.js` |
| **Single-file Google Drive backup packer** | `/workspace/pack_ydtb_single.mjs` |
