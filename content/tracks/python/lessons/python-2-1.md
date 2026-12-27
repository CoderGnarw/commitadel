---
id: python-2-1
track: python
module: python-2
title: "Variables — giving names to things"
estMinutes: 25
goals: [general, data, game-logic, web-backend]
reviewTags: [variables, types, assignment]
achievementTriggers: [first-stone]
media:
  - type: diagram
    ref: ./media/boxes-and-names.svg
    alt: "Two labeled boxes: one holds the number 42 (label: score), one holds the word Ada (label: player)"
  - type: youtube
    id: dQw4w9WgXcQ
    title: "Variables in 5 minutes (external video)"
    channel: "Example Channel"
    note: "Optional overview — English captions available"
---

# Variables — giving names to things

**After this lesson you can:** store a value in your program, give it a clear name, and change it later. That is the foundation of every program you will ever write.

> **WHY does this exist?**
> A program without variables would be like cooking without bowls: every ingredient stays where it was, and you can't combine anything. Variables give your data a **name and a place**, so your code can read and change it later. When a game remembers your score, that's a variable.

## Step 1 — Watch the idea (concept)

Imagine two cardboard boxes on a table. You write a label on each: `score` and `player`. You put the number `42` in the first box, and the word `"Ada"` in the second. In Python:

```python
score = 42
player = "Ada"
```

Reading it out loud: *"score is 42. player is Ada."* The `=` sign does **not** mean "equals" like in math class. It means: **take the value on the right, store it in the name on the left.**

## Step 2 — Your turn (interactive)

In the editor below, create a variable called `score` with the value `10`, and a variable `player` with the value `"Sam"`. Press **Run**.

```yaml
id: python-2-1-ex1
language: python
starter: |
  # your code here
hints:
  tier1: Which line stores a value in a name?
  tier2: Write two lines: score = 10 and player = "Sam".
  tier3: |
    score = 10
    player = "Sam"
tests:
  - name: "score is 10"
    code: |
      assert score == 10, f"score is {score}, expected 10"
  - name: "player is \"Sam\""
    code: |
      assert player == "Sam", f"player is {player}"
```

## Step 3 — What breaks if…? (experiment)

Change step 2's code to:

```python
score = 10
score = 99
print(score)
```

**Predict first** (this is required): what will print — `10`, `99`, or an error? Write your guess, then run it.

> **What you just learned:** a variable can be **re-assigned**. The old value is simply replaced — boxes can be emptied and refilled. If you guessed `99`, you already think like a programmer.

## Step 4 — Common mistakes

> **⚠ Common mistakes with variables**
> 1. `score = ten` → Python doesn't know `ten`. Words need quotes: `"ten"`. Numbers don't: `10`.
> 2. `Score` vs `score` → Python treats these as **two different names**. Stick to lowercase with underscores: `high_score`.
> 3. `score == 10` in an assignment → `==` **compares**, `=` **stores**. Beginners swap these constantly; now you won't.

## Step 5 — Teach-back (required)

In your own words: **what is the difference between `=` and `==`?** Two sentences are enough.

*(Any honest attempt passes — a model answer appears after you submit: "`=` stores a value into a name. `==` asks whether two values are the same.")*

## Step 6 — Debug challenge (required)

This code is broken. **Fix it** so it prints `Hello, Ada`:

```python
player_name = "Ada"
print("Hello, " player_name)
```

<details>
<summary>Hint ladder (only if you want it)</summary>

**Hint 1 (nudge):** Python needs to know where one piece of text ends and the next begins.
**Hint 2 (guide):** The comma `,` is how `print` receives several things: `print(a, b)`.
**Hint 3 (solution):** `print("Hello, ", player_name)` — or nicer: `print("Hello, " + player_name)`.

</details>

## Step 7 — Watch more (optional video)

*(Embedded video card here — needs internet. Everything above works offline.)*

## Recap

- A **variable** is a named box for a value.
- `name = value` **stores**; `name == value` **compares**.
- Names: lowercase, underscores, consistent. Values can be replaced any time.

## Micro-check (3–5 questions)

1. *(MC)* Which line stores the value 7 in `lives`? → `lives = 7` ✓ / `lives == 7` / `7 = lives`
2. *(predict)* After `x = 1` then `x = x + 1`, what is `x`? → `2`
3. *(MC)* Which name follows the style rules? → `player_score` ✓ / `PlayerScore` / `player score`
4. *(teach-back)* Explain `=` in one sentence.
