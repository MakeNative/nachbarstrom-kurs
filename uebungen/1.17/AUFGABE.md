# Übung 1.17: Skills und Plugins: fertige Abläufe benutzen

Stand: `npm run lektion -- 1.17` · Prüfen: `/check 1.17` in Claude Code

Der Stand ist die vollständige App. Du setzt in dieser Übung nichts um. Dein erster Skill macht aus einem vagen Wunsch einen Auftrag, und der Auftrag ist das Ergebnis.

Der Wunsch: „In Meine Buchungen finde ich meine nächste Ladung nicht.“ Gemeint ist die Seite „Meine Buchungen“ in `frontend/src/pages/BookingsPage.tsx`.

Hast du eines der Videos oder beide im Übungsrepo mitgemacht, gibt es den Ordner `task-brief` oder Dateien unter `uebungen/1.17/` schon, committet oder nicht. Fang die Übung trotzdem auf einem frischen Stand an: Beende Claude Code und führ `npm run lektion -- 1.17` noch einmal aus, auch wenn du schon auf diesem Stand bist. Gibt es Änderungen, die nicht committet sind, bricht das Skript ab und nennt dir die Befehle zum Committen oder Verwerfen. Danach führst du es noch einmal aus. Deine Commits aus dem Video bleiben in einem eigenen Branch erhalten, das Skript nennt seinen Namen, zum Beispiel `uebung-1.17-sicherung`. Hast du nach Teil 1 schon die Schritte 1 und 2 oder den Wahlteil gemacht und willst danach Teil 2 mitmachen, sind `uebungen/1.17/skills.md` und `uebungen/1.17/plugin.md` deine eigenen Antworten. Verwirf sie nicht: Committe vor dem Wechsel alles mit `git add -A` und `git commit -m "Übung 1.17"`. Nach `npm run lektion -- 1.17` holst du die zwei Dateien aus dem Sicherungsbranch zurück, mit dem Namen, den das Skript nennt: `git restore --source uebung-1.17-sicherung -- uebungen/1.17/skills.md uebungen/1.17/plugin.md`. Ohne Wahlteil lässt du `uebungen/1.17/plugin.md` in dem Befehl weg. Für den Wahlteil gilt dann: utils ist schon installiert und abgeschaltet. Statt Schritt 2 reicht `claude plugin enable utils` im Terminal, bevor du `claude` startest. Der Ordner `../utils-lesen` liegt auch schon da, den Klon in Schritt 1 lässt du weg.

## Aufgabe

Die Lektion hat zwei Videos, die Übung ist eine. Zu Teil 1 gehören im Pflichtteil die Schritte 1 und 2 und der Wahlteil. Zu Teil 2 gehören im Pflichtteil die Schritte 3 bis 8. `/check 1.17` läuft nach Teil 2.

### Pflichtteil

Hier installierst du nichts.

1. Öffne `.claude/skills/check/SKILL.md` im Editor. Das ist `/check`, das du seit der ersten Lektion aufrufst. Lies den Kopf zwischen den beiden Zeilen `---` und die Anleitung darunter.
2. Leg `uebungen/1.17/skills.md` an und beantworte drei Fragen. Schreib jeweils die Zeilen ab, auf die du dich stützt.
   - Frage 1: Welche Zeile im Kopf verhindert, dass Claude `/check` von selbst startet?
   - Frage 2: Zwei Zeilen im Kopf regeln die Werkzeuge. Welche gibt Werkzeuge ohne Rückfrage frei, und welche sperrt Werkzeuge? Schreib beide ganz ab.
   - Frage 3: Lies das Plugin utils, ohne es zu installieren. Im Browser: `github.com/MakeNative/utils`, dort die Datei `hooks/hooks.json`. Bei welchen Ereignissen startet das Plugin von selbst ein Skript? Nenn die Datei und die Ereignisse. Öffne danach eines der Skripte, die dort stehen, und schreib in einem Satz dazu, wann es etwas tut.
3. Leg deinen ersten eigenen Skill an: im Ordner `.claude/skills/` den Ordner `task-brief`, darin die Datei `SKILL.md`.
   - Der Kopf steht zwischen zwei Zeilen `---`. Er nennt `name: task-brief`, eine `description` in einem Satz und `disable-model-invocation: true`.
   - Darunter steht die Anleitung. Sie beginnt mit der Zeile `Eingabe: $ARGUMENTS`. An dieser Stelle steht beim Aufruf, was du hinter dem Namen des Skills tippst, in Schritt 5 also der Wunsch.
   - Danach kommen drei Schritte: lesen, was die Eingabe nennt, und nichts ändern. Höchstens drei Fragen stellen, was für Ziel, Beispiel, Grenzen und Prüfung noch fehlt. Den Auftrag in diesen vier Teilen ausgeben und nicht ausführen.
   - Gib dem Skill keine Werkzeuge frei. Er braucht keine Zeile `allowed-tools`.
   - Die Zeile `argument-hint` aus dem Video ist freiwillig. Sie ist der Hinweis, den das `/`-Menü hinter dem Namen des Skills zeigt.
4. Prüf die Datei im Terminal, bevor der Skill zum ersten Mal läuft. Der Befehl prüft, ob sich der Kopf der Skill-Dateien lesen lässt: `claude plugin validate .claude/skills --strict`. Die Ausgabe endet mit „Validation passed“. Kommt eine andere Meldung, lies sie: Sie nennt die Datei und was im Kopf nicht stimmt, zum Beispiel eine fehlende `description`. Richte den Kopf und prüf noch einmal, bis „Validation passed“ kommt.

Wenn Claude in Schritt 5 im Repo sucht, findet es auch die Übungsdateien des Kurses. Nennt Claude eine Datei unter `musterloesungen/` oder diese Aufgabe, `uebungen/1.17/AUFGABE.md`, oder zeigt die Ausgabe einer Suche oder eines Befehls Zeilen daraus, kommt das von dort. Öffne die Musterlösung jetzt nicht. Stützt Claude den Auftrag auf die Musterlösung, tipp: „Bau den Auftrag aus dem Code und aus meinen Antworten. Benutz nichts unter musterloesungen/.“

5. Starte `claude` und ruf den Skill mit dem vagen Wunsch auf: `/task-brief In Meine Buchungen finde ich meine nächste Ladung nicht.` Steht `/task-brief` nicht im `/`-Menü, tipp `/reload-skills`.
6. Beantworte die Fragen, die Claude stellt. Sie sind bei jedem Lauf etwas anders. Entscheide selbst, was „nächste Ladung“ heißt und wie die Liste danach aussehen soll. Nenn als Beispiel einen echten Fall aus den Beispieldaten: eine Fahrerin oder einen Fahrer mit den Wallboxen ihrer Buchungen. Die Einträge stehen in `frontend/src/test/sample-data.ts`. Fragt Claude nach deinen Antworten noch einmal, antworte kurz: „Höchstens drei Fragen auf einmal“ in der Anleitung lässt eine zweite Runde zu. Nennt Claude danach mehr Buchungen als du, hat es die Beispieldaten gelesen. Der Auftrag darf sie nennen. Gibt Claude gleich einen Auftrag aus, ohne zu fragen, denk daran: Die Anleitung im Skill ist eine Bitte. Tipp dann: „Stell mir erst deine Fragen.“ Beantworte sie, bevor du weitermachst.
7. Lass Claude den Auftrag in die Datei schreiben. Tipp: „Schreib den Auftrag unverändert nach uebungen/1.17/auftrag.md.“ Kommt eine Rückfrage, lies sie und erlaube diese eine Aktion. Im Auto-Modus kommt keine. Du kannst den Auftrag auch von Hand nach `uebungen/1.17/auftrag.md` kopieren. Setz ihn nicht um. Fängt Claude nach dem Auftrag trotzdem mit dem Umsetzen an, drück Esc und verwirf die Änderungen mit `git restore --staged --worktree .`. Der Befehl lässt neue Dateien liegen: `git status` zeigt, was Claude neu angelegt hat, zum Beispiel eine neue Testdatei. Lösch nur diese Dateien, nicht den Ordner `task-brief` und nicht deine Dateien unter `uebungen/1.17/`.
8. Sieh mit `git status` nach: Neu sind nur dein Skill und deine Dateien unter `uebungen/1.17/`, am Code ist nichts geändert. Ruf dann in Claude Code `/check 1.17` auf.

### Wahlteil, wenn du Plugins installieren darfst

`/utils:continue` braucht `bash` und `jq`. Prüf das vorher: `jq --version` zeigt eine Version.

1. Sieh dir das Paket an, bevor es aktiv ist: `git clone https://github.com/MakeNative/utils ../utils-lesen`, dann `claude --plugin-dir ../utils-lesen plugin details utils`. Der Ordner liegt mit Absicht neben dem Kursrepo, nicht darin.
2. Installier das Plugin in Claude Code: `/plugin marketplace add MakeNative/utils`, dann `/plugin install utils@utils`. Fehlen danach im `/`-Menü die Einträge `/utils:…`, tipp `/reload-plugins`.
3. Führ in einem zweiten Terminal im Übungsrepo `claude plugin details utils` aus. Claude Code bleibt im ersten Terminal offen. Schreib die drei Zahlen nach `uebungen/1.17/plugin.md`: Skills, Agents, Hooks. Die Zahlen hängen an der Fassung von utils. Es zählt, was dein Bildschirm zeigt.
4. Stell Claude eine Frage zum Projekt, zum Beispiel: „Welche Stelle im Backend sortiert die Buchungen eines Fahrers? Nenn Datei und Zeile. Nichts ändern.“ Tipp danach `/clear` und `/utils:continue`. Kommt dabei eine Rückfrage zu einem Bash-Befehl, lies den Befehl: Er startet ein Skript aus dem Plugin. Erlaube dann diese eine Aktion. Frag in der neuen Sitzung nach genau dieser Stelle. Schreib die Antwort mit der Nachrichtennummer nach `plugin.md`, zum Beispiel `#8`.
5. Entscheide, ob utils an bleibt. Ein Plugin ist ganz an oder ganz aus: Einen einzelnen Skill daraus kannst du nicht abschalten. Im zweiten Terminal schaltet `claude plugin disable utils` es ab, `claude plugin enable utils` wieder an. In Claude Code gilt die Änderung nach einem Neustart: `/exit`, dann `claude`. Danach sind die Einträge `/utils:…` im `/`-Menü weg oder wieder da. Schreib deine Entscheidung mit einem Grund nach `plugin.md`.

## Fertig, wenn

- `uebungen/1.17/skills.md` die drei Fragen beantwortet, mit den abgeschriebenen Zeilen und den Namen der Ereignisse.
- dein Skill einen Kopf mit `name: task-brief`, einer `description` und `disable-model-invocation: true` hat, sich keine Werkzeuge freigibt und `claude plugin validate .claude/skills --strict` „Validation passed“ meldet.
- die Anleitung deines Skills sagt, dass er fragt und nichts ändert, und die vier Teile nennt.
- `uebungen/1.17/auftrag.md` die vier Teile Ziel, Beispiel, Grenzen und Prüfung hat, eine Wallbox aus den Beispieldaten beim Namen nennt und als Prüfung einen Befehl oder einen Test.
- außer deinem Skill und deinen Dateien unter `uebungen/1.17/` nichts geändert ist. Der Auftrag ist also nicht umgesetzt.

Der Wahlteil zählt nur, wenn es `uebungen/1.17/plugin.md` gibt. Dann stehen dort die drei Zahlen, die Stelle mit Nachrichtennummer und deine Entscheidung mit Grund.

## Danach

Committe deine Übungsdateien (`git add -A`, dann `git commit -m "Übung 1.17"`) oder verwirf alles mit `git restore --staged --worktree .` und lösch neue Dateien. Sonst bricht der nächste Wechsel mit `npm run lektion` ab. Den Ordner `../utils-lesen` aus dem Wahlteil kannst du löschen.

## Transfer ins eigene Repo

Such in deiner Arbeit eine Schrittfolge, die bei dir wiederkommt, die du Claude also schon mehr als einmal von Hand erklärt hast. Leg dafür in deinem Repo einen Skill unter `.claude/skills/` an: ein Kopf, höchstens zehn Zeilen Anleitung. Lies außerdem vor dem nächsten fremden Plugin seine `hooks/hooks.json` und die Skripte, die dort stehen. Fertig, wenn dein Skill in `/skills` steht und du für ein Plugin sagen kannst, was es von selbst startet.
