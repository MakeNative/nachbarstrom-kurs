# Annahmen zu NS-4

- Geprüft wird in `checkBookable` in `backend/src/rules/bookable.ts`, aufgerufen beim Anlegen in `backend/src/routes/bookings.ts`. → stimmt
- Es zählen nur Buchungen derselben Wallbox. → stimmt
- Gebuchte und abgeschlossene Buchungen blockieren, stornierte nicht. → stimmt, so steht es im Ticket und in `docs/api.md`.
- Eine Buchung bis 18:00 blockiert auch die nächste ab 18:00. → falsch: Zeitfenster sind halboffen, das Ende gehört nicht mehr dazu (`docs/api.md`, Zeile 10). Die Testprobe prüft genau diesen Fall.
- Die Sperrzeit wird vor der Überschneidung geprüft, `blocked` geht vor `overlap`. → stimmt, das ist die Reihenfolge in `docs/api.md`.
- Die Oberfläche braucht einen neuen deutschen Fehlertext. → falsch: `frontend/src/texts.ts` hat ihn schon (Zeile 24).
- Zwei gleichzeitige Anfragen für dasselbe Fenster können beide durchkommen. → nachfragen: Reicht die Prüfung vor dem Speichern, oder braucht es eine Sperre in der Datenbank?
