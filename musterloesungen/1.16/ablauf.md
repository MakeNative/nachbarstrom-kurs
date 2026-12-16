# Ablauf zu 1.16

Die Werte in `werkzeug.md` sind ein Beispiel: Standard des Kontos ist dort Opus 5.5 mit der Stufe medium. Bei dir stehen unter „Vorher“ und „Nachher“ dein Modell und deine Stufe. Die Nummern sind die Schritte aus `uebungen/1.16/AUFGABE.md`.

    npm run lektion -- 1.16

Terminal 1:

    claude --permission-mode manual -n ns-1-adresse

1. Das Modell aus der Kopfzeile lesen, dann `/effort status`. Nennt die Kopfzeile kein Modell: `/status`. Bei „auto (currently medium)“ gilt `medium`. Beides unter „Vorher“ eintragen. In Terminal 2 `grep '"model"' ~/.claude/settings.json`: Ein Wert dort ist der gespeicherte Standard, keine Zeile heißt, es ist keiner gespeichert.
2. Die Wahl für NS-1: Sonnet mit der Stufe low. NS-1 ist eine kleine, klar umrissene Änderung, und du liest jede Änderung selbst.
3. `/model`, Zeile Sonnet, mit Pfeil links auf `low`, dann `s`. Nicht Enter. Der zweite Weg: `/exit`, dann `claude --model sonnet --effort low --permission-mode manual -n ns-1-adresse`.

   Wahlteil, mit claude.ai-Abo, jetzt vor Schritt 4: `/remote-control`, ohne etwas dahinter. Die Sitzung `ns-1-adresse` in der Claude-App unter „Code“ öffnen. Den Auftrag aus Schritt 4 gibst du dann einmal, am Rechner; nach dem Trennen geht es in Schritt 4 bei der Prüfung in Terminal 2 weiter.

4. Der Auftrag ist der aus der letzten Lektion. Er liegt in `uebungen/1.16/auftrag.md`:

   > Hauptaufgabe: Setz den Auftrag aus @uebungen/1.16/auftrag.md um.

   Jede Rückfrage lesen und einmal erlauben, am Rechner oder im Wahlteil vom zweiten Gerät, auch einen Suchbefehl, der nur liest. Im Wahlteil von dort `/resume` probieren: Es geht dort nicht. Danach am Rechner `/remote-control` noch einmal und trennen. Dann in Terminal 2:

       git diff --stat
       npm test -w frontend
       npm run typecheck

   Probeläufe am 17.12.2026, je mit `claude -p --permission-mode acceptEdits --model sonnet --effort low`, Claude Code 2.1.323: In 2 von 2 Läufen las Claude Seite, Test und Ticket, suchte per Shell-Befehl, änderte genau die zwei Dateien des Auftrags und wollte danach `npm test -w frontend` und `npm run typecheck` ausführen; Test und Typecheck waren grün. In 0 von 2 Läufen stand eine Datei unter `musterloesungen/` oder eine andere unter `uebungen/` als der Auftrag in Antwort oder Werkzeugausgabe, kein Patch wurde eingespielt. Die Läufe liefen im Modus `acceptEdits`, die Übung läuft im Modus `manual`: Dort kann schon ein Suchbefehl eine Rückfrage bringen.

5. `/usage`: Unter „Usage by model“ steht das Modell aus Schritt 3. Nicht `f` drücken.
6. `/doctor`: Befunde lesen. Einen Prüfbefehl, der nur liest, einmal erlauben, nichts ändern lassen.

Terminal 2:

7. `claude`: Kopfzeile (oder `/status`) und `/effort status` zeigen die Werte von „Vorher“. Das `s` aus Schritt 3 hat nichts gespeichert. `/exit`.
8. „Unterwegs“ eintragen: was vom zweiten Gerät ging und was nicht, oder warum Remote Control bei dir nicht geht.

In dieser Übung tippst du weder `/model sonnet` noch `/effort low`: Beides würde einen neuen Standard speichern.

Der Unterschied zum Stand `lektion-1.16` steht in `korrektur.patch`: eine Zeile in `frontend/src/pages/NearbyPage.tsx` und die umgedrehte Erwartung in `frontend/src/pages/NearbyPage.test.tsx`. So spielst du ihn ein:

    git apply musterloesungen/1.16/korrektur.patch

Die Musterlösung prüft die Adresse für jeden Eintrag. Der Auftrag verlangt sie nur für den ersten: Beides erfüllt das Ticket.
