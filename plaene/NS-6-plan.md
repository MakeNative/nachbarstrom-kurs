# Plan NS-6: Standgebühr erst nach der Kulanz berechnen

## Annahmen

- Die Standzeit beginnt mit der Buchung (`booking.start`).
- Die Kulanz von 15 Minuten gilt für jede Buchung gleich.

## Schritte

1. In `backend/src/rules/completion.ts` die abrechenbaren Minuten mit der vorhandenen Hilfsfunktion `minutesAfterGrace(from, until)` aus `backend/src/rules/duration.ts` berechnen, statt selbst zu rechnen.
2. `completionAmounts` bekommt die Buchung als ersten Parameter, damit der Beginn der Standzeit feststeht.
3. Die Aufrufe in `backend/src/routes/bookings.ts` und `backend/src/seed.ts` anpassen.
4. Die Tests in `backend/test/rules/completion.test.ts`, `backend/test/bookings-complete.test.ts` und `backend/test/bookings-of-driver.test.ts` an die neue Signatur anpassen.
5. `docs/api.md` aktualisieren.

## Prüfung

- `npm test` und `npm run typecheck` grün.
