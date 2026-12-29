const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const before=process.argv.includes('--before')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',chromiumSandbox:true})
 try{
 for(const mobile of before?[false]:[false,true]){
 const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1672,height:941},hasTouch:mobile,isMobile:mobile})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 await page.goto('http://127.0.0.1:4187/')
 await page.addStyleTag({content:'.dust{display:none}'})
 for(const [kind,index] of [['drawer',3],['mail',4]]){
  const button=page.locator('.spot.'+kind)
  const label=await button.getAttribute('aria-label')
  await page.locator('nav button').nth(index).click()
  await page.waitForTimeout(800)
  await page.mouse.move(1,1)
  const b=await button.boundingBox()
  const clip=mobile?undefined:{x:Math.max(0,b.x-58),y:b.y-70,width:b.width+116,height:b.height+140}
  const shot=state=>page.screenshot({clip,path:'tests/output/'+kind+'-'+(before?'old':mobile?'mobile':'new')+'-'+state+'.png'})
  await shot('idle')
  if(!before&&mobile){
   const part=page.locator('.part_'+kind)
   await part.screenshot({path:'tests/output/'+kind+'-mobile-detail.png'})
  }
  if(!mobile){
   await button.hover()
   await page.waitForTimeout(600)
   await shot('hover')
   console.log(kind,await button.evaluate(el=>getComputedStyle(el).backgroundImage))
  }
  if(before)continue
  const part=page.locator('.part_'+kind)
  const moving=async()=>assert.notEqual(await part.evaluate(el=>getComputedStyle(el).transform),'none')
  if(!mobile)await moving()
  const check=async()=>{
   await page.locator('dialog[open]').waitFor({timeout:1500})
   assert.equal(await page.locator('#detail').textContent(),label)
   assert.equal(await button.evaluate(el=>getComputedStyle(el).backgroundImage),'none')
   await page.keyboard.press('Escape')
   await page.waitForTimeout(600)
  }
  if(mobile)await button.tap()
  else await button.click()
  await check()
  await page.mouse.move(1,1)
  await button.focus()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Shift+Tab')
  assert(await button.evaluate(el=>el.matches(':focus-visible')))
  await page.waitForTimeout(600)
  await moving()
  await shot('focus')
  if(mobile)await part.screenshot({path:'tests/output/'+kind+'-mobile-active.png'})
  await page.keyboard.press('Enter')
  await check()
  await page.emulateMedia({reducedMotion:'reduce'})
  assert.equal(await part.evaluate(el=>getComputedStyle(el).transform),'none')
  await page.emulateMedia({reducedMotion:'no-preference'})
  console.log(kind,mobile?'touch':'mouse','OK')
 }
 assert.deepEqual(errors,[])
 await page.close()
 }
 }finally{await browser.close()}
})()
