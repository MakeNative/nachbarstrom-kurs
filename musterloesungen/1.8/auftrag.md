# Auftrag zu NS-3: Die Preisvorschau stimmt nicht

Material: @tickets/NS-3.md @logs/preisvorschau.log

**Ziel:** Die Preisvorschau rechnet geschätzte kWh × Preis je kWh und rundet auf ganze Cent, ab ,5 auf. Finde, warum sie im Fall aus dem Log davon abweicht, und korrigier die Ursache.

**Beispiel:** Im Log hat Buchung 1187 an Wallbox 1 eine Vorschau von 487 ct. Abgerechnet wurden für dieselben 12,5 kWh 488 ct. 12,5 kWh × 39 ct sind 487,5 ct, also 488 ct oder 4,88 €.

**Grenzen:** Nur die Funktion ändern, die die Vorschau berechnet. Formular und API nutzen dieselbe. Keine anderen Regeln, nichts umbenennen, keine neuen Abhängigkeiten. Geld bleibt in Cent. Wenn du etwas nicht sicher weißt, sag ausdrücklich, dass du es nicht weißt, statt zu raten.

**Prüfung:** Ein Test für 12,5 kWh × 39 ct = 488 ct, einer für 8,7 kWh × 45 ct = 391,5 ct, also 392 ct, und einer für einen Fall unter ,5, der abgerundet wird. `npm test` und `npm run typecheck` sind grün. Nenn Datei und Zeile der Ursache.
