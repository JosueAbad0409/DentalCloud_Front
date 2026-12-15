import {handleSession} from "./session-local.mjs";
// Vista local de la compilación incluida. Solo escucha en el equipo local.
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { extname, resolve, sep } from 'node:path'
import { execFile } from 'node:child_process'
const root=fileURLToPath(new URL('./dist/dentalcloud/browser/',import.meta.url))
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.woff2':'font/woff2'}
const url='http://localhost:5173/'
const server=createServer(async(req,res)=>{
 if(req.url.startsWith("/session/"))return handleSession(req,res);
 try{
 if(!['localhost:5173','127.0.0.1:5173'].includes(req.headers.host)||!['HEAD','GET'].includes(req.method))throw Error()
 const path=decodeURIComponent(new URL(req.url,url).pathname)
 const file=resolve(root,extname(path)?'.'+path:'index.html')
 if(!file.startsWith(root)||!Object.hasOwn(types,extname(file)))throw Error()
 const body=await readFile(file)
 res.writeHead(200,{'content-type':types[extname(file)],'cache-control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'})
 res.end(body)
 }catch{res.writeHead(404);res.end()}
})
server.on('error',error=>{console.error(error.code==='EADDRINUSE'?'Puerto 5173 ocupado. Cierra la otra instancia.':error.message);process.exitCode=1})
server.listen(5173,'localhost',()=>{
 console.log('DentalCloud · '+url+' · Ctrl+C para detener')
 if(process.platform==='win32')execFile('rundll32.exe',['url.dll,FileProtocolHandler',url])
})
