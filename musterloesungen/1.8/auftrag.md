# Auftrag zu NS-3: Der Preis fällt in der Liste nicht auf

Material: @tickets/NS-3.md und der Entwurf aus dem Design als Bild: ~/Downloads/nachbarstrom-entwurf.png. Lies beide, bevor du anfängst.

**Ziel:** In der Liste „Wallboxen in der Nähe“ soll der Preis je kWh beim Überfliegen sofort auffallen. Heute steht er klein in der Faktenzeile.

**Beispiel:** Das Bild zeigt, wie die Karten aussehen sollen. Der Preis steht rechts neben dem Titel: die Zahl groß und gelb, darunter klein „je kWh“.

**Grenzen:** Nur die Karte in der Liste ändern. Keine neuen Farben: Nimm die Farben und Schriften, die es im Projekt schon gibt. Die Wallbox-Seite und die anderen Seiten bleiben, wie sie sind. Wenn du etwas nicht sicher weißt, sag ausdrücklich, dass du es nicht weißt, statt zu raten.

**Prüfung:** Der Preis steht rechts neben dem Titel und nicht mehr in der Faktenzeile. `npm test -w frontend` und `npm run typecheck` sind grün. Nenn die Dateien, die du geändert hast.
