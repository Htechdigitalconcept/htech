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
assert(hero.includes('Start a project'), 'Restore the existing Start a project CTA in the homepage hero.');
assert(hero.includes('See what I can build'), 'Keep the homepage hero work-navigation CTA.');
assert(home.includes('src="images/ademola-home.webp"'), 'Homepage should use the supplied portrait.');
assert(home.includes('width="1254" height="1254"'), 'Homepage should declare the supplied portrait dimensions.');
const aboutPage = fs.readFileSync(path.join(root, 'about.html'), 'utf8');
assert(aboutPage.includes('src="images/ademola-habeeb.webp"'), 'Keep the original image on the About page.');
const styles = fs.readFileSync(path.join(root, 'assets/css/style.css'), 'utf8');
assert(styles.includes('.portrait-frame--full img{object-fit:contain'), 'Homepage portrait should display fully without cropping.');
assert(styles.includes('.page-hero__grid .portrait-frame{max-width:420px;justify-self:end;width:100%;aspect-ratio:2/3}'), 'About page should retain its original portrait frame ratio.');
for (const file of ['index.html', 'contact.html']) {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  assert(!html.includes('assets/js/reviews-widget.js'), `${file} should not load an expired third-party review widget.`);
  assert(html.includes('reviews__cards'), `${file} should display lightweight local review cards.`);
}
console.log('Local fonts, optimized logo, responsive card images, and deferred reviews verified site-wide.');
