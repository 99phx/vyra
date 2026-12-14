// Posição dos pontos de entrada nos looks. As armações só existem dentro do provador.
export const alturaOlhos=[326,425,338,341,321,367].map(y=>y/27.2);
const play='<path d="M7 4.8 19 12 7 19.2Z" fill="currentColor" stroke="none"/>';
const pause='<path d="M8 5V19M16 5V19" stroke-width="3"/>';
const limitar=n=>Math.max(0,Math.min(2,n));
const posicao=t=>limitar(t<=2?t:4-t);

export function provar(alvo,p,estado,reduzir,aviso,anterior){
 const nome='./midia/prova-'+p.modelo+'-'+p.tom;
 const imagem=nome+'.webp';
 alvo.innerHTML=`<div class="prova-rosto" data-item="${p.id}">
   <video class="retrato" muted playsinline preload="auto" poster="${imagem}" aria-label="${p.nome} no rosto da modelo"></video>
   <div class="prova-controles">
    <button type="button" data-virar aria-pressed="false"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"></svg><span></span></button>
    <div class="trilho"><input type="range" aria-label="Ângulo do rosto" min="0" max="120" value="60" step="1"></div>
    <button type="button" data-frente aria-label="Voltar à vista frontal" title="Voltar à vista frontal"><svg width="18" height="18" viewBox="0 0 24 24" stroke-width="1.7" aria-hidden="true"><path d="M4 11a8.5 8.5 0 1 1 2 7M4 4v7h7"/></svg></button>
   </div>
 </div>`;
 const bloco=alvo.firstElementChild,v=bloco.querySelector('video'),botao=bloco.querySelector('[data-virar]'),trilho=bloco.querySelector('input');
 if(anterior)bloco.append(anterior);
 const revelar=()=>{anterior?.remove();anterior=null};
 const ac=new AbortController(),ouvir=(el,n,fn)=>el.addEventListener(n,fn,{signal:ac.signal});
 let ativo=true,pronto=false,animando=false,coordenada,espera,quadro,ponteiro,ultima,percorrido,partida;
 const solicitar=()=>{
   quadro=v.requestVideoFrameCallback?v.requestVideoFrameCallback(passo):requestAnimationFrame(passo);
 };
 function desenhar(n){
   estado.angulo=limitar(n);
   const f=Math.round(estado.angulo*60);
   trilho.value=f;
   trilho.style.setProperty('--prova',f/1.2+'%');
   trilho.setAttribute('aria-valuetext',f===60?'De frente':Math.round(Math.abs(f-60)*100/60)+'% para a '+(f<60?'esquerda':'direita'));
 }
 function controle(valor){
   animando=valor;
   botao.setAttribute('aria-pressed',valor);
   botao.querySelector('span').textContent=valor?'Pausar':'Virar rosto';
   botao.querySelector('svg').innerHTML=valor?pause:play;
 }
 function pausar(){
   clearTimeout(espera);
   if(quadro!=null){
     if(v.cancelVideoFrameCallback)v.cancelVideoFrameCallback(quadro);
     else cancelAnimationFrame(quadro);
     quadro=null;
   }
   if(animando&&pronto)desenhar(posicao(v.currentTime));
   v.pause();controle(false);
 }
 function buscar(n){
   desenhar(n);
   if(!pronto)return;
   if(v.seeking){coordenada=n;return}
   coordenada=null;
   if(Math.abs(v.currentTime-n)>.007)v.currentTime=n;
 }
 function pararEm(n){pausar();buscar(n)}
 function passo(_,m){
   if(!ativo||!animando)return;
   const tempo=m?.mediaTime??v.currentTime;
   const delta=tempo-ultima;
   percorrido+=delta< -2?4+delta:Math.max(0,delta);
   ultima=tempo;desenhar(posicao(tempo));
   if(percorrido>=3.982){pararEm(partida);return}
   solicitar();
 }
 function girar(){
   if(!pronto||animando||!ativo||document.hidden)return;
   clearTimeout(espera);
   coordenada=null;
   partida=estado.angulo;ultima=partida;percorrido=0;
   if(Math.abs(v.currentTime-partida)>.01)v.currentTime=partida;
   controle(true);
   v.play().then(()=>{if(ativo&&animando&&quadro==null)solicitar()}).catch(()=>{if(ativo&&v.paused)pausar()});
 }
 function falhou(){
   if(!ativo)return;
   pausar();pronto=false;revelar();clearTimeout(atraso);ac.abort();
   bloco.querySelector('.prova-controles').hidden=true;
   v.hidden=true;
   const foto=new Image();foto.src=imagem;foto.alt=p.nome+' de frente';foto.className='foto-reserva';
   foto.onerror=()=>{foto.onerror=null;foto.src=estado.reserva;foto.classList.add('so-produto');foto.alt=p.nome};
   bloco.append(foto);aviso.textContent='Movimento indisponível. Veja a imagem ou abra o 3D.';
 }
 botao.disabled=true;controle(false);desenhar(estado.angulo);
 v.muted=true;v.loop=true;v.playsInline=true;
 ouvir(v,'error',falhou);
 const atraso=setTimeout(()=>{if(ativo&&botao.disabled)falhou()},12000);
 ouvir(v,'loadedmetadata',()=>{
   if(pronto||!ativo)return;
   pronto=true;buscar(estado.angulo);
 });
 ouvir(v,'seeked',()=>{
   if(coordenada!=null&&!animando){const n=coordenada;coordenada=null;buscar(n)}
   if(!botao.disabled)return;
   revelar();clearTimeout(atraso);botao.disabled=false;
   bloco.classList.add('pronta');
   if(estado.entrada&&!reduzir.matches&&!document.hidden&&!ponteiro&&!animando)espera=setTimeout(girar,600);
   estado.entrada=false;
 });
 ouvir(v,'canplay',()=>{
   if(botao.disabled&&!v.seeking&&estado.angulo===0){
     revelar();clearTimeout(atraso);botao.disabled=false;bloco.classList.add('pronta');estado.entrada=false;
   }
 });
 ouvir(botao,'click',()=>animando?pausar():girar());
 ouvir(bloco.querySelector('[data-frente]'),'click',()=>pararEm(1));
 ouvir(trilho,'input',()=>pararEm(+trilho.value/60));
 ouvir(trilho,'pointerdown',pausar);
 ouvir(trilho,'keydown',e=>{
   if(e.key===' '){e.preventDefault();animando?pausar():girar()}
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
     e.preventDefault();pararEm(limitar(estado.angulo+(e.key==='ArrowLeft'?-.1:.1)));
   }
 });
 ouvir(v,'pointerdown',e=>{
   if(!e.isPrimary||e.button!==0)return;
   const movendo=animando;
   pausar();estado.entrada=false;
   ponteiro={x:e.clientX,pos:estado.angulo,id:e.pointerId,movendo,mudou:false};
   v.setPointerCapture(e.pointerId);
 });
 ouvir(v,'pointermove',e=>{
   if(ponteiro?.id!==e.pointerId)return;
   const dx=e.clientX-ponteiro.x;
   if(Math.abs(dx)>3)ponteiro.mudou=true;
   if(ponteiro.mudou)buscar(limitar(ponteiro.pos+dx*3/v.clientWidth));
 });
 ouvir(v,'pointerup',e=>{
   if(ponteiro?.id!==e.pointerId)return;
   if(!ponteiro.mudou&&!ponteiro.movendo)girar();
   ponteiro=null;
 });
 ouvir(v,'lostpointercapture',()=>{ponteiro=null});
 ouvir(document,'visibilitychange',()=>{if(document.hidden)pausar()});
 ouvir(reduzir,'change',()=>{if(reduzir.matches)pausar()});
 v.src=nome+'.mp4';
 return ()=>{ativo=false;clearTimeout(atraso);pausar();ac.abort();v.removeAttribute('src');v.load()};
}
