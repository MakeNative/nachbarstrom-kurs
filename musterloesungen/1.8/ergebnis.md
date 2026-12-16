# Ergebnis zu 1.8

Ursache: `backend/src/rules/price-preview.ts`, Zeile 11: `pricePreviewCents` rundet mit `Math.floor` ab statt ab ,5 auf.

Fall aus dem Log: Buchung 1187, 12,5 kWh zu 39 ct je kWh = 487,5 ct. Die Vorschau zeigte 487 ct (4,87 €), richtig sind 488 ct (4,88 €). Der Abschluss rechnet mit `kwhTimesCents` richtig, deshalb wurden 488 ct abgebucht.

Korrektur: `pricePreviewCents` nutzt jetzt `kwhTimesCents` aus `backend/src/rules/money.ts`, wie der Abschluss. Das Formular nutzt dieselbe Funktion über `frontend/src/rules.ts`.

Tests: `backend/test/rules/price-preview.test.ts` prüft 12,5 × 39 = 488 und 8,7 × 45 = 392 (beide ab ,5 aufgerundet) und 0,013 × 39 = 1. `npm test` und `npm run typecheck` sind grün.
