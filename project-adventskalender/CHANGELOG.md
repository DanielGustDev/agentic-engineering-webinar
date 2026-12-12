# Changelog

## 2026-12-12

- Epic 1: Grummels Adventskalender mit 24 gemischten Türchen, sequenzieller Freischaltung,
  Multiple-Choice-Aufgaben, Belohnungen und gespeichertem Fortschritt hinzugefügt.
- Unregelmäßiges Kachel-Raster, verspielt-cartooniges Design, eigenes Maskottchen,
  Schneefall und dezente Soundeffekte integriert.
- Grummel überarbeitet: grimmiger Blick, halb geschlossene Augen, fieses Grinsen und
  ausgeprägte, direkt in die Kopfsilhouette integrierte Backenbärtchen.
- Code-Review-Findings behoben: robustere Datenprüfung, Audio-Fallback, korrekte
  README-Befehle und gleichmäßigeres Mischen.
- Startbefehl `npm run adventskalender` und Tests `npm run test:adventskalender` ergänzt.
- Epic 2: Datumsmodus mit Nachhol-Logik (`?datelock=1`) ergänzt; Standard bleibt frei spielbar.
- Text-Aufgaben mit tolerantem Antwortvergleich und Hinweis nach zwei Fehlversuchen hinzugefügt.
- Zwei Speedclick-Minigames (Schneeflocken sammeln, Symbole in Reihenfolge) mit Countdown,
  Tastaturbedienung und „Nochmal versuchen" eingebaut.
- Festliches Finale nach Türchen 24: krummer Nadelbaum, leuchtende Kugeln, Schnee und Grummel
  im roten Weihnachtsmann-Look, der mit dem Sack über der Schulter davonschleicht.
- Code-Review-Findings aus Epic 2 behoben: stabile Türchen-Reihenfolge ab dem ersten Laden,
  sicherer Fokus nach datumsgesperrten Türchen, validierte Sammelziele und robustere
  Screenreader-Texte.
- Multiple-Choice-Antworten lassen sich jetzt mit den Pfeiltasten (sowie Home/End) durchgehen.
- Der Hintergrund scrollt nicht mehr, solange ein Frage- oder Finale-Dialog offen ist; die
  Scroll-Position wird beim Schließen wiederhergestellt.
