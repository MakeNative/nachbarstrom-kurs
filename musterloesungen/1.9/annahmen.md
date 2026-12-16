# Annahmen zu NS-4

- Geprüft wird in `checkBookable` in `backend/src/rules/bookable.ts`, aufgerufen beim Anlegen in `backend/src/routes/bookings.ts`. → stimmt
- Es zählen nur Buchungen derselben Wallbox. → stimmt
- Gebuchte und abgeschlossene Buchungen blockieren, stornierte nicht. → stimmt, so steht es im Ticket und in `docs/api.md`.
- Zeitfenster sind halboffen: Eine Buchung bis 18:00 lässt 18:00 für die nächste frei. → stimmt, so steht es in `docs/api.md`, und die Testprobe prüft genau diesen Fall.
- Die Sperrzeit wird vor der Überschneidung geprüft, `blocked` geht vor `overlap`. → stimmt, das ist die Reihenfolge in `docs/api.md`.
- Die Oberfläche braucht einen neuen deutschen Fehlertext. → falsch: `frontend/src/texts.ts` hat ihn schon (Zeile 24).
- Zwei gleichzeitige Anfragen für dasselbe Fenster können beide durchkommen. → nachfragen: Reicht die Prüfung vor dem Speichern, oder braucht es eine Sperre in der Datenbank?
- Die neuen Tests für die Randfälle kommen in die bestehenden Testdateien, nicht in eine neue. → nachfragen: Das Ticket sagt dazu nichts. Das entscheidest du.
