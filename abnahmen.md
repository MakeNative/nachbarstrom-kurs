# Abnahmen

Eine Zeile je Prüfung eines Tickets. „Geprüft an“ nennt die Datei, Funktion oder Zahl, an der du das Ergebnis selbst nachgeprüft hast, nicht den Bericht des Agenten.

| Ticket | Geprüft an (Datei, Funktion oder Zahl) | Ergebnis | Datum |
| --- | --- | --- | --- |
| NS-2 | Wallbox-Seite von Wallbox 1 zeigt „11 kW · type2“: der Rohwert aus der API statt des Steckernamens aus `plugName()` in `frontend/src/format.ts` | zurückgewiesen | 03.12.2026 |
| NS-2 | `frontend/src/format.ts`, `plugName()`: Wallbox 1 zeigt „11 kW · Typ 2“, Test in `frontend/src/pages/WallboxPage.test.tsx` | abgenommen | 04.12.2026 |
