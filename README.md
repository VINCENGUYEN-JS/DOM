# 🏗️ Custom DOM Implementation (JavaScript)

A simplified **Document Object Model (DOM)** written in **JavaScript**, built to illustrate how browsers internally manage and interact with HTML documents.

This project explores core DOM principles such as:

- 🌳 Node Tree Structure
- ⚡ Event Handling
- 🏷️ Element Attributes
- 🧩 Registry Pattern (fast lookups by ID, class, tag)
- 🔍 Tree Traversal Queries
- 🏭 Factory Pattern for Element Creation

---

## 🌳 DOM Tree Basics

When you write HTML like:

```html
<header>
  <h1>Hello World</h1>
  <p>This is a document</p>
</header>
```

The browser internally builds a DOM tree equivalent to
```js
const header = document.createElement("header");
const h1 = document.createElement("h1");
h1.textContent = "Hello World";

const p = document.createElement("p");
p.textContent = "This is a document";

header.appendChild(h1);
header.appendChild(p);
document.body.appendChild(header);
```
--------------------
📦 Project Structure

| Class                                  | Description                                                |
| -------------------------------------- | ---------------------------------------------------------- |
| **EventTarget**                        | Base event system (`addEventListener`, `dispatchEvent`)    |
| **Event**                              | Represents a dispatched event, with bubbling & propagation |
| **Node**                               | Generic DOM node with `childNodes` and hierarchy logic     |
| **Element**                            | Adds `tagName` + `attributes`                              |
| **HTMLElement**                        | Base class for HTML-specific elements                      |
| **HTMLDivElement / HTMLButtonElement** | Specialized subclasses for HTML elements                   |
| **Document**                           | Root of the tree; handles registry pattern & query methods |
| **QueryCollection**                    | Array-like query result with `.item()` and proxy access    |

-------------------
⚡ Event System (Core)

The event system consists of two key classes:

EventTarget — adds listener registration, removal, and dispatching.

Event — represents an event object with bubbling, cancelation, and propagation control.
🔧 Example

```js
import {EventTarget} from "./core/EventTarget.js";
import {Event} from "./Event.js";

const root = new EventTarget();
const child = new EventTarget();
child.parentNode = root;

root.addEventListener("ping", (e) => {
    console.log("Root heard event from:", e.target === child ? "child" : "self");
});

child.addEventListener("ping", (e) => {
    console.log("Child heard it first!");
});

child.dispatchEvent(new Event("ping", {bubbles: true}));
```

✅ Output

Child heard it first!
Root heard event from: child

🧠 Event Propagation Model

The event flow mirrors a simplified version of the browser’s DOM system:

Capture phase (not implemented here — optional extension)

Target phase → the node that triggered the event

Bubble phase → event bubbles upward via parentNode references

✋ Stopping Propagation

If an event handler calls event.stopPropagation(), the event will not bubble to ancestors.

```js
child.addEventListener("ping", (e) => {
console.log("Child handled it");
e.stopPropagation();
});

root.addEventListener("ping", () => {
console.log("This never runs");
});

child.dispatchEvent(new Event("ping", { bubbles: true }));
```

✅ Output

Child handled it

🧩 Event Object Overview

| Property             | Type      | Description                                    |
| -------------------- | --------- | ---------------------------------------------- |
| `type`               | `string`  | Name of the event (e.g., `"click"`, `"input"`) |
| `target`             | `Node`    | The original node that dispatched the event    |
| `currentTarget`      | `Node`    | The node currently processing the event        |
| `bubbles`            | `boolean` | Whether the event bubbles up to ancestors      |
| `cancelable`         | `boolean` | Whether `preventDefault()` can be called       |
| `defaultPrevented`   | `boolean` | Whether the default action was prevented       |
| `propagationStopped` | `boolean` | Whether propagation was stopped manually       |



------------------
🔑 Key Patterns
1. Registry Pattern

The Document maintains internal indexes for fast lookups by ID, class, and tag.
```js
// By ID
indexById = {
  "header": <header id="header">...</header>
};

// By Tag
indexByTag = {
  "div": [<div>...</div>, <div>...</div>]
};

// By Class
indexByClass = {
  "container": [<div class="container">...</div>]
};
```

✅ Fast: doc.getElementById("header")
⚠️ Limit: Doesn’t handle compound selectors like div.red#main.

------------
2. Tree Traversal Fallback

When registry lookups fail (e.g., for complex selectors like div.red#main),
the system performs manual tree traversal:
```js
doc.querySelectorAll("div.red#main");
// Walks the DOM tree recursively, matching tag, class, and ID
```
-------------
3. Factory Pattern

createElement() dynamically returns the correct subclass based on tag name
```js
doc.createElement("div");    // → HTMLDivElement
doc.createElement("button"); // → HTMLButtonElement
doc.createElement("body");   // → HTMLElement
```

--------------
🔍 Example Usage

```js
import { Document } from "./dom/Document.js";

const doc = new Document();
// Create a div
const div = doc.createElement("div");
div.setAttribute("id", "header");
div.setAttribute("class", "container red");

doc.body.appendChild(div);

// Query it back
console.log(doc.getElementById("header"));   // <div id="header" class="container red">
console.log(doc.querySelectorAll(".red"));   // [div]
console.log(doc.querySelectorAll("div.red")) // [div]
```
--------------
⚖️ Live vs Static Collections

When querying the DOM, the result can be live (auto-updating) or static (snapshot at query time).

🧬 Live Collections

A live collection automatically updates when the DOM changes.
If you add or remove elements that match the query, the collection reflects those changes immediately.


```js
Examples:

document.getElementsByTagName()

document.getElementsByClassName()

element.children

const items = document.getElementsByTagName("li"); // Live HTMLCollection
console.log(items.length); // 1

const li = document.createElement("li");
document.querySelector("ul").appendChild(li);

console.log(items.length); // 2 (updated automatically)
```

📸 Static Collections

A static collection (or snapshot) represents the state of the DOM when the query was made.
It does not update automatically after changes.


```js
Examples:

document.querySelectorAll()

element.querySelectorAll()

const items = document.querySelectorAll("li"); // Static NodeList
console.log(items.length); // 1

const li = document.createElement("li");
document.querySelector("ul").appendChild(li);

console.log(items.length); // Still 1 (not updated)
```

🧩 Summary

| Query Method               | Returns        | Type      | Updates on DOM change? |
| -------------------------- | -------------- | --------- | ---------------------- |
| `getElementsByTagName()`   | HTMLCollection | 🟢 Live   | ✅ Yes                  |
| `getElementsByClassName()` | HTMLCollection | 🟢 Live   | ✅ Yes                  |
| `children`                 | HTMLCollection | 🟢 Live   | ✅ Yes                  |
| `querySelectorAll()`       | NodeList       | 🔴 Static | ❌ No                   |

💡 Tip: Static collections are more predictable and efficient — most modern code (and this custom DOM) uses the static model.

--------------
🚀 Roadmap

Support nested selectors (section div.red)

Support attribute selectors ([data-id="123"])

--------------
📚 Learning Notes

This project is a teaching tool, not a full DOM replacement.
It’s designed to help you understand:

🌲 How DOM trees are structured and traversed

⚡ How event systems work internally

🧭 How registries and indexes enable fast lookups

🔍 How query selector logic can be implemented from scratch

Support pseudo-selectors (:first-child, :last-child)