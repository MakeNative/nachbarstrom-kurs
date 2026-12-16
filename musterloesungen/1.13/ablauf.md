# Ablauf zu 1.13

1. Branch und Probe nachsehen, im zweiten Terminal:

       npm run lektion -- 1.13
       git branch --show-current
       npm test -w backend -- ueberschneidung

   `uebung-1.13`, die Testprobe ist rot.

2. Im ersten Terminal `claude`, Shift+Tab bis „plan mode on“ (kommt es nicht: `/exit`, dann `claude --permission-mode plan`), dann der Auftrag:

   > Setz NS-4 um (@tickets/NS-4.md).
   > Ziel: POST /api/bookings lehnt ein Fenster ab, das eine aktive Buchung derselben Wallbox überschneidet, mit 409 und dem Code overlap.
   > Beispiel: Gebucht ist Di 10:00–12:00. Dann gibt 11:00–13:00 einen 409. 16:00–18:00 und 18:00–20:00 gehen beide.
   > Grenzen: Prüfung in checkBookable (backend/src/rules/bookable.ts), Aufruf in backend/src/routes/bookings.ts, Tests in backend/test. Die Testprobe nicht ändern. Keine neuen Abhängigkeiten. Nicht committen, das mache ich.
   > Prüfung: npm test grün, auch backend/test/ueberschneidung.probe.test.ts. npm run typecheck grün.
   > Liste vor dem Plan deine Annahmen auf.

3. Jede Annahme prüfen: stimmt, falsch oder nachfragen, am Ticket, an `docs/api.md` und an der Testprobe. Bei „falsch“ oder „nachfragen“ am Freigabedialog „No, keep planning“ und die Korrektur oder die Frage, dann die Annahmen des neuen Plans prüfen. Vor der Freigabe im zweiten Terminal:

       git status

   Nichts geändert.

4. Am Freigabedialog „Yes, manually approve edits“ mit den Pfeiltasten wählen, Enter. An jeder Rückfrage lesen, was Claude ändern oder ausführen will, nur diese eine Aktion freigeben, nicht „Yes, and switch to auto mode“. Will Claude committen: „No“.
5. Selbst prüfen, im zweiten Terminal:

       npm test
       npm run typecheck
       npm run build

   Alle grün, die Testprobe eingeschlossen. In `backend/test/ueberschneidung.probe.test.ts` stehen 11:00–13:00 über 10:00–12:00 und 18:00–20:00 nach 16:00–18:00. `checkBookable` prüft wie `docs/api.md`: Verfügbarkeit, Sperrzeit, Überschneidung.

6. Die Gegenprobe:

       git stash push -- backend/src/rules/bookable.ts backend/src/routes/bookings.ts
       npm test -w backend
       git stash pop
       npm test -w backend

   Hätte Claude unter `backend/src` eine neue Datei angelegt: `git stash push --include-untracked -- <Dateien>`. Ohne den Fix sind neben der Probe auch die neuen Tests in `backend/test/bookings-create.test.ts` und `backend/test/rules/bookable.test.ts` rot, danach wieder grün.

7. Nachsehen, was geändert ist:

       git status
       git diff --stat

   Nur Dateien unter `backend/`, die Testprobe nicht darunter.

8. Selbst committen:

       git add backend
       git commit -m "[NS-4] Ladefenster dürfen sich nicht überschneiden"

9. Die Abnahmezeile aus `abnahmezeile.md` in `abnahmen.md` eintragen und committen:

       git add abnahmen.md
       git commit -m "[NS-4] Abnahme eingetragen"

10. In derselben Sitzung `/check 1.13`.

Der Unterschied zum Stand `lektion-1.13` steht in `korrektur.patch`.
