// Enemy library: clockwork weeds of the conservatory.
// `moves` is the intent cycle the player plans around; intents are shown
// before the enemy acts, so every move must read clearly.

export const ENEMY_LIBRARY = {
  sproutbot: {
    name: 'Sprout-Bot', hp: [24, 30], kind: 'sprout', hue: 110,
    moves: [
      { kind: 'attack', dmg: 6, label: 'Snip' },
      { kind: 'attack', dmg: 8, label: 'Lunge' },
      { kind: 'defend', block: 7, label: 'Curl Up' },
    ],
  },
  rustmite: {
    name: 'Rust Mite', hp: [18, 23], kind: 'mite', hue: 22,
    moves: [
      { kind: 'attack', dmg: 4, hits: 2, label: 'Gnaw ×2' },
      { kind: 'debuff', weak: 1, label: 'Rust Dust' },
      { kind: 'attack', dmg: 7, label: 'Bite' },
    ],
  },
  thornimp: {
    name: 'Thorn Imp', hp: [28, 35], kind: 'imp', hue: 320,
    moves: [
      { kind: 'attack', dmg: 9, label: 'Thorn Jab' },
      { kind: 'buff', strength: 2, label: 'Sharpen' },
      { kind: 'attack', dmg: 6, hits: 2, label: 'Twin Jab' },
    ],
  },
  gearsnail: {
    name: 'Gear Snail', hp: [38, 46], kind: 'snail', hue: 42,
    moves: [
      { kind: 'defend', block: 12, label: 'Shell Up' },
      { kind: 'attack', dmg: 10, label: 'Shell Slam' },
      { kind: 'attack', dmg: 7, label: 'Grind' },
    ],
  },
  pollenwasp: {
    name: 'Pollen Wasp', hp: [22, 27], kind: 'wasp', hue: 50,
    moves: [
      { kind: 'attack', dmg: 5, hits: 2, label: 'Sting ×2' },
      { kind: 'debuff', vuln: 2, label: 'Pollen Mark' },
      { kind: 'attack', dmg: 11, label: 'Dive' },
    ],
  },
  shroomtinker: {
    name: 'Shroom Tinker', hp: [32, 40], kind: 'shroom', hue: 275,
    moves: [
      { kind: 'debuff', blight: 3, label: 'Spore Puff' },
      { kind: 'attack', dmg: 8, label: 'Cap Bonk' },
      { kind: 'heal', heal: 8, label: 'Regrow' },
    ],
  },
  vinehunter: {
    name: 'Vine Hunter', hp: [40, 48], kind: 'hunter', hue: 145,
    moves: [
      { kind: 'attack', dmg: 12, label: 'Vine Lash' },
      { kind: 'debuff', weak: 2, label: 'Entangle' },
      { kind: 'attack', dmg: 7, hits: 2, label: 'Double Lash' },
      { kind: 'defend', block: 10, label: 'Canopy' },
    ],
  },
  coppergolem: {
    name: 'Copper Golem', hp: [55, 65], kind: 'golem', hue: 28,
    moves: [
      { kind: 'attack', dmg: 14, label: 'Furnace Fist' },
      { kind: 'defend', block: 14, label: 'Plate Up' },
      { kind: 'buff', strength: 2, label: 'Stoke' },
      { kind: 'attack', dmg: 9, hits: 2, label: 'Twin Pistons' },
    ],
  },
  glassserpent: {
    name: 'Glass Serpent', hp: [46, 54], kind: 'serpent', hue: 185,
    moves: [
      { kind: 'attack', dmg: 8, hits: 3, label: 'Shard Coil ×3' },
      { kind: 'debuff', vuln: 2, label: 'Prism Gaze' },
      { kind: 'attack', dmg: 16, label: 'Shatter Strike' },
    ],
  },
  // ---- elites ----
  hedgewraith: {
    name: 'Hedge Wraith', hp: [78, 88], kind: 'wraith', hue: 160, elite: true,
    moves: [
      { kind: 'attack', dmg: 11, hits: 2, label: 'Shear Storm' },
      { kind: 'debuff', weak: 2, vuln: 1, label: 'Cold Draft' },
      { kind: 'attack', dmg: 19, label: 'Topiary Slam' },
      { kind: 'defend', block: 16, label: 'Maze Shift' },
    ],
  },
  boilerbloom: {
    name: 'Boiler Bloom', hp: [92, 104], kind: 'boiler', hue: 12, elite: true,
    moves: [
      { kind: 'buff', strength: 3, label: 'Build Pressure' },
      { kind: 'attack', dmg: 15, label: 'Steam Burst' },
      { kind: 'attack', dmg: 7, hits: 3, label: 'Petal Shrapnel' },
      { kind: 'defend', block: 18, label: 'Iron Petals' },
    ],
  },
  // ---- boss ----
  verdigrisheart: {
    name: 'The Verdigris Heart', hp: [168, 168], kind: 'heart', hue: 165, boss: true,
    moves: [
      { kind: 'attack', dmg: 11, hits: 2, label: 'Heartbeat ×2' },
      { kind: 'debuff', weak: 2, blight: 3, label: 'Verdigris Breath' },
      { kind: 'attack', dmg: 22, label: 'Rootquake' },
      { kind: 'defend', block: 22, label: 'Copper Bark' },
      { kind: 'buff', strength: 3, label: 'Deepen Roots' },
      { kind: 'attack', dmg: 10, hits: 3, label: 'Thorn Pulse ×3' },
    ],
  },
};

const EARLY = [
  ['sproutbot'], ['rustmite', 'rustmite'], ['sproutbot', 'rustmite'],
  ['thornimp'], ['pollenwasp', 'sproutbot'], ['gearsnail'],
];
const MID = [
  ['thornimp', 'pollenwasp'], ['shroomtinker', 'rustmite'], ['vinehunter'],
  ['gearsnail', 'thornimp'], ['pollenwasp', 'pollenwasp'], ['shroomtinker', 'sproutbot'],
];
const LATE = [
  ['coppergolem'], ['glassserpent', 'thornimp'], ['vinehunter', 'shroomtinker'],
  ['coppergolem', 'rustmite'], ['glassserpent'], ['vinehunter', 'pollenwasp'],
];
const ELITES = [['hedgewraith'], ['boilerbloom']];

export function encounterFor(nodeType, floor, rng) {
  if (nodeType === 'boss') return ['verdigrisheart'];
  if (nodeType === 'elite') return ELITES[Math.floor(rng() * ELITES.length)].slice();
  const table = floor <= 3 ? EARLY : floor <= 7 ? MID : LATE;
  return table[Math.floor(rng() * table.length)].slice();
}

export function intentText(move, enemy) {
  const str = enemy.strength || 0;
  if (move.kind === 'attack') {
    const per = move.dmg + str;
    return move.hits > 1 ? `⚔ ${per}×${move.hits}` : `⚔ ${per}`;
  }
  if (move.kind === 'defend') return `🛡 ${move.block}`;
  if (move.kind === 'buff') return `⬆ +${move.strength} STR`;
  if (move.kind === 'heal') return `✚ ${move.heal}`;
  const parts = [];
  if (move.weak) parts.push(`Weak ${move.weak}`);
  if (move.vuln) parts.push(`Vuln ${move.vuln}`);
  if (move.blight) parts.push(`Blight ${move.blight}`);
  return `☠ ${parts.join(' · ')}`;
}
