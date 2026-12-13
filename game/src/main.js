// Brass Bloom — boot, input, and screen flow.
// Demo scenes (?scene=combat|map|reward|boss) seed a rich mid-run state,
// which is also how the entry screenshots were taken.

import {
  createRun, enterNode, nodeById, playCard, endTurn, useTonic, combatReward,
  makeCard, applyRelic, metaFromStorage, saveMeta, startCombat,
} from './engine.js';
import { cardDef, RELIC_LIBRARY } from './cards.js';
import {
  titleScreen, mapScreen, combatScreen, rewardScreen, shopScreen, restScreen,
  eventScreen, endScreen, deckOverlay, helpOverlay,
} from './render.js';
import { sfx, setMuted } from './audio.js';

const app = document.getElementById('app');
const toastEl = document.getElementById('toast');

let meta = metaFromStorage();
let run = null;
let screen = 'title'; // title | run | won | lost
const ui = {
  selectedUid: null, targetIndex: 0, overlay: null,
  upgrading: false, removing: false, message: null,
};

function toast(text) {
  toastEl.textContent = text;
  toastEl.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => toastEl.classList.remove('show'), 2400);
}

function render() {
  let html;
  if (screen === 'title') html = titleScreen(meta);
  else if (screen === 'won') html = endScreen(run, meta, true);
  else if (screen === 'lost') html = endScreen(run, meta, false);
  else if (ui.overlay === 'map') html = mapScreen(run, meta, true);
  else if (run.screen === 'map') html = mapScreen(run, meta);
  else if (run.screen === 'combat') html = combatScreen(run, meta, ui);
  else if (run.screen === 'reward') html = rewardScreen(run, meta);
  else if (run.screen === 'shop') html = shopScreen(run, meta, ui);
  else if (run.screen === 'rest') html = restScreen(run, meta, ui);
  else if (run.screen === 'event') html = eventScreen(run, meta);
  else html = mapScreen(run, meta);
  if (ui.overlay === 'deck' && run) html += deckOverlay(run);
  if (ui.overlay === 'help') html += helpOverlay();
  app.innerHTML = html;
}

function newRun(seed) {
  run = createRun(seed || (Date.now() % 2147483647), meta);
  screen = 'run';
  ui.selectedUid = null; ui.overlay = null; ui.message = null;
  ui.upgrading = false; ui.removing = false;
  render();
}

function finishRun(won) {
  meta.runs += 1;
  if (won) meta.wins += 1;
  meta.compost += run.stats.battles * 2 + run.stats.elites * 5 + (won ? 25 : 0);
  if (!meta.unlocked && meta.runs >= 1) {
    meta.unlocked = true;
    toast('🌿 Meta unlocked: Brass Watering Can now starts every run!');
  }
  saveMeta(meta);
  screen = won ? 'won' : 'lost';
  if (won) sfx.win(); else sfx.lose();
  render();
}

function afterCombatCheck() {
  const c = run.combat;
  if (run.hp <= 0) { finishRun(false); return true; }
  if (c && c.enemies.every((e) => e.hp <= 0)) {
    const wasBoss = c.nodeType === 'boss';
    combatReward(run);
    ui.selectedUid = null;
    if (wasBoss) { /* reward screen offers relic, then dawn */ }
    sfx.coin();
    render();
    return true;
  }
  return false;
}

function tryPlay(uid, targetIndex) {
  const instance = run.combat.hand.find((c) => c.uid === uid);
  if (!instance) return;
  const def = cardDef(instance);
  if (def.target === 'enemy' && targetIndex === undefined) {
    const living = run.combat.enemies.map((e, i) => (e.hp > 0 ? i : -1)).filter((i) => i >= 0);
    if (living.length === 1) targetIndex = living[0];
    else {
      ui.selectedUid = uid;
      ui.targetIndex = living[0];
      sfx.select();
      render();
      return;
    }
  }
  const result = playCard(run, uid, targetIndex ?? ui.targetIndex);
  if (!result.ok) { toast(result.why); return; }
  ui.selectedUid = null;
  ui.message = null;
  if (result.def.type === 'attack') sfx.hit();
  else if (result.def.fx.block) sfx.block();
  else if (result.def.fx.heal) sfx.heal();
  else sfx.card();
  if (!afterCombatCheck()) render();
}

function doEndTurn() {
  if (!run || run.screen !== 'combat') return;
  ui.selectedUid = null;
  const { won, dead } = endTurn(run);
  ui.message = run.combat.message;
  if (dead) { finishRun(false); return; }
  if (won) { afterCombatCheck(); return; }
  sfx.turn();
  render();
}

const actions = {
  'new-run': () => { sfx.card(); newRun(); },
  'title': () => { screen = 'title'; render(); },
  'help': () => { ui.overlay = 'help'; render(); },
  'deck': () => { if (run) { ui.overlay = 'deck'; render(); } },
  'map-view': () => { if (run) { ui.overlay = ui.overlay === 'map' ? null : 'map'; render(); } },
  'close-overlay': () => { ui.overlay = null; render(); },
  'mute': () => {
    meta.muted = !meta.muted;
    setMuted(meta.muted);
    saveMeta(meta);
    render();
  },
  'node': (el) => {
    const node = nodeById(run, el.dataset.id);
    if (!node) return;
    sfx.select();
    enterNode(run, node);
    ui.message = null;
    render();
  },
  'card': (el) => {
    if (run.screen !== 'combat') return;
    tryPlay(Number(el.dataset.uid));
  },
  'enemy': (el) => {
    const index = Number(el.dataset.index);
    ui.targetIndex = index;
    if (ui.selectedUid) tryPlay(ui.selectedUid, index);
    else render();
  },
  'end-turn': () => doEndTurn(),
  'tonic': (el) => {
    const result = useTonic(run, Number(el.dataset.index));
    if (result.ok) { sfx.heal(); if (!afterCombatCheck()) render(); }
  },
  'reward-card': (el) => {
    run.deck.push(makeCard(el.dataset.id));
    run.reward.cards = [];
    toast(`🃏 ${cardDef({ id: el.dataset.id }).name} added to your deck.`);
    sfx.card();
    render();
  },
  'skip-card': () => { run.reward.cards = []; render(); },
  'reward-relic': (el) => {
    run.relics.push(el.dataset.id);
    applyRelic(run, el.dataset.id);
    run.reward.relics = [];
    toast(`✨ ${RELIC_LIBRARY[el.dataset.id].name} obtained!`);
    sfx.coin();
    render();
  },
  'skip-relic': () => { run.reward.relics = []; render(); },
  'reward-done': () => {
    if (run.reward.boss) { finishRun(true); return; }
    run.screen = 'map';
    run.log.push('The path climbs onward.');
    render();
  },
  'leave': () => {
    ui.removing = false;
    if (run.hp <= 0) { finishRun(false); return; }
    run.screen = 'map';
    render();
  },
  'shop-card': (el) => {
    const item = run.shop.cards[Number(el.dataset.index ?? run.shop.cards.findIndex((c) => c.id === el.dataset.id))];
    if (!item || item.sold) return;
    if (run.gold < item.price) { toast('Not enough gold.'); return; }
    run.gold -= item.price;
    item.sold = true;
    run.deck.push(makeCard(item.id));
    sfx.coin();
    render();
  },
  'shop-relic': () => {
    const item = run.shop.relic;
    if (!item || item.sold) return;
    if (run.gold < item.price) { toast('Not enough gold.'); return; }
    run.gold -= item.price;
    item.sold = true;
    run.relics.push(item.id);
    applyRelic(run, item.id);
    sfx.coin();
    render();
  },
  'shop-tonic': () => {
    const item = run.shop.tonic;
    if (!item || item.sold) return;
    if (run.tonics.length >= 3) { toast('Tonic belt is full (3).'); return; }
    if (run.gold < item.price) { toast('Not enough gold.'); return; }
    run.gold -= item.price;
    item.sold = true;
    run.tonics.push(item.id);
    sfx.coin();
    render();
  },
  'shop-remove': () => {
    if (run.shop.removed) return;
    if (run.gold < run.shop.removePrice) { toast('Not enough gold.'); return; }
    ui.removing = true;
    render();
  },
  'remove-card': (el) => {
    const uid = Number(el.dataset.uid);
    const i = run.deck.findIndex((c) => c.uid === uid);
    if (i < 0) return;
    run.gold -= run.shop.removePrice;
    run.shop.removed = true;
    ui.removing = false;
    const [gone] = run.deck.splice(i, 1);
    toast(`🗑 ${cardDef(gone).name} composted.`);
    sfx.coin();
    render();
  },
  'shop-heal': () => {
    if (run.shop.healed) return;
    if (run.gold < 50) { toast('Not enough gold.'); return; }
    run.gold -= 50;
    run.shop.healed = true;
    run.hp = Math.min(run.maxHp, run.hp + 18);
    sfx.heal();
    render();
  },
  'rest-heal': () => {
    run.hp = Math.min(run.maxHp, run.hp + Math.floor(run.maxHp * 0.3));
    sfx.heal();
    run.screen = 'map';
    run.log.push('You rest, and the gears tick softer.');
    render();
  },
  'rest-upgrade': () => { ui.upgrading = true; render(); },
  'upgrade-card': (el) => {
    const card = run.deck.find((c) => c.uid === Number(el.dataset.uid));
    if (!card) return;
    if (card.upgraded) { toast('Already upgraded.'); return; }
    card.upgraded = true;
    ui.upgrading = false;
    toast(`🌺 ${cardDef(card).name} blooms stronger!`);
    sfx.heal();
    run.screen = 'map';
    render();
  },
  'event-choice': (el) => {
    const choice = run.event.choices[Number(el.dataset.index)];
    run.eventResult = choice.apply(run);
    sfx.card();
    render();
  },
  'none': () => {},
};

app.addEventListener('click', (event) => {
  const stop = event.target.closest('[data-stop]');
  const el = event.target.closest('[data-action]');
  if (!el) return;
  if (stop && el.classList.contains('overlay')) return;
  const action = actions[el.dataset.action];
  if (action) action(el, event);
});

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'escape') {
    if (ui.overlay) { ui.overlay = null; render(); }
    else if (ui.selectedUid) { ui.selectedUid = null; render(); }
    return;
  }
  if (screen !== 'run' || !run) {
    if (key === 'enter' || key === ' ') { event.preventDefault(); newRun(); }
    return;
  }
  if (key === 'd') return actions.deck();
  if (key === 'm') return actions['map-view']();
  if (key === 'h') return actions.help();
  if (run.screen !== 'combat' || ui.overlay) return;
  if (key === 'e') { doEndTurn(); return; }
  if (/^[1-9]$/.test(key)) {
    const instance = run.combat.hand[Number(key) - 1];
    if (instance) tryPlay(instance.uid);
    return;
  }
  if (key === 'arrowleft' || key === 'arrowright') {
    const living = run.combat.enemies.map((e, i) => (e.hp > 0 ? i : -1)).filter((i) => i >= 0);
    const at = living.indexOf(ui.targetIndex);
    const next = living[(at + (key === 'arrowright' ? 1 : -1) + living.length) % living.length];
    ui.targetIndex = next;
    render();
    return;
  }
  if (key === 'enter' && ui.selectedUid) tryPlay(ui.selectedUid, ui.targetIndex);
});

// ---- seeded demo scenes for screenshots and quick play-testing ----
function demoRun(scene) {
  meta = { ...meta, unlocked: true };
  run = createRun(20261213, meta);
  screen = 'run';
  // a believable mid-run deck and relic shelf
  ['thornlash', 'barkplate', 'sporecloud', 'hedgeknight', 'sunengine',
   'dewcatch', 'copperrain', 'briarwall', 'seedvault', 'vinewhip']
    .forEach((id, i) => run.deck.push(makeCard(id, i % 4 === 0)));
  run.relics = ['wateringcan', 'seedpouch', 'copperbee', 'thorncrown'];
  run.gold = 214;
  run.hp = 58;
  run.tonics = ['tonic_heal', 'tonic_block'];

  if (scene === 'map') {
    // walk a visible route up the conservatory
    let node = run.floors[0][1];
    for (let f = 0; f < 5; f++) {
      node.done = true;
      run.visited.push(node.id);
      run.floor = node.floor;
      run.nodeId = node.id;
      const nextId = node.next[Math.min(1, node.next.length - 1)];
      node = nodeById(run, nextId);
    }
    run.screen = 'map';
    run.log.push('Halfway up. The Heart beats louder here.');
  } else if (scene === 'reward') {
    run.floor = 5;
    run.reward = {
      gold: 34, cards: ['bloomcannon', 'rootbind', 'glasshouse'],
      relics: ['moonmoth', 'ironroot', 'windkey'], tonic: 'tonic_energy', boss: false,
    };
    run.screen = 'reward';
  } else if (scene === 'boss') {
    run.floor = 11;
    run.hp = 64;
    const bossNode = { type: 'boss', floor: 11 };
    startCombat(run, bossNode);
    run.combat.enemies[0].hp = 132;
    run.combat.enemies[0].blight = 4;
    run.combat.enemies[0].vuln = 2;
    run.combat.block = 9;
    run.combat.strength = 2;
    run.combat.thorns = 3;
    run.combat.message = 'The Verdigris Heart rears back — Rootquake is coming. Block, or burn it down!';
  } else {
    // combat: two clockwork weeds, statuses already in play
    run.floor = 6;
    startCombat(run, { type: 'battle', floor: 6 });
    const c = run.combat;
    c.enemies = c.enemies.slice(0, 2);
    while (c.enemies.length < 2) break;
    c.enemies[0].hp = Math.floor(c.enemies[0].maxHp * 0.62);
    c.enemies[0].blight = 3;
    if (c.enemies[1]) { c.enemies[1].vuln = 2; c.enemies[1].block = 6; }
    c.block = 11;
    c.strength = 1;
    c.thorns = 2;
    c.message = 'Intents are showing — plan your Block, then strike where Vulnerable bites.';
  }
  render();
}

setMuted(!!meta.muted);
const scene = new URLSearchParams(location.search).get('scene');
if (scene) demoRun(scene);
else render();
