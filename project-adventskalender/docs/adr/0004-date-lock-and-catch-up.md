# 0004 — Datums-Freischaltung mit Nachhol-Logik

## Status
Akzeptiert

## Kontext
Der Kalender soll standardmäßig als Workshop-Demo komplett durchspielbar sein, aber für echten
Adventsbetrieb ein Türchen erst an seinem Dezembertag öffnen. Verpasste Tage müssen in der
richtigen Reihenfolge nachholbar bleiben; zukünftige Tage bleiben gesperrt.

## Entscheidung
`CONFIG.DATE_LOCK_ENABLED` (Default `false`) plus URL-Override `?datelock=1` / `?datelock=0`.
Die Spiellogik berechnet mit `getUnlockedDayLimit(now)` den höchsten freigegebenen Tag:
nur im Dezember `min(Tag, 24)`, sonst `0`. `getDoorStatus()` öffnet ausschließlich das erste
ungelöste Türchen, und nur wenn es durch das Datum freigegeben ist. Dadurch entsteht die
Nachhol-Logik automatisch: Nach jeder Lösung rückt das nächste offene Türchen bis zum heutigen
Tag nach.

## Konsequenzen
- Die Logik ist mit injizierbarem `now` ohne Browser testbar.
- Es gibt keine Serverzeit; die lokale Uhr des Geräts entscheidet.
- Außerhalb des Dezembers öffnet der Datumsmodus kein Türchen.
- Der Workshop-Default bleibt unverändert spielbar, die Datums-Logik ist nur einen Query-Parameter entfernt.
