# VYRA · Prompt completo para a loja interativa

Abra o projeto na ferramenta de desenvolvimento e use o texto abaixo junto com a pasta completa. O [índice de materiais](MATERIAIS.md) permite localizar cada imagem, vídeo e modelo.

---

## Objetivo

Implemente a VYRA, uma loja demonstrativa de streetwear feminino premium para o Brasil. Entregue a experiência completa e navegável, desde a vitrine de inverno até a confirmação de um pedido de teste com comprovante. A visitante deve conseguir olhar uma peça no corpo, virá-la, escolher tamanho e cor e colocá-la na sacola sem perder o ponto em que estava.

Use português do Brasil, valores em reais e tamanhos brasileiros. Todo o material visual já está em `docs/midia/`. Preserve o símbolo, as modelos, as peças, os recortes, as poses e a relação entre cada escolha e seu produto. Use `docs/catalogo.mjs`, `docs/acessorios.mjs`, `docs/acervo.mjs` e `docs/movimentos.mjs` como dados oficiais. Os arquivos da loja definem os detalhes de composição e comportamento. Se a implementação já estiver presente, execute-a, identifique divergências e faça apenas as correções necessárias. O resultado final deve abrir e funcionar localmente.

## Direção visual

- Componha uma página editorial de moda, com fotos grandes, tipografia sem serifa, hierarquia clara, respiro generoso e divisórias discretas. Use fundo branco, texto em #151413, secundário em #66625c e linhas em #c8c8c8. Reserve o contraste escuro para o moletom Pulso. Mantenha o laranja flúor concentrado na peça.
- Use o símbolo `vyra.svg` e VYRA à esquerda. Alinhe a navegação, Como comprar, favoritos e sacola com contador à direita. Deixe os alvos fáceis de tocar. A barra precisa caber na tela sem sobreposição, inclusive com 320 px.
- Use Helvetica e Arial com Inter local em peso 600 nos controles previstos. Os títulos são grandes, com espaçamento compacto. Preserve o contraste das legendas. Ícones funcionais usam traços finos e nomes acessíveis.
- Evite enfeites que disputem atenção com a roupa. Cada seção deve deixar clara a próxima interação.

## 1. Abertura e coleção de inverno

Crie a abertura em fundo claro com as linhas topográficas de `relevo.svg` em opacidade baixa. Distribua o rótulo “Coleção de inverno”, o título “O inverno pede volume.” em duas linhas, uma descrição curta, uma rosa dos ventos e o link “Ver o moletom”. A imagem `inverno-arara.webp` atravessa a largura da página na base da abertura. Preserve os cabides e as jaquetas. Tanto a chamada quanto a arara levam a `#pulso`.

## 2. Moletom Pulso

Apresente o moletom laranja flúor centralizado sobre um ambiente grafite, com a marca grande em baixo contraste atrás do produto. Mostre nome, cor, favorito, preço de R$ 249,00 e Comprar. Use a vista frontal enquanto o modelo `pulso.glb` carrega. Permita arrastar para girar, ampliar, afastar, iniciar e pausar o giro e restaurar a frente. Um giro deve manter a peça dentro do palco e o bordado preso ao tecido.

Ao tocar em “Capuz duplo” ou “Punho canelado”, abra o detalhe correspondente em alta definição, com ampliação, avanço e fechamento. Se o dispositivo perder o contexto WebGL ou não suportar o visor, mantenha a navegação pelas fotos de frente, direita, costas e esquerda.

Em “Pulso no corpo”, apresente Na serra, No centro e À noite usando os pares de pôster e MP4 com o mesmo nome. Dê controle de reprodução, pausa, posição, ampliação e troca de cena. Pause o vídeo que sair da área visível. Mantenha acesso à escolha de tamanho PP a GG.

## 3. Campanha, editoriais e catálogo

Na sequência, monte um carrossel com quatro fotografias de campanha. Combine cada foto com seu título, indicador, setas e acesso ao look correto. Dê suporte a arrasto e teclado. Em “Por estilo”, ligue Streetwear ao look 5, Alto verão ao 4, Flash direto ao 1 e Olho de peixe ao 6. Em Coleção, permita filtrar Looks, Jaquetas, Tops e Jeans. Inclua atalhos visuais para Tênis e Óculos e um rodapé com ajuda, guia de medidas e aviso de demonstração.

## 4. Passarela interativa

A rota `?passarela=1` abre a coleção. Os links `?look=1` a `?look=6` abrem o look escolhido. Mantenha os botões Voltar e Avançar do navegador funcionais e preserve favoritos e sacola entre as seções.

Disponha as seis modelos como uma passarela contínua, com a modelo ativa em destaque e as vizinhas em perspectiva. No computador, use a área principal à esquerda e uma coluna de aproximadamente 380 px à direita para as peças do look. Em telas pequenas, adapte os controles e a lista de peças ao fluxo vertical e à navegação por toque. Permita navegar por arrasto, toque nas demais modelos, setas, coleção e reprodução automática pausável.

| Look | Nome | Jaqueta | Top | Jeans |
|---|---|---|---|---|
| 01 | Vinho urbano | VYRA Vinho | Canelado Creme | Amplo Azul |
| 02 | Asfalto | Bomber Grafite | Regata Branca | Carvão |
| 03 | Índigo | Índigo | Gola Alta | Reto Preto |
| 04 | Concreto | Café | Decote Quadrado | Azul Claro |
| 05 | Sombra | Chumbo | Regata Canelada Preta | Curvo Grafite |
| 06 | Gelo | Oversized Gelo | Preto Esportivo | Amplo Gelo |

Ao abrir a modelo, cada toque avança um quarto de volta. Siga Frente → Perfil 1 → Costas → Perfil 2 → Frente. Inclua seleção direta dos ângulos e “Volta inteira”. Use os tempos de cada vídeo em `movimentos.mjs`, com base de 60 quadros por segundo. Aplique enquadramento e apoio dos pés da própria modelo. Revele o próximo quadro somente quando estiver pronto. Evite retângulos brancos, piscadas e saltos na entrada, na troca de pose e na saída. Mantenha as fotos de pose se o vídeo falhar.

Sincronize os marcadores de compra com as coordenadas de cada pose. Oculte pontos de peças encobertas. O botão “+” abre foto, descrição, tamanho e ação de compra. Preserve o foco nas roupas. A prova de óculos acontece em uma área separada.

## 5. Provadores de acessórios

- **Óculos.** Abra o provador pelo rosto ou pelo menu. Ofereça Órbita, Íris e Linha em Ônix, Mel e Bordô. Em “No rosto”, use os nove pares de vídeo e pôster `prova-{modelo}-{cor}`. A modelo deve virar o rosto com a armação acompanhando o movimento. Controle por arrasto, barra de ângulo, reprodução, pausa e retorno à frente. Preserve o ângulo ao trocar a cor. Ofereça a segunda vista “3D” com rotação e zoom. Tamanho único.
- **Tênis.** Abra pelos pés ou pelo menu. Ofereça Pista, Quadra e Curva em Marfim, Preto, Areia, Branco e Vinho e numeração de 34 a 43. Em “3D”, permita girar e ampliar. Em “Detalhes”, exiba foto, lateral e vídeo. Identifique a cor fotografada quando a cor selecionada estiver disponível apenas como simulação.
- Mantenha a escolha por look, atualize preço e favorito e permita adicionar a variante correta à sacola. Ao fechar, restaure a experiência anterior. Descarte objetos e vídeos que não estejam mais em uso.

## 6. Favoritos, sacola e pedido

Guarde favoritos de looks e produtos, escolhas de acessórios e sacola no navegador. Ofereça guia de medidas em centímetros claramente identificado como referência de teste. Valide o tamanho antes de adicionar. Permita mudar tamanho, alterar quantidade e excluir itens. Consolide variantes iguais e recalcule os totais em centavos. Respeite o limite de 20 unidades por variante e 50 linhas distintas.

Cada trio completo de jaqueta, top e jeans do mesmo look recebe 10% de desconto. Peças avulsas, Pulso e acessórios ficam fora desse desconto. A compra de um trio de R$ 547,00 deve resultar em R$ 492,30. Com o Pulso, o total passa a R$ 741,30. Mostre os valores na sacola e no comprovante.

Confirme o pedido sem pedir contatos, endereço ou cartão. Informe que a loja é demonstrativa e que não há cobrança ou envio. Gere um número com prefixo VY-, mostre “Pagamento a combinar” e permita baixar o resumo em texto. Limpe a sacola apenas após confirmação bem-sucedida.

Na versão estática, salve a simulação no próprio navegador. Na versão local, use o servidor Node.js e SQLite, valide cada linha e recalcule o total no servidor. Um reenvio idêntico com a mesma chave deve retornar o número já criado. Recuse totais incorretos e alterações em uma chave já usada.

## 7. Implementação e critérios de entrega

Mantenha HTML, CSS e JavaScript modular. Sirva os recursos com caminhos relativos, inclusive em uma subpasta. Use os módulos locais de Three.js e o leitor GLB fornecido. Carregue primeiro a imagem de abertura. Adie vídeos e modelos pesados até que estejam próximos do uso. O servidor local deve aceitar intervalos de bytes e servir apenas a pasta pública e a operação de criação de pedido. Preserve a execução sem chaves de API ou serviços externos.

Garanta foco visível, botões com rótulos, textos alternativos, saída de diálogos com Escape, navegação por teclado, toque e suporte à preferência de movimento reduzido. Mantenha os produtos acessíveis se o 3D ou o vídeo não carregar.

Antes de entregar, rode `npm test` e `npm start`. Confira as larguras 320, 390, 569, 768, 1280 e 1440 px. Valide os seis giros, as nove provas no rosto, os sete modelos 3D, os detalhes do Pulso, a persistência da sacola e o comprovante. Teste também a pasta estática em um servidor HTTP. Entregue o projeto executável, os materiais organizados, as instruções de uso e um resumo objetivo do que passou nos testes.
