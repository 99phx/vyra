import {banco} from './banco.mjs';
import {reais} from './docs/catalogo.mjs';
const db=banco(), numero=process.argv[2]?.toUpperCase();
if(numero){
 const p=db.prepare('SELECT numero, criado, itens, total, desconto, estado FROM pedidos WHERE numero=?').get(numero);
 if(!p)console.log('Pedido não encontrado.');
 else {
   console.log(p.numero,p.criado,p.estado);
   console.table(JSON.parse(p.itens).map(i=>({...i,unitario:reais(i.unitario)})));
   console.log('Desconto',reais(p.desconto),'Total das peças',reais(p.total));
 }
}else {
 const lista=db.prepare('SELECT numero, criado, total, estado FROM pedidos ORDER BY criado DESC').all();
 if(lista.length)console.table(lista.map(p=>({...p,total:reais(p.total)})));
 else console.log('Nenhum pedido registrado.');
}
db.close();
