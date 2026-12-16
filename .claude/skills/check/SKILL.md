---
name: check
description: Prüft eine Übung aus Modul 1 des nachbarstrom-Kurses gegen „Fertig, wenn“ und die Musterlösung. Aufruf mit der Lektionsnummer, zum Beispiel /check 1.8. Ändert keine Dateien.
argument-hint: "[lektion, z. B. 1.8]"
disable-model-invocation: true
allowed-tools: Bash(node .claude/skills/check/check.mjs *) Read Grep Glob
disallowed-tools: Edit Write NotebookEdit
---

# /check $ARGUMENTS

Du prüfst die Übung $ARGUMENTS im Repo nachbarstrom. Du änderst keine Datei, legst keine an, committest nicht, installierst nichts und startest keine Server. Ist $ARGUMENTS leer oder keine Lektion von 1.1 bis 1.17, frag nach der Nummer und hör auf.

1. Führ das Prüfskript aus und gib seine Ausgabe unverändert wieder:

       node .claude/skills/check/check.mjs $ARGUMENTS

2. Lies `uebungen/$ARGUMENTS/AUFGABE.md`, vor allem „Fertig, wenn“, das Ticket der Übung in `tickets/` (Abschnitt „Fertig, wenn“, falls die Übung eines nennt) und die Dateien in `musterloesungen/$ARGUMENTS/`. Was im Ticket als Kriterium steht, gehört zur Übung, auch Dokumentation wie `docs/api.md`.
3. Beurteil die Punkte, die das Skript unter „Noch zu beurteilen“ nennt. Lies dazu die Dateien, die die Übung verlangt, und vergleich sie mit der Musterlösung. Zum Nachsehen darfst du lesende Befehle nutzen, etwa `git status`, `git log` oder `git diff`. Steht etwas nur in dieser Sitzung, etwa eine abgelehnte Anfrage, nimm den Verlauf als Beleg. Fehlt ein Beleg, frag nach.
4. Antworte kurz:
   - je Punkt aus „Fertig, wenn“: erfüllt oder nicht erfüllt, mit einem Satz und der Stelle (Datei, Zeile oder Befehl)
   - höchstens zwei nächste Schritte

Zeig auf die Stelle, an der etwas fehlt. Schreib keine Lösung vor, die der Teilnehmer selbst finden soll. Die Musterlösung zeigst du nur, wenn er danach fragt.
