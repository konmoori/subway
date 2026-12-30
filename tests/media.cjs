const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',chromiumSandbox:true})
 try{
 const page=await browser.newPage({hasTouch:true,viewport:{width:390,height:844}})
 await page.goto('http://127.0.0.1:4187/')
 await page.locator('nav button').nth(3).tap()
 await page.waitForTimeout(600)
 await page.evaluate(async()=>{
  const {show}=await import('./js/viewer.js')
  show({name:'test',type:'test',images:[['img/platform.webp','a'],['img/train.webp','b']]},'test')
 })
 await page.getByText('다음 →').tap()
 assert.equal(await page.locator('dialog[open] img').getAttribute('alt'),'b')
 await page.locator("dialog[open]").getByLabel('닫기').tap()
 await page.waitForTimeout(200)
 const result=await page.evaluate(async()=>{
  const {show}=await import('./js/viewer.js')
  const canvas=document.createElement('canvas')
  const ctx=canvas.getContext('2d')
  const stream=canvas.captureStream(10)
  const recorder=new MediaRecorder(stream)
  const data=new Promise(resolve=>recorder.ondataavailable=e=>resolve(e.data))
  recorder.start()
  for(let i=0;i<10;i++){
   ctx.fillRect(i*10,0,10,20)
   await new Promise(resolve=>setTimeout(resolve,100))
  }
  recorder.stop()
  const url=URL.createObjectURL(await data)
  show({name:'test',type:'test',videos:[['a',url],['b',url]]},'test')
  const video=document.querySelector('video')
  const paused=video.paused
  await video.play()
  video.volume=.4
  video.pause()
  return [paused,video.controls,video.paused,video.volume]
 })
 assert.deepEqual(result,[true,true,true,.4])
 await page.getByRole('button',{name:'b',exact:true}).tap()
 await page.keyboard.press('Escape')
 await page.waitForTimeout(200)
 assert.equal(await page.locator('video').count(),0)
 console.log('touch, gallery, temporary video OK')
 }finally{await browser.close()}
})()
