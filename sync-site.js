// Writes the plain-text copies of the site from the same data the page shows:
//   llms.txt            for AI tools
//   index.html #plain   for crawlers and readers that do not run scripts
// Run it after changing experience.json, projects.json or content.js:  node sync-site.js
const fs = require('fs');
const path = require('path');
const C = require('./content.js');

const SITE = 'https://dany3dj.github.io/';
const NAME = 'Daniel Wissa';
const SUMMARY = 'Solutions and AI engineer. Works across AI, automation, software and hardware: plans the product first, then builds all of it.';
const STRENGTHS = 'UX, ideas and features, research, planning, build';
const LINKEDIN = 'https://www.linkedin.com/in/dany3dj/';
const EMAIL = 'Danyjkw@hotmail.com';

const file = f => path.join(__dirname, f);
const read = f => JSON.parse(fs.readFileSync(file(f), 'utf8'));
const jobs = read('experience.json');
const projects = read('projects.json').filter(p => !C.GONE[p.folder]);
const featured = [...C.AIFH, ...Object.keys(C.EXTRA).map(f => ({ ...projects.find(p => p.folder === f), ...C.EXTRA[f] }))];
const rest = projects.filter(p => !featured.some(f => f.folder === p.folder));
const now = jobs.find(j => /present/i.test(j.end)) || jobs[0];
const bare = t => t.replace(/\*\*/g, '');
const role = j => `${j.title}, ${j.company} (${j.start} to ${j.end})`;

// One project as plain facts: whose it is, the problem, what it does, the keywords, the numbers.
const facts = p => {
    const w = C.WHY[p.folder], labels = (w && w[2]) || ['The problem', 'What it does'];
    const lines = w ? [`${labels[0]}: ${bare(w[0])}`, `${labels[1]}: ${bare(w[1])}`] : [p.description];
    if (C.CHIPS[p.folder]) lines.push(`Keywords: ${C.CHIPS[p.folder].join(', ')}`);
    if (p.stats && p.stats.length) lines.push(`Numbers: ${p.stats.map(s => `${s.value} ${s.label}`).join('; ')}`);
    return { title: p.title + (C.TAG[p.folder] ? `: ${C.TAG[p.folder]}` : ''), lines };
};

// What a recruiter or hiring manager asks first. Every answer is built from the data above.
const results = jobs.flatMap(j => j.bullets.filter(b => /\d/.test(b.split(' — ')[1] || '')).slice(0, 2).map(b => `${b} (${j.company})`));
const faq = [
    [`What does ${NAME} do?`, SUMMARY],
    ['Where does he work now?', `${now.title} at ${now.company}, since ${now.start}.`],
    ['Where has he worked before?', jobs.filter(j => j !== now).map(j => `${j.company} as ${j.title}, ${j.start} to ${j.end}`).join('; ') + '.'],
    ['What is his background?', 'He is a mechatronics engineer, so he works on both hardware and software.'],
    ['What is he strongest at?', `${STRENGTHS}. He plans the product first, then builds it end to end.`],
    ['What has he built?', featured.map(p => facts(p).title).join('; ') + '.'],
    ['What results has he delivered?', results.join(' ')],
    ['Which tools does he use?', [...C.ROW1, ...C.ROW2].join(', ') + '.'],
    ['How can a recruiter contact him?', `LinkedIn: ${LINKEDIN} or email: ${EMAIL}`],
];

// ---- llms.txt ----
const md = [
    `# ${NAME}`, '', `> ${SUMMARY} Currently ${now.title} at ${now.company}.`, '',
    '## Common questions', '', ...faq.flatMap(([q, a]) => [`### ${q}`, '', a, '']),
    '## Experience', '', ...jobs.flatMap(j => [`### ${role(j)}`, '', ...j.bullets.map(b => `- ${b}`), '']),
    '## Featured projects', '', ...featured.flatMap(p => { const f = facts(p); return [`### ${f.title}`, '', ...f.lines.map(l => `- ${l}`), '']; }),
    '## More projects', '', ...rest.flatMap(p => { const f = facts(p); return [`### ${f.title}`, '', ...f.lines.map(l => `- ${l}`), '']; }),
    '## Links', '',
    `- [Portfolio](${SITE}): the full site, with visuals for every project`,
    `- [Experience data](${SITE}experience.json): every role and its results, as JSON`,
    `- [Projects data](${SITE}projects.json): project list, as JSON`,
    `- [LinkedIn](${LINKEDIN}): contact and work history`, '',
].join('\n');
fs.writeFileSync(file('llms.txt'), md);

// ---- the plain block inside index.html ----
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const block = p => { const f = facts(p); return `<h3>${esc(f.title)}</h3>${f.lines.map(l => `<p>${esc(l)}</p>`).join('')}`; };
const html = [
    '<section id="plain" class="plain" aria-label="Plain text version of this page">',
    '<h2>Experience</h2>', ...jobs.map(j => `<h3>${esc(role(j))}</h3><ul>${j.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>`),
    '<h2>Featured projects</h2>', ...featured.map(block),
    '<h2>More projects</h2>', ...rest.map(block),
    '<h2>Common questions</h2>', ...faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`),
    '</section>',
].join('\n');
const START = '<!--plain:start-->', END = '<!--plain:end-->';
const page = fs.readFileSync(file('index.html'), 'utf8');
const a = page.indexOf(START), b = page.indexOf(END);
if (a < 0 || b < a) { console.error(`index.html is missing the ${START} ... ${END} markers. Nothing was written to it.`); process.exit(1); }
fs.writeFileSync(file('index.html'), page.slice(0, a + START.length) + '\n' + html + '\n' + page.slice(b));

console.log(`llms.txt and index.html updated: ${jobs.length} roles, ${featured.length} featured projects, ${rest.length} more, ${faq.length} questions`);
