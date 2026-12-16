// Optional: CHROMIUM_PATH=/path/to/chromium node test/cinematic-browser.cjs
// Pure black metal backstop, no environment. The right half of the eye rays
// run under a roof, the left half are directly sunlit. No image assets needed.
const {chromium} = require('playwright');
const {readFileSync} = require('node:fs');
const {join, dirname} = require('node:path');
const assert = require('node:assert/strict');
const three = dirname(require.resolve('three'));

async function main() {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined,
    args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--single-process','--no-zygote']});
  try {
    const page = await browser.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    const modules = new Map([
      ['/three.module.js', join(three, 'three.module.js')],
      ['/three.core.js', join(three, 'three.core.js')],
      ['/cinematic.mjs', join(__dirname, '../src/cinematic.mjs')]
    ]);
    // Requests are fulfilled from the local checkout. Nothing leaves the test.
    await page.route('**/*', route => {
      const path = new URL(route.request().url()).pathname;
      if (path === '/') return route.fulfill({contentType:'text/html', body:'<!doctype html><meta charset="utf-8">'});
      if (!modules.has(path)) return route.abort();
      return route.fulfill({contentType:'text/javascript', body:readFileSync(modules.get(path))});
    });
    await page.goto('https://campus.invalid/');
    const result = await page.evaluate(async () => {
      const T = await import('/three.module.js');
      const {createCinematic} = await import('/cinematic.mjs');
      const renderer = new T.WebGLRenderer({preserveDrawingBuffer:true});
      renderer.setSize(192, 96);
      renderer.toneMapping = T.ACESFilmicToneMapping;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = T.PCFShadowMap;
      const scene = new T.Scene(), camera = new T.PerspectiveCamera(46,2,.065,100);
      camera.position.set(0,1.68,10);
      const sun = new T.DirectionalLight(0xffffff, 2);
      sun.castShadow = true; sun.position.set(0, 54, 0);
      Object.assign(sun.shadow.camera, {left:-45,right:45,top:45,bottom:-45,near:1,far:100});
      sun.shadow.camera.updateProjectionMatrix();
      const black = new T.MeshStandardMaterial({color:0,metalness:1,roughness:1,side:T.DoubleSide});
      const wall = new T.Mesh(new T.PlaneGeometry(64,32), black);
      wall.position.z = -12; wall.receiveShadow = true;
      const roof = new T.Mesh(new T.BoxGeometry(30,.3,50), black);
      roof.position.set(15,9,0); roof.castShadow = true;
      scene.add(sun,sun.target,wall,roof);
      const gl = renderer.getContext();
      function read() {
        renderer.render(scene,camera);
        const sample = x => {
          const rgb = new Uint8Array(4);
          gl.readPixels(x,48,1,1, gl.RGBA, gl.UNSIGNED_BYTE, rgb);
          return Array.from(rgb).slice(0,3);
        };
        return [sample(54),sample(137)];
      }
      const baseline = read();
      const pass = createCinematic(T, {scene,sun});
      pass.update(1);
      const shaded = read(), repeated = read();
      roof.visible = false;
      const open = read();
      wall.position.z = 8;
      const near = read();
      wall.position.z = -12; roof.visible = true;
      pass.dispose();
      const restored = read();
      const fastPass = createCinematic(T, {scene,sun,samples:8});
      fastPass.update(1);
      const fast = read();
      fastPass.dispose();
      const fallback = createCinematic(T, {scene,sun,lite:true});
      fallback.update(1);
      const lite = read();
      fallback.update(0);
      const dryLite = read();
      const err = gl.getError();
      renderer.dispose();
      return {baseline,shaded,repeated,open,near,restored,fast,lite,dryLite,err};
    });
    assert.deepEqual(errors, []);
    assert.equal(result.err, 0);
    const {baseline,shaded,repeated,open,near,restored,fast,lite,dryLite} = result;
    assert.deepEqual(baseline, [[0,0,0],[0,0,0]]);
    assert.ok(shaded[0][0] > shaded[1][0] + 12, 'roof must obstruct direct shafts');
    assert.ok(shaded[0][0] > shaded[0][2] + 8, 'lit air should skew warm');
    assert.ok(Math.abs(open[0][0] - open[1][0]) < 4, 'removing the roof should open both sides');
    assert.ok(near[0][0] < open[0][0] / 2, 'the near wall must terminate integration');
    assert.deepEqual(shaded, repeated);
    assert.deepEqual(restored, baseline);
    assert.ok(fast[0][0] > fast[1][0] + 12, '8-sample export must preserve shadow contrast');
    assert.deepEqual(dryLite, baseline);
    assert.deepEqual(lite[0],lite[1]);
    assert.ok(lite[0][0] > 0);
    console.log(JSON.stringify(result));
  } finally { await browser.close(); }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
