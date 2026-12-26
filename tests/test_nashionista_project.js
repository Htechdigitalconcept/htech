const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const portfolio = fs.readFileSync(path.join(root, 'portfolio.html'), 'utf8');
const project = fs.readFileSync(path.join(root, 'projects/nashionista.html'), 'utf8');
const liveUrl = 'https://nashionista.com/';
const cards = [...portfolio.matchAll(/<article\b[\s\S]*?<\/article>/g)].map((match) => match[0]);
const card = cards.find((block) => block.includes('projects/nashionista.html'));

assert(card, 'Nashionista Property Management should be listed in the portfolio.');
assert(card.includes('data-cat="design"'), 'Nashionista should sit with the website projects.');
assert(card.includes('data-project-order="28"'), 'Nashionista should be the newest ordered portfolio project.');
assert(card.includes('data-project-category-key="real-estate"'), 'Nashionista should use a real-estate taxonomy.');
assert(card.includes('data-project-tags="website,wordpress,real-estate,property-management,nashville,vacation-rentals,residential-rentals,tenant-support"'), 'Nashionista should include WordPress and property related-project tags.');
assert(card.includes('Freelance WordPress website'), 'The card should identify the freelance WordPress work.');
assert(card.includes('I designed and developed a responsive WordPress website'), 'The card should state the developer role and solution.');
assert(card.includes(`data-live-preview="${liveUrl}"`), 'The portfolio card should link to the live website.');
assert(project.includes(`href="${liveUrl}"`), 'The case study should link to the live website.');
assert(project.includes('data-project-gallery'), 'The Nashionista case study should use the shared gallery.');
assert(project.includes('data-gallery-display="natural"'), 'The Nashionista gallery should preserve natural image proportions.');
assert(project.includes('../assets/css/project-gallery.css'), 'The Nashionista case study should load shared gallery styles.');
assert(project.includes('../assets/js/project-gallery.js'), 'The Nashionista case study should load shared gallery behavior.');
assert(project.includes('data-related-projects') && project.includes('related-projects.js'), 'The Nashionista case study should include related work.');
assert(!project.includes('{{'), 'The case study should not contain template placeholders.');
for (const feature of ['nashionista', 'nashville', 'property management', 'owners', 'vacation rentals', 'residential rentals', 'current tenants', 'maintenance requests', 'wordpress', 'freelance', 'designed and developed', 'developer solution']) {
  assert(project.toLowerCase().includes(feature), `The case study should describe: ${feature}.`);
}
assert(project.includes('<span>Platform</span><span>WordPress</span>'), 'The case study should identify WordPress as the platform.');
assert(project.includes('<span>Role</span><span>Freelance designer &amp; developer</span>'), 'The case study should identify the freelance designer and developer role.');
assert(project.includes('<span>Developer solution</span>'), 'The case study should include a dedicated developer solution.');

const images = [
  'nashionista-desktop-home.webp',
  'nashionista-mobile-home.webp',
  'nashionista-desktop-owners.webp',
  'nashionista-mobile-owners.webp',
  'nashionista-desktop-vacation-rentals.webp',
  'nashionista-mobile-vacation-rentals.webp',
  'nashionista-desktop-residential-rentals.webp',
  'nashionista-mobile-residential-rentals.webp',
  'nashionista-desktop-tenants.webp',
  'nashionista-mobile-tenants.webp',
];
for (const image of images) {
  assert(project.includes(`../images/nashionista/${image}`), `Screenshot should be used in the case study: ${image}`);
  assert(card.includes(`images/nashionista/${image}`), `Screenshot should be used in the portfolio popup: ${image}`);
  const file = path.join(root, 'images/nashionista', image);
  assert(fs.existsSync(file), `Missing optimized live capture: ${image}`);
  assert(fs.statSync(file).size < 200_000, `Screenshot should be optimized: ${image}`);
}
const gallery = card.match(/data-project-gallery="([^"]+)"/);
const descriptions = card.match(/data-project-gallery-alt="([^"]+)"/);
assert(gallery && descriptions, 'The Nashionista card should provide popup gallery descriptions.');
assert.equal(gallery[1].split('|').length, 10, 'The Nashionista popup should include ten live-site screenshots.');
assert.equal(gallery[1].split('|').length, descriptions[1].split('|').length, 'Every Nashionista gallery image should have matching alt text.');
assert(card.includes('data-project-image-fit="natural"'), 'The Nashionista popup should preserve natural image proportions.');
assert(card.includes('portfolio-card__media--nashionista'), 'The Nashionista card should use its natural-aspect display mode.');
const style = fs.readFileSync(path.join(root, 'assets/css/style.css'), 'utf8');
const templateCss = fs.readFileSync(path.join(root, 'assets/css/project-template.css'), 'utf8');
assert(style.includes('.portfolio-card__media--nashionista'), 'The portfolio styles should support the Nashionista natural card.');
assert(templateCss.includes('.project-template__gallery--nashionista:not(.project-gallery)') && templateCss.includes('object-fit:initial'), 'The no-JS Nashionista gallery should preserve natural image proportions.');
assert(!project.includes('/raw/') && !card.includes('/raw/'), 'The final portfolio should use optimized WebPs rather than raw captures.');

console.log('Nashionista freelance WordPress role, developer solution, ten natural-aspect live screenshots, portfolio card, live link, case study and shared gallery verified.');
