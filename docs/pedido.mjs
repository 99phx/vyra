import {usarServidor} from './modo.mjs';
import {calcular} from './catalogo.mjs';

export const destino = usarServidor ? 'no servidor local' : 'neste navegador';

export async function enviarPedido(chave, linhas) {
  const itens = linhas.map(({id,tamanho,qtd}) => ({id,tamanho,qtd}));
  const {total} = calcular(itens);
  if (usarServidor) {
    const resposta = await fetch('./api/pedidos', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({chave,itens,total})
    });
    const dados = await resposta.json();
    if (!resposta.ok) throw new Error(dados.erro || 'Revise a sacola.');
    return dados;
  }

  const numero = 'VY-' + chave.replaceAll('-', '').slice(0,10).toUpperCase();
  const pedido = {numero, total, estado:'Pagamento a combinar', itens};
  const nome = 'vyra-pedido-' + chave;
  try {
    localStorage.setItem(nome, JSON.stringify(pedido));
  } catch {
    throw new Error('O navegador não permitiu salvar o pedido. Ative o armazenamento local e tente novamente.');
  }
  return pedido;
}
