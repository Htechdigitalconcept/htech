const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const portfolio = fs.readFileSync(path.join(root, 'portfolio.html'), 'utf8');
const script = fs.readFileSync(path.join(root, 'assets/js/related-projects.js'), 'utf8');
const template = fs.readFileSync(path.join(root, 'templates/project-case-study.html'), 'utf8');
const guide = fs.readFileSync(path.join(root, 'projects/README.md'), 'utf8');
const articles = [...portfolio.matchAll(/<article\b[^>]*data-project-order="(\d+)"[^>]*>[\s\S]*?<\/article>/g)].map((match) => match[0]);
const parseAttr = (html, name) => (html.match(new RegExp(`${name}="([^"]*)"`)) || [])[1] || '';
const projects = articles.map((article) => {
  const href = parseAttr(article, 'href');
  const title = parseAttr(article, 'data-project-title') || (article.match(/<h2[^>]*>([\s\S]*?)<\/h2>/) || [])[1];
  const category = parseAttr(article, 'data-project-category-key');
  const tags = parseAttr(article, 'data-project-tags').split(',').map((tag) => tag.trim()).filter(Boolean);
  return { article, href, title, category, tags, group: parseAttr(article, 'data-cat') };
});
assert.equal(projects.length, 19, 'All existing portfolio items should be tagged for related-work matching.');
assert(projects.every((project) => project.href && project.title && project.category && project.tags.length), 'Every project needs a destination, category key and useful tags.');
assert.equal(new Set(projects.map((project) => project.href)).size, projects.length, 'Each related-work item should have its own project destination.');
for (const project of projects) {
  const destination = path.join(root, project.href);
  assert(fs.existsSync(destination), `Missing project page for ${project.title}: ${project.href}`);
  const weight = (tag) => ['website', 'digital-product', 'wordpress', 'woocommerce', 'website-tool'].includes(tag) ? 0.2 : 1.5;
  const related = projects.filter((candidate) => candidate !== project).map((candidate) => {
    const shared = project.tags.filter((tag) => candidate.tags.includes(tag)).reduce((sum, tag) => sum + weight(tag), 0);
    return shared + (candidate.category === project.category ? 4 : 0) + (candidate.group === project.group ? 0.25 : 0);
  }).filter((score) => score > 0);
  assert(related.length >= 3, `${project.title} should have at least three category/tag-related works to show.`);
  const casePage = fs.readFileSync(destination, 'utf8');
  for (const hook of ['data-related-projects', 'data-related-list', 'related-projects.js', 'portfolio-refined.css', 'project-template.css']) {
    assert(casePage.includes(hook), `${project.title} page should include the shared ${hook} component.`);
  }
}
for (const token of ['{{PROJECT_TITLE}}', '{{PROJECT_SLUG}}', '{{HERO_IMAGE}}', 'data-related-projects', 'data-project-category-key', 'data-project-tags', 'project-template.css']) {
  assert(template.includes(token), `The reusable case-study template should contain ${token}.`);
}
for (const instruction of ['data-project-tags', 'category key', 'case study', 'regression']) assert(guide.toLowerCase().includes(instruction.toLowerCase()), `Project addition guide should cover ${instruction}.`);
assert(script.includes('data-project-category-key') && script.includes('data-project-tags'), 'Related work should be selected from both categories and tags.');
assert(script.includes('slice(0, limit)') && script.includes('data-related-limit'), 'Related project count should be bounded and configurable.');
assert(script.includes('new URL(projectPageFor(item.anchor), feedUrl)'), 'Related cards should match the current case study by its canonical portfolio destination.');
console.log('All project pages include the reusable related-work component and category/tag taxonomy; new-project template is documented.');
