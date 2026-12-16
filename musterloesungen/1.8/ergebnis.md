# Ergebnis zu 1.8

Der Preis je kWh steht in der Liste „Wallboxen in der Nähe“ jetzt rechts neben dem Titel: die Zahl groß, darunter klein „je kWh“. In der Faktenzeile steht er nicht mehr.

Geänderte Dateien:

- `frontend/src/pages/NearbyPage.tsx`: In `WallboxCard` stehen Titel und Preis in einer Zeile, ab Zeile 95. Aus der Faktenzeile ist der Preis entfernt.
- `frontend/src/styles.css`: Stile für die Zeile mit Titel und Preis, nur mit Farben und Schriften, die es im Projekt schon gibt (`--yellow`, `--ink`, `--muted`, `--serif`).
- `frontend/src/pages/NearbyPage.test.tsx`: Der Test erwartet den Preis beim Titel, mit „je kWh“ dahinter, und keinen Preis mehr in der Faktenzeile.

Prüfung: `npm test -w frontend` und `npm run typecheck` sind grün.

Gelb ist die Zahl nur in der dunklen Ansicht, wie im Bild. In der hellen Ansicht steht sie in der normalen Textfarbe, weil das Gelb des Projekts auf der weißen Karte kaum lesbar wäre (Kontrast rechnerisch etwa 1,4 : 1).

Was ich nicht sicher weiß: Das Bild zeigt nur die dunkle Ansicht. Wie das Design die helle Ansicht haben will, weiß ich nicht.
