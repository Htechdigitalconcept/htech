const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const portfolio = fs.readFileSync(path.join(root, 'portfolio.html'), 'utf8');
const project = fs.readFileSync(path.join(root, 'projects/bryant.html'), 'utf8');
const liveUrl = 'https://www.thebryantapartmentscharlotte.com/';
const cards = [...portfolio.matchAll(/<article\b[\s\S]*?<\/article>/g)].map((match) => match[0]);
const card = cards.find((block) => block.includes('projects/bryant.html'));

assert(card, 'The Bryant Apartments Charlotte should be listed in the portfolio.');
assert(card.includes('data-cat="design"'), 'The Bryant should sit with the website projects.');
assert(card.includes('data-project-order="26"'), 'The Bryant should be the newest ordered portfolio project.');
assert(card.includes('data-project-category-key="real-estate"'), 'The Bryant should use a real-estate taxonomy.');
assert(card.includes('data-project-tags="website,wordpress,real-estate,apartments,property,local-business"'), 'The Bryant should include the WordPress related-project tag.');
assert(card.includes('data-project-category="Apartment community · Freelance WordPress website"'), 'The card should identify the freelance WordPress work.');
assert(card.includes('I designed and developed a responsive WordPress website'), 'The card should state the developer role and solution.');
assert(card.includes(`data-live-preview="${liveUrl}"`), 'The portfolio card should link to the live website.');
assert(project.includes(`href="${liveUrl}"`), 'The case study should link to the live website.');
assert(project.includes('data-project-gallery'), 'The Bryant case study should use the shared gallery.');
assert(project.includes('../assets/css/project-gallery.css'), 'The Bryant case study should load shared gallery styles.');
assert(project.includes('../assets/js/project-gallery.js'), 'The Bryant case study should load shared gallery behavior.');
assert(project.includes('data-related-projects') && project.includes('related-projects.js'), 'The Bryant case study should include related work.');
assert(!project.includes('{{'), 'The case study should not contain template placeholders.');
for (const feature of ['charlotte', 'one-, two- and three-bedroom', 'ashley park', 'floor plans', 'amenities', 'schedule a tour', 'highmark residential', 'wordpress', 'freelance', 'designed and developed', 'developer solution']) {
  assert(project.toLowerCase().includes(feature), `The case study should describe: ${feature}.`);
}
assert(project.includes('<span>Platform</span><span>WordPress</span>'), 'The case study should identify WordPress as the platform.');
assert(project.includes('<span>Role</span><span>Freelance designer &amp; developer</span>'), 'The case study should identify the freelance designer and developer role.');
assert(project.includes('<span>Developer solution</span>'), 'The case study should include a dedicated developer solution.');

const images = [
  'bryant-desktop-hero.webp',
  'bryant-desktop-amenities.webp',
  'bryant-desktop-floor-plans.webp',
  'bryant-desktop-features.webp',
  'bryant-full-page.webp',
  'bryant-mobile.webp',
];
for (const image of images) {
  assert(project.includes(`../images/bryant/${image}`), `Screenshot should be used in the case study: ${image}`);
  assert(card.includes(`images/bryant/${image}`), `Screenshot should be used in the portfolio popup: ${image}`);
  const file = path.join(root, 'images/bryant', image);
  assert(fs.existsSync(file), `Missing optimized live capture: ${image}`);
  assert(fs.statSync(file).size < 400_000, `Screenshot should be optimized: ${image}`);
}
const gallery = card.match(/data-project-gallery="([^"]+)"/);
const descriptions = card.match(/data-project-gallery-alt="([^"]+)"/);
assert(gallery && descriptions, 'The Bryant card should provide popup gallery descriptions.');
assert.equal(gallery[1].split('|').length, 6, 'The Bryant popup should include six live-site screenshots.');
assert.equal(gallery[1].split('|').length, descriptions[1].split('|').length, 'Every Bryant gallery image should have matching alt text.');
assert(card.includes('data-project-image-fit="natural"'), 'The Bryant popup should preserve natural image proportions.');
assert(card.includes('portfolio-card__media--bryant'), 'The Bryant card should use its natural-aspect display mode.');
assert(project.includes('data-gallery-display="natural"'), 'The Bryant case study should use natural-aspect gallery display.');
const mainScript = fs.readFileSync(path.join(root, 'assets/js/main.js'), 'utf8');
const galleryScript = fs.readFileSync(path.join(root, 'assets/js/project-gallery.js'), 'utf8');
const galleryCss = fs.readFileSync(path.join(root, 'assets/css/project-gallery.css'), 'utf8');
const templateCss = fs.readFileSync(path.join(root, 'assets/css/project-template.css'), 'utf8');
assert(mainScript.includes("trigger.getAttribute('data-project-image-fit') === 'natural'") && mainScript.includes('project-dialog__media--natural') && mainScript.includes("dialog.classList.toggle('project-dialog--natural'"), 'Popup rendering should support natural image display.');
assert(galleryScript.includes("root.getAttribute('data-gallery-display') === 'natural'") && galleryScript.includes('project-gallery--natural'), 'The shared gallery should support natural image display.');
assert(galleryCss.includes('.project-gallery--natural .project-gallery__stage img') && galleryCss.includes('max-height:none'), 'Natural gallery images should not be constrained to a forced height.');
assert(templateCss.includes('.project-template__gallery--bryant:not(.project-gallery)') && templateCss.includes('object-fit:initial'), 'The no-JS Bryant gallery should preserve natural image proportions.');
assert(card.includes('portfolio-card__img--second" src="images/bryant/bryant-mobile.webp"'), 'The portfolio hover treatment should include the mobile capture.');
assert(project.includes('Full-page desktop capture'), 'The full-page live capture should have a useful caption.');
assert(project.includes('Highmark Residential (public footer)'), 'The public site credit should remain transparent.');

console.log('Bryant freelance WordPress role, developer solution, six natural-aspect screenshots, portfolio card, live link, case study and shared gallery verified.');
