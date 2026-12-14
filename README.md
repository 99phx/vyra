# VYRA

**[Abrir a loja](https://99phx.github.io/vyra/)　·　[Baixar o projeto completo](https://github.com/99phx/vyra/archive/refs/heads/main.zip)　·　[Copiar o prompt](PROMPT.md)　·　[Explorar os materiais](MATERIAIS.md)**

[![Moletom Pulso laranja sobre fundo grafite, com controles para explorar o capuz e o punho](previa/pulso.png)](https://99phx.github.io/vyra/#pulso)

Uma coleção de streetwear feminino em movimento. Explore seis looks, compare armações no rosto da modelo, gire os tênis e veja o caimento do moletom em três cenas.

## Experimente

- [Moletom Pulso](https://99phx.github.io/vyra/#pulso) — Arraste a peça, aproxime o tecido e toque nos detalhes do capuz e do punho.
- [Passarela](https://99phx.github.io/vyra/?passarela=1) — Escolha uma das seis modelos. Toque para mudar de ângulo ou use **Volta inteira**.
- [Provadores](https://99phx.github.io/vyra/?look=1) — Abra **Óculos** ou **Tênis**. Compare cores, vire o rosto e aproxime o objeto 3D.
- [Coleção](https://99phx.github.io/vyra/#colecao) — Guarde favoritos, confira as medidas e complete um look para aplicar 10% de desconto nas três peças.

A loja é uma demonstração. Preços e medidas são ilustrativos. O pedido recebe um número e um comprovante, sem coleta de contatos, pagamento ou envio. Na versão online, o pedido fica no navegador do visitante.

## Usar o projeto

1. [Baixe o ZIP](https://github.com/99phx/vyra/archive/refs/heads/main.zip) e extraia a pasta inteira.
2. Para trabalhar com o [prompt completo](PROMPT.md), abra a pasta do projeto na sua ferramenta de desenvolvimento. Use o texto a partir de **Objetivo**. O [índice dos 127 materiais](MATERIAIS.md) contém os links das fotos, vídeos, objetos, vetores e fonte.
3. Para rodar a loja com o servidor local, use Node.js 22.13 ou superior. Na pasta que contém `package.json`, execute o comando abaixo.

```sh
npm start
```

Abra [127.0.0.1:4173](http://127.0.0.1:4173/). Não há pacotes a instalar nem chaves a configurar. Para encerrar, pressione **Ctrl+C**.

| Comando | Função |
| --- | --- |
| `npm test` | Verifica catálogo, mídias, desconto, pedidos e servidor |
| `npm run pedidos` | Lista os pedidos de teste da instalação local |
| `npm run pedidos -- VY-XXXXXXXXXX` | Mostra os itens de um pedido local. Substitua o código pelo do comprovante |

O servidor registra os pedidos em `dados/pedidos.sqlite` na sua máquina. Essa pasta é criada no primeiro uso. Para hospedar apenas a versão estática, publique o conteúdo de [docs](docs) em HTTPS. Use um servidor HTTP para testar módulos e vídeos, inclusive em desenvolvimento.

## Onde editar

| Área | Arquivos |
| --- | --- |
| Vitrine e editoriais | [HTML](docs/index.html), [vitrine](docs/vitrine.js), [estilos](docs/inicio.css) |
| Inverno e vídeos | [Seção](docs/inverno.js), [estilos](docs/inverno.css), [Pulso 3D](docs/pulso.js) |
| Looks, preços e medidas | [Catálogo](docs/catalogo.mjs), [acessórios](docs/acessorios.mjs) |
| Passarela, favoritos e sacola | [Aplicação](docs/app.js), [estilos](docs/style.css), [poses e marcadores](docs/movimentos.mjs) |
| Provadores | [Interface](docs/estilo.js), [óculos](docs/oculos.mjs), [objetos](docs/objeto.js), [acervo](docs/acervo.mjs) |
| Pedidos | [Navegador](docs/pedido.mjs), [servidor](servidor.mjs), [banco](banco.mjs) |

Os componentes incluídos mantêm seus avisos de licença para [Three.js](licencas/THREE-LICENSE.txt) e [Inter](licencas/INTER-OFL.txt).
