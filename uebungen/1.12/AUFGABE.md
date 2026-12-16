# Übung 1.12: Zurückweisen und abnehmen

Stand: `npm run lektion -- 1.12` · Prüfen: `/check 1.12` in Claude Code

Derselbe Stand wie in 1.11, dazu die Tabelle `abnahmen.md` mit zwei Musterzeilen. Deine Datei `uebungen/1.11/gegenprobe.md` aus 1.11 liegt nicht in diesem Stand. Die Stelle des Fehlers siehst du in Schritt 1 noch einmal nach.

Hast du das Video im Übungsrepo mitgemacht, ist die Korrektur der Standgebühr schon umgesetzt, und `uebungen/1.12/zurueckweisung.md` und deine Zeilen zu NS-6 in `abnahmen.md` liegen schon vor, committet oder nicht. Fang die Übung trotzdem auf einem frischen Stand an: Beende Claude Code und führ `npm run lektion -- 1.12` noch einmal aus, auch wenn du schon auf diesem Stand bist. Gibt es Änderungen, die nicht committet sind, bricht das Skript ab und nennt dir die Befehle zum Committen oder Verwerfen. Danach führst du es noch einmal aus. Deine Commits aus dem Video bleiben in einem eigenen Branch erhalten, das Skript nennt seinen Namen, zum Beispiel `uebung-1.12-sicherung`. Die Zurückweisung schreibst du in dieser Übung in deinen eigenen Worten, nicht die aus dem Video.

## Aufgabe

1. Öffne `abnahmen.md` und lies die zwei Musterzeilen zu NS-2: Erst wurde das Ergebnis zurückgewiesen, nach der Korrektur abgenommen. Die zurückgewiesene Zeile bleibt stehen, so zeigt die Tabelle auch, was nicht durchging. Sieh dann in `backend/src/rules/completion.ts` noch einmal nach, in welcher Zeile die Standgebühr ab dem Buchungsbeginn gezählt wird statt ab dem Ladeende. Das ist der Fehler, den du in 1.11 gefunden hast. Trag unten in `abnahmen.md` eine Zeile für NS-6 mit dem Ergebnis „zurückgewiesen“ ein. In „Geprüft an“ steht die Stelle, also Datei und Zeile, und was dort falsch ist.
2. Leg im Editor selbst die Datei `uebungen/1.12/zurueckweisung.md` an und schreib darin die Zurückweisung, mit zwei Teilen: der Stelle und dem Auftrag. Zur Stelle gehören Datei und Zeile, was dort falsch ist und was laut Ticket `tickets/NS-6.md` gilt. Der Auftrag heißt „korrigieren und einen Test dafür“, mit der Zahl, die der Test erwarten soll. Die Zahl steht im Ticket unter „Fertig, wenn“. Auch der Test braucht eine Stelle: Öffne `backend/test/bookings-complete.test.ts` und sieh nach, ob der Abschluss von Buchung 4 dort die Standgebühr prüft, also ob in der Erwartung für Buchung 4 `idleMinutes` und `idleFeeCents` stehen. Fehlen sie, ist das die zweite Stelle, und dein Auftrag für den Test richtet sich darauf. Nimm auch den dritten Befund aus 1.11 auf: Sieh im Abschnitt `POST /api/bookings/:id/complete` von `docs/api.md` nach, welche Feldnamen dort stehen, und vergleich sie mit den Typen `CompletionInput` und `Completion` oben in `backend/src/rules/completion.ts`. Dort stehen die Namen, die die API erwartet und liefert. Das Ticket verlangt die Beschreibung berichtigt, nenn also auch dafür die Stelle und einen Auftrag. Schreib nicht „Sieht nicht richtig aus.“: Darin steht keine Stelle und kein Auftrag, und Claude müsste raten, was du meinst.
3. Starte in diesem Ordner im ersten Terminal `claude`, füg den Text aus `uebungen/1.12/zurueckweisung.md` ein und lass Claude korrigieren. Fragt Claude, ob es eine Datei ändern oder einen Befehl ausführen darf, lies zuerst, was es ändern oder ausführen will, und gib es erst dann frei. Das gilt auch für `npm test` und `npm run typecheck`. Wähl dabei die Option, die nur diese eine Aktion freigibt, keine, die dauerhaft freigibt. Nennt Claude eine Datei unter `musterloesungen/` oder den Commit „Stand für Lektion 1.12“, oder zeigt die Ausgabe einer Suche oder eines Befehls Zeilen daraus, kommt das aus den Übungsdateien des Kurses. Der Fehler ist für diese Übung eingebaut. Öffne die Musterlösung jetzt nicht.
4. Prüf selbst, in einem zweiten Terminal im selben Ordner. Lies `git diff`: Ab wann zählt die Standgebühr jetzt? Und hat Claude in `backend/test/bookings-complete.test.ts` eine Erwartung für Buchung 4 mit der Zahl aus deiner Zurückweisung hinzugefügt? Es zählen nur die Zeilen mit einem Plus davor. Eine Zahl, die ohne Plus im Diff steht, stand schon vorher im Test und prüft die Korrektur nicht. Rechne die Zahl selbst nach: vom Ladeende bis zum Abstecken, minus 15 Minuten Kulanz. Diese Zahl ist das Merkmal, an dem du das Ergebnis erkennst. Führ dann selbst `npm test` und `npm run typecheck` aus. Was Claude zu den Tests meldet, ob „grün“ oder „nicht gelaufen“, ist nicht deine Prüfung. Fehlt die hinzugefügte Erwartung im Diff, oder ist etwas rot, weis das Ergebnis in derselben Sitzung noch einmal zurück, wieder mit Stelle und Auftrag, bevor du eine Zeile „abgenommen“ einträgst. Lies danach den neuen Diff und führ die Tests noch einmal aus.
5. Trag unter deiner Zeile „zurückgewiesen“ eine zweite Zeile für NS-6 ein, mit dem Ergebnis „abgenommen“. Die Zeile „zurückgewiesen“ bleibt stehen. In „Geprüft an“ steht der Ort, an dem du in Schritt 4 nachgesehen und nachgerechnet hast: eine Datei, eine Funktion oder eine Zahl, nicht Claudes Meldung. Dazu kommen das Ergebnis und das Datum.
6. Prüf in derselben Sitzung, in der Claude korrigiert hat, mit `/check 1.12`. Prüf, bevor du zu „Danach“ gehst: Wer dort verwirft, verwirft auch die Korrektur, `uebungen/1.12/zurueckweisung.md` und deine Zeilen in `abnahmen.md`. `/check` liest auch das Ticket NS-6 und prüft dessen Kriterien mit, also auch `docs/api.md`. Fragt `/check`, ob du die Änderung selbst gelesen und geprüft hast, antworte mit dem, was du in Schritt 4 getan hast: den Diff gelesen, die Zahl nachgerechnet, die Tests selbst ausgeführt. Meldet `/check` einen Punkt als fehlend, geh in dieser Reihenfolge vor:
   1. Sieh selbst an der Stelle nach, die `/check` nennt: Fehlt der Punkt wirklich?
   2. Fehlt er wirklich, bleibt deine Zeile „abgenommen“ stehen. Trag darunter eine neue Zeile für NS-6 mit dem Ergebnis „zurückgewiesen“ ein. In „Geprüft an“ steht die Stelle, an der es fehlt. Die erste Abnahme war voreilig, und die Tabelle zeigt das.
   3. Weis das Ergebnis in derselben Sitzung noch einmal zurück, mit dieser Stelle und einem Auftrag.
   4. Prüf wie in Schritt 4: Lies den Diff, rechne nach und führ die Tests selbst aus.
   5. Trag darunter eine neue Zeile „abgenommen“ ein, mit der Stelle, die du geprüft hast.
   6. Prüf noch einmal mit `/check 1.12`.

## Fertig, wenn

- die Zurückweisung in `uebungen/1.12/zurueckweisung.md` eine Stelle und einen Auftrag nennt.
- die Kriterien unter „Fertig, wenn“ im Ticket `tickets/NS-6.md` erfüllt sind.
- die neue Zeile „abgenommen“ für NS-6 in `abnahmen.md` eine Datei, Funktion oder Zahl nennt.

## Danach

Committe deine Übungsdateien (`git add -A`, dann `git commit -m "Übung 1.12"`) oder verwirf alles mit `git restore --staged --worktree .` und lösch neue Dateien. Sonst bricht der nächste Wechsel mit `npm run lektion` ab.

## Transfer ins eigene Repo

Leg in deinem Repo eine `abnahmen.md` mit derselben Tabelle an. Weis das nächste Ergebnis eines Agenten, das nicht passt, mit Stelle und Auftrag zurück, und trag jede Abnahme mit der geprüften Stelle ein.
