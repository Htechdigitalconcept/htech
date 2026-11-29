const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const page = fs.readFileSync(path.join(root, 'my-tools.html'), 'utf8');
const tools = [
  ['Growth Check', 'growth-check.html'],
  ['Schema Builder', 'schema-builder.html'],
  ['Advanced Site Auditor', 'site-audit.html'],
  ['Migration &amp; Redirect QA Lab', 'migration-qa.html'],
  ['WooCommerce Catalog Analyzer', 'woocommerce-catalog.html']
];
function navBlock(html, start) {
  const index = html.indexOf(start);
  const end = html.indexOf('</nav>', index);
  return index < 0 || end < 0 ? '' : html.slice(index, end + 6);
}
for (const [label, href] of tools) {
  assert(page.includes(`href="${href}"`), `My Tools page should link to ${label}.`);
}
const routes = ['index.html', 'about.html', 'contact.html', 'portfolio.html', 'growth-check.html', 'schema-builder.html', 'site-audit.html', 'migration-qa.html', 'woocommerce-catalog.html', 'my-tools.html'];
for (const route of routes) {
  const html = fs.readFileSync(path.join(root, route), 'utf8');
  const mobileNav = navBlock(html, '<nav class="nav-panel"');
  const desktopNav = navBlock(html, '<nav class="nav"');
  assert(/href="my-tools\.html"[^>]*>My Tools<\/a>/.test(mobileNav), `${route} should include My Tools in the mobile menu.`);
  assert(/href="my-tools\.html"[^>]*>My Tools<\/a>/.test(desktopNav), `${route} should include My Tools in the desktop navigation.`);
  assert(/href="my-tools\.html"[^>]*>All tools<\/a>/.test(html), `${route} footer should link to the complete tool directory.`);
}
for (const name of fs.readdirSync(path.join(root, 'projects')).filter(name => name.endsWith('.html'))) {
  const html = fs.readFileSync(path.join(root, 'projects', name), 'utf8');
  const mobileNav = navBlock(html, '<nav class="nav-panel"');
  const desktopNav = navBlock(html, '<nav class="nav"');
  assert(/href="\.\.\/my-tools\.html"[^>]*>My Tools<\/a>/.test(mobileNav), `${name} should include a relative My Tools link in its mobile menu.`);
  assert(/href="\.\.\/my-tools\.html"[^>]*>My Tools<\/a>/.test(desktopNav), `${name} should include a relative My Tools link in its desktop navigation.`);
  assert(/href="\.\.\/my-tools\.html"[^>]*>All tools<\/a>/.test(html), `${name} footer should link to the tool directory.`);
}
assert(page.includes('class="tool-directory-card reveal'), 'My Tools page should present a tool directory.');
assert.equal((page.match(/class="tool-directory-card /g) || []).length, 5, 'My Tools page should contain all five standalone tools.');
console.log('My Tools directory, all five tool links, and site-wide navigation verified.');
