# 0003 — Unregelmäßiges Grid über CSS-Grid-Spans

## Status
Akzeptiert

## Kontext
Die Türchen sollen unterschiedlich groß wirken, Türchen 24 am größten, ohne dass bei jeder
Bildschirmbreite Lücken im Raster entstehen. Eine explizite `grid-template-areas`-Matrix pro
Breakpoint wäre schwer zu pflegen.

## Entscheidung
CSS Grid mit 4 Spalten (Desktop), 3 (Tablet), 2 (Mobil), `grid-auto-flow: dense` und
Span-Klassen: einige Türchen sind breit, hoch oder (Türchen 24) 2×2 groß. Die Zuordnung
steht zentral in `LAYOUT_CLASSES` in `calendar.js`.

## Konsequenzen
- Das Raster wirkt unregelmäßig und füllt sich automatisch lückenlos.
- Die optische Position ist nicht identisch mit der DOM-Reihenfolge; die Nummer auf jeder
  Kachel und das hervorgehobene aktuelle Türchen halten die Orientierung.
- Weitere Größen lassen sich durch einen Eintrag in `LAYOUT_CLASSES` ergänzen.
