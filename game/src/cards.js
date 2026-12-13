// Card and relic libraries for Brass Bloom.
// Every card is data: the engine reads `fx`, the renderer reads the rest.

export const CARD_LIBRARY = {
  // ---- starter deck ----
  shear:      { name: 'Pruning Shear', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', glyph: '✂', hue: 18,
                text: 'Deal 6 damage.', fx: { dmg: 6 }, up: { dmg: 9, text: 'Deal 9 damage.' } },
  leafguard:  { name: 'Leaf Guard', cost: 1, type: 'skill', rarity: 'starter', target: 'self', glyph: '❧', hue: 130,
                text: 'Gain 5 Block.', fx: { block: 5 }, up: { block: 8, text: 'Gain 8 Block.' } },
  sprout:     { name: 'Sudden Sprout', cost: 0, type: 'skill', rarity: 'starter', target: 'self', glyph: '🌱', hue: 95,
                text: 'Gain 1 Energy. Exhaust.', fx: { energy: 1, exhaust: true },
                up: { energy: 1, draw: 1, exhaust: true, text: 'Gain 1 Energy. Draw 1. Exhaust.' } },

  // ---- common attacks ----
  thornlash:  { name: 'Thorn Lash', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', glyph: '🌿', hue: 140,
                text: 'Deal 4 damage twice.', fx: { dmg: 4, hits: 2 }, up: { dmg: 6, hits: 2, text: 'Deal 6 damage twice.' } },
  geargrind:  { name: 'Gear Grind', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', glyph: '⚙', hue: 38,
                text: 'Deal 5 damage. Apply 1 Weak.', fx: { dmg: 5, weak: 1 },
                up: { dmg: 7, weak: 2, text: 'Deal 7 damage. Apply 2 Weak.' } },
  pollenburst:{ name: 'Pollen Burst', cost: 1, type: 'attack', rarity: 'common', target: 'all', glyph: '✿', hue: 48,
                text: 'Deal 5 damage to ALL enemies.', fx: { dmg: 5 },
                up: { dmg: 8, text: 'Deal 8 damage to ALL enemies.' } },
  sapshot:    { name: 'Sap Shot', cost: 0, type: 'attack', rarity: 'common', target: 'enemy', glyph: '💧', hue: 80,
                text: 'Deal 3 damage. Apply 2 Blight.', fx: { dmg: 3, blight: 2 },
                up: { dmg: 4, blight: 3, text: 'Deal 4 damage. Apply 3 Blight.' } },
  vinewhip:   { name: 'Vine Whip', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', glyph: '🌀', hue: 120,
                text: 'Deal 7 damage. Draw 1 card.', fx: { dmg: 7, draw: 1 },
                up: { dmg: 10, draw: 1, text: 'Deal 10 damage. Draw 1 card.' } },
  rustbite:   { name: 'Rust Bite', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', glyph: '🦷', hue: 24,
                text: 'Deal 6 damage. Apply 2 Vulnerable.', fx: { dmg: 6, vuln: 2 },
                up: { dmg: 8, vuln: 3, text: 'Deal 8 damage. Apply 3 Vulnerable.' } },

  // ---- common skills ----
  barkplate:  { name: 'Bark Plate', cost: 1, type: 'skill', rarity: 'common', target: 'self', glyph: '🪵', hue: 30,
                text: 'Gain 8 Block.', fx: { block: 8 }, up: { block: 12, text: 'Gain 12 Block.' } },
  dewcatch:   { name: 'Dew Catcher', cost: 1, type: 'skill', rarity: 'common', target: 'self', glyph: '🫧', hue: 190,
                text: 'Gain 4 Block. Draw 2 cards.', fx: { block: 4, draw: 2 },
                up: { block: 6, draw: 2, text: 'Gain 6 Block. Draw 2 cards.' } },
  compost:    { name: 'Compost Heap', cost: 1, type: 'skill', rarity: 'common', target: 'self', glyph: '🍂', hue: 42,
                text: 'Heal 4 HP. Exhaust.', fx: { heal: 4, exhaust: true },
                up: { heal: 7, exhaust: true, text: 'Heal 7 HP. Exhaust.' } },
  sporecloud: { name: 'Spore Cloud', cost: 1, type: 'skill', rarity: 'common', target: 'all', glyph: '🍄', hue: 270,
                text: 'Apply 3 Blight to ALL enemies.', fx: { blight: 3 },
                up: { blight: 5, text: 'Apply 5 Blight to ALL enemies.' } },
  photosynth: { name: 'Photosynthesis', cost: 1, type: 'skill', rarity: 'common', target: 'self', glyph: '☀', hue: 52,
                text: 'Gain 2 Energy. Exhaust.', fx: { energy: 2, exhaust: true },
                up: { cost: 0, energy: 2, exhaust: true, text: 'Gain 2 Energy. Exhaust.' } },
  trellis:    { name: 'Iron Trellis', cost: 2, type: 'skill', rarity: 'common', target: 'self', glyph: '▦', hue: 165,
                text: 'Gain 14 Block.', fx: { block: 14 }, up: { block: 19, text: 'Gain 19 Block.' } },

  // ---- uncommon ----
  hedgeknight:{ name: 'Hedge Knight', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy', glyph: '♞', hue: 150,
                text: 'Deal 12 damage. Gain 6 Block.', fx: { dmg: 12, block: 6 },
                up: { dmg: 16, block: 8, text: 'Deal 16 damage. Gain 8 Block.' } },
  briarwall:  { name: 'Briar Wall', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', glyph: '🌵', hue: 110,
                text: 'Power: gain 3 Thorns.', fx: { thorns: 3 }, up: { thorns: 5, text: 'Power: gain 5 Thorns.' } },
  sunengine:  { name: 'Sun Engine', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', glyph: '⚙', hue: 45,
                text: 'Power: gain 1 Strength.', fx: { strength: 1 }, up: { strength: 2, text: 'Power: gain 2 Strength.' } },
  glasshouse: { name: 'Glasshouse', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', glyph: '🏠', hue: 185,
                text: 'Power: gain 1 Dexterity. Block cards give +1.', fx: { dexterity: 1 },
                up: { dexterity: 2, text: 'Power: gain 2 Dexterity. Block cards give +2.' } },
  rootbind:   { name: 'Rootbind', cost: 1, type: 'skill', rarity: 'uncommon', target: 'enemy', glyph: '🪢', hue: 100,
                text: 'Apply 3 Weak and 3 Vulnerable.', fx: { weak: 3, vuln: 3 },
                up: { weak: 4, vuln: 4, text: 'Apply 4 Weak and 4 Vulnerable.' } },
  seedvault:  { name: 'Seed Vault', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self', glyph: '🌰', hue: 35,
                text: 'Draw 3 cards. Exhaust.', fx: { draw: 3, exhaust: true },
                up: { draw: 4, exhaust: true, text: 'Draw 4 cards. Exhaust.' } },
  windmill:   { name: 'Windmill Blades', cost: 2, type: 'attack', rarity: 'uncommon', target: 'all', glyph: '✣', hue: 200,
                text: 'Deal 9 damage to ALL enemies.', fx: { dmg: 9 },
                up: { dmg: 13, text: 'Deal 13 damage to ALL enemies.' } },
  graft:      { name: 'Grafting Kit', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self', glyph: '🩹', hue: 340,
                text: 'Heal 6 HP. Draw 1 card.', fx: { heal: 6, draw: 1 },
                up: { heal: 9, draw: 1, text: 'Heal 9 HP. Draw 1 card.' } },
  copperrain: { name: 'Copper Rain', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', glyph: '🪙', hue: 36,
                text: 'Deal 3 damage 3 times.', fx: { dmg: 3, hits: 3 },
                up: { dmg: 4, hits: 3, text: 'Deal 4 damage 3 times.' } },
  nightshade: { name: 'Nightshade', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', glyph: '🫐', hue: 285,
                text: 'Deal 4 damage. Apply 5 Blight.', fx: { dmg: 4, blight: 5 },
                up: { dmg: 6, blight: 7, text: 'Deal 6 damage. Apply 7 Blight.' } },

  // ---- rare ----
  bloomcannon:{ name: 'Bloom Cannon', cost: 3, type: 'attack', rarity: 'rare', target: 'enemy', glyph: '🌸', hue: 330,
                text: 'Deal 24 damage.', fx: { dmg: 24 }, up: { dmg: 32, text: 'Deal 32 damage.' } },
  verdigris:  { name: 'Verdigris Heart', cost: 2, type: 'power', rarity: 'rare', target: 'self', glyph: '💚', hue: 160,
                text: 'Power: heal 2 HP at the start of each turn.', fx: { regen: 2 },
                up: { regen: 3, text: 'Power: heal 3 HP at the start of each turn.' } },
  overgrowth: { name: 'Overgrowth', cost: 2, type: 'power', rarity: 'rare', target: 'self', glyph: '🌳', hue: 125,
                text: 'Power: draw 1 extra card each turn.', fx: { drawBonus: 1 },
                up: { cost: 1, drawBonus: 1, text: 'Power: draw 1 extra card each turn.' } },
  pruningday: { name: 'The Pruning Day', cost: 2, type: 'attack', rarity: 'rare', target: 'all', glyph: '🪓', hue: 8,
                text: 'Deal 14 damage to ALL. Apply 2 Vulnerable to ALL.', fx: { dmg: 14, vuln: 2 },
                up: { dmg: 18, vuln: 3, text: 'Deal 18 damage to ALL. Apply 3 Vulnerable to ALL.' } },
  secondbloom:{ name: 'Second Bloom', cost: 1, type: 'skill', rarity: 'rare', target: 'self', glyph: '🌺', hue: 315,
                text: 'Gain 2 Energy and draw 2. Exhaust.', fx: { energy: 2, draw: 2, exhaust: true },
                up: { energy: 3, draw: 2, exhaust: true, text: 'Gain 3 Energy and draw 2. Exhaust.' } },
  clockvine:  { name: 'Clockvine', cost: 2, type: 'attack', rarity: 'rare', target: 'enemy', glyph: '🕰', hue: 175,
                text: 'Deal 8 damage. Gain 1 Energy. Draw 1.', fx: { dmg: 8, energy: 1, draw: 1 },
                up: { dmg: 12, energy: 1, draw: 1, text: 'Deal 12 damage. Gain 1 Energy. Draw 1.' } },
};

export const STARTER_DECK = [
  'shear', 'shear', 'shear', 'shear',
  'leafguard', 'leafguard', 'leafguard', 'leafguard',
  'sprout', 'thornlash',
];

export const REWARD_POOL = Object.keys(CARD_LIBRARY)
  .filter((id) => CARD_LIBRARY[id].rarity !== 'starter');

export const RELIC_LIBRARY = {
  wateringcan: { name: 'Brass Watering Can', glyph: '🫖', text: 'Heal 2 HP after every battle.' },
  seedpouch:   { name: 'Seed Pouch', glyph: '👝', text: 'Start each battle with 6 Block.' },
  sundial:     { name: 'Pocket Sundial', glyph: '🧭', text: 'Draw 1 extra card on turn 1.' },
  copperbee:   { name: 'Copper Bee', glyph: '🐝', text: 'Gain 15 extra gold after every battle.' },
  thorncrown:  { name: 'Thorn Crown', glyph: '👑', text: 'Start each battle with 2 Thorns.' },
  glassbee:    { name: 'Glass Bee', glyph: '🔮', text: 'Start each battle with 1 Strength.' },
  rainbarrel:  { name: 'Rain Barrel', glyph: '🛢', text: 'Max HP +10. Heal 10 now.' },
  pruninghook: { name: 'Pruning Hook', glyph: '🪝', text: 'Elites drop an extra relic choice.' },
  moonmoth:    { name: 'Moon Moth', glyph: '🦋', text: 'Gain 1 Energy on turn 1 of each battle.' },
  ironroot:    { name: 'Iron Root', glyph: '⚓', text: 'Gain 1 Dexterity in every battle.' },
  honeycomb:   { name: 'Honeycomb Core', glyph: '🍯', text: 'Heal 1 HP whenever you play a Power.' },
  windkey:     { name: 'Wind-Up Key', glyph: '🗝', text: 'Every 3rd card each turn costs 0.' },
};

export const TONIC_LIBRARY = {
  tonic_heal:   { name: 'Dew Tonic', glyph: '🧪', text: 'Heal 12 HP.', fx: { heal: 12 } },
  tonic_block:  { name: 'Bark Tonic', glyph: '🍶', text: 'Gain 14 Block.', fx: { block: 14 } },
  tonic_energy: { name: 'Sun Tonic', glyph: '☀', text: 'Gain 2 Energy.', fx: { energy: 2 } },
  tonic_blight: { name: 'Blight Flask', glyph: '⚗', text: 'Apply 8 Blight to ALL enemies.', fx: { blightAll: 8 } },
};

export function cardDef(instance) {
  const base = CARD_LIBRARY[instance.id];
  if (!instance.upgraded || !base.up) return { ...base, id: instance.id, upgraded: false };
  const merged = { ...base, ...base.up, fx: { ...base.fx, ...base.up } };
  delete merged.up;
  return { ...merged, id: instance.id, upgraded: true, name: base.name + '+' };
}

export function rarityWeight(rarity, floor) {
  if (rarity === 'rare') return 4 + Math.floor(floor / 3);
  if (rarity === 'uncommon') return 30;
  return 62;
}
