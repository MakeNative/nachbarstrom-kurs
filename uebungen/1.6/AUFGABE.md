# Übung 1.6: Do's und Don'ts für Sessions

Stand: `npm run lektion -- 1.6` · Prüfen: `/check 1.6` in Claude Code

Hast du das Video im Übungsrepo mitgemacht, ist der bessere Auftrag aus dem Video schon umgesetzt, committet oder nicht. Fang die Übung trotzdem auf einem frischen Stand an: Beende Claude Code und führ `npm run lektion -- 1.6` noch einmal aus, auch wenn du schon auf diesem Stand bist. Gibt es Änderungen, die nicht committet sind, bricht das Skript ab und nennt dir die Befehle zum Committen oder Verwerfen. Danach führst du es noch einmal aus. Deine Commits aus dem Video bleiben in einem eigenen Branch erhalten, das Skript nennt seinen Namen, zum Beispiel `uebung-1.6-sicherung`.

## Aufgabe

Große Modelle fragen bei einem vagen Auftrag heute oft nach. Für diese Übung nimmst du deshalb das kleine Modell Haiku, das legt los.

1. Öffne ein zweites Terminal im selben Ordner. Darin schaust du mit `git status` nach, was Claude geändert hat. Starte im ersten Terminal eine neue Sitzung mit `claude --model haiku` und gib nur diesen Auftrag: „Räum das Backend auf.“ Fragt Claude nach, statt loszulegen, antworte mit „Entscheide du.“
2. Sieh zu. Sobald Claude etwas ändert, das du nicht wolltest, drück Esc. Esc hält Claude mitten in der Aktion an, was bis dahin geändert ist, bleibt. Was schon geändert ist, zeigt dir `git status` im zweiten Terminal. Typisch sind umbenannte Dateien, neue Ordner, verschobener Code oder Änderungen außerhalb von `backend/`.
3. Korrigier höchstens zweimal, zum Beispiel: „Nur backend/src/routes, nichts umbenennen.“ Schreib jede Korrektur sofort im Wortlaut in `uebungen/1.6/neuansatz.md`, je eine Zeile mit „Korrektur:“ am Anfang. Die Datei schreibst du selbst im Editor, nicht Claude. Sofort deshalb, weil `/clear` in Schritt 5 die Korrekturen vom Bildschirm nimmt.
4. Korrigier kein drittes Mal. Nach höchstens zwei Korrekturen setzt du neu an, auch wenn Claude danach nicht weiter abdriftet oder gar nichts Unerwünschtes getan hat: Das Neuansetzen ist der Teil, den diese Übung übt. Tipp `/rewind` (oder drück zweimal Esc im leeren Prompt), wähl den Prompt „Räum das Backend auf.“ und dann „Restore code“. Eine Datei, die nur ein Bash-Befehl geändert hat, holt `/rewind` nicht zurück. Bash ist Claudes Werkzeug für Shell-Befehle: So eine Datei hat Claude nicht selbst bearbeitet, das war ein Befehl. Prüf deshalb mit `git status` im zweiten Terminal, ob alles weg ist. Den Rest nimmst du mit `git restore --staged --worktree .` zurück. Das nimmt auch zurück, was schon für den nächsten Commit vorgemerkt ist (staged), zum Beispiel eine Umbenennung per `git mv`. Neue Dateien und Ordner, die `git status` danach noch nennt, löschst du selbst, nur deine Notiz `uebungen/1.6/neuansatz.md` bleibt. Bietet `/rewind` nichts zum Zurückholen an, machst du mit `git status` und Schritt 5 weiter.
5. Mach `/clear` und gib einen besseren Auftrag mit Ziel, Grenzen und Prüfung, ruhig weiter mit Haiku. Du kannst den Auftrag aus dem Video nehmen oder einen eigenen schreiben. Der Auftrag aus dem Video lautet: „`backend/src/rules/bookable.ts` und `backend/src/rules/blocks.ts` prüfen mit derselben Zeile, ob ein Zeitraum eine aktive Buchung überschneidet. Mach daraus eine Funktion `overlapsActiveBooking` in `bookable.ts` und nutze sie in beiden Dateien. Ändere nur diese zwei Dateien. Fertig, wenn `npm test` grün ist.“ Darin ist die eine Funktion das Ziel, „Ändere nur diese zwei Dateien“ die Grenze und ein grünes `npm test` die Prüfung.
6. Ergänze `uebungen/1.6/neuansatz.md`, wieder selbst im Editor: Eine Datei, die Claude anlegt, kann ein späteres `/rewind` wieder wegnehmen. In der Datei stehen deine Korrekturen, je eine Zeile mit „Korrektur:“ am Anfang, womit du neu angesetzt hast (`/rewind`, `/clear`) und den neuen Auftrag mit „Neuer Auftrag:“ am Anfang. Brauchtest du keine oder nur eine Korrektur, schreib auf, was Claude getan hat, und erfinde keine Korrektur dazu.
7. Beende die Sitzung mit `/exit`. `--model haiku` galt nur für diese Sitzung, das nächste `claude` startet wieder mit deinem Standardmodell. Starte danach `claude` neu und prüf dort mit `/check 1.6`, wie in jeder anderen Übung.

## Fertig, wenn

- du nach der zweiten Korrektur neu angesetzt hast statt ein drittes Mal zu korrigieren.

## Danach

Committe deine Übungsdateien (`git add -A`, dann `git commit -m "Übung 1.6"`) oder verwirf alles mit `git restore --staged --worktree .` und lösch neue Dateien. Sonst bricht der nächste Wechsel mit `npm run lektion` ab.

## Transfer ins eigene Repo

Achte in deinem Repo darauf, wie oft du einer Sitzung hinterherkorrigierst. Nach der zweiten Korrektur setzt du neu an: zurück mit `/rewind`, dann `/clear` und ein Auftrag mit Ziel, Grenzen und Prüfung. Probier dabei in deiner eigenen Sitzung je einmal Esc, `/rewind` und `/clear` aus.
