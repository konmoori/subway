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
  assert.deepEqual(fonts,Array(2).fill([200,'font/woff2']))
  const session=await page.context().newCDPSession(page)
  await session.send('DOM.enable')
  await session.send('CSS.enable')
  const {root}=await session.send('DOM.getDocument')
  async function checkFonts(items) {
    for(const [selector,name] of items){
      const {nodeId}=await session.send('DOM.querySelector',{nodeId:root.nodeId,selector})
      const {fonts}=await session.send('CSS.getPlatformFontsForNode',{nodeId})
      console.log(selector,fonts.map(f=>f.familyName))
      assert(fonts.some(f=>f.isCustomFont && f.familyName.includes(name)&&f.glyphCount>0))
    }
  }
  await checkFonts([['nav button','Pretendard'],['#board','Pretendard'],['.name','Pretendard'],['h1','Source Serif'],['#home','Source Serif']])
  await page.locator('#skip').click()
  await page.locator('.girl').click()
  await page.evaluate(()=>document.fonts.ready)
  assert.deepEqual(fonts,Array(4).fill([200,'font/woff2']))
  await checkFonts([
    ['#ticketTitle','Maru'],
    ['.ticket_line','Cormorant'],
    ['.ticket_text','Pretendard']
  ])
 }finally{await browser.close()}
})()
