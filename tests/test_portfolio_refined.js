const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'portfolio.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'assets/css/portfolio-refined.css'), 'utf8');
const count = (pattern, text) => (text.match(pattern) || []).length;
const design = html.slice(html.indexOf('id="design"'), html.indexOf('id="development"'));
const digital = html.slice(html.indexOf('id="development"'), html.indexOf('class="section section--blue final-cta"'));
assert(design && digital, 'Portfolio should have clear website and digital product sections.');
assert.equal(count(/class="portfolio-card reveal[^\"]*" data-cat="design"/g, design), 12, 'All twelve website projects should be grouped together in one grid.');
assert.equal(count(/class="portfolio-card reveal[^\"]*" data-cat="development"/g, digital), 6, 'All six digital product projects should be grouped together in one grid.');
assert.equal(count(/class="portfolio-card__summary"/g, html), 18, 'Each portfolio card should have a concise project summary.');
for (const url of ['https://sippyn.com/', 'https://nonem.fr/', 'https://www.montableau.fr/', 'https://sandpaperstreetwear.co.uk/']) {
  assert(html.includes(`data-live-preview="${url}"`), `The portfolio should provide a live preview for ${url}.`);
}
assert(html.includes('<b>12 projects'), 'The portfolio category count should reflect all twelve website projects.');
assert(!html.includes('class="project-list'), 'The portfolio should not split one website project into a separate text-only list.');
assert(html.includes('href="#design"') && html.includes('href="#development"'), 'The hero should provide direct category navigation.');
assert(css.includes('.portfolio-grid--curated{grid-template-columns:repeat(3'), 'Project cards should use a three-column desktop grid.');
assert(css.includes('@media(max-width:900px){.portfolio-hero__layout') && css.includes('.portfolio-grid--curated{grid-template-columns:repeat(2'), 'The project grid should step down to two columns on tablet.');
assert(css.includes('@media(max-width:700px){.portfolio-hero') && css.includes('.portfolio-grid--curated{grid-template-columns:1fr'), 'The portfolio should stack cards on mobile.');
assert(css.includes('.portfolio-grid--curated .portfolio-card:hover'), 'Project cards should have a deliberate interactive state.');
assert(css.includes('.live-site-window{') && css.includes('.portfolio-card__media--live{'), 'Live-only projects should use a purposeful preview tile until their live view is opened.');
const script = fs.readFileSync(path.join(root, 'assets/js/main.js'), 'utf8');
assert(script.includes('dialogPage.href = previewIsLive ? liveUrl : page'), 'Live preview cards should provide a direct website link from the dialog.');
console.log('Portfolio sections, card counts, descriptions, hierarchy and responsive layout verified.');
