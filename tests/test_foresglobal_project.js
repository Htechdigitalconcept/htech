const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const portfolio = fs.readFileSync(path.join(root, 'portfolio.html'), 'utf8');
const project = fs.readFileSync(path.join(root, 'projects/foresglobal.html'), 'utf8');
const liveUrl = 'https://foresglobal.in/';
const cards = [...portfolio.matchAll(/<article\b[\s\S]*?<\/article>/g)].map((match) => match[0]);
const card = cards.find((block) => block.includes('projects/foresglobal.html'));

assert(card, 'Fores Global Infrastructure should be listed in the portfolio.');
assert(card.includes('data-cat="design"'), 'Fores Global should sit with the website projects.');
assert(card.includes('data-project-order="27"'), 'Fores Global should be the newest ordered portfolio project.');
assert(card.includes('data-project-category-key="infrastructure"'), 'Fores Global should use an infrastructure taxonomy.');
assert(card.includes('data-project-tags="website,wordpress,real-estate,infrastructure,construction,property,local-business"'), 'Fores Global should include WordPress and infrastructure related-project tags.');
assert(card.includes('Freelance WordPress website'), 'The card should identify the freelance WordPress work.');
assert(card.includes('I designed and developed a responsive WordPress website'), 'The card should state the developer role and solution.');
assert(card.includes(`data-live-preview="${liveUrl}"`), 'The portfolio card should link to the live website.');
assert(project.includes(`href="${liveUrl}"`), 'The case study should link to the live website.');
assert(project.includes('data-project-gallery'), 'The Fores Global case study should use the shared gallery.');
assert(project.includes('data-gallery-display="natural"'), 'The Fores Global gallery should preserve natural image proportions.');
assert(project.includes('../assets/css/project-gallery.css'), 'The Fores Global case study should load shared gallery styles.');
assert(project.includes('../assets/js/project-gallery.js'), 'The Fores Global case study should load shared gallery behavior.');
assert(project.includes('data-related-projects') && project.includes('related-projects.js'), 'The Fores Global case study should include related work.');
assert(!project.includes('{{'), 'The case study should not contain template placeholders.');
for (const feature of ['infrastructure', 'design and build', 'house renovation', 'construction', 'project planning', 'interior design', 'general contract', 'client testimonial', 'wordpress', 'freelance', 'designed and developed', 'developer solution']) {
  assert(project.toLowerCase().includes(feature), `The case study should describe: ${feature}.`);
}
assert(project.includes('<span>Platform</span><span>WordPress</span>'), 'The case study should identify WordPress as the platform.');
assert(project.includes('<span>Role</span><span>Freelance designer &amp; developer</span>'), 'The case study should identify the freelance designer and developer role.');
assert(project.includes('<span>Developer solution</span>'), 'The case study should include a dedicated developer solution.');
assert(project.includes('Techax Labs (public footer)'), 'The public site credit should remain transparent.');

const images = [
  'foresglobal-desktop-hero.webp',
  'foresglobal-mobile-hero.webp',
  'foresglobal-desktop-services.webp',
  'foresglobal-mobile-services.webp',
  'foresglobal-desktop-difference.webp',
  'foresglobal-mobile-difference.webp',
  'foresglobal-desktop-testimonials.webp',
  'foresglobal-mobile-testimonials.webp',
  'foresglobal-desktop-contact.webp',
  'foresglobal-mobile-contact.webp',
];
for (const image of images) {
  assert(project.includes(`../images/foresglobal/${image}`), `Screenshot should be used in the case study: ${image}`);
  assert(card.includes(`images/foresglobal/${image}`), `Screenshot should be used in the portfolio popup: ${image}`);
  const file = path.join(root, 'images/foresglobal', image);
  assert(fs.existsSync(file), `Missing optimized live capture: ${image}`);
  assert(fs.statSync(file).size < 200_000, `Screenshot should be optimized: ${image}`);
}
const gallery = card.match(/data-project-gallery="([^"]+)"/);
const descriptions = card.match(/data-project-gallery-alt="([^"]+)"/);
assert(gallery && descriptions, 'The Fores Global card should provide popup gallery descriptions.');
assert.equal(gallery[1].split('|').length, 10, 'The Fores Global popup should include ten live-site screenshots.');
assert.equal(gallery[1].split('|').length, descriptions[1].split('|').length, 'Every Fores Global gallery image should have matching alt text.');
assert(card.includes('data-project-image-fit="natural"'), 'The Fores Global popup should preserve natural image proportions.');
assert(card.includes('portfolio-card__media--foresglobal'), 'The Fores Global card should use its natural-aspect display mode.');
const style = fs.readFileSync(path.join(root, 'assets/css/style.css'), 'utf8');
const templateCss = fs.readFileSync(path.join(root, 'assets/css/project-template.css'), 'utf8');
assert(style.includes('.portfolio-card__media--foresglobal'), 'The portfolio styles should support the Fores Global natural card.');
assert(templateCss.includes('.project-template__gallery--foresglobal:not(.project-gallery)') && templateCss.includes('object-fit:initial'), 'The no-JS Fores Global gallery should preserve natural image proportions.');
assert(!project.includes('/raw/') && !card.includes('/raw/'), 'The final portfolio should use optimized WebPs rather than raw captures.');

console.log('Fores Global freelance WordPress role, developer solution, ten natural-aspect live screenshots, portfolio card, live link, case study and shared gallery verified.');
