# PROJECT STRUCTURE

## 1. Exact delivered ZIP contents

```text
Whack-That-Person/
├── assets/
│   ├── characters/
│   │   ├── person-normal.png
│   │   ├── person-laughing.png
│   │   └── person-crying.png
│   └── references/
│       └── arcade-reference.webp
├── prompts/
│   ├── MASTER-PROMPT.md
│   ├── DESIGN-REFERENCE.md
│   └── GAME-MECHANICS.md
├── README.md
├── start-game.bat
└── PROJECT-STRUCTURE.md
```

This is the handoff manifest, with ten files and no demo, React scaffold, dependencies, generated build output, or placeholders. Each named portrait is an individual original expression with RGBA transparency on a 480 × 610 canvas. The reference is the supplied unmodified 808 × 632 WebP.

## 2. Recommended resulting structure (OpenCode creates the additional files)

This target structure is a design for implementation, **not** files already in the ZIP. OpenCode may adapt it as needed while keeping assets and handoff names unchanged.

```text
Whack-That-Person/
├── assets/
│   ├── characters/             # supplied files, keep unchanged
│   ├── references/             # supplied design reference; not shipped as game UI
│   └── audio/                  # original/licensed local cues created during implementation
├── prompts/                    # supplied contracts
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── styles/
│   │   ├── tokens.css
│   │   └── arcade.css
│   ├── game/
│   │   ├── types.ts
│   │   ├── constants.ts
│   │   ├── rules.ts
│   │   ├── scheduler.ts
│   │   ├── useGameLoop.ts
│   │   └── store.ts
│   ├── scene/
│   │   ├── ArcadeScene.tsx
│   │   ├── ArcadeCabinet.tsx
│   │   ├── Playfield.tsx
│   │   ├── Hole.tsx
│   │   └── TargetCharacter.tsx
│   ├── components/
│   │   ├── ReactionStage.tsx
│   │   ├── CabinetHUD.tsx
│   │   ├── GameControls.tsx
│   │   ├── GameOverPanel.tsx
│   │   ├── AccessibleInputLayer.tsx
│   │   └── CabinetFallback.tsx
│   ├── animation/
│   │   ├── reactionController.ts
│   │   └── targetMotion.ts
│   ├── audio/
│   │   └── AudioManager.ts
│   └── lib/
│       ├── assetUrls.ts
│       ├── preferences.ts
│       └── random.ts
├── tests/                      # rules/scheduler/store and browser smoke tests
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── vite.config.ts
├── .gitignore
├── README.md
├── start-game.bat
└── PROJECT-STRUCTURE.md
```

## 3. Responsibility boundaries

- **Game engine:** sole scoring, timing, spawn and state-transition authority. Pure constants/rules and injected time/randomness for tests; do not depend on Three.js.
- **Scene:** render state snapshots and visual animation; report hole inputs to engine. Cabinet geometry and stage layout do not score.
- **DOM interface/fallback:** accessible HUD, labels, controls and touch interactions; fallback receives the same game state and uses the same actions.
- **Reaction controller:** reads committed reaction events; cancels/resets stale animation and particles; uses original PNG assets.
- **Audio manager:** preloads and plays original/local cues using Howler, obeys mute/play phase; no scoring side effect.
- **Preferences:** guarded localStorage handling for high score and mute only.
- **Build:** Vite imports supplied local files and produces `dist/` at build time; `node_modules/` is installed locally, neither belongs in initial handoff nor version control.

## 4. File integrity rules

Keep case and names exactly as delivered. Do not rename, overwrite or regenerate the three character portraits; if derivatives are needed for rendering, keep source images intact. Do not copy the arcade raster as UI. Avoid external runtime dependencies on assets. Package production source with lockfile and ensure Windows paths with spaces work. After implementation, document tested commands and actual results in the README.
