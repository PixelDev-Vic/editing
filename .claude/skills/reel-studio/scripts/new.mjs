#!/usr/bin/env node
// Start a project from a style template, self-contained so it also opens in a browser or a HyperFrames kit.
//   node new.mjs <folder> --style <name>      node new.mjs --list
import fs from 'node:fs'; import path from 'node:path'; import { args, SKILL, RS_DIR } from './lib/core.mjs';
const o = args(undefined, ['list', 'force']), T = path.join(SKILL, 'assets/templates'); const styles = fs.readdirSync(T).filter(d => fs.existsSync(path.join(T, d, 'index.html')));
if (o.list || !o._[0] || !o.style) { for (const s of styles) { const f = path.join(T, s, 'STYLE.md'); const l = fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n').find(x => x.trim() && !x.startsWith('#')) || '' : ''; console.log(s.padEnd(20), l.replace(/[*_`]/g, '').slice(0, 130)); } process.exit(o.list ? 0 : 1); }
if (!styles.includes(o.style)) { console.error(`No style "${o.style}". Have: ${styles.join(', ')}`); process.exit(1); }
const to = path.resolve(o._[0]); if (fs.existsSync(path.join(to, 'index.html')) && !o.force) { console.error(`${to} already has an index.html. Pick another folder, or add --force to replace it.`); process.exit(1); }
fs.cpSync(path.join(T, o.style), to, { recursive: true }); fs.cpSync(RS_DIR, path.join(to, 'rs'), { recursive: true });
console.log(`${to}\n  1. edit CONTENT at the top of index.html   2. node ${path.join(SKILL, 'scripts/motion-xray.mjs')} ${o._[0]}   3. node ${path.join(SKILL, 'scripts/render.mjs')} ${o._[0]} --draft\n  style notes: ${path.join(to, 'STYLE.md')}`);
