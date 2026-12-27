# Prompt do jogo

Copie o texto abaixo para pedir este jogo (ou uma variação) a uma IA que programa.

---

Crie um jogo de corrida multiplayer completo para navegador, no estilo dos clássicos de corrida 16-bit dos anos 90: pista pseudo-3D vista de trás do carro, com curvas, subidas e cenário lateral. Use nome, carros, arte e música originais, sem copiar material de jogos existentes. Tudo em português do Brasil.

**Tecnologia**
- HTML, CSS e JavaScript puros, sem build, para hospedar de graça na Vercel como site estático.
- Canvas 2D em baixa resolução ampliada (pixel art), a 60 quadros por segundo em celular comum.
- Multiplayer por WebRTC (PeerJS): os aparelhos trocam dados direto no Wi-Fi. A Vercel grátis não mantém servidor de WebSocket com salas, então não dependa disso.
- Inclua também um servidor local em Node, sem dependências, para jogar sem internet.
- Quem cria a sala é a autoridade: decide quem pegou cada item, dinheiro, chegada e pontos. Cada aparelho simula o próprio carro, envia a posição 20 vezes por segundo e suaviza a dos outros.

**Sala**
- Criar sala gera um código de 4 letras, QR code e botão de compartilhar. Até 8 pilotos.
- Cada um escolhe nome, carro, cores, pintura, aerofólio, neon, número e buzina.
- O dono escolhe pistas, voltas, quantidade de bots e dificuldade. Quem cair consegue voltar.
- Rivais (bots) simulam jogadores: 12 pilotos com carro preferido, ordem de compra das peças e jeito de correr (nitro, freada, desvio). Ganham e gastam dinheiro como o jogador. Largam com as mesmas cargas de nitro que o jogador e só ganham mais pegando na pista, onde quem passa primeiro leva e o nitro reaparece em menos de 1 segundo (a caixa "?" também), para quem vem atrás. Cada um decide na hora: gastar tudo, soltar aos poucos ou guardar para o fim, e nem sempre desvia para pegar. Na carreira chegam com motor e peças melhores a cada país.
- Fácil perdoa erros; Normal é disputado; no Difícil os rivais usam nitro, desviam e largam bem, mas dá para vencer desviando de óleo e poça, pegando nitro e usando na reta.

**Copa e oficina**
- Sequência: oficina, corrida, resultado, próxima pista e pódio no final. Pontos e prêmio em dinheiro por posição.
- Oficina entre as corridas: motor, câmbio, pneus, nitro e blindagem, cada um com 5 níveis pagos. Vitrine ilustrada: cada nível tem nome e desenho próprios, com o antes e depois da potência.
- Pódio animado: pilotos com macacão na cor do carro erguem a taça e estouram champanhe, com torcida atrás e fotógrafos na frente.

**Carreira**: solo contra 7 rivais, um país por etapa (Brasil, Itália, França, Egito, Estados Unidos, Inglaterra, Japão, final mundial). Precisa ficar entre os 3 primeiros para seguir. Tudo salvo no aparelho, inclusive no meio da etapa.

**Recomeçar**: a qualquer momento, só o país atual (devolve o dinheiro e as peças de antes dele) ou a carreira toda, com segundo toque de confirmação. Conquistas, recordes e o Supremo aberto ficam.

**Supremo**: abre só depois de passar por todos os países no Difícil. O mundial recomeça do zero, em uma viagem separada, contra pilotos bem melhores, sem vantagem: mesmo dinheiro e nitro que o jogador, motor que nunca passa do dele. Cada carro mantém o seu jeito. Eles ganham por gastar bem, frear no limite, desviar de tudo, pegar vácuo e usar nitro e itens na hora certa. A medalha de campeão supremo é o troféu.

**Carreira em dupla**: o amigo entra pelo código; os pontos dos dois somam contra 3 duplas de bots e as 2 melhores passam. Progresso salvo nos dois aparelhos, qualquer um pode abrir a sala depois.

**Contra fantasma**: no ranking de cada pista (melhor volta e 3 voltas), tocar em um piloto e desafiar. Pista vazia, carro no máximo, e um carro transparente que repete o que aquele piloto fez, também no mapa, com a diferença de tempo ao vivo. Sem gravação, corre o fantasma da casa.

**Conquistas**: 25 medalhas com aviso na hora e barra de progresso.

**Durante e depois da corrida**: aviso para todos de quem caiu no óleo de quem; seis emojis que aparecem em cima do carro e no ranking; no fim, a chegada do primeiro colocado repete em câmera lenta com a diferença para o segundo.

**Recordes por pista**, sem banco de dados nem login: cada aparelho guarda os 10 melhores e, ao entrar na mesma sala, os aparelhos juntam as tabelas.
- Escolha grátis do tipo de pneu (macio, misto, chuva) conforme o clima da próxima pista.
- 8 carros com velocidade, arrancada, curva, nitro e lataria diferentes, mas equilibrados.

**20 pistas**, cada uma com música, cores, fundo, cenário, clima e traçado próprios: praia, serra com neblina, cânion, porto, fábrica à noite, neve, cidade neon, selva com chuva, vulcão e autódromo final; mais São Paulo, Toscana, Roma, Paris, Gizé, Luxor, Nova York, Londres (duas) e Monte Fuji, com monumentos no horizonte e um portal típico sobre a pista.

**Na pista**
- Pouco dinheiro na pista, quase sempre uma nota só, em lugares diferentes a cada corrida: o primeiro que passa coleta e ele some de vez. Uma leva vale desde a primeira volta; a segunda e última entra só na última volta (corrida de 1 volta tem uma leva só).
- Paletes que derrubam a velocidade, só nas pistas 4 e 5, sempre com uma faixa livre.
- Óleo em algumas pistas: a tela fica borrada e respingada por uns 3 segundos e o carro escorrega.
- Também: gelo, poças, rampas para saltar, faixas turbo, cilindro de nitro, caixa de ferramentas que conserta e saco de dinheiro.
- Caixa surpresa com galão de óleo (a mancha pega só o primeiro carro que passar e some), pulso que corta o motor de quem está à frente, escudo, turbo e ímã. Quem está atrás recebe itens melhores.
- Vácuo atrás de outro carro, batidas, dano que reduz a velocidade e aparece no carro (riscos, lanterna quebrada, para-choque caindo), largada com semáforo em que acelerar na hora exata dá turbo, e marcas de pneu que ficam na pista.

**Controles**
- Quando o 3º lugar cruza a chegada, começa uma contagem de 10 segundos e a corrida acaba; quem não completou é classificado pela posição na pista.
- Celular: analógico para virar (nasce onde o dedo encosta, no canto esquerdo) e botões de acelerar, frear, nitro, item, buzina e olhar para trás, com vários dedos ao mesmo tempo.
- Olhar para trás abre um retrovisor no alto da tela, com os carros de trás vistos de frente.
- Teclado e controle Bluetooth. Funciona com o celular deitado ou em pé.

**Painel**: posição, volta, tempo, dinheiro, velocidade, marcha, nitro, dano, item, lista de pilotos e minimapa.

**Som**: músicas originais sintetizadas no navegador (menu, carreira, pódio e um estilo por país: samba, tarantela, valsa, árabe, funk, rock, japonesa), motor que muda com a marcha e efeitos para cada acontecimento.

**Teste antes de entregar**: três aparelhos na mesma sala; todos veem as mesmas posições; dois jogadores nunca pegam o mesmo item; copa do início ao pódio; alguém recarregando no meio da corrida; o dono saindo.
