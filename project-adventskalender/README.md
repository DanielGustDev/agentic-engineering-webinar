# Grummels Adventskalender

Digitaler Adventskalender mit 24 Türchen. Hinter jedem Türchen wartet eine weihnachtliche
Multiple-Choice-Aufgabe; gelöste Türchen schalten das nächste frei.

## Starten

Alle Befehle im **Repo-Root** ausführen (eine Ebene über diesem Ordner):

```bash
npm install
npm run adventskalender
```

Dann <http://localhost:3000> öffnen. Der Befehl startet `json-server` und liefert dabei
sowohl die Aufgaben-API (`/questions`) als auch das Frontend aus.

## Spielmodi

- **Standard:** `http://localhost:3000/` — alle Türchen sind der Reihe nach spielbar.
- **Datumsmodus:** `http://localhost:3000/?datelock=1` — nur Türchen bis zum heutigen Dezembertag
  sind offen; verpasste Tage lassen sich der Reihe nach nachholen, zukünftige bleiben verriegelt.
- **Datumsmodus ausdrücklich aus:** `?datelock=0`.

Nach Türchen 24 startet das große Finale. Die 24 Aufgaben bestehen aus 14 Multiple-Choice-,
8 Text- und 2 Speedclick-Aufgaben.

## Tests

```bash
npm run test:adventskalender
```

## Struktur

- `public/` — Frontend (HTML, CSS, ES Modules, Assets)
- `tests/` — Node-Tests für Spiellogik und Shuffle
- `specs/` — gehärtete Specs aus dem Grilling
- `docs/adr/` — Architektur-Entscheidungen
- `../backend/db.json` — Aufgaben-Daten für json-server
