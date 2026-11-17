---
# ─── Per-run settings: change these, not the slides ──────────────────────────
audience: ''                   # who this run is for; '' for a general-audience deck
host: Your Name               # the presenter; NOT `presenter`, see below
hostRole: Camunda
eventDate: ''                  # e.g. March 4, 2027
locale: en                     # strings come from locales/<locale>.ts
# ─── Deck settings ───────────────────────────────────────────────────────────
theme: none
favicon: /favicon.png
title: Deck title
info: One line about this deck.
canvasWidth: 1280
aspectRatio: 16/9
fonts:
  provider: none               # fonts are self-hosted in styles/fonts, never fetched
transition: fade               # per-slide `transition: view-transition` opts into morphing
presenter: dev                 # Slidev's own key: presenter mode (and notes) only in `npm run dev`
drawings:
  persist: false
exportFilename: camunda-deck
highlighter: shiki
lineNumbers: false
layout: cover
---

# Deck title

The one-line promise this deck makes.

---
src: ./pages/en/00-intro.md
---

---
src: ./pages/en/01-example.md
---

---
src: ./pages/en/02-motion.md
---

---
src: ./pages/en/99-close.md
---
