---
id: NS-4
titel: Ladefenster dürfen sich nicht überschneiden
status: offen
lektion: 1.9, 1.13
---

## Worum es geht

Zwei Fahrer können dieselbe Wallbox für dieselbe Zeit buchen: `POST /api/bookings` nimmt beide Buchungen an. Dann stehen zwei Autos vor einer Wallbox.

## Fertig, wenn

- `POST /api/bookings` lehnt ein Ladefenster ab, das eine aktive Buchung derselben Wallbox überschneidet: `409` mit dem Code `overlap`.
- Aktiv sind gebuchte und abgeschlossene Buchungen. Stornierte zählen nicht.
- Die Reihenfolge der Prüfungen bleibt wie in `docs/api.md`: Verfügbarkeit, dann Sperrzeit, dann Überschneidung.
- Tests decken die Randfälle ab.
- `npm test` ist grün, auch die Testprobe.

## Testprobe

In den Ständen `lektion-1.9` und `lektion-1.13` liegt `backend/test/ueberschneidung.probe.test.ts`. Sie ist rot, solange die Prüfung fehlt. Nur die Probe laufen lassen:

    npm test -w backend -- ueberschneidung
