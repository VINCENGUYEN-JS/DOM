import { Document } from '../core/Document.js';

test('createElement should return an HTMLElement', () => {
    const doc = new Document();
    const el = doc.createElement('div');
    expect(el.tagName).toBe('DIV');
    expect(el.ownerDocument).toBe(doc);
});

test('getElementById should return the correct element', () => {
    const doc = new Document();
    const div = doc.createElement('div');
    div.setAttribute('id', 'myDiv');
    doc.body.appendChild(div);

    const found = doc.getElementById('myDiv');
    expect(found).toBe(div);
});

test('getElementByIDByTree should return the correct element',()=> {
    const doc = new Document();
    const div = doc.createElement('div');
    div.setAttribute('id', 'myDiv');
    doc.body.appendChild(div);

    const found = doc.getElementByIdByTree('myDiv');
    expect(found).toBe(div);
})

describe('Document.createElement -> registerElement',()=>{
    let doc;
    beforeEach(() => {
         doc = new Document();
    })
    test('should store element in indexByTag automatically',()=> {
        const divElement = doc.createElement('div');
        expect(doc.indexByTag.get('div')).toContain(divElement);
    })
    test('should store element in indexById automatically',()=> {
        const div = doc.createElement('div');
        div.setAttribute('id','test-id');
        expect(doc.indexById.get('test-id')).toBe(div)
    })
})

test.only('real-update',()=>{
    const doc = new Document(); // ensure a new clean document

    const divs = doc.getElementByTagName('div');
    console.log(divs.length); // ✅ 0 (no divs yet)

    const newDiv = doc.createElement('div'); // registers it
    doc.body.appendChild(newDiv);            // adds it to the DOM tree

    console.log(divs.length); // ✅ 1 (live update works)
    console.log(divs[0] === newDiv); // ✅ true

})