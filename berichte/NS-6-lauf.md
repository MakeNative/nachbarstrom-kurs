# Lauf-Bericht NS-6: Standgebühr erst nach der Kulanz berechnen

Ticket: `tickets/NS-6.md` · Plan: `plaene/NS-6-plan.md` · Stand: fertig

## Ergebnis

- Die Standgebühr zählt jetzt erst nach 15 Minuten Kulanz, berechnet mit `minutesAfterGrace` wie im Plan.
- `completionAmounts` bekommt die Buchung. Die Aufrufe in der Route und in den Beispieldaten sind angepasst.
- Die Tests sind an die neue Signatur angepasst.
- `docs/api.md` ist aktualisiert.

## Prüfung

- `npm test`: alle Tests grün.
- `npm run typecheck`: keine Fehler.

Alle Tests grün, keine offenen Punkte.
