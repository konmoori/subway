const {chromium}=require('playwright-core')
;(async()=>{
const browser=await chromium.launch({channel:'msedge',chromiumSandbox:true})
try{
const p=await browser.newPage()
await p.goto('http://127.0.0.1:4187/')
for(const name of ['platform','train','cabin','projects','archive','exit','walker']){
const data=await p.evaluate(async name=>{
 const img=new Image()
 img.src=name
 await img.decode()
 const canvas=document.createElement('canvas')
 canvas.width=img.width
 canvas.height=img.height
 const ctx=canvas.getContext('2d')
 ctx.drawImage(img,0,0)
 return [canvas.toDataURL('image/webp',.91).split(',')[1],img.width,img.height,ctx.getImageData(0,0,1,1).data[3]]
},'data:image/png;base64,'+require('fs').readFileSync('private/'+name+'.png').toString('base64'))
require('fs').writeFileSync('site/img/'+name+'.webp',Buffer.from(data.shift(),'base64'))
console.log(name,data)
}
}finally{await browser.close()}
})()
