// Icon tracker: which skill icons and effect icons the current roster needs, and which of them are uploaded.
// build.js runs this on every deploy and writes public/icons.html. `node tools/icon-report.js artifact out.html`
// writes the same page with no links to the site (for the copy kept in Claude).
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const src = f => fs.readFileSync(path.join(root, 'src', f), 'utf8');

function report(ART) {
  globalThis.ART = ART; delete require.cache[require.resolve('../src/icons.js')];
  require('../src/icons.js'); const I = globalThis.Icons;
  const { KITS } = require('../src/kits.js'); const ROSTER = JSON.parse(src('roster.json'));
  const norm = x => String(x).toLowerCase().replace(/[^a-z0-9]/g, '');
  const skills = new Map(), effects = new Map();
  const ONCE = { np: 'np charge', drain: 'np drain', stars: 'gain stars', strip: 'buff removal', cleanse: 'debuff cleanse', death: 'instant death' };
  const addEffect = (file, label, who) => {
    if (!effects.has(file)) effects.set(file, { file, label, users: new Set(), have: !!ART.effects[norm(file)], src: ART.effects[norm(file)] || '' });
    effects.get(file).users.add(who);
  };
  const visit = (e, who) => {
    if (!e || typeof e !== 'object') return;
    if (Array.isArray(e)) return e.forEach(x => visit(x, who));
    if (e.k === 'oneOf') return e.opts.forEach(o => visit(o.e, who));
    let file = null, key = null, dir = null;
    if (e.k === 'buff' || Array.isArray(e.s) || (e.s && e.k == null)) {
      const b = { ...e, debuff: e.to === 'enemy' || e.to === 'enemies' || (typeof e.v === 'number' && e.v < 0) };
      key = I.statusKey(b) || e.s; dir = typeof e.v === 'number' && !/^(evade|invincible|sureHit|ignoreDef|ignoreInv|debuffImmune|deathImmune|trigger|ocUp)$/.test(e.s) ? (e.v < 0 ? 'down' : 'up') : null;
      key = key.split(':')[0];
      file = I.EFFECT_FILE[key + (dir === 'down' ? '-' : '+')] || I.EFFECT_FILE[key];
    } else if (e.k === 'dot') { key = e.kind; file = I.EFFECT_FILE[e.kind]; }
    else if (e.k === 'guts') { key = 'guts'; file = I.EFFECT_FILE.guts; }
    else if (ONCE[e.k]) { key = e.k; file = ONCE[e.k]; }
    if (key) addEffect(file || `(no file name yet: ${key}${dir ? ' ' + dir : ''})`, key, who);
    if (e.eff) visit(e.eff, who);
  };
  for (const d of ROSTER) {
    const kit = KITS[d.id]; if (!kit) continue;
    kit.sk.forEach(s => {
      const name = s.art || '(none set)', k = norm(name);
      if (!skills.has(k)) skills.set(k, { name, file: name + '.webp', have: !!ART.skills[k], src: ART.skills[k] || '', standin: I.skillIcon(s), users: [] });
      skills.get(k).users.push(`${d.name}: ${s.n}`);
      visit(s.e, `${d.name}: ${s.n}`);
    });
    const np = kit.np || {};
    for (const part of ['pre', 'ocPre', 'post', 'oc']) visit(np[part], `${d.name}: NP`);
    for (const p of kit.pas || []) visit(Array.isArray(p) ? { k: 'buff', s: p[0], v: p[1] } : { k: 'buff', ...p }, `${d.name}: ${p.from || 'passive'}`);
  }
  const fx = [...effects.values()].map(x => ({ ...x, users: [...x.users], once: Object.values(ONCE).includes(x.file), standin: I.badge(x.label, { plain: true }) }));
  return { servants: ROSTER.length, skills: [...skills.values()], effects: fx };
}

function page(data, { site }) {
  const t = src('template.html');
  const vars = (t.match(/--(t-[a-z]+|buster|arts|quick|extra|ex):\s*#[0-9a-f]+;/gi) || []).join(' ');
  const badgeCss = (t.match(/^\.badge[^\n]*$/gm) || []).join('\n');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pic = x => x.have && site ? `<img src="${esc(x.src)}" alt="">` : x.standin;
  const row = (x, dir) => `<tr class="${x.have ? 'ok' : 'miss'}"><td class="ic">${pic(x)}</td><td><b>${esc(x.file)}</b><small>${dir}/</small></td><td>${x.have ? 'Uploaded' : 'Missing'}</td><td>${x.users.map(esc).join('<br>')}</td></tr>`;
  const sk = data.skills.slice().sort((a, b) => a.have - b.have || a.name.localeCompare(b.name));
  const fxAll = data.effects.slice().sort((a, b) => a.have - b.have || a.once - b.once || a.file.localeCompare(b.file));
  const fxMain = fxAll.filter(x => !x.once), fxOnce = fxAll.filter(x => x.once);
  const count = l => `${l.filter(x => x.have).length} of ${l.length}`;
  const table = (l, dir) => `<div class="scroll"><table class="stack"><thead><tr><th></th><th>File name</th><th>Status</th><th>Used by</th></tr></thead><tbody>${l.map(x => row(x, dir)).join('')}</tbody></table></div>`;
  const when = new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC';
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Icon tracker</title>
<meta name="claude:search" content="A checklist of the skill icons and status-effect icons a turn-based servant battle game needs. Each row shows the file name to upload, whether it is uploaded yet, the drawn stand-in shown until then, and which skills use it. Missing icons are listed first.">
<style>
:root{color-scheme:light dark;--bg:light-dark(#f7f5ef,#111114);--panel:light-dark(#fff,#1b1b20);--ink:light-dark(#1a1a1f,#ecebe6);--mut:light-dark(#6b6b73,#9a9aa3);--line:light-dark(#e2dfd6,#2c2c33);--gold:#c99a2e;--miss:#d9534f;--ok:#3e9b5f;--icon-bg:var(--panel);${vars}}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 "Inter",system-ui,sans-serif;overflow-x:clip}
main{max-width:1100px;margin:auto;padding:28px 16px 60px}h1{font:600 40px/1.05 "Cormorant Garamond",Georgia,serif;margin:0 0 6px}h2{font:600 24px/1.2 Georgia,serif;margin:34px 0 4px}p{color:var(--mut);margin:4px 0 14px}
.sum{display:flex;gap:12px;flex-wrap:wrap;margin:18px 0}.sum div{background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:12px 16px;flex:1 1 200px}.sum b{font-size:28px;display:block}
.scroll{overflow-x:auto}table{width:100%;border-collapse:collapse;background:var(--panel);border:1px solid var(--line);border-radius:10px;font-size:14px}th,td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}th{font-size:13px;color:var(--mut);font-weight:600}
td small{display:block;color:var(--mut)}tr.miss td:nth-child(3){color:var(--miss);font-weight:600}tr.ok td:nth-child(3){color:var(--ok);font-weight:600}
.ic img,.ic .badge{width:32px;height:32px}.ic img{object-fit:contain}
.badge{display:inline-grid;place-items:center;border-radius:6px;padding:4px;background:var(--panel);border:1px solid currentColor}.badge svg{width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}.badge .arr{display:none}
${badgeCss.replace(/\.badge\.(sm|lg)[^\n]*/g, '')}
@media(max-width:600px){table{font-size:13px}.stack thead{display:none}.stack tr{display:grid;padding-block:10px}.stack td{display:flow-root;border:0;padding:3px 0;padding-inline-start:8em}.stack td::before{content:attr(data-l);float:inline-start;width:7.5em;margin-inline-start:-8em}}
</style><script>new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true})</script></head><body><main>
<h1>Icon tracker</h1>
<p>${data.servants} servants · updated ${when}. ${site ? 'Rebuilt every time the game deploys.' : 'Snapshot from the game. The live copy, with your uploaded images, is at <a href="https://grand-order-pvp.onrender.com/icons.html">grand-order-pvp.onrender.com/icons.html</a>.'} Missing icons are listed first, each with the drawn stand-in the game shows until the file is uploaded. File names ignore case, spaces and punctuation, and any image type works.</p>
<div class="sum"><div><b>${count(sk)}</b>skill icons uploaded</div><div><b>${count(fxMain)}</b>buff and debuff icons uploaded</div><div><b>${count(fxOnce)}</b>one-time effect icons uploaded</div></div>
<h2>Skill icons</h2><p>Upload to <b>public/images/skillIcons</b>. The name comes from the &lt;icon&gt; written next to the skill in your sheets.</p>${table(sk, 'public/images/skillIcons')}
<h2>Buff and debuff icons</h2><p>Upload to <b>public/images/skillEffects</b>. Shown on servants while the effect lasts.</p>${table(fxMain, 'public/images/skillEffects')}
<h2>One-time effect icons</h2><p>Also in <b>public/images/skillEffects</b>. Optional: these pop up when the effect happens.</p>${table(fxOnce, 'public/images/skillEffects')}
</main></body></html>`;
}
module.exports = { report, page };
if (require.main === module) {
  const art = JSON.parse(fs.readFileSync(path.join(root, 'public', 'art.json'), 'utf8'));
  fs.writeFileSync(process.argv[3] || 'icons-artifact.html', page(report(art), { site: false }));
}
