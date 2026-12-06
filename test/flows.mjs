// Step 19: accessibility, sound and trusted-input flows over real CDP input. node test/flows.mjs [--headed]
// Real autoplay policy (launch default): a trusted key or click must unlock audio itself.
import { serve, launch } from './cdp.mjs';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const headed = process.argv.includes('--headed');
const srv = await serve('.'), br = await launch({ headed });
const URL_ = `${srv.origin}/index.html?debug`, MOBILE = { width: 375, height: 812, mobile: true, dpr: 2 };
let failed = 0, n = 0;

const fresh = async (o = {}) => { const p = await br.open(URL_, o); await sleep(900); return p; };
const until = async (p, expr, ms, what) => {
  for (const t0 = Date.now(); Date.now() - t0 < ms; await sleep(15)) if (await p.eval(expr)) return Date.now() - t0;
  throw new Error(`timeout ${ms} ms: ${what || expr}`);
};
const idle = (p, ms = 10000) => until(p, '__box.isIdle()', ms, 'idle');
const tab = async p => { // Tab needs vk 9 to move focus; cdp.key has no mapping for it
  const k = { key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 };
  await p.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...k }); await p.send('Input.dispatchKeyEvent', { type: 'keyUp', ...k });
};
const status = p => p.eval(`document.getElementById('status').textContent`);
const centre = p => p.eval(`(r => [r.x + r.width / 2, r.y + r.height / 2])(document.getElementById('switch').getBoundingClientRect())`);
const noErr = p => { if (p.errors.length) throw new Error('errors: ' + p.errors.join(' | ')); };
const eq = (a, b, what) => { if (a !== b) throw new Error(`${what}: got ${JSON.stringify(a)}, want ${JSON.stringify(b)}`); };
const pressed = p => p.eval(`document.getElementById('mute').getAttribute('aria-pressed')`);
async function ax(p, sel) {
  const { root } = await p.send('DOM.getDocument', { depth: 0 });
  const { nodeId } = await p.send('DOM.querySelector', { nodeId: root.nodeId, selector: sel });
  const { nodes } = await p.send('Accessibility.getPartialAXTree', { nodeId, fetchRelatives: false });
  const nd = nodes[0], prop = k => nd.properties.find(x => x.name === k)?.value.value;
  return { role: nd.role.value, name: nd.name.value, checked: prop('checked'), pressed: prop('pressed') };
}

const pages = [];
async function item(title, fn) {
  n++;
  const set = p => (pages.push(p), p);
  try { const note = await fn(set); console.log(`PASS ${n}. ${title}${note ? ' (' + note + ')' : ''}`); }
  catch (e) { failed++; console.log(`FAIL ${n}. ${title}: ${e.message}`); }
  finally { while (pages.length) await pages.pop().close(); }
}

try {
await item('Switch semantics (AX tree)', async set => {
  const p = set(await fresh());
  const s = await ax(p, '#switch'), m = await ax(p, '#mute');
  eq(s.role, 'switch', 'switch role'); eq(s.name, 'Switch', 'switch name'); eq(String(s.checked), 'false', 'switch checked');
  eq(m.name, 'Sound', 'mute name'); eq(String(m.pressed), 'true', 'mute pressed');
});

await item('Keyboard: Tab, outline, Space, Enter, audio unlock', async set => {
  const p = set(await fresh());
  await tab(p);
  eq(await p.eval('document.activeElement.id'), 'switch', 'focus after Tab');
  const o = await p.eval(`getComputedStyle(document.activeElement).outlineStyle + '|' + getComputedStyle(document.activeElement).outlineWidth`);
  if (o.startsWith('none') || o.endsWith('|0px')) throw new Error('no focus outline: ' + o);
  const ms = [];
  for (const k of ['Space', 'Enter']) {
    await p.key(k);
    ms.push(await until(p, `document.getElementById('switch').getAttribute('aria-checked') === 'true' && document.getElementById('status').textContent === 'Switch on'`, 100, k + ' -> Switch on'));
    if (k === 'Space') eq(await p.eval('__box.audio.state()'), 'running', 'audio state after first trusted key');
    await idle(p);
    eq(await status(p), 'The Box switched it off', 'final status after ' + k);
    await sleep(600);
  }
  noErr(p); return `Switch on after ${ms.join('/')} ms; audio running`;
});

await item('Mute: Space/Enter, gain, mid-Behavior, mute before first Flip', async set => {
  let p = set(await fresh());
  await tab(p); await p.key('Space'); await idle(p); // unlock audio via the Switch first
  await tab(p); eq(await p.eval('document.activeElement.id'), 'mute', 'focus on mute');
  await p.key('Space');
  await until(p, `document.getElementById('mute').getAttribute('aria-pressed') === 'false'`, 100, 'pressed false');
  await until(p, '__box.audio.masterGain() < 0.05', 100, 'gain < 0.05 after mute');
  await p.key('Enter');
  await until(p, `document.getElementById('mute').getAttribute('aria-pressed') === 'true'`, 200, 'pressed true');
  await until(p, '__box.audio.masterGain() > 0.85', 200, 'gain > 0.85 after unmute');
  await p.eval(`__box.play('tantrum')`); await sleep(300); // mute 300 ms into a Behavior
  await p.key('Space');
  await until(p, '__box.audio.masterGain() < 0.05', 100, 'gain < 0.05 mid-Behavior');
  noErr(p);
  await p.close(); pages.length = 0;
  p = set(await fresh()); // fresh page: mute first, then Flip
  await tab(p); await tab(p); eq(await p.eval('document.activeElement.id'), 'mute', 'focus on mute (fresh)');
  await p.key('Space'); eq(await pressed(p), 'false', 'muted before first Flip');
  const [x, y] = await centre(p); await p.click(x, y); await idle(p);
  await tab(p); await p.key('Space'); // the click focused the Switch; Tab to mute, unmuting later works
  eq(await pressed(p), 'true', 'unmuted later');
  noErr(p);
});

await item('Live-region pace (R6)', async set => {
  const p = set(await fresh());
  await p.eval(`window.__seen = []; new MutationObserver(() => __seen.push(document.getElementById('status').textContent)).observe(document.getElementById('status'), { childList: true, characterData: true, subtree: true })`);
  const [x, y] = await centre(p);
  for (let i = 0; i < 5; i++) { await p.click(x, y); await idle(p); await sleep(1200); }
  const seen = await p.eval('__seen'), c = t => seen.filter(s => s === t).length;
  eq(c('Switch on'), 5, 'Switch on count'); eq(c('The Box switched it off'), 5, 'switched-it-off count');
  await sleep(1500);
  for (let i = 0; i < 10; i++) { await p.click(x, y); await sleep(200); }
  await idle(p, 30000); await sleep(700);
  // Who switched it off last decides the text: the Visitor (last kind 'beaten') hears "Switch off", else the Box's line.
  const lastKind = await p.eval('__box.log.at(-1).kind');
  eq(await status(p), lastKind === 'beaten' ? 'Switch off' : 'The Box switched it off', `status after 10 Flips (last kind ${lastKind})`);
  // Deterministic tail: on, then off by the Visitor before the Arm gets there.
  await p.click(x, y); await sleep(30); await p.click(x, y);
  eq(await p.eval('__box.log.at(-1).kind'), 'beaten', 'second click kind');
  await idle(p, 30000); await sleep(700);
  eq(await status(p), 'Switch off', 'status after the Visitor beat the Box');
  noErr(p);
  return `last burst kind ${lastKind}`;
});

await item('Trusted burst: 30 clicks', async set => {
  const p = set(await fresh());
  const [x, y] = await centre(p); await p.click(x, y); // first click unlocks audio
  eq(await p.eval('__box.audio.state()'), 'running', 'audio running');
  for (let i = 0; i < 29; i++) { await p.click(x, y); await sleep(Math.random() * 150); }
  await idle(p, 30000); noErr(p);
  return `${await p.eval('__box.log.length')} log entries`;
});

await item('Autorepeat: hold Enter, 30 keydowns over 1 s', async set => {
  const p = set(await fresh());
  await tab(p);
  const t0 = Date.now();
  for (let i = 0; i < 30; i++) { await p.key('Enter'); await sleep(Math.max(0, (i + 1) * 1000 / 30 - (Date.now() - t0))); }
  await idle(p, 30000); noErr(p);
  return `${await p.eval('__box.log.length')} log entries`;
});

await item('Double tap on a phone: 2 Flips, no zoom', async set => {
  const p = set(await fresh(MOBILE));
  const [x, y] = await centre(p);
  await p.tap(x, y); await sleep(100); await p.tap(x, y);
  await sleep(300);
  eq(await p.eval('__box.log.length'), 2, 'log entries');
  eq(await p.eval('visualViewport.scale'), 1, 'visualViewport.scale');
  // headless Chrome never double-tap zooms, so the scale check alone cannot see a missing touch-action
  for (const id of ['switch', 'mute']) eq(await p.eval(`getComputedStyle(document.getElementById('${id}')).touchAction`), 'manipulation', `#${id} touch-action`);
  await idle(p, 30000); noErr(p);
});

await item('Hidden tab: freeze 3 s mid-Behavior, then resume', async set => {
  const p = set(await fresh());
  await p.eval(`__box.play('tantrum')`); await sleep(400);
  await p.send('Page.setWebLifecycleState', { state: 'frozen' });
  await sleep(3000);
  await p.send('Page.setWebLifecycleState', { state: 'active' });
  await p.send('Emulation.setFocusEmulationEnabled', { enabled: true }); // CDP leaves the page "hidden" after resume (rAF stays paused); this makes it visible, like the Visitor returning
  await idle(p, 30000); noErr(p);
});

await item('No visible text outside #status / .sr-only', async set => {
  const p = set(await fresh());
  const bad = await p.eval(`(() => { const out = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let t; t = w.nextNode();) if (t.nodeValue.trim() && !t.parentElement.closest('#status, .sr-only')) out.push(t.nodeValue.trim().slice(0, 40)); return out; })()`);
  eq(bad.length, 0, 'stray text nodes ' + JSON.stringify(bad));
});
} finally { await br.close(); await srv.close(); }
console.log(`Chrome ${headed ? 'headed' : 'headless'}, real autoplay policy; ${n - failed}/${n} items passed`);
process.exit(failed ? 1 : 0);
