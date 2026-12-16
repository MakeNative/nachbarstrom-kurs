# Entscheidung zu 1.5

`/context` in der frischen Sitzung: Die Kategorien zeigen fast nur, was vor der ersten Nachricht geladen wird, etwa Systemprompt, Werkzeuge und Skills. In der Zeile für die Nachrichten des Gesprächs stehen kaum Tokens, und die Zeile für den freien Platz zeigt viel.
`/context` nach den Erklärungen: In der Zeile für die Nachrichten stehen deutlich mehr Tokens als in der frischen Sitzung, denn jede gelesene Datei und jede Erklärung liegt jetzt im Gespräch. Voll ist das Fenster nicht, die Zeile für den freien Platz zeigt noch viel.

Gewählt: `/clear`, weil NS-1 nur die Liste in `frontend/src/pages/NearbyPage.tsx` und ihren Test braucht. Die Erklärungen der Regeln helfen dabei nicht, sie belegen nur Platz. NS-1 bekommt später einen eigenen kurzen Auftrag, in dieser Übung setze ich es nicht um.

`/compact` hätte ich genommen, wenn der nächste Schritt auf den Erklärungen aufbaut, zum Beispiel fehlende Randfälle nachtesten: `/compact Behalte je Regel die Randfälle, die noch kein Test prüft`.

Beim Kompaktieren kann trotz Fokus ein einzelnes Detail fehlen, zum Beispiel eine Fehlermeldung, ein Pfad oder eine Zahl, und was nur im Chat stand, ist danach weg. Nach `/clear` bleibt die alte Sitzung gespeichert, mit `/resume` käme ich wieder an sie heran.
