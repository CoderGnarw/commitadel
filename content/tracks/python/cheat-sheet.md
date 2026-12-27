---
id: python-cheat-sheet
track: python
title: "Python cheat sheet"
license: CC-BY-SA-4.0
---

# Python cheat sheet

Print-friendly reference for the Python core path.

## Variables and types
```python
name = "Ada"      # string (text)
age = 36          # int (whole number)
price = 9.5       # float (decimal)
is_admin = True   # bool (True/False)
nothing = None    # no value
```

## Input and output
```python
print("Hello", name)     # show text
age = input("Your age: ")  # read text (always a string)
age = int(age)             # convert to a number
```

## Lists and dicts
```python
scores = [1, 2, 3]
scores.append(4)
first = scores[0]        # index starts at 0

user = {"name": "Ada", "age": 36}
print(user["name"])
```

## Control flow
```python
if age >= 18:
    print("adult")
elif age >= 13:
    print("teen")
else:
    print("kid")

for i in range(3):       # 0, 1, 2
    print(i)

while lives > 0:
    lives = lives - 1
```

## Functions
```python
def greet(name):
    return "Hello, " + name

print(greet("Ada"))
```

## Files
```python
with open("data.txt", "r") as f:
    text = f.read()
with open("out.txt", "w") as f:
    f.write("hi")
```

## Errors
```python
try:
    number = int("abc")
except ValueError:
    print("That is not a number")
```

## Common mistakes
1. `=` stores, `==` compares.
2. Names are case-sensitive: `Score` ≠ `score`.
3. Indent with 4 spaces, never mix tabs.
4. Indexes start at 0; the last item is `list[len(list) - 1]`.
