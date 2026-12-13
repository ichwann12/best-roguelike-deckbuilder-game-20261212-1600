// Procedural SVG art: the gardener, clockwork weeds, and card scenes.
// Everything is drawn from shapes so the game ships with no image files.

function gear(cx, cy, r, teeth, fill, opacity = 1) {
  let spokes = '';
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    const x1 = cx + Math.cos(a) * r * 0.78, y1 = cy + Math.sin(a) * r * 0.78;
    const x2 = cx + Math.cos(a) * r, y2 = cy + Math.sin(a) * r;
    spokes += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${fill}" stroke-width="${(r * 0.22).toFixed(1)}" stroke-linecap="round"/>`;
  }
  return `<g opacity="${opacity}">${spokes}<circle cx="${cx}" cy="${cy}" r="${(r * 0.8).toFixed(1)}" fill="${fill}"/><circle cx="${cx}" cy="${cy}" r="${(r * 0.34).toFixed(1)}" fill="#1d2b26"/></g>`;
}

function leaf(x, y, len, angle, fill) {
  return `<path d="M0 0 Q ${len * 0.5} ${-len * 0.42} ${len} 0 Q ${len * 0.5} ${len * 0.42} 0 0" fill="${fill}" transform="translate(${x} ${y}) rotate(${angle})"/>`;
}

export function heroSvg() {
  return `<svg viewBox="0 0 200 230" class="creature-svg" role="img" aria-label="The Brass Gardener">
    <ellipse cx="100" cy="216" rx="58" ry="10" fill="#000" opacity="0.35"/>
    ${leaf(58, 196, 44, 155, '#3f7d5a')}${leaf(142, 196, 44, 25, '#356b4d')}
    <path d="M70 210 L78 128 Q100 116 122 128 L130 210 Q100 220 70 210Z" fill="#274b3e"/>
    <path d="M78 128 Q100 116 122 128 L126 176 Q100 186 74 176Z" fill="#b5792e"/>
    <path d="M74 176 Q100 186 126 176 L130 210 Q100 220 70 210Z" fill="#1e3a30"/>
    ${gear(100, 150, 17, 8, '#e8b34b')}
    <circle cx="100" cy="150" r="5" fill="#fff3d6"/>
    <path d="M76 134 Q48 150 40 182" stroke="#8a5a24" stroke-width="13" fill="none" stroke-linecap="round"/>
    <path d="M124 134 Q152 118 164 92" stroke="#8a5a24" stroke-width="13" fill="none" stroke-linecap="round"/>
    <g transform="translate(164 92) rotate(-28)">
      <path d="M0 0 L34 -26 L40 -18 L8 6Z" fill="#d9e2dd"/>
      <path d="M0 0 L38 8 L34 17 L4 7Z" fill="#aebbb4"/>
      <circle cx="2" cy="2" r="5" fill="#e8b34b"/>
    </g>
    <circle cx="100" cy="92" r="34" fill="#f2c894"/>
    <path d="M64 88 Q66 52 100 50 Q134 52 136 88 Q118 74 100 76 Q82 74 64 88Z" fill="#2e6b52"/>
    ${leaf(100, 52, 40, -72, '#57a773')}${leaf(100, 52, 34, -112, '#478a61')}
    <circle cx="100" cy="48" r="7" fill="#e8b34b"/>
    <ellipse cx="100" cy="86" rx="47" ry="9" fill="#b5792e"/>
    <circle cx="87" cy="96" r="4.5" fill="#22302a"/><circle cx="113" cy="96" r="4.5" fill="#22302a"/>
    <path d="M90 110 Q100 117 110 110" stroke="#8a5a24" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <circle cx="76" cy="106" r="6" fill="#e88f6a" opacity="0.55"/><circle cx="124" cy="106" r="6" fill="#e88f6a" opacity="0.55"/>
    <path d="M66 122 Q100 136 134 122 L130 140 Q100 152 70 140Z" fill="#c94f38"/>
  </svg>`;
}

const BODY = {
  sprout: (h) => `
    <path d="M100 214 Q92 150 100 108 Q108 150 100 214Z" fill="hsl(${h} 38% 30%)"/>
    ${leaf(100, 112, 62, -128, `hsl(${h} 45% 42%)`)}${leaf(100, 112, 62, -52, `hsl(${h} 45% 36%)`)}
    <circle cx="100" cy="92" r="30" fill="hsl(${h} 42% 52%)"/>
    <circle cx="89" cy="88" r="5" fill="#16241e"/><circle cx="111" cy="88" r="5" fill="#16241e"/>
    <path d="M86 106 Q100 98 114 106" stroke="#16241e" stroke-width="4" fill="none" stroke-linecap="round"/>
    ${gear(100, 160, 20, 8, '#c98a3a')}`,
  mite: (h) => `
    <path d="M52 178 L30 210 M74 190 L62 216 M126 190 L138 216 M148 178 L170 210" stroke="hsl(${h} 45% 28%)" stroke-width="9" stroke-linecap="round"/>
    <ellipse cx="100" cy="146" rx="58" ry="48" fill="hsl(${h} 52% 40%)"/>
    <path d="M52 128 Q100 104 148 128 M48 152 Q100 130 152 152" stroke="hsl(${h} 55% 28%)" stroke-width="7" fill="none"/>
    ${gear(100, 120, 22, 9, '#a8622a')}
    <circle cx="78" cy="162" r="7" fill="#ffd9a0"/><circle cx="122" cy="162" r="7" fill="#ffd9a0"/>
    <path d="M84 186 L94 174 L104 186 L114 174" stroke="#fff3d6" stroke-width="5" fill="none" stroke-linejoin="round"/>`,
  imp: (h) => `
    <path d="M72 212 Q78 150 100 138 Q122 150 128 212Z" fill="hsl(${h} 40% 32%)"/>
    <circle cx="100" cy="104" r="34" fill="hsl(${h} 45% 48%)"/>
    <path d="M72 84 L52 48 L88 70Z M128 84 L148 48 L112 70Z" fill="hsl(${h} 50% 36%)"/>
    <circle cx="87" cy="100" r="5.5" fill="#1c1420"/><circle cx="113" cy="100" r="5.5" fill="#1c1420"/>
    <path d="M84 120 Q100 132 116 118" stroke="#1c1420" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M92 124 L96 134 L102 125" fill="#fff"/>
    ${leaf(64, 170, 46, 140, `hsl(${h} 45% 40%)`)}${leaf(136, 170, 46, 40, `hsl(${h} 45% 40%)`)}
    ${gear(100, 168, 15, 7, '#e8b34b')}`,
  snail: (h) => `
    <path d="M38 210 Q40 172 84 168 L150 168 Q172 168 170 196 Q168 214 140 214Z" fill="hsl(${h} 35% 46%)"/>
    <circle cx="96" cy="118" r="58" fill="hsl(${h} 48% 38%)"/>
    <circle cx="96" cy="118" r="42" fill="none" stroke="hsl(${h} 55% 26%)" stroke-width="9"/>
    <circle cx="96" cy="118" r="24" fill="none" stroke="hsl(${h} 55% 26%)" stroke-width="8"/>
    ${gear(96, 118, 16, 8, '#e8b34b')}
    <path d="M150 170 Q162 128 150 104 M168 172 Q186 140 182 112" stroke="hsl(${h} 35% 46%)" stroke-width="9" fill="none" stroke-linecap="round"/>
    <circle cx="149" cy="100" r="9" fill="#fff3d6"/><circle cx="182" cy="108" r="9" fill="#fff3d6"/>
    <circle cx="150" cy="101" r="4" fill="#22302a"/><circle cx="183" cy="109" r="4" fill="#22302a"/>`,
  wasp: (h) => `
    <ellipse cx="66" cy="86" rx="44" ry="18" fill="#dcefe8" opacity="0.75" transform="rotate(-28 66 86)"/>
    <ellipse cx="136" cy="86" rx="44" ry="18" fill="#dcefe8" opacity="0.75" transform="rotate(28 136 86)"/>
    <ellipse cx="100" cy="150" rx="34" ry="56" fill="hsl(${h} 78% 52%)"/>
    <path d="M68 132 Q100 144 132 132 M66 160 Q100 172 134 160 M74 188 Q100 198 126 188" stroke="#2b2416" stroke-width="11" fill="none"/>
    <path d="M100 206 L90 228 L110 228Z" fill="#2b2416"/>
    <circle cx="100" cy="92" r="26" fill="hsl(${h} 70% 44%)"/>
    <circle cx="90" cy="88" r="6" fill="#1c1a12"/><circle cx="110" cy="88" r="6" fill="#1c1a12"/>
    <path d="M84 68 Q74 48 58 44 M116 68 Q126 48 142 44" stroke="#2b2416" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${gear(100, 146, 13, 7, '#8a5a24')}`,
  shroom: (h) => `
    <path d="M76 214 Q80 150 100 146 Q120 150 124 214Z" fill="#e8dcc4"/>
    <path d="M34 128 Q100 34 166 128 Q100 152 34 128Z" fill="hsl(${h} 45% 46%)"/>
    <circle cx="76" cy="96" r="13" fill="#f2e7ff" opacity="0.85"/><circle cx="122" cy="82" r="10" fill="#f2e7ff" opacity="0.85"/>
    <circle cx="104" cy="112" r="8" fill="#f2e7ff" opacity="0.7"/>
    <circle cx="88" cy="176" r="5" fill="#33283e"/><circle cx="112" cy="176" r="5" fill="#33283e"/>
    <path d="M90 192 Q100 186 110 192" stroke="#33283e" stroke-width="4" fill="none" stroke-linecap="round"/>
    ${gear(100, 206, 12, 7, '#9a7bb8')}`,
  hunter: (h) => `
    <path d="M60 214 Q54 130 84 96 Q100 78 116 96 Q146 130 140 214 Q100 226 60 214Z" fill="hsl(${h} 42% 30%)"/>
    ${leaf(66, 150, 52, 150, `hsl(${h} 48% 40%)`)}${leaf(134, 150, 52, 30, `hsl(${h} 48% 40%)`)}
    ${leaf(70, 196, 48, 165, `hsl(${h} 48% 34%)`)}${leaf(130, 196, 48, 15, `hsl(${h} 48% 34%)`)}
    <circle cx="100" cy="92" r="30" fill="hsl(${h} 40% 44%)"/>
    <path d="M70 84 Q100 58 130 84 L124 96 Q100 80 76 96Z" fill="hsl(${h} 45% 24%)"/>
    <circle cx="88" cy="94" r="5" fill="#ffe9a8"/><circle cx="112" cy="94" r="5" fill="#ffe9a8"/>
    <path d="M86 112 Q100 120 114 112" stroke="#12241a" stroke-width="4" fill="none"/>
    ${gear(100, 158, 18, 8, '#c98a3a')}`,
  golem: (h) => `
    <rect x="56" y="120" width="88" height="86" rx="16" fill="hsl(${h} 48% 40%)"/>
    <rect x="70" y="62" width="60" height="52" rx="12" fill="hsl(${h} 52% 46%)"/>
    <rect x="28" y="126" width="26" height="74" rx="12" fill="hsl(${h} 45% 34%)"/>
    <rect x="146" y="126" width="26" height="74" rx="12" fill="hsl(${h} 45% 34%)"/>
    <circle cx="86" cy="86" r="7" fill="#ffd9a0"/><circle cx="114" cy="86" r="7" fill="#ffd9a0"/>
    <path d="M82 102 L118 102" stroke="#3a2412" stroke-width="6" stroke-linecap="round"/>
    ${gear(100, 160, 26, 10, '#e8b34b')}
    <circle cx="100" cy="160" r="8" fill="#ff8a4a"/>
    ${leaf(66, 64, 36, -120, '#57a773')}${leaf(134, 64, 36, -60, '#478a61')}`,
  serpent: (h) => `
    <path d="M40 210 Q100 176 160 210 Q172 220 150 224 L52 224 Q28 220 40 210Z" fill="hsl(${h} 45% 38%)"/>
    <path d="M62 208 Q58 140 92 108 Q126 76 150 96" stroke="hsl(${h} 50% 46%)" stroke-width="30" fill="none" stroke-linecap="round"/>
    <path d="M62 208 Q58 140 92 108 Q126 76 150 96" stroke="hsl(${h} 65% 68%)" stroke-width="10" fill="none" stroke-linecap="round" opacity="0.6"/>
    <ellipse cx="154" cy="96" rx="26" ry="20" fill="hsl(${h} 52% 52%)" transform="rotate(18 154 96)"/>
    <circle cx="160" cy="88" r="5" fill="#10222a"/>
    <path d="M176 104 L196 110 M196 110 L188 100 M196 110 L190 120" stroke="#c94f38" stroke-width="4" fill="none" stroke-linecap="round"/>
    ${gear(84, 150, 15, 8, '#bfe6dd')}`,
  wraith: (h) => `
    <path d="M52 222 Q44 120 78 74 Q100 48 122 74 Q156 120 148 222 L128 202 L112 224 L96 202 L78 224 L64 204Z" fill="hsl(${h} 38% 26%)"/>
    ${leaf(58, 130, 48, 140, `hsl(${h} 45% 36%)`)}${leaf(142, 130, 48, 40, `hsl(${h} 45% 36%)`)}
    <ellipse cx="100" cy="96" rx="27" ry="34" fill="#dcefe8"/>
    <circle cx="89" cy="92" r="5.5" fill="#123128"/><circle cx="111" cy="92" r="5.5" fill="#123128"/>
    <ellipse cx="100" cy="114" rx="7" ry="11" fill="#123128"/>
    ${gear(100, 168, 17, 8, '#7fc4a8')}`,
  boiler: (h) => `
    <path d="M58 214 L66 128 Q100 112 134 128 L142 214Z" fill="hsl(${h} 42% 34%)"/>
    <circle cx="100" cy="92" r="44" fill="hsl(${h} 62% 48%)"/>
    ${leaf(100, 52, 54, -90, '#57a773')}${leaf(74, 62, 42, -140, '#478a61')}${leaf(126, 62, 42, -40, '#478a61')}
    <circle cx="84" cy="88" r="7" fill="#2b1608"/><circle cx="116" cy="88" r="7" fill="#2b1608"/>
    <path d="M78 114 Q100 100 122 114 Q100 128 78 114Z" fill="#2b1608"/>
    ${gear(100, 168, 24, 10, '#e8b34b')}<circle cx="100" cy="168" r="8" fill="#ff8a4a"/>
    <path d="M60 140 Q34 158 30 190 M140 140 Q166 158 170 190" stroke="hsl(${h} 45% 28%)" stroke-width="13" fill="none" stroke-linecap="round"/>`,
  heart: (h) => `
    <path d="M100 224 Q30 160 38 96 Q44 46 84 48 Q100 50 100 70 Q100 50 116 48 Q156 46 162 96 Q170 160 100 224Z" fill="hsl(${h} 48% 36%)"/>
    <path d="M100 204 Q52 152 58 102 Q62 68 86 68 Q100 70 100 88 Q100 70 114 68 Q138 68 142 102 Q148 152 100 204Z" fill="hsl(${h} 52% 44%)"/>
    ${gear(100, 128, 30, 10, '#e8b34b')}<circle cx="100" cy="128" r="10" fill="#ff8a4a"/>
    ${leaf(52, 70, 52, -140, '#57a773')}${leaf(148, 70, 52, -40, '#478a61')}
    ${leaf(44, 150, 46, 160, '#3f7d5a')}${leaf(156, 150, 46, 20, '#356b4d')}
    <circle cx="76" cy="96" r="6" fill="#eafff2"/><circle cx="124" cy="96" r="6" fill="#eafff2"/>
    <path d="M70 216 Q60 232 44 230 M130 216 Q140 232 156 230" stroke="hsl(${h} 45% 26%)" stroke-width="9" fill="none" stroke-linecap="round"/>`,
};

export function enemySvg(kind, hue) {
  const draw = BODY[kind] || BODY.sprout;
  return `<svg viewBox="0 0 200 230" class="creature-svg" role="img" aria-label="enemy">
    <ellipse cx="100" cy="218" rx="60" ry="10" fill="#000" opacity="0.35"/>${draw(hue)}</svg>`;
}

export function cardArtSvg(def) {
  const h = def.hue;
  return `<svg viewBox="0 0 160 96" class="card-art-svg" aria-hidden="true">
    <rect width="160" height="96" fill="hsl(${h} 45% 26%)"/>
    <circle cx="128" cy="18" r="30" fill="hsl(${h} 70% 55%)" opacity="0.5"/>
    <circle cx="24" cy="84" r="36" fill="hsl(${h} 55% 18%)" opacity="0.7"/>
    ${gear(132, 74, 17, 8, `hsl(${h} 65% 62%)`, 0.55)}
    ${leaf(8, 88, 54, -24, `hsl(${h} 50% 40%)`)}${leaf(152, 90, 48, 196, `hsl(${h} 50% 34%)`)}
    <text x="80" y="66" text-anchor="middle" font-size="46">${def.glyph}</text>
  </svg>`;
}

export const NODE_ICONS = {
  battle: '⚔', elite: '☠', shop: '🪙', rest: '🔥', event: '❓', treasure: '🎁', boss: '💚',
};
export const NODE_NAMES = {
  battle: 'Battle', elite: 'Elite', shop: 'Shop', rest: 'Rest Site',
  event: 'Strange Grove', treasure: 'Seed Cache', boss: 'The Verdigris Heart',
};
