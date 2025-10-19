import {Node} from './Node.js';

/**
 * Element class — represents an HTML element node in the DOM tree.
 *
 * Extends Node with:
 *   - Tag name (`tagName`)
 *   - Attributes (id, class, etc.)
 *   - Attribute management (get/set)
 *   - Selector matching (`matches`)
 */

export class Element extends Node {
    constructor(tagName) {
        super();
        this.tagName = tagName.toUpperCase();
        this.attributes = new Map();
    }
    /** @override */
    get nodeType() {
        return 1; // ELEMENT_NODE
    }

    setAttribute(key,value) {
        const oldValue = this.getAttribute(key);
        if(oldValue === value) return;
        this.attributes.set(key,value);
        if(this.ownerDocument && (key === "class" || key === "id")) {
            this.ownerDocument.unregisterElement(this);
            this.ownerDocument.registerElement(this);
        }

    }
    getAttribute(key) {
        return this.attributes.get(key) ?? null;
    }

    matches(selector) {
        const tag = this.tagName.toLowerCase();
        const classAttr = this.getAttribute('class');
        const id = this.getAttribute('id');
        const classes = classAttr.split(/\s+/);
        return selector.split(/(?=[.#])/).every((part)=>{
            if(part.startsWith('.')) {
                return classes.includes(part.slice(1))
            }
            if(part.startsWith('#')) {
                return id === part.slice(1);
            }
            return tag === part;
        })
    }
}

