const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',chromiumSandbox:true})
 try{
  for(const mobile of [false,true]){
   const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},hasTouch:mobile,isMobile:mobile})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
   await page.goto('http://127.0.0.1:4187/')
   await page.locator('#skip').click()
   await page.waitForTimeout(600)
   await page.addStyleTag({content:'.dust,#cabin:before{animation-play-state:paused!important}'})
   const shot=name=>page.screenshot({path:'tests/output/'+(mobile?'touch-':'mouse-')+name+'.png'})
   const spots=page.locator('#cabin .spot')
   await page.locator('#cabin.layered').waitFor()
   assert.equal(await page.locator('#cabin .cutout').count(),5)
   await shot('idle')
   for(const kind of ['book','bag','girl','ad','ring']){
    const spot=page.locator('#cabin .'+kind)
    const label=await spot.getAttribute('aria-label')
    if(!mobile){
     await page.evaluate(()=>document.activeElement.blur())
     await spot.hover()
     await page.waitForTimeout(450)
     assert.notEqual(await page.locator('.part_'+kind).evaluate(el=>getComputedStyle(el).transform),'none')
     await shot('layer-'+kind)
     const box=await page.locator('.part_'+kind).boundingBox()
     const clip={x:box.x-12,y:Math.max(0,box.y-12),width:box.width+24,height:box.height+24}
     await page.screenshot({clip,path:'tests/output/edge-'+kind+'.png'})
     const bg=await spot.evaluate(el=>getComputedStyle(el).backgroundImage)
     console.log(kind,bg)
     if(process.argv.includes('--baseline'))continue
     assert.equal(bg,'none')
    }
    const check=async()=>{
     await page.locator('dialog[open]').waitFor({timeout:1500})
     if (kind === 'girl') {
       assert.equal(await page.locator('.ticket[open] h2').textContent(), '디자이너 지효경입니다.')
     } else if (kind === 'ring') {
       assert.equal(await page.locator('.cert_sign[open] h2').textContent(), label)
     } else {
       assert.equal(await page.locator('#detail').textContent(), label)
     }
     assert.equal(await spot.evaluate(el=>getComputedStyle(el).backgroundImage),'none')
     await page.keyboard.press('Escape')
     await page.waitForTimeout(550)
    }
    if(mobile)await spot.tap()
    else await spot.click()
    await check()
    await page.mouse.move(1,1)
    await spot.focus()
    await page.keyboard.press('Tab')
    await page.keyboard.press('Shift+Tab')
    assert(await spot.evaluate(el=>el.matches(':focus-visible')))
    await page.waitForTimeout(150)
    assert.notEqual(await page.locator('.part_'+kind).evaluate(el=>getComputedStyle(el).transform),'none')
    if(kind==='bag')await shot('focus-bag')
    await page.keyboard.press('Enter')
    await check()
    console.log(mobile?'touch':'desktop',kind,'OK')
   }
   assert.equal(await spots.count(),5)
   await page.emulateMedia({reducedMotion:'reduce'})
   await page.locator('#cabin .bag').focus()
   assert.equal(await page.locator('.part_bag').evaluate(el=>getComputedStyle(el).transform),'none')
   assert.deepEqual(errors,[])
   if(process.argv.includes('--baseline'))break
   await page.close()
  }
 }finally{await browser.close()}
})()
