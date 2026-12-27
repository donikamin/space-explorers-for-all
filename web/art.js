// All pictures of the simple mission, drawn as paper cut-outs in plain SVG.
// The `cut` filter gives every piece the same cream edge and soft shadow.
const INK = '#1d1a26', CREAM = '#fffaf0', SUN = '#ffc94f', CORAL = '#f2714f', SKY = '#5aa9e6', MINT = '#58b88f', NIGHT = '#141b3d', PLUM = '#3a3f7d', SKIN = '#e9b48a', LILAC = '#a99bdc';

export const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<filter id="cut" x="-15%" y="-15%" width="130%" height="135%" color-interpolation-filters="sRGB">
<feMorphology in="SourceAlpha" operator="dilate" radius="4" result="d"/><feFlood flood-color="${CREAM}"/><feComposite in2="d" operator="in" result="e"/>
<feGaussianBlur in="d" stdDeviation="4" result="b"/><feOffset in="b" dy="6" result="o"/><feFlood flood-color="#060a20" flood-opacity=".38"/><feComposite in2="o" operator="in" result="s"/>
<feMerge><feMergeNode in="s"/><feMergeNode in="e"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
</defs></svg>`;

const g = (inner, at = '', cls = '') => `<g ${at ? `transform="${at}"` : ''}><g class="${cls}">${inner}</g></g>`;
const cut = (inner, at, cls) => g(`<g filter="url(#cut)">${inner}</g>`, at, cls);
const line = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const starAt = (x, y, r, c = SUN) => { let p = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .48 : r; p += `${(x + q * Math.cos(a)).toFixed(1)},${(y + q * Math.sin(a)).toFixed(1)} `; } return `<polygon points="${p}" fill="${c}" stroke="${c}" stroke-width="${r * .18}" stroke-linejoin="round"/>`; };

const features = (mood) => ({
  happy: `<circle cx="-25" cy="-4" r="7"/><circle cx="25" cy="-4" r="7"/>${line('M-26 24Q0 50 26 24', INK, 7)}`,
  sad: `<circle cx="-25" cy="2" r="7"/><circle cx="25" cy="2" r="7"/>${line('M-38 -16L-18 -25M38 -16L18 -25', INK, 6)}${line('M-22 42Q0 20 22 42', INK, 7)}<path d="M38 12q12 18 0 24q-12 -6 0 -24" fill="${SKY}"/>`,
  angry: `<circle cx="-25" cy="2" r="7"/><circle cx="25" cy="2" r="7"/>${line('M-40 -24L-16 -13M40 -24L16 -13', INK, 7)}${line('M-20 34H20', INK, 7)}`,
}[mood]);

function person({ mood = 'happy', hair = INK, long = false, pj = SKY, suit = false, gloves = false, helmet = false, up = false }) {
  const body = suit ? '#f4f1ea' : pj, arm = suit ? '#e4e0d6' : pj, hand = gloves ? CORAL : SKIN;
  return `<g filter="url(#cut)">
${long ? `<path d="M-78 -290Q-84 -190 -58 -188H58Q84 -190 78 -290Z" fill="${hair}"/>` : ''}
<rect x="-46" y="-98" width="40" height="94" rx="16" fill="${body}"/><rect x="6" y="-98" width="40" height="94" rx="16" fill="${body}"/>
<rect x="-54" y="-20" width="50" height="24" rx="12" fill="${suit ? PLUM : INK}"/><rect x="4" y="-20" width="50" height="24" rx="12" fill="${suit ? PLUM : INK}"/>
${line('M-56 -182L-92 -118', arm, 34)}<circle cx="-96" cy="-108" r="${gloves ? 22 : 18}" fill="${hand}"/>
${up ? `${line('M56 -182L104 -236', arm, 34)}<circle cx="112" cy="-248" r="${gloves ? 22 : 18}" fill="${hand}"/>` : `${line('M56 -182L92 -118', arm, 34)}<circle cx="96" cy="-108" r="${gloves ? 22 : 18}" fill="${hand}"/>`}
<path d="M-66 -168Q-66 -210 -30 -210H30Q66 -210 66 -168V-88Q66 -72 48 -72H-48Q-66 -72 -66 -88Z" fill="${body}"/>
${suit ? `<rect x="-34" y="-168" width="68" height="44" rx="8" fill="${PLUM}"/><circle cx="-16" cy="-146" r="8" fill="${SUN}"/><circle cx="12" cy="-146" r="8" fill="${MINT}"/><path d="M-66 -104H66" stroke="${CORAL}" stroke-width="10"/>` : `<circle cy="-172" r="5" fill="${CREAM}"/><circle cy="-146" r="5" fill="${CREAM}"/><circle cy="-120" r="5" fill="${CREAM}"/>`}
<circle cx="-70" cy="-272" r="15" fill="${SKIN}"/><circle cx="70" cy="-272" r="15" fill="${SKIN}"/><circle cy="-276" r="72" fill="${SKIN}"/>
<path d="${long ? 'M-74 -270Q-82 -356 0 -356Q82 -356 74 -270Q50 -320 0 -318Q-50 -320 -74 -270Z' : 'M-73 -286Q-70 -358 4 -356Q72 -352 73 -288Q40 -300 22 -324Q-20 -296 -73 -286Z'}" fill="${hair}"/>
<g transform="translate(0 -268)" fill="${INK}"><circle cx="-46" cy="18" r="11" fill="${CORAL}" opacity=".35"/><circle cx="46" cy="18" r="11" fill="${CORAL}" opacity=".35"/>${features(mood)}</g>
${helmet ? `<rect x="-58" y="-206" width="116" height="24" rx="12" fill="${CORAL}"/>` : ''}</g>
${helmet ? `<circle cy="-282" r="100" fill="#bfe3ff" opacity=".22"/><circle cy="-282" r="100" fill="none" stroke="${CREAM}" stroke-width="16"/>${line('M-66 -330Q-46 -356 -18 -362', '#fff', 10)}` : ''}`;
}

const rocketBody = `<path d="M-52 40L-96 96V40Q-94 0 -56 -20ZM52 40L96 96V40Q94 0 56 -20Z" fill="${CORAL}"/><path d="M0 -190Q66 -120 60 0L46 74H-46L-60 0Q-66 -120 0 -190Z" fill="${CREAM}"/><path d="M0 -190Q36 -152 50 -104H-50Q-36 -152 0 -190Z" fill="${CORAL}"/><circle cy="-40" r="32" fill="${PLUM}"/><circle cy="-40" r="22" fill="#bfe3ff"/><rect x="-46" y="74" width="92" height="18" rx="6" fill="${PLUM}"/>`;
const flame = `<path d="M-34 96Q-40 150 0 196Q40 150 34 96Z" fill="${SUN}"/><path d="M-18 96Q-20 130 0 158Q20 130 18 96Z" fill="${CORAL}"/>`;

// ---- pictures on the cards (200×200)
const I = {
  soap: `<rect x="34" y="78" width="132" height="80" rx="34" fill="${MINT}"/><rect x="58" y="98" width="84" height="38" rx="19" fill="#8fd6b6"/><circle cx="66" cy="52" r="20" fill="#cfeaff"/><circle cx="108" cy="40" r="14" fill="#cfeaff"/><circle cx="142" cy="58" r="10" fill="#cfeaff"/>`,
  ball: `<circle cx="100" cy="100" r="66" fill="${CORAL}"/><path d="M100 34Q60 100 100 166M34 100Q100 60 166 100" fill="none" stroke="${CREAM}" stroke-width="12"/>`,
  book: `<path d="M100 56Q66 34 28 48V150Q66 136 100 158Q134 136 172 150V48Q134 34 100 56Z" fill="${SKY}"/><path d="M100 60Q72 44 42 54V136Q72 128 100 144Q128 128 158 136V54Q128 44 100 60Z" fill="#fff"/><path d="M100 60V144" stroke="${SKY}" stroke-width="6"/>${line('M58 78L84 82M58 98L84 102M142 78L116 82M142 98L116 102', '#9fb4c8', 6)}`,
  porridge: `<path d="M28 92H172Q168 160 124 166H76Q32 160 28 92Z" fill="${SKY}"/><ellipse cx="100" cy="92" rx="72" ry="24" fill="#f3dfb2"/><circle cx="82" cy="86" r="10" fill="${CORAL}"/><circle cx="108" cy="94" r="10" fill="${CORAL}"/><circle cx="126" cy="82" r="10" fill="${CORAL}"/>${line('M144 84L176 36', PLUM, 12)}`,
  apple: `<path d="M100 66Q70 42 44 70Q24 104 56 150Q78 176 100 160Q122 176 144 150Q176 104 156 70Q130 42 100 66Z" fill="#e5524a"/>${line('M100 66Q98 44 110 30', '#6b4a33', 9)}<path d="M108 48Q132 20 158 36Q142 62 108 48Z" fill="${MINT}"/>`,
  sandwich: `<path d="M30 92Q34 44 100 44Q166 44 170 92Z" fill="#e0a45a"/><path d="M26 94Q44 114 62 96Q82 116 100 96Q118 116 138 96Q156 114 174 94V108H26Z" fill="${MINT}"/><rect x="30" y="106" width="140" height="16" fill="${SUN}"/><rect x="30" y="120" width="140" height="14" fill="${CORAL}"/><path d="M30 134H170Q168 160 148 160H52Q32 160 30 134Z" fill="#e0a45a"/>`,
  suit: `<path d="M66 34H134L176 82L152 106L140 94V172H106V132H94V172H60V94L48 106L24 82Z" fill="#f4f1ea" stroke="#d6d1c4" stroke-width="3"/><rect x="76" y="66" width="48" height="32" rx="6" fill="${PLUM}"/><circle cx="90" cy="82" r="6" fill="${SUN}"/><circle cx="110" cy="82" r="6" fill="${MINT}"/><path d="M60 116H140" stroke="${CORAL}" stroke-width="9"/>`,
  gloves: [0, 1].map(i => `<g transform="${i ? 'translate(200 0) scale(-1 1)' : ''}"><path d="M34 148V84Q34 72 43 72T52 84V62Q52 50 61 50T70 62V86L78 78Q88 72 90 84L78 116V148Z" fill="${CORAL}"/><rect x="28" y="142" width="58" height="24" rx="8" fill="${PLUM}"/></g>`).join(''),
  helmet: `<circle cx="100" cy="92" r="68" fill="#f4f1ea" stroke="#d6d1c4" stroke-width="3"/><rect x="50" y="62" width="100" height="62" rx="30" fill="${PLUM}"/>${line('M68 82Q74 72 88 72', '#bfe3ff', 8)}<rect x="48" y="150" width="104" height="22" rx="11" fill="${CORAL}"/>`,
  umbrella: `<path d="M22 102Q30 34 100 32Q170 34 178 102Q164 86 148 102Q132 86 100 102Q68 86 52 102Q36 86 22 102Z" fill="${LILAC}"/>${line('M100 98V150Q100 170 118 168Q130 164 128 152', PLUM, 10)}`,
  rocket: `<g transform="translate(100 104) scale(.42)">${rocketBody}${flame}</g>`,
  hug: `<circle cx="66" cy="66" r="30" fill="${SKIN}"/><circle cx="134" cy="66" r="30" fill="${SKIN}"/><path d="M36 60Q38 32 66 32T96 58Q70 58 36 60Z" fill="${INK}"/><path d="M104 60Q106 32 134 32T164 58Q138 58 104 60Z" fill="#7a4a2b"/><path d="M28 172V130Q30 102 66 102T102 130V172Z" fill="${SKY}"/><path d="M98 172V130Q100 102 134 102T172 130V172Z" fill="${SUN}"/>${line('M52 128Q100 154 150 132', SKY, 18)}<circle cx="154" cy="131" r="10" fill="${SKIN}"/>`,
  talk: `<path d="M24 40H132Q144 40 144 52V104Q144 116 132 116H74L46 142V116H36Q24 116 24 104V52Q24 40 36 40Z" fill="${SKY}"/>${line('M50 66H118M50 90H98', '#fff', 9)}<path d="M92 126H156V84H166Q178 84 178 96V140Q178 152 166 152H160V174L136 152H92Z" fill="${SUN}"/>`,
  near: `<rect x="22" y="126" width="156" height="20" rx="8" fill="#b9803f"/><rect x="38" y="144" width="14" height="30" fill="#8d5d2a"/><rect x="148" y="144" width="14" height="30" fill="#8d5d2a"/><circle cx="66" cy="58" r="25" fill="${SKIN}"/><circle cx="134" cy="58" r="25" fill="${SKIN}"/><path d="M42 54Q42 30 66 30T90 54Z" fill="${INK}"/><path d="M110 54Q110 30 134 30T158 54Z" fill="#7a4a2b"/><path d="M38 128V110Q40 88 66 88T94 110V128ZM106 128V110Q108 88 134 88T162 110V128Z" fill="${MINT}"/>`,
  call: `<rect x="58" y="22" width="84" height="156" rx="18" fill="${PLUM}"/><rect x="68" y="42" width="64" height="104" rx="6" fill="#bfe3ff"/><path d="M100 60V104M100 122V124" stroke="#e5524a" stroke-width="16" stroke-linecap="round"/><circle cx="100" cy="162" r="7" fill="${CREAM}"/>${line('M42 60Q24 94 42 128M158 60Q176 94 158 128', CORAL, 10)}`,
  hide: `<path d="M30 84H170V170H30Z" fill="#c98d4c"/><path d="M30 84L14 58H86L100 84ZM170 84L186 58H114L100 84Z" fill="#a87236"/><rect x="62" y="110" width="76" height="28" rx="14" fill="${INK}"/><circle cx="84" cy="124" r="7" fill="#fff"/><circle cx="116" cy="124" r="7" fill="#fff"/>`,
  sleep: `<rect x="20" y="112" width="160" height="34" rx="8" fill="${SKY}"/><rect x="28" y="90" width="58" height="30" rx="12" fill="#fff"/><path d="M80 112Q84 88 120 88H168Q180 90 180 112Z" fill="${LILAC}"/><rect x="20" y="60" width="12" height="112" rx="5" fill="#8d5d2a"/><rect x="170" y="100" width="12" height="72" rx="5" fill="#8d5d2a"/><path d="M118 34H146L120 64H148" fill="none" stroke="${PLUM}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>`,
  flag: `${line('M54 28V176', PLUM, 12)}<path d="M60 36Q94 20 122 38T174 38V104Q148 122 122 104T60 102Z" fill="${CORAL}"/>${starAt(114, 70, 20)}`,
  flower: `${line('M100 96V176', '#3f8f6a', 11)}<path d="M100 150Q132 122 152 136Q138 166 100 156Z" fill="${MINT}"/>${[0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="100" cy="42" rx="19" ry="27" fill="${CORAL}" transform="rotate(${a} 100 76)"/>`).join('')}<circle cx="100" cy="76" r="18" fill="${SUN}"/>`,
  star: starAt(100, 104, 74),
  moon: `<circle cx="100" cy="100" r="70" fill="#e8e3d3"/><circle cx="76" cy="78" r="15" fill="#cfc8b4"/><circle cx="124" cy="110" r="20" fill="#cfc8b4"/><circle cx="82" cy="134" r="10" fill="#cfc8b4"/>`,
  finger: `<circle cx="96" cy="58" r="34" fill="none" stroke="${SUN}" stroke-width="10"/><path d="M80 116V58Q80 44 95 44T110 58V94L148 104Q164 110 162 126L154 172H94L62 134Q54 122 64 114T80 116Z" fill="${SKIN}"/>`,
  button: `<rect x="26" y="112" width="148" height="50" rx="20" fill="${PLUM}"/><path d="M46 116V88Q46 60 100 60T154 88V116Z" fill="#e5524a"/><ellipse cx="100" cy="78" rx="38" ry="10" fill="#ff8f83"/>`,
  eye: `<path d="M16 100Q56 44 100 44T184 100Q144 156 100 156T16 100Z" fill="#fff" stroke="${PLUM}" stroke-width="9"/><circle cx="100" cy="100" r="34" fill="${SKY}"/><circle cx="100" cy="100" r="16" fill="${INK}"/><circle cx="111" cy="89" r="7" fill="#fff"/>`,
  next: `<circle cx="100" cy="100" r="74" fill="${MINT}"/><path d="M78 62L132 100L78 138Z" fill="#fff" stroke="#fff" stroke-width="10" stroke-linejoin="round"/>`,
  home: `<path d="M24 98L100 34L176 98H154V166H46V98Z" fill="${CORAL}"/><rect x="82" y="112" width="36" height="54" rx="4" fill="${CREAM}"/>`,
  again: `<path d="M150 76A60 60 0 1 0 160 112" fill="none" stroke="${PLUM}" stroke-width="18" stroke-linecap="round"/><path d="M160 38V88H110Z" fill="${PLUM}"/>`,
  down: `<circle cx="100" cy="100" r="74" fill="${SKY}"/><path d="M62 84L100 136L138 84Z" fill="#fff" stroke="#fff" stroke-width="10" stroke-linejoin="round"/>`,
};
for (const m of ['sad', 'happy', 'angry']) I[m] = `<circle cx="100" cy="102" r="72" fill="${SUN}"/><g transform="translate(100 98) scale(1.15)" fill="${INK}">${features(m)}</g>`;

export const icon = (n) => `<svg viewBox="0 0 200 200" aria-hidden="true"><g filter="url(#cut)">${I[n]}</g></svg>`;
export const ICONS = Object.keys(I);

// ---- scenes: the whole height is always visible, the width depends on the screen,
// so everything important stays between x=300 and x=900; backgrounds run from -900 to 2100
const wide = (inner) => `<g transform="translate(-900 0) scale(2.5 1)">${inner}</g>`;
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const stars = (n, w = 3000, h = 540) => { seed = 7; n *= 2; let s = ''; for (let i = 0; i < n; i++) s += `<circle cx="${(rnd() * w - 900).toFixed()}" cy="${(rnd() * h).toFixed()}" r="${(1.5 + rnd() * 3).toFixed(1)}" fill="${CREAM}" opacity="${(.4 + rnd() * .6).toFixed(2)}"/>`; return s; };
const earth = `<circle r="62" fill="${SKY}"/><path d="M-46 -28Q-20 -58 6 -42Q2 -18 -22 -12Q-28 10 -50 0ZM8 6Q40 -8 52 16Q38 48 14 46Q18 26 8 6Z" fill="${MINT}"/>`;

const cabin = (inner, wall = '#5d63a8', win = 366) => `${wide(`<rect width="1200" height="600" fill="${wall}"/><path d="M0 0H1200V106Q900 136 600 118T0 110Z" fill="#4a4f92"/>`)}<path d="M-200 100V480M200 100V480M1000 100V480M1400 100V480" stroke="#4a4f92" stroke-width="10"/>
${cut(`<circle cx="0" cy="0" r="92" fill="${SUN}"/><circle r="72" fill="${NIGHT}"/><g transform="translate(14 14) scale(.62)">${earth}</g><circle cx="-34" cy="-30" r="4" fill="#fff"/><circle cx="24" cy="-48" r="3" fill="#fff"/><circle cx="-46" cy="18" r="3" fill="#fff"/>`, `translate(${win} 206) scale(.8)`)}
${wide(`<path d="M0 492Q300 470 600 484T1200 480V640H0Z" fill="#e9c98f"/><path d="M0 536Q400 520 800 532T1200 528V640H0Z" fill="#dcb573"/>`)}${inner}`;

const moonGround = wide(`<path d="M0 470Q200 430 420 462T820 450T1200 466V640H0Z" fill="#cfc8b4"/><path d="M0 500Q260 474 560 498T1200 490V640H0Z" fill="#e8e3d3"/>`) + `<ellipse cx="330" cy="548" rx="62" ry="15" fill="#cfc8b4"/><ellipse cx="900" cy="560" rx="80" ry="17" fill="#cfc8b4"/>`;

/** @param {string} name @param {any} s scene state */
export function scene(name, s = {}) {
  const hero = (o, at) => g(person({ suit: s.suit, gloves: s.gloves, helmet: s.helmet, ...o }), at, 'bob');
  const body = {
    home: () => `${wide(`<rect width="1200" height="600" fill="${NIGHT}"/>`)}${stars(90)}
${cut(earth, 'translate(1010 200) scale(1.1)')}${moonGround}${cut(rocketBody, 'translate(800 430) scale(1.0)', 'float')}${hero({ suit: 1, gloves: 1, helmet: 1, up: true }, 'translate(560 535) scale(.98)')}`,
    wash: () => cabin(`${cut(`<rect x="-90" y="-20" width="180" height="150" rx="10" fill="${MINT}"/><path d="M-120 -50H120Q116 6 74 10H-74Q-116 6 -120 -50Z" fill="${CREAM}"/>${line('M0 -50V-104Q0 -126 -30 -126T-58 -106', '#8a90c9', 18)}`, 'translate(760 420)')}
${s.soap ? cut(I.soap, 'translate(790 296) scale(.42)') : ''}${hero({ up: s.n > 0 && s.n < 3 }, 'translate(540 540)')}
${[...Array((s.n || 0) * 5)].map((_, i) => g(`<circle r="${12 + (i * 7) % 16}" fill="#dff2ff" opacity=".9" stroke="#fff" stroke-width="3"/>`, `translate(${600 + (i * 53) % 190} ${390 - (i * 37) % 150})`, 'pop')).join('')}`),
    eat: () => cabin(`${hero({}, 'translate(600 540)')}${cut(`<rect x="-230" y="0" width="460" height="28" rx="10" fill="#b9803f"/><rect x="-190" y="26" width="24" height="120" fill="#8d5d2a"/><rect x="166" y="26" width="24" height="120" fill="#8d5d2a"/>`, 'translate(600 440)')}
${s.food ? g(`<g filter="url(#cut)">${I[s.food]}</g>`, 'translate(520 296) scale(.8)', 'pop') : cut(`<ellipse rx="70" ry="14" fill="${CREAM}"/>`, 'translate(600 432)')}`),
    dress: () => cabin(`${cut(`<rect x="-80" y="-250" width="160" height="330" rx="12" fill="${CORAL}"/><rect x="-62" y="-232" width="124" height="294" rx="6" fill="#d95c3c"/><circle cx="46" cy="-84" r="8" fill="${SUN}"/>`, 'translate(810 430)')}${hero({}, 'translate(580 540)')}`),
    fly: () => `${wide(`<rect width="1200" height="600" fill="${s.go ? NIGHT : '#2b3a7a'}"/>`)}${stars(s.go ? 110 : 50)}${s.go ? cut(I.moon, 'translate(760 110) scale(.8)') : ''}
<g class="${s.go ? 'ground-away' : ''}">${wide(`<path d="M0 500Q300 470 600 486T1200 476V640H0Z" fill="#4c8f6e"/><path d="M0 540Q300 520 700 534T1200 526V640H0Z" fill="#3c7759"/>`)}${cut(`<rect x="-120" y="0" width="240" height="26" rx="8" fill="#8a90c9"/>`, 'translate(600 480)')}</g>
${s.n ? cut(`<circle r="58" fill="${SUN}"/><text y="26" font-size="76" font-weight="700" text-anchor="middle" fill="${INK}">${4 - s.n}</text>`, 'translate(390 210)', 'pop') : ''}
${g(`<g filter="url(#cut)">${s.n >= 3 || s.go ? flame : ''}${rocketBody}</g>`, 'translate(600 380)', s.go ? 'liftoff' : s.n ? 'ready' : '')}`,
    friend: () => cabin(`${hero({}, 'translate(470 540)')}${g(person({ mood: s.better ? 'happy' : 'sad', hair: '#7a4a2b', long: true, pj: MINT }), 'translate(730 540)', s.better ? 'bob' : '')}${s.better ? cut(`<path d="M0 26C-60 -14 -34 -56 0 -28C34 -56 60 -14 0 26Z" fill="${CORAL}"/>`, 'translate(600 200)', 'pop') : ''}`, '#5d63a8', 1010),
    help: () => cabin(`${cut(`<rect x="-70" y="-20" width="140" height="36" rx="8" fill="${PLUM}"/><path d="M-50 -20Q-50 -90 0 -90T50 -20Z" fill="${s.ok ? MINT : '#e5524a'}"/>`, 'translate(770 250)', s.ok ? '' : 'glow')}
<circle class="${s.ok ? '' : 'glow'}" cx="770" cy="206" r="130" fill="${s.ok ? MINT : '#ff7a6b'}" opacity=".18"/>${hero({ up: s.ok }, 'translate(570 540)')}`, s.ok ? '#5d63a8' : '#6c5a96'),
    moon: () => `${wide(`<rect width="1200" height="600" fill="${NIGHT}"/>`)}${stars(110)}${cut(earth, s.end ? 'translate(960 250) scale(.8)' : 'translate(420 180) scale(.8)')}${moonGround}
${g(`<g filter="url(#cut)">${s.n < 3 ? flame : ''}${rocketBody}</g>`, `translate(760 ${[220, 300, 380, 470][s.n || 0]}) scale(.72)`, 'land')}
${s.n >= 3 ? hero({ suit: 1, gloves: 1, helmet: 1, up: true }, 'translate(530 548) scale(.86)') : ''}${s.item ? g(`<g filter="url(#cut)">${I[s.item]}</g>`, 'translate(322 368) scale(.86)', 'pop') : ''}`,
  }[name]();
  return `<svg viewBox="-900 74 3000 526" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${body}</svg>`;
}
