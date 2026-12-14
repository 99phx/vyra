import {acessorios} from './acessorios.mjs';
// Catálogo demonstrativo. Dinheiro sempre em centavos.
export const reais = value => (value/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
export const numero = n => String(n).padStart(2,'0');
const camisetas=['PP','P','M','G','GG'], calcas=['34','36','38','40','42','44','46'];
export const medidas=[
  ['PP','34','78–82','60–64','86–90'],['P','36','83–86','65–68','91–94'],
  ['P','38','87–90','69–72','95–98'],['M','40','91–94','73–76','99–102'],
  ['G','42','95–98','77–80','103–106'],['G','44','99–102','81–84','107–110'],
  ['GG','46','103–110','85–92','111–118']
];
const colecao=[
 ['Vinho urbano','Jaqueta VYRA Vinho','Top Canelado Creme','Jeans Amplo Azul',
 ['Modelagem curta, gola alta e fechamento frontal por zíper.','Regata de alças largas, decote arredondado e malha canelada.','Jeans de perna ampla e cintura média, com lavagem azul.']],
 ['Asfalto','Bomber Grafite','Regata Branca','Jeans Carvão',
 ['Ombros arredondados, brilho acetinado e punhos ajustados.','Regata rente ao corpo com decote alto.','Pernas amplas e lavagem escura com desbotamento discreto.']],
 ['Índigo','Jaqueta Índigo','Top Gola Alta','Jeans Reto Preto',
 ['Jaqueta jeans curta com pespontos contrastantes e dois bolsos.','Top preto sem mangas com gola rente ao pescoço.','Cintura alta e perna reta em jeans preto.']],
 ['Concreto','Jaqueta Café','Top Decote Quadrado','Jeans Azul Claro',
 ['Jaqueta de efeito couro com gola pontuda e zíper metálico.','Top curto branco de alças largas e corte ajustado.','Azul claro com perna ampla e barra longa.']],
 ['Sombra','Jaqueta Chumbo','Regata Canelada Preta','Jeans Curvo Grafite',
 ['Jaqueta curta em denim lavado com bolsos frontais e botões metálicos.','Regata preta de malha canelada com decote arredondado.','Volume na perna e barra levemente afunilada.']],
 ['Gelo','Jaqueta Oversized Gelo','Top Preto Esportivo','Jeans Amplo Gelo',
 ['Ombros deslocados e barra na altura do quadril.','Regata de cava alta com acabamento liso.','Jeans largo em lavagem azul gelo e barra reta.']]
];
export const angulos=['Frente','Perfil 1','Costas','Perfil 2'];
// Os quatro pontos de parada são medidos no clipe final de 60 quadros/s.
import {movimentos} from './movimentos.mjs';
export const looks=colecao.map(([nome,a,b,c,detalhes],i)=>{
  const n=numero(i+1),base='./midia/'+n, movimento=movimentos[i];
  return {nome,descricao:[a,b,c].join(', '),foto:base+'-modelo.webp',grande:base+'-modelo.webp',
    fit:movimento.fit,foot:movimento.foot,
    giro:{partida:movimento.partida/60,video:base+'.mp4',fotos:angulos.map((_,pose)=>base+'-p'+pose+'.webp'),tempos:movimento.frames.map(f=>f/60)},
    pecas:[a,b,c].map((nome,j)=>({
      id:(i?'v'+n:n)+'-'+'abc'[j],nome,descricao:detalhes[j],preco:[19900,14900,19900][j],
      tamanhos:j===2?calcas:camisetas,foto:base+'-'+(j+1)+'.webp'
    })),pontos:movimento.pontos};
});
export const produtos = new Map(looks.flatMap((look,i)=>look.pecas.map((p,j)=>[p.id,{...p,i,j}])));
for(const item of acessorios)produtos.set(item.id,item);
// Peça avulsa. O moletom de inverno não compõe os trios da passarela.
export const pulso={
  id:'pulso-laranja',nome:'Moletom Pulso',tamanhos:camisetas,
  descricao:'Corte amplo, capuz duplo e bolso canguru. Punhos e barra canelados.',
  preco:24900,foto:'./midia/pulso-frente.webp'
};
produtos.set(pulso.id,pulso);
export const varianteValida = v=>v && produtos.get(v.id)?.tamanhos.includes(v.tamanho) &&
  Number.isInteger(v.qtd) && v.qtd>0 && v.qtd<=20;
export const desconto = valor => Math.round(valor/10);
export function calcular(itens) {
  let subtotal=0, abatimento=0;
  const quantidades=new Map();
  for (const item of itens) {
    if (!varianteValida(item)) throw new Error('Confira o tamanho e a quantidade.');
    const p=produtos.get(item.id);
    subtotal+=p.preco*item.qtd;
    quantidades.set(item.id,(quantidades.get(item.id)||0)+item.qtd);
  }
  for (const l of looks) {
    const completos=Math.min(...l.pecas.map(p=>quantidades.get(p.id)||0));
    abatimento+=completos*desconto(l.pecas.reduce((sum,p)=>sum+p.preco,0));
  }
  return {subtotal,abatimento,total:subtotal-abatimento};
}
