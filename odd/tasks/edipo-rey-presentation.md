# Edipo rey presentation

Objective: interactive HTML/CSS/JS presentation of Sophocles' *Edipo rey* for a 10–15 minute school talk, following `docs/SDD_Edipo_rey.md`.
Branch: `main` (user: commits go straight to main) · Delivery: public repo `Salchichon057/edipo-rey-presentacion`, GitHub Pages from `main` · Test runner: `node --test` (Node 24, no dependencies).

## Specs

Source of truth: `docs/SDD_Edipo_rey.md` (verbatim copy of the SDD from the ChatGPT kit). Quotes below are verbatim.

- **S1 (user, L1)** "hacer una presentación decente, son como 10- 15 min de expo". The SDD designs 8–10 minutes («ajustable»); the extra time goes to fuller presenter notes and one added screen «Quién es quién» built from the SDD «Personajes» row («Respaldar cada rasgo con una acción»). Assumption: the added screen is in scope because it only uses validated SDD content.
- **S2 (SDD «Guion por pantalla»)** Screens 1–12 with the visible text, interaction and art listed there; «Los fragmentos de discurso son redacción propia para exponer. No rotularlos como citas de Sófocles.» The five consigna aspects: contexto, autor, reseña, análisis crítico-literario, intertextualidad y actualidad.
- **S3 (SDD «Validación editorial»)** Every on-screen fact and note follows the corrected version of that table (no exact premiere date, plague as possible context only, Aristotle's catharsis as a later formulation, exile requested but not carried out, Oedipus complex as modern reception).
- **S4 (SDD «Dirección visual»)** Charcoal `#201D1B`, ivory `#FFF4E2`, terracotta `#DA835F`; system serif for titles, system sans for body; images about half the screen; all typography in HTML.
- **S5 (SDD «Contrato de implementación»)** Files `index.html`, `styles.css`, `slides.js`, `app.js` (classic scripts, `defer`, works from `file://`). One controller owns `slideId` and `step`. Arrows and Siguiente/Anterior change slides; each reveal has its own button and never advances alone; re-entering a screen starts at the first step; closing the index without jumping keeps the step; Home/End; Escape closes notes/index and returns focus; global shortcuts respect focused interactive controls. Body ≥ 28 px at 1280×720; under 760 px one column, image after text, vertical scroll. Notes hidden by default. 180 ms fade, immediate with reduced motion; focus title on navigation; counter `aria-live="polite"`; broken images keep content and controls usable.
- **S6 (SDD «Verificación»)** Walk all screens both ways; jump 2 → 10 and back to 7 from the index; reveal the three steps of 7; a fast double click does not advance twice; focus and reading without images; 1280×720 and 360 px; all links; the closing distinguishes requesting exile from its execution; the five aspects covered.
- **S7 (user, L1)** "si no te sirven los assets, usa brave y entra a GPT a crear tus assets". Decision: the kit images are usable (style matches, 508×303 WebP); they stay. Regenerating them in higher resolution is an open option.
- **S8 (user, L1)** "crea la repo de git que no tenemos y ya luego lo conectamos, todos los commits directo al main".
- **S9 (user, L3)** "si puedes hacer como un mapa de lo que se hizo y para donde, más dinámico". Decision: an illustrative map of central Greece is the stage of every screen; each step draws who travelled where (Layo, Edipo, the messenger, the shepherd, Creonte), the cover shows the closed loop Tebas → Citerón → Corinto → Delfos → cruce → Tebas, and «estructura» numbers the same routes in the order of the facts and in the order of their discovery. The exile is drawn as a request without destination (S3); Colono appears only as the other play *Edipo en Colono*.
- **S10 (user, L3)** "ya tenemos un tema y con ello modifiquemoslo completamente" and "No necesito una presetnación normal con solo imagenes". Keep the S4 palette and type; replace the text-plus-image layout with a full-bleed map, a left text panel, illustration cards anchored to places and a timeline for the historical screens.
- **S11 (user, L3)** "usaras el GPT si necesitabas ilustraciones nuevas". Six new illustrations in the kit style: delfos, citeron, esfinge, segismundo, hamlet-freud, colono. Downloads land in `gpt-images/` (user, L6), converted to WebP in `assets/`.
- **S12 (user, L3)** "manda a todas las skills de diseño": design critique, accessibility review and UX copy review on the redesign, findings fixed.
- **S13 (user, L5)** "si es necesario usar otra tec, también lo hacemos". Decision: GSAP 3.15.1 (core, MotionPathPlugin, DrawSVGPlugin) vendored unchanged in `vendor/gsap/` so the deck still opens from `file://`; everything else stays vanilla.

## Tasks

| ID | Specs | Route | Status | Evidence |
|---|---|---|---|---|
| T1 | S1, S2, S3, S8 | inline | done | v1 commit · RED (modules missing) → GREEN 21/21 |
| T2 | S5 | inline | done | v1 commit · controller tests in the same RED → GREEN run |
| T3 | S4, S5 | inline | done (superseded by T5–T9) | v1 commit · browser 1500×726: no overflow on 13 screens with every step revealed |
| T4 | S6, S7 | inline | reopened → T9 | L3 changed the design |
| T5 | S9 | inline | done | `map.js` + `tests/map.test.js` 6/6; mutation check: moving Tebas to sea or a sea waypoint to land fails · commit 8cdc9e2 |
| T6 | S9, S13 | inline | done | `map-view.js`: SVG map, GSAP camera that fits places and labels, masked route reveal, traveller, anchored card · GSAP commit 7577e1a |
| T7 | S9, S10 | inline | done | scenes, `sceneFor`, new layout · RED 27/33 → GREEN 34/34 · browser 1500×726: 0 px overflow on every state of 13 screens; cold frames ≤ 42 ms; card at 0.91 s on every screen |
| T8 | S11 | delegated (browser in parallel while the parent codes) | done | 6/6 illustrations, no text artifacts, WebP 155–316 KB |
| T9 | S6, S12 | inline + design skills | done | critique, a11y and UX copy findings fixed (L7); SDD walk: index 2 → 10 → 7, double click advances once, re-entry starts at step 0, 360 px one column, print guide 13 screens 13:45 |
| T10 | L8 | inline | done | presenter guide PDF, 18 pages checked visually · commit ab73fdd |

Route evidence (T5–T9): one presentation, shared slide model, so the parent writes inline. T8 runs in a background agent only because driving ChatGPT in the browser blocks for minutes and is independent of the code. Risk: item 5 (new vendored dependency) → one independent verifier at the feature end.

Route evidence: T1 → T2 → T3 share the slide model, so they are not independent; no writer trigger applies and the parent works inline.

## Log

- **L1 (2026-12-10, user):** "Hola claude, quiero que hagamos una presentación así como la que hicimos para "../papa-canva" pero esta vez de Eddipo Rey. Acá en la carpeta te dejé algunos assets y el SDD, puedes leerlo y hacer una presentación decente, son como 10- 15 min de expo por lo que me dijeron, si no te sirven los assets, usa brave y entra a GPT a crear tus assets, ahí más o menos [Image #1] está el chat que tenía, verificalo y ordenalo para empezar, crea la repo de git que no tenemos y ya luego lo conectamos, todos los commits directo al main dale, sigamos."
- **L2 (P0 findings):** `Edipo_rey_kit.zip` holds the SDD and the ten WebP crops; `assets/*.webp` are byte-identical to the ZIP (md5). Each crop is 508×303 (cruce and tiresias 508×304), so no atlas is needed (SDD «Para ilustraciones recortadas usar img, alt y object-fit: contain»). SDD moved to `docs/`; the ZIP stays out of git as a duplicate. Lessons kept from papa-canva (its L13): short on-screen text, details in presenter notes, no nested rounded frames or side stripes.
- **L3 (2026-12-10, user, after reviewing the v1 screens):** "Es que entiendo lo que dices, vamos a hacer un rediseño, si puedes hacer como un mapa de lo que se hizo y para donde, más dinámico, manda a todas las skills de diseño, ya tenemos un tema y con ello modifiquemoslo completamente, vamos allá. No necesito una presetnación normal con solo imagenes, sino lo haría en PPT y más rápido.
Por eso te dije que usaras el GPT si necesitabas ilustraciones nuevas"
- **L4 (v1 evidence):** v1 = 13 screens (SDD 12 + «Quién es quién»), tabs/steps controller, notes with a running clock (13:15 total), print stylesheet as presenter guide. Browser at 1500×726: overflow found on «testigos» (90 px), «actualidad» (11 px), «fuentes» (52 px) → compacted to 0. Kept as the baseline commit before the redesign.
- **L5 (2026-12-10, user):** "Claro y si es necesario usar otra tec, también lo hacemos así que dale nomás con todo ello, sin miedo"
- **L6 (2026-12-10, user):** "gpt-images se guardarán acá" → `gpt-images/` is gitignored (originals, 1536×1024 PNG, ~3.5 MB each); `assets/*.webp` are 1200 px WebP made with ffmpeg (q 82).
- **L7 (verification and design review):** Cold first paint of each scene froze frames for up to 1 s (contexto 1006 ms, sofocles 832 ms) because the dimmed cover animated opacity on the whole SVG while the camera zoomed; moving the dimming to a compositor-only overlay, tight mask regions, a flat card shadow and `lagSmoothing(0)` brought cold frames to ≤ 42 ms and the card to 0.91 s. Critique: the card covered the Citerón label → the camera now fits labels too and Citerón uses a short label; the exile arrow fell under the card → travelled routes and the caption are framed, and «El final» zooms on Tebas. Accessibility: map labels raised to ≥ 4.5:1 (regions were 2.49:1); reduced motion skips camera and route animations. UX copy: the map says «Pide el destierro», the same term as the panel. SDD title kept for «lecturas»; the overflowing tab texts were shortened instead.
- **L8 (2026-12-10, user):** "Si y también quiero que me hagas un pdf con lo que van a decir por cada slide que tenemos, recuerda que es entre 10 a 15, creo que en el del papa tenemos algo similar" → local paths scrubbed from the whole history with `git filter-branch` (only this file changed, 2 lines) and force-pushed (commit ids changed; the table uses the new ones); repo public, Pages live. Presenter guide built like papa-canva's: `odd/guide/build-guide.cjs` reads `slides.js` and `map.js`, adds background with source numbers, map cues, cautions from the SDD table and optional anecdotes from the play; 18 A4 pages (intro, time plan 13:45 with a 11:30 short version, story map, 13 screens, glossary, sources). Checked every page visually; fixed overlapping route badges, letterboxed map, double punctuation and a mid-sentence button chip. PDF stays out of git.
- **L9 (link check):** sources 1, 4, 5, 6, 8, 9 answer 200; 2 and 3 (academic.oup.com) answer a Cloudflare challenge to scripts, so they need one manual click; 7 was 404 because Steadman renamed the PDF on each revision → now points to his stable page `geoffreysteadman.com/sophocles/` (200).
