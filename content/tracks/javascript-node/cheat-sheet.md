---
id: js-cheat-sheet
track: javascript-node
title: "JavaScript & Node cheat sheet"
license: CC BY-SA 4.0
---

# JavaScript & Node cheat sheet

Print-friendly reference for the JavaScript/Node core path.

## Values and variables
```javascript
let name = "Ada";     // can change
const pi = 3.14;      // cannot be re-assigned
let isAdmin = true;   // boolean
let scores = [1, 2, 3]; // array
let user = { name: "Ada" }; // object
```

## Output
```javascript
console.log("Hello", name);
console.error("something went wrong");
```

## Control flow
```javascript
if (age >= 18) {
  console.log("adult");
} else {
  console.log("minor");
}

for (let i = 0; i < 3; i++) {
  console.log(i);
}

for (const s of scores) {
  console.log(s);
}

while (lives > 0) {
  lives--;
}
```

## Functions
```javascript
function greet(name) {
  return "Hello, " + name;
}

const greetArrow = (name) => "Hello, " + name;
```

## Arrays and objects
```javascript
scores.push(4);
const first = scores[0];
const { name } = user;      // destructuring
user.age = 36;
```

## Async
```javascript
const response = await fetch(url);
const data = await response.json();
```

## Node
```javascript
const fs = require("fs");
fs.writeFileSync("out.txt", "hi");
```

## Common mistakes
1. `"3" + 1` is `"31"` — use `Number("3") + 1` for math.
2. `const` cannot be re-assigned.
3. `==` coerces types; prefer `===`.
4. Array indexes start at 0.
