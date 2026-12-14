import {createServer} from 'node:http';
import {createReadStream,statSync} from 'node:fs';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {extname} from 'node:path';
import {banco,registrar,ErroPedido} from './banco.mjs';

const raiz=fileURLToPath(new URL('./docs/',import.meta.url));
const tipos={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.js':'text/javascript; charset=utf-8','.webp':'image/webp','.svg':'image/svg+xml','.mp4':'video/mp4','.woff2':'font/woff2','.webm':'video/webm','.glb':'model/gltf-binary'};
function servir(req,res,rota){
  const nome=rota==='/'?'index.html':rota.slice(1);
  if(!/^(?:midia\/)?[a-z0-9_-]+\.[a-z0-9]+$/i.test(nome)||!tipos[extname(nome)])return res.writeHead(404).end();
  const caminho=raiz+nome,tamanho=statSync(caminho,{throwIfNoEntry:false})?.size;
  if(!tamanho) return res.writeHead(404).end();
  let inicio=0,fim=tamanho-1,status=200;
  res.setHeader('Content-Type',tipos[extname(nome)]);
  res.setHeader('Accept-Ranges','bytes');
  res.setHeader('Cache-Control',nome.startsWith('midia/')?'private, max-age=600':'no-cache');
  if(req.headers.range){
    const m=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
    if(m && (m[1]||m[2])){
      inicio=m[1]?Number(m[1]):Math.max(0,tamanho-Number(m[2]));
      fim=m[1]&&m[2]?Math.min(fim,Number(m[2])):fim;
    }else inicio=tamanho;
    if(inicio>fim) return res.writeHead(416,{'Content-Range':'bytes */'+tamanho}).end();
    res.setHeader('Content-Range',`bytes ${inicio}-${fim}/${tamanho}`);status=206;
  }
  res.writeHead(status,{'Content-Length':fim-inicio+1});
  if(req.method==='HEAD')return res.end();
  const f=createReadStream(caminho,{start:inicio,end:fim});
  f.on('error',()=>res.destroy()); res.on('close',()=>f.destroy()); f.pipe(res);
}

export function iniciar(db=banco()){
  const server=createServer(async(req,res)=>{
    const host=req.headers.host;
    const porta=req.socket.localPort;
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('Content-Security-Policy',"default-src 'self'; object-src 'none'; connect-src 'self' blob:; img-src 'self' blob:; font-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; form-action 'self'; base-uri 'none'");
    const json=(status,obj)=>res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}).end(JSON.stringify(obj));
    if(!['localhost:'+porta,'127.0.0.1:'+porta].includes(host))return res.writeHead(403).end();
    try{
      const rota=new URL(req.url,'http://'+host).pathname;
      if(rota==='/modo.mjs' && ['GET','HEAD'].includes(req.method)){
        res.writeHead(200,{'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'no-store'});
        return res.end("export const usarServidor = true;");
      }
      if(rota!=='/api/pedidos'){
        if(!['GET','HEAD'].includes(req.method))return res.writeHead(405).end();
        return servir(req,res,rota);
      }
      if(req.method!=='POST')return json(405,{erro:'Use a sacola para criar um pedido.'});
      if(req.headers.origin!=='http://'+host)return json(403,{erro:'Abra a loja local para concluir.'});
      if(req.headers['content-type']?.split(';')[0]!=='application/json')return json(415,{erro:'Formato inválido.'});
      const partes=[];let tamanho=0;
      for await(const parte of req){
        tamanho+=parte.length;
        if(tamanho>16384) return json(413,{erro:'Pedido grande demais.'});
        partes.push(parte);
      }
      const resultado=registrar(db,JSON.parse(Buffer.concat(partes).toString()));
      json(201,resultado);
    }catch(e){
      if(e instanceof ErroPedido)return json(e.status,{erro:e.message});
      if(e instanceof SyntaxError)return json(400,{erro:'Dados inválidos.'});
      json(500,{erro:'Não foi possível gravar o pedido. Tente novamente.'});
    }
  });
  server.on('close',()=>db.close());
  return server;
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  process.umask(0o077);
  const porta=Number(process.env.PORT||4173);
  iniciar().listen(porta,'127.0.0.1',()=>console.log('VYRA em http://127.0.0.1:'+porta+'/'));
}
