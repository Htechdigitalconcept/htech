const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const portfolio = fs.readFileSync(path.join(root, 'portfolio.html'), 'utf8');
const project = fs.readFileSync(path.join(root, 'projects/prompttoinvoice.html'), 'utf8');
const githubUrl = 'https://github.com/Htechdigitalconcept/PromptToInvoice';
const cards = [...portfolio.matchAll(/<article\b[\s\S]*?<\/article>/g)].map((match) => match[0]);
const card = cards.find((block) => block.includes('projects/prompttoinvoice.html'));

assert(card, 'PromptToInvoice should be listed in the portfolio.');
assert(card.includes('data-cat="development"'), 'PromptToInvoice should sit with the digital products.');
assert(card.includes('data-project-order="24"'), 'PromptToInvoice should be the newest ordered portfolio project.');
assert(!card.includes('data-live-preview='), 'Do not invent a live deployment URL for PromptToInvoice.');
assert(project.includes(`href="${githubUrl}"`), 'The case study should link to the source repository.');
for (const feature of ['Freelance Full-Stack Developer', 'Next.js, React, Node.js, Express, MongoDB, Mongoose, JWT, Google Gemini API, Tailwind CSS', 'aiInvoice.data', 'JSON.stringify(aiInvoice)', 'final validation in the client’s environment pending', 'not a client screenshot']) {
  assert(project.includes(feature), `The case study should describe: ${feature}.`);
}
assert(project.includes('public GitHub archive still contains the pre-fix payload'), 'The case study should distinguish the reported repair from the public source snapshot.');
assert(!project.includes('{{'), 'The case study should not contain template placeholders.');
for (const image of fs.readdirSync(path.join(root, 'images/prompttoinvoice'))) {
  assert(project.includes(`../images/prompttoinvoice/${image}`), `Illustration should be used in the case study: ${image}`);
  assert(card.includes(`images/prompttoinvoice/${image}`), `Illustration should be used in the portfolio popup: ${image}`);
  assert(fs.statSync(path.join(root, 'images/prompttoinvoice', image)).size < 200_000, `Illustration should be optimized: ${image}`);
}
console.log('PromptToInvoice portfolio card, case study, source link, status and illustrations verified.');
