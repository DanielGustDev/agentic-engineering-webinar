# Spec 3 — Adventskalender-Quiz: Verhalten, Persistenz & Feinschliff

## Meta

- **Nummer:** 3
- **Erstellt:** 2026-12-12
- **Status:** Abgeschlossen
- **Quelle:** [`spec2.md`](spec2.md)

## Ausgangslage

Spec 1 und 2 haben Grundsatzentscheidungen und alle spielrelevanten Regeln festgelegt
(Workshop-Demo, Vanilla + json-server, Epics 1–2, gemischtes Grid, eigenes Maskottchen,
Cartoon-Look, Finale mit krummem Baum und schleichender Silhouette, SFX, Mobile, Text- und
Speedclick-Regeln). Diese Runde klärt die verbleibenden Verhaltens- und Technikfragen, damit
die Spec umsetzungsreif ist.

**Zusatzfakt (geprüft):** `json-server@1.0.0-beta.15` unterstützt `--static <dir>` —
ein Befehl kann API und Frontend ausliefern. `node_modules` ist aktuell nicht installiert,
aber `npx json-server` funktioniert.

## Design-Tree dieser Runde

### ❓ Q1 — Persistenz & Reset

Was wird in `localStorage` gespeichert und was passiert beim Reset? Vorschlag: ein
versionierter Key (z. B. `adventskalender.v1`) mit gelösten Tagen, Türchen-Reihenfolge und
Sound-Einstellung. Reset-Button im Footer mit Bestätigungsdialog.

**Empfehlung:** Reset löscht **nur den Spielfortschritt** (gelöste Tage) und behält die
aktuelle Türchen-Reihenfolge sowie die Sound-Einstellung — so lässt sich derselbe Kalender
reproduzierbar noch einmal durchspielen. Bestätigungsdialog ja.

**Antwort des Nutzers:** Ja.

---

### ❓ Q2 — Türchen öffnen & Dialog-Verhalten

Wie verhält sich der Aufgaben-Dialog? Vorschlag: Türchen öffnet sich mit einer kurzen
Cartoon-Animation (Aufspringen/Skalieren), danach erscheint der Aufgaben-Dialog als Modal.
Schließen per X und Esc; Fokus wandert in den Dialog und kehrt danach zum Türchen zurück.
Teilantworten werden nicht gespeichert.

**Empfehlung:** Ja, genau so. Verriegelte Türchen sind aus der Tab-Reihenfolge genommen, aber
per Screenreader als „Türchen N — verriegelt" lesbar. Beim Öffnen wird das Türchen als
„aktuell" hervorgehoben.

**Antwort des Nutzers:** Ja.

---

### ❓ Q3 — Titel & Onboarding

Braucht das Spiel einen Namen und einen Einstiegshinweis? Vorschlag: Titel **„Grummels
Adventskalender — 24 Türchen bis Weihnachten"**, Maskottchen heißt **„Grummel"**; im Header
steht eine Zeile Anleitung („Öffne das nächste Türchen und löse die Aufgabe"), beim ersten
Besuch ein kleiner Hinweis-Pfeil auf Türchen 1, der nach dem ersten Lösen verschwindet.

**Empfehlung:** Ja — mit diesem Titel und Maskottchen-Namen, ohne Tutorial-Modal.

**Antwort des Nutzers:** Ja.

---

### ❓ Q4 — Fehlerzustände

Was passiert, wenn die Aufgaben-Daten nicht geladen werden können (json-server nicht gestartet)?

**Empfehlung:** Freundlicher Fehlerbildschirm mit Maskottchen, kurzer Erklärung („Die
Aufgaben konnten nicht geladen werden") und „Erneut versuchen"-Button; zusätzlich ein
Hinweis im UI, dass der Server laufen muss. Kein stilles Scheitern, keine leere Seite.

**Antwort des Nutzers:** Ja.

---

### ❓ Q5 — Barrierefreiheit

Reichen die Plan-Vorgaben (WCAG 2.1 AA) plus diese Details: Skip-Link, sichtbarer Fokus,
`aria-live` für Richtig/Falsch-Rückmeldung, Fokus-Falle im Modal, `prefers-reduced-motion`
für Schneefall/Türchen-/Finale-Animationen, Speedclick-Ziele als echte Buttons (Tab + Enter)
mit großzügigem Zeitlimit?

**Empfehlung:** Ja — diese Liste als verbindliche Basis, keine zusätzliche
Barrierefreiheits-Stufe (z. B. kein separater „barrierearmer Modus" nötig).

**Antwort des Nutzers:** Ja.

---

### ❓ Q6 — Datenhaltung

Wo liegen die 24 Aufgaben? (a) In `backend/db.json` unter `questions`, geladen per `fetch`
von json-server; ein neuer npm-Script startet API + statisches Frontend
(`json-server backend/db.json --static project-adventskalender/public`).
(b) Als statische Datei `data/questions.json`, ebenfalls per `fetch` geladen.
(c) Direkt als JS-Modul gebündelt (kein Server nötig, aber Daten nicht sauber getrennt).

**Empfehlung:** (a) — entspricht der Stack-Entscheidung und dem Plan („questions.json bzw. in
json-server"), ein einziger Startbefehl, und die Daten bleiben sauber von der UI getrennt.

**Antwort des Nutzers:** Ja, (a).

---

### ❓ Q7 — Codestandards (nachgereicht vom Nutzer)

Welche verbindlichen Code-Regeln gelten projektweit?

**Empfehlung (aus Nutzer-Vorgabe übernommen):**

1. **Funktionen:** maximal **14 Zeilen** lang, genau **eine Aufgabe** pro Funktion.
2. **Dateien:** jede `.js`-Datei maximal **400 Zeilen**; bei Überschreitung in Module aufteilen.
3. **Dokumentation:** **JSDoc ab dem ersten Commit** — jede Funktion mit Beschreibung,
   `@param` und `@returns` (soweit zutreffend).

**Antwort des Nutzers:** Ja — diese drei Regeln gelten für allen Code im Projekt.

## Beschlüsse

- **Persistenz:** Ein versionierter `localStorage`-Key (`adventskalender.v1`) speichert
  gelöste Tage, Türchen-Reihenfolge und Sound-Einstellung. Reset löscht nur den Fortschritt,
  behält Reihenfolge und Sound; Bestätigungsdialog.
- **Dialog-Verhalten:** Cartoon-Öffnungsanimation, Aufgaben-Dialog als Modal, X/Esc,
  Fokus-Falle und Fokus-Rückgabe, keine Teilantworten gespeichert; verriegelte Türchen nicht
  tabbar, aber für Screenreader lesbar.
- **Titel & Onboarding:** „Grummels Adventskalender — 24 Türchen bis Weihnachten";
  Maskottchen „Grummel"; Header-Anleitung; Erstbesuch-Hinweis auf Türchen 1; kein
  Tutorial-Modal.
- **Fehlerzustände:** Freundlicher Fehlerbildschirm mit Retry, kein stilles Scheitern.
- **Barrierefreiheit:** Skip-Link, sichtbarer Fokus, `aria-live`, Fokus-Falle,
  `prefers-reduced-motion`, Speedclick als echte Buttons; WCAG 2.1 AA.
- **Datenhaltung:** Aufgaben in `backend/db.json` unter `questions`, per `fetch` geladen;
  neuer npm-Script liefert API + statisches Frontend aus.

## Verbindliche Codestandards (projektweit)

Gelten für **jede** Datei und **jedes** Epic:

1. **Funktionen:** maximal 14 Zeilen, genau eine Aufgabe (Single Responsibility).
2. **Dateien:** `.js`-Dateien maximal 400 Zeilen; rechtzeitig in Module aufteilen.
3. **JSDoc:** ab dem ersten Commit; jede Funktion mit Beschreibung, `@param`, `@returns`.
4. **Sprache:** sichtbare UI-Texte Deutsch, Code/Bezeichner/Commit-Messages Englisch.
5. **Definition of Done:** zusätzlich zu CLAUDE.md — diese Standards werden im Review geprüft.

## Frontier / Nächste Runde

Leer. Alle Design-Entscheidungen sind getroffen; rein Implementatorisches (Dateiaufteilung,
CSS-Architektur, exakte Timings) wird während `/implement-spec` entschieden und ggf. als ADR
dokumentiert. Voraussetzung für den Start: **Bestätigung des gemeinsamen Verständnisses
durch den Nutzer.**

## Änderungsprotokoll

| Spec | Inhalt | Status |
| ---- | ------ | ------ |
| 1 | Grundsatzentscheidungen (Stack, Scope, Grid, Design, Belohnung, Inhalte) | Antworten eingearbeitet |
| 2 | Look & Feel, Spielregeln, Technik-Details | Antworten eingearbeitet |
| 3 | Verhalten, Persistenz, Fehlerzustände, Datenhaltung, Codestandards | Abgeschlossen |
