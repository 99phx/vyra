// A malha só é pedida ao aproximar a seção do visor. Sem animação, não há laço de renderização.
import * as T from './three.mjs';
import {GLTFLoader,RoomEnvironment} from './leitor-glb.mjs';
import {liberar} from './objeto.js';

export async function criarMalha(host,perder){
 const canvas=document.createElement('canvas');
 canvas.setAttribute('aria-hidden','true');
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
 if(!gl)throw Error('WebGL indisponível');
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(20,1,.1,60);
 const alvo=new T.Group(),pivo=new T.Group();
 scene.add(pivo);pivo.add(alvo);
 let mapa,observer,removido=false;
 const destroy=()=>{
   if(removido)return;
   removido=true;
   canvas.removeEventListener('webglcontextlost',perder);
   observer?.disconnect();liberar(scene);mapa?.dispose();
   renderer.dispose();renderer.forceContextLoss();canvas.remove();
 };
 try{
   const loader=new GLTFLoader(new T.LoadingManager());
   const modelo=(await loader.loadAsync('./midia/pulso.glb')).scene;
   alvo.add(modelo);
   const dimensoes=new T.Box3().setFromObject(modelo,true);
   if(dimensoes.isEmpty())throw Error('Objeto vazio');
   const f=3/dimensoes.getSize(new T.Vector3()).x;
   alvo.scale.setScalar(f);
   alvo.position.copy(dimensoes.getCenter(new T.Vector3())).multiplyScalar(-f);
   const limite=renderer.capabilities.getMaxAnisotropy();
   modelo.traverse(mesh=>{
     if(!mesh.isMesh)return;
     for(const material of [mesh.material].flat()){
       if(material.map)material.map.anisotropy=Math.min(8,limite);
       material.metalness=0;
       material.roughness=.99;
       material.color.setRGB(.99,1.14,.5);
       // Microtextura presa ao fio da peça. O mapa de normais original dá relevo às dobras.
       material.onBeforeCompile=program=>{
         program.fragmentShader=program.fragmentShader.replace('#include <map_fragment>',`
           #include <map_fragment>
           vec2 fio = vMapUv*3400.0;
           vec2 ponto = floor(fio);
           float fibra=fract(52.982*fract(dot(ponto,vec2(.06711,.005837))));
           float largura=max(length(dFdx(fio)),length(dFdy(fio)));
           float atenuar=1.0-smoothstep(1.5,7.,largura);
           float trama=sin(fio.x*3.14+.8*sin(fio.y*3.14));
           diffuseColor.rgb*=1.+atenuar*((fibra-.5)*.135+.025*trama);
         `);
       };
     }
   });
   renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
   const sala=new RoomEnvironment(),pmrem=new T.PMREMGenerator(renderer);
   mapa=pmrem.fromScene(sala,.04);
   sala.dispose();pmrem.dispose();
   scene.environment=mapa.texture;scene.environmentIntensity=.34;
   const brilho=(cor,forca,x,y,z)=>{
     const l=new T.DirectionalLight(cor,forca);
     l.position.set(x,y,z);scene.add(l);
   };
   brilho(0xfffaf4,1.19,-4,5,4);
   brilho(0xfff5e8,1.94,-1,3,-4);
   brilho(0xffefd9,.5,4,1,0);
   const size=new T.Box3().setFromObject(alvo,true).getSize(new T.Vector3());
   let yaw=0,pitch=0,zoom=1;
   function pintar(rot=yaw,inclinacao=pitch,escala=zoom){
     yaw=rot;pitch=inclinacao;zoom=escala;
     if(removido||!host.clientWidth||!host.clientHeight)return;
     pivo.rotation.set(pitch,yaw,0,'XYZ');
     const t=Math.tan(camera.fov*Math.PI/360);
     const d=Math.max(size.x/(camera.aspect*.89),size.y/.917)*.5/t+size.z*.32;
     camera.position.z=d/zoom;
     renderer.render(scene,camera);
   }
   function ajustar(){
     const w=host.clientWidth,h=host.clientHeight;
     if(!w||!h)return;
     camera.aspect=w/h;camera.updateProjectionMatrix();
     renderer.setSize(w,h,false);pintar();
   }
   host.replaceChildren(canvas);
   canvas.addEventListener('webglcontextlost',perder,{once:true});
   observer=new ResizeObserver(ajustar);
   observer.observe(host);ajustar();
   return {pintar,destroy};
 }catch(e){destroy();throw e}
}
