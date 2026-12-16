# Auftrag zu NS-1: Adresse in der Liste „Wallboxen in der Nähe“

Material: @tickets/NS-1.md

**Ziel:** Jeder Eintrag der Liste „Wallboxen in der Nähe“ zeigt die Adresse der Wallbox, damit Fahrer sehen, wo sie steht, bevor sie die Seite der Wallbox öffnen.

**Beispiel:** Der erste Eintrag zeigt unter dem Titel „Wallbox am Marktplatz“ die Zeile „Marktgasse 3, Lindenau“, grau wie die Beschreibung, die darunter steht. Eine lange Adresse bricht in die nächste Zeile um.

**Grenzen:** Nur frontend/src/pages/NearbyPage.tsx und frontend/src/pages/NearbyPage.test.tsx ändern. Keine neuen Abhängigkeiten, kein neues CSS. Die Adresse wird nicht gekürzt und ist kein Link. Nicht committen, das mache ich.

**Prüfung:** Ein Test in frontend/src/pages/NearbyPage.test.tsx prüft „Marktgasse 3, Lindenau“ im ersten Eintrag. Die Prüfung, dass keine Adresse in der Liste steht, fällt weg. npm test -w frontend und npm run typecheck sind grün.
