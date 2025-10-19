import {HTMLElement} from "../html/HTMLElement.js";

export class HTMLButtonElement extends HTMLElement {
    constructor() {
        super("button");
        this.disabled = false;
    }
    click() {
        if(!this.disabled) {
            super.click();
        }
    }
}