# GAME MECHANICS — Rules, Timing and State Contract

These are recommended concrete defaults chosen to make the requested game buildable without ambiguity. Centralize all constants in one TypeScript module so they can be tuned after playtesting. Simulation time means *active-play milliseconds*, not wall-clock time.

## 1. Round format and board

- Exactly nine permanent holes, indexed 0–8 from left to right, back/upper row to front/lower row. Key mapping: 1,2,3 / 4,5,6 / 7,8,9.
- Default round is 30,000 ms (30 seconds). Start a round from zero score/combo/hits/misses, empty board and neutral reaction.
- Randomly spawn both mole and duck targets. Species default weight: 65% mole, 35% duck. Both use person-normal.png and both may be hit for points. Every spawned target receives a unique ID and associated hole index, type, round ID, birth time, expose deadline, retire time and status.
- No target can share an occupied or retracting hole. Choose uniformly among eligible empty holes; use injected RNG for tests. Avoid the last selected hole on one subsequent spawn when other holes are available to prevent obvious repeats; never force a spawn in a full board.
- One game engine clock handles spawn, exposure, expiry and round deadline. The renderer is a view of logical state, not an independent source of score or timing.

## 2. Game phase state machine

| Phase | Behavior and allowed transitions |
|---|---|
| LOADING | Preload portraits, initialize renderer, preferences and audio readiness. No scoring or timer. On success or supported fallback → READY. For missing required images, show a specific error and retry, not fake assets. |
| READY | Empty board; score 0, time 30; normal stage. START → RUNNING; mute toggle permitted. |
| RUNNING | Active clock, spawning, input, scoring and reactions. PAUSE or hidden tab → PAUSED. RESTART → fresh READY or immediate fresh RUNNING as documented below. Deadline → GAME_OVER. |
| PAUSED | Active clock and target animation lifetimes freeze. Disable scoring/spawning. RESUME → RUNNING with new wall-clock anchor; RESTART → fresh RUNNING. Mute permitted. |
| GAME_OVER | Frozen final score, empty/noninteractive board, integrated result panel. PLAY AGAIN → fresh RUNNING. Mute permitted. |
| ERROR | If main renderer unavailable, attempt accessible CSS fallback. For unrecoverable required asset error, display retry/reload; no invalid gameplay. |

Controls semantics: Start only in READY. Pause toggles to Resume in PAUSED. Restart during RUNNING/PAUSED resets and immediately starts a fresh 30-second round (provide a clear label; no surprise browser navigation). Play Again does the same after GAME_OVER. Ignore repeated control calls that are illegal for current phase. Mute is independent. If window/tab becomes hidden, auto-pause and do not auto-resume when visible.

## 3. Clock, timing and difficulty

Track active elapsedMs with a monotonic clock (`performance.now`). On pause, record elapsed; on resume set a fresh anchor. Clamp elapsed to 30,000. Display remaining whole seconds as `ceil(max(0, duration-elapsed)/1000)`. Round ends exactly when elapsed ≥ 30,000, regardless of animation frame delay. Process deadline *before* expiry/spawn/input mutation when simultaneous; no scoring at or after deadline. Active targets still up at final deadline are cleared without extra miss penalties. Results include only events that occurred before the deadline.

| Tier (active elapsed) | Random spawn delay | Legal exposed window | Max concurrent targets (including rising/retracting) |
|---|---|---|---|
| Warmup: 0–9,999 ms | 650–900 ms | 960–1,150 ms | 1 |
| Building: 10,000–19,999 ms | 470–700 ms | 740–920 ms | 2 |
| Final rush: 20,000–29,999 ms | 330–530 ms | 550–720 ms | 3 |

- First spawn after ~400 active ms; use independent uniform random delay and exposure within tier bounds, measured in active time. Rising animation: 150 ms. Exposure measured *after* rise; after a hit or expiry, retract for 140 ms. Hole cooldown: 120 ms after retract; no reuse during that time.
- A target spawned in one tier keeps its original exposure duration and retire schedule even when tier changes. New spawns use current tier. Do not schedule a spawn without enough remaining active time for at least rise + minimum exposure for tier; if race at deadline, game over wins.
- When no valid hole or max concurrency reached, retry in 80–120 active ms; no backlog burst. Do not catch up missed scheduler frames with multiple spawn calls. For temporarily delayed frame, evaluate expired logical targets immediately, then at most one candidate spawn.
- Computer speed and refresh rate must not alter target lifetimes or scoring. Keep a single RAF simulation step, not per-hole intervals or independent GSAP completion callbacks as authoritative game rules.

## 4. Target lifecycle

EMPTY → RISING → EXPOSED → HIT or ESCAPED → RETRACTING → COOLDOWN → EMPTY.

- RISING: visual emergence, initial 150 ms; not eligible hits until exposure starts.
- EXPOSED: `exposeAt <= elapsed < expireAt`, unhit. Input may score. Logical eligibility may be computed from timestamps even before rendering updates.
- HIT: immediately mark resolved by ID; award score, increment hit streak, emit crying reaction, localized effect and optional sound. Transition directly into retract animation. Never score this ID again.
- ESCAPED: when expiry reached, record one miss and reset combo, emit laugh reaction; retract automatically. Never process expired target twice.
- RETRACTING: visually disappears; non-hittable. Maintain occupancy until retirement.
- COOLDOWN: visually empty but temporarily unavailable for spawn. A deliberate tap here is a whiff unless the repeat-guard rule covers that same tap.
- On restart/end, cancel all previous target lifecycle references and GSAP timelines. Old round ID callbacks must be ignored.

## 5. Hit detection and input validation

Map each visible hole to one logical ID. In 3D raycast on stable hole/target colliders with original perspective projection; DOM fallback uses aligned hole buttons. A pointer interaction in the hole's defined playfield region attempts that hole, not just opaque portrait pixels. Use one input path (e.g. pointerdown for pointer input; keyboard keydown for 1–9), avoid subsequent synthetic click duplicates. Ignore non-primary button, gesture movement/cancel and repeated key auto-repeat. Taps outside the playfield (controls, environment, HUD/reaction stage) do not count as a miss.

On a valid attempt:
1. Reject if phase not RUNNING or active time at/after duration; update end state if needed.
2. Reject a duplicate event if same physical input fired twice; guard repeat targeting of a resolved target ID during its retracting period (accidental double tap must not become another hit/miss). Apply a small 80 ms per-hole repeat guard to prevent duplicate pointer/keyboard activations; use active time.
3. Resolve any target expiry due at input time first. If hit window elapsed, its escape is recorded once. Do not count a second whiff for the same just-expired/retracting ID.
4. If hole has EXPOSED target, resolve a hit exactly once.
5. Otherwise (empty, cooldown or not yet exposed), resolve a whiff: misses +1, combo reset, laughter. Input against a rising target is intentionally a miss; visually signal not-yet-ready via partial emergence.
6. Trigger feedback from the committed event. Do not allow visual animation callbacks to mutate scoring.

Keyboard: keys 1–9 including optional numpad digits for row-major holes. Enter/Space works on focused visible button; Space may trigger Start/Pause only when focus is not another control. Ignore editable elements/other controls. Escape may pause while running. Prevent duplicate pointer/keyboard handling when focused. Make all controls click/touch usable. If user is rapidly tapping distinct empty holes those count as separate legitimate whiffs; audio/animation coalescing must not skip counters.

## 6. Score, combo and high score

Suggested defaults:

| Event | Base score | Counters / combo |
|---|---:|---|
| Hit mole | 100 | hits +1; combo +1 |
| Hit duck | 150 | hits +1; combo +1 |
| Whiff | 0 | misses +1; combo = 0 |
| Escape | 0 | misses +1; combo = 0 |

Calculate combo including current hit: `newCombo = previousCombo + 1`. Multiplier `min(3, 1 + floor((newCombo - 1)/3))`: hits 1–3 ×1, 4–6 ×2, 7+ ×3. Award `base * multiplier`. Score never goes negative; no point deduction on misses. Track bestCombo = max(bestCombo, newCombo). Show actual current multiplier separately from the streak if displaying both.

High-score storage: compare/update current best whenever score surpasses it; persist on valid new best (and on end if needed) using `whack-that-person:high-score:v1`. Parse stored numeric value and accept only nonnegative safe integers; fall back to 0. Store mute as boolean using separate versioned key, e.g. `whack-that-person:muted:v1`. Handle storage unavailable/quota/invalid data without breaking gameplay. Restart never erases high score or mute. No personal information or network data.

Final summary: score, best score, hits, misses, best combo, accuracy = round(100 × hits / (hits + misses))%, or 0%/“—” when no attempts/escapes. Here misses explicitly include escaped targets; label it accordingly (e.g. "Hit rate"). Keep counters transparent to the player. Highlight a newly set high score only if it surpassed the best at round start.

Example: mole, duck, mole, duck without miss yields 100+150+100+300 = 650, best combo 4. After a whiff next mole = 100 (total 750 and current combo 1).

## 7. Reactions and sound

Reaction state: neutral | laughing | crying, with monotonically increasing event ID, cause hit/whiff/escape, round ID and event timestamp. Events update visual/audio only after state commit.

- Normal portrait on every target. Neutral stage normally displays normal.
- MISS (whiff/escape) → oversized laughing portrait in built-in stage, bounce/wobble and extra tears. Laughing file already includes splashes; don't replace or erase them.
- HIT → oversized crying portrait in built-in stage, trembling/squash-and-stretch of full image group and large animated falling tears. Preserve cry hand/tissue.
- Different reaction events may overlap in time with gameplay. Use latest event, except a hit has priority over misses occurring in the same frame or within an initial 180 ms hit lock window. Misses inside that window still count/reset combo; suppress only their immediate visual/sound takeover. New hits always take priority. After lock, newest event can replace; don't queue stale misses. Coalesce rapid identical visual reactions into one restarted/shortened animation; never coalesce scores or statistics.
- Reaction duration target ~750–1,000 ms; return neutral after last reaction if game still running. A new event kills old stage timeline and resets group transforms; verify event ID before neutral callback. On pause, pause timeline and any particles; resume same point, or simplify by neutralizing the stage while paused and reset on resume (document chosen implementation). On restart/end, kill all old reactions and clear particles.
- Initialize Howler on user gesture. Use local cues for pop/tap/hit, miss, comic cry/laugh, combo and finish. Overlapping hit cues can be throttled to avoid excessively loud audio, but keep game feedback clear. Use volume caps and no sudden loud continuous track. Mute must instantly silence all channels, including future sounds; persist mute. Pause optional loop/active cues, resume appropriately. Stop all sounds on reset/end except end cue. If sound decoding fails, game remains playable.

## 8. Edge cases and state integrity

- Rapidly clicking one target cannot earn multiple points; rapid clicks in different valid targets can each score.
- Escape and whiff may happen at same timestamp; don't double-count input aimed at a just-expired ID. Distinct genuine empty-hole whiffs and different target escapes are separate.
- Last valid hit at 29,999 ms counts if eligible; at 30,000 ms does not. If frame overrun, use documented event timestamps; never let a stale event after game over change results.
- Restart after hit, pause mid-rise, resize during round, mobile orientation change, auto-pause after hiding tab, double Start, double Resume, pointer cancel and key repeat: no duplicated game loops, scores, audio or stretched targets.
- Persisted high score survives reload/restart; corrupted storage gracefully resets. Muted round never plays sound.
- Render errors should fall back to same game engine; do not spawn invisible targets while assets unavailable. Make missing asset issue explicit.
- Geometry/resize does not change logical hole order. A target in each row is hittable without accidental neighbor scoring.
- Avoid interaction during game-over summary; keyboard shortcuts disabled outside RUNNING.

## 9. Test matrix

Use injected clock and RNG for unit tests; use browser automation or deliberate manual test steps for rendering and input. Tests should assert both state and observable feedback.

| Test | Expected |
|---|---|
| Initial load and Ready | Timer 30, 0 score, 9 holes, all assets load; no spawning before Start |
| Start and RNG | First target rises ~400 ms active time; both species supported; valid unique holes |
| Hit | One award, one hit, combo advances, crying stage, target retracts |
| Whiff | Miss +1, no points, combo resets, laughing stage |
| Escape | Exactly one miss at expiry; no double whiff for same just-expired target |
| Same target fast double tap | Exactly one award, counters stable through resolved-ID guard |
| Combo threshold | Fourth consecutive hit ×2, seventh ×3; miss resets |
| Difficulty | Correct tier boundaries and concurrency cap; min exposure maintained |
| Pause | Timer, active deadlines and spawning frozen even after wall time advances |
| Resume and hidden tab | Resumes remaining time with no catch-up; hidden auto-pause requires Resume |
| Restart | New round ID, clean stats, timer 30, best/mute retained, no stale callbacks |
| Deadline | Eligible hit before end; none at/after end; outstanding targets cleared without penalty |
| Game over and replay | Final summary matches state; Play Again fresh round |
| High score/mute refresh | Valid preferences load; bad/blocked storage safe |
| Responsive hit map | All 9 IDs correctly selectable by mouse/touch/keyboard on desktop/mobile |
| Reactions | Actual assets, correct emotion, clipped inside cabinet; no visual stale state |
| Accessibility | Focus, labelled controls, 1–9, reduced motion, readable score/time |
| WebGL unavailable | Functional CSS fallback with equivalent state and assets |
| Audio unavailable | Game runs silently, mute works, no uncaught errors |
| Build | Typecheck/test/build pass; preview has no broken imports or missing local assets |

Document any test not actually run. Keep tuning separate from implementation correctness.
