const {chromium}=require('playwright-core')
;(async()=>{
const browser=await chromium.launch({channel:'msedge',chromiumSandbox:true})
try{
const p=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:.6})
p.on('pageerror',console.error)
p.on('console',m=>{if(m.type()==='error')console.error(m.text())})
p.on('response',r=>{if(!r.ok()) console.error(r.url())})
await p.goto('http://127.0.0.1:4187/')
for(const t of [0,.45,1.3,2,2.65,3,3.75,4.5,5.25,6,6.75,7.5,8,1.3,0]){
 // 정차 구간을 포함한 실제 스크롤 위치에서 장면을 확인한다.
 await p.evaluate(t => {
  const hold = Number(getComputedStyle(document.body).getPropertyValue('--station_hold'))
  const passed = [3, 4.5, 6].filter(stop => stop < t).length
  scrollTo(0, innerHeight * (t + hold * passed))
 }, t)
 await p.waitForTimeout(580)
 await p.screenshot({path:'tests/output/'+t+'.jpg'})
}
for(const [width,height] of [[1440,900],[390,844],[768,1024],[1280,720]]){
 await p.setViewportSize({width,height})
 await p.waitForTimeout(400)
 await p.locator('#home').click()
 await p.waitForTimeout(500)
 await p.screenshot({path:'tests/output/start'+width+'.jpg'})
 for(let i=1;i<5;i++){
  await p.locator(i===1?'#skip':'nav button:nth-child('+(i+1)+')').click()
  await p.waitForTimeout(550)
  await p.screenshot({path:'tests/output/'+width+'-'+i+'.jpg'})
  const buttons=p.locator(width/height>4/3?'.stage:visible .spot':'aside div:visible button')
  console.log(width,i,await buttons.count())
  for(let j=0;j<[0,5,3,3,2][i];j++){
   await buttons.nth(j).click({timeout:1800})
   await p.locator('dialog[open]').waitFor({timeout:1000})
   await p.keyboard.press('Escape')
   await p.waitForTimeout(450)
  }
 }
}
await p.emulateMedia({reducedMotion:'reduce'})
await p.reload()
await p.locator('nav button').nth(2).focus()
await p.keyboard.press('Enter')
await p.waitForTimeout(500)
await p.locator('.poster').first().focus()
await p.keyboard.press('Enter')
await p.waitForTimeout(500)
await p.screenshot({path:'tests/output/reduced.jpg'})
await p.keyboard.press('Escape')
console.log('closed',await p.locator('dialog[open]').count())
}finally{await browser.close()}
})()
