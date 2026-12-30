// The four Mivvi characters, drawn as inline SVG in the 1930s cartoon style of the brand banner.
// Every pupil sits in a <g class="pupil"> so app.js can make the eyes follow the pointer.

const INK = '#1E1716';
const S = `stroke="${INK}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"`;

// A pie-cut eye: white oval, ink pupil with a small notch of white.
const eye = (cx, cy, rx = 15, ry = 19) => `
  <g class="eye">
    <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#FFFBF0" ${S}/>
    <g class="pupil" data-max="${Math.min(rx, ry) * 0.38}">
      <ellipse cx="${cx + 3}" cy="${cy + 2}" rx="${rx * 0.48}" ry="${ry * 0.52}" fill="${INK}"/>
      <path d="M${cx + 3} ${cy + 2} L${cx + 3 + rx * 0.5} ${cy - ry * 0.25} L${cx + 3 + rx * 0.2} ${cy - ry * 0.5} Z" fill="#FFFBF0"/>
    </g>
  </g>`;

const glove = (x, y, r = 14) => `
  <g class="glove">
    <circle cx="${x}" cy="${y}" r="${r}" fill="#FFFBF0" ${S}/>
    <path d="M${x - 5} ${y - 3} v7 M${x} ${y - 4} v8 M${x + 5} ${y - 3} v7" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
  </g>`;

const shoe = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="17" ry="9" fill="${INK}"/><ellipse cx="${x - 5}" cy="${y - 3}" rx="5" ry="2.5" fill="#FFFBF0" opacity=".55"/>`;
const shadow = (cx, cy, rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="9" fill="#E9A800" opacity=".55"/>`;
const legs = (x1, x2, top, bottom) => `<path d="M${x1} ${top} V${bottom - 6} M${x2} ${top} V${bottom - 6}" ${S} fill="none"/>${shoe(x1 - 4, bottom)}${shoe(x2 + 4, bottom)}`;

// A waving arm: drawn from the shoulder, rotated around it by CSS.
const wave = (sx, sy, ex, ey, name) => `
  <g class="wave-arm" style="transform-origin:${sx}px ${sy}px">
    <path d="M${sx} ${sy} Q${(sx + ex) / 2 + 12} ${(sy + ey) / 2 + 8} ${ex} ${ey}" ${S} fill="none"/>
    ${glove(ex, ey, 15)}
  </g>`;
const arm = (sx, sy, ex, ey) => `<path d="M${sx} ${sy} L${ex} ${ey}" ${S} fill="none"/>${glove(ex, ey)}`;

const svg = (name, label, w, h, inner) =>
  `<svg class="char char-${name}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${inner}</svg>`;

export const chip = () => svg('chip', 'A teal computer chip with a question mark, waving', 220, 250, `
  ${shadow(105, 236, 70)}
  ${legs(80, 130, 186, 228)}
  ${arm(42, 140, 18, 168)}
  ${wave(168, 128, 200, 72)}
  ${[0, 1, 2, 3, 4].map(i => `<rect x="30" y="${62 + i * 24}" width="16" height="12" rx="3" fill="#E9A800" ${S} stroke-width="4"/><rect x="164" y="${62 + i * 24}" width="16" height="12" rx="3" fill="#E9A800" ${S} stroke-width="4"/>`).join('')}
  <rect x="42" y="40" width="126" height="150" rx="16" fill="#63BFB3" ${S}/>
  <path d="M56 58 q4 -8 12 -8" stroke="#FFFBF0" stroke-width="5" stroke-linecap="round" fill="none" opacity=".8"/>
  ${eye(86, 82)} ${eye(124, 82)}
  <path d="M97 106 q8 7 16 0" ${S} fill="none" stroke-width="5"/>
  <rect x="72" y="118" width="66" height="58" rx="10" fill="#FBEFD5" ${S}/>
  <text x="105" y="163" text-anchor="middle" font-family="Inter, sans-serif" font-weight="900" font-size="42" fill="${INK}">?</text>
`);

export const electron = () => svg('electron', 'A round teal electron wearing a minus one tag, waving', 220, 250, `
  ${shadow(108, 236, 66)}
  ${legs(86, 130, 160, 228)}
  ${arm(52, 120, 22, 140)}
  ${wave(162, 108, 196, 52)}
  <circle cx="108" cy="110" r="64" fill="#63BFB3" ${S}/>
  <path d="M70 74 q8 -12 22 -16" stroke="#FFFBF0" stroke-width="6" stroke-linecap="round" fill="none" opacity=".75"/>
  ${eye(91, 96, 16, 21)} ${eye(127, 96, 16, 21)}
  <path d="M86 128 q22 22 44 0 z" fill="#FFFBF0" ${S} stroke-width="5"/>
  <path d="M97 131 v9 M108 133 v10 M119 131 v9" stroke="${INK}" stroke-width="3"/>
  <rect x="91" y="150" width="34" height="20" rx="4" fill="#FFFBF0" ${S} stroke-width="4"/>
  <text x="108" y="166" text-anchor="middle" font-family="Inter, sans-serif" font-weight="900" font-size="15" fill="${INK}">−1</text>
`);

export const phone = () => svg('phone', 'A pink phone with a little door in its belly, waving', 220, 250, `
  ${shadow(110, 236, 62)}
  ${legs(88, 132, 196, 228)}
  ${wave(64, 110, 24, 56)}
  ${arm(156, 132, 188, 160)}
  <rect x="62" y="30" width="96" height="170" rx="18" fill="#D59BB4" ${S}/>
  <rect x="72" y="42" width="76" height="146" rx="10" fill="#FBEFD5" ${S} stroke-width="4"/>
  <rect x="98" y="48" width="24" height="5" rx="2.5" fill="${INK}"/>
  ${eye(97, 80, 13, 16)} ${eye(125, 80, 13, 16)}
  <path d="M102 102 q9 8 18 0" ${S} fill="none" stroke-width="4"/>
  <rect x="80" y="116" width="60" height="62" rx="6" fill="#D59BB4" ${S} stroke-width="4"/>
  <circle cx="130" cy="149" r="4" fill="#FFC400" stroke="${INK}" stroke-width="2.5"/>
`);

export const rice = () => svg('rice', 'A worried grain of rice, waving', 240, 250, `
  ${shadow(124, 236, 84)}
  ${legs(92, 156, 168, 228)}
  ${wave(54, 128, 26, 70)}
  ${arm(206, 136, 226, 156)}
  <path d="M44 140 C40 88 120 70 170 82 C214 92 222 130 204 156 C188 178 76 182 52 166 C46 160 44 150 44 140 Z" fill="#FFFBF0" ${S}/>
  ${eye(118, 118, 13, 16)} ${eye(146, 116, 13, 16)}
  <path d="M106 98 l16 -7 M160 96 l-15 -7" ${S} stroke-width="4" fill="none"/>
  <path d="M120 148 q12 -8 24 0" ${S} fill="none" stroke-width="4"/>
`);

export const cast = { chip, electron, phone, rice };
