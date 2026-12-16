// Wechselt zum Stand einer Lektion: npm run lektion -- 1.8
// Bricht bei ungesicherten Änderungen ab, legt sonst den Branch uebung-<nr> am Tag lektion-<nr> an,
// legt .env aus .env.example an, falls sie fehlt, und setzt die Beispieldaten zurück.
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const LEKTIONEN = Array.from({ length: 17 }, (_, index) => `1.${index + 1}`);
const DATENBANK = join("backend", "data", "nachbarstrom.db");

function git(args) {
  const result = spawnSync("git", args, { cwd: ROOT, encoding: "utf8" });
  if (result.error) abbrechen("Git ist nicht installiert oder nicht im PATH.");
  return { ok: result.status === 0, out: (result.stdout ?? "").trim(), err: (result.stderr ?? "").trim() };
}

function abbrechen(text) {
  console.error(`\n${text}\n`);
  process.exit(1);
}

const eingabe = (process.argv[2] ?? "").trim().replace(/^lektion-/, "");
if (!LEKTIONEN.includes(eingabe)) {
  abbrechen(
    `${eingabe ? `Lektion „${eingabe}“ gibt es nicht. ` : ""}So wechselst du zu einer Lektion:\n\n` +
      `  npm run lektion -- 1.8\n\nLektionen: ${LEKTIONEN.join(", ")}`,
  );
}

const tag = `lektion-${eingabe}`;
const branch = `uebung-${eingabe}`;

if (!git(["rev-parse", "--is-inside-work-tree"]).ok) abbrechen("Das ist kein Git-Repo. Klon das Kurs-Repo mit git clone.");
if (!git(["rev-parse", "-q", "--verify", `refs/tags/${tag}`]).ok) {
  abbrechen(`Der Stand ${tag} fehlt. Hol die Stände mit:\n\n  git fetch --tags`);
}

const offen = git(["-c", "core.quotePath=false", "status", "--porcelain", "--untracked-files=all"]).out;
if (offen) {
  const zeilen = offen.split("\n");
  const neu = zeilen.filter((zeile) => zeile.startsWith("??")).map((zeile) => zeile.slice(3));
  const aktuell = /^uebung-(1\.\d+)$/.exec(git(["branch", "--show-current"]).out)?.[1];
  abbrechen(
    "Abgebrochen: Es gibt ungesicherte Änderungen.\n\n" +
      zeilen.map((zeile) => `  ${zeile}`).join("\n") +
      "\n\nBehalten, also committen:\n\n  git add -A\n" +
      `  git commit -m "${aktuell ? `Übung ${aktuell}` : "Meine Übung"}"\n\n` +
      "Verwerfen:\n\n  git restore --staged --worktree .\n" +
      (neu.length > 0
        ? `\n  Neue Dateien nimmt git restore nicht weg: ${neu.join(", ")}\n  Lösch sie oder committe sie.\n`
        : "") +
      `\nDann noch einmal: npm run lektion -- ${eingabe}`,
  );
}

if (git(["rev-parse", "-q", "--verify", `refs/heads/${branch}`]).ok) {
  const eigene = Number(git(["rev-list", "--count", `${tag}..${branch}`]).out || "0");
  if (eigene > 0) {
    let sicherung = `${branch}-sicherung`;
    for (let nummer = 2; git(["rev-parse", "-q", "--verify", `refs/heads/${sicherung}`]).ok; nummer++) {
      sicherung = `${branch}-sicherung-${nummer}`;
    }
    const kopie = git(["branch", sicherung, branch]);
    if (!kopie.ok) abbrechen(`Konnte ${branch} nicht sichern: ${kopie.err}`);
    console.log(`Dein Branch ${branch} hatte ${eigene} eigene Commits. Sie bleiben im Branch ${sicherung} erhalten.`);
  }
}

const wechsel = git(["switch", "-C", branch, tag]);
if (!wechsel.ok) abbrechen(`Der Wechsel hat nicht geklappt:\n\n${wechsel.err}`);

const env = join(ROOT, ".env");
if (existsSync(env)) {
  console.log(".env ist schon da.");
} else {
  copyFileSync(join(ROOT, ".env.example"), env);
  console.log(".env aus .env.example angelegt, mit dem Testschlüssel des simulierten Zahlungsdienstes. Sie wird nicht eingecheckt.");
}

const reste = [DATENBANK, `${DATENBANK}-journal`, `${DATENBANK}-wal`, `${DATENBANK}-shm`].filter((datei) => existsSync(join(ROOT, datei)));
try {
  for (const datei of reste) rmSync(join(ROOT, datei));
  if (reste.length > 0) console.log("Beispieldaten zurückgesetzt: Das Backend legt sie beim nächsten Start neu an.");
} catch {
  console.log(`Die Beispieldaten sind noch geöffnet. Stopp npm run dev und lösch ${DATENBANK}, damit sie zu diesem Stand passen.`);
}

const aufgabe = join("uebungen", eingabe, "AUFGABE.md");
const text = existsSync(join(ROOT, aufgabe)) ? readFileSync(join(ROOT, aufgabe), "utf8") : "";
const titel = text.split(/\r?\n/)[0].replace(/^#\s*/, "");
// Zeigt die Aufgabe und „Fertig, wenn“ gleich im Terminal. Danach und Transfer stehen in der Datei.
function abschnitt(name) {
  const zeilen = text.split(/\r?\n/);
  const start = zeilen.findIndex((zeile) => zeile.trim() === `## ${name}`);
  if (start < 0) return "";
  const ende = zeilen.findIndex((zeile, index) => index > start && zeile.startsWith("## "));
  return zeilen.slice(start + 1, ende < 0 ? undefined : ende).join("\n").trim();
}
const pfad = aufgabe.split("\\").join("/");
console.log(`\nDu bist auf Branch ${branch}, Stand ${tag}.`);
if (!existsSync(join(ROOT, "node_modules"))) console.log("Einmal vorher: npm install");
if (titel) console.log(`\n${titel}`);
// Lange Aufgaben: je Schritt nur der erste Satz, damit das Terminal eine Übersicht zeigt und keine Textwand.
function ersterSatz(zeile) {
  const [, nummer, rest] = /^(\d+\.\s+)(.*)$/.exec(zeile) ?? [];
  if (!nummer) return null;
  const [, marke, danach] = /^\*\*(.+?)\*\*\s*(.*)$/.exec(rest) ?? [null, "", rest];
  const satz = /^(.+?[.?!])\s+(?=[A-ZÄÖÜ„])/.exec(danach)?.[1] ?? danach;
  return `${nummer}${marke ? `${marke} ` : ""}${satz}`;
}
const aufgabenText = abschnitt("Aufgabe");
const lang = aufgabenText.length > 900;
const gezeigt = lang ? aufgabenText.split(/\r?\n/).map(ersterSatz).filter(Boolean).join("\n") : aufgabenText;
if (gezeigt) console.log(`\n${gezeigt}${lang ? `\n\nDas ist die Kurzfassung. Die Schritte im Wortlaut stehen in ${pfad}.` : ""}`);
if (abschnitt("Fertig, wenn")) console.log(`\nFertig, wenn:\n${abschnitt("Fertig, wenn")}`);
console.log(`\nGanze Übung mit Transfer: ${pfad}\nPrüfen: /check ${eingabe} in Claude Code\n`);
