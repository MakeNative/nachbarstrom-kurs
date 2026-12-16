# nachbarstrom

Erfundener Dienst: Privatleute bieten ihre Wallbox an, Fahrer buchen ein Ladefenster.
Übungsrepo zu Modul 1 des MakeNative-Grundkurses für Entwickler: „Vom Chat zum Agenten im Repo“.

## Starten

Du brauchst Node 22.13 oder neuer.

    npm install
    npm run dev

Dann http://localhost:5173 im Browser öffnen. Das Backend läuft auf http://localhost:3001, Vite leitet `/api` dorthin weiter.

## Befehle

    npm run dev         # Backend und Frontend zusammen starten
    npm test            # alle Tests: Backend, Frontend und ticketkiste
    npm run typecheck   # TypeScript prüfen
    npm run build       # Backend prüfen, Frontend bauen
    npm run lektion -- 1.8  # zum Stand einer Lektion wechseln

## Lektionen und Stände

Zu jeder Lektion gibt es einen Stand als Git-Tag, `lektion-1.1` bis `lektion-1.17`, damit alle vom selben Punkt starten. In manchen Ständen fehlt mit Absicht etwas, oder es steckt ein Fehler drin. Die Übung sagt dir, was du suchst. So wechselst du, zum Beispiel zu Lektion 1.8:

    npm run lektion -- 1.8

Das Skript bricht ab, wenn du ungesicherte Änderungen hast. Sonst legt es den Branch `uebung-1.8` am Stand `lektion-1.8` an, legt `.env` aus `.env.example` an, falls sie fehlt, setzt die Beispieldaten zurück und nennt dir die Übungsdatei. Hattest du auf `uebung-1.8` schon eigene Commits, bleiben sie in einem Sicherungsbranch erhalten. Es braucht Git 2.23 oder neuer.

Was du in einer Übung schreibst, committest du auf deinem Übungsbranch, bevor du die Lektion wechselst. Was du nicht behalten willst, verwirfst du mit `git restore --staged --worktree .`. Das Skript nennt dir beide Befehle, wenn noch etwas offen ist.

`main` ist die vollständige App mit allem, was in den Übungen entsteht.

## Übungen und /check

- `uebungen/1.x/AUFGABE.md`: Aufgabe, „Fertig, wenn“ und Transfer ins eigene Repo
- `musterloesungen/1.x/`: so kann ein Ergebnis aussehen. Erst nach der eigenen Lösung öffnen.
- `/check 1.8` in Claude Code prüft deine Übung. Ein Skript prüft das Mechanische: Dateien, Inhalte, `git status`, Tests, Commit. Danach beurteilt Claude den Rest gegen „Fertig, wenn“ und die Musterlösung. `/check` ändert keine Dateien.

Ohne Claude läuft nur das Skript:

    node .claude/skills/check/check.mjs 1.8

## Zahlung

Die Zahlung ist simuliert und schreibt nur ins Log des Backends. Ohne Schlüssel läuft alles genauso; das Backend sagt beim Start einmal, dass er fehlt. Den Testschlüssel aus der Vorlage holst du so:

    cp .env.example .env          # Windows: copy .env.example .env

## Beispieldaten

Beim ersten Start legt das Backend die Datenbank `backend/data/nachbarstrom.db` mit Beispieldaten an. Die Buchungen und Sperrzeiten liegen rund um den nächsten Montag nach diesem Start. Löschst du die Datei, entstehen beim nächsten Start frische Beispieldaten.

## ticketkiste

Ein kleiner MCP-Server, der die Tickets aus `tickets/` liest. So verbindest du ihn mit Claude Code:

    claude mcp add ticketkiste -- node tools/ticketkiste/server.mjs

## API

Die Endpunkte stehen in `docs/api.md`.
