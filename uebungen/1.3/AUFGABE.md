# Übung 1.3: Welcher Zugang für Kundencode?

Stand: `npm run lektion -- 1.3` · Prüfen: `/check 1.3` in Claude Code

## Aufgabe

1. Zeig in Claude Code mit `/status`, mit welchem Konto du angemeldet bist. Den Zugang für Schritt 4 kennst du aus Lektion 1.1: Es ist dein Abo (Pro, Max, Ultra, Team oder Enterprise) oder ein API-Schlüssel.
2. Sieh in den Einstellungen deines Kontos nach, ob deine Daten fürs Training genutzt werden dürfen: im Browser unter `claude.ai/settings/data-privacy-controls`, Schalter „Help Improve our AI models“. Mit einem Firmenzugang (Team, Enterprise oder API) gibt es kein Training mit deinem Code, außer die Organisation hat dem selbst zugestimmt, zum Beispiel über das Development Partner Program. Hat sie nicht zugestimmt, schreibst du in Schritt 4 „Training: aus“, sonst „Training: an“. Ob sie zugestimmt hat, weiß der Admin deiner Organisation.
3. Für dieses Übungsrepo gibt es keinen Kunden, hier ist die Antwort „ja“. Bei einem echten Kundenprojekt klärst du es mit dem Kunden; weißt du es nicht, ist die Antwort „ungeklärt“ (siehe Transfer).
4. Schreib eine Zeile in `uebungen/1.3/zugang.md`:

       Zugang: <dein Zugang> · Training: <an oder aus> · Kunde erlaubt KI-Anbieter: <ja, nein oder ungeklärt>

## Fertig, wenn

- die Zeile steht und bei „ungeklärt“ das Kundenrepo unberührt bleibt.

## Danach

Committe deine Übungsdateien (`git add -A`, dann `git commit -m "Übung 1.3"`) oder verwirf alles mit `git restore --staged --worktree .` und lösch neue Dateien. Sonst bricht der nächste Wechsel mit `npm run lektion` ab.

## Transfer ins eigene Repo

Schreib dieselbe Zeile für jedes Kundenrepo, an dem du arbeitest, in dessen README oder CLAUDE.md. Den Wert hinter „Kunde erlaubt KI-Anbieter“ nimmst du aus dem Kundenvertrag, wenn er eine KI-Klausel hat; sonst fragst du den Kunden. Steht in der Zeile „nein“ oder „ungeklärt“, öffnest du das Repo nicht mit Claude, bis es geklärt ist. `.claude/settings.json`, `CLAUDE.md` und Abnahmen kommen nur mit Einverständnis des Kunden in sein Repo, mehr dazu in den Lektionen 1.4, 1.7 und 1.12.
