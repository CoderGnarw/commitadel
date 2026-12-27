---
id: python-2-1
track: python
module: python-2
title: "Variables — giving names to things (simple)"
estMinutes: 25
goals: [general, data, game-logic, web-backend]
reviewTags: [variables, types, assignment]
license: CC-BY-SA-4.0
lang: de
---

# Variablen — Dinge benennen (einfache Sprache)

**Nach dieser Lektion kannst du:** einen Wert speichern, ihm einen klaren Namen geben und ihn später ändern.

> **Warum gibt es das?**
> Ohne Variablen ist ein Programm wie Kochen ohne Schüsseln. Alles bleibt liegen. Eine **Variable** gibt einem Wert einen **Namen und einen Ort**. So kann dein Code ihn später lesen und ändern.

## Schritt 1 — Die Idee (Konzept)

Stell dir zwei Schachteln vor. Du schreibst ein Schild an jede: `punkte` und `spielerin`. In die erste Schachtel legst du die Zahl `42`. In die zweite das Wort `"Ada"`. Auf Python:

```python
punkte = 42
spielerin = "Ada"
```

Das `=` Zeichen bedeutet **nicht** „gleich" wie in Mathe. Es bedeutet: **nimm den Wert rechts und speichere ihn im Namen links.**

## Schritt 2 — Deine Reihe (interaktiv)

Erstelle in der Box unten eine Variable `punkte` mit dem Wert `10`. Erstelle außerdem `spielerin` mit dem Wert `"Sam"`. Drücke **Ausführen**.

```yaml
id: python-2-1-ex1
language: python
starter: |
  # dein Code hier
hints:
  tier1: Welche Zeile speichert einen Wert in einem Namen?
  tier2: Schreibe zwei Zeilen: punkte = 10 und spielerin = "Sam".
  tier3: |
    punkte = 10
    spielerin = "Sam"
tests:
  - name: "punkte ist 10"
    code: |
      assert punkte == 10
  - name: "spielerin ist Sam"
    code: |
      assert spielerin == "Sam"
```

## Schritt 3 — Was passiert, wenn…? (Experiment)

Ändere den Code so:

```python
punkte = 10
punkte = 99
print(punkte)
```

**Sag es zuerst voraus** (Pflicht): Was wird ausgegeben — `10`, `99` oder ein Fehler?

> **Was du gelernt hast:** Eine Variable kann **neu belegt** werden. Der alte Wert wird einfach ersetzt.

## Schritt 4 — Typische Fehler

> **⚠ Typische Fehler mit Variablen**
> 1. `punkte = zehn` → Python kennt `zehn` nicht. Wörter brauchen Anführungszeichen: `"zehn"`.
> 2. `Punkte` vs `punkte` → Python sieht **zwei verschiedene Namen**. Bleib bei kleinschreibung_mit_unterstrich.
> 3. `punkte == 10` beim Speichern → `==` **vergleicht**, `=` **speichert**.

## Schritt 5 — Rückfrage (Pflicht)

Erkläre mit eigenen Worten: **Was ist der Unterschied zwischen `=` und `==`?** Zwei Sätze genügen.

## Schritt 6 — Debug-Herausforderung (Pflicht)

Dieser Code ist kaputt. **Korrigiere ihn**, damit er `Hallo, Ada` ausgibt:

```python
name = "Ada"
print("Hallo, " name)
```

<details>
<summary>Hinweise (nur wenn du willst)</summary>

**Hinweis 1:** Python muss wissen, wo ein Text endet.
**Hinweis 2:** Das Komma `,` gibt `print` mehrere Dinge: `print(a, b)`.
**Hinweis 3:** `print("Hallo, ", name)`.

</details>

## Zusammenfassung

- Eine **Variable** ist eine benannte Box für einen Wert.
- `name = wert` **speichert**; `name == wert` **vergleicht**.

## Kurzcheck

1. *(MC)* Welche Zeile speichert 7 in `leben`? → `leben = 7`
2. *(vorhersagen)* Nach `x = 1` dann `x = x + 1`, was ist `x`? → `2`
3. *(MC)* Welcher Name passt? → `spieler_punkte`
4. *(Rückfrage)* Erkläre `=` in einem Satz.
