import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {mkdtempSync,rmSync} from 'node:fs';
import {banco,registrar,ErroPedido} from '../banco.mjs';
import {calcular,looks} from '../docs/catalogo.mjs';

const itens=looks[0].pecas.map(p=>({id:p.id,tamanho:p.tamanhos[1],qtd:1}));
const pedido=()=>({chave:randomUUID(),itens,total:49230});
test('catálogo com 6 conjuntos e 18 referências únicas',()=>{
  assert.equal(looks.length,6);
  assert.equal(new Set(looks.flatMap(l=>l.pecas.map(p=>p.id))).size,18);
  for(const l of looks){
    assert.equal(l.pecas.length,3);
    assert.equal(l.pontos[0].length,3);
  }
});
test('o desconto só vale para conjuntos completos do mesmo look',()=>{
  assert.deepEqual(calcular(itens),{subtotal:54700,abatimento:5470,total:49230});
  assert.equal(calcular(itens.slice(1)).abatimento,0);
  assert.equal(calcular(itens.map((p,i)=>i===0?{...p,id:looks[1].pecas[0].id}:p)).abatimento,0);
  assert.equal(calcular(itens.map(p=>({...p,qtd:2}))).total,98460);
  assert.equal(calcular([...itens,{...itens[0],tamanho:'G'}]).total,69130);
});
test('valida campos, quantidades, preços e peças no servidor',()=>{
  const db=banco(':memory:');
  for(const dados of [{total:1},{chave:'x'},{itens:[]},{itens:[...itens,...itens]},
    ...[{qtd:-1},{qtd:1.5},{qtd:21},{tamanho:'Z'},{id:'inválido'}].map(fields=>({itens:[{...itens[0],...fields},...itens.slice(1)]}))]){
    assert.throws(()=>registrar(db,{...pedido(),...dados}),ErroPedido);
  }
  assert.equal(db.prepare('SELECT count(*) n FROM pedidos').get().n,0);db.close();
});
test('o número e as peças persistem, repetição do envio mantém um só pedido',()=>{
  const dir=mkdtempSync(join(tmpdir(),'vyra-teste-'));
  const f=join(dir,'teste.sqlite'),dados=pedido();
  let db=banco(f);
  try{
    const p=registrar(db,dados);
    assert.match(p.numero,/^VY-[A-F0-9]{10}$/);
    assert.equal(p.estado,'Pagamento a combinar');db.close();
    db=banco(f);assert.equal(registrar(db,dados).numero,p.numero);
    assert.throws(()=>registrar(db,{...dados,total:999}),ErroPedido);
    const rows=db.prepare('SELECT * FROM pedidos').all();
    assert.equal(rows.length,1);assert.equal(rows[0].total,49230);
    assert.equal(JSON.parse(rows[0].itens).length,3);
  }finally{db.close();rmSync(dir,{recursive:true,force:true})}
});

test('óculos e tênis mantêm seus valores fora do desconto nas três roupas',()=>{
  const acessorios=[{id:'o-1-2',qtd:1,tamanho:'Único'},{id:'t-2-4',qtd:1,tamanho:'40'}];
  assert.deepEqual(calcular(acessorios),{subtotal:53800,abatimento:0,total:53800});
  assert.deepEqual(calcular([...itens,...acessorios]),{subtotal:108500,abatimento:5470,total:103030});
  assert.throws(()=>calcular([{...acessorios[0],tamanho:'40'}]));
  assert.throws(()=>calcular([{...acessorios[1],tamanho:'M'}]));
  assert.throws(()=>calcular([{...acessorios[1],id:'t-3-9'}]));
  const db=banco(':memory:');
  try{
    const result=registrar(db,{...pedido(),itens:[...itens,...acessorios],total:103030});
    const row=db.prepare('SELECT itens, desconto FROM pedidos WHERE numero=?').get(result.numero);
    assert.equal(row.desconto,5470);
    assert.equal(JSON.parse(row.itens).at(-1).nome,'Tênis Curva · Vinho');
    assert.equal(JSON.parse(row.itens).at(-1).tamanho,'40');
  }finally{db.close()}
});
test('as 24 combinações de acessórios têm referências válidas, separadas das roupas',async()=>{
  const {acessorios,iniciais}=await import('../docs/acessorios.mjs');
  const {produtos}=await import('../docs/catalogo.mjs');
  assert.equal(produtos.size,43);
  assert.equal(acessorios.filter(p=>p.tipo==='oculos').length,9);
  assert.equal(acessorios.filter(p=>p.tipo==='tenis').length,15);
  assert.equal(iniciais.length,looks.length);
  for(const p of iniciais){
    if(p.oculos)assert.equal(produtos.get(p.oculos).tipo,'oculos');
    assert.equal(produtos.get(p.tenis).tipo,'tenis');
  }
});

test('o moletom avulso mantém o preço e o tamanho ao lado de um look',async()=>{
  const {pulso,produtos}=await import('../docs/catalogo.mjs');
  const linha={id:pulso.id,tamanho:'GG',qtd:1};
  assert.equal(produtos.get(linha.id).preco,24900);
  assert.deepEqual(calcular([linha]),{subtotal:24900,abatimento:0,total:24900});
  assert.deepEqual(calcular([...itens,linha]),{subtotal:79600,abatimento:5470,total:74130});
  assert.throws(()=>calcular([{...linha,tamanho:'42'}]));
  const db=banco(':memory:');
  try{
    const compra={...pedido(),itens:[...itens,linha],total:74130};
    assert.throws(()=>registrar(db,{...compra,total:71640}),ErroPedido);
    const a=registrar(db,compra),b=registrar(db,compra);
    assert.equal(a.numero,b.numero);
    const gravado=db.prepare('SELECT * FROM pedidos').get();
    assert.equal(gravado.estado,'Pagamento a combinar');
    const ultimo=JSON.parse(gravado.itens).at(-1);
    assert.equal(ultimo.tamanho,'GG');
    assert.equal(ultimo.nome,pulso.nome);
    assert.equal(ultimo.unitario,24900);
  }finally{db.close()}
});
