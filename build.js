// Builds public/index.html: the game page with every script inlined, plus the socket.io client for online rooms.
// Run: npm run build   (Render runs this on every deploy)
const fs = require('fs');
const path = require('path');
const src = f => fs.readFileSync(path.join(__dirname, 'src', f), 'utf8');
let t = src('template.html');
const kits = src('kits.js').replace("if (typeof module !== 'undefined') module.exports = { KITS };", 'window.KITS = KITS;');
// Images found in public/images, listed by name so new uploads show up without code changes. Names ignore case, spaces and punctuation.
const norm = x => x.toLowerCase().replace(/[^a-z0-9]/g, '');
// Other names an uploaded file may have (the names used in the Fate/Duel repo work as they are)
const ALIAS = { skillIcons: { npcharge: 'startnp', npdamageup: 'npdmg', defensedown: 'defdown', critdamageup: 'critdmg', npperturn: 'npturn', critup: 'critdmg', critabsorb: 'starabsorb' }, skillEffects: { criticalchanceperturn: 'starsperturn', npdamageup: 'npstrengthup',
  // the names used in this repo's uploads
  critdmgup: 'criticaldamageup', critabsup: 'criticalgatherup', critgainup: 'criticalgainup', stargainup: 'criticalgainup', stargaindown: 'criticalgaindown', critchancedown: 'criticalchancedown',
  debuffresup: 'debuffresistup', debuffresdown: 'debuffresistdown', debuffsucup: 'debuffsuccessup', debuffimmune: 'debuffimmunity', debuffatk: 'debuffonattack', removedebuff: 'debuffcleanse',
  dmgplus: 'damageplus', dmgcut: 'damagecut', nppowerup: 'npstrengthup', npovercharge: 'overchargeup', invinciblepierce: 'pierceinvincible', ignoredef: 'ignoredefense',
  starperturn: 'starsperturn', hpregen: 'regen', instadeath: 'instantdeath', instakillimmunity: 'deathimmunity', quickcritdmgup: 'quickcriticaldamageup', quickresdown: 'quickcardresistdown',
  defdown: 'defensedown', buffregen: 'evadeperturn' } };
function images(dir, suffix = '') {
  const at = path.join(__dirname, 'public', 'images', dir), out = {};
  if (!fs.existsSync(at)) return out;
  for (const f of fs.readdirSync(at).sort()) {
    if (!/\.(webp|png|jpe?g|svg|gif)$/i.test(f)) continue;
    let k = norm(f.replace(/\.[^.]+$/, '')); if (suffix && k.endsWith(suffix)) k = k.slice(0, -suffix.length);
    k = (ALIAS[dir] && ALIAS[dir][k]) || k;
    out[k] = `/images/${dir}/${encodeURIComponent(f).replace(/'/g, '%27')}`;
  }
  return out;
}
const ART = { skills: images('skillIcons', 'icon'), effects: images('skillEffects', 'icon'), classIcons: images('classIcons'), classCards: images('classCards'), fa: images('servantArt', 'fa'), icons: images('icons', 'icon') };
for (const d of JSON.parse(src('roster.json'))) for (const [k, n] of [['fa', 'full art'], ['icons', 'icon']]) if (!ART[k][norm(d.art || '')]) console.warn(`${d.name}: no ${n} found`);
const parts = {
  __ROSTER__: src('roster.json'), __KITS__: kits, __ENGINE__: src('engine.js'), __ICONS__: `window.ART = ${JSON.stringify(ART)};\n` + src('icons.js'), __DESCRIBE__: src('describe.js'),
  __SCENES__: src('scenes.js'), __ROLES__: src('roles.js'), __AI__: src('ai.js'), __UI__: src('ui.js'),
};
// socket.io's client is served by the server itself
t = t.replace('<script>__UI__</script>', '<script src="/socket.io/socket.io.js"></script>\n<script>__UI__</script>');
t = t.replace(/<title>[^<]*<\/title>/, '<title>Grand Order PvP</title>').replace('<meta name="claude:viewport-fit-sides" content="cover">\n', '');
// a full document for standalone hosting
t = '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="theme-color" content="#0c0c0d">\n' + t.replace('<div id="app"></div>', '</head>\n<body>\n<div id="app"></div>') + '\n</body>\n</html>\n';
for (const [k, v] of Object.entries(parts)) { if (!t.includes(k)) throw new Error('missing ' + k); t = t.split(k).join(v); }
fs.mkdirSync(path.join(__dirname, 'public'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'public', 'index.html'), t);
console.log('public/index.html', t.length, 'bytes');
// Icon tracker page (and the image list it was built from)
const IR = require('./tools/icon-report.js');
fs.writeFileSync(path.join(__dirname, 'public', 'art.json'), JSON.stringify(ART));
fs.writeFileSync(path.join(__dirname, 'public', 'icons.html'), IR.page(IR.report(ART), { site: true }));
