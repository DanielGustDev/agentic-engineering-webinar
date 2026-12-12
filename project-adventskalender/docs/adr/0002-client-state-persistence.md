# 0002 — Client-State und versionierte Persistenz

## Status
Akzeptiert

## Kontext
Fortschritt, Türchen-Reihenfolge und Sound-Einstellung müssen Reloads überleben, ohne
Backend (Epic 3 ist nicht im Scope). Gleichzeitig soll der Zustand robust gegen kaputte oder
veraltete gespeicherte Daten sein.

## Entscheidung
Ein einziger versionierter `localStorage`-Key (`adventskalender.v1`) speichert
`solvedDays`, `order` und `soundEnabled`. Die Spiellogik liegt in reinen Funktionen
(`game-state.js`), Lesen/Schreiben kapselt `storage.js`. Beim Laden repariert
`normalizeState()` ungültige Daten (Duplikate, fehlende Tage, kaputte Permutation).

## Konsequenzen
- Logik ist ohne DOM testbar (Node-Testrunner).
- Nur ein Key, damit Reset und Migration einfach bleiben.
- Künftige Schema-Änderungen brauchen einen neuen Key oder eine Migration.
