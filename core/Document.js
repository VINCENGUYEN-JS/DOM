import { Node } from './Node.js';
import { HTMLElement } from '../html/HTMLElement.js';
import { HTMLDivElement } from '../elements/HTMLDivElement.js';
import { HTMLButtonElement } from '../elements/HTMLButtonElement.js';
import {QueryCollection} from "../html/QueryCollection.js";

/**
 * Document class — represents the root of the DOM tree.
 *
 * Extends Node with:
 *   - Central indexing of elements by id, tag, and class
 *   - Query methods (getElementById, getElementByTagName, getElementsByClassName, etc.)
 *   - Tree-based search fallbacks (ByTree methods)
 *   - Element creation factory (`createElement`)
 *
 * This class mimics the browser’s `document` object.
 */

export class Document extends Node {
    constructor() {
        super();

        this.indexById = new Map();
        this.indexByTag = new Map();
        this.indexByClass = new Map();

        this.documentElement = this.createElement('html');
        this.body = this.createElement('body');
        this.documentElement.appendChild(this.body);
    }

    /**
     * 🔹 Registry Pattern (One-Dimensional Indexes)
     *
     * The Document maintains fast lookup tables (maps) for elements,
     * indexed by **id**, **class**, and **tagName**.
     * This allows constant-time retrieval for simple selectors,
     * without traversing the entire DOM tree.
     *
     * ---
     * ✅ Example Structure:
     *
     * By Id
     * {
     *   "header" -> <div id="header">,
     *   "footer" -> <div id="footer">
     * }
     *
     * By TagName
     * {
     *   "div"  -> [<div id="header">, <div id="footer">],
     *   "body" -> [<body>],
     *   "html" -> [<html>]
     * }
     *
     * By Class
     * {
     *   "container" -> [<div class="container main">, <div class="container">],
     *   "main"      -> [<div class="container main">]
     * }
     *
     * ---
     * ⚠️ Limitation:
     * The registry is **one-dimensional** — it only tracks elements by a single
     * attribute at a time (id, class, OR tagName).
     *
     * This means complex selectors like:
     *   - "div.container"  (tag + class)
     *   - "#header.main"   (id + class)
     *   - "div > span"     (combinators)
     *
     * cannot be resolved directly using the registry.
     * For those, the Document must fall back to **tree traversal**
     * or filtering on top of a registry lookup.
     */
    registerElement(el) {
        // Index by ID
        const id = el.getAttribute('id');
        if (id) this.indexById.set(id, el);

        // Index by tag
        const tag = el.tagName.toLowerCase();
        if (!this.indexByTag.has(tag)) {
            this.indexByTag.set(tag, []);
        }
        this.indexByTag.get(tag).push(el);

        // Index by class
        const classAttr = el.getAttribute('class');
        if (classAttr) {
            for (const cls of classAttr.split(/\s+/)) {
                if (!this.indexByClass.has(cls)) {
                    this.indexByClass.set(cls, []);
                }
                this.indexByClass.get(cls).push(el);
            }
        }
    }

    unregisterElement(el) {
        const id = el.getAttribute('id');
        if (id) this.indexById.delete(id);

        const tag = el.tagName.toLowerCase();
        const tagList = this.indexByTag.get(tag);
        if (tagList) {
            this.indexByTag.set(tag, tagList.filter(n => n !== el));
        }

        const classAttr = el.getAttribute('class');
        if (classAttr) {
            for (const cls of classAttr.split(/\s+/)) {
                const classList = this.indexByClass.get(cls);
                if (classList) {
                    this.indexByClass.set(cls, classList.filter(n => n !== el));
                }
            }
        }
    }

    /**
     * Factory pattern
     */
    createElement(tagName) {
        const tag = tagName.toLowerCase();
        let el;

        switch (tag) {
            case 'div':
                el = new HTMLDivElement();
                break;
            case 'button':
                el = new HTMLButtonElement();
                break;
            case 'body':
            case 'html':
                el = new HTMLElement(tag);
                break;
            default:
                el = new HTMLElement(tag);
        }

        el.ownerDocument = this; //document
        return el;
    }

    getElementById(id) {
        return this.indexById.get(id) ?? null;
    }

    /** Override **/
    get nodeType() {
        return 9; // DOCUMENT_NODE
    }

    /**
     * Decorator pattern
     * Wrap an object in another object.
     * Add or modify its behavior without changing the original class.
     *
     * we need a way to re-evaluate values by calling th function
     * const divs = doc.getElementByTagName("div");
     *
     * console.log(divs.length);       // 2
     * console.log(divs[0]);           // div1 (via Proxy array-like access)
     * console.log(divs.item(0));      // div1 (via item method)
     * console.log(divs.item(1));      // div2
     * console.log(divs.item(99));     // null (instead of undefined)
     */
    getElementByTagName(tagName) {
        return new QueryCollection(()=>this.indexByTag.get(tagName.toLowerCase()) ?? []);
    }

    getElementsByClassName(className) {
        return new QueryCollection(()=> {
            const classList = className.trim().split(/\s+/);
            if (classList.length === 0) return [];

            let results = this.indexByClass.get(classList[0]) ?? [];

            return results.filter(el => {
                const elementClass = el.getAttribute('class') ?? '';
                const elementClasses = elementClass.split(/\s+/);
                return classList.every(cls => elementClasses.includes(cls));
            });
        });
    }

    getElementByIdByTree(id) {
      const search = (node)=> {
          if(node.getAttribute('id') === id) {
              return node;
          }
          for(let childNodes of node.childNodes) {
              const found = search(childNodes);
              if(found) {
                  return found;
              }
          }
          return null;
      }
      return search(this.documentElement);
    }

    querySelector(selector) {
        let tag;
        let id = null;
        let classes = [];
        // Extract ID
        if (selector.includes("#")) {
            const [beforeId, afterId] = selector.split("#");
            selector = beforeId;
            id = afterId.includes(".") ? afterId.split(".")[0] : afterId;
            if (afterId.includes(".")) {
                classes = afterId.split(".").slice(1);
            }
        }
        if(selector.includes(".")) {
            const parts = selector.split(".");
            tag = parts[0] || '*';
            classes.push(...parts.slice(1));

        } else if(selector.length > 0) {
            tag = selector; // plain tag
        }

        let candidates = [];
        if (id) {
            const el = this.getElementById(id);
            if (el) candidates = [el]; // only 1 element with an ID
        } else
        if(tag !== '*') {
            candidates = this.indexByTag.get(tag.toLowerCase()) ?? [];
        } else if(classes.length > 0 ) {
            candidates = this.indexByClass.get(classes[0]) ?? [];
        }

        return candidates.filter((element)=>{
            if(tag!== '*' && tag.toLowerCase()!== element.tagName.toLowerCase()) {
                return false;
            }
            if(classes.length > 0) {
                const elClasses = (element.getAttribute('class') ?? "").split(/\s+/);
                if(!elClasses.every((elClass)=>classes.includes(elClass))){
                    return false;
                }
            }
            if (id && element.getAttribute("id") !== id) {
                return false;
            }
            // It has to match the exact same element + id and class
            return true;
        })
    }

    getElementsByTagNameByTree(tagName) {
        const matches = [];
        const target = tagName.toLowerCase();

        const search = node => {
            if (node.tagName?.toLowerCase() === target) {
                matches.push(node);
            }
            for (let child of node.childNodes) {
                search(child);
            }
        };

        search(this.documentElement);
        return matches;
    }

    getElementByClassNameByTree(className) {
        const matches = [];

        const search = node => {
            const classAttr = node.getAttribute?.('class') ?? '';
            const classList = classAttr.split(/\s+/);
            if (classList.includes(className)) {
                matches.push(node);
            }
            for (let child of node.childNodes) {
                search(child);
            }
        };

        search(this.documentElement);
        return matches;
    }
}
