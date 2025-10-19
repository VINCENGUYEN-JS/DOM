export class Event {
    constructor(type,options = {}) {
        this.type = type;
        this.bubbles = options.bubbles ?? false;
        this.cancellable = options.cancelable ?? false;

        this.target = null;
        this.currentTarget = null;

        this.defaultPrevented = false;
        this.propogationStopped = false;
    }

    preventDefault() {
        if(this.cancellable) {
            this.defaultPrevented = true;
        }
    }
    stopPropagation() {
        this.propogationStopped = true;
    }
}