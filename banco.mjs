import {DatabaseSync} from 'node:sqlite';
import {mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {createHash,randomUUID} from 'node:crypto';
import {produtos, varianteValida, calcular} from './docs/catalogo.mjs';

const pasta=fileURLToPath(new URL('dados/',import.meta.url));
export const arquivo=pasta+'pedidos.sqlite';
export function banco(nome=arquivo) {
  if (nome===arquivo) mkdirSync(pasta,{recursive:true,mode:0o700});
  const db=new DatabaseSync(nome);
  db.exec(`CREATE TABLE IF NOT EXISTS pedidos (
    numero TEXT PRIMARY KEY, chave TEXT UNIQUE NOT NULL, assinatura TEXT NOT NULL,
    criado TEXT NOT NULL, itens TEXT NOT NULL,
    subtotal INTEGER NOT NULL, desconto INTEGER NOT NULL, total INTEGER NOT NULL,
    estado TEXT NOT NULL DEFAULT 'Pagamento a combinar'
  ) STRICT`);
  return db;
}
export class ErroPedido extends Error {
  constructor(message,status=422){super(message);this.status=status}
}
const exigir=(ok,msg,status)=>{if(!ok) throw new ErroPedido(msg,status)};
export function registrar(db,dados){
  const {chave,itens,total}=dados??{};
  exigir(typeof chave==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(chave),'Identificador inválido. Abra a sacola de novo.');
  exigir(Array.isArray(itens)&&itens.length>0&&itens.length<=50,'Revise as peças da sacola.');
  const unicos=new Set();
  const linhas=itens.map(item=>{
    exigir(varianteValida(item),'Revise a quantidade e o tamanho de cada peça.');
    const {id,tamanho,qtd}=item,k=id+'_'+tamanho;
    exigir(!unicos.has(k),'Há uma peça duplicada na seleção.');
    unicos.add(k);
    return {id,tamanho,qtd};
  });
  const assinatura=createHash('sha256').update(JSON.stringify({linhas,total})).digest('hex');
  const repetido=db.prepare('SELECT numero, assinatura, total, estado FROM pedidos WHERE chave=?').get(chave);
  if(repetido){
    exigir(repetido.assinatura===assinatura,'O pedido anterior já foi registrado. Confira a sacola.',409);
    return {numero:repetido.numero,total:repetido.total,estado:repetido.estado};
  }
  const conta=calcular(linhas);
  exigir(total===conta.total,'O valor mudou. Atualize a página e revise a sacola.',409);
  const produtosPedido=linhas.map(l=>({...l,nome:produtos.get(l.id).nome,unitario:produtos.get(l.id).preco}));
  const numero='VY-'+randomUUID().replaceAll('-','').slice(0,10).toUpperCase();
  return db.prepare(`INSERT INTO pedidos (numero,chave,assinatura,criado,itens,subtotal,desconto,total)
    VALUES (?,?,?,?,?,?,?,?) RETURNING numero,total,estado`).get(numero,chave,assinatura,
    new Date().toISOString(),JSON.stringify(produtosPedido),conta.subtotal,conta.abatimento,conta.total);
}
