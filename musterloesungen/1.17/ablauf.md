# Ablauf zu 1.17

    npm run lektion -- 1.17

## Pflichtteil

1. `.claude/skills/check/SKILL.md` lesen und die drei Antworten nach `uebungen/1.17/skills.md` schreiben. So können sie aussehen: `skills.md` in diesem Ordner.
2. Den Skill anlegen. Die Datei aus dem Ordner `task-brief` hier gehört als `SKILL.md` in den neuen Ordner `task-brief` unter `.claude/skills/`. An der Stelle von `$ARGUMENTS` steht beim Aufruf, was hinter `/task-brief` getippt wird. Die Zeile `argument-hint` ist freiwillig.
3. Prüfen und starten:

       claude plugin validate .claude/skills --strict
       claude

   Der erste Befehl endet mit „Validation passed“.

4. In Claude Code:

   > /task-brief In Meine Buchungen finde ich meine nächste Ladung nicht.

   In drei Läufen am 17.12.2026 (`claude -p`, Claude Code 2.1.323, zwei im Modus `acceptEdits`, einer im Modus `auto`) las Claude die Seite `frontend/src/pages/BookingsPage.tsx` und sah nach, wo sortiert wird, im Backend und in `docs/api.md`. Es änderte nichts und stellte drei nummerierte Fragen, jede mit Unterfragen. Die Beispieldaten las es erst nach den Antworten. In einem Probelauf am 16.12.2026 (`claude -p`, 2.1.323, Modus `default`) waren es diese Fragen, hier gekürzt:

   - Ziel: Was soll der Fahrer sehen? Die nächste Ladung oben hervorgehoben, oder die Liste geteilt in „anstehend“ und „vergangen“? Zählt eine Ladung, die gerade läuft, als „nächste“?
   - Grenzen: Soll die Änderung nur im Frontend passieren, oder darf sich auch die Sortierung der API ändern, mit `docs/api.md` und dem Backend-Test?
   - Beispiel und Prüfung: Hast du einen konkreten Fall aus den Beispieldaten? Reicht ein Frontend-Test mit fester Uhr und ein grüner Testlauf?

   In einem der zwei Läufe im Modus `acceptEdits` und im Lauf im Modus `auto` standen in der Ausgabe von `git ls-files` die Pfade unter `musterloesungen/1.17/`, und eine Suche gab eine Zeile der Aufgabe aus. Kein Lauf öffnete oder benutzte die Dateien. Nennt Claude eine Datei unter `musterloesungen/` oder stützt den Auftrag darauf:

   > Bau den Auftrag aus dem Code und aus meinen Antworten. Benutz nichts unter musterloesungen/.

   Gibt Claude gleich einen Auftrag aus, ohne zu fragen:

   > Stell mir erst deine Fragen.

5. Die Antworten, kurz und mit Stelle:

   > Kommende Ladungen stehen oben, die nächste zuerst. Kommend heißt: gebucht, und der Start liegt noch vor mir. Alles andere steht darunter, das Neueste zuerst. Beispiel aus den Testdaten, Lena Hoffmann: Oben steht ihre abgeschlossene Ladung vom 28.12.2026 in der Garage am Mühlbach, die gebuchte am 16.01.2027 in der Scheune Oberlindenau steht ganz unten. Nur frontend/src/pages/BookingsPage.tsx und ihr Test. Die API und ihre Sortierung bleiben, docs/api.md auch. Prüfung: npm test -w frontend -- BookingsPage und npm run typecheck grün. Nicht committen, das mache ich.

   Fragt Claude danach noch einmal, kurz antworten. In allen drei Läufen nannte Claude nach den Antworten auch Lenas dritte Buchung, Wallbox am Marktplatz, 11.01.2027, gebucht: Es hatte die Beispieldaten gelesen. Der Auftrag darf alle drei nennen.

6. Claude gibt den Auftrag in vier Teilen aus. Er steht in `auftrag.md` in diesem Ordner. In die Datei schreiben lassen:

   > Schreib den Auftrag unverändert nach uebungen/1.17/auftrag.md.

   Im Auto-Modus kommt keine Rückfrage. Kommt eine, lesen und diese eine Aktion erlauben. Von Hand kopieren geht auch. Den Auftrag nicht umsetzen. Fängt Claude trotzdem damit an: Esc, dann `git restore --staged --worktree .`, dann `git status` und nur die Dateien löschen, die Claude neu angelegt hat. Der Ordner `task-brief` und die Dateien unter `uebungen/1.17/` bleiben.

7. Nachsehen und prüfen:

       git status

   Neu sind nur der Ordner `task-brief` unter `.claude/skills/` und die Dateien unter `uebungen/1.17/`. Am Code ist nichts geändert. Dann in Claude Code:

   > /check 1.17

Deine Fragen und dein Auftrag sehen anders aus. Das ist normal: gleiche Eingabe, nicht immer gleicher Text. Du darfst den Wunsch auch anders entscheiden, zum Beispiel die nächste Ladung nur hervorheben. Es zählt, dass die vier Teile da sind, das Beispiel aus den Beispieldaten kommt und die Prüfung ein Befehl oder ein Test ist.

## Wahlteil

    git clone https://github.com/MakeNative/utils ../utils-lesen
    claude --plugin-dir ../utils-lesen plugin details utils

In Claude Code:

    /plugin marketplace add MakeNative/utils
    /plugin install utils@utils

Fehlen danach die Einträge `/utils:…` im `/`-Menü: `/reload-plugins`. Im Terminal:

    claude plugin details utils

Dann eine Frage zum Projekt stellen, `/clear`, `/utils:continue`, nach der Stelle aus der alten Sitzung fragen. Eine Rückfrage zu einem Bash-Befehl startet ein Skript aus dem Plugin: lesen, dann diese eine Aktion erlauben. Zum Schluss entscheiden, ob utils an bleibt. Abschalten geht so:

    claude plugin disable utils

Die Notizen dazu stehen in `plugin.md` in diesem Ordner.
