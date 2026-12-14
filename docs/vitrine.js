import {looks,numero,reais} from './catalogo.mjs';

// Os dois recortes de cada ensaio abrem os conjuntos usados nas fotos.
const destaques=[
  {titulo:'Seu look<br>em 360°.',look:1,x:68},
  {titulo:'Sol de<br>verão.',look:6,x:65},
  {titulo:'Flash<br>direto.',look:3,x:74},
  {titulo:'Outro<br>ângulo.',look:2,x:64}
];

function iniciarCampanha(root,arrow){
  const bloco=root.querySelector('.campanha');
  const imagens=[...bloco.querySelectorAll('.campanha-arte img')];
  const link=bloco.querySelector('.campanha-arte a');
  const acao=bloco.querySelector('.acao-inicio');
  const titulo=bloco.querySelector('#titulo-campanha');
  const atual=bloco.querySelector('[data-foto-atual]');
  const reduzido=matchMedia('(prefers-reduced-motion:reduce)');
  let indice=0,alvo=0,ordem=0,inicio,arrastou=false;
  const carregar=i=>{
    const img=imagens[i];
    if(!img.hasAttribute('src'))img.src='./midia/ensaio-'+img.dataset.src+'.webp';
    return img;
  };
  async function trocar(passo){
    const vez=++ordem;
    alvo=(alvo+passo+imagens.length)%imagens.length;
    if(alvo===indice)return;
    const img=carregar(alvo);
    try{await img.decode()}catch{
      if(vez!==ordem)return;
      if(!img.naturalWidth){alvo=indice;return}
    }
    if(vez!==ordem||root.hidden)return;
    const d=destaques[alvo],look=looks[d.look-1];
    imagens[indice].classList.remove('ativa');
    imagens[indice].setAttribute('aria-hidden','true');
    img.classList.add('ativa');img.removeAttribute('aria-hidden');
    indice=alvo;atual.textContent=numero(indice+1);
    bloco.style.setProperty('--etapa',(indice*100)+'%');
    titulo.innerHTML=d.titulo;
    link.href='?look='+d.look;link.setAttribute('aria-label','Abrir o look '+look.nome);
    acao.querySelector('span').textContent=indice?'Ver o look':'Ver os looks';
    acao.href=indice?link.href:'?passarela=1';
    if(!reduzido.matches)titulo.animate([{opacity:.4,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'});
  }
  imagens.forEach((img,i)=>img.style.setProperty('--foco',destaques[i].x+'%'));
  for(const b of bloco.querySelectorAll('button[data-trocar]')){
    const passo=Number(b.dataset.trocar);
    b.innerHTML=arrow(passo>0,21);
    b.addEventListener('click',()=>trocar(passo));
  }
  bloco.addEventListener('keydown',e=>{
    if(!['ArrowRight','ArrowLeft'].includes(e.key))return;
    e.preventDefault();trocar(e.key==='ArrowRight'?1:-1);
  });
  bloco.addEventListener('dragstart',e=>e.preventDefault());
  bloco.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    arrastou=false;
    if(!e.target.closest('button,.acao-inicio'))inicio={x:e.clientX,y:e.clientY,id:e.pointerId};
  });
  bloco.addEventListener('pointermove',e=>{
    if(inicio?.id!==e.pointerId)return;
    const dx=e.clientX-inicio.x,dy=e.clientY-inicio.y;
    if(!arrastou&&Math.abs(dx)>12&&Math.abs(dx)>Math.abs(dy)*1.35){
      arrastou=true;bloco.setPointerCapture(e.pointerId);
    }
  });
  bloco.addEventListener('pointerup',e=>{
    if(inicio?.id!==e.pointerId)return;
    const dx=e.clientX-inicio.x;
    if(arrastou&&Math.abs(dx)>36)trocar(dx<0?1:-1);
    inicio=null;
  });
  bloco.addEventListener('pointercancel',()=>{inicio=null;arrastou=false});
  bloco.addEventListener('click',e=>{
    if(arrastou&&e.detail){e.preventDefault();e.stopPropagation();arrastou=false}
  },true);
}

export function iniciarVitrine(root,arrow,showProduct){
  iniciarCampanha(root,arrow);
  for(const rotulo of root.querySelectorAll('.edicoes a span'))rotulo.insertAdjacentHTML('beforeend',arrow(true,20));
  const lista=root.querySelector('#looks-inicio'),menu=root.querySelector('.categorias');
  const mostrar=grupo=>{
    for(const b of menu.children)b.setAttribute('aria-pressed',Number(b.dataset.grupo)===grupo);
    lista.innerHTML=looks.map((l,i)=>{
      if(grupo===-1)return `<a class="item-inicio" href="?look=${i+1}" data-abrir="${i}" aria-label="Ver ${l.nome} em 360 graus">
        <img src="${l.foto}" alt="" loading="lazy"><span>${l.nome} ${arrow(true,18)}</span></a>`;
      const p=l.pecas[grupo];
      return `<button class="item-inicio peca-inicio" data-peca="${p.id}"><img src="${p.foto}" alt="" loading="lazy"><span>${p.nome}</span><small>${reais(p.preco)}</small></button>`;
    }).join('');
  };
  menu.addEventListener('click',e=>{
    const b=e.target.closest('[data-grupo]');if(b)mostrar(Number(b.dataset.grupo));
  });
  lista.addEventListener('click',e=>{
    const b=e.target.closest('button[data-peca]');if(b)showProduct(b.dataset.peca);
  });
  mostrar(-1);
}
