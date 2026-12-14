// Cada mídia aponta para a cor fotografada. Uma variação sem foto usa
// a visualização correspondente ao seu tom e identifica a cor da referência.
import {acessorios} from './acessorios.mjs';
import {arquivos} from './acervo.mjs';
const porId=new Map(acessorios.map(p=>[p.id,p]));
export const fonte=(p)=>arquivos[p.id]||{};
export function referencia(p){
 const principal=porId.get(p.id[0]+'-'+p.modelo+'-'+(p.tipo==='tenis'&&p.modelo===2?2:0));
 const base=fonte(principal),atual=fonte(p);
 const foto=atual.foto||atual.frente||base.foto;
 return {foto,perfil:atual.lateral||base.lateral,video:base.video,modelo:atual.modelo||base.modelo,
   yaw:base.yaw,pitch:base.pitch,
   corFoto:atual.foto||atual.frente?p.tom:principal.tom,corBase:principal.tom};
}
