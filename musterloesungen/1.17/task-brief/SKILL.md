---
name: task-brief
description: Macht aus einem vagen Satz einen Auftrag mit Ziel, Beispiel, Grenzen und Prüfung. Fragt nach, was fehlt, und gibt nur den Auftrag aus.
argument-hint: "[Satz oder Ticket]"
disable-model-invocation: true
---

Eingabe: $ARGUMENTS

1. Lies, was die Eingabe nennt: Ticket, Datei, Log. Ändere nichts.
2. Frag mich, was für Ziel, Beispiel, Grenzen und Prüfung noch fehlt. Höchstens drei Fragen auf einmal. Warte auf meine Antwort.
3. Gib den Auftrag in vier Teilen aus, jeder Teil beginnt mit seinem Namen: Ziel, Beispiel, Grenzen, Prüfung. Führ ihn nicht aus.
