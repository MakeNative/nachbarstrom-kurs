# Auftrag: In „Meine Buchungen“ steht die nächste Ladung oben

Der Wunsch war: „In Meine Buchungen finde ich meine nächste Ladung nicht.“

**Ziel:** In „Meine Buchungen“ sieht ein Fahrer seine nächste Ladung sofort. Die Seite `frontend/src/pages/BookingsPage.tsx` teilt die Liste aus `GET /api/bookings` dafür in zwei Teile. Oben stehen die kommenden Ladungen: Status `booked`, und `start` liegt nach jetzt, sortiert nach `start` aufsteigend, die nächste zuerst. Darunter steht alles andere: abgeschlossen, storniert und gebuchte Ladungen, die schon begonnen haben, sortiert nach `start` absteigend, das Neueste zuerst. Bei gleichem `start` entscheidet die `id`, wie bei der API.

**Beispiel:** Lena Hoffmann mit den Testdaten aus `frontend/src/test/sample-data.ts`. Die API liefert in dieser Reihenfolge: Garage am Mühlbach (28.12.2026, abgeschlossen), Wallbox am Marktplatz (11.01.2027, gebucht), Scheune Oberlindenau (16.01.2027, gebucht). Vor dem 11.01.2027 soll die Seite zeigen: Wallbox am Marktplatz, Scheune Oberlindenau, Garage am Mühlbach. Grenzfall: Eine gebuchte Ladung, deren Start schon vorbei ist, steht unten.

**Grenzen:** Nur `frontend/src/pages/BookingsPage.tsx` und `frontend/src/pages/BookingsPage.test.tsx` ändern. Die API, ihre Sortierung, das Backend und `docs/api.md` bleiben, wie sie sind. Die Beispieldaten und andere Seiten bleiben auch. Keine neuen Abhängigkeiten. Stornieren und die Meldungen dazu funktionieren weiter wie bisher. Nicht committen, das mache ich. Wenn du etwas nicht sicher weißt, sag ausdrücklich, dass du es nicht weißt, statt zu raten.

**Prüfung:** `npm test -w frontend -- BookingsPage` ist grün. Dazu gehören neue Tests mit fester Uhr: Lenas Reihenfolge wie im Beispiel, und eine gebuchte Ladung mit vergangenem Start steht unten. Bestehende Tests, die sich auf die alte Reihenfolge verlassen, sind angepasst. `npm run typecheck` ist grün.
