import { Document } from '../core/Document.js';

describe('querySelector / querySelectorAll', () => {
    let doc;

    beforeEach(() => {
        doc = new Document();

        const div = doc.createElement('div');
        div.setAttribute('id', 'main');
        div.setAttribute('class', 'container highlight');

        const p = doc.createElement('p');
        p.setAttribute('class', 'text');
        div.appendChild(p);

        doc.body.appendChild(div);
    });

    test('querySelector finds first match', () => {
        const el = doc.querySelector('.text');
        expect(el.tagName).toBe('P');
        expect(el.getAttribute('class')).toBe('text');
    });

    test('querySelectorAll finds all matches', () => {
        const results = doc.querySelectorAll('.container');
        expect(results.length).toBe(1);
        expect(results[0].tagName).toBe('DIV');
    });

    test('querySelector returns null if not found', () => {
        const el = doc.querySelector('#does-not-exist');
        expect(el).toBe(null);
    });

    test('querySelector with tag name', () => {
        const el = doc.querySelector('div');
        expect(el.tagName).toBe('DIV');
    });
});
