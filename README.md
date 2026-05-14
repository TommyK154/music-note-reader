# Music Note Reader

A phone-friendly web app for practicing sight-reading music notes in **treble**, **alto**, and **bass** clef. Pick which clefs you want to drill, and identify each randomly-generated note by tapping its letter.

**Live app:** https://tommyk154.github.io/music-note-reader/

## Features

- Treble, alto, and bass clef — toggle any combination on/off (at least one must stay on).
- Real music notation rendered with [VexFlow](https://www.vexflow.com/) (proper staff, clef glyphs, note heads, ledger lines).
- Natural notes only (C–B), staff range plus a couple of ledger lines.
- Score, streak, best streak, and your clef selections persist in your browser (`localStorage`).
- Mobile-first layout, large touch targets, dark-mode aware.
- Keyboard shortcuts on desktop: press the letter to answer, Space/Enter for next.

## One-time GitHub setup (do this once from your phone)

1. Open this repo on GitHub → **Settings → Pages**.
2. Under **Source**, choose **GitHub Actions**. Save.
3. Go to the **Actions** tab. The "Deploy to GitHub Pages" workflow should be running or already green. (If not, click the most recent run → **Re-run all jobs**.)
4. Visit https://tommyk154.github.io/music-note-reader/.

The included workflow (`.github/workflows/pages.yml`) deploys on every push to `main` or to the feature branch, so you don't have to merge anything to make it live.

## Local development

No build step. Just open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Tech

- Plain HTML / CSS / JavaScript — no build tooling, no `npm install`.
- [VexFlow 4.2.3](https://www.vexflow.com/) loaded from jsDelivr CDN.
- Deployed to GitHub Pages via GitHub Actions.

## Roadmap (not yet implemented)

- Sharps / flats and key signatures.
- Octave-aware answers.
- Multi-note chords and intervals.
- Audio playback of the displayed note.
- Difficulty modes / timed mode.
