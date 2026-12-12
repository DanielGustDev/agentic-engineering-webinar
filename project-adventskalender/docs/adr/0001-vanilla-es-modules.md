# 0001 — Vanilla ES Modules statt Framework

## Status
Akzeptiert

## Kontext
Der Kalender braucht 24 Kacheln, drei Dialog-Zustände und etwas Spiel-Logik. Zur Wahl
standen Vanilla HTML/CSS/JS, Vite + TypeScript, Angular und Django. Das Repo bringt bereits
`json-server` als Dev-Dependency mit, aber keinen Build-Schritt.

## Entscheidung
Vanilla HTML/CSS/JS mit nativen ES Modules. Die Aufgaben liegen in `backend/db.json` und
werden per `fetch` als JSON geladen. `json-server` liefert mit `--static` sowohl API als
auch Frontend aus.

## Konsequenzen
- Kein Build, keine Framework-Abhängigkeiten; direkt im Browser lauffähig.
- Weniger Struktur erzwingt disziplinierte Modulaufteilung (siehe Codestandards).
- Ein späterer Wechsel auf ein Framework wäre ein Umbau, ist für 24 Türchen aber nicht nötig.
