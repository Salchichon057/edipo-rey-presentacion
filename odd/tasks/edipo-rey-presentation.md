# Edipo rey presentation

Objective: interactive HTML/CSS/JS presentation of Sophocles' *Edipo rey* for a 10–15 minute school talk, following `docs/SDD_Edipo_rey.md`.
Branch: `main` (user: commits go straight to main) · Delivery: local repo, no remote yet · Test runner: `node --test` (Node 24, no dependencies).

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

## Tasks

| ID | Specs | Route | Status | Evidence |
|---|---|---|---|---|
| T1 | S1, S2, S3, S8 | inline | done | v1 commit · RED (modules missing) → GREEN 21/21 |
| T2 | S5 | inline | done | v1 commit · controller tests in the same RED → GREEN run |
| T3 | S4, S5 | inline | done (superseded by T5–T9) | v1 commit · browser 1500×726: no overflow on 13 screens with every step revealed |
| T4 | S6, S7 | inline | reopened → T9 | L3 changed the design |

Route evidence: T1 → T2 → T3 share the slide model, so they are not independent; no writer trigger applies and the parent works inline.

## Log

- **L1 (2026-12-10, user):** "Hola claude, quiero que hagamos una presentación así como la que hicimos para "../papa-canva" pero esta vez de Eddipo Rey. Acá en la carpeta te dejé algunos assets y el SDD, puedes leerlo y hacer una presentación decente, son como 10- 15 min de expo por lo que me dijeron, si no te sirven los assets, usa brave y entra a GPT a crear tus assets, ahí más o menos [Image #1] está el chat que tenía, verificalo y ordenalo para empezar, crea la repo de git que no tenemos y ya luego lo conectamos, todos los commits directo al main dale, sigamos."
- **L2 (P0 findings):** `Edipo_rey_kit.zip` holds the SDD and the ten WebP crops; `assets/*.webp` are byte-identical to the ZIP (md5). Each crop is 508×303 (cruce and tiresias 508×304), so no atlas is needed (SDD «Para ilustraciones recortadas usar img, alt y object-fit: contain»). SDD moved to `docs/`; the ZIP stays out of git as a duplicate. Lessons kept from papa-canva (its L13): short on-screen text, details in presenter notes, no nested rounded frames or side stripes.
- **L3 (2026-12-10, user, after reviewing the v1 screens):** "Es que entiendo lo que dices, vamos a hacer un rediseño, si puedes hacer como un mapa de lo que se hizo y para donde, más dinámico, manda a todas las skills de diseño, ya tenemos un tema y con ello modifiquemoslo completamente, vamos allá. No necesito una presetnación normal con solo imagenes, sino lo haría en PPT y más rápido.
Por eso te dije que usaras el GPT si necesitabas ilustraciones nuevas"
- **L4 (v1 evidence):** v1 = 13 screens (SDD 12 + «Quién es quién»), tabs/steps controller, notes with a running clock (13:15 total), print stylesheet as presenter guide. Browser at 1500×726: overflow found on «testigos» (90 px), «actualidad» (11 px), «fuentes» (52 px) → compacted to 0. Kept as the baseline commit before the redesign.
