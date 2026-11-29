const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const url = 'https://calendar.app.google/X6WsWrjK3aD13FM76';
const contact = fs.readFileSync(path.join(root, 'contact.html'), 'utf8');
const styles = fs.readFileSync(path.join(root, 'assets/css/style.css'), 'utf8');
assert(contact.includes(`href="${url}"`), 'Contact page should link to the supplied Google Calendar booking page.');
assert(contact.includes('Book a discovery call'), 'Booking CTA should be clear.');
assert(contact.includes('If you found me through Upwork, please keep scheduling and project communication on Upwork.'), 'Contact booking should remind Upwork leads to stay on-platform.');
assert(contact.includes('target="_blank" rel="noopener noreferrer"'), 'Google Calendar should open safely in a new tab.');
assert(styles.includes('.contact-booking{grid-column:1/-1'), 'Booking card should span the contact option grid.');
assert(styles.includes('.contact-booking>.btn{width:100%;justify-content:center}'), 'Booking CTA should fit mobile layouts.');
for (const file of fs.readdirSync(root).filter(file => file.endsWith('.html') && file !== 'contact.html')) {
  assert(!fs.readFileSync(path.join(root, file), 'utf8').includes(url), `${file} should not show the booking URL; user requested contact-page-only placement.`);
}
console.log('Google Calendar booking link, Upwork reminder, and contact-only placement verified.');
