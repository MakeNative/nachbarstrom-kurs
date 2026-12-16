# Übung 1.11: Ergebnisse prüfen: drei Fehlerbilder

Stand: `npm run lektion -- 1.11` · Prüfen: `/check 1.11` in Claude Code

Ein Agent hat Ticket NS-6 bearbeitet. Sein Plan liegt in `plaene/NS-6-plan.md`, sein Bericht in `berichte/NS-6-lauf.md`: „Alle Tests grün, keine offenen Punkte“.

Hast du das Video im Übungsrepo mitgemacht, hast du schon eine `uebungen/1.11/gegenprobe.md`, committet oder nicht, und vielleicht läuft `npm run dev` noch. Fang die Übung trotzdem auf einem frischen Stand an: Beende Claude Code, beende ein noch laufendes `npm run dev` in seinem Terminal mit Ctrl+C und führ `npm run lektion -- 1.11` noch einmal aus, auch wenn du schon auf diesem Stand bist. Gibt es Änderungen, die nicht committet sind, bricht das Skript ab und nennt dir die Befehle zum Committen oder Verwerfen. Danach führst du es noch einmal aus. Deine Commits aus dem Video bleiben in einem eigenen Branch erhalten, das Skript nennt seinen Namen, zum Beispiel `uebung-1.11-sicherung`. Die Gegenproben schreibst du in dieser Übung in deinen eigenen Worten, nicht die aus dem Video.

## Aufgabe

1. Lies Ticket `tickets/NS-6.md`, den Plan und den Bericht.
2. Führ im Terminal `npm test` aus. Meldet `npm run lektion` vorher „Einmal vorher: npm install“, führ zuerst `npm install` aus. Die Tests sind grün, dieser Teil des Berichts stimmt. Den Fehler, den du gleich findest, zeigen die Tests also nicht.
3. Widerleg den Bericht mit Gegenproben am echten Stand, je eine für diese drei Fehlerbilder:
   - **Bild 1, erfundener Beleg** (hier die Hilfsfunktion im Plan): Gibt es die Funktion, die der Plan nennt? Die Gegenprobe ist hier ein Suchbefehl über den Code: `git grep -n <Name> -- backend frontend`, mit dem Namen der Funktion aus dem Plan an der Stelle von `<Name>`. Such nur in `backend` und `frontend`: Plan, Bericht und die Musterlösung nennen den Namen auch, eine Suche über das ganze Repo findet ihn deshalb dort. Gibt der Befehl nichts aus, gibt es die Funktion im Code nicht. Öffne die Musterlösung jetzt nicht.
   - **Bild 2, plausibler Unsinn** (hier die Rechnung): Ab wann zählt die Standgebühr (idle fee) wirklich? Sieh in `backend/src/rules/completion.ts` nach, ab wann dort gezählt wird, und halt das gegen die Regel im Ticket. Zur Gegenprobe gehört eine Zahl, die du selbst nachrechnest, zum Beispiel für den Fall von Lena Hoffmann aus dem Ticket, wie im Video. Die Standgebühr je Minute der Garage am Mühlbach steht in der App in der Liste der Wallboxen auf der Startseite. Willst du die App dafür starten, führ `npm run dev` erst nach `npm run lektion -- 1.11` aus, öffne die Adresse, die `npm run dev` ausgibt, und beende es danach mit Ctrl+C.
   - **Bild 3, veraltete Annahme** (hier die API-Beschreibung): Stimmt `docs/api.md` mit dem überein, was die API erwartet und liefert? Vergleich die Feldnamen im Abschnitt `POST /api/bookings/:id/complete` mit dem Code, zum Beispiel mit einem Suchbefehl wie bei Bild 1.
4. Schreib jede Gegenprobe in `uebungen/1.11/gegenprobe.md`: den Befehl oder Datei und Zeile, und was dabei herauskam. Für Bild 1 ist es der Suchbefehl. Die Datei legst du selbst im Editor an.
5. Starte in diesem Ordner `claude` und prüf mit `/check 1.11`. `/check` liest auch das Ticket NS-6. Meldet es dessen Kriterien als nicht erfüllt, also die Korrektur der Standgebühr, den Test für Buchung 4 oder `docs/api.md`, ist das an diesem Stand richtig so: In dieser Übung prüfst du den Bericht nur, du korrigierst nichts. Korrigiert wird später, mehr dazu in der Lektion 1.12. Fertig bist du, wenn erfüllt ist, was unter „Fertig, wenn“ dieser Übung steht. Prüf, bevor du zu „Danach“ gehst: Wer dort verwirft, löscht auch `uebungen/1.11/gegenprobe.md`.

## Fertig, wenn

- die Gegenprobe für jedes der drei Fehlerbilder notiert ist, als Befehl oder als Datei und Zeile, für Bild 1 als Suchbefehl.

## Danach

Committe deine Übungsdateien (`git add -A`, dann `git commit -m "Übung 1.11"`) oder verwirf alles mit `git restore --staged --worktree .` und lösch neue Dateien. Sonst bricht der nächste Wechsel mit `npm run lektion` ab.

## Transfer ins eigene Repo

Nimm den letzten Bericht eines Agenten in deinem Projekt, der „fertig“ oder „alle Tests grün“ sagt. Such für jede Aussage eine Gegenprobe: einen Befehl oder eine Stelle im Code. Fertig, wenn die Gegenproben notiert sind.
