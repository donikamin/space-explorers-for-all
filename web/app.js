// The simple mission «Лунный день»: seven short parts of one day.
// No timers, no score, no way to lose. Three ways to play: press, one button, rest the pointer.
import { TEXT, LANGS } from './text.js';
import { DEFS, scene, icon } from './art.js';

const $ = (s, r = document) => r.querySelector(s);
const app = $('#app');
$('#art').innerHTML = DEFS;

// ---------------------------------------------------------------- saved on this device only
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private window */ } };
const browserLang = (navigator.language || 'ru').slice(0, 2);
const S = { lang: TEXT[browserLang] ? browserLang : browserLang === 'en' ? 'en' : 'ru', mode: '', speed: 2, hold: false, count: 2, voice: true, sound: true, calm: matchMedia('(prefers-reduced-motion:reduce)').matches, ...read('moonday_settings', {}) };
let log = read('moonday_log', []);
const t = (k) => TEXT[S.lang][k] ?? TEXT.ru[k] ?? k;
const save = () => { write('moonday_settings', S); apply(); };
function apply() {
  document.documentElement.lang = S.lang;
  document.title = t('title');
  document.body.classList.toggle('calm', S.calm);
  document.body.classList.toggle('oneb', S.mode === 'one');
}

// ---------------------------------------------------------------- voice and sounds
const synth = window.speechSynthesis;
const voiceFor = (l) => synth?.getVoices().filter(v => v.lang.toLowerCase().replace('_', '-').startsWith(l)).sort((a, b) => b.localService - a.localService)[0];
let speaking = 0;
/** Says the text; resolves when it has been said (or when there was time to read it). */
function say(text) {
  $('#live').textContent = text;
  const id = ++speaking, readTime = 900 + text.length * 55;
  synth?.cancel();
  const v = S.voice && voiceFor(S.lang);
  return new Promise((ok) => {
    if (!v) return setTimeout(ok, readTime);
    const u = new SpeechSynthesisUtterance(text);
    u.voice = v; u.lang = v.lang; u.rate = .85;
    u.onend = u.onerror = () => id === speaking && ok();
    setTimeout(ok, readTime + 4000); // some browsers never report the end
    synth.speak(u);
  });
}
const sounds = {};
function play(name, vol = .5) {
  if (!S.sound) return;
  const a = sounds[name] ??= new Audio(`assets/sounds/${name}.wav`);
  a.volume = vol; a.currentTime = 0; a.play().catch(() => {});
}

// ---------------------------------------------------------------- choosing: every input ends in pick()
const REST = 650; // after a choice, extra presses (tremor, bouncing switch) do nothing
let quietUntil = 0, run = 0;
const items = () => [...app.querySelectorAll('[data-pick]:not([disabled])')];
const handlers = new WeakMap();
const quiet = (ms = REST) => { quietUntil = Math.max(quietUntil, performance.now() + ms); };
function pick(el) {
  if (!el?.isConnected || el.disabled || performance.now() < quietUntil) return;
  quiet();
  play('click', .3);
  handlers.get(el)?.(el);
}
/** Shows a screen. `acts` maps data-pick names to what they do. */
function show(html, acts) {
  scanStop(); quiet(450); unfill();
  app.innerHTML = html;
  bind(app, acts);
  scrollTo(0, 0);
}
function bind(root, acts) {
  for (const el of root.querySelectorAll('[data-pick]')) if (acts[el.dataset.pick]) handlers.set(el, acts[el.dataset.pick]);
}
const btn = (name, inner, cls = '', attr = '') => `<button type="button" data-pick="${name}" class="${cls}" ${attr}>${inner}</button>`;

// --- press: mouse, finger, keyboard; optionally the button has to be held
let filling = null, fillTimer = 0;
function unfill() { clearTimeout(fillTimer); filling?.classList.remove('filling'); filling = null; }
function fill(el, ms) {
  unfill(); filling = el;
  el.style.setProperty('--fill', ms + 'ms'); el.classList.add('filling');
  fillTimer = setTimeout(() => { unfill(); pick(el); }, ms);
}
addEventListener('pointerdown', (e) => {
  if (S.mode === 'one') return;
  const el = e.target.closest?.('[data-pick]');
  if (el && !el.disabled && S.hold && S.mode !== 'dwell') { fill(el, 600); }
});
for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, () => S.mode !== 'dwell' && unfill());
addEventListener('click', (e) => {
  const el = e.target.closest?.('[data-pick]');
  if (S.mode === 'one' || !el) return;
  if (S.hold && S.mode !== 'dwell' && e.detail > 0) return; // a held press has already counted
  pick(el);
});
addEventListener('contextmenu', (e) => e.target.closest?.('[data-pick]') && e.preventDefault());

// --- rest the pointer: eye tracker, head mouse
let ptr = null, moved = false, dwellEl = null, dwellT = 0;
addEventListener('pointermove', (e) => { if (!ptr || Math.hypot(e.clientX - ptr.x, e.clientY - ptr.y) > 6) { moved = true; ptr = { x: e.clientX, y: e.clientY }; } });
document.addEventListener('pointerleave', () => { ptr = null; });
setInterval(() => {
  if (S.mode !== 'dwell') return;
  const el = ptr && moved && performance.now() > quietUntil ? document.elementFromPoint(ptr.x, ptr.y)?.closest('[data-pick]:not([disabled])') : null;
  if (el !== dwellEl) {
    dwellEl = el; dwellT = performance.now(); unfill();
    if (el) { filling = el; el.style.setProperty('--fill', '1500ms'); el.classList.add('filling'); }
  } else if (el && performance.now() - dwellT > 1500) {
    unfill(); dwellEl = null; moved = false; // the pointer has to move before the next choice
    pick(el);
  }
}, 80);

// --- one button: the frame moves by itself
const PERIOD = { 1: 3600, 2: 2500, 3: 1600 };
let scanTimer = 0, scanAt = -1, scanEl = null;
function scanStop() { clearTimeout(scanTimer); scanEl?.classList.remove('scan'); scanEl = null; scanAt = -1; }
function scanStart() {
  scanStop();
  if (S.mode === 'one') scanStep();
}
async function scanStep() {
  const list = items().filter(e => e.dataset.pick !== 'repeat'), my = run;
  if (!list.length || document.hidden) { scanTimer = setTimeout(scanStep, 500); return; }
  scanEl?.classList.remove('scan');
  scanAt = (scanAt + 1) % list.length;
  const el = scanEl = list[scanAt];
  el.classList.add('scan'); el.scrollIntoView({ block: 'nearest' });
  const from = performance.now();
  await say(el.getAttribute('aria-label') || el.dataset.say || el.innerText);
  if (my !== run || scanEl !== el) return;
  // the whole period starts after the word has been said, so there is always time to press
  clearTimeout(scanTimer);
  scanTimer = setTimeout(scanStep, S.voice && voiceFor(S.lang) ? PERIOD[S.speed] : Math.max(600, PERIOD[S.speed] + 900 - (performance.now() - from)));
}
function switchPress(e) {
  if (S.mode !== 'one') return false;
  e?.preventDefault?.();
  if (scanEl) pick(scanEl);
  return true;
}
addEventListener('pointerdown', switchPress);
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { e.preventDefault(); return home(); } // the helper's way out
  if (e.ctrlKey || e.metaKey || e.altKey || e.key === 'Tab') return;
  if (e.repeat) { if (S.mode === 'one' || e.key === ' ' || e.key === 'Enter') e.preventDefault(); return; }
  if (switchPress(e)) return;
  const list = items(), i = list.indexOf(document.activeElement);
  if (/^Arrow/.test(e.key) && list.length) { e.preventDefault(); list[(i + (/Right|Down/.test(e.key) ? 1 : -1) + (i < 0 && /Left|Up/.test(e.key) ? 1 : 0) + list.length) % list.length].focus(); }
  if (/^[1-3]$/.test(e.key)) pick(app.querySelectorAll('.cards [data-pick]')[e.key - 1]);
});
// gamepads, including the Xbox Adaptive Controller
let padWas = false, padNav = 0;
(function pads() {
  const p = [...(navigator.getGamepads?.() ?? [])].filter(Boolean);
  const down = p.some(x => x.buttons.some((b, i) => b.pressed && (i < 12 || i > 15)));
  const nav = p.reduce((a, x) => a + (x.buttons[15]?.pressed || x.buttons[13]?.pressed || x.axes[0] > .6 ? 1 : 0) - (x.buttons[14]?.pressed || x.buttons[12]?.pressed || x.axes[0] < -.6 ? 1 : 0), 0);
  if (down && !padWas && !switchPress()) pick(document.activeElement?.closest?.('[data-pick]') ?? items()[0]);
  if (nav && !padNav && S.mode !== 'one') { const l = items(); l[(l.indexOf(document.activeElement) + Math.sign(nav) + l.length) % l.length]?.focus({ focusVisible: true }); }
  padWas = down; padNav = nav;
  requestAnimationFrame(pads);
})();

// ---------------------------------------------------------------- the mission
const shuffle = (a) => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
const wait = (ms) => new Promise(r => setTimeout(r, ms));
const never = new Promise(() => {});

/** The tools one part of the mission works with. Everything stops when the player leaves (`my !== run`). */
function stage(id, my) {
  const st = { hints: 0 };
  let turn = 0; // grows with every new set of cards: late voice callbacks of the old set do nothing
  const alive = async (p) => { const v = await p; return my === run ? v : never; };
  const draw = (state) => { Object.assign(st, state); $('.scene').innerHTML = scene(id, st); };
  const cards = (html, acts, cls = '') => { turn++; scanStop(); unfill(); const c = $('.cards'); c.className = 'cards ' + cls; c.innerHTML = html; bind(c, acts); quiet(450); };
  const question = async (q) => { $('.q h2').textContent = q; await alive(say(q)); };
  return {
    st, draw,
    say: async (text) => { scanStop(); $('.q h2').textContent = text; await alive(say(text)); },
    wait: (ms) => alive(wait(ms)),
    /** options: [name, picture?, words after a wrong choice?]; without wrong words every answer is right */
    choose: async (qKey, options) => {
      const right = options[0], all = options.some(o => o[2]) ? shuffle(options.slice(0, S.count)) : options.slice(0, Math.max(2, S.count));
      return alive(new Promise((ok) => {
        const acts = {};
        let settled = false, asks = 0;
        for (const o of all) acts[o[0]] = async (el) => {
          const no = o[2];
          if (settled) return;
          scanStop();
          if (!no) {
            settled = true;
            for (const x of app.querySelectorAll('.cards [data-pick]')) if (x !== el) x.disabled = true;
            el.classList.add('chosen'); handlers.delete(el); play('good', .4);
            return ok(o[0]);
          }
          const ask = ++asks;
          el.disabled = true; st.hints++;
          $('.q h2').textContent = t(no);
          await alive(say(t(no)));
          if (settled || ask !== asks) return;
          $(`.cards [data-pick="${right[0]}"]`).classList.add('hint');
          await question(t(qKey));
          if (!settled && ask === asks) scanStart();
        };
        cards(all.map(o => btn(o[0], `<div class="pic">${icon(o[1] ?? o[0])}</div><span>${t(o[0])}</span>`, 'card enter')).join(''), acts, all.length > 2 ? 'three' : '');
        const mine = turn;
        question(t(qKey)).then(() => mine === turn && !settled && !asks && scanStart());
      }));
    },
    /** one big button, three presses; the picture answers every press */
    press: async (qKey, labelKey, pic, words, each) => alive(new Promise((ok) => {
      let n = 0;
      cards(btn('go', `<div class="pic">${icon(pic)}</div><span>${t(labelKey)}</span>`, 'card big enter'), {
        go: async (el) => {
          n++; scanStop(); draw({ n }); play(each, .4);
          if (n === 3) { el.disabled = true; await alive(say(t(words[2]))); return ok(); }
          const at = n;
          await alive(say(t(words[n - 1])));
          if (at === n) scanStart();
        },
      });
      question(t(qKey)).then(() => my === run && n === 0 && scanStart());
    })),
  };
}

const N = ['n1', 'n2', 'n3'];
let planted = 'flag'; // what the player left on the Moon, shown on the last screen
const PARTS = [
  { id: 'wash', pic: 'soap', async go(x) {
    x.draw({ n: 0 });
    await x.choose('wash_q', [['soap'], ['ball', 'ball', 'ball_no'], ['book', 'book', 'book_no']]);
    x.draw({ soap: true }); await x.say(t('soap_ok'));
    await x.press('wash_p', 'wash_b', 'soap', N, 'pickup');
  } },
  { id: 'eat', pic: 'porridge', async go(x) {
    x.draw({});
    const food = await x.choose('eat_q', [['porridge'], ['apple'], ['sandwich']]);
    x.draw({ food }); await x.say(t('eat_ok'));
  } },
  { id: 'dress', pic: 'helmet', async go(x) {
    x.draw({});
    await x.choose('dress1', [['suit'], ['helmet', 'helmet', 'later'], ['umbrella', 'umbrella', 'umbrella_no']]);
    x.draw({ suit: true }); await x.say(t('suit_ok'));
    await x.choose('dress2', [['gloves'], ['helmet', 'helmet', 'helmet_no'], ['umbrella', 'umbrella', 'umbrella_no']]);
    x.draw({ gloves: true }); await x.say(t('gloves_ok'));
    await x.choose('dress3', [['helmet'], ['ball', 'ball', 'ball_head'], ['umbrella', 'umbrella', 'umbrella_no']]);
    x.draw({ helmet: true }); await x.say(t('helmet_ok'));
  } },
  { id: 'fly', pic: 'rocket', async go(x) {
    x.draw({ n: 0 });
    await x.press('fly_p', 'fly_b', 'button', ['c1', 'c2', 'c3'], 'radio');
    x.draw({ go: true, n: 0 }); play('launch', .35); await x.wait(3000);
  } },
  { id: 'friend', pic: 'hug', async go(x) {
    x.draw({});
    await x.choose('friend_q', [['sad'], ['happy', 'happy', 'happy_no'], ['angry', 'angry', 'angry_no']]);
    await x.say(t('sad_ok'));
    await x.choose('friend_h', [['hug'], ['talk'], ['near']]);
    x.draw({ better: true }); await x.say(t('friend_ok'));
  } },
  { id: 'help', pic: 'call', async go(x) {
    x.draw({});
    await x.choose('help_q', [['call'], ['hide', 'hide', 'hide_no'], ['sleep', 'sleep', 'sleep_no']]);
    x.draw({ ok: true }); await x.say(t('call_ok'));
  } },
  { id: 'moon', pic: 'moon', async go(x) {
    x.draw({ n: 0 });
    await x.press('moon_p', 'moon_b', 'down', N, 'wind');
    const item = await x.choose('moon_q', [['flag'], ['flower'], ['star']]);
    planted = item; x.draw({ item }); await x.say(t('moon_ok'));
  } },
];

async function mission(from, only = false) {
  const my = ++run;
  if (!only && from === 0) { log = []; write('moonday_log', log); }
  for (let i = from; i < PARTS.length; i++) {
    const p = PARTS[i], x = stage(p.id, my);
    if (!only) write('moonday_at', i); // leaving by accident keeps the place
    show(`<section class="screen part"><header class="bar">${btn('home', icon('home'), '', `aria-label="${t('home')}"`)}
<ol aria-label="${i + 1}/${PARTS.length}">${PARTS.map((q, k) => `<li class="${k < i ? 'was' : k === i ? 'now' : ''}" title="${t('p_' + q.id)}">${icon(q.pic)}</li>`).join('')}</ol></header>
<div class="scene"></div><div class="q"><h2></h2>${btn('repeat', icon('talk'), '', `aria-label="${t('repeat')}"`)}</div><div class="cards"></div></section>`, {
      home, repeat: () => say($('.q h2').textContent),
    });
    await p.go(x);
    if (my !== run) return;
    log = [...log.filter(e => e.id !== p.id), { id: p.id, hints: x.st.hints }]; write('moonday_log', log);
    $('.bar li.now').classList.add('was');
    play('badge', .35);
    // the player decides when to go on: a good place to rest
    await new Promise((ok) => {
      const c = $('.cards'); c.className = 'cards';
      c.innerHTML = btn('next', `<div class="pic">${icon('next')}</div><span>${t('next')}</span>`, 'card big enter');
      quiet(600); bind(c, { next: ok });
      x.say(t(p.id + '_done')).then(scanStart);
    });
    if (my !== run) return;
    if (only) return parts();
  }
  write('moonday_at', 0);
  finish();
}

// ---------------------------------------------------------------- the other screens
function home() {
  run++;
  show(`<section class="screen home"><div class="scene">${scene('home')}</div><div class="top"><h1>${t('title')}</h1><p>${t('sub')}</p></div>
<nav class="menu">${btn('play', icon('rocket') + t('play'), 'play', `aria-label="${t('play')}"`)}${['parts', 'settings', 'adults', 'full'].map(k => btn(k, t(k))).join('')}</nav></section>`, {
    play: () => S.mode ? mission(Math.min(read('moonday_at', 0), PARTS.length - 1)) : how(), parts, settings, adults, full: () => { location.href = 'full.html'; },
  });
  synth?.cancel(); $('#live').textContent = t('title');
  scanStart();
}
const MODES = [['touch', 'finger'], ['one', 'button'], ['dwell', 'eye']];
const modeCards = () => MODES.map(([k, p]) => btn('m_' + k, `<div class="pic">${icon(p)}</div><span>${t(k)}</span><small>${t(k + '_d')}</small>`, 'card' + (S.mode === k ? ' on' : ''), `data-say="${t(k)}" aria-pressed="${S.mode === k}"`)).join('');
const modeActs = (then) => Object.fromEntries(MODES.map(([k]) => ['m_' + k, () => { S.mode = k; save(); then(); }]));
/** First start: how is it comfortable to play? */
function how() {
  run++;
  show(`<section class="screen list" style="align-content:center"><h1>${t('how')}</h1><div class="grid">${modeCards()}</div></section>`, modeActs(() => mission(0)));
  say(t('how'));
}
function settings() {
  const my = ++run, y = $('.set') ? scrollY : 0;
  const row = (label, key, opts, small = '') => `<div class="row"><div>${t(label)}${small ? `<small>${t(small)}</small>` : ''}</div><div class="opts">${opts.map(([v, name]) => btn(`${key}:${v}`, name, S[key] === v ? 'on' : '', `aria-pressed="${S[key] === v}" data-say="${t(label)}: ${name}"`)).join('')}</div></div>`;
  const yes = [[true, t('on')], [false, t('off')]];
  const rows = [
    ['speed', 'speed', [[1, t('slow')], [2, t('mid')], [3, t('fast')]]], ['hold', 'hold', yes, 'hold_d'], ['count', 'count', [[2, '2'], [3, '3']]],
    ['voice', 'voice', yes], ['sound', 'sound', yes], ['calm', 'calm', yes], ['lang', 'lang', Object.entries(LANGS)],
  ].filter(r => (r[1] !== 'speed' || S.mode === 'one') && (r[1] !== 'hold' || S.mode !== 'one' && S.mode !== 'dwell'));
  const acts = { ...modeActs(settings), back: home };
  for (const r of rows) for (const [v] of r[2]) acts[`${r[1]}:${v}`] = () => { S[r[1]] = v; save(); settings(); };
  show(`<section class="screen list set"><h1>${t('settings')}</h1><div class="grid">${modeCards()}</div>${S.voice && !voiceFor(S.lang) ? `<p class="warn">${t('novoice')}</p>` : ''}
<div class="rows">${rows.map(r => row(...r)).join('')}</div>${btn('back', t('done'), 'wide')}</section>`, acts);
  scrollTo(0, y);
  if (my === run) scanStart();
}
function parts() {
  run++;
  show(`<section class="screen list"><h1>${t('pickpart')}</h1><div class="grid">${PARTS.map(p => btn(p.id, `<div class="pic">${icon(p.pic)}</div><span>${t('p_' + p.id)}</span>`, 'card')).join('')}${btn('back', `<div class="pic">${icon('home')}</div><span>${t('home')}</span>`, 'card')}</div></section>`, {
    back: home, ...Object.fromEntries(PARTS.map((p, i) => [p.id, () => mission(i, true)])),
  });
  scanStart();
}
function adults() {
  run++;
  show(`<section class="screen list"><h1>${t('a_h')}</h1><div class="text">${[1, 2, 3, 4].map(i => `<div><h2>${t(`a_${i}h`)}</h2><p>${t('a_' + i)}</p></div>`).join('')}
<div><h2>${t('a_log')}</h2>${log.length ? `<ul>${log.map(e => `<li><span>${t('p_' + e.id)}</span><span>${t(e.hints ? 'a_hint' : 'a_self')}</span></li>`).join('')}</ul>` : `<p>${t('a_none')}</p>`}</div></div>
<div class="opts">${log.length ? btn('wipe', t('wipe')) : ''}${btn('back', t('back'), 'wide')}</div></section>`, {
    back: home, wipe: () => { log = []; write('moonday_log', log); adults(); },
  });
  scanStart();
}
function finish() {
  const my = ++run;
  show(`<section class="screen end"><div class="top"><h1>${t('end')}</h1></div><div class="scene">${scene('moon', { n: 3, item: planted, end: true })}</div>
<div class="skills">${PARTS.map(p => `<div>${icon(p.pic)}${t('p_' + p.id)}</div>`).join('')}</div>
<div class="cards">${btn('again', `<div class="pic">${icon('again')}</div><span>${t('again')}</span>`, 'card')}${btn('home', `<div class="pic">${icon('home')}</div><span>${t('home')}</span>`, 'card')}</div></section>`, { again: () => mission(0), home });
  play('badge', .4);
  say(t('end')).then(() => my === run && scanStart());
}

synth?.getVoices();
synth?.addEventListener?.('voiceschanged', () => $('.set') && settings());
apply();
home();
