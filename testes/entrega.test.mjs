import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {iniciar} from '../servidor.mjs';
import {banco} from '../banco.mjs';
import {looks} from '../docs/catalogo.mjs';
import {acessorios} from '../docs/acessorios.mjs';
import {referencia} from '../docs/midias.mjs';

const pasta = new URL('../docs/midia/', import.meta.url);
const nomes = new Set(readdirSync(pasta));
const existe = caminho => assert.ok(nomes.has(caminho.replace('./midia/', '')), caminho);
test('as fotos, as poses e os vídeos dos seis looks estão disponíveis', () => {
  for (const look of looks) {
    const {giro} = look;
    [look.foto, giro.video, ...giro.fotos, ...look.pecas.map(p => p.foto)].forEach(existe);
    assert.equal(giro.fotos.length, 4);
    assert.equal(giro.tempos.length, 5);
    assert.ok(giro.tempos.every((t,i) => !i || t > giro.tempos[i-1]));
  }
});

test('as combinações do provador têm as respectivas mídias', () => {
  for (const p of acessorios) {
    const m = referencia(p);
    [m.foto, m.video, m.modelo].forEach(existe);
    if (p.tipo === 'oculos') {
      for (const ext of ['webp','mp4']) existe('prova-'+p.modelo+'-'+p.tom+'.'+ext);
    } else existe(m.perfil);
  }
});

test('os modelos incluem as texturas e os vídeos têm contêiner MP4', () => {
  const modelos = [...nomes].filter(n => n.endsWith('.glb'));
  const videos = [...nomes].filter(n => n.endsWith('.mp4'));
  assert.equal(modelos.length, 7);
  assert.equal(videos.length, 24);
  for (const nome of modelos) {
    const b = readFileSync(new URL(nome,pasta));
    assert.equal(b.toString('ascii',0,4), 'glTF');
    assert.equal(b.readUInt32LE(8), b.length);
    const g = JSON.parse(b.subarray(20,20+b.readUInt32LE(12)));
    assert.equal(g.asset.version, '2.0');
    assert.ok(g.meshes.length && g.images.length);
    assert.ok(g.images.every(i => i.uri == null && g.bufferViews[i.bufferView]?.byteLength > 0));
    assert.ok(g.buffers.every(b => !b.uri));
  }
  for (const nome of videos) {
    assert.equal(readFileSync(new URL(nome,pasta)).toString('ascii',4,8),'ftyp');
  }
});

test('a loja local entrega intervalos e registra o pedido uma única vez', async t => {
  const db = banco(':memory:');
  const s = iniciar(db);
  await new Promise(resolve => s.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => s.close(resolve)));
  const origem = 'http://127.0.0.1:'+s.address().port;
  const midia = await fetch(origem+'/midia/pulso-centro.mp4',{headers:{range:'bytes=0-31'}});
  assert.equal(midia.status,206);
  assert.equal((await midia.arrayBuffer()).byteLength,32);
  assert.equal((await fetch(origem+'/dados/pedidos.sqlite')).status,404);
  assert.equal((await fetch(origem+'/api/pedidos')).status,405);
  const pedido = {chave:randomUUID(),itens:[{id:'pulso-laranja',tamanho:'M',qtd:1}],total:24900};
  const postar = (body,origin=origem) => fetch(origem+'/api/pedidos',{
    method:'POST', headers:{origin,'Content-Type':'application/json'},body:JSON.stringify(body)
  });
  assert.equal((await postar(pedido,'null')).status,403);
  assert.equal((await postar({...pedido,total:1})).status,409);
  const r = await postar(pedido);
  assert.equal(r.status,201);
  const {numero} = await r.json();
  assert.equal((await (await postar(pedido)).json()).numero, numero);
  assert.equal(db.prepare('SELECT count(*) n FROM pedidos').get().n,1);
});
