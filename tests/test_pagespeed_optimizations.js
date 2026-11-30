const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const pages = [...fs.readdirSync(root).filter(file => file.endsWith('.html')).map(file => [root, file]), ...fs.readdirSync(path.join(root, 'projects')).filter(file => file.endsWith('.html')).map(file => [path.join(root, 'projects'), file])];
for (const [dir, file] of pages) {
  const html = fs.readFileSync(path.join(dir, file), 'utf8');
  assert(!html.includes('fonts.googleapis.com'), `${file} should use local web fonts.`);
  assert(html.includes('montserrat-latin-wght-normal.woff2'), `${file} should preload the local body font.`);
  assert(html.includes('poppins-latin-600-normal.woff2'), `${file} should preload the local heading font.`);
  assert(html.includes('width="416" height="139"'), `${file} should use the optimized logo dimensions.`);
}
for (const file of ['index.html', 'portfolio.html']) {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  assert(html.includes('esko-wheels-showcase-800.webp 800w'), `${file} should serve responsive ESKO card images.`);
  assert(html.includes('esko-built-by-the-cult-800.webp 800w'), `${file} should serve responsive secondary card images.`);
}
const home = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
assert(!home.includes('data-hero-main'), 'Homepage hero should not eagerly load the removed full-size showcase screenshots.');
const heroStart = home.indexOf('<section class="hero"');
const heroEnd = home.indexOf('</section>', heroStart);
const hero = home.slice(heroStart, heroEnd);
assert(!hero.includes('Start a project'), 'Remove the repeated Start a project CTA from the homepage hero.');
assert(hero.includes('See what I can build'), 'Keep the homepage hero work-navigation CTA.');
for (const file of ['index.html', 'about.html']) {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  assert(html.includes('src="images/ademola-home.webp"'), `${file} should use the supplied portrait.`);
  assert(html.includes('width="1254" height="1254"'), `${file} should declare the supplied portrait dimensions.`);
}
assert(fs.readFileSync(path.join(root, 'assets/css/style.css'), 'utf8').includes('.portrait-frame--full img{object-fit:contain'), 'Supplied portrait should display fully without cropping.');
for (const file of ['index.html', 'contact.html']) {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  assert(html.includes('assets/js/reviews-widget.js'), `${file} should defer the review widget until needed.`);
}
console.log('Local fonts, optimized logo, responsive card images, and deferred reviews verified site-wide.');
