// Structured kits, one per servant, in the order the owner sends them in ("sets").
// Every number is FGO's, except anything that works like damage: flat damage, damage cut and Burn/Poison/Curse are FGO's ÷ 5,
// because damage is FGO's formula × 0.2 (CFG.dmgScale). HP, heals, Guts, HP regen and Max HP are exact FGO values. Percentages are exact.
// NP damage is the value the servant uses in game (NP5 for 3★ and below, NP1 for 4★ and 5★). v5 / p5 = value at 500% overcharge; the steps between are even.
// art = the skill icon's file name in public/images/skillIcons (any image type). Until that file exists, a drawn icon stands in.
// Effect helpers ---------------------------------------------------------------
const buff = to => (s, v, t, o = {}) => ({ k: 'buff', to, s, v, t, ...o });
const S = buff('self'), AL = buff('allies'), OA = buff('ally'), EN = buff('enemy'), EA = buff('enemies');
const NP = (to, v) => ({ k: 'np', to, v });
const STARS = (v, o = {}) => ({ k: 'stars', v, ...o });
const DRAIN = (to, v) => ({ k: 'drain', to, v });
const BURN = (to, v, t, o = {}) => ({ k: 'dot', kind: 'burn', to, v, t, ...o });
const sk = (n, art, cd, e) => ({ n, art, cd, e });
const pas = (from, ...effects) => effects.map(([s, v, o]) => ({ s, v, from, ...o }));

const KITS = {
  // ==== Set 1 ====
  210: { // Okada Izō
    np: { n: 'Shimatsuken', tgt: 'one', dmg: 1800, special: { v: 150, v5: 200, vs: 'Man Attribute' }, ocPre: [S('starDrop', 100, 3, { v5: 200 })] },
    sk: [
      sk('Manslayer A', 'Damageup', 5, [S('special', 100, 1, { vs: 'Humanoid' }), S('critDmg', 30, 1)]),
      sk('Eye of the Mind (False) C', 'Evade', 6, [S('evade', 1, 1), S('critDmg', 32, 3)]),
      sk('Swift and Powerful as a Falcon A+', 'Artsup', 3, [S('arts', 20, 1), S('starGather', 500, 1), STARS(15)]),
    ],
    pas: pas('Presence Concealment B', ['starDrop', 8]),
  },
  211: { // Sakamoto Ryōma
    np: { n: 'Amakakeru Ryū ga Gotoku', tgt: 'one', dmg: 1800, post: [DRAIN('enemy', 20)], oc: [STARS(10, { v5: 30 })] },
    sk: [
      sk('Charisma C+', 'Attackup', 5, [AL('atk', 17, 3)]),
      sk('Eight Proposals While Shipboard A', 'Startnp', 5, [NP('allies', 10), AL('debuffRes', 20, 3)]),
      sk('Hero of the Reformation A', 'Artsup', 5, [AL('arts', 20, 3), STARS(15)]),
    ],
    pas: [...pas('Magic Resistance C', ['debuffRes', 15]), ...pas('Riding A+', ['quick', 11]), ...pas('Divinity B-', ['dmgPlus', 34])],
  },
  212: { // Napoléon
    np: { n: "Arc de Triomphe de l'Étoile", tgt: 'all', dmg: 400, special: { v: 150, v5: 200, vs: 'Divinity' }, pre: [S('ignoreDef', 1, 1)], post: [STARS(20)] },
    sk: [
      sk('Triumphant Charisma B', 'Attackup', 5, [AL('atk', 20, 3), S('atk', 20, 1)]),
      sk('Grande Armée A', 'Npdmg', 5, [AL('npDmg', 20, 3), AL('ocUp', 2, 3, { n: 1 }), AL('starDrop', 100, 3)]),
      sk('Light of Possibilities B', 'Startnp', 6, [NP('self', 30), S('ignoreInv', 1, 3), S('starRegen', 10, 3)]),
    ],
    pas: [...pas('Magic Resistance C', ['debuffRes', 15]), ...pas('Independent Action C', ['critDmg', 6])],
  },
  213: { // Sigurd
    np: { n: 'Bölverkr Gram', tgt: 'one', dmg: 800, special: { v: 150, v5: 200, vs: 'Dragon' }, post: [DRAIN('enemy', 20)] },
    sk: [
      sk('Primeval Rune (Warrior) B', 'Critdmg', 5, [S('critDmg', 100, 3, { n: 3 })]),
      sk('Dragonkind Modification EX', 'Busterup', 6, [S('buster', 50, 3, { n: 3 }), { k: 'guts', to: 'self', hp: 1000, t: 3, n: 1 }]),
      sk('Crystallized Wisdom EX', 'Critgen', 5, [OA('starDrop', 100, 1), OA('debuffImmune', 1, 1), OA('npDmg', 20, 3), NP('ally', 30)]),
    ],
    pas: [...pas('Magic Resistance A', ['debuffRes', 20]), ...pas('Riding A', ['quick', 10]), ...pas('Divinity B', ['dmgPlus', 35])],
  },
  214: { // Valkyrie
    np: { n: 'Ragnarök Lífþrasir', tgt: 'all', dmg: 600, pre: [S('sureHit', 1, 1)], oc: [{ k: 'death', to: 'enemies', p: 50, p5: 100, cond: 'Demonic' }] },
    sk: [
      sk('Primeval Rune', 'Quickup', 6, [S('quick', 30, 3), S('npDmg', 20, 3)]),
      sk('Swan Formation A++', 'Evade', 6, [S('evade', 1, 3, { n: 1 }), S('debuffImmune', 1, 3, { n: 1 }), S('dmgCut', 200, 3, { n: 3 }), NP('self', 30), AL('atk', 20, 3, { cond: 'Valkyrie' })]),
      sk('Fateweaver B', 'Npturn', 7, [S('npRegen', 10, 3), S('hpRegen', 1000, 3), S('starRegen', 10, 3)]),
    ],
    pas: [...pas('Magic Resistance B', ['debuffRes', 17.5]), ...pas('Divinity A', ['dmgPlus', 40])],
  },
  215: { // Scáthach-Skaði
    np: { n: 'Gate of Skye', tgt: 'none', post: [AL('atk', 20, 5), AL('critDmg', 50, 5, { n: 3 }), AL('evade', 1, 3, { n: 1 }), AL('deathImmune', 1, 3, { n: 1 })], oc: [AL('dmgCut', 100, 3, { v5: 300 })] },
    sk: [
      sk('Primeval Rune', 'Quickup', 6, [OA('quick', 50, 3), OA('critDmg', 100, 3, { cards: ['Q'] })]),
      sk('Shivering Blizzard B', 'Defdown', 6, [EA('def', -30, 3), EA('critRate', -30, 3)]),
      sk("Allfather's Wisdom B+", 'Startnp', 6, [NP('ally', 50)]),
    ],
    pas: [...pas('Territory Creation EX', ['arts', 12]), ...pas('Item Construction A', ['debuffSuccess', 10]), ...pas("Goddess' Essence A", ['dmgPlus', 50], ['debuffRes', 25])],
  },
  216: { // Jeanne d'Arc (Archer)
    np: { n: "Des Océans d'Allégresse", tgt: 'all', dmg: 600, special: { v: 150, v5: 200, vs: 'Chaotic' }, post: [NP('allies', 10)], oc: [S('starRegen', 10, 3, { v5: 30 })] },
    sk: [
      sk('Endless Enjoy Summer! A', 'Artsup', 5, [S('arts', 30, 3), S('invincible', 1, 3, { n: 2 })]),
      sk('Waterfront Saintess (Dolphin) A+', 'Startnp', 6, [NP('self', 40), S('npDmg', 20, 3), S('critDmg', 50, 3, { onField: ['Shore'] })]),
      sk('Servant Cheer! B', 'Attackup', 5, [AL('atk', 20, 3), AL('atk', 20, 3, { cond: 'Good' })]),
    ],
    pas: [...pas('Magic Resistance B', ['debuffRes', 17.5]), ...pas('Independent Action (Celeb) EX', ['critDmg', 10], ['npRegen', 3, { onField: ['Shore'] }])],
  },
  217: { // Ibaraki Dōji (Lancer)
    np: { n: 'Encomium Moriae', tgt: 'one', dmg: 600, ignoreDefUp: true, post: [S('starDrop', -50, 3, { p: 500, demerit: true })], oc: [STARS(30, { v5: 50 })] },
    sk: [
      sk('Demonic Nature of Oni (Water) B', 'Attackup', 6, [AL('atk', 20, 3), S('npDmg', 30, 3), S('npGain', 30, 3)]),
      sk("I'm Not Going Home Yet! B++", 'Debuffcleanse', 5, [{ k: 'cleanse', to: 'self', cats: ['debuff'] }, S('maxHp', 2000, 3)]),
      sk('Summertime Trouble Girl A', 'Starabsorb', 4, [S('starGather', 500, 1), S('critDmg', 50, 1),
        { k: 'oneOf', opts: [{ w: 50, e: [S('debuffRes', 30, 1)] }, { w: 50, e: [S('debuffRes', -30, 1, { p: 500, demerit: true })] }] }]),
    ],
    pas: [...pas('Magic Resistance C', ['debuffRes', 15]), ...pas('Mad Enhancement D', ['buster', 4])],
  },
  218: { // Ushiwakamaru (Assassin)
    np: { n: 'Tengu no Hauchiwa - Akarashimakaze', tgt: 'all', dmg: 800, special: { v: 150, vs: 'Lawful' }, post: [{ k: 'strip', to: 'enemies', cats: ['offensive'] }], oc: [EA('quickRes', -20, 3, { v5: -40 })] },
    sk: [
      sk('Animal Dialogue D', 'Startnp', 6, [NP('self', 40)]),
      sk('Tengu Art of Game (Summer) EX', 'Evade', 5, [S('evade', 1, 1), S('quick', 30, 3)]),
      sk('Heavenly Child of Kurama A+', 'Starabsorb', 5, [S('starGather', 500, 1), S('debuffImmune', 1, 1),
        S('trigger', 1, 1, { p: 500, on: 'cardAfter', chance: 40, label: 'Debuff On Attack (remove buffs)', eff: [{ k: 'strip', to: 'enemy', cats: ['buff'] }] })]),
    ],
    pas: [...pas('Presence Concealment C-', ['starDrop', 5.5]), ...pas('Independent Action A+', ['critDmg', 11]), ...pas('Riding A+', ['quick', 11])],
  },
  219: { // Jeanne d'Arc (Alter) (Berserker)
    np: { n: 'Völkermord Feuerdrache', tgt: 'one', dmg: 1000, oc: [BURN('enemy', 600, 3, { v5: 1000 })] },
    sk: [
      sk('Schwarzwald Falke B', 'Evade', 6, [S('trigger', 1, 3, { on: 'turnEnd', label: 'Regeneration (Evade each turn)', eff: [S('evade', 1, 1, { n: 1 })] }), S('npGain', 30, 3)]),
      sk('Fallen Witch A+', 'Attackup', 5, [S('atk', 20, 3), S('trigger', 1, 3, { p: 500, on: 'cardAfter', label: 'Debuff On Attack (Burn)', eff: [BURN('enemy', 100, 3)] })]),
      sk('Meurs Où tu Dois EX', 'Busterup', 6, [S('buster', 20, 1), NP('self', 20), { k: 'selfDmg', v: 1000, nonlethal: true }]),
    ],
    pas: pas('Mad Enhancement EX', ['buster', 12]),
  },
};
if (typeof module !== 'undefined') module.exports = { KITS };
