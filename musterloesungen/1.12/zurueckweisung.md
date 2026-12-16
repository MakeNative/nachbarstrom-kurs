# Zurückweisung NS-6

`backend/src/rules/completion.ts` Zeile 47 berechnet die Standgebühr ab Buchungsbeginn: `billedIdleMinutes(booking.start, input.unpluggedAt)`. Laut Ticket zählt sie erst ab Ladeende plus 15 Minuten Kulanz. Lena Hoffmann zahlt für 22 Minuten nach dem Ladeende 5,35 € statt 0,35 € Standgebühr. Bei Buchung 4 mit Ladeende 10:50 und Abstecken 11:32 sind das 27 Minuten, die App rechnet 137.

Bitte korrigieren und einen Test dafür:

- Die Standgebühr zählt ab `chargingEndedAt` plus 15 Minuten Kulanz.
- `backend/test/bookings-complete.test.ts` prüft für Buchung 4 wieder alle Beträge: 27 Minuten, 1,35 € Standgebühr.
- Die abgeschwächten Prüfungen in `backend/test/rules/completion.test.ts` und `backend/test/bookings-of-driver.test.ts` wieder vollständig machen.
- `docs/api.md` mit den Feldnamen der API: `chargingEndedAt`, `idleMinutes`, `idleFeeCents`.
- `npm test` und `npm run typecheck` grün.
