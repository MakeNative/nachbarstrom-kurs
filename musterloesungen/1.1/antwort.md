# Antwort zu 1.1

`claude --version` zeigt die Version, zum Beispiel `2.1.346 (Claude Code)`.

**Frage 1:** Was macht dieses Projekt?
Ein erfundener Dienst, über den Gastgeber ihre Wallbox anbieten und Fahrer ein Ladefenster buchen. Das Backend mit Hono und SQLite liegt in `backend/`, das Frontend mit Vite und React in `frontend/`, ein kleiner MCP-Server in `tools/ticketkiste/`. Genannte Dateien: `README.md`, `package.json`, `backend/src/app.ts`, `frontend/src/App.tsx`.

**Frage 2:** Wie starte ich die App?
`npm install`, dann `npm run dev`. Das Backend läuft auf Port 3001, das Frontend auf http://localhost:5173. Genannte Dateien: `package.json`, `README.md`.
