// Rendering: every screen of Brass Bloom as HTML strings.
// State lives in main.js; this file only turns state into markup.

import { cardDef, RELIC_LIBRARY, TONIC_LIBRARY } from './cards.js';
import { intentText } from './enemies.js';
import { heroSvg, enemySvg, cardArtSvg, NODE_ICONS, NODE_NAMES } from './art.js';
import { availableNodes, effectiveCost } from './engine.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function hpBar(hp, maxHp, cls = '') {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar ${cls}"><div class="hpfill" style="width:${pct}%"></div><span>${Math.max(0, hp)} / ${maxHp}</span></div>`;
}

export function statusChips(unit, isHero = false) {
  const chips = [];
  if (unit.block) chips.push(`<span class="chip block">🛡 ${unit.block} Block</span>`);
  if (unit.strength) chips.push(`<span class="chip str">💪 ${unit.strength} Strength</span>`);
  if (unit.dexterity) chips.push(`<span class="chip dex">🍃 ${unit.dexterity} Dexterity</span>`);
  if (unit.thorns) chips.push(`<span class="chip thorn">🌵 ${unit.thorns} Thorns</span>`);
  if (unit.regen) chips.push(`<span class="chip regen">✚ ${unit.regen} Regen</span>`);
  if (unit.weak) chips.push(`<span class="chip weak">⬇ ${unit.weak} Weak</span>`);
  if (unit.vuln) chips.push(`<span class="chip vuln">⬆ ${unit.vuln} Vulnerable</span>`);
  if (unit.blight) chips.push(`<span class="chip blight">☠ ${unit.blight} Blight</span>`);
  if (isHero && unit.drawBonus) chips.push(`<span class="chip draw">🃏 +${unit.drawBonus} Draw</span>`);
  return chips.length ? `<div class="chips">${chips.join('')}</div>` : '';
}

export function cardHtml(instance, opts = {}) {
  const def = cardDef(instance);
  const cost = opts.cost !== undefined ? opts.cost : def.cost;
  const cls = ['card', `rarity-${def.rarity}`, `type-${def.type}`,
    opts.selected ? 'selected' : '', opts.unplayable ? 'unplayable' : '',
    opts.small ? 'small' : ''].join(' ');
  const key = opts.keyLabel ? `<span class="card-key">${opts.keyLabel}</span>` : '';
  return `<button class="${cls}" data-action="${opts.action || 'card'}" data-uid="${instance.uid || ''}"
      data-id="${def.id}" ${opts.disabled ? 'disabled' : ''}
      aria-label="${esc(def.name)}, cost ${cost}. ${esc(def.text)}">
    <span class="card-cost">${cost}</span>${key}
    <span class="card-name">${esc(def.name)}</span>
    <span class="card-art">${cardArtSvg(def)}</span>
    <span class="card-type">${def.type} · ${def.rarity}</span>
    <span class="card-text">${esc(def.text)}</span>
  </button>`;
}

export function relicRow(run) {
  if (!run.relics.length) return '<div class="relics empty">No relics yet — elites and seed caches hold them.</div>';
  return `<div class="relics">${run.relics.map((id) => {
    const r = RELIC_LIBRARY[id];
    return `<span class="relic" title="${esc(r.name)} — ${esc(r.text)}">${r.glyph}<em>${esc(r.name)}</em></span>`;
  }).join('')}</div>`;
}

export function topBar(run, meta) {
  return `<header class="topbar">
    <div class="brand">🌿 <strong>BRASS BLOOM</strong><span>The Clockwork Conservatory</span></div>
    <div class="top-stats">
      <span title="Health">❤️ ${Math.max(0, run.hp)} / ${run.maxHp}</span>
      <span title="Gold">🪙 ${run.gold}</span>
      <span title="Deck size">🃏 Deck ${run.deck.length}</span>
      <span title="Floor">🏛 Floor ${Math.max(1, run.floor + 1)} / 12</span>
      <span title="Relics">✨ ${run.relics.length} relics</span>
    </div>
    <nav class="top-actions">
      <button data-action="deck">Deck (D)</button>
      <button data-action="map-view">Map (M)</button>
      <button data-action="help">Help (H)</button>
      <button data-action="mute">${meta.muted ? '🔇 Sound' : '🔊 Sound'}</button>
    </nav>
  </header>`;
}

export function titleScreen(meta) {
  return `<main class="screen title-screen">
    <div class="title-hero">${heroSvg()}</div>
    <div class="title-copy">
      <p class="eyebrow">A ROGUELIKE DECKBUILDER</p>
      <h1>BRASS<br>BLOOM</h1>
      <p class="subtitle">The Clockwork Conservatory has grown teeth. Draft living cards,
      gather brass relics, read every enemy's intent, and prune your way up twelve
      branching floors to the Verdigris Heart.</p>
      <div class="title-features">
        <span>🃏 34 cards that combine</span><span>⚔ Intents you can plan around</span>
        <span>🗺 A branching map, every run new</span><span>✨ 12 relics · shops · rests · events</span>
      </div>
      <button class="big-btn" data-action="new-run">🌱 Begin a New Run</button>
      <button class="ghost-btn" data-action="help">How to Play</button>
      <p class="meta-line">Runs ${meta.runs} · Victories ${meta.wins} · Compost ${meta.compost}
      ${meta.unlocked ? '· 🌿 Brass Watering Can unlocked as a starting relic' : '· Finish a run to unlock a starting relic'}</p>
      <p class="keys-line">Mouse or keyboard: <b>1–9</b> select card · <b>←→</b> choose target · <b>Enter</b> play · <b>E</b> end turn</p>
    </div>
  </main>`;
}

export function mapScreen(run, meta, viewing = false) {
  const available = viewing ? [] : availableNodes(run);
  const availIds = new Set(available.map((n) => n.id));
  const W = 880, rowH = 43, H = run.floors.length * rowH + 34;
  const pos = (node) => {
    const row = run.floors[node.floor];
    const x = row.length === 1 ? W / 2 : 110 + (node.col / (row.length - 1)) * (W - 220);
    const y = H - 50 - node.floor * rowH;
    return { x, y };
  };
  let edges = '';
  for (const row of run.floors) for (const node of row) {
    const a = pos(node);
    for (const nextId of node.next) {
      const next = run.floors.flat().find((n) => n.id === nextId);
      const b = pos(next);
      const hot = node.id === run.nodeId && availIds.has(nextId);
      const walked = run.visited.includes(node.id) && run.visited.includes(nextId);
      edges += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="edge ${hot ? 'hot' : ''} ${walked ? 'walked' : ''}"/>`;
    }
  }
  let nodes = '';
  for (const row of run.floors) for (const node of row) {
    const { x, y } = pos(node);
    const state = node.id === run.nodeId ? 'current' : availIds.has(node.id) ? 'available'
      : node.done ? 'done' : 'locked';
    nodes += `<g class="map-node ${node.type} ${state}" data-action="${state === 'available' ? 'node' : ''}"
        data-id="${node.id}" transform="translate(${x} ${y})" role="button"
        aria-label="${NODE_NAMES[node.type]}, floor ${node.floor + 1}">
      <circle r="${node.type === 'boss' ? 24 : 18}"/>
      <text y="7">${NODE_ICONS[node.type]}</text>
      <text class="node-label" y="${node.type === 'boss' ? 38 : 31}">${NODE_NAMES[node.type]}</text>
    </g>`;
  }
  return `${topBar(run, meta)}<main class="screen map-screen">
    <div class="map-head">
      <h2>${viewing ? 'The Conservatory Map' : 'Choose Your Path'}</h2>
      <p>${viewing ? 'Your route so far, and the road ahead.' :
        'Every route ends at the Verdigris Heart. Elites guard relics; rests mend or upgrade.'}</p>
      ${viewing ? '<button class="ghost-btn" data-action="close-overlay">Back (Esc)</button>' : ''}
    </div>
    <div class="map-wrap"><svg viewBox="0 0 ${W} ${H}" class="map-svg">${edges}${nodes}</svg></div>
    <aside class="map-side">
      <h3>Your Expedition</h3>${relicRow(run)}
      <div class="legend">
        <span>⚔ Battle — draft a card</span><span>☠ Elite — win a relic</span>
        <span>🪙 Shop — spend gold</span><span>🔥 Rest — heal or upgrade</span>
        <span>❓ Strange Grove — an event</span><span>🎁 Seed Cache — a free relic</span>
        <span>💚 Boss — end the run, one way or another</span>
      </div>
      <p class="log-line">${esc(run.log[run.log.length - 1] || '')}</p>
    </aside>
  </main>`;
}

function fxFor(c, target) {
  return c.fx.filter((f) => f.target === target)
    .map((f) => `<span class="float-num ${f.cls}">${esc(f.text)}</span>`).join('');
}

export function combatScreen(run, meta, ui) {
  const c = run.combat;
  const enemies = c.enemies.map((e, i) => {
    const dead = e.hp <= 0;
    const targeted = ui.selectedUid && !dead;
    return `<div class="enemy ${dead ? 'dead' : ''} ${e.boss ? 'boss' : ''} ${e.elite ? 'elite' : ''}
        ${targeted ? 'targetable' : ''} ${targeted && ui.targetIndex === i ? 'targeted' : ''}"
        data-action="enemy" data-index="${i}" role="button"
        aria-label="${esc(e.name)}, ${Math.max(0, e.hp)} health, intends ${esc(e.move.label)}">
      <div class="intent ${e.move.kind}" title="Next move: ${esc(e.move.label)}">
        <strong>${intentText(e.move, e)}</strong><span>${esc(e.move.label)}</span>
      </div>
      <div class="creature">${enemySvg(e.kind, e.hue)}${fxFor(c, e.name)}</div>
      <div class="enemy-name">${e.elite ? '☠ ' : ''}${esc(e.name)}</div>
      ${hpBar(e.hp, e.maxHp, 'enemy-hp')}
      ${statusChips(e)}
    </div>`;
  }).join('');

  const hand = c.hand.map((instance, i) => {
    const def = cardDef(instance);
    const cost = effectiveCost(run, def);
    return cardHtml(instance, {
      cost, keyLabel: i + 1, selected: ui.selectedUid === instance.uid,
      unplayable: cost > c.energy,
    });
  }).join('');

  const tonics = run.tonics.map((id, i) => {
    const t = TONIC_LIBRARY[id];
    return `<button class="tonic" data-action="tonic" data-index="${i}" title="${esc(t.name)} — ${esc(t.text)}">${t.glyph}<em>${esc(t.name)}</em></button>`;
  }).join('') || '<span class="tonic empty">No tonics</span>';

  const pips = Array.from({ length: Math.max(c.maxEnergy, c.energy) }, (_, i) =>
    `<span class="pip ${i < c.energy ? 'full' : ''}"></span>`).join('');

  return `${topBar(run, meta)}<main class="screen combat-screen">
    <section class="battlefield">
      <div class="hero-side">
        <div class="creature hero-creature">${heroSvg()}${fxFor(c, 'hero')}</div>
        <div class="enemy-name">The Brass Gardener</div>
        ${hpBar(run.hp, run.maxHp, 'hero-hp')}
        ${statusChips(c, true)}
        <div class="tonics">${tonics}</div>
      </div>
      <div class="vs-banner">
        <div class="turn-badge">Turn ${c.turn}</div>
        <div class="combat-message">${esc(ui.message || c.message)}</div>
        ${relicRow(run)}
      </div>
      <div class="enemy-side">${enemies}</div>
    </section>
    <section class="hand-zone">
      <div class="pile draw-pile" title="Draw pile">
        <span class="pile-count">${c.drawPile.length}</span><em>Draw</em>
      </div>
      <div class="energy-orb" title="Energy">
        <strong>${c.energy}</strong><span>/ ${c.maxEnergy}</span>
        <div class="pips">${pips}</div><em>Energy</em>
      </div>
      <div class="hand">${hand || '<p class="empty-hand">No cards in hand — end your turn.</p>'}</div>
      <div class="hand-actions">
        <button class="end-turn" data-action="end-turn">End Turn ⏎<span>E</span></button>
        <div class="pile discard-pile" title="Discard pile">
          <span class="pile-count">${c.discardPile.length}</span><em>Discard</em>
        </div>
        <div class="pile exhaust-pile" title="Exhausted cards">
          <span class="pile-count">${c.exhaustPile.length}</span><em>Exhaust</em>
        </div>
      </div>
    </section>
    <p class="combat-hint">${ui.selectedUid
      ? 'Now click an enemy (or press ← → then Enter) to play the selected card. Esc cancels.'
      : 'Click a card to play it. Attack cards ask for a target; intents above enemies show their next move.'}</p>
  </main>`;
}

export function rewardScreen(run, meta) {
  const r = run.reward;
  const cards = r.cards.map((id) =>
    cardHtml({ uid: 0, id, upgraded: false }, { action: 'reward-card' })).join('');
  const relics = r.relics.map((id) => {
    const rel = RELIC_LIBRARY[id];
    return `<button class="relic-choice" data-action="reward-relic" data-id="${id}">
      <span class="relic-glyph">${rel.glyph}</span><strong>${esc(rel.name)}</strong><em>${esc(rel.text)}</em></button>`;
  }).join('');
  return `${topBar(run, meta)}<main class="screen choice-screen">
    <h2>${r.treasure ? '🎁 Seed Cache Opened!' : r.boss ? '💚 The Heart Falls Silent' : '🏆 Victory!'}</h2>
    <p class="choice-sub">You gain <strong>🪙 ${r.gold} gold</strong>${r.tonic ? ` and a <strong>${TONIC_LIBRARY[r.tonic].glyph} ${TONIC_LIBRARY[r.tonic].name}</strong>` : ''}.</p>
    ${r.cards.length ? `<h3>Draft one card into your deck</h3><div class="choice-row">${cards}</div>` : ''}
    ${r.relics.length ? `<h3>Choose a relic</h3><div class="choice-row">${relics}</div>` : ''}
    <div class="choice-actions">
      ${r.cards.length ? '<button class="ghost-btn" data-action="skip-card">Skip card</button>' : ''}
      ${r.relics.length ? '<button class="ghost-btn" data-action="skip-relic">Skip relic</button>' : ''}
      <button class="big-btn" data-action="reward-done" ${r.cards.length || r.relics.length ? 'disabled title="Choose or skip first"' : ''}>
        ${r.boss ? 'See the Dawn →' : 'Back to the Map →'}</button>
    </div>
  </main>`;
}

export function shopScreen(run, meta, ui) {
  const s = run.shop;
  const cards = s.cards.map((item, i) => `
    <div class="shop-item ${item.sold ? 'sold' : ''}">
      ${cardHtml({ uid: 0, id: item.id, upgraded: false }, { action: 'shop-card', small: true, disabled: item.sold })}
      <button class="price ${run.gold < item.price ? 'cant' : ''}" data-action="shop-card" data-id="${item.id}" data-index="${i}" ${item.sold ? 'disabled' : ''}>
        ${item.sold ? 'Sold' : `🪙 ${item.price}`}</button>
    </div>`).join('');
  const relic = s.relic ? `<div class="shop-item ${s.relic.sold ? 'sold' : ''}">
      <button class="relic-choice" data-action="shop-relic" ${s.relic.sold ? 'disabled' : ''}>
        <span class="relic-glyph">${RELIC_LIBRARY[s.relic.id].glyph}</span>
        <strong>${esc(RELIC_LIBRARY[s.relic.id].name)}</strong><em>${esc(RELIC_LIBRARY[s.relic.id].text)}</em>
      </button>
      <span class="price ${run.gold < s.relic.price ? 'cant' : ''}">${s.relic.sold ? 'Sold' : `🪙 ${s.relic.price}`}</span>
    </div>` : '';
  const tonic = `<div class="shop-item ${s.tonic.sold ? 'sold' : ''}">
      <button class="relic-choice" data-action="shop-tonic" ${s.tonic.sold ? 'disabled' : ''}>
        <span class="relic-glyph">${TONIC_LIBRARY[s.tonic.id].glyph}</span>
        <strong>${esc(TONIC_LIBRARY[s.tonic.id].name)}</strong><em>${esc(TONIC_LIBRARY[s.tonic.id].text)}</em>
      </button>
      <span class="price ${run.gold < s.tonic.price ? 'cant' : ''}">${s.tonic.sold ? 'Sold' : `🪙 ${s.tonic.price}`}</span>
    </div>`;
  return `${topBar(run, meta)}<main class="screen choice-screen shop-screen">
    <h2>🪙 The Potting Shed Shop</h2>
    <p class="choice-sub">“Mind the bees, dear.” You hold <strong>🪙 ${run.gold} gold</strong>.</p>
    <div class="choice-row shop-row">${cards}</div>
    <div class="choice-row">${relic}${tonic}
      <div class="shop-item">
        <button class="relic-choice" data-action="shop-remove" ${s.removed ? 'disabled' : ''}>
          <span class="relic-glyph">🗑</span><strong>Compost a Card</strong>
          <em>Remove one card from your deck, forever.</em></button>
        <span class="price ${run.gold < s.removePrice ? 'cant' : ''}">${s.removed ? 'Done' : `🪙 ${s.removePrice}`}</span>
      </div>
      <div class="shop-item">
        <button class="relic-choice" data-action="shop-heal" ${s.healed ? 'disabled' : ''}>
          <span class="relic-glyph">🍯</span><strong>Honey &amp; Bandages</strong>
          <em>Heal 18 HP, once per visit.</em></button>
        <span class="price ${run.gold < 50 ? 'cant' : ''}">${s.healed ? 'Done' : '🪙 50'}</span>
      </div>
    </div>
    ${ui.removing ? deckPicker(run, 'remove-card', 'Choose a card to compost') : ''}
    <div class="choice-actions"><button class="big-btn" data-action="leave">Back to the Map →</button></div>
  </main>`;
}

export function deckPicker(run, action, title) {
  const sorted = run.deck.slice().sort((a, b) => cardDef(a).name.localeCompare(cardDef(b).name));
  return `<section class="deck-picker"><h3>${esc(title)}</h3>
    <div class="deck-grid">${sorted.map((instance) =>
      cardHtml(instance, { action, small: true })).join('')}</div></section>`;
}

export function restScreen(run, meta, ui) {
  const heal = Math.floor(run.maxHp * 0.3);
  return `${topBar(run, meta)}<main class="screen choice-screen">
    <h2>🔥 A Warm Rest Site</h2>
    <p class="choice-sub">A brazier, a bench, and the smell of rain on hot brass. Choose one.</p>
    <div class="choice-row">
      <button class="relic-choice big-choice" data-action="rest-heal">
        <span class="relic-glyph">❤️</span><strong>Rest</strong><em>Heal ${heal} HP (30% of max).</em></button>
      <button class="relic-choice big-choice" data-action="rest-upgrade">
        <span class="relic-glyph">🌺</span><strong>Tend</strong><em>Upgrade one card in your deck.</em></button>
    </div>
    ${ui.upgrading ? deckPicker(run, 'upgrade-card', 'Choose a card to upgrade') : ''}
  </main>`;
}

export function eventScreen(run, meta) {
  const ev = run.event;
  return `${topBar(run, meta)}<main class="screen choice-screen event-screen">
    <p class="eyebrow">❓ STRANGE GROVE</p>
    <h2>${esc(ev.title)}</h2>
    <p class="event-text">${esc(ev.text)}</p>
    ${run.eventResult
      ? `<p class="event-result">${esc(run.eventResult)}</p>
         <div class="choice-actions"><button class="big-btn" data-action="leave">Back to the Map →</button></div>`
      : `<div class="event-choices">${ev.choices.map((ch, i) =>
          `<button class="event-choice" data-action="event-choice" data-index="${i}">${esc(ch.label)}</button>`).join('')}</div>`}
  </main>`;
}

export function endScreen(run, meta, won) {
  return `<main class="screen end-screen ${won ? 'won' : 'lost'}">
    <div class="title-hero">${heroSvg()}</div>
    <div class="title-copy">
      <p class="eyebrow">${won ? 'THE CONSERVATORY BLOOMS AGAIN' : 'THE WEEDS CLAIM ANOTHER GARDENER'}</p>
      <h1>${won ? '🌸 VICTORY' : '🍂 THE RUN ENDS'}</h1>
      <p class="subtitle">${won
        ? 'The Verdigris Heart cracks open and a thousand brass flowers turn toward the sun. The conservatory is yours.'
        : 'Somewhere above, gears slow to a stop. But every gardener composts into the next run…'}</p>
      <div class="run-stats">
        <span>🏛 Floor reached <strong>${Math.max(1, run.floor + 1)} / 12</strong></span>
        <span>⚔ Battles won <strong>${run.stats.battles}</strong></span>
        <span>☠ Elites felled <strong>${run.stats.elites}</strong></span>
        <span>🃏 Cards played <strong>${run.stats.cardsPlayed}</strong></span>
        <span>💥 Damage dealt <strong>${run.stats.damageDealt}</strong></span>
        <span>🃏 Final deck <strong>${run.deck.length} cards</strong></span>
        <span>✨ Relics <strong>${run.relics.length}</strong></span>
      </div>
      ${relicRow(run)}
      <button class="big-btn" data-action="new-run">🌱 Begin a New Run</button>
      <button class="ghost-btn" data-action="title">Title Screen</button>
      <p class="meta-line">Runs ${meta.runs} · Victories ${meta.wins} · Compost ${meta.compost}
      ${meta.unlocked ? '· 🌿 Starting relic unlocked' : ''}</p>
    </div>
  </main>`;
}

export function deckOverlay(run) {
  const sorted = run.deck.slice().sort((a, b) => cardDef(a).name.localeCompare(cardDef(b).name));
  return `<div class="overlay" data-action="close-overlay">
    <section class="overlay-panel" data-stop="1">
      <h2>🃏 Your Deck — ${run.deck.length} cards</h2>
      ${relicRow(run)}
      <div class="deck-grid">${sorted.map((i) => cardHtml(i, { action: 'none', small: true })).join('')}</div>
      <button class="big-btn" data-action="close-overlay">Close (Esc)</button>
    </section></div>`;
}

export function helpOverlay() {
  return `<div class="overlay" data-action="close-overlay">
    <section class="overlay-panel help-panel" data-stop="1">
      <h2>🌿 How to Play Brass Bloom</h2>
      <div class="help-grid">
        <div><h3>🎯 The Goal</h3><p>Climb 12 floors of the Clockwork Conservatory and defeat
          <b>The Verdigris Heart</b>. Death ends the run — but compost from finished runs
          unlocks a starting relic.</p></div>
        <div><h3>🃏 Combat</h3><p>Each turn you draw 5 cards and gain <b>3 Energy</b>.
          Click a card to play it; attacks ask you to click an enemy. Unplayed cards are
          discarded. <b>Block</b> absorbs damage, then fades next turn.</p></div>
        <div><h3>⚔ Read the Intents</h3><p>The badge above each enemy shows its next move:
          ⚔ attack, 🛡 defend, ⬆ buff, ☠ debuff, ✚ heal. Plan your Block before the hit lands.</p></div>
        <div><h3>☠ Statuses</h3><p><b>Blight</b> ticks damage each turn. <b>Vulnerable</b> takes
          +50% attack damage. <b>Weak</b> deals −25%. <b>Strength</b> and <b>Dexterity</b> boost
          your attacks and Block. <b>Thorns</b> bite back.</p></div>
        <div><h3>🗺 The Map</h3><p>Choose your route: battles draft cards, elites drop relics,
          shops spend gold, rests heal or upgrade, groves hide events, caches hold free relics.</p></div>
        <div><h3>⌨ Keyboard</h3><p><b>1–9</b> select a card · <b>←→</b> target ·
          <b>Enter</b> play · <b>E</b> end turn · <b>D</b> deck · <b>M</b> map · <b>H</b> help · <b>Esc</b> cancel</p></div>
      </div>
      <button class="big-btn" data-action="close-overlay">Back to the Garden</button>
    </section></div>`;
}
