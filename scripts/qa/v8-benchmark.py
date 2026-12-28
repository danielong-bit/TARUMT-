"""Run with Python Playwright and a packed TAR_QA=1 build, passing its path.
Use the same Chromium executable and host for both revisions. The forced
readback measures synchronous rendering cost, not mobile display FPS.
"""
import json
import os
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright

sample = """async () => {
 const renderer=__audit.renderer, gl=renderer.getContext(), frames=[], pixel=new Uint8Array(4);
 for(let i=0;i<14;i++){
  const start=performance.now();
  __campus.step(40);
  gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
  frames.push([Math.round(performance.now()-start),renderer.info.render.calls,renderer.info.render.triangles]);
  await new Promise(done=>setTimeout(done,10));
 }
 const heap=performance.memory.usedJSHeapSize,life=__campus.state().campusLife;
 return {frames,heap,models:life.modelsReady,errors:life.modelErrors};
}"""

with sync_playwright() as pw, TemporaryDirectory() as temp:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'), args=[
        '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--enable-precise-memory-info'])
    for mode in ['smooth','quality']:
        page = browser.new_page(viewport={'width':640,'height':360},has_touch=True)
        page.on('pageerror', lambda error: print(error,file=sys.stderr))
        # QA normally bypasses the graphics selector. Supply the launcher's
        # profile in a temporary copy without changing the release.
        html = Path(sys.argv[1]).read_text()
        assert 'resolve(null);return;' in html
        path = Path(temp,'probe.html')
        path.write_text(html.replace('resolve(null);return;', "resolve({profile:'"+mode+"'});return;",1))
        page.add_init_script("localStorage.setItem('tarumt.walk.view.v1','third')")
        page.goto(path.as_uri()+'?qa&stills&autostart=1',timeout=180000)
        page.wait_for_function('!!window.__campus',timeout=180000)
        ready = page.evaluate('performance.now()')
        page.wait_for_timeout(4000)
        page.keyboard.down('w')
        print(json.dumps(dict(profile=mode,readyMs=ready,**page.evaluate(sample))),flush=True)
        page.close()
    browser.close()
