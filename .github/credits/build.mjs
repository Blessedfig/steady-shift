#!/usr/bin/env node
// Credits: how much Christian (GitHub Blessedfig) directed this project, counted from the repo itself.
// Run by .github/workflows/credits.yml on every push to the default branch (or by hand: node .github/credits/build.mjs).
// Writes credits.json and fills credits.html between the credits:start and credits:end markers.
// Never edit those two by hand: re-run this script. Guidance themes live in .github/credits/guidance.json.
// Nothing private is shown: counts and themes only, no email addresses, names of customers or money figures.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = execFileSync('git', ['rev-parse', '--show-toplevel']).toString().trim();
const HERE = path.join(ROOT, '.github', 'credits');
const cfg = JSON.parse(fs.readFileSync(path.join(HERE, 'guidance.json'), 'utf8'));
const SKIP = /^(credits\.html|credits\.json)$/;

// One record per commit: date, subject, body, files. A unit separator keeps fields apart.
const US = '\x1f', RS = '\x1e';
const raw = execFileSync('git', ['log', '--no-merges', '--name-only', '--format=' + RS + '%as' + US + '%s' + US + '%b' + US], { cwd: ROOT, maxBuffer: 1 << 28 }).toString();
const commits = raw.split(RS).filter(Boolean).map(r => { const [date, subject, body, files] = r.split(US);
  return { date, subject, body, files: (files || '').split('\n').map(s => s.trim()).filter(Boolean) }; })
  .filter(c => !/^Update credits\b/.test(c.subject) && !(c.files.length && c.files.every(f => SKIP.test(f))));

const sessions = new Set(), prs = new Set(), days = new Set();
const byMonth = {}, byArea = {};
for (const c of commits) {
  days.add(c.date);
  const m = byMonth[c.date.slice(0, 7)] ||= { changes: 0, prs: 0, sessions: new Set() };
  m.changes++;
  for (const s of (c.body.match(/claude\.ai\/code\/session_[A-Za-z0-9]+/g) || [])) { sessions.add(s); m.sessions.add(s); }
  const pr = c.subject.match(/\(#(\d+)\)\s*$/) || c.subject.match(/^Merge pull request #(\d+)/);
  if (pr && !prs.has(pr[1])) { prs.add(pr[1]); m.prs++; }
  const tops = new Set(c.files.filter(f => !SKIP.test(f)).map(f => f.includes('/') ? f.split('/')[0] + '/' : 'site pages'));
  for (const t of tops) byArea[t] = (byArea[t] || 0) + 1;
}
const allDays = [...days].sort();
const label = a => (cfg.areas || {})[a] || a.replace(/\/$/, '');
const data = {
  project: cfg.project, who: cfg.who || 'Christian', asOf: allDays.at(-1) || '', from: allDays[0] || '',
  totals: { changes: commits.length, prs: prs.size, sessions: sessions.size, days: days.size, guidance: (cfg.items || []).length },
  byMonth: Object.keys(byMonth).sort().map(k => ({ m: k, changes: byMonth[k].changes, prs: byMonth[k].prs, sessions: byMonth[k].sessions.size })),
  byArea: Object.entries(byArea).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 8).map(([a, n]) => ({ t: label(a), changes: n })),
  guidance: (cfg.items || []).slice().sort((a, b) => a.date.localeCompare(b.date)),
};
fs.writeFileSync(path.join(ROOT, 'credits.json'), JSON.stringify(data, null, 1) + '\n');

// ---- the page ----
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const n = x => Number(x).toLocaleString('en-US');
const pl = (x, one, many) => n(x) + ' ' + (x === 1 ? one : many);
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const day = d => d ? `${MONTHS[+d.slice(5, 7) - 1]} ${+d.slice(8, 10)}, ${d.slice(0, 4)}` : '';
const mon = m => `${MONTHS[+m.slice(5, 7) - 1]} ${m.slice(0, 4)}`;
const bar = (t, sub, v, max) => `      <li><div class="cr-row"><span>${esc(t)}</span><span class="cr-muted">${esc(sub)}</span></div><div class="cr-bar" role="img" aria-label="${esc(t + ': ' + sub)}"><i style="width:${Math.max(2, Math.round(100 * v / (max || 1)))}%"></i></div></li>`;
const T = data.totals, maxM = Math.max(1, ...data.byMonth.map(m => m.changes)), maxA = Math.max(1, ...data.byArea.map(a => a.changes));
const block = `
    <p class="cr-lede">${esc(data.project)} was directed by <b>${esc(data.who)}</b>, working with an AI helper: he asked for each piece, checked it and decided what went live.</p>
    <div class="cr-stats">
      <div><b>${n(T.changes)}</b><span>changes made under his direction</span></div>
      <div><b>${n(T.prs)}</b><span>pull requests he reviewed and merged</span></div>
      <div><b>${n(T.sessions)}</b><span>AI work sessions he directed</span></div>
      <div><b>${n(T.days)}</b><span>days of building</span></div>
    </div>
    <h2>By month</h2>
    <ul class="cr-list">
${data.byMonth.map(m => bar(mon(m.m), `${pl(m.changes, 'change', 'changes')} · ${pl(m.prs, 'pull request', 'pull requests')} · ${pl(m.sessions, 'session', 'sessions')}`, m.changes, maxM)).join('\n')}
    </ul>
    <h2>By part of the project</h2>
    <ul class="cr-list">
${data.byArea.map(a => bar(a.t, pl(a.changes, 'change', 'changes'), a.changes, maxA)).join('\n')}
    </ul>
    <h2>His guidance</h2>
${data.guidance.length ? `    <ol class="cr-guide">\n${data.guidance.map(g => `      <li><b>${esc(g.t)}</b> <span class="cr-muted">${esc(day(g.date))}</span><br>${esc(g.s)}</li>`).join('\n')}\n    </ol>` : '    <p class="cr-muted">His rules and ideas for this project will be listed here (add them to .github/credits/guidance.json).</p>'}
    <h2>How this is counted</h2>
    <p class="cr-muted">Counted from this project's history, ${esc(day(data.from))} to ${esc(day(data.asOf))}, by a script that runs on every update, never typed by hand. A change is one saved commit; a pull request is a batch of work he approved; a session is one AI work session linked in the history. Counts only: no messages, names or money.</p>
    `;
const page = path.join(ROOT, 'credits.html');
let s = fs.readFileSync(page, 'utf8');
const a = s.indexOf('<!-- credits:start'), b = s.indexOf('<!-- credits:end -->');
if (a < 0 || b < 0) throw new Error('credits.html is missing the credits:start / credits:end markers');
s = s.slice(0, s.indexOf('-->', a) + 3) + block + s.slice(b);
fs.writeFileSync(page, s);
console.log('credits:', JSON.stringify(data.totals));
