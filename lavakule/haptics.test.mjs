/* Lavakule mobile haptics + iPhone danger feedback.
   Run: node lavakule/haptics.test.mjs
   Needs Playwright + Chromium and a static server at BASE (default http://127.0.0.1:8765). */
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

async function loadChromium() {
  const tries = [
    'playwright',
    '/tmp/lk-haptics/node_modules/playwright/index.js',
    '/tmp/lk-haptics/node_modules/playwright/index.mjs',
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
    const require = createRequire('/tmp/lk-haptics/package.json');
    return require('playwright').chromium;
  } catch (e) {
    throw new Error('Playwright is required to run lavakule/haptics.test.mjs');
  }
}
const chromium = await loadChromium();

const BASE = process.env.LAVAKULE_BASE || 'http://127.0.0.1:8765';
const ROOT = new URL('..', import.meta.url).pathname;
const IPHONE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const ANDROID_UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36';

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

function installVibrateProbe() {
  window.__vibLog = [];
  const fake = function (pattern) {
    window.__vibLog.push({ t: performance.now(), p: pattern });
    return true;
  };
  try {
    Object.defineProperty(navigator, 'vibrate', { configurable: true, writable: true, value: fake });
  } catch (e) {
    navigator.vibrate = fake;
  }
}

function installNoVibrate() {
  try {
    Object.defineProperty(navigator, 'vibrate', { configurable: true, writable: true, value: undefined });
  } catch (e) {
    try { delete navigator.vibrate; } catch (e2) {}
  }
}

function samePattern(a, b) {
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((n, i) => n === b[i]);
  return a === b;
}

function hasPattern(log, pattern) {
  return log.some(e => samePattern(e.p, pattern));
}

async function openGame(browser, path, viewport, mobile, opts = {}) {
  const context = await browser.newContext({
    viewport,
    isMobile: !!mobile,
    hasTouch: !!mobile,
    userAgent: mobile ? (opts.ua || ANDROID_UA) : undefined,
    reducedMotion: opts.reducedMotion ? 'reduce' : 'no-preference',
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  if (opts.noVibrate) await page.addInitScript(installNoVibrate);
  else await page.addInitScript(installVibrateProbe);
  if (opts.mute) await page.addInitScript(() => { localStorage.setItem('lavakule-mute', '1'); });
  if (opts.hapticsOff) await page.addInitScript(() => { localStorage.setItem('lavakule-haptics', '0'); });
  await page.goto(BASE + path, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__lava && typeof window.__lava.haptics === 'function', { timeout: 20000 });
  return { context, page, errors };
}

async function tapOrClick(page, sel, mobile) {
  if (mobile) await page.locator(sel).tap();
  else await page.locator(sel).click();
}

async function startPlay(page, mobile) {
  await tapOrClick(page, '#startBtn', mobile);
  await page.waitForFunction(() => window.__lava.state() === 'play', { timeout: 8000 });
}

function vibLog(page) {
  return page.evaluate(() => window.__vibLog || []);
}

async function rideEdge(page, ms) {
  await page.evaluate(() => window.__lava.holdEdge(true));
  await page.waitForTimeout(ms);
  await page.evaluate(() => window.__lava.holdEdge(false));
}

async function runMobileAndroid(browser) {
  const label = 'PL Android mobile 390x844';
  console.log('\n' + label);
  const { context, page, errors } = await openGame(browser, '/lavakule/pl/', { width: 390, height: 844 }, true);
  const boot = await page.evaluate(() => ({
    h: window.__lava.haptics(),
    start: !!document.getElementById('startBtn'),
    hap: !!document.getElementById('hapBtn'),
    mutePlay: !!document.getElementById('mutePlay'),
    palette: getComputedStyle(document.documentElement).getPropertyValue('--boost').trim(),
    trap: getComputedStyle(document.documentElement).getPropertyValue('--trap').trim(),
    cp: getComputedStyle(document.documentElement).getPropertyValue('--cp').trim(),
  }));
  check(label + ' mobile/touch detected', boot.h.mobile === true);
  check(label + ' haptics default on', boot.h.on === true);
  check(label + ' START present', boot.start);
  check(label + ' settings haptics toggle present', boot.hap);
  check(label + ' HUD mute present', boot.mutePlay);
  check(label + ' palette boost/trap/cp', boot.palette === '#00E5B8' && boot.trap === '#D946EF' && boot.cp === '#38BDF8', JSON.stringify(boot));

  await startPlay(page, true);
  await page.evaluate(() => { window.__vibLog = []; });
  await rideEdge(page, 1100);
  const edge = await vibLog(page);
  const edgePulses = edge.filter(e => e.p === 12);
  check(label + ' edge riding calls vibrate(12)', edgePulses.length >= 2, JSON.stringify(edge));
  if (edgePulses.length >= 2) {
    const gaps = [];
    for (let i = 1; i < edgePulses.length; i++) gaps.push(edgePulses[i].t - edgePulses[i - 1].t);
    check(label + ' edge pulses throttled ~220-300ms', gaps.every(g => g >= 200), 'gaps=' + gaps.map(g => g.toFixed(0)).join(','));
    check(label + ' edge does not buzz continuously', edgePulses.length <= 8, 'count=' + edgePulses.length);
  } else {
    check(label + ' edge pulses throttled ~220-300ms', false, 'not enough pulses');
    check(label + ' edge does not buzz continuously', false, 'not enough pulses');
  }
  await page.evaluate(() => window.__lava.holdEdge(true));
  let shook = false, maxAmp = 0;
  for (let i = 0; i < 10; i++) {
    const fb = await page.evaluate(() => window.__lava.haptics());
    maxAmp = Math.max(maxAmp, Math.abs(fb.microX), Math.abs(fb.microY), fb.microAmp || 0);
    if (fb.transform || Math.abs(fb.microX) > 0.05 || Math.abs(fb.microY) > 0.05) shook = true;
    await page.waitForTimeout(30);
  }
  await page.evaluate(() => window.__lava.holdEdge(false));
  check(label + ' edge micro-shake fires', shook, 'maxAmp=' + maxAmp);
  check(label + ' edge micro-shake stays subtle', maxAmp <= 2.05, 'maxAmp=' + maxAmp);

  await page.evaluate(() => { window.__vibLog = []; window.__lava.holdEdge(false); window.__lava.warp(40, 0); });
  const boostS = await page.evaluate(() => window.__lava.findFeat(4, 8));
  check(label + ' boost pad exists', boostS >= 0, String(boostS));
  if (boostS >= 0) {
    await page.evaluate((s) => window.__lava.warp(s + 0.2, 0), boostS);
    await page.waitForTimeout(250);
    const boostLog = await vibLog(page);
    check(label + ' boost pulse 18', hasPattern(boostLog, 18), JSON.stringify(boostLog));
  }

  await page.evaluate(() => { window.__vibLog = []; window.__lava.warp(298.6, 0); });
  await page.waitForFunction(() => window.__lava.pos() && window.__lava.pos().s >= 300, { timeout: 4000 });
  await page.waitForTimeout(80);
  const cpLog = await vibLog(page);
  check(label + ' 300 m checkpoint double pulse', hasPattern(cpLog, [20, 40, 30]), JSON.stringify(cpLog));

  await page.evaluate(() => { window.__vibLog = []; });
  const crackS = await page.evaluate(() => window.__lava.findFeat(5, 700));
  check(label + ' fragile tile exists', crackS >= 0, String(crackS));
  if (crackS >= 0) {
    await page.evaluate((s) => { window.__lava.setRescue(0); window.__lava.warp(s + 0.3, 0); }, crackS);
    await page.waitForTimeout(400);
    const crackLog = await vibLog(page);
    check(label + ' fragile tile double pulse', hasPattern(crackLog, [15, 25, 15]), JSON.stringify(crackLog));
  }

  await page.evaluate(() => {
    window.__vibLog = [];
    window.__lava.setRescue(0);
    const p = window.__lava.pos();
    window.__lava.warp(Math.max(140, p.s), 0);
    window.__lavaDebug = window.__lavaDebug || {};
    window.__lavaDebug.holdX = (p.halfW || 3) + 1.6;
  });
  await page.waitForTimeout(1200);
  const fallLog = await vibLog(page);
  const over = await page.evaluate(() => ({ state: window.__lava.state(), pos: window.__lava.pos(), gc: window.__gcLog || [] }));
  check(label + ' lava fall / round end impact pulse', hasPattern(fallLog, [35, 30, 55]), JSON.stringify({ fallLog, over }));
  if (over.state !== 'over') {
    await page.evaluate(() => window.__lava.over('fell'));
    await page.waitForTimeout(200);
  }
  const end = await page.evaluate(() => ({ state: window.__lava.state(), gc: window.__gcLog || [], hapHud: !!document.getElementById('hapHud') }));
  check(label + ' round_end event intact', end.gc.includes('round_end'));
  check(label + ' cta_play_click intact', end.gc.includes('cta_play_click'));
  check(label + ' game_start intact', end.gc.includes('game_start'));
  check(label + ' end haptics toggle present', end.hapHud);

  const jsErrors = errors.filter(e => !/WebGL|THREE|GoatCounter|goatcounter|Failed to load resource/i.test(e));
  check(label + ' no unexpected JS exceptions', jsErrors.length === 0, jsErrors.join(' | '));
  await context.close();
}

async function runToggleOff(browser) {
  const label = 'NO mobile haptics toggle off';
  console.log('\n' + label);
  const { context, page, errors } = await openGame(browser, '/lavakule/', { width: 375, height: 667 }, true);
  await startPlay(page, true);
  await tapOrClick(page, '#pauseBtn', true);
  await page.waitForTimeout(120);
  await tapOrClick(page, '#hapBtn', true);
  const off = await page.evaluate(() => ({
    h: window.__lava.haptics(),
    ls: localStorage.getItem('lavakule-haptics'),
    pressed: document.getElementById('hapBtn').getAttribute('aria-pressed'),
  }));
  check(label + ' toggle persists off', off.h.on === false && off.ls === '0' && off.pressed === 'false', JSON.stringify(off));
  await tapOrClick(page, '#resumeBtn', true);
  await page.waitForFunction(() => window.__lava.state() === 'play');
  await page.evaluate(() => { window.__vibLog = []; });
  await rideEdge(page, 800);
  const boostS = await page.evaluate(() => window.__lava.findFeat(4, 8));
  if (boostS >= 0) await page.evaluate((s) => window.__lava.warp(s + 0.2, 0), boostS);
  await page.waitForTimeout(250);
  await page.evaluate(() => window.__lava.over('timed'));
  await page.waitForTimeout(200);
  const log = await vibLog(page);
  const gameplay = log.filter(e => !(e.p === 0));
  check(label + ' disabled toggle stops vibrations', gameplay.length === 0, JSON.stringify(log));
  const jsErrors = errors.filter(e => !/WebGL|THREE|GoatCounter|goatcounter|Failed to load resource/i.test(e));
  check(label + ' no unexpected JS exceptions', jsErrors.length === 0, jsErrors.join(' | '));
  await context.close();
}

async function runDesktop(browser) {
  const label = 'EN desktop 1280x800';
  console.log('\n' + label);
  const { context, page, errors } = await openGame(browser, '/lavakule/en/', { width: 1280, height: 800 }, false);
  const boot = await page.evaluate(() => window.__lava.haptics());
  check(label + ' desktop is not mobile/touch', boot.mobile === false, JSON.stringify(boot));
  await startPlay(page, false);
  await page.evaluate(() => { window.__vibLog = []; window.__lava.holdEdge(true); });
  await page.waitForTimeout(800);
  const boostS = await page.evaluate(() => window.__lava.findFeat(4, 8));
  if (boostS >= 0) await page.evaluate((s) => { window.__lava.holdEdge(false); window.__lava.warp(s + 0.2, 0); }, boostS);
  await page.waitForTimeout(200);
  await page.evaluate(() => window.__lava.warp(298.6, 0));
  await page.waitForTimeout(400);
  await page.evaluate(() => window.__lava.over('timed'));
  await page.waitForTimeout(200);
  const log = await vibLog(page);
  check(label + ' desktop never calls navigator.vibrate', log.length === 0, JSON.stringify(log));
  const layout = await page.evaluate(() => {
    const startHidden = document.getElementById('menu').hidden;
    const over = document.getElementById('over');
    const mute = document.getElementById('muteHud');
    return {
      overVisible: over && !over.hidden,
      muteHud: !!mute,
      padHidden: getComputedStyle(document.querySelector('.pad')).display === 'none',
      startWasPlay: startHidden,
    };
  });
  check(label + ' desktop end screen visible', layout.overVisible);
  check(label + ' desktop pad hidden', layout.padHidden);
  const jsErrors = errors.filter(e => !/WebGL|THREE|GoatCounter|goatcounter|Failed to load resource/i.test(e));
  check(label + ' no unexpected JS exceptions', jsErrors.length === 0, jsErrors.join(' | '));
  await context.close();
}

async function runReducedMotion(browser) {
  const label = 'PL mobile prefers-reduced-motion';
  console.log('\n' + label);
  const { context, page, errors } = await openGame(browser, '/lavakule/pl/', { width: 390, height: 844 }, true, { reducedMotion: true });
  const boot = await page.evaluate(() => window.__lava.haptics());
  check(label + ' reduced motion reported', boot.reduced === true);
  await startPlay(page, true);
  await rideEdge(page, 500);
  const samples = [];
  for (let i = 0; i < 6; i++) {
    samples.push(await page.evaluate(() => window.__lava.haptics()));
    await page.waitForTimeout(40);
  }
  const shook = samples.some(s => s.transform || Math.abs(s.microX) > 0.01 || Math.abs(s.microY) > 0.01 || s.microAmp > 0);
  check(label + ' reduced motion suppresses micro-shake', !shook, JSON.stringify(samples));
  const log = await vibLog(page);
  check(label + ' reduced motion still allows vibrate', log.some(e => e.p === 12), JSON.stringify(log));
  const jsErrors = errors.filter(e => !/WebGL|THREE|GoatCounter|goatcounter|Failed to load resource/i.test(e));
  check(label + ' no unexpected JS exceptions', jsErrors.length === 0, jsErrors.join(' | '));
  await context.close();
}

async function runIphoneNoVibrate(browser) {
  const label = 'PL iPhone no navigator.vibrate';
  console.log('\n' + label);
  const { context, page, errors } = await openGame(browser, '/lavakule/pl/', { width: 390, height: 844 }, true, { ua: IPHONE_UA, noVibrate: true });
  const boot = await page.evaluate(() => ({
    h: window.__lava.haptics(),
    vibrateType: typeof navigator.vibrate,
  }));
  check(label + ' vibrate API absent or inert', boot.vibrateType !== 'function' || boot.h.vibrate === false, JSON.stringify(boot));
  await startPlay(page, true);
  await rideEdge(page, 500);
  const fb = await page.evaluate(() => window.__lava.haptics());
  check(label + ' iPhone still gets mobile feedback path', fb.mobile === true && fb.on === true);
  const jsErrors = errors.filter(e => !/WebGL|THREE|GoatCounter|goatcounter|Failed to load resource/i.test(e));
  check(label + ' unsupported vibrate never throws', jsErrors.length === 0, jsErrors.join(' | '));
  await context.close();
}

async function runMutedWarn(browser) {
  const label = 'PL mobile muted edge tick';
  console.log('\n' + label);
  const { context, page, errors } = await openGame(browser, '/lavakule/pl/', { width: 390, height: 844 }, true, { mute: true });
  await startPlay(page, true);
  const before = await page.evaluate(() => window.__lava.audio());
  check(label + ' stays muted', before.muted === true && before.gain === 0);
  await rideEdge(page, 600);
  const log = await vibLog(page);
  check(label + ' muted still vibrates on edge', log.some(e => e.p === 12), JSON.stringify(log));
  const jsErrors = errors.filter(e => !/WebGL|THREE|GoatCounter|goatcounter|Failed to load resource/i.test(e));
  check(label + ' no unexpected JS exceptions', jsErrors.length === 0, jsErrors.join(' | '));
  await context.close();
}

async function runLayouts(browser) {
  console.log('\nlayout smoke');
  for (const [label, path, viewport, mobile] of [
    ['PL mobile start', '/lavakule/pl/', { width: 390, height: 844 }, true],
    ['NO mobile start', '/lavakule/', { width: 375, height: 667 }, true],
    ['EN desktop start', '/lavakule/en/', { width: 1280, height: 800 }, false],
  ]) {
    const { context, page, errors } = await openGame(browser, path, viewport, mobile);
    const ui = await page.evaluate(() => {
      const start = document.getElementById('startBtn');
      const r = start.getBoundingClientRect();
      return {
        startVisible: r.width > 40 && r.height > 40,
        daily: !!document.getElementById('dailyBtn'),
        practice: !!document.getElementById('practiceBtn'),
        shopOnStart: !!document.querySelector('#menu #shopBtn'),
      };
    });
    check(label + ' START visible', ui.startVisible);
    check(label + ' mode toggle present', ui.daily && ui.practice);
    check(label + ' shop stays off first screen', ui.shopOnStart === false);
    await startPlay(page, mobile);
    const play = await page.evaluate(() => {
      const mute = document.getElementById('mutePlay').getBoundingClientRect();
      return { hud: !document.getElementById('hud').hidden, mute: mute.width >= 44 && mute.height >= 44 };
    });
    check(label + ' play HUD + mute', play.hud && play.mute);
    const jsErrors = errors.filter(e => !/WebGL|THREE|GoatCounter|goatcounter|Failed to load resource/i.test(e));
    check(label + ' no unexpected JS exceptions', jsErrors.length === 0, jsErrors.join(' | '));
    await context.close();
  }
}

const server = await ensureServer();
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
  args: ['--ignore-gpu-blocklist', '--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'],
  headless: true,
});

try {
  await runMobileAndroid(browser);
  await runToggleOff(browser);
  await runDesktop(browser);
  await runReducedMotion(browser);
  await runIphoneNoVibrate(browser);
  await runMutedWarn(browser);
  await runLayouts(browser);
} finally {
  await browser.close();
  if (server) server.kill();
}

console.log('\n' + passed + ' passed, ' + failed + ' failed');
if (failed) process.exit(1);
