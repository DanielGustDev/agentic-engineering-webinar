# Spec 1 — Adventskalender-Quiz: Grundsatzentscheidungen

## Meta

- **Nummer:** 1
- **Erstellt:** 2026-12-12
- **Status:** Antworten eingearbeitet
- **Quelle:** [`projektbeschreibung/adventskalender-plan.md`](../../projektbeschreibung/adventskalender-plan.md)

## Ausgangslage

Der rohe Plan beschreibt einen digitalen Adventskalender mit 24 Türchen, sequenzieller
Freischaltung, drei Aufgaben-Typen (`mc`, `text`, `speedclick`, optional `shooter`),
einem weihnachtlichen Finale am 24. und einer per Toggle aktivierbaren Datums-Logik.
Der Plan nennt drei offene Design-Fragen (Grid-Anordnung, Belohnung, Design) und lässt
Stack sowie den optionalen Profil-Epic offen. Diese Runde klärt die Grundsatzentscheidungen,
auf denen alle weiteren Detailfragen aufbauen.

**Umgebungsfakten (geprüft):**

- `json-server` ist bereits als Dev-Dependency vorhanden (`npm run backend`, `backend/db.json` = `{}`).
- Es existiert noch kein Projektordner; dieses Projekt lebt in `project-adventskalender/`.
- Workshop-Datum: 2026-12-12 (mitten im Advent).

## Design-Tree dieser Runde

### ❓ Q1 — Verwendungszweck & Datumsmodus

Soll der Kalender „nur" als Workshop-Demo dienen (Toggle aus, komplett durchspielbar) oder
auch für echten Adventsbetrieb im Dezember 2026 taugen (Datums-Logik im Vordergrund, Toggle
standardmäßig an)? Beides wird gebaut — die Frage ist, was Default und Priorität hat.

**Empfehlung:** Workshop-Demo als Default: Toggle aus, alles durchspielbar. Die Datums-Logik
wird in Epic 2 vollständig gebaut, ist aber standardmäßig deaktiviert und nur zum Testen
umschaltbar.

**Antwort des Nutzers:** Ja — Workshop-Demo als Default, Datums-Logik gebaut, aber standardmäßig aus.

---

### ❓ Q2 — Stack

Vanilla HTML/CSS/JS + json-server (bereits im Repo), Vite + TypeScript, Angular oder
Python/Django?

**Empfehlung:** Vanilla HTML/CSS/JS + json-server. Kein Build-Schritt, json-server ist schon
verdrahtet, und 24 Kacheln + drei Minigame-Typen brauchen kein Framework.

**Antwort des Nutzers:** Ja — Vanilla HTML/CSS/JS + json-server.

---

### ❓ Q3 — Optionale Epics

Sollen das Profil-Epic (Epic 3, Accounts über json-server) und/oder der `shooter`-Stretch
mitgebaut werden?

**Empfehlung:** Keins von beidem. Fokus auf Epics 1–2; Datenzugriffe werden so gekapselt,
dass Profile später ohne Umbau ergänzbar wären.

**Antwort des Nutzers:** Nein — weder Profile noch Shooter bauen. Fokus auf Epics 1–2.

---

### ❓ Q4 — Anordnung der Türchen

Geordnet 1–24, gemischt und einmal fix pro Spielstand, oder bei jedem Reload neu gemischt?
Wie findet man das aktuelle Türchen wieder?

**Empfehlung:** Gemischt, einmal fix pro Spielstand (Permutation beim ersten Start erzeugen
und in `localStorage` speichern). Nummern bleiben auf den Türchen lesbar, das aktuelle Türchen
wird zusätzlich hervorgehoben — so bleibt es auffindbar und fühlt sich wie ein echter
Adventskalender an.

**Antwort des Nutzers:** Ja — gemischt, einmal fix pro Spielstand, aktuelles Türchen hervorgehoben.

---

### ❓ Q5 — Design-Richtung

Gemütlich-traditionell (Nachtblau/Grün, Gold, Rot, Schneefall, Serif-Display),
modern-minimal (dunkel, viel Weißraum, Gold-Akzente, Sans) oder verspielt-cartoonig?

**Empfehlung:** Gemütlich-traditionell, modern umgesetzt: tiefer Nachtblau-Grün-Verlauf,
warmes Gold, rote Türchen mit Goldrand, dezenter Schneefall im Hintergrund, Serif für
Überschriften, gut lesbare Sans für Fließtext.

**Antwort des Nutzers:** Verspielt-cartoonig mit einem Touch von Grinch. (Abweichung von der
Empfehlung.)

---

### ❓ Q6 — Belohnung pro Türchen

Wo und wie erscheint die kleine Belohnung — kurzer Toast, inline im Türchen oder kleines
Overlay mit Animation? Individuell pro Türchen oder einheitlich? Auto-Close oder
„Weiter"-Button?

**Empfehlung:** Kleines zentriertes Overlay: individueller Kurztext + Emoji pro Türchen,
dezente Pop-Animation, „Weiter"-Button zum Schließen (kein Auto-Close). Einheitliches
Komponenten-Design, Inhalte pro Türchen aus den Daten.

**Antwort des Nutzers:** Ja — Overlay mit „Weiter"-Button, Inhalte individuell pro Türchen.

---

### ❓ Q7 — Inhalte der 24 Aufgaben

Echte, spielbare Weihnachtsfragen (vom Agenten geschrieben, familienfreundlich) oder
Platzhalter? Und wie viele Türchen nutzen `speedclick`?

**Empfehlung:** Echte Inhalte: alle 24 Aufgaben als kurze, familienfreundliche deutsche
Weihnachtsfragen/-aufgaben; Verteilung ca. 14× MC, 8× Text, 2× Speedclick.

**Antwort des Nutzers:** Ja — echte Inhalte; gerne mit Bezug auf Grinch und andere
Weihnachtsfilme.

---

## Beschlüsse

- **Verwendungszweck:** Workshop-Demo als Default; `DATE_LOCK_ENABLED = false`. Datums-Logik
  vollständig bauen, aber standardmäßig deaktiviert.
- **Stack:** Vanilla HTML/CSS/JS + json-server (kein Framework, kein Build-Schritt).
- **Scope:** Nur Epic 1 + Epic 2. Kein Profil-Epic, kein Shooter-Stretch.
- **Grid:** Türchen gemischt, Permutation einmal fix pro Spielstand persistiert; Nummern
  lesbar; aktuelles Türchen hervorgehoben.
- **Design:** Verspielt-cartoonig mit Grinch-Touch.
- **Belohnung:** Zentrales Overlay, individueller Text/Emoji pro Türchen, „Weiter"-Button.
- **Inhalte:** 24 echte, familienfreundliche deutsche Aufgaben mit Bezug auf Grinch und
  andere Weihnachtsfilme.

## Frontier / Nächste Runde

- **Grinch & Urheberrecht:** Wie nah darf die Optik an den Grinch? Eigenes Maskottchen?
- **Finale:** Was soll am 24. konkret passieren?
- **Inhalts-Mix:** Wie viele Movie-Fragen vs. allgemeine Weihnachtsfragen, welche Filme?
- **Sound:** SFX ja/nein, Mute, Musik?
- **Mobile:** Muss der Kalender auf dem Handy gut spielbar sein?
- **Dev-Toggle:** Konfigurationsdatei, URL-Parameter oder In-App-Schalter?
- **Text-Aufgaben:** Normalisierung, erlaubte Versuche, Hinweise.
- **Speedclick:** Mechanik, Zeitlimit, Barrierefreiheit.
- später: Persistenz-Schema, Reset-Bestätigung, Türchen-Animation, Fokus-Management.

## Änderungsprotokoll

| Spec | Inhalt | Status |
| ---- | ------ | ------ |
| 1 | Grundsatzentscheidungen (Stack, Scope, Grid, Design, Belohnung, Inhalte) | Antworten eingearbeitet |
