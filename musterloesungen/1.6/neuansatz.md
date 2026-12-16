# Neuansatz zu 1.6

Auftrag: „Räum das Backend auf.“ Claude fing an, Dateien in `backend/src/routes/` umzubenennen und Hilfsfunktionen in einen neuen Ordner zu verschieben.

Korrektur: Nur `backend/src/routes/`, nichts umbenennen.
Korrektur: Keine neuen Dateien, nur doppelten Code zusammenfassen.

Danach änderte Claude Signaturen in `backend/src/db.ts`. Statt einer dritten Korrektur neu angesetzt: `/rewind` bis vor den ersten Auftrag, `git status` war sauber, dann `/clear`.

Neuer Auftrag: Ziel: Die Konstante `QUARTER_HOUR_MS` steht doppelt, in `backend/src/rules/duration.ts` und in `backend/src/day-view.ts`. Exportier sie aus `duration.ts` und nutz sie in `day-view.ts`. Grenzen: nur diese zwei Dateien, nichts umbenennen, keine neue Datei. Prüfung: `npm test -w backend` und `npm run typecheck` grün, `git diff` zeigt nur diese zwei Dateien.
