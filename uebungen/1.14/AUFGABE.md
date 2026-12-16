# Übung 1.14: Dein Werkzeugkasten: Eingabe und Sitzung

Stand: `npm run lektion -- 1.14` · Prüfen: `/check 1.14` in Claude Code

Der Stand ist die vollständige App. Das Ticket NS-1 ist offen: Die Liste „Wallboxen in der Nähe“ zeigt noch keine Adresse. Du erkundest NS-1 in neun Stationen. Das sind die neun Schritte aus dem Video. Umgesetzt wird nichts: Den Auftrag für NS-1 erarbeitest du in der nächsten Lektion.

Hast du das Video im Übungsrepo mitgemacht, gibt es schon eine Sitzung mit dem Namen `ns-1`, und `npm run dev` läuft vielleicht noch. Fang die Übung trotzdem auf einem frischen Stand an: Beende Claude Code, stopp `npm run dev` mit Ctrl+C und führ `npm run lektion -- 1.14` noch einmal aus, auch wenn du schon auf diesem Stand bist. Gibt es Änderungen, die nicht committet sind, bricht das Skript ab und nennt dir die Befehle zum Committen oder Verwerfen. Danach führst du es noch einmal aus. Starte `npm run dev` erst nach diesem Wechsel wieder, in Station 4, sonst passen die Beispieldaten nicht zum Stand. Die Sitzung aus dem Video behält ihren Namen. Nimm für die Übung einen anderen, zum Beispiel `ns-1-uebung` wie unten.

## Aufgabe

Leg die Datei `uebungen/1.14/stationen.md` an. Je Station kommt eine Zeile hinein, in dieser Form:

    1. claude -n ns-1-uebung · gespart: die Sitzung morgen in der Liste aller Sitzungen suchen

Vorn steht die Nummer der Station. Dann kommt, was du getippt oder gedrückt hast, und was die Station sonst noch verlangt. Hinter `gespart:` steht in deinen Worten, was du ohne den Handgriff von Hand gemacht hättest, bei jeder Station etwas anderes. Die Taste Ctrl heißt auf deutschen Tastaturen Strg. Beides gilt.

1. **Name.** Starte Claude Code mit einem Namen, den es in diesem Repo noch nicht gibt: `claude -n ns-1-uebung`. In einer laufenden Sitzung geht dasselbe mit `/rename <name>`.
2. **Datei und zweite Zeile.** Tipp `@tickets/NS-1.md`. Mach mit `\` und Enter eine neue Zeile, Ctrl+J geht auch. Frag in der zweiten Zeile: „Welche Dateien musst du für dieses Ticket ändern? Noch nichts ändern.“ Schreib in deine Zeile die Datei mit der Liste, die Claude nennt, und womit du die neue Zeile gemacht hast.
3. **Ausgabe eines Befehls.** Tipp `! npm test -w frontend`. Mit `!` vorn läuft der Befehl direkt im Shell-Modus, ohne Umweg über Claude, und Befehl und Ausgabe stehen danach im Verlauf. Steht die Eingabe danach noch im Shell-Modus, drück bei leerer Eingabe Esc. Schreib in deine Zeile, wie viele Tests liefen.
4. **Screenshot.** Starte in einem eigenen Terminal `npm run dev` und öffne http://localhost:5173. Klick in der Liste auf „Wallbox am Marktplatz“. Auf ihrer Seite steht die Adresse schon. Mach einen Screenshot vom Kopf dieser Seite in die Zwischenablage, am Mac mit Cmd+Ctrl+Shift+4, dann ziehst du den Bereich auf. Cmd+Shift+4 ohne Ctrl legt den Screenshot als Datei ab, nicht in die Zwischenablage. Füg ihn in die Eingabe ein und frag: „Auf diesem Bild steht die Adresse schon. Welche Seite der App ist das, und wo im Code entsteht die Zeile mit der Adresse? Noch nichts ändern.“ Einfügen geht mit Ctrl+V, unter Windows und WSL mit Alt+V. In der Eingabe steht dann `[Image #1]`. Klappt das nicht, oder liegt der Screenshot schon als Datei vor, speichere ihn als Datei in `uebungen/1.14/` und schreib ihren Pfad vor die Frage. Schreib in deine Zeile, wie das Bild hineinkam und welche Datei Claude nennt.
5. **Nebenfrage.** Tipp `/btw Wie viele Tests liefen eben im Frontend?` und schließ die Antwort mit Esc. Schreib die Frage in deine Zeile.
6. **Versuch.** Geh im Browser zurück zur Liste. Schick Claude diesen Prompt: „Zeig in der Liste die Adresse unter dem Titel. Ändere nur die Datei mit der Liste, den Test noch nicht.“ Je nach Modus deiner Sitzung ändert Claude die Datei ohne Rückfrage, oder es fragt vorher nach. Fragt Claude vor einer Änderung nach, lies den Diff und wähl die Option, die nur diese eine Änderung freigibt. Fragt Claude, ob es einen Befehl ausführen darf, etwa die Tests oder die Typprüfung, wähl „No“: Die Tests lässt du selbst im anderen Terminal laufen. Lässt Claude ohne Rückfrage selbst die Tests oder die Typprüfung laufen, drück Esc, aus demselben Grund. Die Änderung an der Datei bleibt dabei stehen. Sieh in einem weiteren Terminal mit `git status --short` nach, was geändert ist. Lass dort auch `npm test -w frontend` laufen: Ein Test ist jetzt rot. Sieh dir im Browser die Liste an, wenn nötig nach einem Neuladen: Unter den Titeln steht jetzt die Adresse. Schreib den Namen des roten Tests in deine Zeile.
7. **Zurück.** Spul den Versuch zurück: leere Eingabe, zweimal Esc, den Prompt aus Station 6 wählen, „Restore code and conversation“. `/rewind` öffnet dasselbe Menü. Fehlen im Menü die Zeilen mit „Restore code“, lies zuerst „Zu Station 7“ unten. Danach steht der Prompt aus Station 6 wieder in der Eingabe. Leer sie mit zweimal Esc, sonst schickst du ihn mit dem nächsten Prompt noch einmal ab. `git status --short` zeigt die Datei jetzt nicht mehr. Schreib in deine Zeile, was du gedrückt und welche Zeile im Menü du gewählt hast.
8. **Wiederfinden.** Schick erst noch einen Prompt, zum Beispiel: „Schreib in drei Zeilen auf, was wir über NS-1 herausgefunden haben. Nichts ändern.“ Beende Claude Code mit `/exit`. Öffne die Sitzung im selben Ordner über ihren Namen: `claude -r ns-1-uebung`. Hat es geklappt, steht der Name wieder an der Eingabe, und im Verlauf stehen die drei Zeilen zu NS-1. In einer laufenden Sitzung geht dasselbe mit `/resume <name>`.
9. **Selbst finden.** Tipp `/` und geh die Liste durch, oder nimm `/help`. Such einen eingebauten Befehl von Claude Code, der in dieser Aufgabe nicht vorkommt. Befehle aus Plugins und aus diesem Repo, wie `/check`, zählen nicht als eingebaut. Schreib ihn in deine Zeile, mit einem Halbsatz dazu, was er tut. Schließ die Liste oder die Hilfe mit Esc und drück dann einmal bei leerer Eingabe `?`: Das zeigt die Tastenkürzel. Dafür kommt nichts in deine Zeile.

Ruf `/check 1.14` am Ende in der wieder geöffneten Sitzung auf.

Zu Station 2: Nennt Claude eine Datei unter `uebungen/` oder `musterloesungen/`, oder zeigt die Ausgabe einer Suche Zeilen daraus, kommt das aus den Übungsdateien des Kurses. Öffne die Musterlösung jetzt nicht.

Zu Station 6: Der rote Test ist gewollt und kein Fehler der Übung. Er verlangt heute, dass die Liste keine Adresse zeigt, und meldet „no address in the list“. Nach dem Zurückspulen ist er wieder grün.

Zu Station 7: Zurück kommen die Dateien, die Claude in dieser Sitzung selbst mit seinen Datei-Werkzeugen geändert hat. Eine Datei, die nur ein Bash-Befehl geändert hat, bleibt. Fehlen im Menü die Zeilen mit „Restore code“, hat Claude die Datei nur per Bash geändert. Dann gehst du so vor: Wähl im Menü „Restore conversation“. Das holt laut Doku das Gespräch zurück und lässt die Dateien, wie sie sind. Der Prompt aus Station 6 steht danach wieder in der Eingabe, leer sie mit zweimal Esc. Den Code holst du mit Git zurück: Jede Datei, die `git status --short` außerhalb von `uebungen/1.14/` zeigt, nimmst du mit `git restore --staged --worktree <Datei>` zurück, und eine neue Datei dort, mit `??` davor, löschst du. Danach gilt der Rest der Station: `git status --short` zeigt die Datei nicht mehr. In deine Zeile für Station 7 schreibst du dann, was du gedrückt hast, und „Restore conversation“.

Ein zweiter Fall: Du hast „Restore code and conversation“ gewählt, und `git status --short` zeigt trotzdem noch eine geänderte Datei, zum Beispiel weil du den alten Prompt noch einmal abgeschickt hast. Dann holst du sie genauso mit Git zurück und schaust mit `git status --short` noch einmal nach. Nimm in beiden Fällen nicht den Punkt statt der Datei: `git restore --staged --worktree .` löscht auch eine `stationen.md`, die du schon mit `git add` vorgemerkt hast.

Zu Station 8: Der Prompt vor `/exit` hat einen Grund. Claude Code speichert das zurückgespulte Gespräch erst mit deinem nächsten Prompt. Ohne ihn kann der Versuch aus Station 6 nach dem Öffnen wieder im Verlauf stehen. Dann hilft noch einmal `/rewind`: derselbe Prompt aus Station 6, und die Zeile im Menü, die nur das Gespräch zurückholt, „Restore conversation“.

Zu Station 1 und 8: Über den Namen findet Claude Code die Sitzung nur in diesem Repo. Gibt es den Namen zweimal, zeigt `claude -r <name>` eine Auswahlliste statt der Sitzung. Wiederholst du die Übung, nimm einen neuen Namen, oder benenne die alte Sitzung mit `/rename` um.

## Fertig, wenn

- mindestens acht der neun Stationen in `uebungen/1.14/stationen.md` eine Zeile haben, mit dem, was die Station verlangt, und mit `gespart:`,
- es die Sitzung mit dem Namen aus Station 1 in diesem Repo gibt und Station 8 sie über diesen Namen öffnet,
- `git status` außer `uebungen/1.14/` nichts zeigt und am Code nichts committet ist.

## Danach

Stopp `npm run dev` mit Ctrl+C. Committe deine Übungsdateien (`git add -A`, dann `git commit -m "Übung 1.14"`) oder verwirf alles mit `git restore --staged --worktree .` und lösch neue Dateien. Sonst bricht der nächste Wechsel mit `npm run lektion` ab.

## Transfer ins eigene Repo

Geh dieselben Stationen an deiner nächsten echten Aufgabe im eigenen Repo durch: Name beim Start, Material mit `@`, `!` und Screenshot hineingeben, eine Nebenfrage mit `/btw`, einmal zurückspulen, die Sitzung am nächsten Tag über ihren Namen öffnen. Fertig, wenn du jede Station einmal an eigener Arbeit benutzt hast.
