#!/usr/bin/env node
// Checks that this computer can run reel-studio:  node doctor.mjs
import { spawnSync } from 'node:child_process'; import { launch } from './lib/core.mjs';
const bad = []; const line = (ok, name, msg, fix) => { console.log(`${ok ? 'ok     ' : 'MISSING'}  ${name.padEnd(9)} ${msg}`); if (!ok) bad.push(fix); };
const win = process.platform === 'win32', mac = process.platform === 'darwin';
line(+process.versions.node.split('.')[0] >= 18, 'Node', process.version, 'Install Node 18 or newer: https://nodejs.org');
const how = win ? 'winget install Gyan.FFmpeg   (then open a new terminal)' : mac ? 'brew install ffmpeg' : 'sudo apt install ffmpeg';
for (const t of ['ffmpeg', 'ffprobe']) { const r = spawnSync(t, ['-version'], { encoding: 'utf8' }); line(r.status === 0, t, r.status === 0 ? r.stdout.split('\n')[0].slice(0, 60) : 'not found on PATH', how); }
const enc = spawnSync('ffmpeg', ['-hide_banner', '-encoders'], { encoding: 'utf8' }).stdout || ''; if (enc) line(/libx264/.test(enc), 'x264', /libx264/.test(enc) ? 'can write MP4' : 'this FFmpeg cannot write H.264', how);
try { const b = await launch(); await b.close(); line(true, 'browser', 'starts'); } catch (e) { line(false, 'browser', String(e.message || e).split('\n')[0].slice(0, 120), 'Install Google Chrome, or: npx playwright install chromium'); }
console.log(bad.length ? `\nFix:\n  ${[...new Set(bad)].join('\n  ')}` : '\nReady.'); process.exit(bad.length ? 1 : 0);
