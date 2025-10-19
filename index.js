import { Document } from './core/Document.js';

const document = new Document();

const btn = document.createElement('button');
btn.setAttribute('id', 'myBtn');
btn.innerHTML = 'Click me';

document.body.appendChild(btn);

console.log(btn.attributes); // Should include { id: "myBtn" }


const found = document.getElementById('myBtn');
console.log(found === btn); // true
