const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const project = fs.readFileSync(path.join(root, 'projects/dj-nito.html'), 'utf8');
const portfolio = fs.readFileSync(path.join(root, 'portfolio.html'), 'utf8');
const home = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
assert(project.includes('https://djnito.net/'), 'DJ Nito case study should link to the live website.');
assert(project.includes('../images/dj-nito/dj-nito-hero.webp'), 'Case study should show the supplied website screenshot.');
assert(project.includes('../images/dj-nito/dj-nito-laptop.webp'), 'Case study should include the supplied laptop mockup.');
assert(project.includes('../images/dj-nito/dj-nito-mobile.webp'), 'Case study should include the supplied phone mockup.');
assert(project.includes('../images/dj-nito/dj-nito-full-page.webp'), 'Case study should include the full-page screenshot.');
assert(project.includes('<details class="dj-nito-fullpage">'), 'Full-page screenshot should be available through an accessible disclosure.');
for (const page of [portfolio, home]) {
  assert(page.includes('projects/dj-nito.html'), 'DJ Nito should be listed in the home and portfolio work sections.');
  assert(page.includes('images/dj-nito/dj-nito-hero.webp'), 'DJ Nito portfolio card should use its screenshot.');
  assert(page.includes('data-live-preview="https://djnito.net/"'), 'DJ Nito card should expose the live site as a preview.');
}
for (const image of ['images/dj-nito/dj-nito-hero.webp', 'images/dj-nito/dj-nito-full-page.webp', 'images/dj-nito/dj-nito-laptop.webp', 'images/dj-nito/dj-nito-mobile.webp']) {
  assert(fs.existsSync(path.join(root, image)), `Missing DJ Nito image: ${image}`);
  assert(fs.statSync(path.join(root, image)).size < 400_000, `${image} should be optimized for delivery.`);
}
console.log('DJ Nito live link, screenshot-backed case study, full-page disclosure, and homepage/portfolio cards verified.');
