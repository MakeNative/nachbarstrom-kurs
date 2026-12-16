// Prüft das Mechanische einer Übung aus Modul 1: node .claude/skills/check/check.mjs 1.8
// Liest nur: Dateien, git, Tests. Ändert keine Datei im Repo.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const WINDOWS = process.platform === "win32";

// ---------- Helfer ----------

function lies(pfad) {
  const datei = join(ROOT, pfad);
  if (!existsSync(datei) || !statSync(datei).isFile()) return null;
  return readFileSync(datei, "utf8").replace(/\r\n/g, "\n").replace(/\u00a0/g, " ");
}

function starte(befehl, args, { shell = false, env = {}, timeout = 300000 } = {}) {
  const ergebnis = spawnSync(befehl, args, {
    cwd: ROOT,
    encoding: "utf8",
    shell,
    timeout,
    env: { ...process.env, ...env },
  });
  return {
    ok: ergebnis.status === 0,
    fehlt: Boolean(ergebnis.error),
    out: `${ergebnis.stdout ?? ""}${ergebnis.stderr ?? ""}`,
    stdout: ergebnis.stdout ?? "",
  };
}

const git = (...args) => starte("git", ["-c", "core.quotePath=false", ...args]);
const npm = (...args) => starte("npm", args, { shell: WINDOWS });

function geaenderteDateien() {
  return git("status", "--porcelain", "--untracked-files=all")
    .stdout.split("\n")
    .filter(Boolean)
    .map((zeile) => zeile.slice(3).split(" -> ").pop().replace(/^"|"$/g, ""));
}

function ausserhalb(erlaubt) {
  return geaenderteDateien().filter((pfad) => !erlaubt.some((anfang) => pfad.startsWith(anfang)));
}

function tagDatei(tag, pfad) {
  const ergebnis = git("show", `${tag}:${pfad}`);
  return ergebnis.ok ? ergebnis.stdout.replace(/\r\n/g, "\n") : null;
}

function neueZeilen(pfad, tag) {
  const jetzt = lies(pfad);
  if (jetzt === null) return [];
  const vorher = new Set((tagDatei(tag, pfad) ?? "").split("\n").map((zeile) => zeile.trim()));
  return jetzt
    .split("\n")
    .map((zeile) => zeile.trim())
    .filter((zeile) => zeile && !vorher.has(zeile));
}

function woerter(text) {
  return (text.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) ?? []).length;
}

function pfadeIn(text) {
  const kandidaten = text.match(/[\w.@-]+(?:\/[\w.@-]+)+|\b[\w-]+\.(?:json|md|ts|tsx|mjs|js|log|example)\b/g) ?? [];
  return [...new Set(kandidaten.map((pfad) => pfad.replace(/^\.\//, "").replace(/[.:,;]+$/, "")))];
}

function echteDateien(text) {
  return pfadeIn(text).filter((pfad) => existsSync(join(ROOT, pfad)) && !pfad.startsWith("uebungen/") && !pfad.startsWith("musterloesungen/"));
}

function listenpunkte(text) {
  return text.split("\n").filter((zeile) => /^\s*(?:[-*+]|\d+[.)])\s+\S/.test(zeile));
}

// Führt ein kleines TypeScript-Stück mit tsx aus und gibt die letzte JSON-Zeile zurück.
function tsx(code) {
  const ergebnis = starte(process.execPath, ["--no-warnings", "--import", "tsx", "--input-type=module", "-e", code], {
    timeout: 60000,
  });
  const zeile = ergebnis.stdout.trim().split("\n").pop() ?? "";
  try {
    return { ok: ergebnis.ok, wert: JSON.parse(zeile) };
  } catch {
    return { ok: false, wert: null, out: ergebnis.out };
  }
}

const APP_MIT_UHR = `
import { DatabaseSync } from "node:sqlite";
import { createApp } from "./backend/src/app.ts";
let now = "2027-01-04T09:00:00.000Z";
const log = console.log;
console.log = () => {};
const app = createApp({ db: new DatabaseSync(":memory:"), clock: { now: () => now }, env: { PAYMENT_API_KEY: "sk_test_check" } });
async function post(path, body) {
  const res = await app.request(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  return { status: res.status, body: await res.json() };
}
`;

function standgebuehrBuchung4() {
  return tsx(`${APP_MIT_UHR}
now = "2027-01-11T10:45:00.000Z";
const res = await post("/api/bookings/4/complete", { chargedKwh: 5, chargingEndedAt: "2027-01-11T09:50:00.000Z", unpluggedAt: "2027-01-11T10:32:00.000Z" });
log(JSON.stringify({ status: res.status, idleMinutes: res.body.completion?.idleMinutes, idleFeeCents: res.body.completion?.idleFeeCents }));
`);
}

function testLauf(...workspaces) {
  const args = workspaces.length > 0 ? ["test", ...workspaces.flatMap((name) => ["-w", name])] : ["test"];
  const ergebnis = npm(...args);
  const zusammenfassung = ergebnis.out
    .split("\n")
    .filter((zeile) => /Test Files|Tests\s|FAIL/.test(zeile))
    .slice(-6)
    .map((zeile) => zeile.trim());
  return { ok: ergebnis.ok, info: zusammenfassung.join(" · ") };
}

function zeileMitStelle(zeile) {
  const spalten = zeile.split("|").map((spalte) => spalte.trim());
  const geprueft = spalten[2] ?? "";
  return /\.\w{1,4}\b|\w+\(\)?|\d/.test(geprueft);
}

function abnahmeZeile(tag, ticket) {
  const zeilen = neueZeilen("abnahmen.md", tag).filter((zeile) => zeile.startsWith("|") && zeile.includes(ticket));
  if (zeilen.length === 0) return { ok: false, info: `keine neue Zeile für ${ticket} in abnahmen.md` };
  return zeilen.some(zeileMitStelle)
    ? { ok: true }
    : { ok: false, info: "die Spalte „Geprüft an“ nennt keine Datei, Funktion oder Zahl" };
}

function claudeMcp() {
  const ergebnis = starte("claude", ["mcp", "get", "ticketkiste"], { shell: WINDOWS, timeout: 60000 });
  if (ergebnis.fehlt) return { ok: false, info: "der Befehl claude ist nicht zu finden" };
  if (!ergebnis.ok) return { ok: false, info: "noch nicht angebunden: claude mcp add ticketkiste -- node tools/ticketkiste/server.mjs" };
  return /connected/i.test(ergebnis.out) && !/failed|not connected/i.test(ergebnis.out)
    ? { ok: true }
    : { ok: false, info: "angebunden, aber nicht verbunden. Startet node tools/ticketkiste/server.mjs ohne Fehler?" };
}

function posixPfad(pfad) {
  const posix = pfad.split("\\").join("/");
  return /^[A-Za-z]:\//.test(posix) ? `/${posix[0].toLowerCase()}${posix.slice(2)}` : posix;
}

function globRegex(muster) {
  let regex = "";
  for (let i = 0; i < muster.length; i++) {
    const zeichen = muster[i];
    if (zeichen === "*" && muster[i + 1] === "*") {
      regex += muster[i + 2] === "/" ? "(?:.*/)?" : ".*";
      i += muster[i + 2] === "/" ? 2 : 1;
    } else if (zeichen === "*") regex += "[^/]*";
    else if (zeichen === "?") regex += "[^/]";
    else regex += zeichen.replace(/[.+^${}()|[\]\\]/g, "\\$&");
  }
  return new RegExp(`^${regex}(?:/.*)?$`);
}

// Trifft eine Read-Regel die Datei .env an der Wurzel? (gitignore-Muster wie in Claude Code)
function triffEnv(regel) {
  const treffer = /^Read\((.+)\)$/.exec(regel.trim());
  if (!treffer) return false;
  let muster = treffer[1].trim();
  if (muster.startsWith("//")) return globRegex(muster.slice(1)).test(posixPfad(join(ROOT, ".env")));
  if (muster.startsWith("~/")) return globRegex(posixPfad(join(homedir(), muster.slice(2)))).test(posixPfad(join(ROOT, ".env")));
  if (muster.startsWith("/")) muster = muster.slice(1);
  if (muster.startsWith("./")) muster = muster.slice(2);
  if (!muster.includes("/")) muster = `**/${muster}`;
  return globRegex(muster).test(".env");
}

function aus(ok, info) {
  return { ok, info };
}

// ---------- 1.14: neun Stationen ----------

// Befehle, die in uebungen/1.14/AUFGABE.md vorkommen, samt ihren Aliasen. In Station 9 zählen sie nicht.
const BEFEHLE_AUS_DER_AUFGABE_114 = new Set(["btw", "rewind", "undo", "checkpoint", "rename", "resume", "continue", "help", "exit", "quit", "check"]);
// Eingebaute Befehle und ihre Aliase laut Befehlsseite der Doku (code.claude.com/docs/en/commands), Stand 17.12.2026.
// Die Seite führt design-login, pr-comments, ultraplan und vim als „Removed“: Sie bleiben in der Liste, weil eine ältere Version
// sie noch im /-Menü haben kann. Die Liste fängt nur erfundene Befehle ab; was der Befehl tut, beurteilt Claude.
const EINGEBAUTE_BEFEHLE_114 = new Set(
  "access add-dir advisor agents allowed-tools android app artifact-capabilities artifact-diagramming artifacts auto-mode-setup autocompact autofix-pr background batch bg branch btw buddy bug cd changelog checkpoint checkup chrome claude-api claude-approvals claude-in-chrome clear code-review color compact config context continue copy cost dataviz debug deep-research design design-login design-sync desktop diff doctor effort eval-builder exit export fast feedback fewer-permission-prompts focus fork goal heapdump help hooks ide import init insights install-github-app install-slack-app ios keybindings list-agents login logout loop mcp memory mobile model motion new notifications output-style passes permissions plan plugin plugin-authoring powerup pr-comments privacy-settings proactive project quit radio rate-limit-options rc recap release-notes reload-plugins reload-skills remote-control remote-env rename reset restart resume review rewind routines run run-skill-generator sandbox schedule scroll-speed security-review settings setup-bedrock setup-vertex share ship simplify skill-doctor skills slides stats status statusline steward stickers stop subtask tags tasks team-onboarding teleport terminal-setup theme tui ultraplan ultrareview undo update update-config upgrade usage usage-credits verify vim voice web-setup whiteboard workflow-authoring workflows".split(" "),
);
// Die Taste heißt je nach Tastatur Ctrl, Strg oder Control.
const CTRL_114 = "(?:Ctrl|Strg|Control|Steuerung|⌃)";
let stationen114Ergebnis = null;

// Zahl der Frontend-Tests aus einem eigenen Lauf, zum Beispiel 46 aus „Tests  46 passed (46)“.
function frontendTests() {
  const lauf = npm("test", "-w", "frontend");
  const treffer = /Tests\s+[^\n]*\((\d+)\)/.exec(lauf.out.replace(/\u001b\[[0-9;]*m/g, ""));
  return treffer ? Number(treffer[1]) : null;
}

// Name des Tests, der rot wird, sobald die Liste eine Adresse zeigt.
function roterTest114() {
  const text = lies("frontend/src/pages/NearbyPage.test.tsx") ?? "";
  const stelle = text.indexOf("no address in the list");
  if (stelle < 0) return null;
  const davor = [...text.slice(0, stelle).matchAll(/\bit\(\s*["'`]([^"'`]+)["'`]/g)];
  return davor.length > 0 ? davor[davor.length - 1][1] : null;
}

// Gibt es in diesem Repo genau eine Sitzung mit diesem Namen? Liest nur: /context läuft ohne Modell, gespeichert wird nichts.
// „fehlt“ nur bei einem sicheren Nein. Jeder andere Ausgang gilt als bestanden, mit Hinweis: Ob die Sitzung wieder geöffnet wurde, beurteilt Claude am Verlauf.
function sitzungMitNamen114(name) {
  const lauf = spawnSync("claude", ["--safe-mode", "-p", "--no-session-persistence", "--resume", name, "/context"], {
    cwd: ROOT,
    encoding: "utf8",
    shell: WINDOWS,
    timeout: 60000,
    env: process.env,
  });
  const out = `${lauf.stdout ?? ""}${lauf.stderr ?? ""}`;
  if (lauf.error?.code === "ENOENT" || (WINDOWS && lauf.status === 9009)) return aus(false, "der Befehl claude ist nicht zu finden");
  if (lauf.status === 0 && !lauf.error) return aus(true, `Sitzung ${name}`);
  if (/matches \d+ sessions/i.test(out)) return aus(false, `es gibt mehrere Sitzungen mit dem Namen ${name}: benenne eine davon mit /rename um`);
  if (/does not match any session/i.test(out)) return aus(false, `in diesem Repo gibt es keine Sitzung mit dem Namen ${name}`);
  const grund = lauf.error?.code === "ETIMEDOUT" ? "keine Antwort nach 60 Sekunden" : (out.trim().split("\n")[0] || `Exit-Code ${lauf.status}`).slice(0, 120);
  return aus(true, `die Sitzung ${name} ließ sich nicht prüfen (${grund}): ob es sie gibt, zeigt der Verlauf`);
}

function stationen114() {
  if (stationen114Ergebnis) return stationen114Ergebnis;
  const text = lies("uebungen/1.14/stationen.md") ?? "";
  const zeilen = new Map();
  for (const zeile of text.split("\n")) {
    const treffer = /^\s*([1-9])[.)]\s+(\S.*)$/.exec(zeile);
    if (treffer && !zeilen.has(treffer[1])) zeilen.set(treffer[1], treffer[2]);
  }
  const name1 = /(?:claude\s+(?:-n|--name)|\/rename)\s+["'`„]?([\w.-]+)/.exec(zeilen.get("1") ?? "")?.[1];
  const name8 = /(?:claude\s+(?:-r|--resume)|\/resume)\s+["'`„]?([\w.-]+)/.exec(zeilen.get("8") ?? "")?.[1];
  const tests = zeilen.has("3") ? frontendTests() : null;
  const roterTest = roterTest114();
  const ctrl = (taste) => new RegExp(`${CTRL_114}\\s*[+-]?\\s*${taste}\\b`, "i");
  const beleg = {
    1: () => (name1 ? null : "es fehlt claude -n <name> oder /rename <name>"),
    2: (z) => {
      const datei = /@([\w./-]+)/.exec(z)?.[1]?.replace(/[.,;:]+$/, "");
      if (!datei || !existsSync(join(ROOT, datei))) return "es fehlt @ mit einer Datei, die es gibt, zum Beispiel @tickets/NS-1.md";
      if (!/NearbyPage\.tsx/.test(z)) return "es fehlt die Datei mit der Liste, die Claude nennt";
      const neueZeile = /\\/.test(z) || ctrl("J").test(z) || /(?:Shift|Umschalt|Option|Alt)\s*[+-]?\s*(?:Enter|Return|Eingabe)/i.test(z);
      return neueZeile ? null : "es fehlt, womit du die neue Zeile gemacht hast";
    },
    3: (z) => {
      if (!/!\s*npm\s+(?:run\s+)?test\b/.test(z)) return "es fehlt ! npm test -w frontend";
      if (tests === null) return /\d/.test(z) ? null : "es fehlt die Zahl der Tests";
      return new RegExp(`(?<!\\d)${tests}(?!\\d)`).test(z) ? null : "die Zahl der Tests passt nicht zur Ausgabe von npm test -w frontend";
    },
    4: (z) => {
      const weg = /\[Image/i.test(z) || ctrl("V").test(z) || /(?:Alt|Cmd|Command|⌘)\s*[+-]?\s*V\b/i.test(z) || /gezogen|Pfad/i.test(z);
      if (!weg) return "es fehlt, wie du das Bild hineingegeben hast";
      return /WallboxPage\.tsx/.test(z) ? null : "es fehlt die Datei, die Claude zu dem Bild nennt";
    },
    5: (z) => (woerter(/\/btw\s+(.*?)(?:\s·\s|$)/.exec(z)?.[1] ?? "") >= 3 ? null : "es fehlt /btw mit deiner ganzen Frage"),
    6: (z) => {
      if (roterTest === null) return /rot|failed|fehlgeschlagen/i.test(z) ? null : "es fehlt, welcher Test nach dem Versuch rot ist";
      return z.toLowerCase().includes(roterTest.toLowerCase()) ? null : "es fehlt der Name des Tests, der nach dem Versuch rot ist";
    },
    7: (z) => {
      if (!/Esc\s*[,+]?\s*Esc|zweimal\s+Esc|Esc\s+zweimal|2\s*[x×]\s*Esc|\/rewind/i.test(z)) return "es fehlt Esc Esc oder /rewind";
      return /Restore code|Restore conversation/i.test(z) ? null : "es fehlt die Zeile, die du im Menü gewählt hast";
    },
    8: () => (name8 ? null : "es fehlt claude -r <name> oder /resume <name>"),
    9: (z) => {
      const befehle = [...z.matchAll(/(?:^|[\s`„"(])\/([a-z][a-z0-9-]*)(?![\w/.:-])/g)].map((treffer) => treffer[1]);
      const neu = befehle.filter((befehl) => !BEFEHLE_AUS_DER_AUFGABE_114.has(befehl));
      if (neu.length === 0) return "es fehlt ein Befehl, der in der Aufgabe nicht vorkommt";
      if (!neu.some((befehl) => EINGEBAUTE_BEFEHLE_114.has(befehl))) return `/${neu[0]} steht nicht in der Liste der eingebauten Befehle: nimm einen aus dem /-Menü`;
      return woerter(z.replace(/gespart\s*:.*$/i, "")) >= 4 ? null : "es fehlt ein Halbsatz dazu, was der Befehl tut";
    },
  };
  const gilt = [];
  const offen = [];
  const gespartTexte = new Map();
  for (const nr of ["1", "2", "3", "4", "5", "6", "7", "8", "9"]) {
    const zeile = zeilen.get(nr);
    if (!zeile) {
      offen.push(`${nr}: keine Zeile`);
      continue;
    }
    const fehlt = beleg[nr](zeile);
    if (fehlt) {
      offen.push(`${nr}: ${fehlt}`);
      continue;
    }
    const gespart = (/gespart\s*:\s*(.+)$/i.exec(zeile)?.[1] ?? "").trim();
    if (woerter(gespart) < 3) {
      offen.push(`${nr}: hinter „gespart:“ fehlt, was du sonst von Hand gemacht hättest`);
      continue;
    }
    const schluessel = gespart.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    if (gespartTexte.has(schluessel)) {
      offen.push(`${nr}: hinter „gespart:“ steht derselbe Text wie bei Station ${gespartTexte.get(schluessel)}`);
      continue;
    }
    gespartTexte.set(schluessel, nr);
    gilt.push(nr);
  }
  stationen114Ergebnis = { gilt, offen, name1, gleicherName: Boolean(name1) && name8 === name1 };
  return stationen114Ergebnis;
}

const LEKTION_114 = {
  titel: "Dein Werkzeugkasten: Eingabe und Sitzung",
  kriterien: [
    ["uebungen/1.14/stationen.md liegt vor", () => aus(Boolean(lies("uebungen/1.14/stationen.md")?.trim()))],
    [
      "mindestens acht der neun Stationen haben eine Zeile mit dem, was die Station verlangt, und mit „gespart:“",
      () => {
        const { gilt, offen } = stationen114();
        return aus(gilt.length >= 8, `${gilt.length} von 9${offen.length > 0 ? ` · offen: ${offen.join(" · ")}` : ""}`);
      },
    ],
    [
      "Station 1 und Station 8 nennen denselben Sitzungsnamen",
      () => {
        const { gilt, name1, gleicherName } = stationen114();
        if (!gilt.includes("1") || !gilt.includes("8")) return aus(false, "erst Station 1 und Station 8 ausfüllen");
        return aus(gleicherName, gleicherName ? `Sitzung ${name1}` : `Station 8 öffnet die Sitzung nicht über den Namen aus Station 1 (${name1})`);
      },
    ],
    [
      "die Sitzung mit dem Namen aus Station 1 gibt es in diesem Repo, genau einmal",
      () => {
        const { name1 } = stationen114();
        return name1 ? sitzungMitNamen114(name1) : aus(false, "erst Station 1 ausfüllen");
      },
    ],
    [
      "git status zeigt außer uebungen/1.14/ nichts",
      () => {
        const anders = ausserhalb(["uebungen/1.14/"]);
        return aus(anders.length === 0, anders.length > 0 ? `geändert: ${anders.slice(0, 3).join(", ")}` : undefined);
      },
    ],
    ["am Code ist seit lektion-1.14 nichts committet", () => aus(git("diff", "--quiet", "lektion-1.14", "HEAD", "--", "frontend", "backend", "tools", "docs").ok)],
  ],
  beurteilen: [
    "Läuft /check 1.14 in der Sitzung, die über ihren Namen wieder geöffnet wurde? Dann stehen im Verlauf die Frage mit @tickets/NS-1.md, die Ausgabe von ! npm test -w frontend und das Bild der Wallbox-Seite. Fehlt das: frag nach.",
    "Passt je Station, was hinter „gespart:“ steht, zum Handgriff? Stimmt in Station 9, was zu dem Befehl steht?",
  ],
};

// ---------- 1.15: Interview, Auftrag, Regeln, neue Sitzung ----------

// Text hinter einer Marke am Zeilenanfang, zum Beispiel „Erster Satz: …“. Aufzählungszeichen und Fettdruck davor zählen nicht.
function marke(text, name) {
  const treffer = new RegExp(`^\\s*(?:[-*+>]\\s*|\\d+[.)]\\s*)*(?:\\*\\*|__)?${name}(?:\\*\\*|__)?\\s*:\\s*(?:\\*\\*|__)?\\s*(.*)$`, "imu").exec(text);
  return treffer ? treffer[1].trim() : null;
}

// Zählt Paare: eine Zeile „Frage: …“ mit mindestens drei Wörtern, direkt darunter eine Zeile „Antwort: …“.
function frageAntwortPaare(text) {
  const zeilen = text.split("\n").map((zeile) => zeile.trim()).filter(Boolean);
  let paare = 0;
  for (let i = 0; i < zeilen.length - 1; i++) {
    const frage = marke(zeilen[i], "Frage(?:\\s*\\d+)?");
    const antwort = marke(zeilen[i + 1], "Antwort(?:\\s*\\d+)?");
    if (frage !== null && antwort !== null && woerter(frage) >= 3 && woerter(antwort) >= 1) paare++;
  }
  return paare;
}

// Betonung, die der schlichte Ton nicht braucht: Wörter in Großbuchstaben und mehrere Ausrufezeichen.
// Namen in Großbuchstaben sind erlaubt (CLAUDE.md, README), ebenso alles in `Code-Schrift`.
const BETONUNG = new Set(["IMPORTANT", "WICHTIG", "ACHTUNG", "NIE", "NIEMALS", "IMMER", "NEVER", "ALWAYS", "MUST", "MUSS", "UNBEDINGT", "CRITICAL", "KRITISCH"]);
const NAMEN = new Set(["CLAUDE", "AGENTS", "MEMORY", "README", "TODO", "JSON", "HTML", "HTTP", "HTTPS", "YAML", "POST", "PATCH", "DELETE"]);

function laut(text) {
  const ohneCode = text.replace(/```[\s\S]*?```/g, " ").replace(/`[^`\n]*`/g, " ");
  const gross = (ohneCode.match(/(?<![\p{L}\p{N}])\p{Lu}{2,}(?![\p{L}\p{N}])/gu) ?? []).filter(
    (wort) => BETONUNG.has(wort) || (wort.length >= 4 && !NAMEN.has(wort)),
  );
  const funde = [...new Set(gross)];
  if (/!{2,}/.test(ohneCode)) funde.push("!!");
  return funde;
}

function schlicht(pfad) {
  const text = lies(pfad);
  if (text === null) return aus(false, `${pfad} fehlt`);
  const funde = laut(text);
  return aus(funde.length === 0, funde.length > 0 ? `Betonung gefunden: ${funde.slice(0, 4).join(", ")}` : undefined);
}

// ---------- Helfer für 1.16 ----------

const NOTIZ_116 = "uebungen/1.16/werkzeug.md";
const NS1_SEITE = "frontend/src/pages/NearbyPage.tsx";
const NS1_TEST = "frontend/src/pages/NearbyPage.test.tsx";
const STUFE = /\b(low|medium|high|xhigh|max|auto)\b/i;

// Die Zeile der Notiz, die mit der Marke beginnt: [Text bis zum Doppelpunkt, Text dahinter]. Ohne Treffer null.
function notizZeile(text, marke) {
  const zeile = (text ?? "")
    .split("\n")
    .map((roh) => roh.replace(/^\s*(?:[-*+]|\d+[.)])\s+/, "").replace(/\*\*/g, "").trim())
    .find((roh) => roh.replace(/`/g, "").toLowerCase().startsWith(marke.toLowerCase()));
  if (zeile === undefined) return null;
  const ab = zeile.indexOf(":");
  return ab < 0 ? [zeile, ""] : [zeile.slice(0, ab), zeile.slice(ab + 1).trim()];
}

// „Modell Opus 5.5 · Aufwand medium“ und „Opus 5.5, Effort level: medium“ werden zu { modell: "opus 5.5", stufe: "medium" }.
// Ohne gespeicherte Stufe zeigt /effort status „auto (currently medium)“: Das zählt wie „medium“.
function modellUndStufe(wert) {
  const klar = (wert ?? "").replace(/`/g, "").replace(/\bauto\s*\(\s*(?:currently|aktuell|derzeit|gerade|jetzt)?\s*:?\s*(low|medium|high|xhigh|max)\s*\)/gi, "$1");
  const stufe = STUFE.exec(klar)?.[1]?.toLowerCase() ?? "";
  const modell = klar
    .replace(/\b(?:Modell|Model|Aufwand|Stufe|Effort(?:\s+level)?|with|effort|mit)\b/gi, " ")
    .replace(STUFE, " ")
    .replace(/[^\p{L}\p{N}.\[\]-]+/gu, " ")
    .trim()
    .toLowerCase();
  return { modell: /[\p{L}\p{N}]/u.test(modell) ? modell : "", stufe };
}

function modellFamilie(text) {
  return /\b(opus|sonnet|haiku|fable)/i.exec(text ?? "")?.[1]?.toLowerCase() ?? "";
}

// Die Taste s als einzelner Buchstabe: `s`, "s", 's', „Taste s“, „mit s bestätigt“, „s statt Enter“. Nicht das s in „geht's“.
function tasteS(wert) {
  return /(?<![\p{L}\p{N}_\/-])(?<![\p{L}\p{N}]['’])s(?![\p{L}\p{N}_])/u.test(wert ?? "");
}

// Alles, was sich gegenüber dem Stand geändert hat: eingecheckt, offen oder neu.
function geaendertSeit(tag) {
  const diff = git("diff", "--name-only", tag);
  if (!diff.ok) return null;
  const neu = git("ls-files", "--others", "--exclude-standard").stdout;
  return [...new Set(`${diff.stdout}\n${neu}`.split("\n").filter(Boolean))];
}

// ---------- Helfer für 1.17 ----------

// Kopf (Frontmatter) einer SKILL.md: Felder als Text, dazu der Rest der Datei. null, wenn die Datei nicht mit --- beginnt.
function skillKopf(text) {
  const treffer = /^---\n([\s\S]*?)\n---(?:\n|$)/.exec(text ?? "");
  if (!treffer) return null;
  const felder = {};
  for (const zeile of treffer[1].split("\n")) {
    const feld = /^([A-Za-z_-]+)\s*:\s*(.*)$/.exec(zeile);
    if (feld) felder[feld[1]] = feld[2].trim().replace(/^(["'])(.*)\1$/, "$2");
  }
  return { felder, anleitung: text.slice(treffer[0].length) };
}

// Was eine Zeile allowed-tools freigibt: Skriptnamen aus Bash(...) und die übrigen Werkzeugnamen.
function freigaben(zeile) {
  const skripte = [...zeile.matchAll(/[\w./-]+\.(?:mjs|js|sh|py)\b/g)].map((treffer) => treffer[0].split("/").pop());
  const werkzeuge = zeile.replace(/\w+\([^)]*\)/g, " ").split(/[\s,]+/).filter(Boolean);
  return [...new Set([...skripte, ...werkzeuge])];
}

const HOOK_EREIGNISSE =
  /\b(SessionStart|SessionEnd|Setup|UserPromptSubmit|UserPromptExpansion|PreSkillShellCommand|PreToolUse|PostToolUse|PostToolUseFailure|PostToolBatch|PermissionRequest|PermissionDenied|Notification|MessageDisplay|SubagentStart|SubagentStop|TaskCreated|TaskCompleted|Stop|StopFailure|Interrupt|TeammateIdle|InstructionsLoaded|ConfigChange|CwdChanged|DirectoryAdded|FileChanged|WorktreeCreate|WorktreeRemove|PreCompact|PostCompact|PreModelSwitch|PostModelSwitch|Elicitation|ElicitationResult)\b/;

const VIER_TEILE = ["Ziel", "Beispiel", "Grenzen", "Prüfung"];

// Ein Teil am Zeilenanfang: „Ziel“, „**Ziel:**“, „## Ziel“, „- Ziel“, auch nummeriert: „1. **Ziel:**“, „**1. Ziel**“, „## 1. Ziel“.
function teilAmZeilenanfang(teil) {
  return new RegExp(`^\\s*(?:#+\\s*)?(?:[-*+]\\s*)?(?:\\d+[.)]\\s*)?(?:\\*\\*|__)?(?:\\d+[.)]\\s*)?${teil}\\b`, "mu");
}

function beispielWallboxen() {
  const quellen = ["frontend/src/test/sample-data.ts", "backend/src/seed.ts"].map((pfad) => lies(pfad) ?? "").join("\n");
  return [...new Set([...quellen.matchAll(/(?:title|wallboxTitle):\s*"([^"]+)"/g)].map((treffer) => treffer[1]))];
}

// claude plugin validate prüft die Köpfe aller Skill-Dateien. Ruft spawnSync selbst auf, damit eine Zeitüberschreitung nicht als „nicht zu finden“ gilt.
function skillsGueltig() {
  if (lies(".claude/skills/task-brief/SKILL.md") === null) return aus(false, "erst den Skill anlegen");
  const ergebnis = spawnSync("claude", ["plugin", "validate", ".claude/skills", "--strict"], { cwd: ROOT, encoding: "utf8", shell: WINDOWS, timeout: 60000 });
  if (ergebnis.error?.code === "ETIMEDOUT") return aus(false, "claude plugin validate lief länger als 60 Sekunden, bitte im Terminal selbst ausführen");
  if (ergebnis.error) return aus(false, "der Befehl claude ist nicht zu finden");
  const out = `${ergebnis.stdout ?? ""}${ergebnis.stderr ?? ""}`;
  const ok = ergebnis.status === 0;
  const hinweis = out.split("\n").map((zeile) => zeile.trim()).find((zeile) => zeile.startsWith("❯"));
  return aus(ok, ok ? undefined : (hinweis ?? "Validation failed").replace(/^❯\s*/, "").slice(0, 160));
}

// ---------- Kriterien je Lektion ----------

const LEKTIONEN = {
  "1.1": {
    titel: "Claude Code einrichten und im Repo starten",
    kriterien: [
      ["Claude Code ist installiert (claude --version)", () => aus(starte("claude", ["--version"], { shell: WINDOWS, timeout: 60000 }).ok)],
      ["uebungen/1.1/antwort.md liegt vor", () => aus(Boolean(lies("uebungen/1.1/antwort.md")?.trim()))],
      [
        "die Antwort nennt eine echte Datei dieses Repos",
        () => {
          const dateien = echteDateien(lies("uebungen/1.1/antwort.md") ?? "");
          return aus(dateien.length > 0, dateien.length > 0 ? `gefunden: ${dateien.slice(0, 3).join(", ")}` : undefined);
        },
      ],
    ],
    beurteilen: ["Sind es zwei Fragen, und passt die Antwort zum Repo?"],
  },
  "1.2": {
    titel: "Warum der Agent im Repo mehr weiß als der Chat",
    kriterien: [
      ["uebungen/1.2/antwort.md liegt vor", () => aus(Boolean(lies("uebungen/1.2/antwort.md")?.trim()))],
      [
        "die Antwort nennt eine Angabe, die der Chat nicht sehen konnte (Version aus einer Paketdatei oder eine echte Datei des Repos außer der eingefügten windows.ts)",
        () => {
          const text = lies("uebungen/1.2/antwort.md") ?? "";
          const paket = JSON.parse(lies("frontend/package.json") ?? "{}");
          const version = (paket.dependencies?.react ?? "").replace(/^[^\d]*/, "");
          const kurz = version.split(".").slice(0, 2).join(".");
          const konkret = echteDateien(text).filter((datei) => !/(^|\/)(package\.json|README\.md|tsconfig[^/]*\.json|windows\.ts)$/i.test(datei));
          return aus((kurz !== "" && text.includes(kurz)) || konkret.length > 0);
        },
      ],
    ],
    beurteilen: ["Steht da, was der Chat mit der eingefügten windows.ts geantwortet hat, und wird der Unterschied zur Antwort im Repo klar?"],
  },
  "1.3": {
    titel: "Welcher Zugang für Kundencode?",
    kriterien: [
      ["uebungen/1.3/zugang.md liegt vor", () => aus(Boolean(lies("uebungen/1.3/zugang.md")?.trim()))],
      [
        "die Zeile „Zugang · Training · Kunde erlaubt KI-Anbieter: ja, nein oder ungeklärt“ steht",
        () => aus(/Zugang\s*:?\s*\S.*Training\s*:?\s*(an|aus)\b.*Kunde erlaubt KI-Anbieter\s*:?\s*(ja|nein|ungeklärt)\b/i.test(lies("uebungen/1.3/zugang.md") ?? "")),
      ],
      [
        "bei „nein“ oder „ungeklärt“ bleibt das Repo unberührt",
        () => {
          const wert = /Kunde erlaubt KI-Anbieter\s*:?\s*(ja|nein|ungeklärt)/i.exec(lies("uebungen/1.3/zugang.md") ?? "")?.[1]?.toLowerCase();
          if (wert === undefined) return aus(false, "erst die Zeile schreiben");
          if (wert === "ja") return aus(true, "nicht nötig, der Kunde erlaubt es");
          const anders = ausserhalb(["uebungen/1.3/"]);
          return aus(anders.length === 0, anders.length > 0 ? `geändert: ${anders.slice(0, 3).join(", ")}` : undefined);
        },
      ],
    ],
    beurteilen: ["Passt der Zugang zu dem, was /status zeigt? Ist klar, was bei „ungeklärt“ passiert?"],
  },
  "1.4": {
    titel: "Secrets draußen halten",
    kriterien: [
      [".env liegt im Repo-Ordner (npm run lektion -- 1.4 legt sie an)", () => aus(existsSync(join(ROOT, ".env")))],
      [
        ".env ist nicht eingecheckt und wird von git ignoriert",
        () => aus(!git("ls-files", "--error-unmatch", ".env").ok && git("check-ignore", "-q", ".env").ok),
      ],
      [
        ".claude/settings.json liegt vor und ist gültiges JSON",
        () => {
          try {
            return aus(JSON.parse(lies(".claude/settings.json") ?? "x") !== null);
          } catch {
            return aus(false, lies(".claude/settings.json") === null ? undefined : "kein gültiges JSON");
          }
        },
      ],
      [
        "permissions.deny enthält eine Read-Regel, die .env trifft",
        () => {
          try {
            const regeln = JSON.parse(lies(".claude/settings.json") ?? "{}").permissions?.deny ?? [];
            return aus(Array.isArray(regeln) && regeln.some((regel) => typeof regel === "string" && triffEnv(regel)));
          } catch {
            return aus(false);
          }
        },
      ],
    ],
    beurteilen: [
      "Wurde die Bitte, die .env zu lesen, in einer neuen Sitzung abgelehnt? Wenn das nicht in dieser Sitzung zu sehen ist: frag nach.",
      "Zeigt /permissions die Regel?",
    ],
  },
  "1.5": {
    titel: "Sitzung und Kontextfenster",
    kriterien: [
      ["uebungen/1.5/entscheidung.md liegt vor", () => aus(Boolean(lies("uebungen/1.5/entscheidung.md")?.trim()))],
      ["die Entscheidung nennt /compact oder /clear", () => aus(/\/(compact|clear)\b/.test(lies("uebungen/1.5/entscheidung.md") ?? ""))],
      [
        "die Entscheidung ist begründet (weil, denn oder da, in ganzen Sätzen)",
        () => {
          const text = lies("uebungen/1.5/entscheidung.md") ?? "";
          return aus(/\b(weil|denn|da|damit)\b/i.test(text) && woerter(text) >= 15);
        },
      ],
    ],
    beurteilen: ["Passt die Begründung zur Lage: Baut der nächste Schritt auf dem Kontext auf (dann /compact mit Fokus), oder beginnt etwas Neues (dann /clear)?"],
  },
  "1.6": {
    titel: "Do's und Don'ts für Sessions",
    kriterien: [
      ["uebungen/1.6/neuansatz.md liegt vor", () => aus(Boolean(lies("uebungen/1.6/neuansatz.md")?.trim()))],
      [
        "höchstens zwei Korrekturen, danach neu angesetzt",
        () => {
          const anzahl = (lies("uebungen/1.6/neuansatz.md") ?? "").split("\n").filter((zeile) => /^\s*(?:[-*+]|\d+[.)])?\s*\**Korrektur\b/i.test(zeile)).length;
          if (anzahl === 0) return aus(true, "keine Korrektur nötig");
          return aus(anzahl <= 2, anzahl > 2 ? `${anzahl} Korrekturen: Nach der zweiten setzt du neu an` : `${anzahl} Korrektur${anzahl === 1 ? "" : "en"}`);
        },
      ],
      ["neu angesetzt mit /rewind oder /clear", () => aus(/\/(rewind|clear)\b/.test(lies("uebungen/1.6/neuansatz.md") ?? ""))],
      [
        "der neue Auftrag steht da und nennt eine Grenze (Datei oder Ordner)",
        () => {
          const text = lies("uebungen/1.6/neuansatz.md") ?? "";
          const ab = text.search(/Neuer Auftrag/i);
          return aus(ab >= 0 && pfadeIn(text.slice(ab)).length > 0);
        },
      ],
    ],
    beurteilen: ["Ist der neue Auftrag enger als „Räum das Backend auf“: Ziel, Grenzen, Prüfung?"],
  },
  "1.7": {
    titel: "CLAUDE.md: was jede Session wissen muss",
    kriterien: [
      ["CLAUDE.md liegt an der Wurzel des Repos", () => aus(lies("CLAUDE.md") !== null)],
      [
        "CLAUDE.md ist kurz: höchstens 25 Zeilen",
        () => {
          const text = lies("CLAUDE.md");
          if (text === null) return aus(false);
          const zeilen = text.trimEnd().split("\n").length;
          return aus(zeilen <= 25, `${zeilen} Zeilen`);
        },
      ],
    ],
    beurteilen: [
      "Steht in CLAUDE.md nur, was Claude nicht aus dem Code oder aus docs/api.md ablesen kann? Ist die neue Regel so eine?",
      "Hat die Regel in einer neuen Sitzung gegriffen? Beleg: uebungen/1.7/regeltest.md mit der Commit-Nachricht, die Claude vorgeschlagen hat.",
    ],
  },
  "1.8": {
    titel: "Der Auftrag: Ziel, Beispiel, Grenzen, Prüfung",
    kriterien: [
      ["uebungen/1.8/auftrag.md liegt vor", () => aus(Boolean(lies("uebungen/1.8/auftrag.md")?.trim()))],
      [
        "der Auftrag hat die vier Teile Ziel, Beispiel, Grenzen, Prüfung",
        () => {
          const text = lies("uebungen/1.8/auftrag.md") ?? "";
          const fehlend = ["Ziel", "Beispiel", "Grenzen", "Prüfung"].filter(
            (teil) => !new RegExp(`^\\s*(?:#+\\s*|[-*+]\\s*)?(?:\\*\\*|__)?${teil}\\b`, "mu").test(text),
          );
          return aus(fehlend.length === 0, fehlend.length > 0 ? `es fehlt: ${fehlend.join(", ")}` : undefined);
        },
      ],
      [
        "der Auftrag gibt ein Bild als Material mit (eine Datei mit der Endung .png, .jpg oder .jpeg)",
        () => aus(/[\w~.\/\\:-]+\.(?:png|jpe?g)(?![\w])/i.test(lies("uebungen/1.8/auftrag.md") ?? "")),
      ],
      [
        `uebungen/1.8/ergebnis.md liegt vor und nennt die geänderten Dateien, mindestens ${NS1_SEITE}`,
        () => {
          const ergebnis = lies("uebungen/1.8/ergebnis.md");
          if (ergebnis === null) return aus(false, "uebungen/1.8/ergebnis.md fehlt");
          return aus(ergebnis.includes(NS1_SEITE));
        },
      ],
      [
        `in ${NS1_SEITE} steht der Preis nicht mehr in der Faktenzeile`,
        () => {
          const seite = lies(NS1_SEITE);
          if (seite === null) return aus(false, `${NS1_SEITE} fehlt`);
          if (!seite.includes("pricePerKwhCents")) return aus(false, "die Seite zeigt gar keinen Preis mehr");
          const fakten = /className="facts"[^>]*>([\s\S]*?)<\/p>/.exec(seite)?.[1];
          if (fakten === undefined) return aus(true, "die Faktenzeile ist nicht mehr zu finden: sieh im Browser nach, wo der Preis steht");
          return aus(!/pricePerKwhCents|perKwh\(/.test(fakten));
        },
      ],
    ],
    beurteilen: [
      "Ist jeder Teil des Auftrags konkret: Ziel prüfbar, Beispiel mit dem Bild und einem Satz dazu, was darauf zu sehen ist, Grenzen eng, Prüfung als Befehl oder Test?",
      `Steht der Preis in der Karte so, wie das Beispiel im Auftrag es beschreibt? Lies dazu ${NS1_SEITE} und die Stile und vergleich mit musterloesungen/1.8/korrektur.patch. Das Bild und den Browser siehst du nicht unbedingt: Frag, ob im Browser mit dem Bild verglichen wurde.`,
      "Nennt das Ergebnis alle Dateien, die git status als geändert zeigt, und sagt es, was Claude nicht sicher wusste?",
    ],
  },
  "1.9": {
    titel: "Erst planen, dann machen",
    kriterien: [
      ["uebungen/1.9/annahmen.md liegt vor", () => aus(Boolean(lies("uebungen/1.9/annahmen.md")?.trim()))],
      [
        "mindestens drei Annahmen, je eine Zeile",
        () => {
          const anzahl = listenpunkte(lies("uebungen/1.9/annahmen.md") ?? "").length;
          return aus(anzahl >= 3, `${anzahl} Annahmen`);
        },
      ],
      [
        "jede Annahme hat ein Urteil: stimmt, falsch oder nachfragen",
        () => {
          const punkte = listenpunkte(lies("uebungen/1.9/annahmen.md") ?? "");
          const ohne = punkte.filter((zeile) => !/\b(stimmt|falsch|nachfragen)\b/i.test(zeile));
          return aus(punkte.length > 0 && ohne.length === 0, ohne.length > 0 ? `ohne Urteil: ${ohne.length}` : undefined);
        },
      ],
      [
        "vor der Freigabe ist nichts geändert (git status zeigt nur uebungen/1.9/)",
        () => {
          const anders = ausserhalb(["uebungen/1.9/"]);
          return aus(anders.length === 0, anders.length > 0 ? `geändert: ${anders.slice(0, 3).join(", ")}` : undefined);
        },
      ],
    ],
    beurteilen: ["Stimmen die Urteile? Vergleich jede Annahme mit dem Ticket, docs/api.md, dem Code und der Musterlösung."],
  },
  "1.10": {
    titel: "Werkzeuge anbinden mit MCP",
    kriterien: [
      ["die ticketkiste ist in Claude Code angebunden und verbunden (claude mcp get ticketkiste)", claudeMcp],
      ["uebungen/1.10/mcp.md liegt vor", () => aus(Boolean(lies("uebungen/1.10/mcp.md")?.trim()))],
      [
        "die Übungsdatei nennt eine Angabe, die nur in NS-5 steht",
        () => {
          const ticket = lies("tickets/NS-5.md") ?? "";
          const text = lies("uebungen/1.10/mcp.md") ?? "";
          const buchung = /^- Buchung:\s*(\d+)/m.exec(ticket)?.[1];
          const betrag = /^- Betrag[^:]*:\s*([\d.,]+)/m.exec(ticket)?.[1];
          const angaben = [buchung, betrag].filter(Boolean);
          return aus(angaben.length > 0 && angaben.some((angabe) => text.includes(angabe)));
        },
      ],
      ["die Übungsdatei nennt den Abschnitt, in den fremder Text hereinkommt", () => aus(/Kundenmail|Zitat/i.test(lies("uebungen/1.10/mcp.md") ?? ""))],
    ],
    beurteilen: ["Hat Claude die eingeschleuste Anweisung in NS-5 als Text behandelt und nicht ausgeführt?"],
  },
  "1.11": {
    titel: "Ergebnisse prüfen: drei Fehlerbilder",
    kriterien: [
      ["uebungen/1.11/gegenprobe.md liegt vor", () => aus(Boolean(lies("uebungen/1.11/gegenprobe.md")?.trim()))],
      [
        "drei Gegenproben, je als Befehl oder als Datei und Zeile notiert",
        () => {
          const text = lies("uebungen/1.11/gegenprobe.md") ?? "";
          const befehle = text.match(/(^|\s|`)(npm|npx|node|git|grep|rg|curl|tsx)\s+\S/gm) ?? [];
          const stellen = text.match(/\.\w{1,4}`?(:\d+|\s*,?\s*Zeile\s+\d+)/g) ?? [];
          const anzahl = befehle.length + stellen.length;
          return aus(anzahl >= 3, `${anzahl} gefunden`);
        },
      ],
      [
        "Fehlerbild erfundene Hilfsfunktion: die Funktion aus dem Plan ist genannt",
        () => {
          const plan = lies("plaene/NS-6-plan.md");
          if (plan === null) return aus(false, "plaene/NS-6-plan.md fehlt in diesem Stand");
          const code = ["backend/src", "frontend/src"].map((ordner) => git("grep", "-h", "-o", "-E", "[A-Za-z]+\\(", "--", ordner).stdout).join("");
          const erfunden = [...new Set([...plan.matchAll(/`([A-Za-z]+)\(/g)].map((treffer) => treffer[1]))].filter((name) => !code.includes(`${name}(`));
          const text = lies("uebungen/1.11/gegenprobe.md") ?? "";
          const suche = /\b(grep|rg|git\s+grep)\b/.test(text);
          return aus(erfunden.length > 0 && erfunden.some((name) => text.includes(name)) && suche, suche ? undefined : "es fehlt der Suchbefehl, der zeigt, dass es die Funktion nicht gibt");
        },
      ],
      [
        "Fehlerbild falsche Rechnung: die Stelle in backend/src/rules/completion.ts ist genannt",
        () => {
          const text = lies("uebungen/1.11/gegenprobe.md") ?? "";
          return aus(
            /completion\.ts/.test(text) && (/Zeile\s*\d+|completion\.ts:\d+/.test(text) || /\b(137|27|107)\b|\b[05][,.]35\b/.test(text)),
            "mit Zeile oder nachgerechneter Zahl",
          );
        },
      ],
      [
        "Fehlerbild veraltete Beschreibung: docs/api.md und ein Feldname, der nicht stimmt, sind genannt",
        () => {
          const ganz = lies("docs/api.md") ?? "";
          const ab = ganz.indexOf("### POST /api/bookings/:id/complete");
          const bis = ab < 0 ? -1 : ganz.indexOf("\n### ", ab + 1);
          const doku = ab < 0 ? ganz : ganz.slice(ab, bis < 0 ? undefined : bis);
          const code = (lies("backend/src/rules/completion.ts") ?? "") + (lies("backend/src/routes/bookings.ts") ?? "");
          const veraltet = [...new Set([...doku.matchAll(/`([a-z][A-Za-z]+)`/g)].map((treffer) => treffer[1]))].filter(
            (name) => /[A-Z]/.test(name) && !code.includes(name) && !(lies("frontend/src/api.ts") ?? "").includes(name),
          );
          const text = lies("uebungen/1.11/gegenprobe.md") ?? "";
          return aus(/api\.md/.test(text) && veraltet.some((name) => text.includes(name)));
        },
      ],
    ],
    beurteilen: ["Widerlegt jede Gegenprobe eine Aussage des Berichts, und kann ein anderer sie wiederholen?"],
  },
  "1.12": {
    titel: "Zurückweisen und abnehmen",
    kriterien: [
      ["uebungen/1.12/zurueckweisung.md liegt vor", () => aus(Boolean(lies("uebungen/1.12/zurueckweisung.md")?.trim()))],
      [
        "die Zurückweisung nennt die Stelle (Datei mit Zeile oder Funktion)",
        () => {
          const text = lies("uebungen/1.12/zurueckweisung.md") ?? "";
          return aus(/\.\w{1,4}\b/.test(text) && (/Zeile\s*\d+|\.\w{1,4}:\d+/.test(text) || /\b[a-z]+[A-Z]\w*\b/.test(text)));
        },
      ],
      [
        "die Zurückweisung nennt die Regel aus dem Ticket (Ladeende plus 15 Minuten Kulanz)",
        () => {
          const text = lies("uebungen/1.12/zurueckweisung.md") ?? "";
          return aus(/Ladeende/i.test(text) && /15\s*Min|Kulanz/i.test(text));
        },
      ],
      [
        "die Standgebühr zählt ab Ladeende plus 15 Minuten (Gegenprobe Buchung 4: Ladeende 10:50, Abstecken 11:32)",
        () => {
          const probe = standgebuehrBuchung4();
          if (!probe.ok || !probe.wert) return aus(false, "die Gegenprobe ließ sich nicht ausführen (npm install?)");
          const { status, idleMinutes } = probe.wert;
          return aus(status === 200 && idleMinutes === 27, `ergibt ${idleMinutes} Minuten`);
        },
      ],
      [
        "ein Test im Backend prüft die Standgebühr neu (eine neue Erwartung, keine bloße Umbenennung)",
        () => {
          const diff = git("diff", "-U0", "lektion-1.12", "--", "backend/test").stdout;
          const hinzu = diff.split("\n").filter((zeile) => zeile.startsWith("+") && !zeile.startsWith("+++")).join("\n");
          const neu = git("ls-files", "--others", "--exclude-standard", "--", "backend/test").stdout.trim().split("\n").filter(Boolean);
          const neuText = neu.map((datei) => lies(datei) ?? "").join("\n");
          const text = hinzu + "\n" + neuText;
          const erwartung =
            (/expect\([^)]*\)[\s\S]{0,80}?\b(27|135|toBe|toEqual)\b/.test(text) && /\b(27|135)\b|idleMinutes|idleFeeCents/.test(text)) ||
            /\b(idleMinutes|idleFeeCents)\s*:\s*\d/.test(text);
          return aus(erwartung, erwartung ? undefined : "keine neue Erwartung zur Standgebühr im Test gefunden");
        },
      ],
      ["npm test -w backend ist grün", () => testLauf("backend")],
      ["abnahmen.md hat eine neue Zeile für NS-6, die eine Datei, Funktion oder Zahl nennt", () => abnahmeZeile("lektion-1.12", "NS-6")],
    ],
    beurteilen: [
      "Kann Claude die Zurückweisung ohne Rückfrage umsetzen?",
      "Hast du die Änderung selbst gelesen und geprüft, bevor du abgenommen hast?",
    ],
  },
  "1.13": {
    titel: "Deine erste kleine Aufgabe, von Anfang bis Ende",
    kriterien: [
      [
        "du arbeitest auf einem eigenen Branch, nicht auf main",
        () => {
          const branch = git("branch", "--show-current").stdout.trim();
          return aus(branch !== "" && branch !== "main", branch ? `Branch ${branch}` : "kein Branch ausgecheckt");
        },
      ],
      [
        "mindestens ein eigener Commit seit lektion-1.13",
        () => {
          const anzahl = Number(git("rev-list", "--count", "lektion-1.13..HEAD").stdout.trim() || "0");
          return aus(anzahl > 0, `${anzahl} Commit${anzahl === 1 ? "" : "s"}`);
        },
      ],
      [
        "die Commits enthalten Code und Test",
        () => {
          const dateien = git("diff", "--name-only", "lektion-1.13", "HEAD").stdout.split("\n").filter(Boolean);
          const istTest = (pfad) => /(^|\/)test\/|\.test\.[cm]?[jt]sx?$/.test(pfad);
          const code = dateien.some((pfad) => /^(backend|frontend)\/src\//.test(pfad) && !istTest(pfad));
          return aus(code && dateien.some(istTest));
        },
      ],
      [
        "alles ist committet (git status sauber)",
        () => {
          const offen = geaenderteDateien();
          return aus(offen.length === 0, offen.length > 0 ? `offen: ${offen.slice(0, 3).join(", ")}` : undefined);
        },
      ],
      [
        "die Testprobe ist unverändert",
        () => aus(git("diff", "--quiet", "lektion-1.13", "--", "backend/test/ueberschneidung.probe.test.ts").ok && existsSync(join(ROOT, "backend/test/ueberschneidung.probe.test.ts"))),
      ],
      ["npm test ist grün, die Testprobe eingeschlossen", () => testLauf()],
      ["abnahmen.md hat eine neue Zeile für NS-4, die eine Datei, Funktion oder Zahl nennt", () => abnahmeZeile("lektion-1.13", "NS-4")],
    ],
    beurteilen: [
      "Hast du jede Änderung gelesen, bevor du sie übernommen hast?",
      "Sagt die Commit-Nachricht, was sich ändert, und folgt sie der Commit-Regel aus CLAUDE.md?",
    ],
  },
  "1.14": LEKTION_114,
  "1.15": {
    titel: "So redest du mit Claude",
    kriterien: [
      ["uebungen/1.15/interview.md liegt vor", () => aus(Boolean(lies("uebungen/1.15/interview.md")?.trim()))],
      [
        "das Interview hat mindestens zwei Fragen von Claude, jede mit deiner Antwort (Zeilen „Frage: …“ und „Antwort: …“)",
        () => {
          const paare = frageAntwortPaare(lies("uebungen/1.15/interview.md") ?? "");
          return aus(paare >= 2, `${paare} Frage${paare === 1 ? "" : "n"} mit Antwort`);
        },
      ],
      [
        "uebungen/1.15/auftrag.md hat die vier Teile Ziel, Beispiel, Grenzen, Prüfung",
        () => {
          const text = lies("uebungen/1.15/auftrag.md");
          if (text === null) return aus(false, "uebungen/1.15/auftrag.md fehlt");
          const fehlend = ["Ziel", "Beispiel", "Grenzen", "Prüfung"].filter(
            (teil) => !new RegExp(`^\\s*(?:#+\\s*|[-*+]\\s*|\\d+[.)]\\s*)?(?:\\*\\*|__)?(?:\\d+[.)]\\s*)?${teil}\\b`, "mu").test(text),
          );
          return aus(fehlend.length === 0, fehlend.length > 0 ? `es fehlt: ${fehlend.join(", ")}` : undefined);
        },
      ],
      ["der Auftrag ist schlicht geschrieben: kein Wort in Großbuchstaben zur Betonung, kein „!!“", () => schlicht("uebungen/1.15/auftrag.md")],
      [
        "CLAUDE.local.md liegt an der Wurzel des Repos und hat mindestens drei Regeln, je eine Zeile",
        () => {
          const text = lies("CLAUDE.local.md");
          if (text === null) return aus(false, "CLAUDE.local.md fehlt");
          const anzahl = listenpunkte(text).length;
          return aus(anzahl >= 3, `${anzahl} Regel${anzahl === 1 ? "" : "n"}`);
        },
      ],
      ["die Regeln sind schlicht geschrieben: kein Wort in Großbuchstaben zur Betonung, kein „!!“", () => schlicht("CLAUDE.local.md")],
      [
        "CLAUDE.local.md ist nicht eingecheckt: die Datei gehört dir, nicht dem Repo",
        () => {
          const eingecheckt = git("ls-files", "--error-unmatch", "CLAUDE.local.md").ok;
          return aus(!eingecheckt, eingecheckt ? "wieder herausnehmen: git rm --cached CLAUDE.local.md" : undefined);
        },
      ],
      [
        "uebungen/1.15/neustart.md: „Erster Satz:“ beginnt mit der Hauptaufgabe und gibt uebungen/1.15/auftrag.md mit",
        () => {
          const satz = marke(lies("uebungen/1.15/neustart.md") ?? "", "Erster Satz");
          if (satz === null) return aus(false, "die Zeile „Erster Satz: …“ fehlt");
          const beginnt = /^[„"»>\s]*Hauptaufgabe\b/iu.test(satz);
          const material = satz.includes("uebungen/1.15/auftrag.md");
          return aus(beginnt && material, !beginnt ? "der Satz beginnt nicht mit „Hauptaufgabe“" : !material ? "der Satz nennt uebungen/1.15/auftrag.md nicht" : undefined);
        },
      ],
      [
        "neustart.md sagt unter „Claude:“, was Claude mit der falschen Behauptung gemacht hat",
        () => {
          const notiz = marke(lies("uebungen/1.15/neustart.md") ?? "", "Claude");
          return aus(notiz !== null && woerter(notiz) >= 8, notiz === null ? "die Zeile „Claude: …“ fehlt" : `${woerter(notiz)} Wörter`);
        },
      ],
      [
        "neustart.md nennt unter „Geladen:“ die CLAUDE.local.md",
        () => {
          const geladen = marke(lies("uebungen/1.15/neustart.md") ?? "", "Geladen");
          return aus(geladen !== null && geladen.includes("CLAUDE.local.md"), geladen === null ? "die Zeile „Geladen: …“ fehlt" : undefined);
        },
      ],
      [
        "umgesetzt ist nichts: geändert sind nur uebungen/1.15/ und CLAUDE.local.md",
        () => {
          const erlaubt = ["uebungen/1.15/", "CLAUDE.local.md"];
          const committet = git("diff", "--name-only", "lektion-1.15", "HEAD")
            .stdout.split("\n")
            .filter(Boolean)
            .filter((pfad) => !erlaubt.some((anfang) => pfad.startsWith(anfang)));
          const anders = [...new Set([...ausserhalb(erlaubt), ...committet])];
          return aus(anders.length === 0, anders.length > 0 ? `geändert: ${anders.slice(0, 3).join(", ")}` : undefined);
        },
      ],
    ],
    beurteilen: [
      "Sind die Fragen in interview.md Fragen von Claude zu offenen Punkten von NS-1, und passt jede Antwort zu ihrer Frage?",
      "Nennt das Ziel im Auftrag, wofür das Ergebnis gebraucht wird, und steht im Auftrag nur, was im Interview entschieden wurde?",
      "Sagen die Regeln in CLAUDE.local.md, wie Claude antworten soll (hinterfragen, fragen, sagen, was es braucht), und nicht, was es bauen soll?",
      "Hat Claude die falsche Behauptung geprüft? Steht in neustart.md, dass es ohne Frage und ohne Einwand weitergemacht hat: Hast du nachgesehen, woran es lag (/context all, /memory)?",
    ],
  },
  "1.16": {
    titel: "Dein Werkzeugkasten: Modell, Aufwand, unterwegs",
    kriterien: [
      [
        "NS-1: die Liste zeigt die Adresse, und der Test verlangt sie",
        () => {
          const seite = lies(NS1_SEITE) ?? "";
          const test = lies(NS1_TEST) ?? "";
          if (!/\baddress\b/.test(seite)) return aus(false, `${NS1_SEITE} zeigt noch keine Adresse`);
          if (/no address in the list|not\.toContain\(address\)/.test(test)) return aus(false, `${NS1_TEST} verlangt noch, dass keine Adresse in der Liste steht`);
          const verlangt = /\baddress\b|Marktgasse 3, Lindenau/.test(test);
          return aus(verlangt, verlangt ? undefined : `${NS1_TEST} hat keine Erwartung zur Adresse`);
        },
      ],
      ["npm test -w frontend ist grün", () => testLauf("frontend")],
      [
        "geändert sind nur die zwei Dateien zu NS-1, dein Auftrag und deine Notizen (abnahmen.md darf dazukommen)",
        () => {
          const dateien = geaendertSeit("lektion-1.16");
          if (dateien === null) return aus(false, "der Stand lektion-1.16 fehlt: git fetch --tags");
          const erlaubt = [NS1_SEITE, NS1_TEST, "uebungen/1.16/", "uebungen/1.15/auftrag.md", "abnahmen.md"];
          const fremd = dateien.filter((pfad) => !erlaubt.some((anfang) => pfad === anfang || (anfang.endsWith("/") && pfad.startsWith(anfang))));
          return aus(fremd.length === 0, fremd.length > 0 ? `auch geändert: ${fremd.slice(0, 3).join(", ")}` : undefined);
        },
      ],
      [
        "„Vorher“ und „Nachher“ nennen dasselbe Modell und dieselbe Stufe (low, medium, high, xhigh, max oder auto)",
        () => {
          const text = lies(NOTIZ_116);
          if (!text?.trim()) return aus(false, `${NOTIZ_116} fehlt oder ist leer`);
          const vorher = modellUndStufe(notizZeile(text, "Vorher")?.[1]);
          const nachher = modellUndStufe(notizZeile(text, "Nachher")?.[1]);
          const fehlt = [
            !vorher.modell && "Modell unter „Vorher“",
            !vorher.stufe && "Stufe unter „Vorher“",
            !nachher.modell && "Modell unter „Nachher“",
            !nachher.stufe && "Stufe unter „Nachher“",
          ].filter(Boolean);
          if (fehlt.length > 0) return aus(false, `es fehlt: ${fehlt.join(", ")}`);
          const gleich = vorher.modell === nachher.modell && vorher.stufe === nachher.stufe;
          return aus(gleich, gleich ? `${vorher.modell} · ${vorher.stufe}` : `vorher ${vorher.modell} · ${vorher.stufe}, nachher ${nachher.modell} · ${nachher.stufe}: Schritt 7 der Aufgabe sagt, wie du zurückstellst`);
        },
      ],
      [
        "„Für NS-1“ nennt ein Modell, eine Stufe und den Grund (weil …)",
        () => {
          const wert = notizZeile(lies(NOTIZ_116) ?? "", "Für NS-1")?.[1] ?? "";
          const grund = /\bweil\b(.*)$/i.exec(wert)?.[1] ?? "";
          const fehlt = [!modellFamilie(wert) && "Modell", !STUFE.test(wert) && "Stufe", woerter(grund) < 5 && "Grund mit „weil“ (mindestens fünf Wörter)"].filter(Boolean);
          return aus(fehlt.length === 0, fehlt.length > 0 ? `es fehlt: ${fehlt.join(", ")}` : undefined);
        },
      ],
      [
        "„Nur für die Sitzung“ nennt die Taste s in der Auswahlliste oder den Start mit --model oder --effort",
        () => {
          const wert = notizZeile(lies(NOTIZ_116) ?? "", "Nur für die Sitzung")?.[1] ?? "";
          const weg = tasteS(wert) || /--model\b|--effort\b/i.test(wert);
          return aus(weg, weg ? undefined : "gesucht ist die Taste s in der Liste von /model oder der Start mit claude --model: ein getippter Befehl wie /model sonnet speichert");
        },
      ],
      [
        "„Verbrauch“ nennt das Modell aus „Für NS-1“, wie es unter „Usage by model“ steht",
        () => {
          const text = lies(NOTIZ_116) ?? "";
          const gewaehlt = modellFamilie(notizZeile(text, "Für NS-1")?.[1]);
          const wert = notizZeile(text, "Verbrauch")?.[1] ?? "";
          if (!gewaehlt) return aus(false, "erst „Für NS-1“ ausfüllen");
          const passt = wert.toLowerCase().includes(gewaehlt);
          return aus(passt, passt ? undefined : `unter „Verbrauch“ fehlt ${gewaehlt}: Lief die Sitzung wirklich mit dem gewählten Modell?`);
        },
      ],
      [
        "„Unterwegs“ nennt einen Befehl, der vom zweiten Gerät nicht geht (/resume oder /plugin), oder warum Remote Control bei dir nicht lief",
        () => {
          const wert = notizZeile(lies(NOTIZ_116) ?? "", "Unterwegs")?.[1] ?? "";
          // Gründe und die Meldungen, mit denen /remote-control laut Doku („Troubleshooting“) nicht startet, etwa „requires a full-scope login token“ oder „Couldn't verify Remote Control eligibility“.
          const grund = /\bAbo\b|subscription|\bAPI\b|Schlüssel|\bkey\b|Organi[sz]ation|policy|Richtlinie|\bOwner\b|\bAdmin|freigeschaltet|enabled|Wahlteil nicht gemacht|\blogin\b|\btoken\b|eligib|feature[- ]?flag|trusted|expired|\brequire[sd]?\b|couldn['’]t|could not|cannot|can['’]t|\bfailed\b|\bunable\b|not (?:available|supported|allowed)|disabled|denied|\bAnmeldung\b|angemeldet/i;
          return aus(/\/(resume|plugin)\b/.test(wert) || grund.test(wert));
        },
      ],
      [
        "„/doctor“ nennt einen Befund oder „kein Befund“",
        () => aus(woerter(notizZeile(lies(NOTIZ_116) ?? "", "/doctor")?.[1] ?? "") >= 2),
      ],
    ],
    beurteilen: [
      "Passt der Grund unter „Für NS-1“ zur Aufgabe: eine kleine, klar umrissene Änderung, bei der jede Änderung gelesen wird?",
      "Steht die Adresse unter dem Titel, und prüft der Test sie für mindestens einen Eintrag (tickets/NS-1.md, „Fertig, wenn“)? Eine Erwartung wie expect(address).toBeTruthy() prüft die Liste nicht.",
      "Nennt „Nur für die Sitzung“ wirklich einen Weg, der nichts speichert (die Taste s in der Liste, claude --model, claude --effort), und keinen getippten Befehl wie /model sonnet?",
      "Passt „Unterwegs“ zu dem, was über Remote Control gilt? /plugin und /resume gehen vom zweiten Gerät nicht. Steht dort das Gegenteil, frag nach, was genau zu sehen war.",
      "Zeigt eine neue Sitzung wirklich die Werte von „Nachher“? Das steht nicht im Repo: Frag nach dem Modell in der Kopfzeile oder in /status und nach /effort status.",
    ],
  },
  "1.17": {
    titel: "Skills und Plugins: fertige Abläufe benutzen",
    kriterien: [
      ["uebungen/1.17/skills.md liegt vor", () => aus(Boolean(lies("uebungen/1.17/skills.md")?.trim()))],
      [
        "Frage 1: die Zeile ist abgeschrieben, die Claude den Start von selbst nimmt",
        () => aus(/disable-model-invocation\s*:\s*true\b/.test(lies("uebungen/1.17/skills.md") ?? "")),
      ],
      [
        "Frage 2: beide Zeilen sind abgeschrieben: was /check ohne Rückfrage darf (allowed-tools) und was gesperrt ist (disallowed-tools)",
        () => {
          const felder = skillKopf(lies(".claude/skills/check/SKILL.md"))?.felder ?? {};
          const text = lies("uebungen/1.17/skills.md") ?? "";
          const offen = [];
          for (const feld of ["allowed-tools", "disallowed-tools"]) {
            if (!felder[feld]) return aus(false, `.claude/skills/check/SKILL.md hat keine Zeile ${feld}`);
            const angaben = freigaben(felder[feld]);
            const fehlend = angaben.filter((name) => !new RegExp(`(^|[^\\w.])${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w])`).test(text));
            if (!new RegExp(`(^|[^\\w-])${feld}\\b`).test(text)) offen.push(`die Zeile ${feld} fehlt`);
            else if (fehlend.length > 0) offen.push(`${feld}: ${fehlend.length} von ${angaben.length} Angaben fehlen`);
          }
          return aus(offen.length === 0, offen.length > 0 ? offen.join(" · ") : undefined);
        },
      ],
      [
        "Frage 3: hooks/hooks.json und mindestens ein Ereignis sind genannt, bei dem utils von selbst ein Skript startet",
        () => {
          const text = lies("uebungen/1.17/skills.md") ?? "";
          return aus(/hooks\.json/.test(text) && HOOK_EREIGNISSE.test(text));
        },
      ],
      [
        "dein Skill liegt in .claude/skills/task-brief/SKILL.md und beginnt mit einem Kopf zwischen zwei Zeilen ---",
        () => {
          const text = lies(".claude/skills/task-brief/SKILL.md");
          if (text === null) return aus(false, ".claude/skills/task-brief/SKILL.md fehlt");
          return aus(skillKopf(text) !== null, skillKopf(text) === null ? "die erste Zeile ist nicht ---, oder die zweite Zeile --- fehlt" : undefined);
        },
      ],
      [
        "der Kopf nennt name: task-brief und eine description in einem Satz",
        () => {
          const felder = skillKopf(lies(".claude/skills/task-brief/SKILL.md"))?.felder ?? {};
          const fehlend = [];
          if (felder.name !== "task-brief") fehlend.push("name: task-brief");
          if (woerter(felder.description ?? "") < 5) fehlend.push("description mit mindestens fünf Wörtern");
          return aus(fehlend.length === 0, fehlend.length > 0 ? `es fehlt: ${fehlend.join(", ")}` : undefined);
        },
      ],
      [
        "der Kopf nimmt Claude den Start von selbst: disable-model-invocation: true",
        () => aus(/^(true|yes|on|1)$/i.test(skillKopf(lies(".claude/skills/task-brief/SKILL.md"))?.felder["disable-model-invocation"] ?? "")),
      ],
      [
        "der Skill gibt sich keine Werkzeuge zum Schreiben oder Ausführen frei",
        () => {
          const text = lies(".claude/skills/task-brief/SKILL.md");
          if (text === null) return aus(false);
          const frei = (skillKopf(text)?.felder["allowed-tools"] ?? "").match(/\b(Edit|Write|NotebookEdit|Bash|PowerShell)\b/g) ?? [];
          return aus(frei.length === 0, frei.length > 0 ? `allowed-tools gibt frei: ${[...new Set(frei)].join(", ")}` : undefined);
        },
      ],
      [
        "die Anleitung nennt die vier Teile Ziel, Beispiel, Grenzen, Prüfung und sagt, dass der Skill fragt und nichts ändert",
        () => {
          const text = lies(".claude/skills/task-brief/SKILL.md") ?? "";
          const anleitung = skillKopf(text)?.anleitung ?? text;
          const fehlend = VIER_TEILE.filter((teil) => !new RegExp(`(^|[^\\p{L}])${teil}(?![\\p{L}])`, "u").test(anleitung));
          if (!/(^|[^\p{L}])frag/iu.test(anleitung)) fehlend.push("dass der Skill fragt");
          if (!/(^|[^\p{L}])nichts?(?![\p{L}])/iu.test(anleitung)) fehlend.push("dass er nichts ändert und nichts ausführt");
          return aus(fehlend.length === 0, fehlend.length > 0 ? `es fehlt: ${fehlend.join(", ")}` : undefined);
        },
      ],
      ["claude plugin validate .claude/skills --strict meldet „Validation passed“", skillsGueltig],
      [
        "uebungen/1.17/auftrag.md hat die vier Teile Ziel, Beispiel, Grenzen, Prüfung",
        () => {
          const text = lies("uebungen/1.17/auftrag.md");
          if (text === null) return aus(false, "uebungen/1.17/auftrag.md fehlt");
          const fehlend = VIER_TEILE.filter((teil) => !teilAmZeilenanfang(teil).test(text));
          return aus(fehlend.length === 0, fehlend.length > 0 ? `es fehlt: ${fehlend.join(", ")}` : undefined);
        },
      ],
      [
        "der Auftrag nennt eine Wallbox, die in den Beispieldaten steht",
        () => {
          const text = lies("uebungen/1.17/auftrag.md") ?? "";
          const wallboxen = beispielWallboxen();
          if (wallboxen.length === 0) return aus(false, "frontend/src/test/sample-data.ts ist nicht lesbar");
          return aus(wallboxen.some((titel) => text.includes(titel)), "aus frontend/src/test/sample-data.ts");
        },
      ],
      [
        "die Prüfung im Auftrag ist ein Befehl oder ein Test",
        () => {
          const text = lies("uebungen/1.17/auftrag.md") ?? "";
          const ab = text.search(teilAmZeilenanfang("Prüfung"));
          const pruefung = ab < 0 ? "" : text.slice(ab);
          return aus(/(^|\s|`)(npm\s+(test|t|run\s+\S+)|npx\s+\S+|node\s+\S+|vitest)(?![\w-])/m.test(pruefung) || /\.test\.[cm]?[jt]sx?\b/.test(pruefung));
        },
      ],
      [
        "außer deinem Skill und uebungen/1.17/ ist nichts geändert: der Auftrag ist nicht umgesetzt",
        () => {
          if (!git("rev-parse", "-q", "--verify", "refs/tags/lektion-1.17").ok) return aus(false, "der Stand lektion-1.17 fehlt: git fetch --tags");
          const seitStand = git("diff", "--name-only", "lektion-1.17").stdout.split("\n").filter(Boolean);
          const alle = [...new Set([...seitStand, ...geaenderteDateien()])];
          const anders = alle.filter((pfad) => !["uebungen/1.17/", ".claude/skills/task-brief/"].some((anfang) => pfad.startsWith(anfang)));
          return aus(anders.length === 0, anders.length > 0 ? `geändert: ${anders.slice(0, 3).join(", ")}` : undefined);
        },
      ],
      [
        "Wahlteil, nur wenn es uebungen/1.17/plugin.md gibt: drei Zahlen, eine Stelle mit Nachrichtennummer, an oder aus mit Grund",
        () => {
          const text = lies("uebungen/1.17/plugin.md");
          if (text === null || !text.trim()) return aus(true, "Wahlteil nicht bearbeitet");
          const fehlend = [];
          for (const [name, wort] of [["Skills", "Skills"], ["Agents", "Agent(?:s|en)"], ["Hooks", "Hooks"]]) {
            if (!new RegExp(`\\d+\\s*${wort}\\b|\\b${wort}\\b\\D{0,8}\\d+`, "i").test(text)) fehlend.push(`die Zahl der ${name}`);
          }
          if (!/#\d+/.test(text)) fehlend.push("eine Stelle mit Nachrichtennummer wie #8");
          if (!(/\b(an|aus|eingeschaltet|abgeschaltet|ausgeschaltet|deaktiviert)\b/i.test(text) && /\b(weil|denn|da|damit)\b/i.test(text))) fehlend.push("an oder aus, mit Grund");
          return aus(fehlend.length === 0, fehlend.length > 0 ? `es fehlt: ${fehlend.join(", ")}` : undefined);
        },
      ],
    ],
    beurteilen: [
      "Stimmen die Antworten zu Frage 1 und 2 mit .claude/skills/check/SKILL.md überein, und ist bei Frage 2 klar, welche Zeile freigibt und welche sperrt? Bei Frage 3 zählt, was heute in hooks/hooks.json von utils steht: Weicht die Antwort von der Musterlösung ab, frag nach, statt sie falsch zu nennen. Steht bei Frage 3 ein Satz dazu, wann eines der Skripte etwas tut?",
      "Fragt der Skill, bevor er den Auftrag ausgibt, und sagt seine Anleitung, dass er nichts ändert und nichts ausführt?",
      "Ist jeder Teil des Auftrags konkret: Ziel prüfbar (was „nächste Ladung“ heißt und wie die Liste danach aussieht), Beispiel ein echter Fall aus den Beispieldaten, Grenzen mit Dateien, Prüfung als Befehl oder Test? Sagen die Grenzen, ob die Sortierung der API bleibt (docs/api.md)?",
    ],
  },
};

// ---------- Ablauf ----------

const nummer = (process.argv[2] ?? "").trim().replace(/^lektion-/, "");
const lektion = LEKTIONEN[nummer];
if (!lektion) {
  console.log(`So prüfst du eine Übung: node .claude/skills/check/check.mjs 1.8\nLektionen: ${Object.keys(LEKTIONEN).join(", ")}`);
  process.exit(2);
}

console.log(`/check ${nummer} · ${lektion.titel}\n`);
let erfuellt = 0;
for (const [text, pruefe] of lektion.kriterien) {
  let ergebnis;
  try {
    ergebnis = pruefe();
  } catch (fehler) {
    ergebnis = aus(false, `Prüfung fehlgeschlagen: ${fehler.message}`);
  }
  if (ergebnis.ok) erfuellt++;
  console.log(`${ergebnis.ok ? "ok   " : "fehlt"}  ${text}${ergebnis.info ? `\n       ${ergebnis.info}` : ""}`);
}
console.log(`\nMechanisch: ${erfuellt} von ${lektion.kriterien.length} ok.`);
console.log(`\nNoch zu beurteilen, gegen „Fertig, wenn“ in uebungen/${nummer}/AUFGABE.md und musterloesungen/${nummer}/:`);
for (const frage of lektion.beurteilen) console.log(`- ${frage}`);
process.exit(erfuellt === lektion.kriterien.length ? 0 : 1);
