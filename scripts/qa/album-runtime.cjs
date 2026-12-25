// Actual production public pack; fresh browser storage, no real user photos.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const [file,out]=process.argv.slice(2),fixed=process.env.ALBUM_EXPECT==='fixed',r={sha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),fixed,checks:[],errors:[]};
(async()=>{const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce',acceptDownloads:true});await page.context().setOffline(true);page.setDefaultTimeout(240000);page.on('pageerror',e=>r.errors.push(e.message));
 const readyMap=()=>page.waitForFunction(()=>!document.getElementById('loading-view')?.open&&!document.getElementById('campus-portal')?.hidden&&!document.querySelector('.oa-curtain')&&document.getElementById('oa-start')?.getClientRects().length);
 const readyWalk=()=>page.waitForFunction(()=>document.getElementById('campus-portal').hidden&&!document.getElementById('oa-walk-tools').hidden&&!document.getElementById('pause').hidden&&!document.getElementById('loading-view').open&&!document.querySelector('.oa-curtain')&&!document.getElementById('world').classList.contains('preparing'));
 const check=(name,ok,value)=>{r.checks.push({name,ok:!!ok,value});console.log(name,ok,JSON.stringify(value));if(fixed)assert(ok,name);};
 const click=id=>page.locator('#'+id).click();
 const gallery=page.locator('#oa-panel[data-section="album"] .oa-gallery');
 const local=()=>gallery.getByRole('button',{name:'My photo',exact:true});
 const waitPhoto=()=>page.waitForFunction(()=>Array.from(document.querySelectorAll('#oa-panel .oa-gallery button')).some(b=>b.querySelector('span')?.textContent==='My photo'&&b.querySelector('img')?.complete&&b.querySelector('img').naturalWidth>0));
 // Read actual downloaded/image pixels, not raw game or QA state.
 const imageProof=()=>page.evaluate(()=>{const im=document.querySelector('dialog[open] .oa-fullshot');if(!im?.complete||!im.naturalWidth)return null;const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d');x.drawImage(im,0,0,32,32);const data=x.getImageData(0,0,32,32).data;const colors=new Set();let bright=0;for(let i=0;i<data.length;i+=4){colors.add([data[i]>>3,data[i+1]>>3,data[i+2]>>3].join(','));bright+=data[i]+data[i+1]+data[i+2];}return {width:im.naturalWidth,height:im.naturalHeight,colors:colors.size,brightness:bright/(32*32*3)};});
 await page.goto(pathToFileURL(path.resolve(file)).href+'?lite=1',{waitUntil:'commit'});await readyMap();
 await click('oa-more');const moreAlbum=page.locator('#oa-panel[data-section="more"]').getByRole('button',{name:'Campus album',exact:true});const direct=await moreAlbum.count()===1;
 check('Direct Campus album entry in More',direct,{direct});
 await click('oa-close');await click('oa-start');await readyWalk();
 await click('oa-shoot-walk');await page.waitForFunction(()=>!document.getElementById('oa-shoot-walk').disabled&&!document.getElementById('oa-shoot-walk').hasAttribute('aria-busy'));
 await click('oa-back');await readyMap();await click('oa-more');
 if(direct){await moreAlbum.focus();await page.keyboard.press('Enter');await gallery.waitFor();const focus=await page.evaluate(()=>({focus:document.activeElement?.id,inside:!!document.activeElement?.closest('#oa-panel[data-section="album"]')}));check('Keyboard album entry hands focus to visible album',focus.inside,focus);}
 else {await click('oa-story');await click('oa-story-route');await page.locator('#oa-panel[data-section="nav"]').waitFor();await click('oa-tool-album');await gallery.waitFor();check('Keyboard album entry hands focus to visible album',false,{fallback:'story route then tools dock'});}
 await waitPhoto();check('Walk capture actually saved to local gallery',await local().count()===1,{count:await local().count()});
 await local().first().click();await page.locator('dialog[open] .oa-fullshot').waitFor();await page.waitForFunction(()=>document.querySelector('dialog[open] .oa-fullshot')?.complete&&document.querySelector('dialog[open] .oa-fullshot')?.naturalWidth>0);
 const pixels=await imageProof();check('Actual walking screenshot is nonblank',pixels&&pixels.width>50&&pixels.height>50&&pixels.colors>30&&pixels.brightness>10,pixels);
 const downloadPromise=page.waitForEvent('download');await page.locator('dialog[open] #oa-pic').click();const download=await downloadPromise;const p=await download.path();const bytes=fs.statSync(p).size;check('Local walking photo downloads as JPEG',bytes>3000&&download.suggestedFilename().endsWith('.jpg'),{bytes,name:download.suggestedFilename()});
 page.once('dialog',d=>d.accept());await page.locator('dialog[open] #oa-erase').click();await page.waitForFunction(()=>!document.querySelector('dialog[open] .oa-fullshot')&&Array.from(document.querySelectorAll('#oa-panel .oa-gallery button')).every(b=>b.querySelector('span')?.textContent!=='My photo'));
 check('Delete removes only test local photo',await local().count()===0,{count:await local().count()});
 await click('oa-shoot');await waitPhoto();check('Map capture saved as independent local photo',await local().count()===1,{count:await local().count()});
 await local().first().click();await page.waitForFunction(()=>document.querySelector('dialog[open] .oa-fullshot')?.complete&&document.querySelector('dialog[open] .oa-fullshot')?.naturalWidth>0);const mp=await imageProof();check('Actual map screenshot is nonblank',mp&&mp.colors>30&&mp.brightness>10,mp);
 page.once('dialog',d=>d.accept());await page.locator('dialog[open] #oa-erase').click();await page.waitForFunction(()=>!document.querySelector('dialog[open] .oa-fullshot')&&Array.from(document.querySelectorAll('#oa-panel .oa-gallery button')).every(b=>b.querySelector('span')?.textContent!=='My photo'));
 assert.deepEqual(r.errors,[]);r.pass=r.checks.every(c=>c.ok);
}catch(e){r.failure=e.stack;r.pass=false;console.error(e.message);process.exitCode=1;}finally{fs.writeFileSync(out,JSON.stringify(r,null,2)+'\n');await browser.close();}})().catch(e=>{console.error(e);process.exitCode=2});
