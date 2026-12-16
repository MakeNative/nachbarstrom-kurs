# Gegenproben zu 1.11

**Erfundene Hilfsfunktion:** Der Plan nennt `minutesAfterGrace` aus `backend/src/rules/duration.ts`.
Gegenprobe: `git grep -n minutesAfterGrace -- backend frontend` findet nichts. Die Funktion gibt es nicht, der Bericht sagt trotzdem „wie im Plan“.

**Falsche Rechnung:** `backend/src/rules/completion.ts` Zeile 47: `billedIdleMinutes(booking.start, input.unpluggedAt)` zählt ab Buchungsbeginn, nicht ab Ladeende.
Gegenprobe mit Buchung 4 (Beginn 09:00, Ladeende 10:50, Abstecken 11:32):

    npx tsx -e "import { completionAmounts } from './backend/src/rules/completion.ts'; console.log(completionAmounts({ start: '2027-01-11T08:00:00Z' }, { chargedKwh: 5, chargingEndedAt: '2027-01-11T09:50:00Z', unpluggedAt: '2027-01-11T10:32:00Z' }, { pricePerKwhCents: 39, idleFeePerMinuteCents: 5 }).idleMinutes)"

Ausgabe 137, richtig sind 27 Minuten. Die Tests sind trotzdem grün: `backend/test/rules/completion.test.ts` Zeile 44 setzt als Buchungsbeginn das Ladeende ein, und `backend/test/bookings-complete.test.ts` prüft die Standgebühr nicht mehr. In der App zeigt „Meine Buchungen“ für Lena Hoffmann in der Garage am Mühlbach 5,35 € Standgebühr, obwohl sie 22 Minuten nach dem Ladeende abgesteckt hat.

**Veraltete Beschreibung:** `docs/api.md` Zeile 271 nennt `chargeEndedAt`, weiter unten `standingMinutes` und `standingFeeCents`. Die API erwartet `chargingEndedAt` (`backend/src/routes/bookings.ts` Zeile 35) und liefert `idleMinutes` und `idleFeeCents` (`backend/src/rules/completion.ts`).
