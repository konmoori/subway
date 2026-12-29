// Local, offline extraction from the original 1672 x 941 painting.
const {chromium}=require('playwright-core')
const fs=require('node:fs')
async function extract(src){
 const img=new Image()
 img.src=src
 await img.decode()
 if(img.width!==1672||img.height!==941)throw Error('Unexpected cabin dimensions')
 function canvas(w=1672,h=941){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  return c.getContext('2d')
 }
 const out={}
 const shapes={
  ring:[605,10,96,188,`M640 17 Q653 13 665 17 L664 113
  C711 125 698 191 653 191 C607 191 596 126 641 113 Z
  M641 126 L642 132 H663 L664 126 C691 136 683 179 653 179 C622 179 615 136 641 126Z`],
  ad:[1290,60,230,348,'M1298 70 L1512 68 L1513 398 L1297 399Z'],
  bag:[720,425,262,250,`M809 474 C815 419 868 417 879 473 L909 473 Q922 478 927 507 L925 524 Q936 547 940 576 Q952 573 955 593 L973 627 Q978 654 949 660 L942 664 L769 666 L754 660 Q716 658 729 621 L748 579 L762 545 Q765 515 778 505 Q776 474 789 475Z
  M826 474 C826 435 858 432 862 473Z`],
  book:[1040,548,350,150,`M1111 559 L1115 554 L1328 556 L1330 554 L1355 555 L1354 558 L1375 558 Q1379 560 1375 575 L1375 596 Q1384 614 1376 634 L1369 680 Q1369 687 1360 686 L1338 685 L1336 689 L1312 689 L1311 685 L1071 678 L1068 673 Q1037 665 1057 635 L1089 569 Q1098 551 1111 559Z
  M1065 640 Q1051 651 1067 660 L1066 651 L1074 641Z
  M1054 648 Q1047 664 1067 669 L1067 665 Q1055 661 1054 648Z`],
  girl:[395,230,348,625,`M435 401 L442 355 Q449 288 490 257 Q525 227 590 247
  C663 265 708 348 684 418 L678 451 Q708 530 733 553 L719 570 L702 582 L698 574 L692 582 L688 575 L685 585 L677 578 L696 628 Q730 638 731 660 Q698 697 668 671 L643 680 L627 676 L630 707 L632 740 L638 748 L635 773 L642 787 L634 785 Q641 825 637 840 L585 841 L582 831 L579 841 L526 843 Q520 828 524 793 L517 795 L528 772 L524 744 L531 740 L528 707 L537 677 L503 682 L481 674 Q447 700 406 664 Q401 643 448 630 L458 614 L453 610 L474 580 L485 555 Q478 566 470 568 L473 561 Q466 573 455 573 Q461 569 461 564 Q448 568 441 557 Q454 563 451 553 Q441 556 434 545 Q445 551 444 540 Q435 499 465 466 Q432 452 435 401Z
  M575 646 L586 646 L589 675 L592 705 L586 711 L591 741 L585 750 L594 763 L586 812 L579 815 L574 784 L579 787 L572 760 L574 707 L571 700 Z`]
 }
 for(const [name,[x,y,w,h,path]] of Object.entries(shapes)){
  const layer=canvas(w,h)
  layer.translate(-x,-y)
  layer.clip(new Path2D(path),'evenodd')
  layer.drawImage(img,0,0)
  out[name]=layer.canvas.toDataURL('image/png')
 }
 const bg=canvas()
 bg.drawImage(img,0,0)
 // Blend patches along horizontal texture lines, keeping seams and rails at their original height.
 function patch(x,y,w,h,sx,sy=y,sw=w,sh=h,fade=6){
  const tile=canvas(w,h)
  tile.drawImage(img,sx,sy,sw,sh,0,0,w,h)
  tile.globalCompositeOperation='destination-in'
  for(const [dx,dy] of [[w,0],[0,h]]){
   const g=tile.createLinearGradient(0,0,dx,dy)
   const f=Math.min(.48,fade/(dx+dy))
   g.addColorStop(0,'transparent');g.addColorStop(f,'black')
   g.addColorStop(1-f,'black');g.addColorStop(1,'transparent')
   tile.fillStyle=g;tile.fillRect(0,0,w,h)
  }
  bg.drawImage(tile.canvas,x,y)
 }
 patch(599,6,108,206,513,6,94,206,8)
 patch(426,215,288,211,703,215,240,211,14)
 patch(427,412,280,51,688,412,113,51,7)
 patch(798,424,92,38,902,424,92,38,6)
 // Replacement upholstery, with stitches continuing down from the seat back.
 patch(392,454,369,222,201,454,170,222,9)
 patch(709,454,291,225,200,454,170,225,10)
 patch(714,455,32,199,363,455,32,199,6)
 patch(1025,525,375,145,195,485,176,143,19)
 patch(1199,532,33,126,360,532,33,126,6)
 patch(1351,532,30,126,360,532,30,126,6)
 patch(385,639,359,110,170,639,200,110,9)
 patch(705,639,310,110,170,639,200,110,9)
 patch(1024,640,382,97,175,640,195,97,9)
 patch(501,735,170,141,1018,735,174,141,9)
 // Painted wall behind the framed print, sampled below the print.
 // Alternate mirrored strips of adjacent enamel without stretching its grain.
 for(let i=0;i<10;i++){
  bg.save()
  bg.translate(1290,55+i*36+(i%2?36:0))
  bg.scale(1,i%2?-1:1)
  bg.drawImage(img,1290,413,230,36,0,0,230,36)
  bg.restore()
 }
 // Keep original pixels outside a feathered perimeter. Fill the two small handle holes too.
 const mask=canvas()
 mask.lineJoin='round'
 mask.lineWidth=15
 for(const [name,[,,,,path]] of Object.entries(shapes)){
  const outline=new Path2D(path.split(/Z\s*M/)[0]+'Z')
  mask.fill(outline)
  mask.stroke(outline)
 }
 mask.fillRect(405,648,318,77)
 mask.fillRect(513,695,139,165)
 mask.fillRect(1040,548,352,156)
 mask.fillRect(432,478,541,176)
 const clean=canvas()
 clean.drawImage(img,0,0)
 bg.globalCompositeOperation='destination-in'
 bg.filter='blur(3px)'
 bg.drawImage(mask.canvas,0,0)
 clean.drawImage(bg.canvas,0,0)
 out.empty=clean.canvas.toDataURL('image/webp',.96)
 return out
}
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',chromiumSandbox:true})
 try{
  const page=await browser.newPage()
  await page.context().setOffline(true)
  const layers=await page.evaluate(extract,'data:image/png;base64,'+fs.readFileSync('private/cabin.png').toString('base64'))
  for(const [name,url] of Object.entries(layers)){
   const ext=name==='empty'?'webp':'png'
   fs.writeFileSync('site/img/cabin-'+name+'.'+ext,Buffer.from(url.split(',')[1],'base64'))
  }
 }finally{await browser.close()}
})()
