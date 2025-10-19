import {Element} from "../core/Element.js";

export class HTMLElement extends  Element {
    constructor(tagName) {
        super(tagName);
        this.style = {};
        this.innerHTML = "";
    }
    click() {
        super.dispatchEvent({type:"click"});
    }
}