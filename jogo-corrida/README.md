# Copa Nitro

Corrida multiplayer no Wi-Fi, no estilo dos clássicos 16-bit. Até 8 pilotos, 10 pistas, oficina, itens e músicas próprias.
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

Controle Bluetooth também funciona. Em **Ajustes** dá para ligar "Acelerar sozinho".

## Onde mexer

| Arquivo | O que tem |
| --- | --- |
| `js/data.js` | Carros, preços das peças, pneus, itens, pontos e prêmios |
| `js/tracks.js` | As 10 pistas: curvas, subidas, cores, clima e quantidade de cada objeto |
| `js/physics.js` | Direção, batidas e pilotos-robô |
| `js/room.js` | Regras da sala e da copa |
| `js/net.js` | Conexão entre os aparelhos |
| `js/audio.js` | Músicas e efeitos |
| `js/sprites.js`, `js/render.js` | Desenho dos carros, cenários e da pista |

Licenças de terceiros: PeerJS e qrcode-generator (MIT); fontes Jersey 10 e Barlow (OFL 1.1).
