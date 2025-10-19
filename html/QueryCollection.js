export class QueryCollection {
    constructor(sourceFn) {
        this.sourceFn = sourceFn;
        return new Proxy(this, {
            get(target, prop) {
                if (prop === "length") return target.items.length;
                if (typeof prop === 'string' && !isNaN(prop)) {
                    return target.items[Number(prop)];
                }
                if (prop === Symbol.iterator) return target[Symbol.iterator].bind(target);
                return target[prop];
            }
        });
    }

    get items() {
        return this.sourceFn();
    }

    item(index) {
        return this.items[index] ?? null;
    }

    [Symbol.iterator]() {
        return this.items[Symbol.iterator]();
    }
}
