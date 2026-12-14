import {enviarPedido,destino} from './pedido.mjs';
import {iniciarInverno} from './inverno.js';
import {iniciarVitrine} from './vitrine.js';
import {marcadores,miniatura,abrirEstudio,iniciarEstudio} from './estilo.js';
import {fonte} from './midias.mjs';
import {angulos,medidas,looks,numero,pulso,produtos,calcular,varianteValida,reais,desconto} from './catalogo.mjs';

const $=(s,root=document)=>root.querySelector(s), all=(s,root=document)=>[...root.querySelectorAll(s)];
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(v,b)), mod=(x,n)=>(x%n+n)%n;
const small=matchMedia('(max-width:749px)'), reduce=matchMedia('(prefers-reduced-motion:reduce)');
const behavior=()=>reduce.matches?'instant':'smooth';
const icon=(path,w=20,h=w,view='0 0 24 24',sw=1.4)=>`<svg width="${w}" height="${h}" viewBox="${view}" stroke-width="${sw}" aria-hidden="true"><path d="${path}"/></svg>`;
const xIcon=icon('M5 5l14 14M19 5L5 19',18),plus=icon('M12 4v16M4 12h16'),check=icon('M4.5 12.5l5 5L19.5 7');
const arrow=(next,w=26)=>icon(next?'M1 7h24M19 1l6 6-6 6':'M25 7H1M7 1L1 7l6 6',w,14,'0 0 26 14',1.3);
const giroIcon=icon('M3 11a9 9 0 1 1 2 7 M3 5v6h6',17);
const key='vyra-sacola-v1', dialog=$('#bag-dialog');
const scrollInto=(el)=>el.scrollIntoView({behavior:behavior(),block:'nearest',inline:'nearest'});
function toast(message){
  const status=$('#bag-status');
  status.textContent=message;status.classList.add('on');
  clearTimeout(toast.timer);toast.timer=setTimeout(()=>status.classList.remove('on'),2500);
}
function readBag(){
  try{
    const seen=new Set();
    return JSON.parse(localStorage.getItem(key)||'[]').filter(v=>{
      if(!varianteValida(v))return false;
      const k=v.id+'_'+v.tamanho;
      if(seen.has(k))return false;
      seen.add(k);return true;
    }).slice(0,50).map(({id,tamanho,qtd})=>({id,tamanho,qtd}));
  }catch{return []}
}
let bag=readBag();
const favKey='vyra-favoritos-v1';
function loadFavorites(){
  try{return new Set(JSON.parse(localStorage.getItem(favKey)||'[]').filter(id=>produtos.has(id)||looks.some((_,i)=>'look'+i===id)))}catch{return new Set()}
}
let favorites=loadFavorites();
const heart=(on=false,size=21)=>icon('M20.8 5.7a5.55 5.55 0 0 0-7.85 0L12 6.65l-.95-.95a5.55 5.55 0 0 0-7.85 7.85L12 22l8.8-8.45a5.55 5.55 0 0 0 0-7.85Z',size).replace('<path','<path fill="'+(on?'currentColor':'none')+'"');
const favName=id=>produtos.get(id)?.nome||looks[Number(id.slice(4))].nome;
const favLabel=id=>(favorites.has(id)?'Remover dos favoritos — ':'Favoritar — ')+favName(id);
const favButton=id=>`<button type="button" data-fav="${id}" class="favoritar" aria-label="${favLabel(id)}" aria-pressed="${favorites.has(id)}">${heart(favorites.has(id),17)}</button>`;
function updateFav(){
  const header=$('#favorites');
  header.innerHTML=heart(false)+(favorites.size?'<span>'+favorites.size+'</span>':'');
  header.setAttribute('aria-label','Meus favoritos, '+favorites.size);
  all('[data-fav]').forEach(b=>{
    const id=b.dataset.fav;
    b.setAttribute('aria-label',favLabel(id));b.setAttribute('aria-pressed',favorites.has(id));
    b.innerHTML=heart(favorites.has(id),17);
  });
}
function guide(){
  return `<div class="guia"><p>Medidas do corpo em centímetros. Tabela ilustrativa para teste.</p>
    <table><thead><tr><th>Parte de cima</th><th>Jeans</th><th>Busto</th><th>Cintura</th><th>Quadril</th></tr></thead>
    <tbody>${medidas.map(l=>'<tr>'+l.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')}</tbody></table>
    <p>Passe a fita pela parte mais larga do busto e do quadril. Para a cintura, meça a parte mais estreita do tronco, sem apertar.</p></div>`;
}
const guideLink='<button type="button" class="guide-link">Guia de medidas</button>';
const inBag=id=>bag.some(v=>v.id===id);
function thumb(id,number=false){
  const p=produtos.get(id);
  if(p.tipo)return miniatura(p);
  return `<span class="media"><img loading="lazy" decoding="async" src="${p.foto}" alt="">${number?'<span class="num">'+(p.j+1)+'</span>':''}</span>`;
}
function makePicker(id){
  const p=produtos.get(id);
  return `<div class="picker" id="pick-${id}" data-peca="${id}" hidden>
    <div class="picker-head">${thumb(id)}<div><h3>${p.nome}</h3><p>${reais(p.preco)}</p></div>
    <button class="icon" data-dismiss aria-label="Fechar tamanhos">${xIcon}</button></div>
    <fieldset><legend>Escolha o tamanho</legend>${guideLink}<div class="options">${p.tamanhos.map(t=>`<label><input type="radio" name="sz-${id}" value="${t}"><span>${t}</span></label>`).join('')}</div></fieldset>
    <button class="cta" data-confirm="${id}" disabled>Adicionar à sacola<span class="sr"> — ${p.nome}</span></button>
  </div>`;
}
function panel(l,i){
  const full=l.pecas.reduce((sum,p)=>sum+p.preco,0), reduced=reais(full-desconto(full));
  return `<div class="rw__look-panel" data-rw-panel="${i}" hidden>
    <div class="mhead"><span>${l.nome}</span><span class="label">3 peças</span>${favButton('look'+i)}</div>
    <ul class="rw__items">${l.pecas.map((p,j)=>`
      <li class="rw__item" id="row-${p.id}" data-j="${j}" style="--i:${j+1}">
        <button data-product="${p.id}" tabindex="-1" aria-hidden="true">${thumb(p.id,true)}</button>
        <div class="info"><span class="vendor">VYRA</span>
        <button class="name" data-product="${p.id}">${p.nome}</button><span class="price">${reais(p.preco)}</span></div>
        ${favButton(p.id)}<button class="add icon" aria-controls="pick-${p.id}" data-add="${p.id}"></button>
        ${makePicker(p.id)}
      </li>`).join('')}</ul>
    <div class="rw__bundle">
      <p class="msg" role="status" aria-live="polite"></p>
      <div class="bundle-row"><div>Complete o look<small>10% de desconto nas 3 peças</small></div><div class="bundle-price"><s>${reais(full)}</s>${reduced}</div></div>
      <button class="cta" data-all><span class="desktop">Adicionar look à sacola</span><span class="mobile">Adicionar look — ${reduced}</span>${arrow(true,22)}</button>
    </div>
  </div>`;
}
function figure(l,i,hero=false,clone=false){
  const label='Look '+numero(i+1)+' — '+l.nome;
  return `<div class="${hero?'rw__hero':'rw__model'}" data-index="${i}" style="--fit:${l.fit};--foot:${l.foot}" ${clone?'data-rw-clone':''} aria-hidden="true">
    <span class="rw__shadow"></span><div class="rw__figure"><div class="rw__art">
    <img data-model-image draggable="false" width="1100" height="1956" loading="eager" decoding="sync" src="${l.foto}" alt="${l.descricao}">
    <button tabindex="-1" class="${hero?'rw__zoom':'rw__hit'}" aria-label="${hero?'Abrir ':''}${label}"></button>${hero?marcadores(i,true):''}</div></div>
  </div>`;
}
const N=looks.length*Math.ceil(8/looks.length),step=2*Math.PI/N;
function spring(s,goal,dt){
  const h=dt/3;
  for(let n=0;n<3;n++){
    s.v+=(-95*(s.x-goal)-2*Math.sqrt(95)*s.v)*h;
    s.x+=s.v*h;
  }
}
class Runway extends HTMLElement{
  connectedCallback(){
    this.abort=new AbortController();
    this.on=(el,event,fn,options={})=>el.addEventListener(event,fn,{...options,signal:this.abort.signal});
    this.stage=$('.rw__stage',this);this.lb=$('.rw__lb',this);
    this.index=this.target=0;this.visible=!this.hidden;
    const offset=reduce.matches?0:1.15;
    this.ring={x:-offset,v:0};
    const actors=$('.rw__actors',this);
    actors.innerHTML=Array.from({length:N},(_,a)=>figure(looks[a%6],a%6,false,a>=6)).join('');
    this.bodies=all('.rw__model',actors).map((el,a)=>({el,x:a+offset,v:0,g:a+offset,goal:a,from:null}));
    $('.rw__heroes',this).innerHTML=looks.map((l,i)=>figure(l,i,true)).join('');
    this.heroes=all('.rw__hero',this);
    this.heroes.forEach((el,i)=>this.probe(i));
    for(const img of all('[data-model-image]',this)){
      const reveal=()=>img.classList.add('decoded');
      this.on(img,'load',reveal);
      if(img.complete&&img.naturalWidth)reveal();
    }
    $('.rw__controls',this).innerHTML=`
      <button class="icon prev" aria-label="Look anterior">${arrow(false)}</button>
      <div class="ticks">${looks.map((l,i)=>`<button class="tick" data-go="${i}" aria-label="Look ${i+1} — ${l.nome}"><span class="bar"></span><span>${numero(i+1)}<b>&nbsp;&nbsp;${l.nome}</b></span></button>`).join('')}</div>
      <button class="icon auto"></button>
      <button class="icon next" aria-label="Próximo look">${arrow(true)}</button>`;
    this.ticks=all('.tick',this);
    $('#panels',this).innerHTML=looks.map(panel).join('');
    this.panels=all('.rw__look-panel',this);
    const ph=$('.rw__panel-head',this);
    ph.insertAdjacentHTML('beforeend',favButton('look0'));
    this.measure();this.select(0,true);
    this.sheet=document.createElement('dialog');this.sheet.className='sheet';
    this.sheet.setAttribute('aria-label','Escolha seu tamanho');document.body.append(this.sheet);
    this.events();this.gestures();
    this.play(!this.hidden && !reduce.matches && this.dataset.autoplay==='true');
    this.update();
    this.ro=new ResizeObserver(()=>this.measure());this.ro.observe(this.stage);
    this.io=new IntersectionObserver(([event])=>{this.visible=!this.hidden&&event.isIntersecting;this.kick()});
    this.io.observe(this);
    this.classList.add('intro');
    this.introTimer=setTimeout(()=>this.classList.remove('intro'),1900);
    this.kick();
  }
  disconnectedCallback(){
    this.abort.abort();this.io?.disconnect();this.ro?.disconnect();
    cancelAnimationFrame(this.raf);cancelAnimationFrame(this.cursorFrame);clearTimeout(this.timer);
    clearTimeout(this.lbTimer);clearTimeout(this.introTimer);clearTimeout(this.resizeTimer);
    this.stopVideo?.();this.dock();this.sheet?.remove();
  }
  probe(i){
    const img=new Image();
    img.onload=()=>{
      try{
        const c=document.createElement('canvas'),w=c.width=48,h=c.height=Math.round(48*img.height/img.width);
        const ctx=c.getContext('2d');ctx.drawImage(img,0,0,w,h);
        const pixels=ctx.getImageData(0,0,w,h).data;
        for(let y=h-1;y>=0;y--)for(let x=0;x<w;x++)if(pixels[(y*w+x)*4+3]>40){
          const f=clamp((h-1-y)/h,0,.4);
          all('[data-index="'+i+'"]',this).forEach(el=>el.style.setProperty('--foot',f));
          return;
        }
      }catch{/* Se a origem do arquivo restringir a leitura, usar a linha de base. */}
    };
    img.src=looks[i].foto;
  }
  measure(){
    const m=small.matches;
    if(this.hidden)return;
    if(this.vw!==innerWidth||!this.vh||Math.abs(innerHeight-this.vh)>=160){this.vw=innerWidth;this.vh=innerHeight}
    this.style.setProperty('--frame',(m?this.vh*1.09:Math.max(380,innerHeight-$('.site-header').offsetHeight))+'px');
    const {width:w,height:h}=this.stage.getBoundingClientRect();
    this.w=w;this.h=h;this.unit=m?Math.max(90,w*.32*1.6):Math.max(120,w*.3);
    const size=Math.max(200,Math.round(m?h-42:(h-52)/1.08));
    this.modelW=size*.5625;
    for(const [k,v] of Object.entries({'rw-model-h':size+'px',hx:(m?.3:.5)*w+'px',hy:m?'22px':'34px',fs:m?1:1.08}))this.stage.style.setProperty('--'+k,v);
    if(this.mobile!==undefined&&this.mobile!==m){
      this.bodies.forEach((b,a)=>Object.assign(b,{x:mod(a-this.target,N),g:mod(a-this.target,N),goal:mod(a-this.target,N),v:0,from:null}));
      this.ring={x:this.target,v:0};
      this.dock();this.update();
    }
    this.mobile=m;
    if(this.zoomed)this.sizeZoom();
    this.kick();
  }
  put(b,x,bottom,scale,alpha,blur,z){
    const s=b.el.style;
    if(x+this.modelW*scale/2 < -4 || x-this.modelW*scale/2 > this.w+4)alpha=0;
    if(alpha<.01){s.visibility='hidden';s.opacity='0';s.pointerEvents='none';return}
    s.visibility='visible';s.opacity=alpha.toFixed(3);s.pointerEvents=alpha<.5?'none':'auto';
    s.transform=`translate3d(${x.toFixed(3)}px,${-bottom.toFixed(3)}px,0) translateX(-50%) scale(${scale.toFixed(5)})`;
    s.zIndex=z;const filter=blur>.05?'blur('+blur.toFixed(1)+'px)':'';
    if(s.filter!==filter)s.filter=filter;
  }
  kick(){
    if(!this.raf&&this.visible&&!document.hidden&&this.isConnected)this.raf=requestAnimationFrame(t=>this.frame(t));
  }
  frame(t){
    this.raf=null;
    const dt=this.last?Math.min(.034,(t-this.last)/1000):1/60;
    const mobile=small.matches,w=this.w,h=this.h,instant=reduce.matches;
    let settled=!this.dragging;
    if(!mobile){
      const s=this.ring;
      spring(s,this.target,dt);
      if(instant||Math.abs(s.x-this.target)<.0005&&Math.abs(s.v)<.0005){s.x=this.target;s.v=0}
      else settled=false;
      this.bodies.forEach((b,a)=>{
        const phi=(a-s.x)*step,c=Math.cos(phi),slots=Math.acos(clamp(c,-1,1))/step;
        const depth=.62*w*(1-c),persp=1.65*w/(1.65*w+depth);
        const scale=persp*(1+.08*clamp(1-slots)),x=.5*w+.62*w*Math.sin(phi)*persp;
        const bottom=h-(.36*h+(.64*h-34)*persp);
        this.put(b,x,bottom,scale,settled&&slots<.02?0:clamp((c+.55)/.3),slots<=1?1.8*slots:Math.min(1.8+(slots-1)*2,6.5),Math.round(scale*1000));
      });
    }else{
      this.bodies.forEach((b,a)=>{
        const goal=mod(a-this.target,N);
        if(Math.abs(goal-b.goal)>N/2)b.from=b.x;
        b.goal=goal;
        const tau=this.dragging?.016:b.from!==null?.1:.03+.04*Math.min(goal,4);
        b.g+=(goal-b.g)*(1-Math.exp(-dt/tau));spring(b,b.g,dt);
        if(instant||Math.abs(b.x-goal)<.0006&&Math.abs(b.v)<.0006){b.x=b.g=goal;b.v=0}
        else settled=false;
        if(Math.abs(b.x-goal)<.02)b.from=null;
      });
      this.bodies.forEach(b=>{
        let k=b.x,e=-1;
        if(b.from!==null){
          const u=clamp(Math.abs(k-b.from)/Math.abs(b.goal-b.from));
          if(b.goal>b.from){if(u<.5)e=2.8*u;else k=b.goal+2*(1-u)}
          else if(u<.5)k=b.from+2*u;else e=2.8*(1-u);
        }else if(k<0)e=Math.min(-k,1.4);
        if(e>=0)this.put(b,w*(.3-.55*e),22-22*e,1+.14*e,Math.max(0,1-1.05*e),4*Math.min(e,1),1100);
        else this.put(b,w*(.3+.32*k),22+22*k,.76**k,settled&&k<.02?0:k<=3?1-.13*k:Math.max(0,.61*(4-k)),Math.min(.9*k,3.2),1000-Math.round(10*k));
      });
    }
    this.classList.toggle('rw--still',settled);
    this.last=settled?0:t;
    if(!settled)this.kick();
  }
  play(yes){
    this.playing=yes;
    const btn=$('.auto',this);
    btn.setAttribute('aria-pressed',String(yes));
    btn.setAttribute('aria-label',yes?'Pausar passarela':'Reproduzir passarela');
    btn.innerHTML=`<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" style="stroke:none;fill:currentColor"><path d="${yes?'M6.5 4.5h3.5v15H6.5zM14 4.5h3.5v15H14z':'M7 4.5v15l12.5-7.5z'}"/></svg>`;
    this.restart();
  }
  restart(){
    clearTimeout(this.timer);
    this.ticks.forEach(t=>t.classList.remove('run'));
    if(!this.playing)return;
    const tick=this.ticks[this.index];void tick.offsetWidth;tick.classList.add('run');
    this.timer=setTimeout(()=>{
      if(this.playing&&this.visible&&!this.dragging&&!document.hidden&&!this.hovered&&!this.zoomed&&!dialog.open&&!this.sheet.open)this.move(this.target+1);
      else this.restart();
    },Number(this.dataset.speed));
  }
  select(i,initial=false){
    if(!initial){this.closeZoom(true);this.clearReturn();this.dock();this.hot(-1);this.combo=null}
    this.index=i;this.panel=this.panels[i];
    $('.rw__panel-head [data-fav]',this).outerHTML=favButton('look'+i);
    this.style.setProperty('--progress',(i+1)/6);
    this.heroes.forEach((el,j)=>{
      el.classList.toggle('is-on',j===i);el.setAttribute('aria-hidden',j!==i);
      $('button',el).tabIndex=j===i?0:-1;
      this.panels[j].hidden=j!==i;
      this.ticks[j].setAttribute('aria-current',j===i);
      this.ticks[j].classList.toggle('past',j<i);
    });
    this.bodies.forEach((b,a)=>{
      b.rank=mod(a-Math.round(this.target)+6,12)-6;
      const tab=b.rank!==0&&(small.matches?b.rank>=1&&b.rank<=3:Math.abs(b.rank)<=2);
      b.el.setAttribute('aria-hidden',!tab);$('button',b.el).tabIndex=tab?0:-1;
    });
    if(!initial){
      $('[data-rw-live]',this).textContent='Look '+(i+1)+' — '+looks[i].nome;
      const sweep=$('.rw__sweep',this);sweep.classList.remove('sweeping');
      void sweep.offsetWidth;sweep.classList.add('sweeping');
      this.update();this.restart();
    }
  }
  move(target){
    this.target=Math.round(target);this.classList.remove('rw--still');
    this.select(mod(this.target,6));this.kick();
  }
  go(i){let d=mod(i-this.index,6);if(d>3)d-=6;this.move(Math.round(this.target)+d)}
  events(){
    this.on(window,'resize',()=>{clearTimeout(this.resizeTimer);this.resizeTimer=setTimeout(()=>this.measure(),120)});
    this.on(document,'visibilitychange',()=>{this.last=0;this.restart();this.kick()});
    this.on(reduce,'change',()=>{if(reduce.matches)this.play(false);this.kick()});
    this.on(window,'storage',e=>{if(e.key===favKey){favorites=loadFavorites();updateFav()}if(e.key===key&&!submitting){bag=readBag();this.update();if(dialog.open)showBag()}});
    const aside=$('.rw__panel',this);
    this.on(aside,'pointerenter',e=>{if(e.pointerType==='mouse')this.hovered=true});
    this.on(aside,'pointerleave',()=>{this.hovered=false;this.restart()});
    this.on(this.stage,'keydown',e=>{
      if(['ArrowLeft','ArrowRight'].includes(e.key)){
        e.preventDefault();this.move(this.target+(e.key==='ArrowLeft'?-1:1));this.stage.focus({preventScroll:true});
      }
    });
    this.on(document,'keydown',e=>{
      if(e.key!=='Escape'||$('#studio').open||dialog.open||$('.size-guide[open]'))return;
      if(this.sheet.open){e.preventDefault();this.dock(true)}
      else if(this.zoomed)this.closeZoom();
      else {const p=$('.picker:not([hidden])',this.panel);if(p)this.hidePicker(p.dataset.peca,true)}
    });
    this.on(this.sheet,'cancel',e=>{e.preventDefault();this.dock(true)});
    this.on(this.sheet,'click',e=>{
      if(e.target.closest('[data-dismiss]')||e.target===this.sheet&&e.clientY<this.sheet.getBoundingClientRect().top)this.dock(true);
      const btn=e.target.closest('[data-confirm]');if(btn)this.confirm(btn.dataset.confirm);
    });
    const pick=e=>{
      const p=e.target.closest('.picker');
      if(p&&e.target.matches('input')){this.play(false);$('[data-confirm]',p).disabled=false}
    };
    this.on(this,'change',pick);this.on(this.sheet,'change',pick);
    this.on(this,'click',e=>{
      const b=e.target.closest('button');
      if(e.target.closest('.rw__panel'))this.play(false);
      if(e.target.matches('.rw__lb,.lb-stage,.lb-top'))return this.closeZoom();
      if(!b)return;
      const d=b.dataset;
      if(d.style){
        if(!this.zoomed)this.openZoom();
        if(!this.lb.classList.contains('turning'))abrirEstudio(d.style,this.index);
      }
      else if(b.matches('.rw__zoom'))this.openZoom();
      else if(b.matches('.rw__hit')){
        const rank=this.bodies.find(v=>v.el===b.parentElement.closest('.rw__model')).rank;
        if(!rank)this.openZoom();else this.move(this.target+rank);
      }
      else if(b.matches('.next,.prev'))this.move(this.target+(b.matches('.next')?1:-1));
      else if(b.matches('.auto'))this.play(!this.playing);
      else if('go' in d)this.go(+d.go);
      else if(b.matches('.close'))this.closeZoom();
      else if('pin' in d)this.hot(+d.pin,true);
      else if('turn' in d)this.turn?.(null);
      else if('full' in d)this.turn?.(0,true);
      else if('angle' in d)this.turn?.(+d.angle);
      else if(d.product)showProduct(d.product);
      else if(d.add)this.togglePicker(d.add);
      else if(d.confirm)this.confirm(d.confirm);
      else if('all' in d)this.bundle();
    });
    const hovers='.pin,.rw__item';
    this.on(this,'pointerover',e=>{const el=e.target.closest(hovers);if(el&&e.pointerType==='mouse')this.hot(+el.dataset.j)});
    this.on(this,'pointerout',e=>{const el=e.target.closest(hovers);if(el&&!el.contains(e.relatedTarget))this.hot(-1)});
    this.on(this,'focusin',e=>{const el=e.target.closest(hovers);if(el)this.hot(+el.dataset.j)});
    this.on(this,'focusout',e=>{if(e.target.closest(hovers))this.hot(-1)});
  }
  gestures(){
    const s=this.stage,c=$('.rw__cursor',s);
    let drag,acc=0,lock=0,ignore=0,x=0,y=0,tx=0,ty=0;
    const follow=()=>{
      this.cursorFrame=0;
      const k=reduce.matches?1:.18;
      x+=(tx-x)*k;y+=(ty-y)*k;c.style.transform=`translate3d(${x}px,${y}px,0)`;
      if(Math.abs(x-tx)+Math.abs(y-ty)>.2)this.cursorFrame=requestAnimationFrame(follow);
    };
    this.on(s,'pointerleave',()=>c.classList.remove('visible','dot'));
    this.on(s,'pointerdown',e=>{
      if(e.button!==0||!e.isPrimary)return;
      drag={start:e.clientX,y:e.clientY,id:e.pointerId,target:this.target,samples:[[e.clientX,e.timeStamp]]};
    });
    const end=e=>{
      if(!drag||e.pointerId!==drag.id)return;
      if(this.dragging){
        const [sx,time]=drag.samples[0],vx=(e.clientX-sx)/Math.max(1,e.timeStamp-time);
        const dx=e.clientX-drag.start,from=Math.round(drag.target);
        let to=Math.round(this.target-vx*160/this.unit);
        if(small.matches)to=from-(Math.abs(dx)>30||Math.abs(vx)>.3?Math.sign(dx||vx):0);
        else if(to===from&&Math.abs(vx)>.3)to-=Math.sign(vx);
        this.dragging=false;ignore=performance.now()+80;c.classList.remove('down');
        this.move(clamp(to,from-2,from+2));
      }
      drag=null;
    };
    this.on(s,'pointermove',e=>{
      if(e.pointerType==='mouse'){
        const r=s.getBoundingClientRect();tx=e.clientX-r.left;ty=e.clientY-r.top;
        if(!c.classList.contains('visible')){x=tx;y=ty;c.classList.add('visible')}
        c.classList.toggle('dot',!this.dragging&&e.target.matches('.rw__hit'));
        c.firstChild.textContent=!this.dragging&&e.target.matches('.rw__zoom')?'Ver':'Arraste';
        if(!this.cursorFrame)follow();
      }
      if(!drag||e.pointerId!==drag.id)return;
      if(!e.buttons&&e.pointerType==='mouse')return end(e);
      const dx=e.clientX-drag.start,dy=e.clientY-drag.y;
      if(!this.dragging){
        if(Math.abs(dx)>8&&Math.abs(dx)>1.2*Math.abs(dy)){
          this.dragging=true;s.setPointerCapture(e.pointerId);c.classList.add('down');
        }else{if(Math.abs(dy)>10)drag=null;return}
      }
      drag.samples.push([e.clientX,e.timeStamp]);if(drag.samples.length>6)drag.samples.shift();
      this.target=drag.target-dx/this.unit;this.kick();
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture'])this.on(s,type,end);
    this.on(s,'click',e=>{if(performance.now()<ignore){e.preventDefault();e.stopPropagation()}},{capture:true});
    this.on(s,'wheel',e=>{
      if(Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;
      e.preventDefault();if(performance.now()<lock)return;
      acc+=e.deltaX;
      if(Math.abs(acc)>45){this.move(this.target+Math.sign(acc));acc=0;lock=performance.now()+520}
    },{passive:false});
  }
  hot(j,scroll=false){
    all('.hot',this).forEach(el=>el.classList.remove('hot'));
    if(j<0)return;
    const row=$('[data-j="'+j+'"]',this.panel);
    row?.classList.add('hot');$('.pin[data-j="'+j+'"]',this.lb)?.classList.add('hot');
    if(scroll&&row)this.reveal(row);
  }
  reveal(row){
    const list=row.parentElement;
    if(small.matches){
      const pad=parseFloat(getComputedStyle(list).paddingLeft);
      list.scrollTo({left:row.offsetLeft-list.offsetLeft-pad,behavior:behavior()});
      if(row.getBoundingClientRect().bottom>innerHeight)scrollInto(row);
    }else list.scrollTo({top:row.offsetTop-list.offsetTop-12,behavior:behavior()});
  }
  sizeZoom(){
    const stage=$('.lb-stage',this.lb);
    const h=Math.max(160,Math.min(stage.clientHeight,stage.clientWidth/.5625));
    this.lb.style.setProperty('--rw-model-h',h+'px');
  }
  palcoAtual(){
    const hero=this.heroes[this.index],alvo=this.bodies[mod(Math.round(this.target),N)].el;
    if(this.classList.contains('rw--still')||alvo.style.visibility==='hidden')return hero;
    return alvo;
  }
  clearReturn(){
    if(!this.classList.contains('returning'))return;
    clearTimeout(this.lbTimer);
    this.classList.remove('returning');
    this.lb.replaceChildren();
    all('.in-detail',this.stage).forEach(e=>e.classList.remove('in-detail'));
  }
  openZoom(){
    if(this.zoomed)return;
    this.play(false);this.dock();this.clearReturn();clearTimeout(this.lbTimer);
    const i=this.index,l=looks[i],g=l.giro,lb=this.lb;
    const origem=this.palcoAtual().getBoundingClientRect();
    this.zoomed=true;this.pose=0;
    this.classList.remove('intro');
    lb.innerHTML=`<div class="lb-stage">
      <div class="lb-model"><span class="rw__shadow"></span>
        <div class="rw__figure"><div class="rw__art">
          <img class="pose decoded cutout" src="${l.foto}" alt="${l.descricao}" draggable="false">
          ${g?`<video muted playsinline preload="auto" hidden aria-hidden="true" src="${g.video}"></video>
            <button class="turn-hit" data-turn aria-label="Girar modelo para o perfil"></button>`:''}
          <div class="rw__pins first"></div>
          <div class="acessorios">${marcadores(i)}</div>
        </div></div>
      </div>
    </div><div class="lb-top"><h2><span aria-hidden="true">${numero(i+1)} / </span>${l.nome}</h2>
    <button class="close" aria-label="Fechar look">${xIcon}</button></div>
    <div class="lb-tools">${g?angulos.map((txt,j)=>`<button data-angle="${j}">${txt}</button>`).join('')+`<button data-turn class="turn" aria-label="Próximo ângulo">${giroIcon}<span>Girar</span></button><button data-full>${giroIcon} Volta inteira</button>`:'<p>Toque num ponto para ver a peça</p>'}</div>
    <span class="sr" role="status" data-angle-live></span><span class="video-error" role="status"></span>`;
    const model=$('.lb-model',lb);
    model.style.setProperty('--foot',this.heroes[i].style.getPropertyValue('--foot')||l.foot);
    model.style.setProperty('--fit',l.fit);
    this.sizeZoom();
    const alvo=model.getBoundingClientRect();
    for(const el of all('[data-index="'+i+'"]',this.stage))el.classList.add('in-detail');
    if(!reduce.matches&&origem.height&&alvo.height){
      const start='translate3d('+(origem.left-alvo.left)+'px,'+(origem.bottom-alvo.bottom)+'px,0) scale('+origem.height/alvo.height+')';
      this.entrance=model.animate([{transform:start},{transform:'none'}],{duration:720,easing:'cubic-bezier(.2,.84,.28,1)'});
    }
    this.classList.add('zoom');lb.inert=false;lb.setAttribute('aria-hidden',false);
    this.stage.inert=$('.rw__controls',this).inert=true;
    $('.close',lb).focus({preventScroll:true});
    this.pins();
    if(g)this.setupVideo(l);
    else this.turn=null;
  }
  pins(){
    const l=looks[this.index],pose=this.pose;
    this.lb.dataset.pose=pose;
    const [x,y]=[[50,93],[45,94],[49,93],[55,93]][pose];
    const foot=$('[data-style="tenis"]',this.lb);
    foot.style.left=x+'%';foot.style.top=y+'%';
    $('.rw__pins',this.lb).innerHTML=l.pontos[pose].map((pos,j)=>{
      if(!pos)return '';
      const [x,y]=pos,p=l.pecas[j];
      return `<button class="pin ${x>=50?'left':''}" style="left:${x}%;top:${y}%;--i:${j+1}" data-j="${j}" data-pin="${j}" data-tip="${p.nome}" aria-label="${j+1} — ${p.nome}"><span>${j+1}</span></button>`;
    }).join('');
    all('[data-angle]',this.lb).forEach((b,j)=>b.setAttribute('aria-pressed',j===pose));
    const labels=angulos;
    $('.turn-hit',this.lb)?.setAttribute('aria-label','Girar modelo — ver '+labels[(pose+1)%4]);
    $('[data-angle-live]',this.lb).textContent=l.nome+', '+labels[pose];
  }
  setupVideo(l){
    const {fotos,tempos}=l.giro,lb=this.lb,vid=$('video',lb),poster=$('.pose',lb);
    const fullBtn=$('[data-full]',lb);
    let busy=false,disposed=false,raf,timer,token=0,queue=[];
    vid.muted=true;vid.playsInline=true;
    fotos.forEach(src=>{const img=new Image();img.src=src});
    const cancel=()=>{
      clearTimeout(timer);
      if(vid.cancelVideoFrameCallback)vid.cancelVideoFrameCallback(raf);
      else cancelAnimationFrame(raf);
      vid.pause();vid.loop=false;
    };
    this.stopVideo=()=>{disposed=true;token++;cancel();lb.classList.remove('turning')};
    this.turn=async(dest,full=false)=>{
      if(disposed)return;
      if(busy){
        if(full||dest!==null)queue=[{dest,full}];
        else if(queue.length<3)queue.push({dest:null,full:false});
        return;
      }
      const from=this.pose;
      if(dest===null)dest=(from+1)%4;
      if(!full&&dest===from)return;
      if(full)dest=from;
      const seq=++token;
      const wrap=dest<=from&&dest!==0;
      let wrapped=false,last=tempos[from];
      const end=dest===0?tempos[4]:tempos[dest];
      const finish=(failed=false)=>{
        if(disposed||seq!==token||!busy)return;
        busy=false;token++;cancel();
        poster.classList.toggle('cutout',dest===0);
        poster.src=dest?fotos[dest]:l.foto;poster.alt=l.nome+' — '+angulos[dest];
        poster.hidden=false;vid.hidden=true;
        this.pose=dest;lb.classList.remove('turning');this.pins();
        $('.video-error',lb).textContent=failed?'Vídeo indisponível. Mostrando as fotos.':'';
        fullBtn.innerHTML=giroIcon+' Volta inteira';
        if(failed)queue=[];
        while(queue.length&&queue[0].dest===dest&&!queue[0].full)queue.shift();
        const next=queue.shift();
        if(next&&!disposed)this.turn(next.dest,next.full);
      };
      busy=true;
      $('.rw__pins',lb).classList.remove('first');
      if(reduce.matches&&!full)return finish();
      this.hot(-1);lb.classList.add('turning');
      if(full)fullBtn.innerHTML=giroIcon+' Girando…';
      const tick=(_,meta)=>{
        if(disposed||seq!==token)return;
        const position=meta?.mediaTime??vid.currentTime;
        if(position<last-.5)wrapped=true;
        last=position;
        if((!wrap||wrapped)&&position>=end-.008||vid.ended)return finish();
        schedule();
      };
      const schedule=()=>{raf=vid.requestVideoFrameCallback?vid.requestVideoFrameCallback(tick):requestAnimationFrame(tick)};
      timer=setTimeout(()=>finish(true),11500);
      try{
        vid.loop=wrap;vid.playbackRate=1;
        const inicio=from===0 ? l.giro.partida : tempos[from];
        if(Math.abs(vid.currentTime-inicio)>.035)vid.currentTime=inicio;
        await vid.play();
        if(disposed||seq!==token)return;
        vid.hidden=false;poster.hidden=true;schedule();
      }catch{finish(true)}
    };
  }
  closeZoom(instant=false){
    if(!this.zoomed)return;
    this.zoomed=false;this.stopVideo?.();this.stopVideo=this.turn=null;
    const lb=this.lb;
    const model=$('.lb-model',lb);
    const antes=model.getBoundingClientRect(),depois=this.heroes[this.index].getBoundingClientRect();
    this.entrance?.cancel();this.entrance=null;
    this.stage.inert=$('.rw__controls',this).inert=false;
    if(lb.contains(document.activeElement))this.stage.focus({preventScroll:true});
    this.hot(-1);lb.inert=true;lb.setAttribute('aria-hidden',true);
    this.classList.add('returning');this.classList.remove('zoom');
    if(instant||reduce.matches||!depois.height)return this.clearReturn();
    const art=$('.rw__art',model),foto=$('.pose',art);
    if(this.pose!==0||foto.hidden){
      const volta=document.createElement('div');volta.className='retorno';
      volta.innerHTML='<img class="decoded" src="'+looks[this.index].foto+'" alt="">';
      art.append(volta);
      volta.animate([{opacity:0},{opacity:1}],{duration:112});
    }
    const base=model.getBoundingClientRect();
    const to=b=>'translate3d('+(b.left-base.left)+'px,'+(b.bottom-base.bottom)+'px,0) scale('+b.height/base.height+')';
    const exit=model.animate([{transform:to(antes)},{transform:to(depois)}],{duration:660,easing:'cubic-bezier(.21,.78,.24,1)',fill:'forwards'});
    exit.onfinish=()=>{if(lb.contains(model))this.clearReturn()};
    this.lbTimer=setTimeout(()=>this.clearReturn(),750);
  }
  update(){
    const count=bag.reduce((n,p)=>n+p.qtd,0);
    $('[data-cart-count]').textContent=count;
    $('#open-bag').setAttribute('aria-label','Abrir sacola, '+count+' '+(count===1?'peça':'peças'));
    this.panels.forEach((panel,i)=>{
      const complete=looks[i].pecas.every(p=>inBag(p.id));
      for(const p of looks[i].pecas){
        const b=$('[data-add="'+p.id+'"]',panel),added=inBag(p.id);
        b.classList.toggle('done',added);
        b.setAttribute('aria-label',(added?'Ver na sacola — ':'Adicionar à sacola — ')+p.nome);
        b.setAttribute('aria-expanded',String(!$('#pick-'+p.id).hidden));
        b.innerHTML=added?check:plus;
      }
      const cta=$('[data-all]',panel);
      if(!cta.original)cta.original=cta.innerHTML;
      cta.innerHTML=complete?'Ver look na sacola '+arrow(true,22):cta.original;
      $('.msg',panel).textContent='';
    });
  }
  dock(focus=false){
    const p=this.sheet&&$('.picker',this.sheet);
    if(!p)return;
    const id=p.dataset.peca;
    this.sheet.close();p.hidden=true;$('#row-'+id).append(p);
    const b=$('[data-add="'+id+'"]',this);
    b.setAttribute('aria-expanded',false);
    if(focus)b.focus({preventScroll:true});
  }
  hidePicker(id,focus=false){
    const p=$('#pick-'+id);
    if(this.sheet.contains(p))return this.dock(focus);
    p.hidden=true;const b=$('[data-add="'+id+'"]',this);b.setAttribute('aria-expanded',false);
    if(focus)b.focus({preventScroll:true});
  }
  togglePicker(id){
    if(inBag(id))return showBag();
    if(!$('#pick-'+id).hidden)return this.hidePicker(id,true);
    this.showPicker(id);
  }
  showPicker(id,focus=true){
    this.play(false);const p=$('#pick-'+id),row=$('#row-'+id);
    if(small.matches){this.dock();this.sheet.append(p)}
    p.hidden=false;
    $('[data-add]',row).setAttribute('aria-expanded',true);
    if(small.matches)this.sheet.showModal();
    if(focus){
      ($('input:checked',p)||$('input',p)).focus({preventScroll:true});
      if(!small.matches)this.reveal(row);
    }
  }
  add(selected){
    if(bag.length+selected.length>50)return toast('A sacola comporta até 50 opções. Revise as quantidades.');
    bag.push(...selected);saveBag();
    selected.forEach(({id})=>this.hidePicker(id));
    if(!reduce.matches)navigator.vibrate?.(12);
    toast(selected.length>1?'Look adicionado à sacola':'Peça adicionada à sacola');
  }
  confirm(id){
    const tamanho=$('#pick-'+id+' input:checked')?.value;
    if(!tamanho||inBag(id))return;
    this.add([{id,tamanho,qtd:1}]);
    if(this.combo===this.index)this.bundle(true);
    else $('[data-add="'+id+'"]',this)?.focus({preventScroll:true});
  }
  bundle(auto=false){
    const items=looks[this.index].pecas.filter(p=>!inBag(p.id));
    if(!items.length){this.combo=null;if(!auto)showBag();return}
    const ready=[],missing=[];
    for(const p of items){
      const choice=$('#pick-'+p.id+' input:checked');
      if(choice)ready.push({id:p.id,tamanho:choice.value,qtd:1});else missing.push(p);
    }
    if(ready.length)this.add(ready);
    if(!missing.length){this.combo=null;return}
    this.combo=this.index;
    if(!small.matches)missing.slice(1).forEach(p=>this.showPicker(p.id,false));
    this.showPicker(missing[0].id);
    $('.msg',this.panel).textContent=this.dataset.msgChoose.replace('[items]',missing.map(p=>p.nome).join(', '))+'.';
  }
}
let runway,submitting=false;
function saveBag(){
  try{localStorage.setItem(key,JSON.stringify(bag))}catch{toast('Sua sacola fica disponível apenas nesta aba.')}
  runway?.update();
}
function show(title,html){
  runway.play(false);
  dialog.innerHTML=`<div class="bag-heading"><h2 id="dialog-title" tabindex="-1">${title}</h2><button class="icon" data-dismiss aria-label="Fechar">${xIcon}</button></div>`+html;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  $('#dialog-title').focus({preventScroll:true});
}
function comprarPulso(){
  const p=pulso;
  show(p.nome,`<div class="product detalhe-pulso">${thumb(p.id)}<div><h3>Laranja flúor</h3>
    <p class="price">${reais(p.preco)}</p><p class="muted">${p.descricao}</p>
    <div class="product-tools">${guideLink}${favButton(p.id)}</div></div></div>
    <form id="comprar-pulso">
      <fieldset><legend>Escolha o tamanho</legend><div class="options">${p.tamanhos.map(t=>`<label><input type="radio" name="tamanho" value="${t}" required><span>${t}</span></label>`).join('')}</div></fieldset>
      <button type="submit" class="cta" disabled>Adicionar à sacola ${plus}</button>
      <a href="./#pulso" class="text-link" data-ver-pulso>Ver o moletom em 3D ${arrow(true,17)}</a>
    </form>`);
  const form=$('#comprar-pulso');
  const confirmar=$('.cta',form);
  const naSacola=()=>bag.some(v=>v.id===p.id&&v.tamanho===form.elements.tamanho.value);
  form.addEventListener('change',()=>{
    confirmar.disabled=!form.elements.tamanho.value;
    confirmar.innerHTML=naSacola()?'Ver na sacola '+arrow(true,22):'Adicionar à sacola '+plus;
  });
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const tamanho=form.elements.tamanho.value;
    if(!p.tamanhos.includes(tamanho))return;
    if(!naSacola()){
      if(bag.length>=50){showBag();return}
      bag.push({id:p.id,tamanho,qtd:1});saveBag();
    }
    showBag();
  });
  $('[data-ver-pulso]',form).addEventListener('click',e=>{
    e.preventDefault();dialog.close();
    if(!runway.hidden)navegar('./#pulso',false);
    else if(location.hash!=='#pulso')history.pushState(null,'','#pulso');
    $('#pulso').scrollIntoView({behavior:behavior()});
    $('#pulso-titulo').focus({preventScroll:true});
  });
}
function showProduct(id){
  if(id===pulso.id)return comprarPulso();
  const p=produtos.get(id);
  if(p.tipo){dialog.close();abrirEstudio(p.tipo,runway.hidden?1:runway.index,p,runway.hidden);return}

  show('Detalhes da peça',`<div class="product">${thumb(id)}<div><h3>${p.nome}</h3><p class="price">${reais(p.preco)}</p>
    <p class="muted">${p.descricao}</p><div class="product-tools">${guideLink}${favButton(id)}</div></div></div>
    <button class="cta" data-choose="${id}">${inBag(id)?'Ver na sacola':'Escolher tamanho'} ${arrow(true,22)}</button>`);
}
function summary(){
  const {subtotal,abatimento,total}=calcular(bag);
  return `<div class="summary">${abatimento?`<p class="sumrow">Subtotal <span>${reais(subtotal)}</span></p><p class="sumrow">Desconto do look <span>− ${reais(abatimento)}</span></p>`:''}<p class="sumrow total">Total das peças <span>${reais(total)}</span></p></div>`;
}
function receipt(){
  return bag.map(item=>`<div class="receipt"><span>${item.qtd} × ${produtos.get(item.id).nome} · ${item.tamanho}</span><span>${reais(item.qtd*produtos.get(item.id).preco)}</span></div>`).join('');
}
function showBag(){
  const rows=bag.map(({id,tamanho,qtd},k)=>{
    const p=produtos.get(id);
    return `<div class="bag-row">${thumb(id)}
      <div><h3>${p.nome}</h3><label class="cart-detail">Tamanho <select data-resize="${k}" aria-label="Tamanho de ${p.nome}">${p.tamanhos.map(t=>'<option '+(t===tamanho?'selected':'')+'>'+t+'</option>').join('')}</select></label>
        <div class="qty"><button class="icon" data-less="${k}" ${qtd===1?'disabled':''} aria-label="Diminuir quantidade de ${p.nome}">${icon('M4 12h16',16)}</button><span>${qtd}</span>
        <button class="icon" data-more="${k}" ${qtd>=20?'disabled':''} aria-label="Aumentar quantidade de ${p.nome}">${icon('M4 12h16M12 4v16',16)}</button></div>
      </div><div class="cost"><span>${reais(p.preco*qtd)}</span><button class="icon" data-remove="${k}" aria-label="Remover ${p.nome}">${xIcon}</button></div></div>`;
  }).join('');
  const possuiRoupa=bag.some(item=>!produtos.get(item.id).tipo);
  const medidasDaSacola=possuiRoupa?'<div class="cart-guide"><button type="button" class="guide-link">Guia de medidas das roupas</button></div>':'';
  show('Sua sacola',rows?rows+medidasDaSacola+summary()+`<div class="action-bar"><button class="cta" id="checkout">Finalizar pedido ${arrow(true,22)}</button>
  <button data-dismiss class="text-link">Continuar comprando</button><button id="export" class="text-link">Baixar lista de peças</button></div>`:
  '<p class="muted empty">Sua sacola está vazia. Escolha o tamanho de uma peça para começar.</p><button class="cta" data-passarela>Explorar os looks</button>');
}
function download(text,name){
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
  a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function listText(){
  return bag.map(p=>p.qtd+' × '+produtos.get(p.id).nome+' · '+p.tamanho+' · '+reais(p.qtd*produtos.get(p.id).preco)).join('\n')+
    '\nDesconto do conjunto '+reais(calcular(bag).abatimento)+'\nTotal das peças '+reais(calcular(bag).total);
}
function checkout(){
  if(!bag.length)return showBag();
  show('Finalizar pedido',`<form id="order">
    <p class="muted">Pedido de demonstração. As peças e os valores ficam salvos ${destino}. Não há cobrança nem envio.</p>
    ${receipt()}${summary()}
    <p class="muted">Pagamento a combinar. Valores ilustrativos.</p>
    <p id="order-error" role="alert"></p><div class="action-bar"><button class="cta" type="submit">Confirmar pedido ${arrow(true,22)}</button><button class="text-link" type="button" data-back>Voltar à sacola</button></div>
  </form>`);
  const f=$('#order'),chave=crypto.randomUUID();
  f.addEventListener('submit',async e=>{
    e.preventDefault();if(submitting||!f.reportValidity())return;
    submitting=true;
    const submit=$('[type=submit]',f);
    submit.disabled=true;submit.textContent='Registrando pedido…';$('#order-error').textContent='';
    try{
      const data=await enviarPedido(chave,bag);
      const txt=['VYRA • '+data.numero,listText(),data.estado,'Demonstração sem cobrança ou envio.'].join('\n\n');
      show('Pedido registrado',`<p class="order-code">${data.numero}</p><p class="muted">Pagamento a combinar. Não houve cobrança. Pedido de teste salvo ${destino}. Não haverá envio.</p>${receipt()}${summary()}
        <div class="action-bar"><button class="cta" id="download-order">Baixar comprovante do pedido</button><button class="text-link" data-dismiss>Voltar à passarela</button></div>`);
      $('#download-order').onclick=()=>download(txt,'VYRA-'+data.numero+'.txt');
      bag=[];saveBag();runway.combo=null;
      all('.picker',runway).forEach(p=>{p.hidden=true;all('input',p).forEach(inp=>inp.checked=false);$('[data-confirm]',p).disabled=true});
      runway.update();
    }catch(erro){$('#order-error').textContent=erro instanceof TypeError?'Sem resposta da loja. Tente novamente.':erro.message}
    finally{submitting=false;submit.disabled=false;submit.textContent='Confirmar pedido'}
  });
}
customElements.define('runway-section',Runway);
runway=$('runway-section');
iniciarEstudio({runway,favButton,xIcon,contains:(id,tamanho)=>bag.some(p=>p.id===id&&p.tamanho===tamanho),
  add:item=>{if(bag.length<50){bag.push(item);saveBag()}else toast('Revise sua sacola antes de adicionar outra peça.')},bag:showBag});
updateFav();
function showFavorites(){
  const rows=[...favorites].reverse().map(id=>{
    const p=produtos.get(id),i=p?.i??Number(id.slice(4));
    return `<div class="bag-row fav-row">
      ${p?thumb(id):'<span class="media look-thumb"><img src="'+looks[i].foto+'" alt=""></span>'}
      <div><h3>${favName(id)}</h3><p class="muted">${p?reais(p.preco):'Look '+numero(i+1)}</p>
      <button class="text-link" ${p?'data-detail="'+id+'"':'data-look="'+i+'"'}>${p?'Ver peça':'Ver em 360°'} ${arrow(true,17)}</button></div>
      ${favButton(id)}
    </div>`;
  }).join('');
  show('Meus favoritos',rows||'<p class="muted empty">Toque no coração de um look ou de uma peça para guardar aqui.</p><button data-passarela class="cta">Ver os looks</button>');
}
$('#favorites').onclick=showFavorites;
const sizes=document.createElement('dialog');
sizes.setAttribute('aria-labelledby','size-title');
sizes.className='size-guide';
sizes.innerHTML='<div class="bag-heading"><h2 id="size-title">Guia de medidas</h2><button class="icon" aria-label="Fechar guia">'+xIcon+'</button></div>'+guide();
document.body.append(sizes);
$('button',sizes).onclick=()=>sizes.close();
sizes.addEventListener('click',e=>{
  const r=sizes.getBoundingClientRect();
  if(e.target===sizes&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))sizes.close();
});
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.matches('.guide-link')){runway.play(false);sizes.showModal();return}
  if(b.dataset.detail){showProduct(b.dataset.detail);return}
  const id=b.dataset.fav;if(!id)return;
  runway.play(false);
  if(favorites.has(id))favorites.delete(id);else favorites.add(id);
  try{localStorage.setItem(favKey,JSON.stringify([...favorites]))}catch{}
  updateFav();
  if(dialog.open&&$('.fav-row',dialog))showFavorites();
  else if(!dialog.open)toast(favorites.has(id)?'Salvo nos favoritos':'Removido dos favoritos');
});
dialog.addEventListener('change',e=>{
  const select=e.target.closest('[data-resize]');if(!select)return;
  const k=+select.dataset.resize,atual=bag[k],novo=select.value;
  if(!atual||!produtos.get(atual.id).tamanhos.includes(novo))return;
  const outra=bag.find(p=>p.id===atual.id&&p.tamanho===novo&&p!==atual);
  if(outra){
    if(outra.qtd+atual.qtd>20){select.value=atual.tamanho;select.setCustomValidity('Limite de 20 peças por tamanho.');select.reportValidity();select.setCustomValidity('');return}
    outra.qtd+=atual.qtd;bag.splice(k,1);
  }else atual.tamanho=novo;
  const y=dialog.scrollTop,novoIndice=bag.indexOf(outra||atual);
  saveBag();showBag();dialog.scrollTop=y;
  $('[data-resize="'+novoIndice+'"]',dialog)?.focus({preventScroll:true});
});
$('#open-bag').onclick=showBag;
function openLook(i){
  if(runway.hidden)navegar('?look='+(i+1),false);
  runway.play(false);runway.go(i);runway.openZoom();
  if(small.matches)window.scrollTo({top:0,behavior:behavior()});
}
$('#show-spin').onclick=()=>{if(runway.zoomed)runway.turn(0,true);else openLook(runway.index)};
$('#collection').onclick=()=>show('Coleção',`<div class="grid-looks">${looks.map((l,i)=>`
  <button data-look="${i}"><img src="${l.foto}" alt=""><span>${numero(i+1)} &nbsp;${l.nome}</span><span class="label">Ver em 360°</span></button>`).join('')}</div>`);
$('#help').onclick=()=>show('Como comprar',`<div class="copy"><h3>Conheça o moletom Pulso</h3><p>Na vitrine de inverno, arraste o moletom para girar ou toque nos detalhes para ampliar o tecido. Em “Pulso no corpo”, use a barra de cada vídeo para escolher uma cena. Toque em Comprar e selecione seu tamanho.</p><h3>Explore a passarela</h3><p>Arraste, toque em outro look ou use as setas. Abra a modelo central para ver cada peça. Cada toque gira um quarto de volta. Para ver os quatro ângulos sem parar, use “Volta inteira”. Toque em Óculos para ver a armação de frente e de lado no provador, ou nos pés para personalizar o tênis. A prova fica separada das roupas.</p><h3>Escolha as peças</h3><p>Use o botão de mais para selecionar o tamanho. Ao combinar as três peças do mesmo look, a sacola aplica 10% de desconto.</p><h3>Confirme seu pedido</h3><p>Esta loja está em teste. Os preços e tamanhos são ilustrativos. Os pedidos são de demonstração, sem cobrança ou envio.</p></div><button class="cta" data-look="0">Ver em 360° ${giroIcon}</button>`);
dialog.addEventListener('cancel',e=>{if(submitting)e.preventDefault()});
dialog.addEventListener('click',e=>{
  if(submitting)return;
  const r=dialog.getBoundingClientRect();
  if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))return dialog.close();
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if('dismiss' in d)dialog.close();
  if('look' in d){dialog.close();openLook(+d.look)}
  if('choose' in d){
    dialog.close();
    const p=produtos.get(d.choose);
    if(runway.hidden)navegar('?passarela=1',false);
    if(runway.index!==p.i)runway.go(p.i);
    if(inBag(d.choose))showBag();else runway.showPicker(d.choose);
  }
  if('back' in d)showBag();
  if(b.id==='checkout')checkout();
  if(b.id==='export')download('VYRA • Sua sacola\n\n'+listText(),'VYRA-sacola.txt');
  for(const action of ['less','more','remove'])if(action in d){
    const k=+d[action],scroll=dialog.scrollTop;
    if(action==='remove')bag.splice(k,1);else bag[k].qtd=clamp(bag[k].qtd+(action==='more'?1:-1),1,20);
    saveBag();showBag();dialog.scrollTop=scroll;
    $('[data-'+action+'="'+k+'"]',dialog)?.focus({preventScroll:true});
  }
});
// A vitrine, a passarela e os links para looks usam o mesmo histórico e a mesma sacola.
const inicio=$('#inicio');
iniciarVitrine(inicio,arrow,showProduct);
const pausarInverno=iniciarInverno({favButton,arrow,comprar:comprarPulso});
for(const item of all('.atalhos [data-loja]')){
 const t=item.dataset.loja==='tenis'?'t-1-0':'o-2-0';
 $('.sub-atalho',item).insertAdjacentHTML('beforeend',arrow(true,20).replace('<svg ','<svg class="seta-inicio" '));
 const produto=produtos.get(t);
 item.insertAdjacentHTML('beforeend','<span class="produto-inicio foto-inicio"><img src="'+fonte(produto).foto+'" alt=""></span>');
}
function montarPagina(ativar=true,focar=false){
 const url=new URLSearchParams(location.search),n=Number(url.get('look'));
 const direto=Number.isInteger(n)&&n>=1&&n<=looks.length;
 const palco=direto||url.get('passarela')==='1';
 if(palco&&runway.hidden){
    for(const img of all('.rw__look-panel:not([hidden]) img',runway))img.loading='eager';
    for(const foto of all('[data-model-image]',runway))if(foto.complete&&foto.naturalWidth)foto.classList.add('decoded');
 }
 if(!palco){
   if(!inicio.hasAttribute('data-visitada')){
     inicio.dataset.visitada='';
     try{
       if(!sessionStorage.getItem('vyra-vitrine')){
         inicio.classList.add('primeira-visita');
         sessionStorage.setItem('vyra-vitrine','1');
       }
     }catch{inicio.classList.add('primeira-visita')}
   }
   runway.closeZoom(true);runway.clearReturn();runway.dock();
   runway.hovered=false;runway.play(false);
 }
 if(palco){inicio.classList.remove('primeira-visita');pausarInverno()}
 document.body.classList.toggle('na-passarela',palco);
 inicio.hidden=palco;
 runway.hidden=!palco;
 runway.visible=palco;
 document.title=palco?'VYRA — Passarela':'VYRA — Moda feminina, tênis e óculos';
 if(palco){
   runway.measure();runway.last=0;runway.kick();
   runway.play(ativar&&!direto&&!reduce.matches);
 }
 if(focar){
   window.scrollTo({top:0,behavior:'instant'});
   const alvo=palco?$('.rw__head h1'):$('#titulo-inicio');
   alvo.tabIndex=-1;alvo.focus({preventScroll:true});
 }
 if(palco&&direto&&ativar)openLook(n-1);
}
function navegar(href,ativar=true){
 if(dialog.open)dialog.close();
 const url=new URL(href,location.href);
 if(url.href!==location.href)history.pushState(null,'',url);
 montarPagina(ativar,true);
}
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-inicio],[data-passarela],[data-abrir],[data-loja],[data-ajuda]');
 if(!a||e.defaultPrevented||e.ctrlKey||e.altKey||e.shiftKey||e.metaKey||e.button!==0)return;
 e.preventDefault();
 if(a.hasAttribute('data-ajuda'))return $('#help').click();
 if(a.dataset.loja)return abrirEstudio(a.dataset.loja,1,undefined,true);
 navegar(a.getAttribute('href')||'?passarela=1');
});
window.addEventListener('popstate',()=>{
 if(dialog.open)dialog.close();
 if($('#studio').open)$('#studio').close();
 if(sizes.open)sizes.close();
 pausarInverno();
 montarPagina(true,!location.hash);
 const destino=document.getElementById(location.hash.slice(1));
 if(destino&&inicio.contains(destino)&&!inicio.hidden)destino.scrollIntoView({behavior:'instant'});
});
montarPagina();
