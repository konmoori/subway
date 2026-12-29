const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',chromiumSandbox:true})
 try{
  const page=await browser.newPage()
  const fonts=[]
  page.on('response',r=>{if(r.url().endsWith('.woff2'))fonts.push([r.status(),r.headers()['content-type']])})
  await page.goto('http://127.0.0.1:4187/')
  await page.evaluate(()=>document.fonts.ready)
  assert.deepEqual(fonts,[[200,'font/woff2']])
  const session=await page.context().newCDPSession(page)
  await session.send('DOM.enable')
  await session.send('CSS.enable')
  const {root}=await session.send('DOM.getDocument')
  for(const [selector,name] of [['nav button','Pretendard'],['#board','Pretendard'],['.name','Pretendard'],['h1','Georgia'],['#home','Georgia']]){
   const {nodeId}=await session.send('DOM.querySelector',{nodeId:root.nodeId,selector})
   const {fonts}=await session.send('CSS.getPlatformFontsForNode',{nodeId})
   console.log(selector,fonts.map(f=>f.familyName))
   assert(fonts.some(f=>f.familyName.includes(name)&&f.glyphCount>0))
  }
 }finally{await browser.close()}
})()
