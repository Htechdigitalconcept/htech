const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const script = fs.readFileSync(path.join(root, 'assets/js/main.js'), 'utf8');
const style = fs.readFileSync(path.join(root, 'assets/css/style.css'), 'utf8');
const pages = fs.readdirSync(path.join(root, 'projects')).filter((file) => file.endsWith('.html'));
assert(pages.length >= 19, 'All existing case studies should be covered by the shared project-share component.');
assert(script.includes("document.querySelector('.page-hero--project')") && script.includes('data-project-share-open'), 'The shared script should automatically add a share control to standard case-study heroes.');
assert(script.includes('navigator.share({ title: pageTitle, text: pageDescription, url: shareUrl })'), 'Project sharing should support the native device share sheet.');
assert(script.includes('data-share-linkedin') && script.includes('data-share-facebook') && script.includes('data-share-whatsapp') && script.includes('data-share-x'), 'Project sharing should include common social destinations.');
assert(style.includes('.project-share-dialog') && style.includes('.project-share-preview'), 'Project share controls and visual preview should be styled site-wide.');
for (const page of pages) {
  const file = path.join(root, 'projects', page);
  const html = fs.readFileSync(file, 'utf8');
  assert(html.includes('page-hero--project'), `${page} should use the auto-share case-study hero hook.`);
  assert(html.includes('../assets/js/main.js'), `${page} should load the shared project-share behavior.`);
  assert(html.includes('property="og:image"') && html.includes('name="twitter:card" content="summary_large_image"'), `${page} should advertise a rich social preview to crawlers.`);
  const image = html.match(/<meta property="og:image" content="([^"]+)"/);
  assert(image, `${page} should define an Open Graph preview image.`);
  const pathname = new URL(image[1]).pathname;
  assert(fs.existsSync(path.join(root, pathname.replace(/^\//, ''))), `${page} social preview image should exist locally.`);
}
console.log(`Share controls auto-install on all ${pages.length} case studies; project-specific social preview metadata is present.`);
