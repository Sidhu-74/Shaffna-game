# DESIGN REFERENCE — Physical 3D Arcade Cabinet

## 1. Primary reference and visual interpretation

Open `../assets/references/arcade-reference.webp` before designing. The 808 × 632 supplied image shows three brightly coloured, rounded arcade cabinets in a purple environment. It is a graphic, gently dimensional cartoon scene: thick yellow outline, coral inner backboard, yellow illustrated marquee, inset dark red numeric display, lime deck with dark elliptical hole openings, and solid red coin-machine base. The center cabinet has a slightly elevated camera looking down onto the playing surface. Adjacent partial cabinets provide a sense of depth; omit them in the first playable design to give the central cabinet visual priority. Create an original machine and title, not a traced reference bitmap or a copy of a commercial game.

The reference's holes are fewer than nine. Deliberately extend the deck to 3 × 3, retain its green top, thick edge and deep elliptical openings. Repurpose the vertical backboard as a larger reaction stage; don't place a portrait above or outside the machine. The original arcade image remains untouched in this handoff and is only the design reference.

## 2. Composition and physical layout

Use a portrait-oriented central cabinet with a fixed front three-quarter/elevated view. Suggested model units (tune proportions visually; use one shared coordinate system):

| Region | Approximate dimensions / placement |
|---|---|
| Main outline/backboard | Width 5.2, height 5.5, thickness 0.45; vertical rear of playing deck |
| Rounded frame | 0.23–0.30 thick, radius 0.30–0.38; bold yellow exterior, subtle bevel |
| Marquee | Upper 0.95–1.15 units; rounded yellow inset with original display title |
| Reaction stage | Central clear aperture width 4.25, height 2.75–3.10; bottom directly above score strip |
| Score strip | ~0.60 high, recessed black-red LED panels for score/time/combo |
| Hole deck | Width 5.35, depth 3.9–4.1, 0.30 thick; positioned in front of backboard |
| Base | Width 5.15, height 1.6–2.0, front face coral-red/red; gently bevelled edges |
| Hole grid | 3 columns × 3 rows, evenly spaced on deck; centers x −1.45, 0, +1.45; along depth ~−1.1, 0, +1.1, relative to deck center |
| Holes | Elliptical in camera projection because the deck is horizontal, physically round openings of diameter ~0.90–1.02; each with inner ring/shadow and enough separation |

Use an orthographic or restrained perspective camera (approximate 14–22° downward elevation if practical, modest yaw around 0–10°). Avoid extreme perspective; all nine holes and faces must be easily visible without obstruction. Tune the y-axis/world units so the deck never intersects the stage or obstructs controls. The stage must be tall enough for a 480:610 cutout placed at natural proportions. If necessary, increase the backboard height beyond the reference. The camera should not rotate during gameplay.

### Vertical order

1. Thick rounded yellow cabinet frame.
2. Yellow illustrated title marquee ("WHACK THAT PERSON!").
3. Tall recessed reaction stage with oversized portrait, held within the same cabinet frame.
4. Inset LED-style HUD (score, time, combo and best score where appropriate).
5. Raised lime 3 × 3 playing deck, opening depth apparent.
6. Red base/control area, tactile start/pause/restart/mute controls and small original coin-slot detail if space allows.

This hierarchy is mandatory. Do not put the reacting face in a header above the arcade machine, a corner bubble, page modal or background layer. The reaction stage is a physical backboard panel, independently clipped; a brief dramatic scale-up should remain within its aperture.

## 3. Palette and materials

The following are suggested visual design tokens derived from the broad colors of the reference, not exact sampled values. Test contrast in actual lighting; use darker ink for readable text.

| Token | Hex | Purpose |
|---|---|---|
| Arcade purple | #7860C5 | Environment/wall |
| Purple shadow | #554399 | Floor/contact shading |
| Golden frame | #FFD54D | Main thick frame |
| Warm frame shade | #DBA735 | Bevels/recess depth |
| Coral pink | #F4807C | Backboard interior |
| Deep coral | #D84F58 | Inset frame shadow |
| Marquee yellow | #FFDE41 | Title background |
| Stage warm pink | #F9A9A1 | Calm stage panel behind red hijab; yellow/cream accent border |
| Deck lime | #9BE55B | Top playing surface |
| Deck crisp green | #53CE1F | Front lip/edge |
| Deck dark green | #2B831C | Under-bevel and rim shading |
| Dark hole | #171F18 | Occluded inner cavity |
| Base cherry red | #D9303A | Main red cabinet body |
| Base shadow red | #A91D29 | Dimensional side/base shading |
| Display recess | #301014 | Dark LED display housing |
| LED warm red | #FF6478 | Readable digital numerals |
| Warm cream | #FFF2CF | Light title/contrast accents |
| Deep plum ink | #2B1941 | UI labels, focus-visible accents |

Use matte/satin painted wood or moulded plastic, moderate roughness, broad soft key light and gentle ambient fill. Add contact shadows/ambient occlusion where objects meet. Light should reveal the hole depth and bevels without making the scene photorealistic or overly glossy. Avoid bloom, glass panes over portraits, diffuse overlays that obscure the faces, artificial random glows, excessive gradients or neon skeuomorphism. Use at most a subtle motivated lighting gradient from the virtual lights.

## 4. Marquee, typography and HUD

- Create an original rounded arcade wordmark, heavy playful display type, warm contrasting outlines and slight offset shadow; choose bundled/system fallback typography or licensed local font assets. No copied "Whack-a-Mole" lettering or unrelated logo from reference. Keep title readable at 390 px width.
- Use an original wooden/rubber mallet-shaped accent, small stars or motion marks sparingly in title graphic. Omit decoration when it competes with the main face.
- Display score as clear four/five digits (allow expansion if score exceeds width), time as 30 to 0, and combo as e.g. "COMBO ×2". Use digital numerals from original segment geometry/CSS or a properly licensed local font and tabular numbers. Do not use illegible decorative digits. Provide semantic DOM equivalents for canvas text.
- Primary CTA at idle: START GAME, visually like a tactile cabinet button. Pause/Resume, Restart and Mute have compact visible labels and real state. Local game-over summary includes score, best score, hits/misses and best combo, and a prominent PLAY AGAIN.
- Do not add a website header, hero paragraph, marketing card, generic nav or dashboard. Controls are embedded in or visually adjacent to the base or stage. On touch, use a dedicated compact control strip immediately below the machine when physical embedding would reduce usability.

## 5. Portrait treatment and placement

`../assets/characters/person-normal.png`, `person-laughing.png`, and `person-crying.png` are 480 × 610 RGBA files. Each canvas uses a consistent original pixel scale and framing. The laughing image retains its original tears, including separate splashes. The crying image retains the original hand and tissue; all head coverings and facial detail are preserved to the limits of the supplied source. The image ends at the source lower edge; treat that as a natural character bust boundary. Do not synthesize extra clothing or remix faces.

- For target bodies, build original rounded brown mole and warm yellow duck forms. Mole may have small side paws; duck may have an orange beak-shaped body detail low enough not to cover the actual person's face. Use actual normal image as the dominant head/front portrait. The face must remain recognizable; no emoji overlays, no heads replacing it, and no hats covering hijab.
- Use same world scale on both species. Preserve 480:610 aspect ratio (0.787 width/height). Target face group approximately 0.72–0.88 world units wide, depending on hole size; at rest, bottom portions may be masked by the hole rim as the character emerges. Target must not overlap neighboring hole hit areas or conceal nearby targets.
- Place target's portrait plane facing camera, slightly ahead of body geometry where needed with stable depth ordering. Use color-correct sRGB and alpha blending/appropriate alpha test. Avoid jagged cutout edges, z-fighting, hard rectangular backgrounds and filtering that washes out details.
- In the stage show bust portrait at ~78–84% of clear stage height at rest, centered over score strip and above deck. Keep breathing room around edges, including existing laughing droplets and crying hand. Use warm light pink/cream stage background with enough red-hijab contrast, subtle inset panel shadow, and restrained original starbursts for reaction emphasis if desired. Punch scale should fill stage, not bleed across marquee or deck. Anchor whole portrait around normalized (0.5, 0.75), so bounce and squash feel grounded; tune scale to fit within aperture.

## 6. Motion specification

Use GSAP timelines scoped to target ID or reaction event ID. Easing is a suggestion; preserve deterministic logical hit windows from GAME-MECHANICS.md. Render-only motion must not change scoring rules.

| Motion | Timing / direction |
|---|---|
| Target rise | ~150 ms, start below hole, emerge on vertical axis with `power2.out` or mild back easing. Hit becomes legal only when exposed. |
| Target idle | Small ±1–2° wiggle and subtle bob (~3% height); no jitter, overshoot into adjacent holes or facial distortion. |
| Target hide | ~140 ms downward ease, clipped by hole/rim/mask. Non-hittable immediately after resolved. |
| Tap impact | ~80–140 ms soft mallet tap or localized cartoon stars, a tiny deck recoil at most. No violent imagery. |
| Miss reaction | Laughing portrait appears in stage; 0→180 ms punch from 0.82 to 1.13 scale (fit/clamp); scale alternates near 1.0–1.08, quick 3–5° whole-head-group wobble and ~2–5% bounce; tear droplets arc away from eyes (do not erase original tears); ~600–850 ms settle, then 120–180 ms neutral transition. |
| Hit reaction | Crying portrait appears in stage; 0→140 ms squash `scaleX 1.08, scaleY 0.91`, rebound to `0.97,1.07`, then neutral scale; ~200–500 ms small damped trembling and large stylized tears fall down the sides, ending in ~750 ms including settle. Whole asset only; no pixel changes or facial mesh deform. |
| Combo | Score increments quickly and a restrained pulse on LED combo; no flashing full-screen effects. |
| End round | Stage transitions to an integrated results panel or neutral portrait beside in-panel summary; stop target motion and leave holes empty. |

Allow only one reaction timeline to control the stage at a time. New winning reaction replaces prior timeline; expiry uses the reaction arbiter. Reset transform to known values on each transition. Limit particles (~12–20 pooled instances); avoid unbounded DOM nodes. Stage must clip particles and portrait group. Use original drawn translucent tear shapes as supplementary effects; no AI replacements.

Reduced-motion: preserve expression switches and immediate score feedback, replace shake/bounce/particles with subtle crossfade, short scale ≤1.03, and simple text/visual indication. Avoid rapid flashes, strobe or large screen shake.

## 7. Responsive behavior and accessibility

- 1440 × 900: center full cabinet with purple breathing room. Keep cabinet body and 3 × 3 grid visible without scroll during play. Surrounding purple environment is secondary.
- 1024 × 768: scale camera/fit cabinet, simplify decorative base before shrinking interactive regions. Ensure all rows are visible.
- 390 × 844: use one-column portrait cabinet; responsive camera and stage, less base height, tighter empty margin. Stage is still vertically above the board. Use CSS safe-area padding; readable title, HUD and controls. In very short landscape view, fit core stage/board with minimal secondary decoration; allow non-game metadata below the fold only if needed.
- Ensure actionable hole footprints at least 44 × 44 CSS px when possible and never overlap. Use pointer coordinates aligned to exact visible target/hole, not stale screen positions after resize. On mobile, disable accidental document scrolling only inside the playfield while interacting, not globally.
- Provide keyboard 1–9 row-major plus explicit accessible buttons/labels for all holes as needed. Focus styles high contrast, visible on all colors. Text contrast meet WCAG AA target; use sufficient non-color feedback for hit/whiff and mute.
- Canvas fallback: use CSS 3D-like bevels, shadows and layered circles, real nine buttons and same stage assets. Same state engine; no alternative mechanics or unavailable controls.
- Do not announce rapidly changing every frame to screen readers. Provide stable time updates, meaningful hit/miss feedback without flooding, and a clear final summary.

## 8. Visual QA

Inspect both background contrast and portrait alpha on the actual stage. Compare cabinet's palette, rounded outline, depth and playfield against the supplied reference at all viewport targets. Confirm 3 rows × 3 columns even at mobile size; reaction stage is always in the same cabinet and content is not cut off by HUD/deck. Check no hidden or substitute assets and no detached modal for reactions. Test busy multiple-target states, laughing/crying oversize frames, idle, paused, game over, and keyboard focus.
