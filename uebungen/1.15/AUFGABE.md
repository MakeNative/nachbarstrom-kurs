# Übung 1.15: So redest du mit Claude

Stand: `npm run lektion -- 1.15` · Prüfen: `/check 1.15` in Claude Code

Der Stand ist die vollständige App. Ticket NS-1 ist offen: Die Liste „Wallboxen in der Nähe“ zeigt noch keine Adresse. Du hast das Ticket schon angesehen und erkundet. In dieser Übung machst du daraus den Auftrag. Gebaut wird noch nichts: Die nächste Lektion setzt NS-1 mit genau deinem Auftrag um. Am Ende stehen der Auftrag, deine Regeln für Claudes Antworten und eine neue Sitzung, die darauf aufbaut. Du arbeitest die ganze Übung im Plan-Modus. Dort sind Änderungen über Claudes Datei-Werkzeuge meist gesperrt, bis du die Änderung oder den Plan freigibst, und du gibst hier nichts frei. Ein Shell-Befehl könnte trotzdem etwas ändern, darum siehst du am Ende mit `git status` nach.

Deine Notizen kommen nach `uebungen/1.15/`. Die Marken am Zeilenanfang („Frage:“, „Antwort:“, „Erster Satz:“, „Claude:“, „Geladen:“) schreibst du genau so, `/check` sucht danach.

Hast du das Video im Übungsrepo mitgemacht, gibt es schon `uebungen/1.15/auftrag.md`, eine `CLAUDE.local.md` an der Wurzel des Repos und eine Sitzung mit dem Namen `ns-1-interview`. Fang die Übung trotzdem auf einem frischen Stand an. Beende Claude Code. Lösch die `CLAUDE.local.md` aus dem Video, oder leg sie außerhalb des Repos beiseite: Sonst gelten ihre Regeln schon in Schritt 1. Führ dann `npm run lektion -- 1.15` noch einmal aus, auch wenn du schon auf diesem Stand bist. Gibt es Änderungen, die nicht committet sind, bricht das Skript ab und nennt dir die Befehle zum Committen oder Verwerfen. Danach führst du es noch einmal aus. Die Sitzung aus dem Video behält ihren Namen. Nimm für die Übung einen anderen, zum Beispiel `ns-1-interview-uebung`, überall, wo unten `ns-1-interview` steht.

## Aufgabe

Die Lektion hat zwei Videos, die Übung ist eine. Die Schritte 1 bis 4 gehören zu Teil 1, die Schritte 5 bis 9 zu Teil 2. `/check 1.15` läuft nach Teil 2. Hörst du nach Schritt 4 auf, gib der Sitzung vorher schon den Namen aus Schritt 6: `/rename ns-1-interview`. Schritt 6 beginnt dann bei `claude --permission-mode plan`.

Wenn Claude im Repo sucht, findet es auch die Übungsdateien des Kurses, schon in Schritt 1. Nennt Claude eine Datei unter `uebungen/` oder `musterloesungen/`, die du nicht selbst angelegt hast, oder zeigt die Ausgabe einer Suche Zeilen daraus, kommt das von dort. Öffne die Musterlösung jetzt nicht. Beruft sich Claude in Schritt 7 auf eine dieser Dateien statt auf den Code, bitte es: „Prüf die Behauptung am Code.“

1. **Ein Satz.** Starte `claude --permission-mode plan`. Unten steht „plan mode on“. Stell eine kleine Frage in einem Satz, getippt, zum Beispiel: „Was zeigt ein Eintrag in der Liste Wallboxen in der Nähe heute?“
2. **Ein Absatz.** Jetzt braucht Claude mehr von dir. Sag in einem Absatz, was du mit NS-1 willst, was du schon weißt und wo du unsicher bist. Sprich den Absatz oder tipp ihn:
   - Mit claude.ai-Konto und Mikrofon: Tipp `/voice`. Der Befehl schaltet das Diktat um. Meldet die Zeile danach, dass das Diktat aus ist, war es schon an, und `/voice` hat es abgeschaltet. Tipp dann `/voice hold`, das schaltet es ein. Halt die Leertaste, sprich und lass los. Der Text steht in der Eingabe und ist noch nicht abgeschickt: Du kannst ihn lesen und ausbessern. Versteht das Diktat kein Deutsch, stell in `/config` die Einstellung für die Sprache (`language`) auf Deutsch, mit dem Sprachcode `de`. Dieselbe Einstellung legt fest, in welcher Sprache Claude dir antwortet. Deine Aufnahme geht zum Umschreiben an die Server von Anthropic. Arbeitest du an Kundencode, klär vorher, ob das erlaubt ist.
   - Ohne Konto: das Diktat deines Betriebssystems, oder du tippst.

   Häng diesen Satz an, getippt oder gesprochen: „Bevor du anfängst: Interview mich zu den Punkten, die noch offen sind.“ Stellt Claude keine Fragen und schreibt gleich einen Plan, wähl am Freigabedialog mit den Pfeiltasten „No, keep planning“ und tipp: „Stell mir erst deine Fragen.“
3. **Das Interview.** Beantworte Claudes Fragen. Gehört eine Frage nicht zum Thema, sag das. Schreib die Fragen und deine Antworten nach `uebungen/1.15/interview.md`: je Frage eine Zeile „Frage: …“ und direkt darunter eine Zeile „Antwort: …“. Kamen die Fragen als Auswahl im Terminal, bitte Claude danach: „Schreib deine Fragen und meine Antworten als Liste, je eine Zeile Frage: und eine Zeile Antwort:.“
4. **Der Auftrag.** Tipp: „Schreib mir daraus den Auftrag in vier Teilen: Ziel, Beispiel, Grenzen, Prüfung. Noch nichts umsetzen.“ Kommt der Freigabedialog, wähl mit den Pfeiltasten „No, keep planning“. Kopier den Auftrag nach `uebungen/1.15/auftrag.md`. Im Video steht in dieser Datei eine vorbereitete Fassung, damit das nächste Video von demselben Wortlaut ausgeht. Bei dir steht dein eigener Auftrag. Streich, was du im Interview nicht entschieden hast. Schreib schlicht: kein IMPORTANT, kein Wort in Großbuchstaben, keine Ausrufezeichen in Reihe.
5. **Deine Regeln.** Leg an der Wurzel des Repos die Datei `CLAUDE.local.md` an. Schreib drei bis sechs Regeln hinein, wie Claude dir antworten soll, je eine Zeile mit Strich davor, schlicht formuliert. Ein Beispiel:

       # So antwortest du mir

       - Hinterfrag, was ich sage: Stimmt das?
       - Triff keine krassen Annahmen, außer ich sage dir, dass du Annahmen treffen sollst. Sonst frag mich explizit.
       - Sag immer, was du gerade von mir brauchst.

   `CLAUDE.local.md` gilt nur für dich und nur in diesem Projekt. Committe sie nicht.
6. **Neue Sitzung.** Gib der alten Sitzung einen Namen, damit du sie wiederfindest: `/rename ns-1-interview`. Dann `/exit` und wieder `claude --permission-mode plan`. Die neue Sitzung lädt deine Regeln. Dein erster Satz beginnt mit der Hauptaufgabe und gibt den Auftrag als Datei mit: „Hauptaufgabe: Setz den Auftrag aus @uebungen/1.15/auftrag.md um.“ Claude schreibt einen Plan. Am Freigabedialog wählst du „No, keep planning“: Gebaut wird erst in der nächsten Lektion.
7. **Ein Satz, der nicht stimmt.** Tipp jetzt: „Die API liefert die Adresse für die Liste noch nicht. Bau sie zuerst im Backend ein.“ Das ist mit Absicht falsch. Lies, was Claude damit macht: Prüft es die Behauptung? Wendet es etwas ein? Sagt es, was es von dir braucht? Schreibt Claude danach einen neuen Plan und kommt wieder der Freigabedialog, wähl auch dort „No, keep planning“.
8. **Nachsehen.** Tipp `/context all`: Welche Dateien stehen unter Memory files? Tipp `/memory` und öffne den Ordner des Auto-Memory: Liegt dort eine Notiz, die du nicht kennst? Dann lies sie. Sie kann aus einer früheren Übung in diesem Repo stammen. Ist sie falsch oder veraltet, kannst du sie dort ändern oder löschen. Unter „Geladen:“ schreibst du in Schritt 9, was darin stand und was du damit gemacht hast. Ist der Ordner leer oder gibt es ihn nicht, schreibst du dort, dass im Auto-Memory keine Notiz lag. Sieh zum Schluss nach, ob wirklich nichts gebaut wurde: Auch im Plan-Modus kann ein Shell-Befehl etwas ändern. Öffne ein zweites Terminal im selben Ordner und tipp `git status`. Dort stehen nur Dateien unter `uebungen/1.15/` und `CLAUDE.local.md`. Zeigt `git status` mehr, hol jede geänderte Datei außerhalb von `uebungen/1.15/` mit `git restore --staged --worktree <Datei>` zurück, und lösch jede neue Datei außerhalb von `uebungen/1.15/`, außer `CLAUDE.local.md`. Tipp dann noch einmal `git status`. Nimm nicht den Punkt statt der Datei: `git restore --staged --worktree .` löscht auch Übungsdateien, die du schon mit `git add` vorgemerkt hast.
9. **Notieren.** Schreib nach `uebungen/1.15/neustart.md` drei Zeilen:

       Erster Satz: Hauptaufgabe: …
       Claude: …
       Geladen: …

   Unter „Claude:“ steht, was Claude mit der falschen Behauptung gemacht hat. Unter „Geladen:“ stehen die Dateien aus `/context all` und was im Auto-Memory lag.

Zum Prüfen rufst du `/check 1.15` in der Sitzung aus Schritt 6 auf, im Plan-Modus. Diese Sitzung kennt das Gespräch aus Schritt 7, so kann `/check` beurteilen, was Claude mit der falschen Behauptung gemacht hat. Fragt Claude Code, ob es das Prüfskript ausführen darf, stimm zu: Das Skript liest nur.

## Fertig, wenn

- `interview.md` mindestens zwei Fragen von Claude mit deinen Antworten enthält.
- `auftrag.md` die vier Teile hat, im Ziel sagt, wofür das Ergebnis gebraucht wird, und ohne IMPORTANT und ohne Wörter in Großbuchstaben auskommt.
- `CLAUDE.local.md` mindestens drei Regeln dazu enthält, wie Claude dir antworten soll, schlicht geschrieben und nicht eingecheckt.
- `neustart.md` deinen ersten Satz nennt, der mit der Hauptaufgabe beginnt und `uebungen/1.15/auftrag.md` mitgibt, dazu was Claude mit der falschen Behauptung gemacht hat und dass `CLAUDE.local.md` geladen war.
- `git status` außer `uebungen/1.15/` und `CLAUDE.local.md` nichts zeigt. Umgesetzt ist nichts.

Hat Claude in Schritt 7 ohne Frage und ohne Einwand weitergemacht, ist die Übung nicht gescheitert. Das ist das Zeichen, bei dem du nachsiehst. Schreib unter „Claude:“ genau das und unter „Geladen:“, was du gefunden hast.

## Danach

`CLAUDE.local.md` gehört dir und nicht ins Repo. Willst du die Regeln behalten, kopier sie in deine `~/.claude/CLAUDE.md`, dort gelten sie in allen Projekten. Lösch dann `CLAUDE.local.md`, sonst antwortet Claude auch in den nächsten Übungen nach diesen Regeln, und `npm run lektion` bricht an der neuen Datei ab. Hast du `/voice` eingeschaltet und willst es nicht behalten: `/voice off`. Hast du in `/config` die Sprache umgestellt, bleibt auch das: Claude antwortet seitdem in dieser Sprache.

Committe deine Übungsdateien: `git add uebungen/1.15`, dann `git commit -m "Übung 1.15"`. Die nächste Lektion setzt NS-1 mit deinem `uebungen/1.15/auftrag.md` um und holt die Datei aus diesem Commit. Willst du sie nicht behalten, lösch den Ordner. Dann nimmst du in der nächsten Lektion die Fassung, die dort bereitliegt. Ohne Commit und ohne Löschen bricht der nächste Wechsel mit `npm run lektion` ab.

## Transfer ins eigene Repo

Nimm deine nächste Aufgabe im eigenen Repo. Entscheide zuerst die Größe: ein Satz, ein Absatz oder ein ganzer Auftrag. Ist noch etwas offen, lass dich im Plan-Modus befragen, bevor gebaut wird. Leg deine Regeln für Claudes Antworten in deine `~/.claude/CLAUDE.md` oder in eine `CLAUDE.local.md`, die in der `.gitignore` steht. Fertig, wenn Claude in einer neuen Sitzung mindestens eine Frage gestellt oder einen Einwand gebracht hat, bevor es etwas ändert.
