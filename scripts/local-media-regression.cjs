// Offline browser acceptance for the player's own album and map correction package.
// The generated test records never leave this isolated browser context.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url'),fs=require('node:fs');
(async()=>{
 const file=path.resolve(process.argv[2]||'play/index.html'),browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
  const page=await browser.newPage({viewport:{width:960,height:600},acceptDownloads:true}),errors=[],requests=[],checks=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
  await page.context().setOffline(true);page.setDefaultTimeout(120000);
  const click=id=>page.locator('#oa-'+id).click(),dialog=page.locator('dialog.oa-dialog[open]');
  const rejectNextDelete=()=>page.evaluate(()=>{const original=IDBObjectStore.prototype.delete;IDBObjectStore.prototype.delete=function(...args){IDBObjectStore.prototype.delete=original;throw new DOMException('QA simulated storage failure','InvalidStateError');};});
  await page.goto(pathToFileURL(file).href+'?lite=1');
  await click('tour');await click('tool-album');await page.locator('.oa-gallery button').first().waitFor();
  await click('shoot');await page.getByText('已存入本机相册',{exact:true}).waitFor();
  const ownPhoto=page.locator('.oa-gallery button').filter({hasText:'我的照片'});await ownPhoto.waitFor();checks.push('capture saved in local album');
  await ownPhoto.click();await dialog.locator('.oa-fullshot').waitFor();const jpegDownload=page.waitForEvent('download');await click('pic');const jpg=await jpegDownload;
  const imageBytes=fs.readFileSync(await jpg.path());assert.equal(imageBytes[0],0xff);assert.equal(imageBytes[1],0xd8);checks.push('downloaded actual JPEG');
  await rejectNextDelete();page.once('dialog',d=>d.accept());await click('erase');
  await dialog.getByText('删除失败，请重试。',{exact:true}).waitFor({timeout:12000});assert(await ownPhoto.count());
  page.once('dialog',d=>d.accept());await click('erase');await ownPhoto.waitFor({state:'detached'});checks.push('local photo deletion with failed-storage recovery');
  await click('close');await click('more');await click('fix');
  await dialog.waitFor();const canvas=dialog.locator('canvas');await page.waitForFunction(()=>document.querySelector('dialog.oa-dialog[open] canvas')?.width>300);
  await canvas.click();await dialog.locator('textarea').fill('QA package round-trip');
  // Attach the actual earlier game photo, not a remote photo or fabricated source.
  await dialog.locator('input[type=file]').setInputFiles({name:'qa-game-photo.jpg',mimeType:'image/jpeg',buffer:imageBytes});
  await dialog.locator('.oa-photos img').waitFor({state:'visible'});
  await dialog.locator('#oa-feedback-local').click();await dialog.getByText('已保存到本机',{exact:true}).waitFor();
  const jsonDownload=page.waitForEvent('download');await click('feedback-export');const pkg=await jsonDownload;
  const packageBytes=fs.readFileSync(await pkg.path()),report=JSON.parse(packageBytes.toString());assert.equal(report.note,'QA package round-trip');assert.equal(report.marks.length,1);assert.match(report.photo,/^data:image\/jpeg;base64,/);const {validReport}=await import('../src/overview/reports.mjs');assert(validReport(report));checks.push('marked correction with photo exported as valid JSON');
  await click('feedback-done');await click('stats');await click('list');await dialog.getByText('QA package round-trip',{exact:true}).waitFor();
  // Import the same package into the edit form and verify that it preserves the mark and photo.
  await dialog.locator('input[type=file]').setInputFiles({name:'qa-correction.json',mimeType:'application/json',buffer:packageBytes});
  await dialog.getByText('编辑纠错',{exact:true}).waitFor();assert.equal(await dialog.locator('textarea').inputValue(),report.note);await dialog.locator('.oa-photos img').waitFor({state:'visible'});
  await dialog.locator('textarea').fill('QA package edited');await click('feedback-local');await dialog.getByText('本机记录已更新',{exact:true}).waitFor();checks.push('reimport and edit saved');
  await click('feedback-done');await click('list');const row=dialog.locator('.oa-record').filter({hasText:'QA package edited'});await row.waitFor();assert.equal(await dialog.locator('.oa-record').count(),1);
  await rejectNextDelete();await row.getByText('删除',{exact:true}).click();await row.getByText('确认删除',{exact:true}).click();
  await dialog.getByText('删除失败，请重试。',{exact:true}).waitFor({timeout:12000});assert(await row.count());
  await row.getByText('确认删除',{exact:true}).click();await dialog.getByText('这台设备还没有纠错记录').waitFor();checks.push('edited correction removed with no duplicate after failed-storage recovery');
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);const proof={checks,jpegBytes:imageBytes.length,packageBytes:packageBytes.length,errors,requests};console.log(JSON.stringify(proof,null,2));if(process.env.PROOF)fs.writeFileSync(process.env.PROOF,JSON.stringify(proof,null,2)+'\n');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
