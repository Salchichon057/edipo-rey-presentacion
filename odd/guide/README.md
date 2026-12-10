# Presenter guide (PDF)

`build-guide.cjs` writes `guia.html` from `slides.js` (on-screen text, buttons, timings and spoken notes) and `map.js` (the story map). Background, map cues, cautions and optional anecdotes live in the script itself; it stops with an error if a slide has no entry.

Print it to PDF with headless Chrome:

```bash
node odd/guide/build-guide.cjs "$TMPDIR"
chrome --headless=new --no-pdf-header-footer --print-to-pdf=Guia_del_presentador_Edipo_rey.pdf "file:///$TMPDIR/guia.html"
```

Facts follow the corrected table in `docs/SDD_Edipo_rey.md`; bracketed numbers point to the sources in `slides.js`. Anecdotes marked «texto de la obra» come from the play itself (source 1). The PDF is a build output and stays out of git.
