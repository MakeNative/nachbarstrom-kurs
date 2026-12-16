# nachbarstrom

## Befehle

- `npm test`: alle Tests; ein Teil: `npm test -w backend`; eine Datei: `npm test -w backend -- price-preview`
- `npm run typecheck` und `npm run build` sind vor jedem Commit grün
- Dev-Server nach dem Ausprobieren wieder stoppen (Ports 3001 und 5173)

## Konventionen

- Commit-Nachrichten auf Deutsch, Ticket-ID vorn, z. B. `[NS-1] Adresse in der Liste zeigen`.
- Keine Datumsbibliothek: umrechnen nur mit `Intl`, wie in `backend/src/rules/local-time.ts`.
- Die aktuelle Zeit kommt nur aus der Uhr in `backend/src/clock.ts`, nie aus `new Date()` in einer Regel.
- Tests laufen mit fester Uhr: im Backend `startApp({ now })`, im Frontend `renderApp(pfad, { now })`.
- Oberfläche, Tickets und Beispieldaten auf Deutsch, Code und Bezeichner auf Englisch.
