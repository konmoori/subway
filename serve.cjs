const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");

// 루트에 있는 개발 자료와 비공개 원본은 미리보기에서 제외한다.
const publicPath = /^\/(?:index\.html|content\.js|(?:css|js|img|fonts|vendor|media)\/[a-z0-9_/-]+\.(?:js|css|png|webp|jpg|jpeg|svg|mp4|pdf|woff2|txt))$/;
const types = {
  html: "text/html; charset=utf-8",
  js: "text/javascript",
  css: "text/css",
  png: "image/png",
  webp: "image/webp",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  svg: "image/svg+xml",
  mp4: "video/mp4",
  pdf: "application/pdf",
  woff2: "font/woff2",
  txt: "text/plain",
};

// 실행 위치에 관계없이 이 파일이 있는 폴더를 기준으로 제공한다.
http.createServer((req, res) => {
  const pathname = req.url.split("?")[0];
  const resource = pathname === "/" ? "/index.html" : pathname;
  const file = path.join(__dirname, resource);
  if (!publicPath.test(resource) || !fs.statSync(file, { throwIfNoEntry: false })?.isFile()) {
    res.writeHead(404).end();
    return;
  }
  res.setHeader("Content-Type", types[path.extname(file).slice(1)]);
  fs.createReadStream(file).pipe(res);
}).listen(4187, "127.0.0.1");
