export const LOADING = "Lädt …";

export const LOAD_ERROR = "Die Daten konnten nicht geladen werden.";

export const UNKNOWN_WALLBOX = "Diese Wallbox gibt es nicht.";

const OTHER_ERROR = "Das hat nicht geklappt. Bitte versuch es noch einmal.";

const sentences = new Map([
  ["outside_availability", "Die Wallbox ist in diesem Zeitraum nicht verfügbar."],
  ["blocked", "Der Gastgeber hat die Wallbox in diesem Zeitraum gesperrt."],
  ["end_before_start", "Das Ende muss nach dem Start liegen."],
  ["not_quarter_hour", "Start und Ende müssen auf eine Viertelstunde fallen, zum Beispiel 09:00 oder 09:15."],
  ["invalid_duration", "Ein Ladefenster muss zwischen 30 Minuten und 8 Stunden lang sein."],
  ["start_in_past", "Der Start muss in der Zukunft liegen."],
  ["already_started", "Die Buchung hat schon begonnen und lässt sich nicht mehr stornieren."],
  ["not_booked", "Die Buchung ist schon storniert oder abgeschlossen."],
  ["invalid_input", "Bitte prüfe deine Eingaben."],
  ["no_connection", "Der Server ist nicht erreichbar."],
]);

const sentencesBySubject = {
  booking: new Map([
    ["overlap", "Dieses Zeitfenster überschneidet sich mit einer anderen Buchung."],
    ["not_found", "Diese Buchung gibt es nicht mehr."],
  ]),
  block: new Map([
    ["overlap", "Die Sperrzeit überschneidet sich mit einer Buchung."],
    ["not_found", "Diese Sperrzeit gibt es nicht mehr."],
  ]),
};

export function errorText(code: string, subject: "booking" | "block"): string {
  return sentencesBySubject[subject].get(code) ?? sentences.get(code) ?? OTHER_ERROR;
}
