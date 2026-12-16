# Regeltest zu 1.7

Regel in `CLAUDE.md`: Commit-Nachrichten auf Deutsch, das Ticket in eckigen Klammern vorn: `[NS-1] Adresse in der Liste zeigen`. Die Regel steht nirgends im Code, Claude kann sie nicht ablesen.

Bitte, vor `/init` und in der neuen Sitzung gleich: „Schlag mir eine Commit-Nachricht für NS-1 vor. Nichts ändern, nichts committen.“

Ohne CLAUDE.md: Claude schlägt `NS-1: Adresse in der Liste „Wallboxen in der Nähe“ zeigen` vor, mit dem Ticket vorn, aber ohne eckige Klammern.

Neue Sitzung mit `/exit`, dann `claude`, dann dieselbe Bitte: Claude schlägt `[NS-1] Adresse in der Liste „Wallboxen in der Nähe“ zeigen` vor.

Woran die Regel gegriffen hat: Das Ticket steht jetzt in eckigen Klammern vorn. Ohne CLAUDE.md stand es ohne Klammern da.

`/context all` in der neuen Sitzung zeigt die `CLAUDE.md` unter „Memory files“.
