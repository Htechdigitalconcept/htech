const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const pages = fs.readdirSync(root).filter(name => name.endsWith('.html')).map(name => path.join(root, name));
for (const dir of ['projects']) {
  for (const name of fs.readdirSync(path.join(root, dir)).filter(name => name.endsWith('.html'))) {
    pages.push(path.join(root, dir, name));
  }
}
const socialUrls = [
  'https://www.linkedin.com/in/ademolahabeeb/',
  'https://github.com/Htechdigitalconcept',
  'https://facebook.com/hablad19',
  'https://www.upwork.com/freelancers/~01b7d7e1d5bc855117'
];
for (const file of pages) {
  const html = fs.readFileSync(file, 'utf8');
  assert(html.includes('class="nav-panel__socials"'), `${path.relative(root, file)} should include social links in the mobile menu.`);
  assert(html.includes('class="footer__social-links"'), `${path.relative(root, file)} should include social links in the footer.`);
  for (const url of socialUrls) {
    assert(html.includes(`href="${url}" target="_blank" rel="noopener noreferrer"`), `${path.relative(root, file)} should safely link to ${url}.`);
  }
}
console.log(`Social links verified in the footer and mobile menu on all ${pages.length} site pages.`);
