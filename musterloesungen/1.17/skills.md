# Antworten zu 1.17

Stand: die Skill-Datei von `/check` aus diesem Repo und das Plugin utils, wie es am 17.12.2026 öffentlich auf GitHub stand (Version 0.11.0). Ist utils inzwischen neuer, kann Frage 3 anders ausfallen. Dann gilt, was heute in `hooks/hooks.json` steht.

## Frage 1: Welche Zeile verhindert, dass Claude `/check` von selbst startet?

Zeile 5 im Kopf von `.claude/skills/check/SKILL.md`:

    disable-model-invocation: true

Damit startest nur du den Skill, mit `/check`. Claude lädt ihn nicht von selbst, und seine Beschreibung liegt nicht im Kontext.

## Frage 2: Welche Zeile gibt Werkzeuge frei, und welche sperrt Werkzeuge?

Zeile 6 gibt frei:

    allowed-tools: Bash(node .claude/skills/check/check.mjs *) Read Grep Glob

Ohne Rückfrage läuft also genau ein Skript, dazu Lesen und Suchen. Die Zeile sperrt nichts: Alles andere geht weiter durch die normalen Rechte.

Zeile 7 sperrt:

    disallowed-tools: Edit Write NotebookEdit

Diese drei Werkzeuge kann Claude nicht benutzen, solange `/check` läuft. Die Sperre gilt für den einen Zug, der den Skill aufruft: deine Nachricht mit `/check` und alles, was Claude daraufhin tut, bis seine Antwort fertig ist. Bash steht nicht in der Zeile und bleibt offen.

## Frage 3: Bei welchen Ereignissen startet das Plugin utils von selbst ein Skript?

Die Datei `hooks/hooks.json` nennt drei Ereignisse:

- `SessionStart`: startet `goal-tracker.sh`, bei jedem Start, Fortsetzen und Kompaktieren.
- `UserPromptSubmit`: startet `goal-tracker.sh`, bei jedem Prompt.
- `PreToolUse`: startet `rule-gate-guard.py`, nur vor dem Werkzeug `StructuredOutput`.

Geöffnet habe ich `goal-tracker.sh`: Es liest eine Ziel-Datei unter `~/.claude/goal-tracker`. Gibt es für die Sitzung keine aktive Ziel-Datei, endet es sofort und tut nichts.

Ich wollte nur `/utils:continue`. Mit dem Plugin kommen Skripte dazu, die Claude Code von selbst startet.
