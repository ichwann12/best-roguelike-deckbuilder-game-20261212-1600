// Run engine: map generation, combat, rewards. Pure state transitions —
// the renderer and input layer live elsewhere and call into here.

import { CARD_LIBRARY, STARTER_DECK, REWARD_POOL, RELIC_LIBRARY, TONIC_LIBRARY, cardDef, rarityWeight } from './cards.js';
import { ENEMY_LIBRARY, encounterFor } from './enemies.js';

export function makeRng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function shuffle(list, rng) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const pick = (list, rng) => list[Math.floor(rng() * list.length)];

let uidCounter = 1;
export const makeCard = (id, upgraded = false) => ({ uid: uidCounter++, id, upgraded });

// A branching conservatory: 11 floors of rooms, then the boss.
export function generateMap(rng) {
  const floors = [];
  const FLOORS = 11;
  for (let f = 0; f < FLOORS; f++) {
    const width = f === 0 ? 3 : 3 + Math.floor(rng() * 2);
    const row = [];
    for (let i = 0; i < width; i++) {
      let type = 'battle';
      const roll = rng();
      if (f === 4) type = 'treasure';
      else if (f === 7) type = i % 2 ? 'rest' : 'shop';
      else if (f === 9) type = 'rest';
      else if (f >= 2 && roll < 0.16) type = 'elite';
      else if (f >= 1 && roll < 0.30) type = 'event';
      else if (f >= 2 && roll < 0.40) type = 'shop';
      else if (f >= 2 && roll < 0.50) type = 'rest';
      row.push({ id: `${f}-${i}`, floor: f, col: i, type, next: [], done: false });
    }
    floors.push(row);
  }
  floors.push([{ id: 'boss', floor: FLOORS, col: 1, type: 'boss', next: [], done: false }]);
  for (let f = 0; f < floors.length - 1; f++) {
    const cur = floors[f], nxt = floors[f + 1];
    cur.forEach((node, i) => {
      const targets = new Set();
      const center = Math.round((i / Math.max(1, cur.length - 1)) * (nxt.length - 1));
      targets.add(center);
      if (rng() < 0.75) targets.add(Math.max(0, center - 1));
      if (rng() < 0.75) targets.add(Math.min(nxt.length - 1, center + 1));
      node.next = [...targets].sort((a, b) => a - b).map((j) => nxt[j].id);
    });
    // guarantee every next node is reachable
    nxt.forEach((node, j) => {
      if (!cur.some((n) => n.next.includes(node.id))) {
        const from = cur[Math.min(cur.length - 1, j)];
        from.next = [...new Set([...from.next, node.id])];
      }
    });
  }
  return floors;
}

export function createRun(seed, meta) {
  const rng = makeRng(seed);
  const run = {
    seed, rngState: seed,
    hp: 84, maxHp: 84, gold: 99,
    deck: STARTER_DECK.map((id) => makeCard(id)),
    relics: [], tonics: ['tonic_heal'],
    floors: generateMap(rng),
    floor: -1, nodeId: null, visited: [],
    screen: 'map', combat: null, reward: null, shop: null, event: null,
    log: ['You push open the glass door of the Clockwork Conservatory.'],
    stats: { battles: 0, elites: 0, cardsPlayed: 0, damageDealt: 0 },
    metaBonus: meta && meta.unlocked ? 'wateringcan' : null,
  };
  if (run.metaBonus) run.relics.push(run.metaBonus);
  return run;
}

export const rngOf = (run) => makeRng(run.seed + run.floor * 7919 + run.stats.battles * 104729 + run.deck.length * 31);

export function nodeById(run, id) {
  for (const row of run.floors) for (const n of row) if (n.id === id) return n;
  return null;
}

export function availableNodes(run) {
  if (run.floor < 0) return run.floors[0];
  const cur = nodeById(run, run.nodeId);
  return cur ? cur.next.map((id) => nodeById(run, id)).filter(Boolean) : [];
}

function spawnEnemy(id, rng, floor) {
  const def = ENEMY_LIBRARY[id];
  const hp = def.hp[0] + Math.floor(rng() * (def.hp[1] - def.hp[0] + 1)) + (def.boss ? 0 : Math.floor(floor / 4) * 2);
  return {
    id, name: def.name, kind: def.kind, hue: def.hue, elite: !!def.elite, boss: !!def.boss,
    hp, maxHp: hp, block: 0, strength: 0, weak: 0, vuln: 0, blight: 0,
    moveIndex: Math.floor(rng() * def.moves.length),
    move: def.moves[0],
  };
}

export function startCombat(run, node) {
  const rng = rngOf(run);
  const ids = encounterFor(node.type, node.floor + 1, rng);
  const enemies = ids.map((id) => spawnEnemy(id, rng, node.floor + 1));
  enemies.forEach((e) => { e.move = ENEMY_LIBRARY[e.id].moves[e.moveIndex]; });
  const c = {
    nodeType: node.type, floor: node.floor + 1, turn: 0,
    enemies,
    drawPile: shuffle(run.deck, rng), hand: [], discardPile: [], exhaustPile: [],
    energy: 3, maxEnergy: 3, block: 0,
    strength: 0, dexterity: 0, thorns: 0, regen: 0, drawBonus: 0,
    weak: 0, vuln: 0, blight: 0, cardsThisTurn: 0,
    fx: [], message: node.type === 'boss'
      ? 'The Verdigris Heart beats behind copper bark. End the overgrowth!'
      : `${enemies.map((e) => e.name).join(' and ')} rustles toward you!`,
  };
  if (run.relics.includes('seedpouch')) c.block += 6;
  if (run.relics.includes('thorncrown')) c.thorns += 2;
  if (run.relics.includes('glassbee')) c.strength += 1;
  if (run.relics.includes('ironroot')) c.dexterity += 1;
  run.combat = c;
  run.screen = 'combat';
  beginTurn(run, true);
  return c;
}

export function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) return;
    if (!c.drawPile.length) {
      if (!c.discardPile.length) return;
      c.drawPile = shuffle(c.discardPile, rngOf(run));
      c.discardPile = [];
    }
    c.hand.push(c.drawPile.pop());
  }
}

export function beginTurn(run, first = false) {
  const c = run.combat;
  c.turn += 1;
  c.cardsThisTurn = 0;
  if (!first) c.block = 0;
  c.energy = c.maxEnergy + (first && run.relics.includes('moonmoth') ? 1 : 0);
  if (c.regen) run.hp = Math.min(run.maxHp, run.hp + c.regen);
  if (c.blight > 0) {
    run.hp -= c.blight;
    c.fx.push({ target: 'hero', text: `☠ ${c.blight}`, cls: 'blight' });
    c.blight = Math.max(0, c.blight - 1);
  }
  let draw = 5 + c.drawBonus;
  if (first && run.relics.includes('sundial')) draw += 1;
  drawCards(run, draw);
}

function damageEnemy(run, enemy, raw) {
  const c = run.combat;
  let dmg = raw;
  if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  dmg -= blocked;
  enemy.hp -= dmg;
  run.stats.damageDealt += dmg;
  c.fx.push({ target: enemy.name, text: blocked && dmg ? `${dmg} (${blocked}🛡)` : `${dmg}`, cls: 'dmg' });
  return dmg;
}

function damageHero(run, raw, source) {
  const c = run.combat;
  let dmg = raw;
  if (c.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(c.block, dmg);
  c.block -= blocked;
  dmg -= blocked;
  run.hp -= dmg;
  c.fx.push({ target: 'hero', text: blocked && dmg ? `${dmg} (${blocked}🛡)` : blocked ? 'Blocked!' : `${dmg}`, cls: 'hurt' });
  if (source && c.thorns > 0 && source.hp > 0) damageEnemy(run, source, c.thorns);
}

export function effectiveCost(run, def) {
  const c = run.combat;
  if (run.relics.includes('windkey') && c && (c.cardsThisTurn + 1) % 3 === 0) return 0;
  return def.cost;
}

export function playCard(run, uid, targetIndex) {
  const c = run.combat;
  const idx = c.hand.findIndex((card) => card.uid === uid);
  if (idx < 0) return { ok: false, why: 'Card not in hand.' };
  const instance = c.hand[idx];
  const def = cardDef(instance);
  const cost = effectiveCost(run, def);
  if (cost > c.energy) return { ok: false, why: 'Not enough Energy.' };
  const living = c.enemies.filter((e) => e.hp > 0);
  let targets = [];
  if (def.target === 'enemy') {
    const t = c.enemies[targetIndex];
    if (!t || t.hp <= 0) return { ok: false, why: 'Choose a living enemy.' };
    targets = [t];
  } else if (def.target === 'all') targets = living;

  c.energy -= cost;
  c.hand.splice(idx, 1);
  c.cardsThisTurn += 1;
  run.stats.cardsPlayed += 1;
  const fx = def.fx;
  c.fx = [];

  if (fx.dmg) {
    const hits = fx.hits || 1;
    for (const t of targets) {
      for (let h = 0; h < hits && t.hp > 0; h++) {
        let dmg = fx.dmg + c.strength;
        if (c.weak > 0) dmg = Math.floor(dmg * 0.75);
        damageEnemy(run, t, Math.max(0, dmg));
      }
    }
  }
  for (const t of targets) {
    if (fx.weak) t.weak += fx.weak;
    if (fx.vuln) t.vuln += fx.vuln;
    if (fx.blight) t.blight += fx.blight;
  }
  if (fx.block) {
    c.block += fx.block + c.dexterity;
    c.fx.push({ target: 'hero', text: `🛡 +${fx.block + c.dexterity}`, cls: 'block' });
  }
  if (fx.energy) c.energy += fx.energy;
  if (fx.heal) {
    run.hp = Math.min(run.maxHp, run.hp + fx.heal);
    c.fx.push({ target: 'hero', text: `✚ ${fx.heal}`, cls: 'heal' });
  }
  if (fx.strength) c.strength += fx.strength;
  if (fx.dexterity) c.dexterity += fx.dexterity;
  if (fx.thorns) c.thorns += fx.thorns;
  if (fx.regen) c.regen += fx.regen;
  if (fx.drawBonus) c.drawBonus += fx.drawBonus;
  if (def.type === 'power' && run.relics.includes('honeycomb')) {
    run.hp = Math.min(run.maxHp, run.hp + 1);
  }
  if (fx.draw) drawCards(run, fx.draw);

  if (def.type === 'power' || fx.exhaust) c.exhaustPile.push(instance);
  else c.discardPile.push(instance);

  c.message = `${def.name} played.`;
  return { ok: true, def, won: c.enemies.every((e) => e.hp <= 0) };
}

export function useTonic(run, index) {
  const c = run.combat;
  const id = run.tonics[index];
  if (!id || !c) return { ok: false };
  const fx = TONIC_LIBRARY[id].fx;
  c.fx = [];
  if (fx.heal) run.hp = Math.min(run.maxHp, run.hp + fx.heal);
  if (fx.block) c.block += fx.block;
  if (fx.energy) c.energy += fx.energy;
  if (fx.blightAll) c.enemies.forEach((e) => { if (e.hp > 0) e.blight += fx.blightAll; });
  run.tonics.splice(index, 1);
  c.message = `${TONIC_LIBRARY[id].name} used.`;
  return { ok: true };
}

export function endTurn(run) {
  const c = run.combat;
  c.discardPile.push(...c.hand);
  c.hand = [];
  c.fx = [];
  const events = [];
  for (const e of c.enemies) {
    if (e.hp <= 0) continue;
    if (e.blight > 0) {
      e.hp -= e.blight;
      c.fx.push({ target: e.name, text: `☠ ${e.blight}`, cls: 'blight' });
      events.push(`${e.name} takes ${e.blight} Blight.`);
      e.blight = Math.max(0, e.blight - 1);
      if (e.hp <= 0) continue;
    }
    e.block = 0;
    const move = e.move;
    if (move.kind === 'attack') {
      const hits = move.hits || 1;
      for (let h = 0; h < hits; h++) {
        let dmg = move.dmg + e.strength;
        if (e.weak > 0) dmg = Math.floor(dmg * 0.75);
        damageHero(run, Math.max(0, dmg), e);
      }
      events.push(`${e.name} uses ${move.label}.`);
    } else if (move.kind === 'defend') {
      e.block += move.block;
      events.push(`${e.name} gains ${move.block} Block.`);
    } else if (move.kind === 'buff') {
      e.strength += move.strength;
      events.push(`${e.name} gains ${move.strength} Strength.`);
    } else if (move.kind === 'heal') {
      e.hp = Math.min(e.maxHp, e.hp + move.heal);
      events.push(`${e.name} regrows ${move.heal} HP.`);
    } else {
      if (move.weak) c.weak += move.weak;
      if (move.vuln) c.vuln += move.vuln;
      if (move.blight) c.blight += move.blight;
      events.push(`${e.name} uses ${move.label}.`);
    }
    if (e.weak > 0) e.weak -= 1;
    if (e.vuln > 0) e.vuln -= 1;
    e.moveIndex = (e.moveIndex + 1) % ENEMY_LIBRARY[e.id].moves.length;
    e.move = ENEMY_LIBRARY[e.id].moves[e.moveIndex];
    if (run.hp <= 0) break;
  }
  if (c.weak > 0) c.weak -= 1;
  if (c.vuln > 0) c.vuln -= 1;
  c.message = events.join(' ') || 'The conservatory holds its breath.';
  const won = c.enemies.every((e) => e.hp <= 0);
  if (run.hp > 0 && !won) beginTurn(run);
  return { won, dead: run.hp <= 0 };
}

export function rollCardChoices(run, count = 3) {
  const rng = rngOf(run);
  const choices = [];
  let guard = 0;
  while (choices.length < count && guard++ < 200) {
    const total = REWARD_POOL.reduce((sum, id) => sum + rarityWeight(CARD_LIBRARY[id].rarity, run.floor), 0);
    let roll = rng() * total;
    for (const id of REWARD_POOL) {
      roll -= rarityWeight(CARD_LIBRARY[id].rarity, run.floor);
      if (roll <= 0) {
        if (!choices.includes(id)) choices.push(id);
        break;
      }
    }
  }
  return choices;
}

export function rollRelicChoices(run, count = 3) {
  const rng = rngOf(run);
  const pool = Object.keys(RELIC_LIBRARY).filter((id) => !run.relics.includes(id));
  return shuffle(pool, rng).slice(0, count);
}

export function combatReward(run) {
  const c = run.combat;
  const rng = rngOf(run);
  let gold = c.nodeType === 'elite' ? 55 + Math.floor(rng() * 30)
    : c.nodeType === 'boss' ? 0 : 18 + Math.floor(rng() * 18);
  if (run.relics.includes('copperbee')) gold += 15;
  const reward = {
    gold,
    cards: c.nodeType === 'boss' ? [] : rollCardChoices(run),
    relics: (c.nodeType === 'elite' || c.nodeType === 'boss')
      ? rollRelicChoices(run, run.relics.includes('pruninghook') ? 4 : 3) : [],
    tonic: rng() < 0.4 && run.tonics.length < 3 ? pick(Object.keys(TONIC_LIBRARY), rng) : null,
    boss: c.nodeType === 'boss',
  };
  run.gold += gold;
  if (run.relics.includes('wateringcan')) run.hp = Math.min(run.maxHp, run.hp + 2);
  run.stats.battles += 1;
  if (c.nodeType === 'elite') run.stats.elites += 1;
  run.reward = reward;
  run.screen = 'reward';
  return reward;
}

export function makeShop(run) {
  const rng = rngOf(run);
  const cards = rollCardChoices(run, 5).map((id) => ({
    id, price: CARD_LIBRARY[id].rarity === 'rare' ? 150 : CARD_LIBRARY[id].rarity === 'uncommon' ? 95 : 55,
    sold: false,
  }));
  const relicId = rollRelicChoices(run, 1)[0];
  run.shop = {
    cards,
    relic: relicId ? { id: relicId, price: 170, sold: false } : null,
    tonic: { id: pick(Object.keys(TONIC_LIBRARY), rng), price: 45, sold: false },
    removePrice: 75, removed: false, healed: false,
  };
  run.screen = 'shop';
  return run.shop;
}

export const EVENTS = [
  {
    id: 'fountain', title: 'The Singing Fountain',
    text: 'A brass fountain hums a tune your grandmother planted. Its water smells of rain and copper.',
    choices: [
      { label: 'Drink deep — heal 14 HP', apply: (run) => { run.hp = Math.min(run.maxHp, run.hp + 14); return 'Sweet and cold. +14 HP.'; } },
      { label: 'Fill your pockets — gain 60 gold', apply: (run) => { run.gold += 60; return 'Coins glitter at the bottom. +60 gold.'; } },
      { label: 'Offer a card — remove a random card, gain a relic', apply: (run) => {
          const rng = rngOf(run);
          const i = Math.floor(rng() * run.deck.length);
          const [gone] = run.deck.splice(i, 1);
          const relic = rollRelicChoices(run, 1)[0];
          if (relic) { run.relics.push(relic); applyRelic(run, relic); }
          return `The fountain takes ${CARD_LIBRARY[gone.id].name} and gives ${relic ? RELIC_LIBRARY[relic].name : 'only bubbles'}.`;
        } },
    ],
  },
  {
    id: 'beehive', title: 'The Clockwork Hive',
    text: 'Copper bees orbit a hive that ticks. One bee lands on your glove, expectant.',
    choices: [
      { label: 'Trade 8 HP for a rare card', apply: (run) => {
          run.hp -= 8;
          const rare = REWARD_POOL.filter((id) => CARD_LIBRARY[id].rarity === 'rare');
          const id = pick(rare, rngOf(run));
          run.deck.push(makeCard(id));
          return `A sting, a gift: ${CARD_LIBRARY[id].name} joins your deck.`;
        } },
      { label: 'Buy honey — pay 40 gold, heal 16 HP', apply: (run) => {
          if (run.gold < 40) return 'You cannot afford the honey.';
          run.gold -= 40; run.hp = Math.min(run.maxHp, run.hp + 16);
          return 'Warm honey, warmer heart. +16 HP.';
        } },
      { label: 'Bow and leave', apply: () => 'The bees tick approvingly.' },
    ],
  },
  {
    id: 'statue', title: 'Statue of the First Gardener',
    text: 'Her shears are raised. Moss spells a question you almost remember.',
    choices: [
      { label: 'Pray — upgrade a random card', apply: (run) => {
          const plain = run.deck.filter((c) => !c.upgraded);
          if (!plain.length) return 'Every card already blooms.';
          const c = pick(plain, rngOf(run));
          c.upgraded = true;
          return `${CARD_LIBRARY[c.id].name} blooms into its stronger self.`;
        } },
      { label: 'Take the offering — gain 45 gold, lose 5 HP', apply: (run) => {
          run.gold += 45; run.hp -= 5;
          return 'Thorns guard old coins. +45 gold, −5 HP.';
        } },
      { label: 'Rest in her shadow — heal 8 HP', apply: (run) => {
          run.hp = Math.min(run.maxHp, run.hp + 8);
          return 'Shade and birdsong. +8 HP.';
        } },
    ],
  },
];

export function applyRelic(run, id) {
  if (id === 'rainbarrel') {
    run.maxHp += 10;
    run.hp = Math.min(run.maxHp, run.hp + 10);
  }
}

export function enterNode(run, node) {
  run.floor = node.floor;
  run.nodeId = node.id;
  run.visited.push(node.id);
  node.done = true;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startCombat(run, node);
  } else if (node.type === 'shop') {
    makeShop(run);
  } else if (node.type === 'rest') {
    run.screen = 'rest';
  } else if (node.type === 'treasure') {
    run.reward = { gold: 40, cards: [], relics: rollRelicChoices(run, 3), tonic: null, boss: false, treasure: true };
    run.gold += 40;
    run.screen = 'reward';
  } else if (node.type === 'event') {
    run.event = pick(EVENTS, rngOf(run));
    run.eventResult = null;
    run.screen = 'event';
  }
}

export function metaFromStorage() {
  try {
    const raw = localStorage.getItem('brass-bloom-meta');
    return raw ? JSON.parse(raw) : { runs: 0, wins: 0, compost: 0, unlocked: false };
  } catch { return { runs: 0, wins: 0, compost: 0, unlocked: false }; }
}

export function saveMeta(meta) {
  try { localStorage.setItem('brass-bloom-meta', JSON.stringify(meta)); } catch { /* private mode */ }
}
