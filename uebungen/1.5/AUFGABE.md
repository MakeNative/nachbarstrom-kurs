# Übung 1.5: Sitzung und Kontextfenster

Stand: `npm run lektion -- 1.5` · Prüfen: `/check 1.5` in Claude Code

## Aufgabe

Die Aufgabe ist absichtlich lang, damit sich das Kontextfenster füllt.

1. Starte eine frische Sitzung und schau dir `/context` an. Es zeigt, wie das Kontextfenster belegt ist, nach Kategorien. Lies die Zeile für die Nachrichten des Gesprächs und notier dir die Tokens in dieser Zeile sofort, auf einem Zettel oder in einer Notiz außerhalb des Repos. Steht dort auch ein Anteil, nimm trotzdem die Tokens: Bei großem Kontextfenster bleibt der Anteil klein. Schritt 6 fragt danach, und Schritt 5 leert oder ersetzt den Verlauf. Schau auch, was die Zeile für den freien Platz zeigt.
2. Im Auftrag kommt NS-1 vor. Das ist ein Ticket dieses Repos, es liegt in `tickets/NS-1.md` und heißt: Adresse in der Liste „Wallboxen in der Nähe“ zeigen. In dieser Übung setzt du es nicht um. Es steht für die nächste Aufgabe, und an ihr triffst du die Entscheidung in Schritt 5. Dran kommt das Ticket ab Lektion 1.14. Gib diesen Auftrag:

   > Erklär mir nachbarstrom gründlich, bevor wir etwas ändern. Lies dafür jede Datei selbst, ohne Subagenten. Geh alle Dateien in backend/src/rules/ der Reihe nach durch: Welche Regel setzt jede um, in zwei Sätzen, und welchen Randfall prüft ihr Test? Danach dasselbe für die Seiten in frontend/src/pages/. Setz Ticket NS-1 noch nicht um: Sag Bescheid, wenn du fertig bist, und warte auf mein Okay.

   Ein Subagent ist ein Helfer, den Claude für eine Teilaufgabe mit eigenem Kontext startet. Was er liest, landet nicht in deinem Kontext, nur sein Ergebnis. Deshalb verlangt der Auftrag, dass Claude selbst liest, sonst füllt sich dein Kontext kaum. Mehr dazu in Modul 2.
3. Die Pause ist da, wenn Claude mit den Erklärungen fertig ist und auf dein Okay wartet. Läuft es anders, erkennst du den Fall so:
   - Claude fängt mit NS-1 an: Es ändert eine Datei oder legt eine neue an, statt zu erklären. Fragt Claude Code dich vorher um Erlaubnis, lehn ab. Läuft die Änderung schon, drück `Esc`, das hält Claude mitten in der Aktion an, und was bis dahin passiert ist, bleibt. Schau dann mit `git status`, was geändert ist. `git restore --staged --worktree .` nimmt die Änderungen an vorhandenen Dateien zurück. Neue Dateien nennt `git status` getrennt, die löschst du selbst. Danach machst du mit Schritt 4 weiter.
   - `/context` zeigt in Schritt 4 bei den Nachrichten kaum mehr Tokens als in Schritt 1: Claude hat wenig selbst gelesen. Gib noch diesen Auftrag, schau dir danach `/context` noch einmal an und notier die neuen Tokens:

     > Jetzt dasselbe für alle Dateien in backend/test/: Lies jede selbst, ohne Subagenten, und sag mir zu jeder, welchen Fall sie prüft. Setz NS-1 weiter nicht um.
4. Schau dir `/context` noch einmal an. Lies wieder die Zeile für die Nachrichten des Gesprächs und notier dir die Tokens sofort. Sind es kaum mehr als in Schritt 1, gib den zweiten Auftrag aus Schritt 3 und schau danach noch einmal.
5. Entscheide, womit du in die nächste Aufgabe NS-1 gehen würdest: `/compact` mit Fokus, zum Beispiel `/compact Behalte nur, was für NS-1 nötig ist`, oder `/clear`, damit NS-1 später einen eigenen Auftrag in einer leeren Sitzung bekommt. Führ den Befehl aus, den du gewählt hast. NS-1 setzt du danach nicht um.
6. Schreib selbst im Editor in `uebungen/1.5/entscheidung.md`, was `/context` in Schritt 1 und in Schritt 4 gezeigt hat, was du gewählt hast und warum. Nimm dafür deine Notizen: Nach `/clear` kennt Claude die Zahlen nicht mehr. Schreib dazu einen Satz, was beim Kompaktieren verloren gehen kann.

## Fertig, wenn

- du begründen kannst, warum du welches genommen hast, und weißt, was beim Kompaktieren verloren geht.

## Danach

Committe deine Übungsdateien (`git add -A`, dann `git commit -m "Übung 1.5"`) oder verwirf alles mit `git restore --staged --worktree .` und lösch neue Dateien. Sonst bricht der nächste Wechsel mit `npm run lektion` ab.

## Transfer ins eigene Repo

Achte bei deiner nächsten langen Aufgabe im eigenen Repo auf die Pause zwischen zwei Teilen. Schau `/context` an und entscheide bewusst zwischen `/compact` mit Fokus und `/clear`. Notier dir vorher, welche Kategorie in `/context` am größten ist. Fertig, wenn du die Wahl in einem Satz begründen kannst.
