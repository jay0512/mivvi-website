// Draws the pictures for issue 1, using the site's own characters.  node newsletter/issue-01/art.mjs
// Dev-only: uses the Google Chrome installed on this Mac.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cast } from '../../src/characters.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const font = join(here, '../../src/fonts/inter-latin.woff2');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const INK = '#1E1716', WHITE = '#FFFBF0';
const L = (w = 9) => `stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const place = (svg, x, y, w, h) => svg.replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${h}" overflow="visible" `);
// Pie-cut eye. dx/dy point the pupil somewhere.
const eye = (x, y, rx, ry, dx = 0, dy = 0, w = 8) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${WHITE}" ${L(w)}/>
  <ellipse cx="${x + dx}" cy="${y + dy}" rx="${rx * .48}" ry="${ry * .5}" fill="${INK}"/>
  <path d="M${x + dx} ${y + dy} l${rx * .5} ${-ry * .36} l${-rx * .28} ${-ry * .24} Z" fill="${WHITE}"/>`;
const drop = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -24 C10 -8 17 0 17 11 A17 17 0 0 1 -17 11 C-17 0 -10 -8 0 -24 Z" fill="#63BFB3" ${L(7)}/>`;
const grain = (x, y, a) => `<ellipse cx="${x}" cy="${y}" rx="17" ry="8" transform="rotate(${a} ${x} ${y})" fill="${WHITE}" ${L(5)}/>`;

const hero = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="690" viewBox="0 0 1200 690">
  <rect width="1200" height="690" fill="#FFC400"/>
  <ellipse cx="350" cy="642" rx="270" ry="20" fill="#E9A800"/>
  <g transform="rotate(-13 330 260)">
    <rect x="215" y="42" width="230" height="430" rx="40" fill="#D59BB4" ${L()}/>
    <rect x="237" y="70" width="186" height="380" rx="22" fill="#FBEFD5" ${L(7)}/>
    <rect x="300" y="86" width="60" height="11" rx="5" fill="${INK}"/>
    ${eye(292, 178, 29, 37, 11, 9)} ${eye(364, 178, 29, 37, 11, 9)}
    <path d="M262 130 l36 -14 M394 130 l-36 -14" ${L(8)} fill="none"/>
    <path d="M296 262 q16 -22 32 -4 t32 -4" ${L(8)} fill="none"/>
  </g>
  ${drop(112, 128, 1.15)} ${drop(500, 88, 1)} ${drop(548, 205, 1.25)} ${drop(152, 262, .9)}
  <path d="M104 424 C130 356 214 348 262 366 C310 334 408 334 446 366 C520 352 574 378 596 424 Z" fill="${WHITE}" ${L()}/>
  ${[[170, 396, -25], [226, 388, 20], [286, 394, -12], [340, 372, 25], [396, 394, -20], [452, 388, 15], [516, 398, -24]].map(g => grain(...g)).join('')}
  <path d="M74 424 H626 C620 530 540 606 440 622 H260 C160 606 80 530 74 424 Z" fill="#63BFB3" ${L()}/>
  <path d="M112 462 C124 512 150 548 186 572" stroke="${WHITE}" stroke-width="11" stroke-linecap="round" fill="none"/>
  <path d="M262 622 h176 v20 h-176 z" fill="#63BFB3" ${L()}/>
  ${grain(662, 634, 12)} ${grain(708, 644, -18)} ${grain(50, 640, 24)}
  <path d="M828 470 V214" stroke="${INK}" stroke-width="20" stroke-linecap="round"/>
  <g transform="rotate(-4 850 150)">
    <rect x="669" y="71" width="390" height="170" rx="20" fill="${INK}"/>
    <rect x="655" y="57" width="390" height="170" rx="20" fill="${WHITE}" ${L()}/>
    <text x="850" y="128" text-anchor="middle" font-family="Inter" font-weight="900" font-size="66" letter-spacing="-2" fill="${INK}">NOT MY</text>
    <text x="850" y="196" text-anchor="middle" font-family="Inter" font-weight="900" font-size="66" letter-spacing="-2" fill="${INK}">JOB</text>
  </g>
  ${place(cast.rice(), 790, 268, 365, 380)}
</svg>`;

const tile = (bg, inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="176" height="176" viewBox="0 0 176 176"><rect width="176" height="176" fill="${bg}"/>${inner}</svg>`;
const flake = (x, y, r) => `<path d="M${x} ${y - r} V${y + r} M${x - r * .87} ${y - r / 2} L${x + r * .87} ${y + r / 2} M${x - r * .87} ${y + r / 2} L${x + r * .87} ${y - r / 2}" stroke="${WHITE}" stroke-width="6" stroke-linecap="round"/>`;
const cold = tile('#63BFB3', `
  ${flake(26, 36, 14)} ${flake(152, 52, 12)} ${flake(24, 104, 10)}
  <rect x="50" y="14" width="76" height="148" rx="16" fill="#D59BB4" ${L(7)}/>
  <rect x="59" y="25" width="58" height="126" rx="9" fill="#FBEFD5" ${L(4)}/>
  <rect x="78" y="31" width="20" height="5" rx="2.5" fill="${INK}"/>
  ${eye(77, 58, 10, 13, 2, 2, 5)} ${eye(100, 58, 10, 13, 2, 2, 5)}
  <path d="M73 84 l5 -5 l5 5 l5 -5 l5 5 l5 -5 l5 5" ${L(5)} fill="none"/>
  <path d="M108 104 L136 112 L128 150 L104 144 Z" fill="#FF4D4D" ${L(6)}/>
  <path d="M42 94 H134 V114 H42 Z" fill="#FF4D4D" ${L(6)}/>
  <rect x="68" y="127" width="28" height="14" rx="3" fill="${WHITE}" ${L(4)}/><path d="M100 131 v6" ${L(4)}/><path d="M73 131 v6" stroke="#FF4D4D" stroke-width="5"/>`);
const fob = tile('#FFC400', `
  <circle cx="88" cy="30" r="15" fill="none" ${L(7)}/>
  <path d="M60 46 H116 C130 46 134 58 132 72 L124 136 C122 152 112 158 88 158 C64 158 54 152 52 136 L44 72 C42 58 46 46 60 46 Z" fill="#FF4D4D" ${L(7)}/>
  ${eye(75, 82, 11, 15, 3, -2, 5)} ${eye(101, 82, 11, 15, 3, -2, 5)}
  <path d="M72 110 q16 18 32 0" ${L(6)} fill="none"/>
  <rect x="74" y="130" width="28" height="13" rx="6" fill="#FBEFD5" ${L(4)}/>
  <path d="M146 58 q12 14 6 32 M158 46 q18 24 8 54" ${L(6)} fill="none"/>`);
const finger = tile('#D59BB4', `
  <path d="M50 180 V74 C50 12 126 12 126 74 V180" fill="#FBEFD5" ${L(7)}/>
  <path d="M70 46 q8 -6 14 0 t14 0 t10 0 M66 62 q8 -6 15 0 t15 0 t14 0" ${L(5)} fill="none"/>
  ${eye(76, 94, 11, 15, 2, -5, 5)} ${eye(101, 94, 11, 15, 2, -5, 5)}
  <ellipse cx="89" cy="126" rx="8" ry="9" fill="${INK}"/>
  <path d="M64 150 q24 8 48 0" ${L(5)} fill="none"/>
  ${drop(28, 62, .75)} ${drop(150, 106, .75)}`);

const shoot = (name, svg, w, h) => {
  const dir = mkdtempSync(join(tmpdir(), 'mivvi-news-'));
  const page = join(dir, 'p.html');
  writeFileSync(page, `<!doctype html><meta charset="utf-8"><style>@font-face{font-family:Inter;src:url('file://${font}');font-weight:400 900}*{margin:0}body{width:${w}px;height:${h}px;overflow:hidden}svg{display:block}</style>${svg}`);
  execFileSync(CHROME, ['--headless', '--disable-gpu', '--hide-scrollbars', `--user-data-dir=${join(dir, 'profile')}`, '--allow-file-access-from-files', '--force-device-scale-factor=1',
    `--window-size=${w},${h}`, '--virtual-time-budget=3000', `--screenshot=${join(here, name)}`, `file://${page}`], { stdio: 'pipe', timeout: 60000 });
};
shoot('hero.png', hero, 1200, 690);
shoot('cold.png', cold, 176, 176);
shoot('fob.png', fob, 176, 176);
shoot('finger.png', finger, 176, 176);
