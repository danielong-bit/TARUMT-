// Optional browser regression for a QA-only packed HTML. Requires Playwright
// and Chromium outside the game's intentionally minimal runtime dependencies.
// TAR_QA=1 npm run build && npm run pack
// CHROMIUM_PATH=/path/to/chromium PROOF_DIR=/tmp/pool-proof node scripts/pool-check.cjs release/TAR-UMT-The-Campus-After.html
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const packed = path.resolve(process.argv[2] || 'release/TAR-UMT-The-Campus-After.html');
const out = process.env.PROOF_DIR && path.resolve(process.env.PROOF_DIR);
const lite = process.env.LITE === '1';
const tier = lite ? 'lite' : 'full';
const viewport = { width: 1280, height: 720 };
const fixtures = name => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'test', name), 'utf8')).walks;
const poses = [
 ['main', 77.42, -81.77, .64, -.14, 0],
 ['learner', 55.75, -82.4, -.73, -.24, 0],
 ['parking', 46.8, -91, -Math.PI / 2, -.05, 0],
 ['after', 77.42, -81.77, .64, -.14, 1]
];
(async () => {
 const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader',
   '--enable-unsafe-swiftshader', '--disable-dev-shm-usage']
 });
 try {
  const page = await browser.newPage({ viewport });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', e => { if (e.type() === 'error') errors.push(e.text()); });
  page.on('request', r => { if (/^https?:/.test(r.url())) errors.push('Unexpected network request: ' + r.url()); });
  await page.context().setOffline(true);
  page.setDefaultTimeout(120000);
  await page.goto(pathToFileURL(packed).href + '?qa=1&stills=1&fast=1' + (lite ? '&lite=1' : ''));
  await page.waitForFunction(() => window.__campus?.still, null, { timeout: 180000 });
  if (out) fs.mkdirSync(out, { recursive: true });
  const routes = [
   ...fixtures('pool-walks.json'),
   ...fixtures('sports-ground.json').filter(r => r.id.startsWith('ua-')),
   { id: 'parking-around-north-wall', points: [[46.8, -91], [46.8, -104], [47.3, -115.6]] }
  ];
  const results = [];
  for (const era of [0, 1]) {
   const pass = await page.evaluate(({ era, routes }) => {
    const q = window.__campus;
    q.still(47.3, -115.6, -Math.PI / 2, 0, era, 1280, 720, 'ground');
    const routeErrors = [];
    for (const { id, points } of routes) {
     const [first] = points;
     if (!q.teleport(...first, 'ground')) { routeErrors.push({ id, error: 'blocked start' }); continue; }
     let max = 0, last = first;
     for (const [x, z] of [...points.slice(1), ...points.slice().reverse()]) {
      const count = Math.max(1, Math.ceil(Math.hypot(x - last[0], z - last[1]) / .08));
      for (let i = 0; i < count; i++) q.move((x - last[0]) / count, (z - last[1]) / count);
      const s = q.state();
      max = Math.max(max, Math.hypot(s.x - x, s.z - z));
      last = [x, z];
     }
     routeErrors.push({ id, max });
    }
    const sides = [];
    for (const [x, z, dx] of [[51.2, -91, 2], [53.2, -91, -2]]) {
     const placed = q.teleport(x, z, 'ground');
     for (let i = 0; i < 25; i++) q.move(dx / 25, 0);
     sides.push({ placed, started: x, ended: q.state().x });
    }
    return { era, routeErrors, sides,
     wetMain: q.teleport(70.04, -91.8, 'ground'),
     wetLearner: q.teleport(59.76, -86.77, 'ground') };
   }, { era, routes });
   assert(pass.routeErrors.every(r => r.max < .001), JSON.stringify(pass));
   assert(pass.sides.every(s => s.placed));
   assert(pass.sides[0].ended < 52.2 && pass.sides[1].ended > 52.2);
   assert(!pass.wetMain && !pass.wetLearner);
   results.push(pass);
  }
  const render = [];
  const shot = async (id, x, z, yaw, pitch, era) => {
   const stats = await page.evaluate(({ x, z, yaw, pitch, era }) => {
    const q = window.__campus;
    q.still(x, z, yaw, pitch, era, 1280, 720, 'ground');
    const s = q.state();
    return { x: s.x, z: s.z, y: s.y, calls: s.drawCalls, triangles: s.triangles, era: s.timeline };
   }, { x, z, yaw, pitch, era });
   if (out) await page.screenshot({ path: path.join(out, tier + '-' + id + '.png'), timeout: 120000 });
   render.push({ id, ...stats });
  };
  for (const pose of poses) {
   await shot(...pose);
   if (pose[0] === 'main') {
    // Same locked camera, era and settings; only the animation clock advances.
    await page.waitForTimeout(250);
    await shot('main-ripple', 77.42, -81.77, .64, -.14, 0);
   }
  }
  if (out) fs.writeFileSync(path.join(out, tier + '-results.json'), JSON.stringify({ results, render, errors }, null, 2));
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ tier, results, render }, null, 2));
 } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
