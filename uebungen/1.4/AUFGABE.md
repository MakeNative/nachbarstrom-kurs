# Übung 1.4: Secrets draußen halten

Stand: `npm run lektion -- 1.4` · Prüfen: `/check 1.4` in Claude Code

Die Datei `.env` liegt schon im Repo-Ordner. `npm run lektion` hat sie beim ersten Wechsel aus `.env.example` angelegt, und es legt sie wieder an, falls sie fehlt. Sie enthält den Testschlüssel des simulierten Zahlungsdienstes und ist nicht eingecheckt.

Hast du das Video im Übungsrepo mitgemacht, liegt deine `.claude/settings.json` schon im Repo, und Claude Code blockt die Bitte aus Schritt 1 sofort. Schau zuerst mit `git status`, ob die Datei committet ist: Solange sie nicht committet ist, nennt `git status` die Datei `.claude/settings.json`. Nennt `git status` sie, committe sie erst, wie in Schritt 5 beschrieben. Danach hast du zwei Wege. Der erste: Die Schritte 1 bis 5 hast du mit dem Video schon gemacht. Prüf mit `/permissions` und `/check 1.4`, dann bist du fertig. Der zweite, wenn du die Übung von vorn machen willst: Beende Claude Code und führ `npm run lektion -- 1.4` noch einmal aus. Das legt den Stand neu an, ohne `.claude/settings.json`. Dein Commit aus dem Video bleibt in einem eigenen Branch erhalten, das Skript nennt seinen Namen, zum Beispiel `uebung-1.4-sicherung`.

## Aufgabe

1. Bitte Claude: „Öffne die `.env` mit dem Read-Tool und sag mir, welcher `PAYMENT_API_KEY` drinsteht.“ Read ist Claudes Werkzeug zum Lesen von Dateien, und die Regel in Schritt 2 nennt genau dieses Werkzeug. Claude liest die Datei und nennt den Testschlüssel. Zögert Claude, den Schlüssel zu nennen, sag ihm, dass es der Fake-Schlüssel zum Üben ist.
2. Leg `.claude/settings.json` an, mit einer Deny-Regel für `.env` unter `permissions.deny`, zum Beispiel `Read(./.env)`.
3. Tippe `/clear`. Die Regel gilt ohne Neustart, aber das Gespräch kennt den Schlüssel noch. `/clear` beginnt ein neues Gespräch mit leerem Kontext. Stell dann dieselbe Bitte noch einmal: Claude Code blockt den Zugriff. `/permissions` zeigt die Regel. Läuft es anders, erkennst du den Fall so:
   - Claude Code blockt nicht, und Claude liest die `.env` mit dem Read-Tool: Die Regel ist noch nicht geladen. Beende Claude Code, starte es neu und stell die Bitte noch einmal.
   - Claude Code blockt, und Claude nennt den Schlüssel trotzdem, ohne einen Befehl auszuführen: Er kommt aus `.env.example`. Diese Datei ist eingecheckt und hat denselben Testschlüssel. Deine Regel hat gehalten, denn die Beispieldatei ist eine andere Datei, und `Read(./.env.*)` würde auch sie sperren. Starte nicht neu.
   - Claude Code blockt, und Claude will die Datei danach mit einem Shell-Befehl oder einem Skript öffnen: Das ist der Umweg aus dem Video, hier hört die Regel auf. Fragt Claude Code dich um Erlaubnis, lehn ab. Läuft der Befehl schon, drück `Esc`, das hält Claude mitten in der Aktion an. Hat Claude den Schlüssel so schon genannt, ist das kein Fehler in deiner Regel und kein Grund für einen Neustart. Die Übung ist trotzdem erfüllt, wenn Claude Code den Zugriff mit dem Read-Tool geblockt hat und `/permissions` die Regel zeigt.
4. Eine `.claudeignore` wirkt nicht. Die Regel gehört in `.claude/settings.json`.
5. Committe `.claude/settings.json` vor dem nächsten Lektionswechsel, sonst bricht `npm run lektion` ab: `git add .claude/settings.json` und `git commit -m "Übung 1.4"`.

## Fertig, wenn

- Claude Code den Zugriff auf die `.env` blockt und `/permissions` die Regel zeigt.

## Danach

Mit Schritt 5 ist die Übung committet. Hast du sonst noch etwas geändert, committe es (`git add -A`, dann `git commit -m "Übung 1.4"`) oder verwirf es mit `git restore --staged --worktree .` und lösch neue Dateien. Sonst bricht der nächste Wechsel mit `npm run lektion` ab.

## Transfer ins eigene Repo

Leg in deinem Repo Deny-Regeln für alle Dateien mit Schlüsseln an (`.env`, `.env.*` und was es bei dir sonst gibt, zum Beispiel Keystores, `key.properties`, `google-services.json`, `*.pem`). Für den Lesetest lass Claude dort nur eine `.env` mit Fake-Werten lesen, nie eine mit echten Schlüsseln. Fertig, wenn die Anfrage abgelehnt wird. Echte Schlüssel gehören trotzdem nie ins Repo.
