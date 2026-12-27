---
id: python-1-1
track: python
module: python-1
title: "Your first program — hello, citadel"
estMinutes: 30
goals: [general, data, game-logic, web-backend]
reviewTags: [setup, print, first-program]
achievementTriggers: [first-stone]
media:
  - type: youtube
    id: abc123example
    title: "Installing Python in 5 minutes"
    channel: "Example Channel"
    note: "Optional — English captions available"
---

# Your first program — hello, citadel

**After this lesson you can:** install Python, run a program, and make the computer say words. That is the first stone of your citadel.

> **WHY does this exist?**
> Programming is giving the computer very small, very exact instructions. The first thing every programmer learns is how to make the computer **show something**. If you can do that, you can check your own work — and that is the heart of learning to code.

## Step 1 — Install Python (concept)

Windows: download Python from python.org and tick **"Add Python to PATH"**. Linux: `sudo apt install python3` (Debian/Ubuntu), `sudo dnf install python3` (Fedora), `sudo pacman -S python` (Arch). Check it works by opening a terminal and typing:

```bash
python3 --version
```

## Step 2 — Say hello (interactive)

Type this into the editor and press **Run**:

```yaml
id: python-1-1-ex1
language: python
starter: |
  print("Hello, citadel")
hints:
  tier1: The print function shows text on the screen.
  tier2: Write: print("Hello, citadel")
  tier3: |
    print("Hello, citadel")
tests:
  - name: "prints Hello, citadel"
    code: |
      import io, contextlib
      buf = io.StringIO()
      with contextlib.redirect_stdout(buf):
          print("Hello, citadel")
      assert buf.getvalue().strip() == "Hello, citadel"
```

✅ Check: the console shows `Hello, citadel`.

## Step 3 — What breaks if…? (experiment)

Change the quotes to nothing: `print(Hello, citadel)`. **Predict first**: what happens? Then run it.

> **What you just learned:** Python treats bare words as **names**. Text must live inside quotes — that is a **string**.

## Step 4 — Common mistakes

> **⚠ Common mistakes on your first program**
> 1. `print "Hello"` → Python 3 needs parentheses: `print("Hello")`.
> 2. Mixing quote types: `"Hello'` → both ends must match.
> 3. Forgetting to save the file before running. The editor runs the code you see, so this is rare — but it still bites.

## Step 5 — Teach-back (required)

In your own words: **what does `print` do?** One sentence is enough.

## Step 6 — Debug challenge (required)

This code should print `Commitadel`, but it prints an error. **Fix it**:

```python
message = Commitadel
print(message)
```

<details>
<summary>Hint ladder</summary>

**Hint 1:** The error says `NameError`. Python thinks `Commitadel` is a name.
**Hint 2:** Text needs quotes: `"Commitadel"`.
**Hint 3:** `message = "Commitadel"`

</details>

## Recap

- `print(text)` shows text on the screen.
- Text lives inside quotes: `"like this"`.
- Python reads top to bottom, one line at a time.

## Micro-check (3–5 questions)

1. *(MC)* Which line prints `Hi`? → `print("Hi")` ✓ / `print "Hi"` / `print(Hi)`
2. *(predict)* What does `print("a", "b")` print? → `a b`
3. *(teach-back)* What is a string in one sentence?
