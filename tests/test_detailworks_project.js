const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const portfolio = fs.readFileSync(path.join(root, 'portfolio.html'), 'utf8');
const project = fs.readFileSync(path.join(root, 'projects/detailworks.html'), 'utf8');
const card = portfolio.match(/<a class="portfolio-card__link"[^>]*data-project-title="Detail Works"[^>]*>/);
assert(card, 'Detail Works should have a portfolio card.');
assert(card[0].includes('data-live-preview="https://www.detailworks.co.nz/"'), 'The portfolio card should point to the live website.');
assert(card[0].includes('detailworks-full-page.jpg'), 'The portfolio gallery should include the full-page screenshot.');
assert(project.includes('detailworks-full-page.jpg'), 'The project case study should display the full-page screenshot.');
for (const image of ['detailworks-desktop.jpg', 'detailworks-mobile.jpg', 'detailworks-full-page.jpg']) {
  assert(fs.existsSync(path.join(root, 'images/detailworks', image)), `Missing Detail Works screenshot: ${image}`);
}
assert(project.includes('Full homepage — from vehicle gallery and service story to customer reviews'), 'The full-page screenshot should have a useful caption.');
console.log('Detail Works desktop, mobile and full-page captures are integrated and present.');
