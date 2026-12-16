# Übung 1.8: Der Auftrag: Ziel, Beispiel, Grenzen, Prüfung

Stand: `npm run lektion -- 1.8` · Prüfen: `/check 1.8` in Claude Code

Hast du das Video im Übungsrepo mitgemacht, ist die Korrektur der Preisvorschau schon umgesetzt, und `uebungen/1.8/auftrag.md` und `uebungen/1.8/ergebnis.md` liegen schon vor, committet oder nicht. Fang die Übung trotzdem auf einem frischen Stand an: Beende Claude Code und führ `npm run lektion -- 1.8` noch einmal aus, auch wenn du schon auf diesem Stand bist. Gibt es Änderungen, die nicht committet sind, bricht das Skript ab und nennt dir die Befehle zum Committen oder Verwerfen. Danach führst du es noch einmal aus. Deine Commits aus dem Video bleiben in einem eigenen Branch erhalten, das Skript nennt seinen Namen, zum Beispiel `uebung-1.8-sicherung`. Den Auftrag schreibst du in dieser Übung in deinen eigenen Worten, nicht den aus dem Video.

## Aufgabe

1. Lies Ticket `tickets/NS-3.md`. Es ist ein einziger vager Satz einer Fahrerin. Lies dann den Logauszug aus dem Anhang, `logs/preisvorschau.log`. Darin steht der Fall, den du in Schritt 3 als Beispiel brauchst.
2. Probier zuerst nur den Satz: Starte Claude Code im ersten Terminal mit `claude --permission-mode manual`. Dann hält Claude Code an und fragt vor den meisten Aktionen, die Dateien ändern oder Shell-Befehle ausführen. Lesen im Projekt geht ohne Rückfrage. Gib nur den Satz „Die Preisvorschau stimmt nicht.“ ein und schau, was passiert. Lehn in Lauf 1 jede Rückfrage mit Esc ab, auch die für einen Shell-Befehl wie `npm test`. So wird vor dem Vergleich nichts geändert, und der Vergleich bleibt fair.
3. Leg dann im Editor selbst die Datei `uebungen/1.8/auftrag.md` an und schreib darin den Auftrag, mit vier Teilen: **Ziel**, **Beispiel**, **Grenzen**, **Prüfung**. Gib Material mit: `@tickets/NS-3.md` und den Logauszug `@logs/preisvorschau.log`. Nimm in die Prüfung neben dem Fall aus dem Log einen zweiten Fall auf, der genau auf ,5 endet, zum Beispiel 8,7 kWh × 45 ct = 391,5 ct, also 392 ct, und einen Fall unter ,5, der abgerundet wird. Eine Korrektur, die nur zum Fall aus dem Log passt, fällt so auf. Das Ergebnis soll am Ende die Ursache mit Datei und Zeile nennen, siehe „Fertig, wenn“. Verlang das deshalb im Auftrag.
4. Öffne ein zweites Terminal im selben Ordner und starte dort eine neue Sitzung, wieder mit `claude --permission-mode manual`. Sie beginnt ohne den Verlauf von Lauf 1, und Lauf 1 bleibt im ersten Terminal stehen, damit du vergleichen kannst. Füg den Auftrag aus `uebungen/1.8/auftrag.md` ein.
5. Vergleich die beiden Terminals: Was hat Lauf 2, was Lauf 1 nicht hat? Zwei Läufe sind ein Befund, keine Messung. Hat Lauf 1 die Ursache auch gefunden, was auf diesem Stand oft vorkommt, liegt der Unterschied in dem, was nur der Auftrag festlegt: die Grenzen, zum Beispiel nur die eine Funktion ändern, die Prüfung mit ihren Tests und dass Claude ausdrücklich sagt, was es nicht weiß. Nennt Lauf 1 eine Zeile, prüf sie in der Datei nach. Nennt er keine, prüf die Zeile nach, die Lauf 2 nennt. Nennt ein Lauf eine Datei unter `musterloesungen/` oder den Commit „Stand für Lektion 1.8“, kommt das aus den Übungsdateien des Kurses. Der Commit ist der neueste dieses Stands, Claude zeigt ihn oft nur mit seiner kurzen Kennung aus Ziffern und Buchstaben. Der Fehler ist für diese Übung eingebaut. Öffne die Musterlösung jetzt nicht.
6. Fragt Claude in Lauf 2, ob es eine Datei ändern oder einen Befehl ausführen darf, lies zuerst, was es ändern oder ausführen will, und gib es erst dann frei. Das gilt auch für den Test und für den Testlauf mit `npm test`. Wähl dabei die Option, die nur diese eine Aktion freigibt, keine, die dauerhaft freigibt, und keine, die den Modus wechselt. Sonst fragt Claude später nicht mehr, und du kannst nichts mehr lesen, bevor es geschieht.
7. Prüf am System, nicht an der Antwort: Beende Lauf 1 im ersten Terminal mit `/exit` und führ dort selbst `npm test` aus. Die Tests müssen bei dir grün sein, nicht nur in Claudes Meldung. Ist ein Test rot, gib die Meldung in der Sitzung von Lauf 2 an Claude, lies die neue Änderung, gib sie für diese eine Aktion frei und führ `npm test` im ersten Terminal noch einmal aus. Rechne dann den Fall aus dem Log selbst nach und vergleich dein Ergebnis mit dem Betrag, den Claudes neuer Test erwartet, und mit dem Betrag, der laut Log abgebucht wurde. Passt es nicht zusammen, sag Claude in der Sitzung von Lauf 2, was du gerechnet hast.
8. Gib Claude in der Sitzung von Lauf 2 im Wortlaut: „Schreib dein Ergebnis nach uebungen/1.8/ergebnis.md.“ Lies auch diese Änderung und gib wieder nur diese eine Aktion frei. Prüf danach in derselben Sitzung mit `/check 1.8`. Meldet `/check` einen Punkt als fehlend, zum Beispiel die Ursache ohne Datei oder Zeile, bitte Claude in derselben Sitzung, den Punkt in `uebungen/1.8/ergebnis.md` zu ergänzen. Lies die Änderung, gib sie frei und prüf dann noch einmal mit `/check 1.8`.

## Fertig, wenn

- `/check` die vier Teile findet und das Ergebnis eine Angabe nennt, die nur im Log steht.
- das Ergebnis die Ursache mit Datei und Zeile nennt.

## Danach

Committe deine Übungsdateien (`git add -A`, dann `git commit -m "Übung 1.8"`) oder verwirf alles mit `git restore --staged --worktree .` und lösch neue Dateien. Sonst bricht der nächste Wechsel mit `npm run lektion` ab.

## Transfer ins eigene Repo

Nimm ein offenes Ticket aus deinem Projekt, das nur aus einem Satz besteht. Schreib es als Auftrag mit Ziel, Beispiel, Grenzen und Prüfung und gib Material mit: `@datei`, Logauszug, Screenshot. Fertig, wenn das Ergebnis eine Angabe nennt, die nur im Material steht.
