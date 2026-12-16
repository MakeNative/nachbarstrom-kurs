# Ablauf zu 1.14

Terminal 1 ist für Claude Code, Terminal 2 für git und Tests, Terminal 3 für `npm run dev`. So zählt auch das Video. Die Nummern unten sind die Stationen aus `AUFGABE.md`.

    npm run lektion -- 1.14

1. Name:

       claude -n ns-1-uebung

2. Datei und zweite Zeile. `\` und Enter macht die neue Zeile:

   > @tickets/NS-1.md
   > Welche Dateien musst du für dieses Ticket ändern? Noch nichts ändern.

   Claude nennt `frontend/src/pages/NearbyPage.tsx` und den Test `frontend/src/pages/NearbyPage.test.tsx`.

3. Ausgabe eines Befehls:

       ! npm test -w frontend

   Im Verlauf steht: 5 Testdateien, 46 Tests, alle grün. Steht die Eingabe danach noch im Shell-Modus: Esc bei leerer Eingabe.

4. Screenshot. In Terminal 3 `npm run dev`, im Browser http://localhost:5173, Klick auf „Wallbox am Marktplatz“. Screenshot vom Kopf der Seite in die Zwischenablage, am Mac Cmd+Ctrl+Shift+4 und den Bereich ziehen, in Claude Code Ctrl+V. In der Eingabe steht `[Image #1]`, dahinter:

   > Auf diesem Bild steht die Adresse schon. Welche Seite der App ist das, und wo im Code entsteht die Zeile mit der Adresse? Noch nichts ändern.

   Claude erkennt die Seite einer Wallbox und nennt `frontend/src/pages/WallboxPage.tsx`, die Zeile mit `wallbox.address`.

5. Nebenfrage, Esc schließt die Antwort:

       /btw Wie viele Tests liefen eben im Frontend?

6. Versuch. Im Browser zurück zur Liste, dann in Claude Code:

   > Zeig in der Liste die Adresse unter dem Titel. Ändere nur die Datei mit der Liste, den Test noch nicht.

   In Terminal 2:

       git status --short
        M frontend/src/pages/NearbyPage.tsx
       npm test -w frontend

   Ein Test ist rot: „list for the default radius“, mit der Meldung „no address in the list“. Ohne Rückfrage geändert, wie im Startmodus möglich. Kommt eine Rückfrage zur Änderung: Diff lesen, nur diese eine Änderung freigeben. Kommt eine zu einem Befehl wie den Tests oder der Typprüfung: „No“, die Tests laufen in Terminal 2. Lässt Claude sie ohne Rückfrage selbst laufen: Esc. Im Browser steht unter den Titeln jetzt die Adresse, wenn nötig nach einem Neuladen.

7. Zurück: leere Eingabe, Esc Esc, den Prompt aus Station 6 wählen, „Restore code and conversation“. Der Prompt steht danach wieder in der Eingabe, Esc Esc leert sie. In Terminal 2:

       git status --short

   Keine Ausgabe.

8. Wiederfinden. Erst noch ein Prompt, dann beenden und über den Namen öffnen:

   > Schreib in drei Zeilen auf, was wir über NS-1 herausgefunden haben. Nichts ändern.

       /exit
       claude -r ns-1-uebung

9. Selbst finden: `/` tippen und die Liste durchgehen, zum Beispiel `/diff`. Danach Esc und bei leerer Eingabe `?`: die Tastenkürzel.

Zum Schluss die neun Zeilen nach `uebungen/1.14/stationen.md` schreiben. So können sie aussehen: `stationen.md` in diesem Ordner. Dann in der wieder geöffneten Sitzung:

    /check 1.14

Am Code ändert diese Übung nichts. Darum gibt es hier keine `korrektur.patch`.
