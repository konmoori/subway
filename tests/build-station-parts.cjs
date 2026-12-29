// Rebuild only the moving fronts and their recessed sockets, offline.
const {chromium}=require('playwright-core')
const fs=require('node:fs')
const parts=[
 ['archive','drawer',280,339,94,76,
 'M285 344 L368 344 L368 408 L285 408 Z'],
 ['exit','mail',149,371,164,312,
 'M157 396 Q178 396 181 378 L290 380 Q292 394 302 397 L304 646 Q288 648 289 673 L183 675 Q181 649 157 649 Z']
]
async function build([src,kind,x,y,w,h,d]){
 const img=new Image()
 img.src=src
 await img.decode()
 if(img.width!==1672||img.height!==941)throw Error('Unexpected source size')
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 const ctx=canvas.getContext('2d')
 ctx.translate(-x,-y)
 const path=new Path2D(d)
 ctx.save()
 ctx.clip(path)
 ctx.drawImage(img,0,0)
 ctx.restore()
 const face=canvas.toDataURL()
 ctx.clearRect(x,y,w,h)
 // An opaque recessed cavity replaces the face within its original trim.
 const shade=ctx.createLinearGradient(x,y,x+w,y+h)
 shade.addColorStop(0,'#110702')
 shade.addColorStop(.55,kind==='mail'?'#37100a':'#371a0a')
 shade.addColorStop(1,'#140804')
 ctx.fillStyle=shade
 ctx.fill(path)
 ctx.save()
 ctx.clip(path)
 ctx.strokeStyle=kind==='mail'?'#571b0e':'#5c2c10'
 ctx.lineWidth=4
 ctx.shadowColor='#000'
 ctx.shadowBlur=8
 ctx.stroke(path)
 if(kind==='drawer'){
  // Thin top rim and file edges, visible only as the drawer slides out.
  ctx.shadowBlur=2
  ctx.fillStyle='#8b522b'
  ctx.fillRect(287,350,78,9)
  ctx.fillStyle='#cf9e60'
  ctx.fillRect(292,349,44,4)
  ctx.fillStyle='#f6daa5'
  ctx.fillRect(311,351,49,4)
 }
 ctx.restore()
 return [face,canvas.toDataURL()]
}
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',chromiumSandbox:true})
 try{
  const page=await browser.newPage()
  await page.context().setOffline(true)
  for(const [source,kind,...coords] of parts){
   const src='data:image/png;base64,'+fs.readFileSync('private/'+source+'.png').toString('base64')
   const images=await page.evaluate(build,[src,kind,...coords])
   for(const [i,suffix] of ['front','inside'].entries()){
    fs.writeFileSync('site/img/'+kind+'-'+suffix+'.png',Buffer.from(images[i].split(',')[1],'base64'))
   }
  }
 }finally{await browser.close()}
})()
