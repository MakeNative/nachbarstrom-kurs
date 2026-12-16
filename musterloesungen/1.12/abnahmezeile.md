# Abnahmezeilen zu 1.12

Erst zurückgewiesen, nach der Korrektur abgenommen:

| NS-6 | `backend/src/rules/completion.ts` Zeile 47: `billedIdleMinutes(booking.start, …)` zählt ab Buchungsbeginn, Buchung 4 ergibt 137 statt 27 Minuten | zurückgewiesen | 13.12.2026 |
| NS-6 | `completionAmounts` in `backend/src/rules/completion.ts`: Buchung 4 mit Ladeende 10:50 und Abstecken 11:32 ergibt 27 Minuten und 1,35 € Standgebühr, `npm test` grün | abgenommen | 13.12.2026 |

Die Korrektur selbst steht in `korrektur.patch`.
