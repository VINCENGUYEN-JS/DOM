import {Document} from "../core/Document.js";
import {QueryCollection} from '../html/QueryCollection.js';

test("return HTML DOM live",()=>{
    const doc = new Document();
    const div = doc.createElement("div");
    const htmlCollection = doc.getElementByTagName("div");
    doc.appendChild(div);
    expect(htmlCollection.items.length).toBe(1);
    const secondDiv = doc.createElement("div");
    doc.appendChild(secondDiv);
    expect(htmlCollection.items.length).toBe(2);
})

test("removing elements updates live collection", () => {
    const doc = new Document();
    const div = doc.createElement("div");
    doc.body.appendChild(div);
    const htmlCollection = doc.getElementByTagName("div");
    expect(htmlCollection.items.length).toBe(1);

    doc.body.removeChild(div);
    expect(htmlCollection.items.length).toBe(0); // live update
});


describe('QueryCollection', () => {
    let mockData;
    let collection;

    beforeEach(() => {
        // Create a dynamic array of mock elements
        mockData = [{ name: 'a' }, { name: 'b' }, { name: 'c' }];
        collection = new QueryCollection(() => mockData);
    });

    test('should return correct length', () => {
        expect(collection.length).toBe(3);
    });

    test('should return correct item by index', () => {
        expect(collection[0]).toEqual({ name: 'a' });
        expect(collection[1]).toEqual({ name: 'b' });
    });

    test('item(index) should return element or null', () => {
        expect(collection.item(2)).toEqual({ name: 'c' });
        expect(collection.item(10)).toBeNull();
    });

    test('should support iteration with for...of', () => {
        const names = [];
        for (const el of collection) {
            names.push(el.name);
        }
        expect(names).toEqual(['a', 'b', 'c']);
    });

    test('should reflect live updates from source function', () => {
        expect(collection.length).toBe(3);
        mockData.push({ name: 'd' });
        expect(collection.length).toBe(4);
        expect(collection[3]).toEqual({ name: 'd' });
    });
});


