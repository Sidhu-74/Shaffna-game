# WHACK THAT PERSON! — Development Handoff

A playful personalized browser arcade game: randomly emerging mole and duck characters use the supplied person's original normal expression, with an integrated oversized laughing/crying reaction stage inside a colorful 3D cabinet.

**The game is now implemented** (see section 8 below). The original handoff notes follow. It includes original-reference artwork, three processed transparent expression assets, technical specifications and a Windows launcher that becomes usable once OpenCode implements the project. There is intentionally no `package.json`, application source, installed dependency folder, or compiled game in this package.

## 1. OpenCode handoff

1. Extract the ZIP fully (do not open files from the compressed folder).
2. Open the extracted `Whack-That-Person` folder as the workspace in OpenCode.
3. Tell OpenCode to read and execute `prompts/MASTER-PROMPT.md` in this directory. Require it to read the two sibling specifications and inspect the supplied files.
4. Let OpenCode implement the application, install compatible dependencies and test it. Instruct it to preserve the assets, specs and launcher and create `package.json` directly in this root.
5. When implementation is complete, follow the instructions below or double-click `start-game.bat`.

## 2. Required software

- Windows 10/11 (64-bit) or a compatible development environment.
- Node.js: install a supported LTS version compatible with the Vite version selected by OpenCode. Node.js 22 LTS (22.12 or newer) is a reasonable starting point for contemporary Vite projects; if the generated project requires a later supported LTS, follow its `engines.node` requirement. Do not bypass compatibility warnings.
- npm (bundled with Node.js).
- OpenCode or a code editor/development assistant.
- Modern browser (Edge, Chrome, Firefox, Safari where supported; WebGL for 3D, accessible fallback for unsupported devices).
- Internet access during dependency installation. After installation and implementation, gameplay requires no backend or service connection.

### Install Node.js on Windows

1. Visit the official [Node.js download page](https://nodejs.org/en/download).
2. Select the LTS Windows installer (.msi) for your architecture (typically x64). Keep npm and Add to PATH enabled in installation.
3. Close and reopen Command Prompt/PowerShell and verify:

```bat
node --version
npm --version
```

If either command is not recognized, restart the terminal, confirm Node.js is installed and repair PATH if necessary.

## 3. Setup and local development (AFTER OpenCode implementation)

Open a terminal in the project root (the folder containing `package.json` and `start-game.bat`). Use:

```bat
npm install
npm run dev -- --host localhost --port 5173 --strictPort
```

For a generated, valid lockfile, `npm ci` is recommended for a clean reproducible install. Do not run these commands before the project source has been created.

Open [http://localhost:5173](http://localhost:5173) in your browser. Leave the server terminal open. Press Ctrl+C in it to stop the server.

### One-click Windows launcher

Double-click `start-game.bat` from the fully extracted root after implementation. It checks Node.js/npm and the generated manifest; installs missing/invalid dependencies (uses `npm ci` when a lockfile exists); starts Vite in a separate visible terminal with strict port 5173; and, when Windows PowerShell is available, waits for the local HTTP response and opens your default browser. It refuses to launch another project on an occupied port. If PowerShell is unavailable, open the displayed local URL manually. On an error, read its message and the Vite terminal; close a competing port or fix installation issues and reopen the launcher.

**Before implementation**, the launcher intentionally reports that the package is a handoff and instructs you to complete the OpenCode build. It does not fabricate a project or start an empty server.

## 4. Production build

After implementation and dependency installation:

```bat
npm run typecheck
npm run test
npm run build
npm run preview -- --host localhost --port 4173 --strictPort
```

A successful Vite build writes deployable static files in `dist/`. Open [http://localhost:4173](http://localhost:4173) for local production preview. Preview is for verification, not a production hosting server. Serve the `dist/` folder using any compatible static web host when deployment is required. Do not double-click `dist/index.html`; module and asset URLs expect an HTTP server.

## 5. Assets and controls

All three transparent portraits are 480 × 610 pixels with matched canvas size and scale. They are cropped/matted from the provided combined 1387 × 586 WebP; original faces, expressions, hijab, laughing tear splashes and crying hand/tissue are kept. The physical source's bottom edges remain as provided. Because the source is flattened and lossy, some very fine semi-transparent edges may retain slight original compression/colour contamination. No AI faces or filters were used. Original arcade reference (808 × 632 WebP) is copied byte-for-byte.

Game controls specified for implementation: click/tap the 9 holes; keyboard keys 1–9 row-major; Start, Pause/Resume, Restart, Mute and Play Again. Default 30-second round. Hit → crying; miss/escape → laughing. Score, combo, best score, difficulty progression and detailed behavior are in `prompts/GAME-MECHANICS.md`.

## 6. Troubleshooting

| Symptom | Action |
|---|---|
| Launcher says source missing | OpenCode has not implemented the root project yet. Follow section 1. |
| Node/npm not found | Install supported Node.js LTS and reopen the terminal; check PATH. |
| Dependency installation fails | Check internet access, node/npm versions and package lock compatibility. Read first npm error. |
| Port 5173 busy | Stop the existing process/server and run launcher again. Strict port prevents silently using another URL. |
| Page not opened automatically | Check Vite terminal for ready/error status, then navigate manually to http://localhost:5173. |
| No audio | Enable sound via mute control and interact once; browsers block autoplay. Verify local audio assets added during implementation. |
| 3D unsupported | The implemented app must render the accessible CSS fallback. |
| Broken images after build | Verify source paths/case, Vite imports and bundled asset output; never substitute fake assets. |

## 7. Handoff notes

- Specifications: `prompts/MASTER-PROMPT.md` is the main instruction; `DESIGN-REFERENCE.md` and `GAME-MECHANICS.md` are implementation contracts.
- Use original cabinet design inspired by the supplied palette and physical form, not a copied game interface or source screenshot.
- Keep the game private unless the pictured person has consented to public use. No graphic violence; retain its affectionate cartoon humor.
- ZIP contents were checked for exact names, readable PNG alpha channels, original reference, complete Markdown files and launcher inclusion. Windows launcher and future game cannot be runtime-tested until application source exists; OpenCode must test them as part of delivery.

## 8. Implementation status (actual results)

Built with React 19 + TypeScript + Vite, Zustand, GSAP and Howler. Run `npm install` then `npm run dev` (or double-click `start-game.bat`).

Verified in this environment (Windows 11, Node 26, headless Edge via puppeteer-core):

| Check | Result |
|---|---|
| `npm run typecheck` | pass |
| `npm test` (13 rule/engine tests) | pass |
| `npm run build` + `vite preview` | pass; all portraits and audio bundled |
| Browser smoke test (desktop 1440x900) | start, keyboard hit (crying stage, +150), whiff (laughing stage), Escape pause freezes the clock, resume, full 30 s round to results panel, Play Again, high score persisted to localStorage; no console errors |
| Mobile 390x844 screenshot | layout fits, nine holes legible |

**Deviations / not done (be aware):**
- The cabinet is a **CSS/DOM** cabinet (layered shapes, bevels, shadows), not a Three.js / @react-three/fiber scene. This is the spec's "equivalent fallback" composition, always available, with the same game engine. A WebGL scene is not implemented, so three/R3F are not dependencies.
- Not run: 1024x768 screenshot, real touch-device test, `start-game.bat` execution, long-session leak checks, screen-reader testing.
- Sound cues are original synthesized tones generated by `npm run audio` (`scripts/make-audio.mjs`) into `assets/audio/`; there is no background loop.
- Pause freezes GSAP globally (including the reaction animation), which resumes at the same point.

Controls: click/tap holes, keys 1-9 (row-major, numpad too), Space start/pause, Esc pause. Hidden tab or window blur auto-pauses; press Resume.
