import {fonte,referencia} from './midias.mjs';
import {iniciais,armacoes,materiais,familias,coresTenis} from './acessorios.mjs';
import {produtos,reais,looks,numero} from './catalogo.mjs';
import {alturaOlhos,provar} from './oculos.mjs';

const key='vyra-acessorios-v1',studio=document.getElementById('studio');
const $=s=>studio.querySelector(s),reduce=matchMedia('(prefers-reduced-motion:reduce)');
let prefs={};
try{prefs=JSON.parse(localStorage.getItem(key))||{}}catch{}
const escolhas=iniciais.map((padrao,i)=>Object.fromEntries(Object.keys(padrao).map(tipo=>{
 const id=prefs[i]?.[tipo];return [tipo,(tipo==='oculos'&&id===null)||produtos.get(id)?.tipo===tipo?id:padrao[tipo]];
})));
export const icones={
 oculos:'<svg viewBox="0 0 32 18" width="23" height="15" stroke-width="1.6" aria-hidden="true"><path d="M1 6h2M29 6h2M13 7q3 -3 6 0M3 6C5 4 10 4 13 6q1 7 -5 7T3 6ZM19 6C22 4 27 4 29 6q1 7 -5 7T19 6Z"/></svg>',
 tenis:'<svg viewBox="0 0 28 22" width="22" height="18" stroke-width="1.45" aria-hidden="true"><path d="M3 6q4 4 8 -1l7 6c4 2 7 1 8 5v2H2q-1 -6 1 -12ZM2 15h24M11 10l2 -2m1 4 2 -2"/></svg>'
};
const icMais='<svg width="16" height="16" viewBox="0 0 16 16" stroke-width="1.3" aria-hidden="true"><path d="M8 2v12M2 8h12"/></svg>';
const icMenos=icMais.replace('M8 2v12','');
const seta='<svg width="19" height="19" viewBox="0 0 20 20" stroke-width="1.4" aria-hidden="true"><path d="m7 4 6 6-6 6"/></svg>';
const tipos=['oculos','tenis'];
const face=i=>alturaOlhos[i];
export function marcadores(i,home=false){
 return tipos.map((t,j)=>`<button type="button" data-style="${t}" class="estilo-alvo ${home?'alvo-home':'alvo-zoom'}" ${home?'tabindex="-1"':''} style="top:${j?94:face(i)}%" aria-label="${j?'Explorar tênis em 3D':'Experimentar óculos'}">${home?'':`<span>${icones[t]}<b>${j?'Tênis 3D':'Óculos'}</b></span>`}</button>`).join('');
}
export function miniatura(p){
 const ref=referencia(p);
 return `<span class="media mini-produto" data-cor="${p.tom===ref.corFoto?'foto':p.tom}"><img src="${ref.foto}" alt=""></span>`;
}

let api,contexto,orbita,entrada;
export function iniciarEstudio(actions){
 api=actions;
}
function salvar(){
 const {i,tipo,p}=contexto;
 escolhas[i][tipo]=p.id;
 try{localStorage.setItem(key,JSON.stringify(escolhas))}catch{}
}
function origem(i,tipo){
 const r=api.runway;
 const el=r.zoomed?r.lb.querySelector('.rw__art'):r.heroes[i].querySelector('.rw__art');
 const b=el.getBoundingClientRect();
 return {x:b.x+b.width*.5,y:b.y+b.height*(tipo==='oculos'?face(i)*.01:.93),width:b.width};
}
function abrirDe(ponto){
 if(reduce.matches||!ponto?.width)return;
 const tela=$('.studio-foto'),b=tela.getBoundingClientRect();
 const fim=contexto.tipo==='oculos'?.46:.53;
 const t='translate('+(ponto.x-b.x-b.width/2)+'px,'+(ponto.y-b.y-b.height*fim)+'px) scale('+Math.min(.47,ponto.width*.34/b.width)+')';
 entrada=tela.animate([{transform:t,opacity:.55},{transform:'none',opacity:1}],{duration:530,easing:'cubic-bezier(.2,.85,.25,1)'});
}
function liberarVista(){
 contexto?.sessao?.liberar?.();
 const clip=$('.filme-produto');
 if(clip){clip.pause();clip.removeAttribute('src');clip.load()}
 orbita?.dispose();orbita=null;
 if(contexto)contexto.sessao=null;
}
function descartar(){
 entrada?.cancel();liberarVista();entrada=null;
}
studio.addEventListener('close',()=>{descartar();contexto=null;studio.replaceChildren()});
studio.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(e.target===studio){
   const box=studio.getBoundingClientRect();
   if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)studio.close();
 }
 if(!b||!contexto)return;
 const {dataset:d}=b,{tipo,i,p}=contexto;
 if('sair' in d){studio.close();return}
 if('categoria' in d&&d.categoria!==tipo){abrirEstudio(d.categoria,i,undefined,contexto.vitrine);return}
 if('vista' in d){
   if(contexto.vista===d.vista)return;
   contexto.vista=d.vista;
   atualizarSelecao();
   $('[data-vista="'+d.vista+'"]')?.focus({preventScroll:true});return;
 }
 if('folhear' in d){
   contexto.pagina=(contexto.pagina+Number(d.folhear)+3)%3;
   atualizarVista();$('[data-folhear="'+d.folhear+'"]')?.focus({preventScroll:true});return;
 }
 if('modelo' in d||'tom' in d){
   const m=Number(d.modelo??p.modelo);
   contexto.p=produtos.get(p.id[0]+'-'+m+'-'+(d.tom??p.tom));
   if('modelo' in d&&tipo==='tenis'&&p.tom===referencia(p).corBase){
     const original=referencia(contexto.p).corBase;
     contexto.p=produtos.get('t-'+m+'-'+original);
   }
   if('tom' in d&&tipo==='tenis')contexto.vista='objeto';
   salvar();atualizarSelecao();return;
 }
 if('tamanho' in d){
   contexto.tamanho=d.tamanho;
   atualizarSelecao();return;
 }
 if('orbita' in d){orbita?.action(d.orbita);return}
 if('comprar' in d){
   const tamanho=contexto.tamanho;
   if(!tamanho)return;
   studio.close();
   if(!api.contains(p.id,tamanho))api.add({id:p.id,tamanho,qtd:1});
   api.bag();
 }
});
function atualizarSelecao(){
 const {p,tipo,tamanho}=contexto,otica=tipo==='oculos';
 const cor=(otica?materiais:coresTenis)[p.tom];
 $('.studio-value').textContent=reais(p.preco);
 $('.studio-name').textContent=p.nome;
 $('.studio-color').textContent=cor.nome;
 $('.studio-like').innerHTML=api.favButton(p.id);
 for(const el of studio.querySelectorAll('[data-modelo]'))el.setAttribute('aria-pressed',+el.dataset.modelo===p.modelo);
 for(const el of studio.querySelectorAll('[data-tom]'))el.setAttribute('aria-pressed',+el.dataset.tom===p.tom);
 for(const el of studio.querySelectorAll('[data-tamanho]'))el.setAttribute('aria-pressed',el.dataset.tamanho===tamanho);
 const cta=$('[data-comprar]');
 cta.disabled=!tamanho;
 cta.textContent=!tamanho?'Escolha o tamanho':api.contains(p.id,tamanho)?'Ver na sacola':'Adicionar à sacola';
 if(otica){
   for(const btn of studio.querySelectorAll('[data-modelo]')){
     const src=fonte(produtos.get('o-'+btn.dataset.modelo+'-'+p.tom)).frente;
     if(btn.querySelector('img').getAttribute('src')!==src)btn.querySelector('img').src=src;
   }
 }else $('.studio-desc').textContent=p.descricao;
 atualizarVista();
}
export function abrirEstudio(tipo,i,produto,vitrine=false){
 if(!tipos.includes(tipo))return;
 const ponto=studio.open||vitrine?null:origem(i,tipo);
 descartar();api.runway.play(false);
 const otica=tipo==='oculos',p=produto||produtos.get(escolhas[i][tipo]||(otica?'o-0-0':'t-0-0'));
 contexto={i,p,tipo,pagina:0,prova:{angulo:1,entrada:true},tamanho:otica?'Único':null,vitrine,
    vista:otica?'rosto':'objeto'};
 salvar();
 const formas=otica?armacoes:familias,tons=otica?materiais:coresTenis;
 studio.innerHTML=`<div class="studio-container ${otica?'eyeshop':'shoeshop'}">
  <div class="studio-foto">
   <div class="vistas" role="group" aria-label="Visualização do produto"></div>
   <div class="vitrine-midia"></div>
   <div class="studio-view" hidden><button data-orbita="menos" aria-label="Afastar">${icMenos}</button><button data-orbita="girar" aria-label="Girar produto" aria-pressed="false">Girar 360°</button><button data-orbita="mais" aria-label="Aproximar">${icMais}</button></div>
   <span class="studio-caption">Look ${numero(i+1)} &nbsp; / &nbsp; ${looks[i].nome}</span>
  </div>
  <div class="studio-details">
   <div class="studio-top"><h2 id="studio-title" class="sr">Personalizar acessórios</h2>
    <button data-categoria="oculos" aria-pressed="${otica}">Óculos</button>
    <button data-categoria="tenis" aria-pressed="${!otica}">Tênis</button>
    <button class="icon" data-sair aria-label="Fechar acessórios">${api.xIcon}</button>
   </div>
   <div class="studio-info">
    <div class="studio-intro"><div><h3 class="studio-name" aria-live="polite"></h3><p class="studio-value"></p></div>
    <div class="studio-like"></div></div>
    <div class="studio-field"><p>${otica?'Armação':'Modelo'}</p>
    <div class="style-options">${formas.map((o,m)=>`<button data-modelo="${m}">${otica?'<img alt="" class="amostra-frente" decoding="sync" src="'+fonte(produtos.get('o-'+m+'-0')).frente+'">':''}${o.nome}</button>`).join('')}</div></div>
    <div class="studio-field tint"><p>Cor <span class="studio-color"></span></p>
    <div class="studio-cores">${tons.map((c,t)=>`<button data-tom="${t}" title="${c.nome}" aria-label="${c.nome}" style="--cor:${c.aro||c.base};--tom:${c.aro||c.sola}"></button>`).join('')}</div></div>
    ${otica?`<p class="studio-tamanho">Tamanho único</p>`:
    `<div class="studio-field"><p>Tamanho BR</p><div class="style-sizes">${p.tamanhos.map(t=>`<button data-tamanho="${t}">${t}</button>`).join('')}</div></div><p class="studio-desc"></p>`}
   </div>
   <div class="studio-buy"><p>${otica?'Compare as armações no rosto.':'Arraste para girar o tênis.'}</p><button class="cta" data-comprar></button></div>
  </div>
 </div>`;
 if(!studio.open)studio.showModal();
 studio.scrollTop=0;
 $('[data-sair]').focus({preventScroll:true});
 atualizarSelecao();abrirDe(ponto);
}

function atualizarVista(){
 const {p,tipo,vista,pagina}=contexto,otica=tipo==='oculos',ref=referencia(p);
 const vistas=[otica?['rosto','No rosto']:['detalhes','Detalhes'],['objeto','3D']];
 const chave=vistas.map(v=>v[0]).join('-');
 const opcoes=$('.vistas');
 if(chave!==opcoes.dataset.opcoes){
   opcoes.dataset.opcoes=chave;
   opcoes.innerHTML=vistas.map(([k,t])=>`<button type="button" data-vista="${k}">${t}</button>`).join('');
   opcoes.hidden=vistas.length<2;
 }
 for(const b of opcoes.children)b.setAttribute('aria-pressed',b.dataset.vista===vista);
 const tons=otica?materiais:coresTenis;
 const tom=ref.corBase;
 const informacao=$('.studio-buy p');
 informacao.textContent=vista==='rosto'?'Arraste o rosto ou toque para girar e pausar.':
   vista==='objeto'?'Simulação em 3D. Arraste para girar.':
   'Referência em '+tons[tom].nome+'.'+(p.tom!==tom?' Confira a cor escolhida no 3D.':'');
 if(contexto.sessao?.vista===vista&&contexto.sessao.id===p.id&&contexto.sessao.pagina===pagina)return;
 if(contexto.sessao?.vista==='objeto'&&vista==='objeto'&&orbita&&ref.modelo===contexto.sessao.glb){
   contexto.sessao.id=p.id;orbita.change(p);return;
 }
 // Ao trocar a armação, mantenha o ângulo visível até o novo vídeo chegar a ele.
 const anterior=vista==='rosto'?$('.retrato'):null;
 const quadro=anterior?.readyState>=2&&!anterior.hidden?document.createElement('canvas'):null;
 if(quadro){
   quadro.width=anterior.videoWidth;quadro.height=anterior.videoHeight;
   quadro.getContext('2d').drawImage(anterior,0,0);
   quadro.className='foto-reserva prova-transicao';
 }
 liberarVista();
 const sessao=contexto.sessao={id:p.id,vista,glb:ref.modelo,pagina};
 const alvo=$('.vitrine-midia');
 alvo.replaceChildren();
 $('.studio-view').hidden=true;
 $('.studio-caption').hidden=contexto.vitrine||!opcoes.hidden;
 $('.studio-foto').dataset.modo=vista;
 const falhou=()=>{
   if(contexto?.sessao!==sessao)return;
   $('.studio-view').hidden=true;
   $('.studio-buy p').textContent='Esta prévia está indisponível. Selecione outra vista ou reabra o produto.';
   alvo.innerHTML='<div class="shoe-loading">'+miniatura(p)+'</div>';
 };
 if(vista==='rosto'){
   contexto.prova.reserva=ref.foto;
   sessao.liberar=provar(alvo,p,contexto.prova,reduce,informacao,quadro);return;
 }
 if(vista==='detalhes'){
   alvo.innerHTML=`<div class="folhear"><button data-folhear="-1" aria-label="Detalhe anterior">${seta}</button>
     <span aria-live="polite">${['Frente','Lateral','Em movimento'][pagina]}</span>
     <button data-folhear="1" aria-label="Próximo detalhe">${seta}</button></div>`;
   const titulo=p.nome.split(' · ')[0]+' em '+tons[tom].nome;
   if(pagina===2){
     const v=document.createElement('video');v.muted=true;v.playsInline=true;v.controls=true;
     v.className='filme-produto';v.setAttribute('aria-label','Giro de '+titulo);
     v.onerror=()=>{if(v.hasAttribute('src'))falhou()};
     v.src=ref.video;alvo.append(v);if(!reduce.matches)v.play().catch(()=>{});
   }else{
     const foto=new Image();foto.alt=titulo+(pagina?' de lado':'');
     foto.className='foto-produto';foto.onerror=falhou;
     foto.src=pagina?ref.perfil:ref.foto;alvo.append(foto);
   }
   return;
 }
 const palco=document.createElement('div');palco.className='palco-tenis';
 palco.innerHTML='<div class="shoe-loading">'+miniatura(p)+'<span role="status">Carregando 3D…</span></div>';alvo.append(palco);
 const girar=$('[data-orbita="girar"]');
 girar.textContent='Girar 360°';girar.setAttribute('aria-pressed','false');
 if(!ref.modelo)return falhou();
 import('./objeto.js').then(async({montar})=>{
   if(contexto?.sessao!==sessao||!studio.open)return;
   const controle=await montar(palco,p,girar,ref,()=>contexto?.sessao===sessao);
   if(contexto?.sessao!==sessao||!studio.open){controle?.dispose();return}
   orbita=controle;$('.studio-view').hidden=false;
 }).catch(falhou);
}
