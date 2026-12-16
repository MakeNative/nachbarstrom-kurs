# API von nachbarstrom

Das Backend läuft auf http://localhost:3001. Im Frontend leitet Vite alle Anfragen an `/api` dorthin weiter. Alle Endpunkte nehmen und liefern JSON.

## Konventionen

- **Zeiten** sind ISO-8601-Zeitpunkte mit `Z` oder einem Offset, zum Beispiel `2027-01-11T09:00:00+01:00`. Eine Zeit ohne Offset ist `invalid_input`. Die API speichert und liefert Zeiten in UTC im Format von `toISOString`, zum Beispiel `2027-01-11T08:00:00.000Z`.
- **Ortszeit** ist immer `Europe/Berlin`. Ein Datum (`date`) ist ein Kalendertag in Ortszeit im Format `YYYY-MM-DD`. Die Verfügbarkeit einer Wallbox steht in Ortszeit als `HH:MM`, mit `weekday` 1 (Montag) bis 7 (Sonntag).
- **Viertelstunden:** Start und Ende von Buchungen und Sperrzeiten liegen auf :00, :15, :30 oder :45, mit null Sekunden und Millisekunden.
- **Zeitfenster sind halboffen:** Der Endzeitpunkt gehört nicht mehr zum Fenster. Eine Buchung bis 18:00 lässt 18:00 für die nächste frei.
- **Geld** ist immer eine ganze Zahl in Cent: `pricePerKwhCents: 39` sind 0,39 € je kWh. Jede Rundung auf ganze Cent rundet ab ,5 auf.
- **kWh** sind Zahlen mit höchstens drei Nachkommastellen.
- **ids** sind ganze Zahlen.
- **Reihenfolge der Prüfungen:** zuerst Body und Query (`400 invalid_input`), dann die id im Pfad (`404 not_found`), dann die Regeln in der Reihenfolge, die der Endpunkt nennt. Die erste fehlgeschlagene Prüfung antwortet.
- Ein leeres Ergebnis ist `200` mit `[]`.
- Es gibt keine Anmeldung: Die API prüft nicht, wer eine Aktion auslöst.

## Fehler

Jeder Fehler hat diesen Body:

```json
{ "error": "overlap", "message": "The time window overlaps an active booking." }
```

`error` ist der Code. `message` ist ein englischer Satz für Entwickler. Die Oberfläche zeigt `message` nie, sondern übersetzt den Code in einen deutschen Satz.

| Status | Code | Bedeutung |
| --- | --- | --- |
| 400 | `invalid_input` | Felder fehlen oder sind falsch: kaputtes JSON, falscher Typ, Zahl außerhalb des Bereichs, kWh mit mehr als drei Nachkommastellen, Zeit ohne Offset, kein echtes Datum, unbekannte Person oder Wallbox in Body oder Query, Person mit falscher Rolle, Zeiten beim Abschluss, die nicht passen |
| 400 | `end_before_start` | Das Ende liegt nicht nach dem Start (Buchung oder Sperrzeit) |
| 400 | `not_quarter_hour` | Start oder Ende liegt nicht auf einer Viertelstunde (Buchung oder Sperrzeit) |
| 400 | `invalid_duration` | Die Buchung ist kürzer als 30 Minuten oder länger als 8 Stunden |
| 400 | `start_in_past` | Der Start liegt nicht in der Zukunft (Buchung oder Sperrzeit) |
| 404 | `not_found` | Unbekannte oder ungültige id im Pfad, unbekannte Route |
| 409 | `outside_availability` | Die Buchung liegt nicht vollständig in einem Verfügbarkeitsfenster |
| 409 | `blocked` | Die Buchung überschneidet eine Sperrzeit |
| 409 | `overlap` | Die Buchung oder Sperrzeit überschneidet eine aktive Buchung |
| 409 | `already_started` | Die Buchung hat schon begonnen und lässt sich nicht mehr stornieren |
| 409 | `not_booked` | Die Buchung ist schon storniert oder abgeschlossen |
| 500 | `internal` | Unerwarteter Fehler; das Backend schreibt ihn ins Log |

Aktiv sind Buchungen mit `status` `booked` oder `completed`. Stornierte Buchungen zählen bei keiner Prüfung.

## Endpunkte

### GET /api/health

Prüft, ob das Backend läuft.

Antwort `200`:

```json
{ "ok": true }
```

### GET /api/people

Alle Personen, nach id sortiert. `role` ist `host` (Gastgeber) oder `driver` (Fahrer).

Antwort `200`, hier gekürzt:

```json
[
  { "id": 1, "name": "Anna Becker", "role": "host" },
  { "id": 4, "name": "Lena Hoffmann", "role": "driver" }
]
```

### GET /api/wallboxes?lat=&lng=&radiusKm=

Wallboxen im Umkreis um einen Punkt, nach Entfernung sortiert, bei gleicher Entfernung nach id.

- `lat`: Pflicht, −90 bis 90
- `lng`: Pflicht, −180 bis 180
- `radiusKm`: optional, größer als 0, Standard 10. Eine Wallbox genau auf dem Rand gehört dazu.

`distanceKm` ist die Entfernung per Haversine mit 6371 km Erdradius, ungerundet. Erst die Oberfläche rundet auf eine Nachkommastelle.

`hostName`, `description` und `availability` sind dieselben wie in `GET /api/wallboxes/:id`; `availability` ist nach `weekday` und dann `start` sortiert und `[]`, wenn die Wallbox keine Fenster hat.

Antwort `200`, hier gekürzt:

```json
[
  {
    "id": 1,
    "title": "Wallbox am Marktplatz",
    "address": "Marktgasse 3, Lindenau",
    "powerKw": 11,
    "plug": "type2",
    "pricePerKwhCents": 39,
    "idleFeePerMinuteCents": 5,
    "distanceKm": 0.30027283175284053,
    "hostName": "Anna Becker",
    "description": "Die Wallbox hängt im Hof hinter der Bäckerei. Einfahrt über die Marktgasse, bitte im Schritttempo.",
    "availability": [
      { "weekday": 1, "start": "08:00", "end": "18:00" },
      { "weekday": 2, "start": "08:00", "end": "18:00" },
      { "weekday": 3, "start": "08:00", "end": "18:00" },
      { "weekday": 4, "start": "08:00", "end": "18:00" },
      { "weekday": 5, "start": "08:00", "end": "18:00" },
      { "weekday": 6, "start": "10:00", "end": "14:00" }
    ]
  }
]
```

Fehler: `400 invalid_input`.

### GET /api/wallboxes/:id?date=YYYY-MM-DD

Eine Wallbox mit ihrer Verfügbarkeit und dem Tag `date`. Ohne `date` gilt heute in Ortszeit. Vergangene Tage sind erlaubt.

- `availability`: die Fenster je Wochentag, nach `weekday` und dann `start` sortiert
- `day.start` und `day.end`: Mitternacht des Tages und des nächsten Tages in Ortszeit, als UTC. Ein Tag hat 23 Stunden beim Wechsel auf die Sommerzeit und 25 beim Wechsel zurück.
- `day.windows`: die Fenster dieses Wochentags als Zeitpunkte des Tages
- `day.busy`: aktive Buchungen (`kind: "booking"`) und Sperrzeiten (`kind: "block"`), die sich mit dem Tag überschneiden, auf den Tag zugeschnitten, nach `start` sortiert. Jeder Eintrag hat nur `start`, `end` und `kind`, also keine Namen oder ids von Fahrern.
- `day.free`: die Fenster ohne `busy` und ohne die Vergangenheit. Freie Zeit beginnt frühestens an der ersten Viertelstunde nach jetzt.

Antwort `200`:

```json
{
  "id": 1,
  "hostId": 1,
  "hostName": "Anna Becker",
  "title": "Wallbox am Marktplatz",
  "description": "Die Wallbox hängt im Hof hinter der Bäckerei. Einfahrt über die Marktgasse, bitte im Schritttempo.",
  "address": "Marktgasse 3, Lindenau",
  "powerKw": 11,
  "plug": "type2",
  "pricePerKwhCents": 39,
  "idleFeePerMinuteCents": 5,
  "availability": [
    { "weekday": 1, "start": "08:00", "end": "18:00" },
    { "weekday": 2, "start": "08:00", "end": "18:00" },
    { "weekday": 3, "start": "08:00", "end": "18:00" },
    { "weekday": 4, "start": "08:00", "end": "18:00" },
    { "weekday": 5, "start": "08:00", "end": "18:00" },
    { "weekday": 6, "start": "10:00", "end": "14:00" }
  ],
  "day": {
    "date": "2027-01-11",
    "start": "2027-01-10T23:00:00.000Z",
    "end": "2027-01-11T23:00:00.000Z",
    "windows": [{ "start": "2027-01-11T07:00:00.000Z", "end": "2027-01-11T17:00:00.000Z" }],
    "busy": [
      { "start": "2027-01-11T08:00:00.000Z", "end": "2027-01-11T10:00:00.000Z", "kind": "booking" },
      { "start": "2027-01-11T10:00:00.000Z", "end": "2027-01-11T11:30:00.000Z", "kind": "booking" },
      { "start": "2027-01-11T13:00:00.000Z", "end": "2027-01-11T15:00:00.000Z", "kind": "block" }
    ],
    "free": [
      { "start": "2027-01-11T07:00:00.000Z", "end": "2027-01-11T08:00:00.000Z" },
      { "start": "2027-01-11T11:30:00.000Z", "end": "2027-01-11T13:00:00.000Z" },
      { "start": "2027-01-11T15:00:00.000Z", "end": "2027-01-11T17:00:00.000Z" }
    ]
  }
}
```

Fehler: `400 invalid_input` (`date` ist kein echtes `YYYY-MM-DD`), dann `404 not_found`.

### POST /api/bookings

Legt eine Buchung an und berechnet die Preisvorschau: geschätzte kWh × Preis je kWh, auf ganze Cent gerundet.

Body:

```json
{
  "wallboxId": 1,
  "driverId": 4,
  "start": "2027-01-11T16:00:00+01:00",
  "end": "2027-01-11T18:00:00+01:00",
  "estimatedKwh": 20
}
```

- `driverId` muss eine Person mit `role` `driver` sein.
- `estimatedKwh`: größer als 0 und höchstens 200
- Dauer 30 Minuten bis 8 Stunden, Start nach jetzt
- Die Buchung muss vollständig in einem Verfügbarkeitsfenster des Starttags liegen (Ortszeit) und darf keine Sperrzeit und keine aktive Buchung derselben Wallbox überschneiden.

Antwort `201`, die Buchung:

```json
{
  "id": 8,
  "wallboxId": 1,
  "driverId": 4,
  "start": "2027-01-11T15:00:00.000Z",
  "end": "2027-01-11T17:00:00.000Z",
  "estimatedKwh": 20,
  "status": "booked",
  "pricePreviewCents": 780,
  "cancelledAt": null,
  "cancellationFeeCents": null,
  "completion": null
}
```

Fehler: `400 invalid_input` (auch bei unbekannter `wallboxId` oder `driverId` und bei einem Gastgeber als `driverId`), dann `400 end_before_start`, `not_quarter_hour`, `invalid_duration`, `start_in_past`, dann `409 outside_availability`, `blocked`, `overlap`.

### GET /api/bookings?driverId=

Alle Buchungen eines Fahrers in jedem Status, nach `start` und dann id sortiert, jede mit `wallboxTitle`.

Antwort `200`, hier gekürzt:

```json
[
  {
    "id": 5,
    "wallboxId": 1,
    "driverId": 5,
    "start": "2027-01-11T10:00:00.000Z",
    "end": "2027-01-11T11:30:00.000Z",
    "estimatedKwh": 12.5,
    "status": "booked",
    "pricePreviewCents": 488,
    "cancelledAt": null,
    "cancellationFeeCents": null,
    "completion": null,
    "wallboxTitle": "Wallbox am Marktplatz"
  }
]
```

Fehler: `400 invalid_input` (`driverId` fehlt, ist unbekannt oder kein Fahrer).

### POST /api/bookings/:id/cancel

Storniert eine Buchung, ohne Body. Bis 2 Stunden vor dem Start ist das kostenlos, danach kostet es bis zum Start 50 % der Preisvorschau, gerundet. Ab dem Start geht kein Storno mehr.

Antwort `200`, die Buchung mit `status` `cancelled`, `cancelledAt` und `cancellationFeeCents`:

```json
{
  "id": 7,
  "wallboxId": 6,
  "driverId": 4,
  "start": "2027-01-16T09:00:00.000Z",
  "end": "2027-01-16T12:00:00.000Z",
  "estimatedKwh": 40,
  "status": "cancelled",
  "pricePreviewCents": 1520,
  "cancelledAt": "2027-01-04T09:00:00.000Z",
  "cancellationFeeCents": 0,
  "completion": null
}
```

Fehler: `404 not_found`, dann `409 not_booked`, dann `409 already_started`.

### POST /api/bookings/:id/complete

Schließt eine Buchung ab. In dieser Simulation meldet das die Wallbox; die Oberfläche hat dafür keinen Knopf.

Body:

```json
{
  "chargedKwh": 5,
  "chargeEndedAt": "2027-01-11T09:50:00.000Z",
  "unpluggedAt": "2027-01-11T10:32:00.000Z"
}
```

- `chargedKwh`: 0 bis 200
- `chargeEndedAt` liegt nicht vor dem Start der Buchung, `unpluggedAt` nicht vor `chargeEndedAt` und nicht nach jetzt. Beide dürfen nach dem Ende der Buchung liegen.

Die Beträge in `completion`:

- `chargingPriceCents` = geladene kWh × Preis je kWh, gerundet
- `standingMinutes`: Nach dem Ladeende gibt es 15 Minuten Kulanz, danach zählt jede angefangene Minute bis zum Abstecken.
- `standingFeeCents` = `standingMinutes` × Standgebühr je Minute
- `totalCents` = `chargingPriceCents` + `standingFeeCents`, das zahlt der Fahrer
- `platformFeeCents` = 15 % von `totalCents`, gerundet
- `payoutCents` = `totalCents` − `platformFeeCents`, das bekommt der Gastgeber

Antwort `200`, die Buchung mit `status` `completed`:

```json
{
  "id": 4,
  "wallboxId": 1,
  "driverId": 4,
  "start": "2027-01-11T08:00:00.000Z",
  "end": "2027-01-11T10:00:00.000Z",
  "estimatedKwh": 20,
  "status": "completed",
  "pricePreviewCents": 780,
  "cancelledAt": null,
  "cancellationFeeCents": null,
  "completion": {
    "chargedKwh": 5,
    "chargeEndedAt": "2027-01-11T09:50:00.000Z",
    "unpluggedAt": "2027-01-11T10:32:00.000Z",
    "standingMinutes": 27,
    "chargingPriceCents": 195,
    "standingFeeCents": 135,
    "platformFeeCents": 50,
    "payoutCents": 280,
    "totalCents": 330
  }
}
```

Fehler: `400 invalid_input` für den Body, dann `404 not_found`, dann `409 not_booked`, dann `400 invalid_input` für die Zeiten.

### GET /api/hosts/:id/wallboxes

Die Wallboxen eines Gastgebers, nach id sortiert, mit `pricePerKwhCents` für die Preis-Plakette. `blocks` enthält die Sperrzeiten, die nach jetzt enden, nach `start` sortiert.

Antwort `200`:

```json
[
  {
    "id": 1,
    "title": "Wallbox am Marktplatz",
    "address": "Marktgasse 3, Lindenau",
    "pricePerKwhCents": 39,
    "blocks": [
      { "id": 1, "wallboxId": 1, "start": "2027-01-11T13:00:00.000Z", "end": "2027-01-11T15:00:00.000Z" }
    ]
  },
  { "id": 2, "title": "Carport Lindenstraße", "address": "Lindenstraße 12, Lindenau", "pricePerKwhCents": 45, "blocks": [] }
]
```

Fehler: `404 not_found` (unbekannte id oder kein Gastgeber).

### GET /api/hosts/:id/bookings

Alle Buchungen an den Wallboxen eines Gastgebers in jedem Status, nach `start` und dann id sortiert, jede mit `wallboxTitle` und `driverName`.

Antwort `200`, hier gekürzt:

```json
[
  {
    "id": 5,
    "wallboxId": 1,
    "driverId": 5,
    "start": "2027-01-11T10:00:00.000Z",
    "end": "2027-01-11T11:30:00.000Z",
    "estimatedKwh": 12.5,
    "status": "booked",
    "pricePreviewCents": 488,
    "cancelledAt": null,
    "cancellationFeeCents": null,
    "completion": null,
    "wallboxTitle": "Wallbox am Marktplatz",
    "driverName": "Tobias Klein"
  }
]
```

Fehler: `404 not_found` (unbekannte id oder kein Gastgeber).

### POST /api/wallboxes/:id/blocks

Legt eine Sperrzeit an: Der Gastgeber blockt seine Wallbox für das eigene Auto. Eine Sperrzeit darf beliebig lang sein, über mehrere Tage gehen, außerhalb der Verfügbarkeit liegen und andere Sperrzeiten überschneiden, aber keine aktive Buchung.

Body:

```json
{ "start": "2027-01-12T18:00:00.000Z", "end": "2027-01-12T19:00:00.000Z" }
```

Antwort `201`, die Sperrzeit:

```json
{ "id": 4, "wallboxId": 2, "start": "2027-01-12T18:00:00.000Z", "end": "2027-01-12T19:00:00.000Z" }
```

Fehler: `400 invalid_input`, dann `404 not_found`, dann `400 end_before_start`, `not_quarter_hour`, `start_in_past`, dann `409 overlap`.

### DELETE /api/blocks/:id

Löscht eine Sperrzeit, auch eine, die schon begonnen hat oder vorbei ist.

Antwort `204` ohne Body.

Fehler: `404 not_found`.
