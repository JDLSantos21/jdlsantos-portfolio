import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('dist');
const walk = directory => fs.readdirSync(directory, {withFileTypes:true}).flatMap(entry => entry.isDirectory() ? walk(path.join(directory, entry.name)) : [path.join(directory, entry.name)]);
const pages = walk(root).filter(file => file.endsWith('.html'));
const errors = [];
for (const file of pages) {
  const html = fs.readFileSync(file, 'utf8');
  const page = path.relative(root, file);
  if ((html.match(/<h1\b/gi) || []).length !== 1) errors.push(`${page}: expected one h1`);
  if (!/id=["']main["']/.test(html)) errors.push(`${page}: missing main navigation target`);
  for (const [, , resource] of html.matchAll(/(?:src|href)=(['"])(\/[^'"]*)\1/g)) {
    if (resource.startsWith('//')) continue;
    const pathname = decodeURIComponent(resource.split(/[?#]/)[0]);
    const target = path.resolve(root, `.${pathname}`);
    if (target !== root && !target.startsWith(`${root}${path.sep}`)) { errors.push(`${page}: invalid resource path`); continue; }
    if (!fs.existsSync(target) && !fs.existsSync(path.join(target, 'index.html'))) errors.push(`${page}: missing ${pathname}`);
  }
  for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) {
    if (!/\balt=/.test(tag)) errors.push(`${page}: image without alternative text`);
    if (!/\bwidth=/.test(tag) || !/\bheight=/.test(tag)) errors.push(`${page}: image without reserved dimensions`);
  }
}
if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
else console.log(`${pages.length} pages checked: main headings, local destinations, image alternatives and reserved dimensions are valid.`);
