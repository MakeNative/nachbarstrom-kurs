# Übung 1.7: CLAUDE.md: was jede Session wissen muss

Stand: `npm run lektion -- 1.7` · Prüfen: `/check 1.7` in Claude Code

In diesem Stand gibt es noch keine CLAUDE.md.

Hast du das Video im Übungsrepo mitgemacht, hast du schon eine `CLAUDE.md`, committet oder nicht. Fang die Übung trotzdem auf einem frischen Stand an: Beende Claude Code und führ `npm run lektion -- 1.7` noch einmal aus, auch wenn du schon auf diesem Stand bist. Gibt es Änderungen, die nicht committet sind, bricht das Skript ab und nennt dir die Befehle zum Committen oder Verwerfen. Danach führst du es noch einmal aus. Deine Commits aus dem Video bleiben in einem eigenen Branch erhalten, das Skript nennt seinen Namen, zum Beispiel `uebung-1.7-sicherung`.

## Aufgabe

1. Starte im Übungsrepo `claude` und gib diese Bitte im Wortlaut: „Schlag mir eine Commit-Nachricht für NS-1 vor. Nichts ändern, nichts committen.“ NS-1 ist ein Ticket dieses Repos, es liegt in `tickets/NS-1.md` und heißt: Adresse in der Liste „Wallboxen in der Nähe“ zeigen. In dieser Übung setzt du es nicht um, dran kommt es ab Lektion 1.14. Claude kann hier schon eine Form wie „[NS-1] …“ nennen oder vorschlagen und dabei auf eine Datei unter `musterloesungen/` zeigen. Das kommt aus den Übungsdateien des Kurses und ist in Ordnung. Öffne die Musterlösung jetzt nicht. Schreib Claudes Vorschlag sofort selbst im Editor in `uebungen/1.7/regeltest.md`, mit „Ohne CLAUDE.md:“ davor. Sofort deshalb, weil du die Sitzung in Schritt 5 beendest und der Vorschlag dann nicht mehr auf dem Bildschirm steht.
2. Führ in Claude Code `/init` aus.
3. Kürz das Ergebnis auf das, was nicht im Code steht: Befehle, Konventionen, Fallstricke. Frag dazu bei jeder Zeile: Steht das in `package.json`, in der README, in `docs/api.md`, oder sieht man es im Code? Dann fliegt die Zeile raus, zum Beispiel ein Ordnerbaum, eine Stack-Liste, die Endpunkte oder „Geld in Cent“, das steht in `docs/api.md`. Die Befehle für Test und Typecheck, `npm test` und `npm run typecheck`, bleiben trotzdem, obwohl sie in `package.json` stehen: Claude müsste sie sonst in jeder Sitzung neu suchen. Anders als „Geld in Cent“ braucht Claude die Befehle bei jeder Aufgabe, um die eigene Arbeit zu prüfen. Hat `/init` Zeilen zum Kurs aufgenommen, etwa `npm run lektion`, die Übungen oder `/check`, fliegen sie auch raus, das steht in der README. Hat `/init` eine Commit-Regel aus den Übungsdateien des Kurses übernommen, fliegt auch sie raus. Deine eigene Regel trägst du in Schritt 4 ein. Höchstens 25 Zeilen: Die Doku nennt unter 200 Zeilen je Datei als Richtwert, für nachbarstrom reichen 25.
4. Bau eine Regel ein, die Claude nicht aus dem Code ablesen kann, zum Beispiel: „Commit-Nachrichten auf Deutsch, das Ticket in eckigen Klammern vorn: `[NS-1] Adresse in der Liste zeigen`.“ Speichere die Datei.
5. Starte eine neue Sitzung: `/exit`, dann `claude`. Gib dieselbe Bitte wie in Schritt 1: „Schlag mir eine Commit-Nachricht für NS-1 vor. Nichts ändern, nichts committen.“
6. Tipp in dieser Sitzung `/context all` und sieh nach, ob deine `CLAUDE.md` unter „Memory files“ steht. Dort stehen die Dateien, die Claude Code am Start der Sitzung lädt. Hast du eine eigene `~/.claude/CLAUDE.md`, steht sie dort auch, denn sie gilt in jedem Projekt. Steht darin eine Regel zu Commit-Nachrichten, kann sie der Regel dieser Übung widersprechen. Dann hast du zwei Wege, deine eigene Datei änderst du dafür nicht: Entweder schreibst du in Schritt 7 dazu, dass beide Regeln geladen waren und welcher Claude gefolgt ist. Das reicht nur, wenn Claude der Regel dieser Übung gefolgt ist. Ist Claude deiner eigenen Datei gefolgt, nimmst du den zweiten Weg. Oder du nimmst für die Übung eine Regel zu etwas, das deine eigene Datei nicht regelt, ersetzt damit die Regel in der `CLAUDE.md`, startest eine neue Sitzung mit `/exit` und `claude` und gibst dieselbe Bitte noch einmal.
7. Ergänze `uebungen/1.7/regeltest.md`, wieder selbst im Editor: die Regel, deine Bitte, den Vorschlag ohne CLAUDE.md aus Schritt 1, den Vorschlag in der neuen Sitzung und ob `/context all` die `CLAUDE.md` unter „Memory files“ zeigt. Am Unterschied der beiden Vorschläge siehst du, ob die Regel greift. Sehen beide gleich aus, zeigt der Test nichts. Dann nimmst du eine andere Regel, deren Wirkung man an der Antwort sieht, ersetzt damit die Regel in der `CLAUDE.md`, startest wieder eine neue Sitzung mit `/exit` und `claude` und gibst dieselbe Bitte noch einmal. Schreib auch das in `regeltest.md`.
8. Prüf in der Sitzung, die jetzt offen ist, mit `/check 1.7`.

## Fertig, wenn

- die Regel in einer neuen Sitzung greift.
- `/context all` in der neuen Sitzung die `CLAUDE.md` unter „Memory files“ zeigt.

## Danach

Committe deine Übungsdateien (`git add -A`, dann `git commit -m "Übung 1.7"`) oder verwirf alles mit `git restore --staged --worktree .` und lösch neue Dateien. Sonst bricht der nächste Wechsel mit `npm run lektion` ab.

## Transfer ins eigene Repo

`/init` in deinem Repo, das Ergebnis kürzen, eine Regel einbauen, die nicht im Code steht, und in einer neuen Sitzung testen. Fertig, wenn die Regel in der neuen Sitzung greift. Kürz dabei mit derselben Frage je Zeile wie in Schritt 3, und nimm als Regel eine Entscheidung aus deinem eigenen Team, die nirgends im Repo steht. Hat dein Repo schon eine CLAUDE.md, kürzt du zuerst diese mit derselben Frage je Zeile.
