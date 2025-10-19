import {EventTarget} from "./EventTarget.js";

/**
 * Base Node class — the foundation of the DOM tree.
 *
 * All other node types (Document, Element, etc.) inherit from this.
 * It manages:
 *   - Tree structure via `childNodes`
 *   - Document ownership (`ownerDocument`)
 *   - Element registration/unregistration
 *   - Event handling (through EventTarget)
 *   Think of it as collection of node
 */
export class Node extends EventTarget {
    constructor() {
        super();
        this.childNodes = [];
        // Centralize owner document
        this.ownerDocument = null;
        // this is for event target (bubble)
        this.parentNode = null;
    }

    get nodeType() {
        return 0; // GENERIC_NODE
    }

    /**
     * Appends a child node to the current node’s `childNodes` array.
     *
     * This method also handles setting up the `ownerDocument` reference and
     * registering the node with the document (if applicable).
     *
     * ⚠️ This is important when nodes are manually created using `new HTMLDivElement()` or other constructors,
     * since those nodes don't automatically have their `ownerDocument` set.
     *
     * @param {Node} node - The child node to append.
     */
    appendChild(node) {
        node.parentNode = this; // 🔗 Link back to parent
        this.childNodes.push(node);
        // If the node does not yet have an ownerDocument, assign it
        // using this node's document or this node itself as fallback
        if (!node.ownerDocument) {
            node.ownerDocument = this.ownerDocument ?? this;
        }

        // Register the node with the owning document for indexing (e.g. by id/class)
        node.ownerDocument.registerElement?.(node);
    }


    removeChild(node) {
        this.childNodes = this.childNodes.filter(n => n !== node);
        node.ownerDocument.unregisterElement?.(node);
    }
}