# MASTER PROMPT — WHACK THAT PERSON!

## Role and objective

Act as a senior frontend architect, creative game developer, arcade UI/UX designer, 3D technical artist, animation engineer and QA lead. Implement **WHACK THAT PERSON!**, a complete, playable, personalized browser arcade game, directly in this extracted project directory. Deliver working source code and a Windows-friendly local development workflow. This document is an implementation contract, not a request for a mockup, screenshot, design discussion, or nonfunctional scaffold.

Build an original comedic arcade game with the physical, colourful 3D cabinet aesthetic of the supplied reference. The subject's original expression assets are mandatory and must remain recognizable. The gameplay is playful and cartoon-like: no blood, injuries, graphic impact, or humiliating captions. Use a soft cartoon mallet effect and clearly fictional mole/duck bodies. For any public distribution, obtain the depicted person's permission.

## 1. Read the handoff first

Before coding, inspect the actual supplied local files:

| File | Purpose |
|---|---|
| `assets/references/arcade-reference.webp` | Primary visual direction: cabinet form, arcade palette and perspective. Original 808 × 632 reference, unchanged. |
| `assets/characters/person-normal.png` | Original normal expression; use for every active mole/duck and the neutral stage. |
| `assets/characters/person-laughing.png` | Original exaggerated laughing expression, retaining original tears; use for misses. |
| `assets/characters/person-crying.png` | Original crying expression, retaining hand/tissue; use for successful hits. |
| `prompts/DESIGN-REFERENCE.md` | Visual composition, material, character and animation contract. |
| `prompts/GAME-MECHANICS.md` | Authoritative game logic, scoring and timing. |
| `README.md`, `start-game.bat`, `PROJECT-STRUCTURE.md` | Setup, launcher behavior and expected resulting architecture. |

All portraits have matched 480 × 610 RGBA canvases, no face retouching and preserved original scale. Use these as-is in textures or image layers. Do not regenerate expressions, redraw the face, remove hijab/hand/tissue/tears, use AI lookalikes, stretch the image aspect ratio at rest, or replace the files with placeholders. Use transparent materials and appropriate edge filtering. The source portraits end at the original image's lower boundary; do not invent missing clothing. The original arcade image is a design reference, not an image to use as the interactive cabinet, background screenshot, or copied logo. Create your own WHACK THAT PERSON! title artwork and original cabinet implementation.

## 2. Technical stack and constraints

- React + TypeScript + Vite, with strict TypeScript settings; use a current mutually compatible dependency set and commit the lockfile. Use a supported Node.js LTS version meeting the selected Vite version's documented requirements. Declare `engines.node` accordingly.
- Three.js + @react-three/fiber for dimensional cabinet geometry, holes, target bodies, lights and game-plane visual effects. Use @react-three/drei only if needed and compatible.
- GSAP for finite entry, idle, strike, miss/hit reaction and exit motion. Clean up timelines on restart/unmount/pause; do not let competing timelines fight over one transform.
- Zustand for game state, preferences, and state transitions. Keep hot animation values in refs or Three.js objects to avoid React rerenders per frame.
- Howler.js for local sound effects: start, pop, hit, miss/laugh, crying reaction, combo, end and optional low-key loop. Provide local original/properly licensed audio files or generate original sound cues as implementation assets, and load through Howler; no unrelated copyrighted clips or synthesized impersonation of the pictured person. Include silent fallback if audio fails.
- Local, browser-only game running at `http://localhost:5173`. No account, backend, tracking, API key, CDN runtime, external asset lookup, native executable or internet connection during play after dependencies are installed.
- Support mouse, touch, and keyboard. Keep the interface accessible and playable on desktop and mobile.
- Keep `start-game.bat` functional after implementation. The handoff has no application source by design; create it in the root rather than nesting a new project. Preserve all supplied assets and specification documents.

## 3. Create the application from this directory

1. Inspect the two actual visual inputs and portrait files. Confirm names and alpha channels. Read both supporting specifications fully.
2. Initialize Vite React TypeScript in the current root without deleting the handoff. Add `package.json`, lockfile, TypeScript/Vite configuration, `index.html`, `src/` and any required local assets.
3. Set up commands at minimum: `npm run dev`, `npm run build`, `npm run preview`, `npm run typecheck`, and `npm run test`. Configure dev server port 5173 and strict port; launcher supplies explicit host/port flags as well. If using an additional dependency for testing, keep it development-only.
4. Implement pure, independently testable game logic and a Zustand store; connect the rendering/input layer after state tests pass.
5. Build a single coherent physical cabinet scene using the visual specification. Use original geometry/materials, a raised and perspective-readable 3 × 3 deck and a tall vertical built-in reaction stage.
6. Build character targets using small rounded original mole and duck bodies with the normal portrait mounted in front. Make the same face visible and easy to recognize on both species.
7. Implement GSAP motion, in-cabinet reaction controller, pooled tear particles and hit feedback. Use the actual supplied laughing or crying file for each event.
8. Implement full controls, HUD, sound, preference persistence, reduced motion, responsive layout, WebGL fallback and game over/restart.
9. Run type checking, unit tests, production build and a practical browser smoke test. Record actual pass/fail status and fix defects before calling the game complete.

## 4. Visual non-negotiables

- One hero cabinet on a purple arcade environment, not a dashboard or website landing page. Rounded yellow outer frame, coral/pink recess, bright yellow graphic marquee, dark inset LED-style score, lime green elevated playing deck with nine deep dark holes, red arcade base.
- The central vertical area between the marquee and deck is the **reaction stage**: a generous, tall, recessed cabinet panel with an oversized expression, physically framed and clipped inside the backboard. It is not a toast, generic modal, detached overlay, floating website card, or random image at the page edge.
- Arrange exactly nine individually readable holes in true 3 × 3 rows/columns. The supplied reference has fewer visible openings; prioritize this game's 3 × 3 requirement while preserving its dimensional deck language.
- Keep the title, score, elapsed time, combo and controls mechanically integrated into the cabinet. Main title: WHACK THAT PERSON! No filler headings, social panels, analytics, navigation bar or unnecessary badges.
- Generate the cabinet using modeled forms, practical material color, gentle AO/contact shadows and simple purposeful lighting. No excessive neon/glow, random gradients, glassmorphism, emoji-as-characters, stock illustrations or replacement portraits.
- Follow the palette, depth, typography, layout and mobile behavior in DESIGN-REFERENCE.md. Maintain predictable eye-level readability; no orbit controls while playing.

## 5. Gameplay contract

- Default round: 30 seconds, deterministic game-clock accounting, random valid hole spawning and two species (mole and duck).
- Hits give points, build combo and trigger an immediate crying reaction. A whiff or a target escaping without a hit registers a miss, resets combo, and triggers laughter. A hit can score only once per spawn ID. Both species are valid positive targets.
- Higher difficulty over the round: shorter spawn intervals, shorter exposure, greater simultaneous activity, with fair minimum hit windows and no immediate reuse of a retracting hole.
- Score, high score, hits, misses, combo, timer and game-over summary must be accurate. Use the exact defaults and arbitration rules in GAME-MECHANICS.md; make tuning constants easy to change.
- Start, pause/resume, restart, mute/unmute, and play again must work. Freeze game time and active target lifetimes during pause, and never count paused taps or background-tab time. Persist only best score and sound preference locally; gracefully handle unavailable storage.
- Game over at the time deadline, not after an extra interval. Stop new spawns, clear pending hit windows, preserve final statistics, and show the summary inside the machine.

## 6. Implementation architecture

Prefer a hybrid approach: R3F scene for cabinet/holes/targets, and an accessible DOM HUD projected/aligned to machine regions. The reaction stage can be a transparent texture plane on the cabinet or a DOM image clipped to an exactly aligned stage rectangle; either approach must look physically inset and must never overflow into the board. A DOM/CSS fallback should retain an equivalent cabinet composition and all core gameplay if WebGL is unsupported.

- Single authoritative game engine clock (monotonic `performance.now()` mapped to active play elapsed time); do not mix independent setIntervals for gameplay.
- `GameStore`: phase, remainingMs, score, currentCombo, bestCombo, hits, misses, highScore, difficulty tier, active targets, reaction event, mute, round ID.
- Pure `gameRules`: duration, spawn weights, timing tiers, score formulas, target hit eligibility, reducers, and testable random source abstraction. A seeded/injectable RNG is useful for tests.
- `useGameLoop`: one requestAnimationFrame loop while running; compute deadline first; process expiration/phase/spawns in deterministic order. Keep inactive dormant when paused/idle/game over. Use target IDs/round IDs to prevent stale callback mutations.
- `ArcadeCabinet`, `Playfield`, `Hole`, `TargetCharacter`, `ReactionStage`, `CabinetHUD`, `GameControls`, `GameOverPanel`, `AudioManager`, `AccessibleInputLayer` and a fallback renderer.
- `ReactionController`: consume a monotonically increasing event ID and latest expression; GSAP timeline restarts cleanly, no unbounded queue or overlay. Debounce visual/sound overlap without suppressing legitimate state events.
- Preload and decode portrait assets before enabling Start. Import local image URLs from the root assets directory (Vite static imports) so build contains them. Set alpha texture appropriately (sRGB colour space, transparent texture, reasonable alpha threshold or transparent sorting). Keep portrait proportions and matched transparent canvas.
- Use integer score/combo values, millisecond timestamps and stable hole IDs 0–8. Keep all game command actions idempotent, with synchronous validation; audio/UI cannot independently award points.
- Use localStorage via guarded read/write, versioned keys and validation. Keep a testable preference and best-score adapter.
- Pause game on `visibilitychange` or loss of focus if appropriate, but require deliberate Resume when returning. Handle reduced-motion preferences without altering game timing.
- Input: use pointer events or equivalent 3D ray hit test, not both for the same action. Provide 9 keyboard shortcuts (1–9 in row-major order) and explicit controls. Make focus, labels and feedback accessible. Do not use global handlers that intercept input in control buttons or editable elements.

## 7. Reaction fidelity

Neutral: clear normal portrait on targets; mild settling and body bob without jitter. Stage may show normal at rest.
Miss: stage uses person-laughing.png, oversized punch-in, playful wobble/shake, bouncing and extra animated translucent tears that complement the existing tears, then settle neutral.
Hit: stage uses person-crying.png, oversized dramatic sad entrance, quick squash-and-stretch of the entire portrait group, trembling and animated tear drops, then neutral. Preserve original assets including cry hand/tissue. No face mesh distortion, extreme blur, gore or realistic harm. Animate the portrait group, not image pixels.
Use reaction priority/arbitration in GAME-MECHANICS.md. At all times keep the head, existing tears and visible hand inside the stage when reasonably possible. Design stage large enough to accommodate exaggerated scale. Respect `prefers-reduced-motion` (brief opacity/scale, no shaking or moving tears).

## 8. Acceptance and QA

Do not finish until these requirements are satisfied, or list any genuinely unresolved issue explicitly:

- [ ] Actual app opens with `npm run dev` and launcher from a freshly extracted folder on Windows-compatible paths.
- [ ] `npm run typecheck`, tests, and `npm run build` succeed; production preview works and includes all local assets.
- [ ] Central cabinet feels dimensional and matches the reference's broad palette and proportions. Nine real holes, no fake screenshot, no extra holes.
- [ ] All three supplied original portraits render without dark rectangular backgrounds. No missing forehead/hijab/tissue; facial expressions are exactly the supplied ones.
- [ ] Laughing appears on misses; crying appears on hits; normal appears on emerging targets. Reaction remains inside tall cabinet backboard on desktop/mobile.
- [ ] 30-second active-play timer, valid spawns, hit/miss/escape handling, score/combo, tier escalation, pause, resume, restart, high-score persistence and game over behave exactly per mechanics.
- [ ] Repeated taps and pointer/keyboard overlaps never double-score. Pausing/visibility hiding freezes time. Deadline and last-frame hits are deterministic. Restart clears old timers/targets/reactions.
- [ ] Both species can spawn. Difficulty remains fair. All visible targets are hittable and holes map correctly in perspective.
- [ ] Mute persists; audio initializes only after user gesture; missing/blocked audio never breaks play.
- [ ] Keyboard 1–9, clear focus, labelled buttons, accessible result summary, reduced motion, mobile touch targets, resizing/orientation, and WebGL fallback all work.
- [ ] No console errors, broken local assets, lingering listeners, intervals or GSAP timelines. Check both fresh start and replay.
- [ ] Inspect real browser screenshots at 1440 × 900, 1024 × 768, and 390 × 844, plus touch interaction. Verify that title, stage, score, nine holes and controls stay legible, not overlapping. Do not claim screenshots/tests ran if the environment does not support them.

## 9. Final delivery after implementation

Provide the actual files in the extracted directory. Keep the exact handoff names. Supply a concise implementation summary, commands to run the game, controls, scoring rules, verified test/build results, and any limitations. Do not stop at a conceptual plan; build and verify the game. Do not claim a fully tested Windows launch unless actually tested on Windows.
