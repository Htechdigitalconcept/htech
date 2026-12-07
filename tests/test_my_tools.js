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
  ['WooCommerce Catalog Analyzer', 'woocommerce-catalog.html'],
  ['SnapScan AI', 'https://snapscan-eight.vercel.app/']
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
assert.equal((page.match(/class="tool-directory-card /g) || []).length, 6, 'My Tools page should contain the five web tools and SnapScan AI.');
assert(page.includes('href="https://snapscan-eight.vercel.app/" target="_blank" rel="noopener noreferrer"'), 'SnapScan AI should open safely in a new tab.');
assert(page.includes('FIVE FREE WEB TOOLS') && page.includes('DOCUMENT SCANNER APP'), 'The directory should distinguish free website tools from the document scanner app.');
console.log('My Tools directory, five free website tools, SnapScan AI, and site-wide navigation verified.');
