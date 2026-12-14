// Leitor de produtos GLB independentes.
import * as T from './three.mjs';
import {coresTenis,materiais} from './acessorios.mjs';
import {GLTFLoader, RoomEnvironment} from './leitor-glb.mjs';

export function liberar(modelo){
 const materiais=new Set(),mapas=new Set(),formas=new Set();
 modelo.traverse(obj=>{
   if(obj.geometry)formas.add(obj.geometry);
   if(obj.material)for(const m of [obj.material].flat())materiais.add(m);
 });
 for(const m of materiais){
   for(const v of Object.values(m))if(v?.isTexture)mapas.add(v);
   m.dispose();
 }
 for(const mapa of mapas){mapa.image?.close?.();mapa.dispose()}
 for(const forma of formas)forma.dispose();
}
function sombra(s){
 const c=document.createElement('canvas');c.width=256;c.height=256;
 const ctx=c.getContext('2d'),luz=ctx.createRadialGradient(128,128,8,128,128,128);
 luz.addColorStop(0,'rgba(39,27,19,.34)');luz.addColorStop(.62,'rgba(39,27,19,.14)');luz.addColorStop(1,'rgba(39,27,19,0)');
 ctx.fillStyle=luz;ctx.fillRect(0,0,256,256);
 const plano=new T.Mesh(new T.PlaneGeometry(s.x*1.42,s.z*1.44),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));
 plano.rotation.x=-Math.PI/2;plano.position.y=-s.y*.5-.01;
 return plano;
}
// Em uma variação de cor, o relevo e o mapa de normais continuam os da
// peça fotografada. A prévia é identificada como simulação no provador.
function personalizar(peca,ref){
 const vidros=[];
 const u={ativo:{value:0},tecido:{value:new T.Color()},recorte:{value:new T.Color()},
   base:{value:new T.Color()},cadarco:{value:new T.Color()},lente:{value:new T.Color()}};
 peca.traverse(obj=>{
   if(!obj.isMesh)return;
   for(const m of [obj.material].flat()){
    if(m.name.startsWith('VYRA vidro')){vidros.push(m);continue}
    m.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,u);
      shader.vertexShader='varying vec3 posPeca;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nposPeca=position;');
      shader.fragmentShader='varying vec3 posPeca;uniform float ativo;uniform vec3 tecido, recorte, base, cadarco, lente;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        if(ativo>0.5){
          vec3 original=diffuseColor.rgb;
          float lum=dot(original,vec3(0.2126,0.7152,0.0722));
          if(ativo<1.5){
            float sola=1.-smoothstep(-0.162,-0.124,posPeca.y-0.032*pow(abs(posPeca.z)*2.,5.));
            float claro=smoothstep(0.58,0.87,lum)*smoothstep(-0.06,0.07,posPeca.y);
            vec3 nova=mix(recorte,tecido,smoothstep(.19,.66,lum));
            nova=mix(nova,cadarco,claro);
            nova=mix(nova,base,sola);
            diffuseColor.rgb=nova*clamp(pow(lum/.61,.81),.045,1.42);
          }else{
            float brilho=smoothstep(.3,.74,lum);
            vec3 acetato=mix(tecido,lente,.34*smoothstep(.03,.16,lum));
            diffuseColor.rgb=mix(acetato*clamp(pow(lum/.045,.54),.1,1.95),original,brilho);
          }
        }`);
    };
   }
 });
 return p=>{
   const otica=p.tipo==='oculos',c=otica?materiais[p.tom]:coresTenis[p.tom];
   u.ativo.value=p.tom===ref.corBase?0:otica?2:1;
   u.tecido.value.set(otica?c.aro:c.base);
   if(otica){
     u.lente.value.set(c.lente);
     for(const m of vidros){
       // Luz difusa transmitida pela lente escura. Mantém o reflexo do estúdio.
       m.emissive.set([0x33333c,0x4b2513,0x401629][p.tom]);
       m.emissiveIntensity=p.modelo===1?.48:.86;
       m.roughness=.245;
       m.color.setRGB(...[[1.2,1.2,1.26],[3.3,1.48,.56],[2.65,.67,1.12]][p.tom]);
     }
   }
   else{u.recorte.value.set(c.recorte);u.cadarco.value.set(c.cadarco);u.base.value.set(c.sola)}
 };
}
export async function montar(root,produto,botao,ref,ativo){
 const loader=new GLTFLoader(new T.LoadingManager());
 const {scene:peca}=await loader.loadAsync(ref.modelo);
 if(!ativo()){liberar(peca);return}
 const otica=produto.tipo==='oculos',tingir=personalizar(peca,ref);
 tingir(produto);
 const box=new T.Box3().setFromObject(peca,true);
 if(box.isEmpty()){liberar(peca);throw new Error('Arquivo 3D sem volume.')}
 const s=box.getSize(new T.Vector3()),f=3/Math.max(s.x,s.y,s.z);
 const grupo=new T.Group();
 grupo.add(peca);grupo.scale.setScalar(f);
 grupo.position.copy(box.getCenter(new T.Vector3())).multiplyScalar(-f);s.multiplyScalar(f);
 const tela=document.createElement('canvas');
 tela.tabIndex=0;
 tela.setAttribute('aria-label',produto.nome.split(' · ')[0]+'. Arraste ou use as setas para girar, + e − para ampliar. Home restaura a posição.');
 const mundo=new T.Scene(),camera=new T.PerspectiveCamera(27,1,.04,60);
 let render;
 try{render=new T.WebGLRenderer({antialias:true,alpha:true,canvas:tela,powerPreference:'low-power',preserveDrawingBuffer:true})}
 catch(err){liberar(peca);throw err}
 render.setPixelRatio(Math.min(2,devicePixelRatio||1));
 const estudio=new RoomEnvironment(),gerador=new T.PMREMGenerator(render);
 const mapa=gerador.fromScene(estudio,.035);
 gerador.dispose();estudio.dispose();
 mundo.environment=mapa.texture;mundo.environmentIntensity=otica?.45:.52;
 const luz=new T.DirectionalLight(0xfff8ef,otica?.55:.63);
 luz.position.set(-2.2,4.1,4.8);
 const borda=new T.DirectionalLight(0xf4f6ff,.42);borda.position.set(2.6,3,-4);
 const contato=sombra(s);
 contato.position.y=-s.y*.5-.002;
 contato.scale.set(.88,.76,1);contato.material.opacity=otica?.52:.86;
 mundo.add(luz,borda,contato,grupo);
 const partida=ref.yaw??(otica?1.77:[1.49,1.64,1.68][produto.modelo]),altura=ref.pitch??(otica?.31:.26);
 const inicial=otica?1.23:1.18;
 let yaw=partida,pitch=altura,zoom=inicial,drag,rodando=false,id,tempo=0,angulo=0;
 const pi=Math.PI,limitar=T.MathUtils.clamp;
 // Um único raio em toda a volta evita o efeito de zoom ao passar pelo perfil.
 const renderizar=()=>{
   const a=Math.cos(yaw),b=Math.sin(yaw),c=Math.cos(pitch),d=Math.sin(pitch);
   const r=Math.hypot(s.x,s.z)*.5;
   const t=Math.tan(camera.fov*pi/360);
   const dist=Math.max(r*Math.hypot(1,1/(t*camera.aspect*.87))+s.y*Math.abs(d)*.5,
     (s.y*c*.5+Math.abs(d)*r)/(.88*t)+r*c+s.y*Math.abs(d)*.5);
   camera.position.set(b*c,d,a*c).multiplyScalar(dist/zoom);
   camera.lookAt(0,0,0);contato.visible=pitch>.015;
   render.render(mundo,camera);
 };
 const tamanho=()=>{
   const w=root.clientWidth,h=root.clientHeight;
   if(!w||!h)return;
   camera.aspect=w/h;camera.updateProjectionMatrix();render.setSize(w,h,false);
   renderizar();
 };
 function pausar(){
   cancelAnimationFrame(id);rodando=false;
   botao.textContent='Girar 360°';botao.setAttribute('aria-pressed','false');
 }
 function animar(agora){
   if(!rodando||!ativo())return;
   const passo=Math.min(2*pi-angulo,Math.min(50,agora-tempo)*pi/3000);
   angulo+=passo;yaw+=passo;tempo=agora;renderizar();
   if(angulo>=2*pi-.0001)pausar();else id=requestAnimationFrame(animar);
 }
 function action(tipo){
   if(tipo==='girar'){
     if(rodando)return pausar();
     rodando=true;tempo=performance.now();angulo=0;
     botao.textContent='Pausar';botao.setAttribute('aria-pressed','true');id=requestAnimationFrame(animar);
   }else{
     zoom=limitar(zoom*(tipo==='mais'?1.18:1/1.18),.68,2.25);renderizar();
   }
 }
 tela.addEventListener('pointerdown',e=>{
   if(!e.isPrimary)return;
   pausar();tela.setPointerCapture(e.pointerId);
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch};
 });
 tela.addEventListener('pointermove',e=>{
   if(drag?.id!==e.pointerId)return;
   yaw=drag.yaw-(e.clientX-drag.x)*2*pi/root.clientWidth;
   pitch=limitar(drag.pitch+(e.clientY-drag.y)*pi/root.clientHeight,-1.5,1.5);renderizar();
 });
 tela.addEventListener('lostpointercapture',()=>{drag=null});
 tela.addEventListener('keydown',e=>{
   if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','+','-','=','Home'].includes(e.key))return;
   pausar();e.preventDefault();
   if(['+','-','='].includes(e.key))return action(e.key==='-'?'menos':'mais');
   if(e.key==='Home'){yaw=partida;pitch=altura;zoom=inicial}
   else if(['ArrowLeft','ArrowRight'].includes(e.key))yaw+=e.key==='ArrowLeft'?-.25:.25;
   else pitch=limitar(pitch+(e.key==='ArrowUp'?.18:-.18),-1.5,1.5);
   renderizar();
 });
 const obs=new ResizeObserver(tamanho);
 root.replaceChildren(tela);obs.observe(root);tamanho();
 return {action,change(p){tingir(p);renderizar()},dispose(){
   pausar();obs.disconnect();liberar(mundo);mapa.dispose();
   render.dispose();render.forceContextLoss();tela.remove();
 }};
}
