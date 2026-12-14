// A grade e os valores da coleção são ilustrativos, em centavos.
export const materiais=[
  {nome:'Ônix',aro:'#191819',luz:'#595653',lente:'#17191b',base:'#554d48'},
  {nome:'Mel',aro:'#704025',luz:'#bb8151',lente:'#472514',base:'#b47943'},
  {nome:'Bordô',aro:'#5c1b2c',luz:'#a45660',lente:'#341121',base:'#975964'}
];
export const armacoes=[
  {nome:'Órbita',forma:'Oval'},
  {nome:'Íris',forma:'Gatinho'},
  {nome:'Linha',forma:'Retangular'}
];
export const coresTenis=[
  {nome:'Marfim',base:'#eae6da',recorte:'#dbd5c8',biqueira:'#ece7da',sola:'#d9cbb3',forro:'#a89e8d',linha:'#fffdf3',cadarco:'#f6f0e1',detalhe:'#a0937d'},
  {nome:'Preto',base:'#272729',recorte:'#18181b',biqueira:'#252426',sola:'#1c1b1c',forro:'#101011',linha:'#454448',cadarco:'#353538',detalhe:'#666565'},
  {nome:'Areia',base:'#eae4d6',recorte:'#c3ac93',biqueira:'#c6b8a3',sola:'#ac7549',forro:'#aa9c83',linha:'#f4ebd7',cadarco:'#f5efde',detalhe:'#99714f'},
  {nome:'Branco',base:'#faf9f6',recorte:'#eeece6',biqueira:'#f5f4f0',sola:'#e5e0d9',forro:'#b2aea6',linha:'#fff',cadarco:'#fefefe',detalhe:'#a8a29c'},
  {nome:'Vinho',base:'#6a2434',recorte:'#4f1d29',biqueira:'#61202f',sola:'#e7dcc4',forro:'#301b21',linha:'#a45d6d',cadarco:'#ece3d1',detalhe:'#eadac0'}
];
export const familias=[
 {nome:'Pista',descricao:'Perfil baixo com biqueira lisa e costura no solado.'},
 {nome:'Quadra',descricao:'Recortes laterais e biqueira perfurada.'},
 {nome:'Curva',descricao:'Base mais espessa com sobreposições curvas.'}
];
export const calcados=['34','35','36','37','38','39','40','41','42','43'];
export const iniciais=[
  {oculos:null,tenis:'t-0-0'},
  {oculos:'o-2-0',tenis:'t-1-0'},
  {oculos:null,tenis:'t-1-1'},
  {oculos:'o-0-1',tenis:'t-2-2'},
  {oculos:null,tenis:'t-2-1'},
  {oculos:'o-1-0',tenis:'t-0-3'}
];
function opcoes(prefixo,tipo,formas,tons,tamanhos,precos){
  return formas.flatMap(({nome,descricao,forma},modelo)=>tons.map((cor,tom)=>({
     id:prefixo+'-'+modelo+'-'+tom,nome:(tipo==='oculos'?'Óculos ':'Tênis ')+nome+' · '+cor.nome,
     descricao:descricao||forma,tipo,modelo,tom,tamanhos,preco:precos[modelo]
  })));
}
export const acessorios=[
 ...opcoes('o','oculos',armacoes,materiais,['Único'],[16900,18900,15900]),
 ...opcoes('t','tenis',familias,coresTenis,calcados,[28900,31900,34900])
];
