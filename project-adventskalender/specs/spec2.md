# Spec 2 — Adventskalender-Quiz: Look & Feel, Spielregeln, Technik-Details

## Meta

- **Nummer:** 2
- **Erstellt:** 2026-12-12
- **Status:** Antworten eingearbeitet
- **Quelle:** [`spec1.md`](spec1.md)

## Ausgangslage

Spec 1 hat die Grundsatzentscheidungen festgelegt: Workshop-Demo als Default, Vanilla
HTML/CSS/JS + json-server, nur Epics 1–2, gemischtes fixiertes Grid, verspielt-cartooniges
Design mit Grinch-Touch, Belohnungs-Overlay und echte Inhalte mit Weihnachtsfilm-Bezug.
Diese Runde klärt die daraus folgenden Detailentscheidungen: Grinch-Umsetzung, Finale,
Inhalts-Mix, Sound, Mobile, Dev-Toggle und die Regeln der beiden Spieltypen.

**Zusatzfakt (geprüft):** `json-server` v1.0.0-beta.15 unterstützt `--static <dir>` —
API und statisches Frontend können mit einem Befehl ausgeliefert werden.

## Design-Tree dieser Runde

### ❓ Q1 — Grinch-Annäherung & Maskottchen

Wie weit darf der „Grinch-Touch" gehen? (a) Grinch-inspiriert mit eigenem Maskottchen —
grüner, mürrischer Cartoon-Charakter im eigenen Design, keine 1:1-Kopie; Filmtitel/-fakten
dürfen in Fragen vorkommen. (b) Direkt die Grinch-Figur nachbauen. (c) Nur Farben
(Grinch-Grün), keine Figur.

**Empfehlung:** (a) — eigenes, klar erkennbares Maskottchen (grün, mürrisch, wird mit dem
Fortschritt weihnachtlicher); keine kopierte Dr.-Seuss-Kunst; Filme wie „Der Grinch" dürfen in
Quiztexten genannt werden; der Spieltitel nutzt keinen geschützten Markennamen.

**Antwort des Nutzers:** Ja, (a).

---

### ❓ Q2 — Finale am 24.

Was soll nach Lösen von Türchen 24 passieren? (a) Inszenierte Sequenz: Maskottchen-Herz
wächst, Baum entzündet sich Kugel für Kugel, Schneefall, „Frohe Weihnachten" + 24/24, danach
„Nochmal spielen". (b) Klassisch: Feuerwerk + Schneefall + Gruß. (c) Interaktiv: Stern
anklicken, um den Baum zu entzünden.

**Empfehlung:** (a) — kurze, automatisch ablaufende Sequenz (ca. 5–8 s), die zur verspielten
Cartoon-Richtung passt, danach Gruß + Reset-Button; `prefers-reduced-motion` zeigt eine
statische festliche Szene.

**Antwort des Nutzers:** Ja, aber mit Änderung: Der Baum lehnt sich an den **krummen
Grinch-Baum** an (krumm, spärlich). Statt Geschenken darunter erscheint die **Silhouette des
davonschleichenden Grinch mit vollem Sack auf dem Rücken** — umgesetzt als unser eigenes
grünes Maskottchen in dieser Pose (konsistent mit Q1, keine 1:1-Kopie).

---

### ❓ Q3 — Inhalts-Mix

Sollen alle 24 Aufgaben Film-/Serien-Trivia sein, oder ein Mix aus Movie-Trivia und
allgemeinem Weihnachtswissen? Welche Filme dürfen vorkommen?

**Empfehlung:** Mix — ca. 12 Movie-Trivia (Der Grinch, Kevin – Allein zu Haus, Elf,
Die Hard, Charlie Brown, Der Polarexpress, …) und ca. 12 allgemeine Weihnachtsfragen
(Traditionen, Bräuche, Wissen). Familienfreundlich, keine fiesen Spoiler.

**Antwort des Nutzers:** Ja — die allgemeinen Weihnachtsfragen mit **Fokus auf Österreich**
(Nachtrag 2026-12-12): z. B. Nikolo/Krampus, Christkind, „Stille Nacht" aus Oberndorf,
Adventkranz, Weihnachtsmärkte, österreichisches Weihnachtsgebäck.

---

### ❓ Q4 — Sound

Soll es Soundeffekte geben (Türchen öffnen, richtig, falsch, Finale)? Mit Mute-Button?
Hintergrundmusik?

**Empfehlung:** Dezente SFX ja, Mute-Button im Header (Zustand persistiert), keine
Hintergrundmusik (Autoplay-Probleme, Barrierefreiheit). Sound startet erst nach erster
Nutzerinteraktion.

**Antwort des Nutzers:** Ja.

---

### ❓ Q5 — Mobile / Responsive

Muss der Kalender auf dem Handy gut spielbar sein?

**Empfehlung:** Ja, Pflicht — mobile-first; Grid 4 Spalten (Desktop) → 3 (Tablet) → 2 (Handy);
Türchen skalieren mit, Türchen 24 bleibt das größte; Dialoge werden auf dem Handy
bildschirmfüllend; Touch-Ziele ≥ 44 px.

**Antwort des Nutzers:** Ja.

---

### ❓ Q6 — Bedienung des Datums-Toggles

Wie soll `DATE_LOCK_ENABLED` umgeschaltet werden: zentrale Konstante in `config.js`,
URL-Parameter (z. B. `?datelock=1`) oder sichtbarer In-App-Schalter?

**Empfehlung:** Zentrale Konstante in `config.js` plus URL-Override `?datelock=1` zum schnellen
Testen. Kein sichtbarer In-App-Schalter für Spieler.

**Antwort des Nutzers:** Ja.

---

### ❓ Q7 — Text-Aufgaben: Vergleich & Hinweise

Wie werden Texteingaben verglichen (Groß-/Kleinschreibung, Leerzeichen, Satzzeichen,
Umlaute)? Wie viele Versuche? Gibt es Hinweise?

**Empfehlung:** Normalisierung: trimmen, lowercase, Mehrfach-Leerzeichen zusammenfassen,
Satzzeichen ignorieren, ä/ö/ü/ß auch als ae/oe/ue/ss akzeptieren. Pro Türchen
`acceptedAnswers`-Liste (mehrere Schreibweisen). Unbegrenzte Versuche; nach 2 Fehlversuchen
ein sanfter Hinweis (z. B. erster Buchstabe und Wortanzahl).

**Antwort des Nutzers:** Ja.

---

### ❓ Q8 — Speedclick-Mechanik

Welche Variante(n): (a) Sammeln — N Objekte in T Sekunden anklicken; (b) Reihenfolge —
Objekte in vorgegebener Reihenfolge anklicken; (c) beides, je ein Türchen. Wie streng das
Zeitlimit?

**Empfehlung:** (c) beides, je ein Türchen — Türchen A: 8 Schneeflocken in 15 s;
Türchen B: 6 Geschenke in der eingeblendeten Reihenfolge (großzügige 20 s). Fail = erneut
versuchen, kein Fortschrittsverlust. Countdown zusätzlich als Text, `prefers-reduced-motion`
respektieren.

**Antwort des Nutzers:** Ja.

## Beschlüsse

- **Maskottchen:** Eigener grüner, mürrischer Cartoon-Charakter (keine 1:1-Grinch-Kopie,
  kein geschützter Markenname im Titel). Wird mit dem Fortschritt weihnachtlicher.
- **Finale:** Krummer, spärlicher Baum (Grinch-Baum-Anmutung); darunter die Silhouette des
  eigenen Maskottchens, wie es mit vollem Sack davonschleicht; Schneefall, „Frohe Weihnachten",
  24/24, „Nochmal spielen"; ca. 5–8 s; statische Variante bei `prefers-reduced-motion`.
- **Inhalte:** Mix aus ca. 12 Weihnachtsfilm-Trivia und ca. 12 allgemeinen Weihnachtsfragen
  mit **Fokus auf Österreich** (Bräuche, Traditionen, Wissen).
- **Sound:** Dezente SFX, Mute-Button (persistiert), keine Hintergrundmusik.
- **Mobile:** Pflicht; mobile-first, 4/3/2 Spalten, Touch-Ziele ≥ 44 px.
- **Datums-Toggle:** Konstante in `config.js` + URL-Override `?datelock=1`.
- **Text-Aufgaben:** Normalisierter Vergleich, `acceptedAnswers`, unbegrenzte Versuche,
  Hinweis nach 2 Fehlversuchen.
- **Speedclick:** Zwei Türchen — Sammeln (8 Schneeflocken/15 s) und Reihenfolge
  (6 Geschenke/20 s); Fail = Retry.

## Frontier / Nächste Runde

- **Persistenz:** Schema, localStorage-Key, Reset-Verhalten und -Bestätigung
- **Türchen-Interaktion:** Öffnungsanimation, Dialog-/Fokus-Verhalten
- **Onboarding:** Titel, Maskottchen-Name, Einstiegshinweis
- **Fehlerzustände:** Daten laden fehlgeschlagen
- **Barrierefreiheit:** Screenreader-Ansagen, Tastaturfluss, reduzierte Bewegung
- **Datenhaltung:** json-server-API vs. statische JSON-Datei

## Änderungsprotokoll

| Spec | Inhalt | Status |
| ---- | ------ | ------ |
| 1 | Grundsatzentscheidungen (Stack, Scope, Grid, Design, Belohnung, Inhalte) | Antworten eingearbeitet |
| 2 | Look & Feel, Spielregeln, Technik-Details | Antworten eingearbeitet |
