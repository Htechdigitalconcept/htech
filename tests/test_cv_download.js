const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const about = fs.readFileSync(path.join(root, 'about.html'), 'utf8');
const href = 'assets/cv/Ademola-Habeeb-CV.pdf';

const links = about.match(/<a\b[^>]*href="assets\/cv\/[^"]+"[^>]*>/g) || [];
assert.strictEqual(links.length, 1, 'About page should have one CV download link');
assert.ok(links[0].includes(`href="${href}"`), 'CV link should point to the published PDF');
assert.ok(/\sdownload(\s|>)/.test(links[0]), 'CV link should download the file');

const pdf = fs.readFileSync(path.join(root, href));
assert.strictEqual(pdf.subarray(0, 5).toString('latin1'), '%PDF-', 'CV should be a real PDF');
// The public copy leaves the phone number out; the full version is not in this repository.
assert.ok(!pdf.includes('tel:'), 'Public CV must not contain a phone link');

console.log('CV download tests passed');
