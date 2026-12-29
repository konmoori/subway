const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',chromiumSandbox:true})
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:.5})
  page.on('pageerror',console.error)
  await page.goto('http://127.0.0.1:4187/')
  for(const width of [1280,390]){
   await page.setViewportSize({width,height:width===390?844:720})
   await page.waitForTimeout(400)
   let previous=0,lastWidth=0
   for(const t of [1.92,2.15,2.32,2.44,2.65,3,2.32,1.92]){
    await page.evaluate(t=>scrollTo(0,t*innerHeight),t)
    await page.waitForTimeout(600)
    const [outer,opening,inside,white,cabin]=await page.evaluate(()=>[
     ...['train','opening','inside'].map(id=>document.getElementById(id).getBoundingClientRect().width),
     ...['white','cabin'].map(id=>Number(getComputedStyle(document.getElementById(id)).opacity))
    ])
    console.log(width,t,outer.toFixed(1),opening.toFixed(1),inside.toFixed(1),white,cabin)
    assert(Math.abs(inside-opening)<.1)
    if(t>previous&&t<2.65)assert(inside>lastWidth)
    if(t===2.65)assert(white>.99)
    if(t===3)assert(cabin===1&&white===0)
    lastWidth=inside
    previous=t
    await page.screenshot({path:'tests/output/boarding-'+width+'-'+t+'.jpg'})
   }
  }
 }finally{await browser.close()}
})()
