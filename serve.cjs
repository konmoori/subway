const fs=require('node:fs')
require('node:http').createServer((req,res)=>{
const path=req.url==='/'?'/index.html':req.url
if(!/^\/[a-z0-9_/-]+\.(js|css|html|png|webp|mp4|pdf|woff2|txt)$/.test(path)||!fs.existsSync('site'+path)){res.writeHead(404).end();return}
res.setHeader('Content-Type',({js:'text/javascript',css:'text/css',html:'text/html',png:'image/png',webp:'image/webp',mp4:'video/mp4',pdf:'application/pdf',woff2:'font/woff2',txt:'text/plain'})[path.split('.').pop()])
fs.createReadStream('site'+path).pipe(res)
}).listen(4187,'127.0.0.1')
