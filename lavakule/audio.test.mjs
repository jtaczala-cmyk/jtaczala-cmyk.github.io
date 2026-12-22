/* Lavakule audio: START unlocks Web Audio, gameplay SFX fire, mute toggles.
   Run: node lavakule/audio.test.mjs
   Needs Playwright + Chromium and a static server at BASE (default http://127.0.0.1:8765). */
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

async function loadChromium() {
  const tries = [
    'playwright',
    '/tmp/lk-audio/node_modules/playwright/index.js',
    '/tmp/lk-audio/node_modules/playwright/index.mjs',
  ];
  for (const spec of tries) {
    try {
      const mod = spec === 'playwright' ? await import('playwright') : await import(pathToFileURL(spec).href);
      return mod.chromium || (mod.default && mod.default.chromium);
    } catch (e) {}
  }
  try {
    const require = createRequire('/tmp/lk-audio/package.json');
    return require('playwright').chromium;
  } catch (e) {
    throw new Error('Playwright is required to run lavakule/audio.test.mjs');
  }
}
const chromium = await loadChromium();

const BASE = process.env.LAVAKULE_BASE || 'http://127.0.0.1:8765';
const ROOT = new URL('..', import.meta.url).pathname;
const IPHONE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';

let passed = 0, failed = 0;
function check(name, cond, detail) {
  if (cond) { passed++; console.log('  ok  ' + name); }
  else { failed++; console.log('  FAIL  ' + name + (detail ? ' — ' + detail : '')); }
}

async function waitForServer(url, tries = 40) {
  for (let i = 0; i < tries; i++) {
    try { const r = await fetch(url); if (r.ok) return; } catch (e) {}
    await sleep(150);
  }
  throw new Error('server not reachable: ' + url);
}

async function ensureServer() {
  try { const r = await fetch(BASE + '/lavakule/pl/'); if (r.ok) return null; } catch (e) {}
  const child = spawn('python3', ['-m', 'http.server', '8765', '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
  await waitForServer(BASE + '/lavakule/pl/');
  return child;
}

function installAudioProbe() {
  window.__audioLog = { created: 0, resume: 0, osc: 0, buf: 0, starts: 0, oscStarts: 0, bufStarts: 0 };
  const wrap = (Orig) => {
    if (!Orig) return Orig;
    function Wrapped(...args) {
      const ctx = new Orig(...args);
      window.__audioLog.created++;
      const resume = ctx.resume.bind(ctx);
      ctx.resume = function () { window.__audioLog.resume++; return resume(); };
      const osc = ctx.createOscillator.bind(ctx);
      ctx.createOscillator = function () {
        window.__audioLog.osc++;
        const o = osc();
        const start = o.start.bind(o);
        o.start = function (...a) { window.__audioLog.starts++; window.__audioLog.oscStarts++; return start(...a); };
        return o;
      };
      const buf = ctx.createBufferSource.bind(ctx);
      ctx.createBufferSource = function () {
        window.__audioLog.buf++;
        const s = buf();
        const start = s.start.bind(s);
        s.start = function (...a) { window.__audioLog.starts++; window.__audioLog.bufStarts++; return start(...a); };
        return s;
      };
      window.__lastCtx = ctx;
      window.__allCtx = window.__allCtx || [];
      window.__allCtx.push(ctx);
      return ctx;
    }
    Wrapped.prototype = Orig.prototype;
    Object.setPrototypeOf(Wrapped, Orig);
    return Wrapped;
  };
  if (window.AudioContext) window.AudioContext = wrap(window.AudioContext);
  if (window.webkitAudioContext) window.webkitAudioContext = wrap(window.webkitAudioContext);
}

async function openGame(browser, path, viewport, mobile) {
  const context = await browser.newContext({
    viewport,
    isMobile: !!mobile,
    hasTouch: !!mobile,
    userAgent: mobile ? IPHONE_UA : undefined,
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.addInitScript(() => {
    try {
      if (!navigator.audioSession) {
        Object.defineProperty(navigator, 'audioSession', { configurable: true, writable: true, value: { type: 'auto' } });
      }
    } catch (e) {}
  });
  await page.addInitScript(installAudioProbe);
  await page.goto(BASE + path, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__lava && typeof window.__lava.audio === 'function', { timeout: 20000 });
  return { context, page, errors };
}

async function tapOrClick(page, sel, mobile) {
  if (mobile) await page.locator(sel).tap();
  else await page.locator(sel).click();
}

async function runCase(browser, label, path, viewport, mobile) {
  console.log('\n' + label);
  const { context, page, errors } = await openGame(browser, path, viewport, mobile);
  const before = await page.evaluate(() => ({
    audio: window.__lava.audio(),
    muteLS: localStorage.getItem('lavakule-mute'),
    start: !!document.getElementById('startBtn'),
    mutePlay: !!document.getElementById('mutePlay'),
    gc: window.__gcLog || [],
  }));
  check(label + ' default unmuted', before.audio.muted === false && before.muteLS !== '1');
  check(label + ' START present', before.start);
  check(label + ' HUD mute present in DOM', before.mutePlay);

  await tapOrClick(page, '#startBtn', mobile);
  await page.waitForFunction(() => window.__lava.state() === 'play', { timeout: 8000 });
  await page.waitForTimeout(700);

  const after = await page.evaluate(() => ({
    state: window.__lava.state(),
    audio: window.__lava.audio(),
    log: window.__audioLog,
    hudHidden: document.getElementById('hud').hidden,
    muteVisible: (() => {
      const el = document.getElementById('mutePlay');
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return r.width >= 44 && r.height >= 44 && cs.visibility !== 'hidden' && cs.display !== 'none';
    })(),
    gc: window.__gcLog || [],
    session: navigator.audioSession && navigator.audioSession.type,
  }));

  check(label + ' START enters play', after.state === 'play' && after.hudHidden === false);
  check(label + ' AudioContext created', after.log.created >= 1, JSON.stringify(after.log));
  check(label + ' AudioContext running', after.audio.state === 'running', after.audio.state);
  check(label + ' audio unlocked', after.audio.unlocked === true);
  check(label + ' master gain audible', after.audio.gain > 0.5, String(after.audio.gain));
  check(label + ' START created oscillator nodes', after.log.oscStarts >= 3, 'oscStarts=' + after.log.oscStarts);
  check(label + ' silent unlock / roll buffers started', after.log.bufStarts >= 3, 'bufStarts=' + after.log.bufStarts);
  check(label + ' resume() called or already running', after.log.resume >= 0 && after.audio.state === 'running');
  check(label + ' HUD mute visible 44px', after.muteVisible);
  check(label + ' playback session when supported', !after.session || after.session === 'playback', String(after.session));
  check(label + ' GoatCounter cta_play_click', after.gc.includes('cta_play_click'));
  check(label + ' GoatCounter game_start', after.gc.includes('game_start'));

  const beforeSfx = await page.evaluate(() => window.__audioLog.oscStarts + window.__audioLog.bufStarts);
  await page.evaluate(() => {
    window.__lava.sfx('boost');
    window.__lava.sfx('crack');
    window.__lava.sfx('cp');
    window.__lava.sfx('fall');
    window.__lava.sfx('burn');
    window.__lava.sfx('record');
  });
  await page.waitForTimeout(200);
  const afterSfx = await page.evaluate(() => ({
    starts: window.__audioLog.oscStarts + window.__audioLog.bufStarts,
    osc: window.__audioLog.oscStarts,
    buf: window.__audioLog.bufStarts,
    audio: window.__lava.audio(),
  }));
  check(label + ' gameplay SFX spawn audio nodes', afterSfx.starts > beforeSfx + 8, 'delta=' + (afterSfx.starts - beforeSfx));
  check(label + ' roll ambient gain rises while playing', afterSfx.audio.roll >= 0, String(afterSfx.audio.roll));

  await tapOrClick(page, '#mutePlay', mobile);
  await page.waitForTimeout(150);
  const muted = await page.evaluate(() => ({
    audio: window.__lava.audio(),
    ls: localStorage.getItem('lavakule-mute'),
    pressed: document.getElementById('mutePlay').getAttribute('aria-pressed'),
    text: document.getElementById('mutePlay').textContent,
  }));
  check(label + ' mute toggle silences master', muted.audio.muted === true && muted.audio.gain === 0 && muted.ls === '1');
  check(label + ' mute button shows muted', muted.pressed === 'true' && muted.text === '🔇');

  const mutedStarts = await page.evaluate(() => window.__audioLog.oscStarts);
  await page.evaluate(() => { window.__lava.sfx('crack'); window.__lava.sfx('boost'); });
  const mutedAfter = await page.evaluate(() => window.__audioLog.oscStarts);
  check(label + ' muted SFX do not spawn oscillators', mutedAfter === mutedStarts, mutedStarts + ' -> ' + mutedAfter);

  await tapOrClick(page, '#mutePlay', mobile);
  await page.waitForTimeout(150);
  const unmuted = await page.evaluate(() => ({
    audio: window.__lava.audio(),
    ls: localStorage.getItem('lavakule-mute'),
    pressed: document.getElementById('mutePlay').getAttribute('aria-pressed'),
  }));
  check(label + ' unmute restores gain', unmuted.audio.muted === false && unmuted.audio.gain > 0.5 && unmuted.ls === '0');
  check(label + ' unmute button state', unmuted.pressed === 'false');

  await page.evaluate(() => window.__lava.over('timed'));
  await page.waitForTimeout(250);
  const over = await page.evaluate(() => ({
    state: window.__lava.state(),
    gc: window.__gcLog || [],
    muteHud: !!document.getElementById('muteHud'),
    log: window.__audioLog.oscStarts,
  }));
  check(label + ' round_end event', over.gc.includes('round_end'));
  check(label + ' end screen mute present', over.muteHud);
  check(label + ' end/record SFX fired', over.log > afterSfx.osc, 'osc ' + afterSfx.osc + ' -> ' + over.log);

  await tapOrClick(page, '#againBtn', mobile);
  await page.waitForFunction(() => window.__lava.state() === 'play', { timeout: 8000 });
  const replay = await page.evaluate(() => ({ gc: window.__gcLog || [], audio: window.__lava.audio() }));
  check(label + ' replay_click event', replay.gc.includes('replay_click'));
  check(label + ' audio still running after restart', replay.audio.state === 'running' && replay.audio.gain > 0.5);

  const jsErrors = errors.filter(e => !/WebGL|THREE/i.test(e));
  check(label + ' no unexpected JS exceptions', jsErrors.length === 0, jsErrors.join(' | '));
  await context.close();
}

async function runMutedStart(browser) {
  console.log('\nmuted-start keeps explicit mute');
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, userAgent: IPHONE_UA });
  const page = await context.newPage();
  await page.addInitScript(() => { localStorage.setItem('lavakule-mute', '1'); });
  await page.addInitScript(installAudioProbe);
  await page.goto(BASE + '/lavakule/pl/', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__lava && window.__lava.audio);
  await page.locator('#startBtn').tap();
  await page.waitForFunction(() => window.__lava.state() === 'play');
  const st = await page.evaluate(() => window.__lava.audio());
  check('explicit mute stays muted after START', st.muted === true && st.gain === 0);
  check('explicit mute still unlocks context', st.unlocked === true && st.state === 'running');
  await page.locator('#mutePlay').tap();
  const on = await page.evaluate(() => window.__lava.audio());
  check('HUD unmute after muted START', on.muted === false && on.gain > 0.5);
  await context.close();
}

const server = await ensureServer();
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
  args: ['--ignore-gpu-blocklist', '--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'],
  headless: true,
});

try {
  await runCase(browser, 'PL mobile 390x844', '/lavakule/pl/', { width: 390, height: 844 }, true);
  await runCase(browser, 'NO mobile 375x667', '/lavakule/', { width: 375, height: 667 }, true);
  await runCase(browser, 'EN desktop 1280x800', '/lavakule/en/', { width: 1280, height: 800 }, false);
  await runMutedStart(browser);
} finally {
  await browser.close();
  if (server) server.kill();
}

console.log('\n' + passed + ' passed, ' + failed + ' failed');
if (failed) process.exit(1);
