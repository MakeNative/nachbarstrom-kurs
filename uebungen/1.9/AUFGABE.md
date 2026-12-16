# Übung 1.9: Erst planen, dann machen

Stand: `npm run lektion -- 1.9` · Prüfen: `/check 1.9` in Claude Code

In diesem Stand fehlt die Prüfung, ob sich Buchungen überschneiden. Die Testprobe `backend/test/ueberschneidung.probe.test.ts` ist deshalb rot: `npm test -w backend -- ueberschneidung`. In dieser Übung planst du Ticket NS-4 nur, du setzt es nicht um. Die Testprobe bleibt deshalb rot, und das ist richtig so. Umgesetzt wird NS-4 später, mehr dazu in der Lektion 1.13.

Hast du das Video im Übungsrepo mitgemacht, hast du schon eine `uebungen/1.9/annahmen.md` mit deinen Urteilen, committet oder nicht. Fang die Übung trotzdem auf einem frischen Stand an: Beende Claude Code und führ `npm run lektion -- 1.9` noch einmal aus, auch wenn du schon auf diesem Stand bist. Gibt es Änderungen, die nicht committet sind, bricht das Skript ab und nennt dir die Befehle zum Committen oder Verwerfen. Danach führst du es noch einmal aus. Deine Commits aus dem Video bleiben in einem eigenen Branch erhalten, das Skript nennt seinen Namen, zum Beispiel `uebung-1.9-sicherung`.

## Aufgabe

1. Öffne ein zweites Terminal im selben Ordner. Darin schaust du mit `git status` nach, ob sich etwas geändert hat, während Claude plant. Starte im ersten Terminal `claude` und schalt mit Shift+Tab um, bis „plan mode on“ unten steht. Steht nach einer Runde wieder der Modus vom Start unten, ohne dass „plan mode on“ kam, hörst du auf zu drücken: Beende die Sitzung mit `/exit` und starte sie mit `claude --permission-mode plan` gleich im Plan-Modus. Damit musst du rechnen, wenn du Claude Code erst seit Kurzem benutzt und ein breites Terminal hast. Laut Doku (Seiten `permission-modes` und `fullscreen`) überspringt Shift+Tab den Plan-Modus ab Version 2.1.346, wenn die Sitzung im Vollbild in einem Terminal mit mindestens 110 Spalten startet, und im Vollbild startet in der Regel, wer Claude Code am 6. Mai 2026 oder später zum ersten Mal benutzt hat.
2. Gib diesen Auftrag, wie im Video:

   > Setz Ticket NS-4 um (@tickets/NS-4.md).
   > Liste vor dem Plan deine Annahmen auf, nummeriert, je mit Beleg oder „ohne Beleg“.

   Die zweite Zeile ist die Gewohnheit, um die es in dieser Lektion geht: Verlang die Annahmen bei jeder Aufgabe, die du planen lässt. Lies dann jede Annahme. Eine Annahme mit Beleg prüfst du am Beleg, zum Beispiel an `docs/api.md` oder an der Testprobe. Eine Annahme ohne Beleg ist eine Stelle, an der Claude für dich entschieden hat: Dort entscheidest du. Nennt Claude eine Datei unter `musterloesungen/` oder den Commit „Stand für Lektion 1.9“, kommt das aus den Übungsdateien des Kurses. Öffne die Musterlösung jetzt nicht.
3. Leg die Datei `uebungen/1.9/annahmen.md` an und schreib jede Annahme hinein. Die Datei schreibst du selbst im Editor, nicht Claude. Claude wartet im ersten Terminal so lange auf deine Antwort. Jede Annahme ist eine eigene Zeile, die mit `- ` beginnt, dahinter dein Urteil: stimmt, falsch oder nachfragen. Bei „falsch“ schreib dazu, warum. Bei „nachfragen“ schreib dazu, was du wissen oder entscheiden musst.
4. Prüf im zweiten Terminal mit `git status`, dass nichts geändert ist außer deiner Datei in `uebungen/1.9/`. Der Plan-Modus sperrt Claudes Datei-Werkzeuge, aber ein Shell-Befehl, der beim Planen läuft, kann trotzdem Dateien ändern. Zeigt `git status` mehr, gibst du nicht frei: Hol geänderte Dateien mit `git restore --staged --worktree .` zurück, lösch neue Dateien, nur `uebungen/1.9/annahmen.md` bleibt, und schau mit `git status` noch einmal nach. Das ist derselbe Weg wie in Schritt 7 nach der Freigabe.
5. Korrigier und entscheide, solange du im Plan-Modus bist: Unter dem Plan fragt Claude Code, ob es losgehen soll, das ist der Freigabedialog. Hast du eine Annahme als „falsch“ oder „nachfragen“ beurteilt, wähl dort mit den Pfeiltasten „No, keep planning“, drück Enter und tipp, was falsch ist oder was du entscheidest. Danach legt Claude den Plan wieder mit dem Freigabedialog vor. Fragt Claude nach, statt den Plan mit dem Freigabedialog vorzulegen, antwortest du dort. Die Schritte 3 und 4 hast du dann schon hinter dir. Stimmen alle Annahmen, geh gleich zu Schritt 6.
6. Am Freigabedialog wählst du „Yes, manually approve edits“ mit den Pfeiltasten und drückst Enter. Dort kein Shift+Tab, das genehmigt den Plan sofort. Und kein Esc: Das schließt den Freigabedialog, ohne dass du freigegeben hast, und du kommst nicht zu Schritt 7. Hast du es doch gedrückt, bitte Claude, den Plan noch einmal vorzulegen.
7. Danach fragt Claude vor der ersten Änderung nach. Diese erste Rückfrage lehnst du mit Esc ab, gleich wofür sie fragt. Damit ist nichts geändert. Fragt Claude danach noch einmal, lehn auch das mit Esc ab. Halt die zwei Stellen auseinander: am Freigabedialog kein Esc, an der ersten Rückfrage danach Esc. Ist doch etwas geändert, drück Esc, schau im zweiten Terminal mit `git status` nach, hol geänderte Dateien mit `git restore --staged --worktree .` zurück und lösch neue Dateien, nur `uebungen/1.9/annahmen.md` bleibt.
8. Prüf in derselben Sitzung mit `/check 1.9`. Prüf, bevor du zu „Danach“ gehst: Wer dort verwirft, löscht auch `uebungen/1.9/annahmen.md`.

## Fertig, wenn

- vor der Freigabe `git status` sauber ist (deine Notizen in `uebungen/1.9/` zählen nicht) und jede Annahme ein Urteil hat.
- in `uebungen/1.9/annahmen.md` mindestens drei Annahmen stehen, jede als eigene Listenzeile.

## Danach

Committe deine Übungsdateien (`git add -A`, dann `git commit -m "Übung 1.9"`) oder verwirf alles mit `git restore --staged --worktree .` und lösch neue Dateien. Sonst bricht der nächste Wechsel mit `npm run lektion` ab.

## Transfer ins eigene Repo

Nimm dein nächstes Ticket im eigenen Repo in den Plan-Modus, lass Claude die Annahmen auflisten und gib jeder ein Urteil: stimmt, falsch oder nachfragen. Fertig, wenn vor der Freigabe nichts geändert ist und jede Annahme ein Urteil hat.
