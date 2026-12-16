# Übung 1.16: Dein Werkzeugkasten: Modell, Aufwand, unterwegs

Stand: `npm run lektion -- 1.16` · Prüfen: `/check 1.16` in Claude Code

Der Stand ist die vollständige App. Ticket NS-1 ist offen: Die Liste „Wallboxen in der Nähe“ zeigt noch keine Adresse. In dieser Übung setzt du es um, mit dem Auftrag aus der letzten Lektion. Nimm deinen eigenen: Hast du ihn dort committet, holt `git restore --source uebung-1.15 -- uebungen/1.15/auftrag.md` ihn auf diesen Stand. Oder nimm die Fassung, die hier bereitliegt: `uebungen/1.16/auftrag.md`.

Ein bestehender Test verlangt heute, dass die Liste keine Adresse zeigt (`frontend/src/pages/NearbyPage.test.tsx`, Zeile 90, „no address in the list“). Er wird rot, sobald die Adresse in der Liste steht. Das ist kein Fehler der Übung: Diese Erwartung gehört zum Ticket und fällt weg.

Du brauchst zwei Terminals im Übungsrepo. Deine Notizen kommen nach `uebungen/1.16/werkzeug.md`, die Vorlage steht unten. Die Marken am Zeilenanfang („Vorher:“, „Für NS-1:“ und so weiter) lässt du stehen, `/check` sucht danach.

Die Übung stellt nichts dauerhaft um. Was du einstellst, gilt nur für die eine Sitzung. Getippte Befehle wie `/model sonnet` oder `/effort high` speichern dagegen einen neuen Standard: Die tippst du hier nicht.

Hast du das Video im Übungsrepo mitgemacht, ist NS-1 schon umgesetzt, committet oder nicht, und es gibt eine Sitzung mit dem Namen `ns-1-adresse`. Fang die Übung trotzdem auf einem frischen Stand an: Beende Claude Code und führ `npm run lektion -- 1.16` noch einmal aus, auch wenn du schon auf diesem Stand bist. Gibt es Änderungen, die nicht committet sind, bricht das Skript ab und nennt dir die Befehle zum Committen oder Verwerfen. Danach führst du es noch einmal aus. Deine Commits aus dem Video bleiben in einem eigenen Branch erhalten, das Skript nennt seinen Namen, zum Beispiel `uebung-1.16-sicherung`. Die Sitzung aus dem Video behält ihren Namen. Nimm für die Übung einen anderen, zum Beispiel `ns-1-adresse-uebung`, überall, wo unten `ns-1-adresse` steht.

## Aufgabe

1. **Vorher.** Starte in Terminal 1 `claude --permission-mode manual -n ns-1-adresse`. Mit `--permission-mode manual` hält Claude Code an und fragt vor den meisten Aktionen, die Dateien ändern oder Shell-Befehle ausführen. Lesen im Projekt geht ohne Rückfrage. So liest du in Schritt 4 jede Änderung, bevor sie geschieht. Den Namen brauchst du im Wahlteil: Unter ihm findest du die Sitzung am zweiten Gerät. Lies das Modell aus der Kopfzeile über dem Prompt und die Stufe aus `/effort status`. Nennt die Kopfzeile kein Modell, tipp `/status`: Dort steht das Modell, mit dem die Sitzung läuft. Zeigt `/effort status` etwas wie „auto (currently medium)“, ist keine Stufe gespeichert, und es gilt die Stufe in der Klammer: Trag dann diese ein, im Beispiel „medium“. Trag beides unter „Vorher“ ein. Ob schon ein Modell als dein Standard gespeichert ist, zeigt die Kopfzeile nicht. Sieh deshalb in Terminal 2 nach: `grep '"model"' ~/.claude/settings.json`. Steht dort eine Zeile wie `"model": "opus"`, merk dir den Wert. Kommt keine Zeile oder gibt es die Datei nicht, ist kein Modell gespeichert. Das brauchst du nur, wenn du in Schritt 3 aus Versehen Enter drückst.
2. **Wählen.** Welches Modell und welche Stufe passen zu NS-1? Trag deine Wahl unter „Für NS-1“ ein, mit dem Grund: „weil …“. Nimm für die Übung nicht `fable`: Je nach Plan rechnet Claude Code es über zusätzliches Guthaben ab.
3. **Nur für diese Sitzung einstellen.** Tipp `/model`, geh auf die Zeile deines Modells, stell mit Pfeil links und rechts die Stufe und drück `s`. Nicht Enter: Enter speichert beides als Standard. Der zweite Weg, ganz ohne Liste: `/exit`, dann neu starten mit `claude --model sonnet --effort low --permission-mode manual -n ns-1-adresse`, mit deinem Modell und deiner Stufe. Trag unter „Nur für die Sitzung“ ein, wie du es gemacht hast. Hast du ein claude.ai-Abo, ist jetzt, vor Schritt 4, der Wahlteil dran: Er steht unten unter „Wahlteil: von unterwegs, nur mit claude.ai-Abo“. Lies vorher den Absatz unter diesem Schritt. Ohne Abo geht es mit Schritt 4 weiter.

Wenn Claude in Schritt 4 im Repo sucht, findet es auch die Übungsdateien des Kurses. Nennt Claude eine Datei unter `musterloesungen/` oder eine andere Datei unter `uebungen/` als deinen Auftrag, oder zeigt die Ausgabe einer Suche oder eines Befehls Zeilen daraus, kommt das von dort. Öffne die Musterlösung jetzt nicht. Will Claude den Patch der Musterlösung einspielen, lehn diese Rückfrage ab und tipp: „Setz den Auftrag selbst um und benutz nichts unter musterloesungen/.“

4. **Die Aufgabe.** Tipp: „Hauptaufgabe: Setz den Auftrag aus @uebungen/1.16/auftrag.md um.“ Mit deinem eigenen Auftrag steht dort `@uebungen/1.15/auftrag.md`. Auch dann änderst du nur die zwei Dateien `frontend/src/pages/NearbyPage.tsx` und `frontend/src/pages/NearbyPage.test.tsx`, und am Ende laufen `npm test -w frontend` und `npm run typecheck`. Sagt dein Auftrag unter „Grenzen“ oder „Prüfung“ etwas anderes, ergänz ihn vorher um genau das. Fragt Claude, ob es eine Datei ändern oder einen Befehl ausführen darf, lies zuerst, was es ändern oder ausführen will, und gib es erst dann frei. Das gilt auch für einen Suchbefehl, der nur liest, für den Test und für einen Testlauf. Wähl dabei die Option, die nur diese eine Aktion freigibt, keine, die dauerhaft freigibt, und keine, die den Modus wechselt. Sonst fragt Claude später nicht mehr, und du kannst nichts mehr lesen, bevor es geschieht. Ist Claude fertig, prüf in Terminal 2 selbst: Zuerst `git diff --stat`, es zeigt die zwei Dateien aus dem Auftrag, `frontend/src/pages/NearbyPage.tsx` und `frontend/src/pages/NearbyPage.test.tsx`. Dann `npm test -w frontend` und `npm run typecheck`. Ist einer der beiden Befehle rot, gib die Meldung in derselben Sitzung an Claude, lies die neue Änderung, gib sie für diese eine Aktion frei und lass beide Befehle in Terminal 2 noch einmal laufen.
5. **Verbrauch.** Tipp in Terminal 1 `/usage`. Welches Modell steht unter „Usage by model“? Trag es unter „Verbrauch“ ein. Drück dort nicht `f`, das wendet Vorschläge an.
6. **Wenn etwas nicht läuft.** Tipp in Terminal 1 `/doctor`. Abgelehnt wird hier nur, was etwas ändert. Fragt Claude Code schon für einen Prüfbefehl, der nur liest, ob er laufen darf, lies ihn und erlaube ihn einmal. Lies die Befunde. Fragt Claude, ob es etwas ändern soll, lehn ab. Trag einen Befund ein, oder „kein Befund“.
7. **Nichts gespeichert?** Starte in Terminal 2 `claude`. Lies wieder das Modell aus der Kopfzeile, oder aus `/status`, wenn die Kopfzeile keins nennt, und die Stufe aus `/effort status`, bei „auto (currently …)“ die Stufe in der Klammer, und trag beides unter „Nachher“ ein. Es muss dasselbe sein wie unter „Vorher“: Das `s` aus Schritt 3 hat nichts gespeichert. Steht dort etwas anderes, hast du in Schritt 3 Enter gedrückt. Dann stellst du zurück: `/model default` setzt das Modell auf den Standard deines Kontos. Hat `grep` in Schritt 1 einen Wert unter `"model"` gezeigt, tipp stattdessen `/model` mit diesem Wert. Die Stufe, die Enter für das Modell aus Schritt 3 gespeichert hat, löschst du in einer Sitzung mit diesem Modell: zum Beispiel `claude --model sonnet`, dann `/effort auto`. Lies danach noch einmal nach und trag ein, was jetzt gilt.
8. **Unterwegs.** Hast du den Wahlteil gemacht, trag unter „Unterwegs“ ein, was vom zweiten Gerät aus ging und welcher Befehl nicht. Sonst trag ein, warum Remote Control bei dir nicht geht, zum Beispiel die Meldung, die `/remote-control` zeigt, oder „nur API-Schlüssel“. Hast du ihn nur ausgelassen, schreib das hin: „Wahlteil nicht gemacht“.

## Wahlteil: von unterwegs, nur mit claude.ai-Abo

Mach ihn zwischen Schritt 3 und Schritt 4.

1. Tipp in Terminal 1 `/remote-control`, ohne etwas dahinter. Beim ersten Mal fragt Claude Code einmal nach: Wähl „Enable Remote Control“.
2. Öffne die Sitzung `ns-1-adresse` in der Claude-App unter „Code“ oder im Browser auf claude.ai/code.
3. Lies vorher den Absatz vor Schritt 4 zu den Übungsdateien. Gib dann am Rechner den Auftrag aus Schritt 4, mit dem Satz, der dort steht. Das ersetzt das Tippen in Schritt 4: Du gibst den Auftrag nur einmal, hier. Für die Rückfragen gilt, was Schritt 4 sagt. Beantworte mindestens eine davon vom zweiten Gerät: einmal erlauben, nicht „immer erlauben“. Probier dort auch `/resume`. Laut Doku geht `/resume` nur im Terminal am Rechner. Was das zweite Gerät dann zeigt, eine Meldung oder nichts, schreibst du in Schritt 8 so auf, wie es war.
4. Trenn danach die Verbindung: Tipp am Rechner noch einmal `/remote-control`. Es öffnet ein Statusfenster, dort trennst du. Die Sitzung am Rechner läuft weiter. Danach geht es in Schritt 4 bei der eigenen Prüfung in Terminal 2 weiter („Ist Claude fertig, prüf in Terminal 2 selbst“), ohne den Auftrag noch einmal zu tippen. Was du vom zweiten Gerät aus gesehen hast, trägst du in Schritt 8 unter „Unterwegs“ ein.

Solange die Verbindung steht, liegt der Verlauf der Sitzung auf den Servern von Anthropic. Im Übungsrepo ist das kein Thema, bei Kundencode klärst du es vorher.

## Vorlage für `uebungen/1.16/werkzeug.md`

    # Werkzeug zu 1.16

    - Vorher: Modell … · Aufwand …
    - Für NS-1: Modell … · Aufwand …, weil …
    - Nur für die Sitzung: …
    - Verbrauch: …
    - /doctor: …
    - Nachher: Modell … · Aufwand …
    - Unterwegs: …

## Fertig, wenn

- NS-1 umgesetzt ist: Jeder Eintrag der Liste zeigt die Adresse, ein Test verlangt sie, `npm test -w frontend` ist grün, und geändert sind nur die zwei Dateien aus dem Auftrag.
- `werkzeug.md` deine Wahl für NS-1 begründet, sagt, wie du sie nur für die Sitzung eingestellt hast, und unter „Verbrauch“ das gewählte Modell nennt.
- „Vorher“ und „Nachher“ dasselbe Modell und dieselbe Stufe nennen.
- unter „Unterwegs“ und „/doctor“ steht, was du gesehen hast.

## Danach

Committe deine Übungsdateien (`git add -A`, dann `git commit -m "Übung 1.16"`) oder verwirf alles mit `git restore --staged --worktree .` und lösch neue Dateien. Sonst bricht der nächste Wechsel mit `npm run lektion` ab. Willst du deine Umsetzung von NS-1 behalten, committe: Sie liegt dann im Branch `uebung-1.16`. Die nächste Lektion braucht sie nicht.

## Transfer ins eigene Repo

Wähl vor deiner nächsten Aufgabe im eigenen Repo Modell und Stufe mit einem Satz Begründung und stell beides nur für die Sitzung ein. Beantworte einmal eine wartende Rückfrage von unterwegs. Eine Rückfrage wartet nur, wenn Claude Code vor Änderungen und Shell-Befehlen fragt: Starte die Sitzung dafür wie im Video mit `claude --permission-mode manual`. Im Auto-Modus, mit dem du seit der ersten Lektion startest, wartest du sonst vielleicht vergeblich. Fertig, wenn eine neue Sitzung danach dasselbe Modell und dieselbe Stufe zeigt wie vorher. Bei Kundencode klärst du zuerst, ob der Verlauf über Remote Control auf den Servern von Anthropic liegen darf.
