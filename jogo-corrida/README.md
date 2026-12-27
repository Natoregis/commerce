# Copa Nitro

Corrida multiplayer no Wi-Fi, no estilo dos clássicos 16-bit. Até 8 pilotos, 20 pistas pelo mundo, modo carreira, oficina ilustrada, recordes, itens e músicas próprias.
Feito em HTML, CSS e JavaScript puros: não tem build nem banco de dados.

## Colocar na Vercel (grátis)

1. Em [vercel.com/new](https://vercel.com/new), importe este repositório.
2. Em **Root Directory**, escolha `jogo-corrida`. Este passo é obrigatório: a raiz do repositório é outro projeto.
3. Clique em **Deploy** e abra o endereço no celular.

## Jogar com os amigos

1. Um amigo toca em **Criar sala**. Aparecem um código de 4 letras e um QR code.
2. Os outros leem o QR code (ou digitam o código) e escolhem nome, carro, cor e acessórios.
3. O dono da sala escolhe as pistas na aba **Corrida** e toca em **Começar**.

Jogue com o celular **deitado**. No iPhone, para ficar sem a barra do Safari: Compartilhar → **Adicionar à Tela de Início**.

Quem criou a sala precisa ficar com o jogo aberto: o aparelho dele comanda a partida. Se ele sair, a sala fecha.

## Carreira

Sozinho contra 7 rivais, em 9 etapas: Brasil, Itália, França, Egito, Estados Unidos, Inglaterra, Japão, Brasil de novo e a
final mundial. Quem fica entre os 3 primeiros de um país libera o próximo. Dinheiro, peças, medalhas e a corrida em que
você parou ficam salvos no aparelho. Em **Recomeçar** (na tela da carreira ou no ☰ durante a corrida) dá para voltar ao
começo do país ou da carreira toda; conquistas, recordes e o Supremo já aberto não se perdem.

Os rivais são 12 pilotos com jeito próprio (em `js/data.js`, `RIVAIS`): cada um junta dinheiro e compra peças como você, então
os motores deles melhoram a cada país. O nível de dificuldade muda o piloto e o bolso (`DIFICULDADES`). O nitro é igual para todos:
eles largam com as mesmas cargas que você e só têm mais se pegarem na pista. Cada um decide na hora se queima tudo, solta aos
poucos ou guarda para o fim (`planoDeNitro`, em `js/physics.js`).

**Supremo:** quem passa pelos 9 países no Difícil (cada um ganha um 🔥) abre o nível Supremo. É uma segunda viagem, do zero,
contra pilotos bem melhores e sem vantagem: mesmo dinheiro, mesmo nitro e motor que nunca passa do seu (`igual` e
`gastarIgual`, em `js/data.js`); cada carro mantém o seu jeito. Com mais gente na sala, vale a média. A primeira viagem
continua guardada. Vale também em dupla e, depois de aberto, nas salas livres.

**Em dupla:** em *Carreira*, toque em **Em dupla** e mostre o código ao amigo. Os pontos dos dois somam contra 3 duplas de
bots, e as 2 melhores duplas passam de país. Cada um tem o próprio dinheiro e as próprias peças. A viagem fica salva nos
dois aparelhos, pelos nomes: usem sempre os mesmos nomes e qualquer um dos dois pode abrir a sala na próxima vez.

## Largada e dano

No semáforo, acelerar (ou tocar no nitro) bem na hora do JÁ dá um turbo; quase na hora, um turbo menor; quem já vem
acelerando patina um instante. O dano aparece no carro em três níveis e some quando você pega a chave. As marcas de pneu
ficam na pista até o fim da corrida, também no retrovisor.

## Contra fantasma

Pista vazia, sempre igual, e carro com todas as peças no máximo. No **Ranking**, toque em um piloto e em **Desafiar**:
o fantasma dele corre com você. Em *Melhor volta*, o fantasma emenda uma volta na outra sem parar na linha (são três tentativas); em
*3 voltas*, ele repete a corrida inteira. O jogo grava sozinho, em qualquer modo, e os fantasmas dos amigos chegam quando
vocês entram na mesma sala. Onde ainda não há gravação, corre o **fantasma da casa**. No mapa ele é o 👻.

## Conquistas

25 medalhas, salvas no aparelho. A lista fica em `js/conquistas.js`.

## Recordes sem banco de dados

Cada aparelho guarda os 10 melhores de cada pista (corrida de 3 voltas e melhor volta). Quando alguém entra numa sala,
os aparelhos trocam as tabelas e ficam com os melhores tempos de todos. Não há servidor nem login, então:

- os recordes só viajam entre quem já jogou junto;
- limpar os dados do navegador apaga a cópia daquele aparelho (a próxima sala traz os recordes de volta, a carreira não);
- o Safari do iPhone pode apagar os dados de um site que fica 7 dias sem uso. Adicionar o jogo à Tela de Início evita isso;
- os tempos vêm do aparelho de cada um: é um placar entre amigos, não à prova de trapaça.

### Como a conexão funciona

Os aparelhos conversam direto entre si por WebRTC. A internet é usada só no começo, para um achar o outro,
através do servidor público e gratuito do [PeerJS](https://peerjs.com). Se ele estiver fora do ar, ou se o Wi-Fi
bloquear conversa entre aparelhos (comum em rede de visitantes, hotel e escola), a sala não conecta.
Nesses casos use o modo sem internet:

```
cd jogo-corrida
node servidor-local.js
```

Só precisa do [Node.js](https://nodejs.org). Ele mostra um endereço como `http://192.168.0.10:3000`; todos abrem esse
endereço no mesmo Wi-Fi, e as salas abertas aparecem sozinhas na tela inicial.

## Controles

| Ação | Teclado | Celular |
| --- | --- | --- |
| Virar | ← → ou A D | Analógico: arraste o dedo no canto esquerdo |
| Acelerar / frear | ↑ ↓ ou W S | ACELERA / FREIO |
| Nitro | Espaço | NITRO |
| Usar item | E ou Shift | botão do item |
| Olhar para trás (retrovisor) | C | ATRÁS |
| Buzina | H | 📣 |
| Emoji para os amigos | 1 a 6 | 😀 |

Controle Bluetooth também funciona. Em **Ajustes** dá para ligar "Acelerar sozinho".

## Onde mexer

| Arquivo | O que tem |
| --- | --- |
| `js/data.js` | Carros, preços das peças, pneus, itens, pontos, prêmios, dinheiro na pista e etapas da carreira |
| `js/tracks.js` | As 20 pistas: curvas, subidas, cores, clima e quantidade de cada objeto |
| `js/physics.js` | Direção, batidas e pilotos-robô |
| `js/room.js` | Regras da sala e da copa |
| `js/net.js` | Conexão entre os aparelhos |
| `js/audio.js`, `js/musicas.js` | Som, efeitos e as músicas de cada país |
| `js/recordes.js` | Ranking por pista e a troca entre aparelhos |
| `js/chegada.js` | Chegada em câmera lenta |
| `js/fantasma.js` | Gravação e repetição do fantasma |
| `js/dupla.js` | Progresso da carreira em dupla |
| `js/conquistas.js` | Lista de conquistas |
| `js/pecas.js`, `js/podio.js`, `js/mundo.js` | Desenhos das peças, pódio animado, países e bandeiras |
| `js/pecas3d.js`, `js/podio3d.js` | As mesmas peças e o mesmo pódio em 3D, no visual novo |
| `js/sprites.js`, `js/render.js` | Desenho dos carros, cenários e da pista |

Licenças de terceiros: PeerJS e qrcode-generator (MIT); fontes Jersey 10 e Barlow (OFL 1.1).
