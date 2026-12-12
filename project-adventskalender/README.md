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
