const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const types = new Map([['index.html','text/html'],['app.js','text/javascript'],['data.js','text/javascript'],['firebase-config.js','text/javascript'],['firebase-sync.js','text/javascript'],['hills.svg','image/svg+xml'],['favicon.svg','image/svg+xml']]);
http.createServer((req,res)=>{
  const name = req.url.split('?')[0].slice(1) || 'index.html';
  if(!types.has(name)) return res.writeHead(404).end();
  fs.readFile(path.join(__dirname,name),(error,data)=>{
    if(error) return res.writeHead(500).end();
    res.writeHead(200,{'Content-Type':types.get(name)+'; charset=utf-8','Cache-Control':'no-store'});
    res.end(data);
  });
}).listen(8080,'127.0.0.1',()=>console.log('Open http://127.0.0.1:8080'));
