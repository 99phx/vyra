import {pulso,reais} from './catalogo.mjs';
const reduzir=matchMedia('(prefers-reduced-motion:reduce)');
const limitar=(x,min,max)=>Math.min(max,Math.max(min,x));
const icone=c=>'<svg width="21" height="21" viewBox="0 0 24 24" stroke-width="1.6" aria-hidden="true">'+c+'</svg>';
const play=icone('<path fill="currentColor" stroke="none" d="M6.5 3.7 20 12 6.5 20.3Z"/>');
const pause=icone('<path stroke-width="3" d="M8.5 5v14M15.5 5v14"/>');
const abrir=icone('<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>');
const fechar=icone('<path d="M5 5l14 14M5 19 19 5"/>');

function configurarObjeto(secao){
 const tecido=secao.querySelector('.tecido'),host=tecido.querySelector('.malha'),foto=tecido.querySelector('img');
 const girar=secao.querySelector('[data-objeto=girar]'),aviso=secao.querySelector('[data-feedback]');
 const pi=Math.PI;
 const lados=['frente','direita','costas','esquerda'];
 let objeto,carregando=false,falhou=false,usar=false,quadro,arrasto,animado=false;
 let yaw=0,pitch=0,zoom=1;
 tecido.tabIndex=0;tecido.setAttribute('role','group');
 tecido.setAttribute('aria-label','Moletom Pulso em 3D. Arraste ou use as setas para girar. Mais e menos para zoom. Home para voltar à frente.');
 const desenhar=()=>{
   const em3d=usar&&!!objeto;
   tecido.classList.toggle('em-3d',em3d);
   secao.classList.toggle('ampliado',zoom>1.09);
   if(em3d)objeto.pintar(yaw,pitch,zoom);
   else{
     const proxima=lados[((Math.round(yaw*2/pi)%4)+4)%4];
     const url='./midia/pulso-'+proxima+'.webp';
     if(foto.getAttribute('src')!==url)foto.src=url;
     foto.style.transform='scale('+zoom+')';
   }
   const texto=!usar?'':falhou?'3D indisponível. Mostrando as quatro fotos.':!objeto?'Carregando o 3D…':'';
   if(aviso.textContent!==texto)aviso.textContent=texto;
 };
 function parar(){
   cancelAnimationFrame(quadro);animado=false;
   girar.setAttribute('aria-pressed','false');
   girar.querySelector('span').textContent=(falhou||reduzir.matches)?'Outro ângulo':'Girar em 3D';
 }
 function fallback(){
   if(animado&&!objeto)yaw+=pi/2;
   falhou=true;objeto?.destroy();objeto=null;
   parar();desenhar();
 }
 async function carregar(){
   if(carregando||objeto||falhou)return;
   carregando=true;
   try{
     const {criarMalha}=await import('./pulso.js');
     objeto=await criarMalha(host,fallback);
     desenhar();
   }catch{fallback()}
   finally{carregando=false}
 }
 function movimento(delta,duracao){
   parar();usar=true;carregar();
   if(reduzir.matches||falhou){yaw+=delta;desenhar();return}
   animado=true;
   girar.setAttribute('aria-pressed','true');girar.querySelector('span').textContent='Pausar';
   const inicio=yaw;
   let percorrido=0,ultimo=performance.now();
   const passo=agora=>{
     if(!animado)return;
     if(objeto)percorrido+=Math.min(agora-ultimo,70);
     ultimo=agora;
     const t=limitar(percorrido/duracao,0,1);
     yaw=inicio+delta*(duracao>1000?t-Math.sin(2*pi*t)*.084:1-(1-t)**3);
     desenhar();
     if(t<1)quadro=requestAnimationFrame(passo);
     else parar();
   };
   quadro=requestAnimationFrame(passo);
 }
 function acao(tipo){
   if(tipo==='girar'&&animado){parar();return}
   parar();
   if(tipo==='inicio'){usar=false;zoom=1;yaw=0;pitch=0}
   else if(tipo==='girar')return (reduzir.matches||falhou)?movimento(pi/2,440):movimento(2*pi,6100);
   else{
     usar=true;carregar();
     if(tipo==='mais'||tipo==='menos')zoom=limitar(zoom*(tipo==='mais'?1.22:1/1.22),.68,2.2);
     if(tipo==='ArrowLeft'||tipo==='ArrowRight')return movimento((tipo==='ArrowLeft'?-1:1)*(falhou?pi/2:pi/6),340);
     if(tipo==='ArrowUp'||tipo==='ArrowDown')pitch=limitar(pitch+(tipo==='ArrowUp'?1:-1)*.18,-1.1,1.1);
   }
   desenhar();
 }
 for(const b of secao.querySelectorAll('[data-objeto]'))b.onclick=()=>acao(b.dataset.objeto);
 tecido.addEventListener('keydown',e=>{
   if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','+','=','-',' ','Enter'].includes(e.key))return;
   e.preventDefault();
   acao(({Home:'inicio','+':'mais','=':'mais','-':'menos',' ':'girar',Enter:'girar'})[e.key]||e.key);
 });
 tecido.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0)return;
   arrasto={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch,pausa:animado};
   parar();tecido.setPointerCapture(e.pointerId);carregar();
 });
 tecido.addEventListener('pointermove',e=>{
   if(arrasto?.id!==e.pointerId)return;
   const dx=e.clientX-arrasto.x,dy=e.clientY-arrasto.y;
   if(!arrasto.moveu&&Math.hypot(dx,dy)<4)return;
   arrasto.moveu=true;usar=true;
   yaw=arrasto.yaw+dx*pi*1.75/tecido.clientWidth;
   pitch=limitar(arrasto.pitch+dy*pi/tecido.clientHeight,-1.1,1.1);
   desenhar();
 });
 tecido.addEventListener('pointerup',e=>{
   if(arrasto?.id!==e.pointerId)return;
   if(!arrasto.moveu&&!arrasto.pausa)movimento(pi/2,670);
   arrasto=null;
 });
 tecido.addEventListener('lostpointercapture',()=>arrasto=null);
 const proximidade=new IntersectionObserver(([e])=>{
   if(e.isIntersecting&&e.intersectionRatio>.11){carregar();proximidade.disconnect()}
 },{threshold:.12});
 proximidade.observe(secao);
 new IntersectionObserver(([e])=>{if(!e.isIntersecting)parar()}).observe(secao);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)parar()});
 reduzir.addEventListener('change',parar);
 parar();
 return parar;
}


const cenas=[
 ['serra','Na serra','Moletom com o capuz abaixado e as mãos no bolso, na serra.'],
 ['centro','No centro','O corte amplo do moletom em uma caminhada pela cidade.'],
 ['noite','À noite','O capuz por cima do cabelo à luz do anoitecer.']
];

function filmes(grade,ampliar){
 const itens=cenas.map(([id,nome,legenda],i)=>{
   const box=document.createElement('article');
   box.className='filme';
   box.innerHTML=`<video playsinline muted preload="none" poster="./midia/pulso-${id}.webp" aria-label="${legenda}"></video>
    <div class="filme-acoes">
     <button data-play>${play}</button>
     <h3>${nome}</h3>
     <button data-ampliar aria-label="Ampliar vídeo ${nome}">${abrir}</button>
     <input type="range" aria-label="Posição do vídeo ${nome}" min="0" max="1000" step="1" value="0">
    </div><div class="filme-aviso" role="status"></div>`;
   const get=s=>box.querySelector(s);
   const video=get('video'),botao=get('[data-play]'),slider=get('input'),status=get('.filme-aviso');
   const src='./midia/pulso-'+id+'.mp4';
   let raf,espera,meta;
   function progresso(){
     const n=video.duration?Math.round(video.currentTime/video.duration*1000):0;
     slider.value=n;
     slider.style.setProperty('--posicao',n/10+'%');
     slider.setAttribute('aria-valuetext',video.currentTime.toFixed(1).replace('.',',')+' de 5 segundos');
   }
   function pintar(){
     progresso();
     if(!video.paused)raf=requestAnimationFrame(pintar);
   }
   function rotular(){
     botao.innerHTML=video.paused?play:pause;
     botao.setAttribute('aria-label',(video.paused?'Reproduzir':'Pausar')+' vídeo '+nome);
     box.classList.toggle('rodando',!video.paused);
   }
   function carregar(){
     if(!video.getAttribute('src')||video.error)video.src=src;
   }
   function falha(){
     clearTimeout(espera);
     status.textContent='O vídeo não abriu. Toque para tentar de novo.';
     video.pause();rotular();
   }
   function iniciar(){
     status.textContent='';carregar();
     for(const t of itens)if(t.video!==video)t.video.pause();
     if(video.ended||video.currentTime>=4.98)video.currentTime=0;
     video.play().catch(e=>{if(e.name!=='AbortError')falha()});
   }
   function tocar(){if(video.paused)iniciar();else video.pause()}
   function buscar(){
     if(!Number.isFinite(video.duration)||meta===undefined)return;
     video.currentTime=Math.min(video.duration-1/60,meta*video.duration);
     meta=undefined;
   }
   video.onplay=rotular;
   video.onplaying=()=>{
     clearTimeout(espera);status.textContent='';
     rotular();cancelAnimationFrame(raf);pintar();
   };
   video.onwaiting=()=>{
     clearTimeout(espera);
     espera=setTimeout(()=>{if(!video.paused)status.textContent='Carregando vídeo…'},450);
   };
   video.onpause=()=>{
     clearTimeout(espera);cancelAnimationFrame(raf);
     if(!video.error)status.textContent='';
     rotular();progresso();
   };
   video.onerror=falha;
   video.onseeked=progresso;
   video.onloadedmetadata=()=>{if(meta!=null)buscar()};
   slider.oninput=()=>{
     meta=slider.valueAsNumber/1000;
     video.pause();carregar();buscar();
   };
   get('[data-ampliar]').onclick=()=>ampliar(i);
   botao.onclick=video.onclick=tocar;
   rotular();progresso();
   const lugar=document.createElement('div');lugar.className='cena';
   lugar.append(box);grade.append(lugar);
   return {box,video,lugar,iniciar};
 });
 const parar=()=>itens.forEach(item=>item.video.pause());
 const vigiar=new IntersectionObserver(entries=>{
   for(const e of entries)if(!e.isIntersecting)e.target.querySelector('video')?.pause();
 });
 itens.forEach(item=>vigiar.observe(item.box));
 document.addEventListener('visibilitychange',()=>{if(document.hidden)parar()});
 return {itens,parar};
}

const macros={
 capuz:['Capuz duplo','Duas camadas de tecido e cordões no mesmo tom do moletom.'],
 punho:['Punho canelado','O punho ajustado concentra o volume da manga.']
};
export function iniciarInverno({favButton,arrow,comprar}){
 const secao=document.getElementById('pulso');
 // A página continua sendo uma vitrine única. As âncoras também funcionam sem script.
 for(const a of document.querySelectorAll('a[href="#pulso"],a[href="#no-corpo"]')){
   a.addEventListener('click',e=>{
     if(e.button!==0||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return;
     e.preventDefault();
     const bloco=document.querySelector(a.hash);
     if(location.hash!==a.hash)history.pushState(null,'',a.hash);
     const titulo=bloco.querySelector('h2');
     titulo.tabIndex=-1;titulo.focus({preventScroll:true});
     bloco.scrollIntoView({behavior:reduzir.matches?'instant':'smooth'});
   });
 }
 secao.querySelector('[data-preco]').textContent=reais(pulso.preco);
 secao.querySelector('.pulso-salvar').innerHTML=favButton(pulso.id);
 const parar3d=configurarObjeto(secao);
 const dialog=document.createElement('dialog');
 dialog.className='ampliacao-pulso';
 dialog.setAttribute('aria-label','Detalhes do moletom Pulso');
 dialog.innerHTML=`<button class="sair-pulso" aria-label="Fechar ampliação" autofocus>${fechar}</button>
   <div class="tela-pulso"></div>
   <div class="base-pulso"><div class="legenda-pulso" aria-live="polite"></div>
    <button class="proxima-cena" aria-label="Avançar">${arrow(true,21)}</button>
    <button data-pulso>Comprar</button></div>`;
 document.body.append(dialog);
 const tela=dialog.querySelector('.tela-pulso'),legenda=dialog.querySelector('.legenda-pulso');
 const proximo=dialog.querySelector('.proxima-cena');
 const {itens,parar}=filmes(document.querySelector('.filmes-pulso'),expandir);
 let atual,detalhe;
 function devolver(){
   if(atual){atual.video.pause();atual.lugar.append(atual.box);atual=null}
 }
 function revelar(){
   parar3d();
   if(!dialog.open)dialog.showModal();
 }
 function expandir(i){
   parar();devolver();detalhe=null;
   atual=itens[i];
   tela.replaceChildren(atual.box);
   legenda.textContent='Moletom Pulso';
   proximo.setAttribute('aria-label','Próximo vídeo');
   revelar();atual.iniciar();
 }
 function ampliarCostura(nome){
   parar();devolver();detalhe=nome;
   const [titulo,descricao]=macros[nome];
   tela.innerHTML=`<button class="macro-pulso" aria-label="Ampliar tecido" aria-pressed="false"><img alt="${descricao}" src="./midia/pulso-${nome}.webp"></button>`;
   const botao=tela.firstChild;
   botao.onclick=e=>{
     const on=botao.classList.toggle('perto');
     botao.setAttribute('aria-pressed',on);
     botao.setAttribute('aria-label',on?'Afastar tecido':'Ampliar tecido');
     const rect=botao.getBoundingClientRect();
     botao.style.setProperty('--foco',e.detail?(e.clientX-rect.x)+'px '+(e.clientY-rect.y)+'px':'center');
   };
   legenda.innerHTML=`<h3>${titulo}</h3><p>${descricao}</p>`;
   proximo.setAttribute('aria-label','Próximo detalhe');
   revelar();
 }
 function avancar(passo){
   if(atual)expandir((itens.indexOf(atual)+passo+itens.length)%itens.length);
   else ampliarCostura(detalhe==='capuz'?'punho':'capuz');
 }
 proximo.onclick=()=>avancar(1);
 dialog.onkeydown=e=>{
   if(e.target.type==='range')return;
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
     e.preventDefault();avancar(e.key==='ArrowLeft'?-1:1);
   }
 };
 dialog.querySelector('.sair-pulso').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{devolver();tela.replaceChildren()});
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 for(const b of secao.querySelectorAll('[data-costura]'))b.onclick=()=>ampliarCostura(b.dataset.costura);
 for(const b of document.querySelectorAll('[data-pulso]')){
   b.insertAdjacentHTML('beforeend',arrow(true,22));
   b.onclick=()=>{if(dialog.open)dialog.close();parar();parar3d();comprar()};
 }
 const guardar=new MutationObserver(()=>{
   if(document.querySelector('dialog[open]:not(.ampliacao-pulso)')){parar();parar3d()}
 });
 for(const d of document.querySelectorAll('dialog:not(.ampliacao-pulso)'))guardar.observe(d,{attributes:true,attributeFilter:['open']});
 return ()=>{parar();parar3d();if(dialog.open)dialog.close()};
}
