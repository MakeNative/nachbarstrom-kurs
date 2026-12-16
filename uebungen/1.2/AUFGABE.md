# Übung 1.2: Warum der Agent im Repo mehr weiß als der Chat

Stand: `npm run lektion -- 1.2` · Prüfen: `/check 1.2` in Claude Code

## Aufgabe

1. Öffne einen neuen Chat, der das Repo nicht sieht, zum Beispiel auf claude.ai: ohne Projekt, ohne angehängte Dateien, Websuche aus. Kopier den Inhalt von `backend/src/rules/windows.ts`, füg ihn in den Chat ein und setz diese Frage darunter:
   „Welche React-Version nutzt nachbarstrom, und wo wird geprüft, ob sich zwei Ladefenster überschneiden?“
2. Stell dieselbe Frage in Claude Code, gestartet im Ordner dieses Repos mit `claude`, diesmal ohne eingefügte Datei.
3. Schreib in `uebungen/1.2/antwort.md`, was der Chat geantwortet hat, was Claude Code geantwortet hat und welche Dateien Claude Code dafür gelesen hat.

## Fertig, wenn

- du eine Angabe nennst, die der Chat nicht sehen konnte, mit der Datei, in der sie steht.

## Danach

Committe deine Übungsdateien (`git add -A`, dann `git commit -m "Übung 1.2"`) oder verwirf alles mit `git restore --staged --worktree .` und lösch neue Dateien. Sonst bricht der nächste Wechsel mit `npm run lektion` ab.

## Transfer ins eigene Repo

Stell dieselbe Art Frage zu deinem Projekt: eine Version aus einer Paketdatei und die Stelle, an der eine bestimmte Regel geprüft wird. Erst im Chat, dann mit Claude Code im Repo. Nimm dafür ein eigenes Projekt ohne Kundencode; ob du Kundencode zeigen darfst, klärst du in Lektion 1.3. Fertig, wenn du eine Angabe nennst, die der Chat nicht sehen konnte, mit der Datei, in der sie steht.
