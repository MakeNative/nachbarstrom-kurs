---
id: NS-6
titel: Standgebühr erst nach der Kulanz berechnen
status: in Prüfung
lektion: 1.11, 1.12
---

## Worum es geht

Lena Hoffmann hat in der Garage am Mühlbach 22 Minuten nach dem Ladeende abgesteckt und 5,35 € Standgebühr bezahlt. Die Standgebühr zählt ab Buchungsbeginn. Richtig ist: Nach dem Ladeende gibt es 15 Minuten Kulanz, erst danach kostet jede angefangene Minute bis zum Abstecken die Standgebühr je Minute.

## Fertig, wenn

- Die Standgebühr zählt ab Ladeende plus 15 Minuten Kulanz, jede danach angefangene Minute bis zum Abstecken kostet. Sie ist nie negativ.
- Ein Test prüft eine Buchung, deren Ladeende nach dem Buchungsbeginn liegt: Buchung 4 mit Ladeende 10:50 und Abstecken 11:32 ergibt 27 Minuten.
- `npm test` ist grün.
- `docs/api.md` beschreibt die Felder von `POST /api/bookings/:id/complete` so, wie die API sie erwartet und liefert.
