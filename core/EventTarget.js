/**
 * 🌐 EventTarget (Core Event System)
 *
 * Base class representing any object capable of **receiving and dispatching events**.
 *
 * In the real DOM, nearly every construct inherits from `EventTarget`:
 * - Window
 * - Document
 * - Node
 * - Element
 *
 * This custom version provides a minimal, educational re-implementation.
 *
 * 🧠 Mnemonic — “Every Node Eventually Has Divs”:
 * - E → **EventTarget** (can listen & dispatch)
 * - N → **Node** (can belong to a tree)
 * - E → **Element** (has tagName & attributes)
 * - H → **HTMLElement** (HTML-specific behavior)
 * - D → **DivElement** (specific tag, e.g. `<div>`)
 *
 * Think of this class as a **collection of event channels**.
 */
export class EventTarget {
    constructor() {
        /**
         * Internal registry of event listeners.
         * Keys are event types (e.g., "click"), values are arrays of callbacks.
         *
         * @type {Record<string, Function[]>}
         */
        this._listeners = {};

        /**
         * Optional link to a parent node, used for event bubbling.
         * Assigned by higher-level structures like `Node` or `Element`.
         */
        this.parentNode = null;
    }

    // --------------------------------------------------------
    // 🧩 Event Listener Management
    // --------------------------------------------------------

    /**
     * Registers a callback for a specific event type.
     *
     * @param {string} type - The name of the event (e.g., "click").
     * @param {Function} callback - The function to invoke when the event fires.
     *
     * Example:
     * ```js
     * button.addEventListener("click", (e) => console.log("Clicked!", e));
     * ```
     */
    addEventListener(type, callback) {
        if (!this._listeners[type]) {
            this._listeners[type] = [];
        }
        this._listeners[type].push(callback);
    }

    /**
     * Removes a previously registered event listener.
     *
     * @param {string} type - The event type to remove (e.g., "click").
     * @param {Function} callback - The exact function reference used in `addEventListener`.
     *
     * Example:
     * ```js
     * const onClick = () => console.log("Click!");
     * el.addEventListener("click", onClick);
     * el.removeEventListener("click", onClick);
     * ```
     */
    removeEventListener(type, callback) {
        const list = this._listeners[type];
        if (!list) return;
        this._listeners[type] = list.filter(fn => fn !== callback);
    }

    // --------------------------------------------------------
    // 🚀 Event Dispatching
    // --------------------------------------------------------

    /**
     * Dispatches an event, invoking all listeners registered for that event type.
     *
     * Supports basic **bubbling** if `event.bubbles` is `true`
     * and the target has a `parentNode`.
     *
     * @param {{ type: string, bubbles?: boolean, [key: string]: any }} event
     *        The event object. Must include at least `type`.
     *
     * Example:
     * ```js
     * div.dispatchEvent({ type: "click", bubbles: true });
     * ```
     */
    dispatchEvent(event) {
        if (!event || typeof event.type !== "string") {
            throw new Error("Invalid event object — must include a string 'type' property.");
        }

        event.target ??= this;
        event.currentTarget = this;

        // 1️⃣ Run all listeners for this target
        const listeners = this._listeners[event.type];
        if (listeners) {
            for (const callback of listeners) {
                callback.call(this, event);
                if (event.propagationStopped) return; // stopPropagation mimic
            }
        }

        // 2️⃣ Bubble up if requested and a parent exists
        if (event.bubbles && this.parentNode) {
            this.parentNode.dispatchEvent(event);
        }
    }
}
