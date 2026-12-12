# 0005 — Typspezifische Frage-Views statt monolithischem Dialog

## Status
Akzeptiert

## Kontext
Epic 2 ergänzt Texteingabe und zwei Speedclick-Varianten. Alle Typen brauchen eigene Eingaben,
Timing und Aufräumlogik, teilen sich aber Feedback, Belohnung und den Modal-Rahmen. Ein einzelner
Dialog-Modul würde die 14-Zeilen-/400-Zeilen-Grenzen sprengen und Timer-Lifecycles vermischen.

## Entscheidung
Der Dialog orchestriert nur noch Öffnen, Feedback, Belohnung und Fokus. Die eigentlichen Views
liegen in `text-question.js` und `speedclick-question.js` und geben
`{ element, cleanup, focus }` zurück. Reine Antwort-Normalisierung liegt in `answers.js`.

## Konsequenzen
- Jede Datei und Funktion bleibt klein; Timer werden über `cleanup` beim Schließen oder Lösen gestoppt.
- Neue Aufgabentypen lassen sich als weiteres View-Modul ergänzen.
- Der Dialog kennt die Typen per `switch`-artiger Verteilung, die Views bleiben voneinander unabhängig.
