const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const before=process.argv.includes('--before')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',chromiumSandbox:true})
 try{
 for(const [width,height,dpr] of [[1440,900,1],[390,844,2],[1920,1080,1],[375,812,1]]){
  const mobile=width<600
  const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:dpr,isMobile:mobile,hasTouch:mobile})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  await p.goto('http://127.0.0.1:4187/')
  async function sample(t,label){
   // 기존 모션 지점에 앞선 역들의 정차 거리를 더한다.
   await p.evaluate(t => {
    const hold = Number(getComputedStyle(document.body).getPropertyValue('--station_hold'))
    const passed = [3, 4.5, 6].filter(stop => stop < t).length
    scrollTo(0, innerHeight * (t + hold * passed))
   }, t)
   await p.waitForTimeout(440)
   const data=await p.evaluate(()=>{
    const [a,b]=document.querySelectorAll('#transit div')
    const rect=a.getBoundingClientRect()
    return [rect.right,b.getBoundingClientRect().left,getComputedStyle(a).backgroundSize]
   })
   console.log(width,label,...data)
   if(!before){
    assert(data[2].endsWith(' auto'))
    if(label.startsWith('closed'))assert(Math.abs(data[0]-data[1])<=1)
    else if(label==='open')assert.equal(data[0],0)
    else assert(data[0]>0&&data[0]<data[1])
   }
   if(width===1440||width===390)await p.screenshot({path:'tests/output/transit-'+(before?'old-':'')+width+'-'+label+'.jpg',quality:96,scale:'css'})
  }
  await sample(3.4,'closing')
  await sample(3.75,'closed')
  await sample(4.1,'opening')
  if(!before){
   await sample(4.5,'open')
   await sample(5.25,'closed-archive')
   await sample(6.75,'closed-exit')
   await sample(6.42,'reverse')
  }
  assert.deepEqual(errors,[])
  await p.close()
  if(before&&mobile)break
 }
 }finally{await browser.close()}
})()
