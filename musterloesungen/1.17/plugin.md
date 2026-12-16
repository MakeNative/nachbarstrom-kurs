# Notizen zum Wahlteil 1.17

Stand: utils 0.11.0, der öffentliche Stand vom 17.12.2026, abgelesen mit Claude Code 2.1.323. Mit einer anderen Fassung sind die Zahlen anders. Es zählt, was dein Bildschirm zeigt.

- `claude plugin details utils` zeigt 9 Skills, 3 Agents und 3 Hooks. Unter „Always-on“ steht, wie viele Tokens in jeder Sitzung dazukommen. Die Zahl ist eine Schätzung und hängt am Konto: Am 17.12.2026 zeigte derselbe Befehl mit derselben Fassung angemeldet rund 2.969, in einem leeren, nicht angemeldeten Konto rund 1.522.
- Die Stelle aus der alten Sitzung, über `/utils:continue` geholt: `backend/src/db.ts`, Funktion `bookingsOfDriver`, sortiert mit `ORDER BY starts_at, bookings.id`. Die neue Sitzung hat sie wörtlich zitiert und die Nachricht #8 genannt.
- utils bleibt bei mir an, weil ich `/utils:continue` weiter benutze und sich ein einzelner Skill aus einem Plugin nicht abschalten lässt. Der Preis sind die Tokens in jeder Sitzung. Brauche ich es nicht mehr, schalte ich es mit `claude plugin disable utils` ab.
