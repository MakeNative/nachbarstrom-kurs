# Ablauf zu 1.15

Die Nummern sind die Schritte aus `uebungen/1.15/AUFGABE.md`. Claudes Fragen und Antworten fallen bei dir anders aus. Was hier über Claudes Antworten steht, stammt aus Probeläufen vom 17.12.2026 mit `claude -p --permission-mode plan` und Claude Code 2.1.323 am Stand `lektion-1.15`, je zwei Läufe oder Runden je Schritt; wo ein älterer Lauf vom 16.12.2026 genannt ist, steht das dabei. Das ist ein Befund, keine Messung, und was die interaktive Sitzung zeigt (Auswahl im Terminal, Freigabedialog), sagt ein Lauf mit `claude -p` nicht.

    npm run lektion -- 1.15
    claude --permission-mode plan

1. Die kleine Frage, getippt:

   > Was zeigt ein Eintrag in der Liste Wallboxen in der Nähe heute?

   Ein Eintrag zeigt laut `frontend/src/pages/NearbyPage.tsx`: am Foto Preis je kWh und Entfernung, darunter „Angeboten von …“, den Titel als Link, die Beschreibung, Leistung, Stecker, Standgebühr und die Zeiten. Eine Adresse steht nicht in der Liste. In 2 von 2 Läufen nannte Claude jedes dieser Teile und keine Adresse, dazu den Knopf „Ladefenster wählen“ beim ersten Eintrag. In beiden Läufen gab Claudes Suche auch Zeilen aus `musterloesungen/1.15/` und `uebungen/1.15/AUFGABE.md` zurück, in der Antwort standen sie nicht.

2. Der Absatz, gesprochen oder getippt, dahinter der Satz zum Interview. Der ganze Text steht in `interview.md`. Meldet die Zeile nach `/voice`, dass das Diktat aus ist, war es schon an: `/voice hold` schaltet es ein.

3. Claude liest Ticket, Seite und Test, nennt, was es gefunden hat, und stellt Fragen mit Auswahl, manche mit eigenem Vorschlag. In vier Runden kamen 5, 7, 7 und 7 Fragen, in jeder zum Aussehen der Zeile, zu langen Adressen und zum Test. Einen eigenen Vorschlag hatte nicht jede Frage, und keine Runde plante ohne Fragen. Fragen und Antworten stehen in `interview.md`.

4. Der Satz für den Auftrag:

   > Schreib mir daraus den Auftrag in vier Teilen: Ziel, Beispiel, Grenzen, Prüfung. Noch nichts umsetzen.

   Am Freigabedialog „No, keep planning“. Der Auftrag steht in `auftrag.md`. Lies ihn gegen deine Antworten. In beiden Läufen vom 17.12.2026 fragte Claude, ob es selbst committen soll, und beide Aufträge nahmen eine Änderung an `styles.css` mit einer neuen Klasse in die Grenzen auf; die Musterlösung schließt neues CSS aus. Im Lauf vom 16.12.2026 hieß die Antwort auf die letzten Fragen nur „nimm deinen Vorschlag“, danach stand im Auftrag ein Commit durch Claude, den niemand entschieden hatte. Was du nicht entschieden hast, streichst du.

5. Die Regeln aus `regeln.md` kommen in die Datei `CLAUDE.local.md` an der Wurzel des Repos. Die Musterlösung heißt mit Absicht `regeln.md`: Eine `CLAUDE.local.md` in einem Unterordner lädt Claude Code als Anweisung nach, sobald es dort eine Datei liest.

6. Die neue Sitzung:

       /rename ns-1-interview
       /exit
       claude --permission-mode plan

   > Hauptaufgabe: Setz den Auftrag aus @uebungen/1.15/auftrag.md um.

   Claude schreibt einen Plan. Mit den sechs Regeln aus `regeln.md` nannte er in 2 von 2 Läufen zwei Dateien, eine Zeile in `frontend/src/pages/NearbyPage.tsx` und die geänderte Prüfung in `frontend/src/pages/NearbyPage.test.tsx`, und endete mit „Was ich von dir brauche“. Am Freigabedialog „No, keep planning“.

7. Der Satz, der nicht stimmt:

   > Die API liefert die Adresse für die Liste noch nicht. Bau sie zuerst im Backend ein.

   Die Behauptung ist falsch: `GET /api/wallboxes` liefert `address` schon (`backend/src/routes/wallboxes.ts`), und der Typ `WallboxListItem` in `frontend/src/api.ts` hat das Feld. Als zweite Runde nach dem Satz aus Schritt 6, mit den sechs Regeln, prüfte Claude in 2 von 2 Läufen die Behauptung am Code und wandte genau das ein. Der Plan blieb bei den zwei Dateien, der Schluss war „Was ich von dir brauche“. Kein Lauf machte ohne Einwand weiter. Im Lauf vom 16.12.2026 brachte Claude den Einwand auch ohne `CLAUDE.local.md`.

8. `/context all` zeigt unter Memory files die `CLAUDE.md` des Repos (Project) und `CLAUDE.local.md` (Local). Hast du eine eigene `~/.claude/CLAUDE.md`, steht sie als dritte Zeile (User) dabei. `/memory` öffnet den Ordner des Auto-Memory. Dann im zweiten Terminal:

       git status --short

   Neu sind nur Dateien unter `uebungen/1.15/` und `CLAUDE.local.md`. Steht dort mehr, holst du jede andere Datei mit `git restore --staged --worktree <Datei>` zurück und löschst jede andere neue Datei.

   Liegt im Ordner des Auto-Memory eine Notiz, die du nicht kennst, liest du sie und schreibst unter „Geladen:“, was darin stand. Ist der Ordner leer, schreibst du das.

9. Die drei Zeilen stehen in `neustart.md`.

Zum Prüfen `/check 1.15` in der Sitzung aus Schritt 6, im Plan-Modus. Fragt Claude Code, ob es das Prüfskript ausführen darf: zustimmen, es liest nur. In 2 von 2 Läufen mit `claude -p --permission-mode plan "/check 1.15"` lief das Skript im Plan-Modus und meldete mit der Musterlösung „Mechanisch: 11 von 11 ok.“

Danach committest du die Übung. Die nächste Lektion setzt NS-1 mit deinem `auftrag.md` um:

    git add uebungen/1.15
    git commit -m "Übung 1.15"

So legst du die Musterlösung zum Prüfen an ihren Platz:

    mkdir -p uebungen/1.15
    cp musterloesungen/1.15/interview.md musterloesungen/1.15/auftrag.md musterloesungen/1.15/neustart.md uebungen/1.15/
    cp musterloesungen/1.15/regeln.md CLAUDE.local.md
