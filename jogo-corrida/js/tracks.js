// As 20 pistas. Cada trecho é [comprimento em segmentos, curva, subida].
// curva: positivo = direita. Até 2 é leve, 3-4 pede atenção, 5+ pede freio.
export const SEG = 200      // comprimento de um segmento (unidades do mundo)
export const ROAD = 1500    // meia largura da pista
export const FAIXAS = [-0.72, -0.24, 0.24, 0.72]

export function rng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const PISTAS = [
  {
    id: 'orla', pais: 'br', nome: 'Orla Dourada', lugar: 'Rio de Janeiro', clima: 'sol', musica: 'samba',
    dica: 'Pista larga e fácil. Boa para esquentar os pneus.',
    cor: { ceu: ['#1f7fe0', '#8fdcff', '#ffe9b8'], nevoa: '#bfe8f5', chao: ['#f0d592', '#e6c77c'], asfalto: ['#6d6f78', '#676972'], zebra: ['#e8332f', '#f7f7f7'], linha: '#f7f7f7' },
    fundo: 'mar', sol: '#fff3b0', cenario: { palmeira: 6, guardasol: 3, placa: 1, quiosque: 1 }, neblina: 1.2,
    s: [[140, 0, 0], [120, 2, 0], [90, 0, 10], [130, -2.5, 0], [120, 0, -10], [150, 3, 0], [90, 0, 0], [130, -3, 8], [100, 2, -8], [160, 0, 0], [140, -2, 0], [120, 3.2, 0], [110, 0, 14], [120, -2, -14], [150, 0, 0], [120, 2.4, 0], [90, 0, 0]],
    obj: { grana: 6, saco: 1, nitro: 3, chave: 1, caixa: 3, turbo: 2 },
  },
  {
    id: 'serra', pais: 'br', nome: 'Serra da Neblina', lugar: 'Serra Gaúcha', clima: 'neblina', musica: 'serra',
    dica: 'Sobe, desce e não se vê longe. Tem óleo escondido na neblina.',
    cor: { ceu: ['#6d8fa3', '#a9c0c4', '#d5dfd8'], nevoa: '#c6d3d0', chao: ['#4b8a4a', '#437e44'], asfalto: ['#5d6066', '#575a60'], zebra: ['#f0c419', '#33363c'], linha: '#f0c419' },
    fundo: 'morros', cenario: { pinheiro: 9, pedra: 2, casa: 1, placa: 1 }, neblina: 5,
    s: [[120, 0, 0], [110, 2.5, 20], [120, -3.5, 26], [100, 3, 12], [90, 0, -14], [130, 4, -26], [110, -3, -18], [120, 0, 30], [130, -4.4, 14], [110, 3.4, -20], [90, 0, -14], [140, 3, 22], [120, -4, 0], [110, 2, -30], [130, 0, 12], [120, -2.5, -14], [100, 0, 0]],
    obj: { oleo: 5, nitro: 3, chave: 2, caixa: 4, grana: 4 },
  },
  {
    id: 'canion', pais: 'us', nome: 'Cânion Vermelho', lugar: 'Arizona', clima: 'sol', musica: 'faroeste',
    dica: 'Rampas no meio da reta: quem voa passa por cima de tudo.',
    cor: { ceu: ['#5b2a86', '#e0563f', '#ffc15e'], nevoa: '#f0a060', chao: ['#c9683a', '#bd5e33'], asfalto: ['#6a5a5c', '#645457'], zebra: ['#ffd23f', '#7b2d26'], linha: '#ffe7b0' },
    fundo: 'canion', sol: '#ffe08a', cenario: { cacto: 6, pedra: 4, caveira: 1, placa: 1 }, neblina: 1.6,
    s: [[160, 0, 0], [120, -2, 12], [130, 0, -12], [110, 4, 0], [140, 0, 20], [100, -4, 0], [160, 0, -20], [120, 3, 0], [110, -3, 10], [170, 0, 0], [130, 4.6, -10], [120, 0, 16], [120, -3.4, -16], [180, 0, 0], [130, 2, 0], [100, 0, 0]],
    obj: { grana: 5, saco: 1, rampa: 4, nitro: 4, chave: 1, caixa: 3, turbo: 2 },
  },
  {
    id: 'porto', pais: 'br', nome: 'Porto dos Paletes', lugar: 'Santos', clima: 'sol', musica: 'fabrica',
    dica: 'Paletes largados na pista! Bateu, perdeu velocidade.',
    cor: { ceu: ['#3a6ea5', '#93b8cf', '#e2ddc9'], nevoa: '#c3cfd2', chao: ['#8d9094', '#85888c'], asfalto: ['#54575e', '#4f5259'], zebra: ['#f2b705', '#22252b'], linha: '#f2b705' },
    fundo: 'porto', cenario: { container: 8, guindaste: 1, barril: 2, placa: 1, poste: 2 }, neblina: 1.8,
    s: [[130, 0, 0], [100, 3, 0], [110, 0, 0], [100, -4, 0], [130, 0, 8], [110, 4.4, -8], [90, 0, 0], [120, -3, 0], [150, 0, 0], [110, 5, 0], [100, 0, 0], [110, -5, 0], [150, 0, 12], [120, 3, -12], [120, 0, 0], [120, -3.6, 0], [110, 3, 0], [100, 0, 0]],
    obj: { palete: 11, oleo: 3, nitro: 4, chave: 3, caixa: 4, grana: 4 },
  },
  {
    id: 'fabrica', pais: 'br', nome: 'Fábrica 5', lugar: 'ABC Paulista', clima: 'noite', musica: 'fabrica:3:8',
    dica: 'Noite, paletes e rampas. Guarde o escudo para o último setor.',
    cor: { ceu: ['#0d0f24', '#2a2140', '#6b3a3f'], nevoa: '#3a2a3c', chao: ['#3b3a44', '#35343e'], asfalto: ['#46464f', '#41414a'], zebra: ['#ff7a1a', '#1c1c24'], linha: '#d8d2c0' },
    fundo: 'fabrica', noite: 1, cenario: { chamine: 3, barril: 4, poste: 5, container: 2, placa: 1 }, neblina: 2.6,
    s: [[120, 0, 0], [110, -3.5, 0], [100, 0, 14], [110, 4, 0], [130, 0, -14], [100, -5, 0], [110, 2, 0], [140, 0, 0], [120, 5, 10], [100, -3, 0], [120, 0, -10], [120, -4.4, 0], [150, 0, 0], [110, 4, 0], [110, -4, 0], [130, 0, 8], [120, 3, -8], [90, 0, 0]],
    obj: { palete: 10, rampa: 3, nitro: 4, chave: 3, caixa: 4, grana: 3, saco: 1, turbo: 2 },
  },
  {
    id: 'alpes', pais: 'fr', nome: 'Pico Gelado', lugar: 'Alpes Franceses', clima: 'neve', musica: 'serra:2:-6',
    dica: 'Pneu de chuva segura melhor na neve. Cuidado com o gelo.',
    cor: { ceu: ['#4c86c6', '#a8d3f0', '#eef6fb'], nevoa: '#e2eef5', chao: ['#f3f8fc', '#e2ecf4'], asfalto: ['#7d8794', '#77818e'], zebra: ['#2a7de1', '#ffffff'], linha: '#ffffff' },
    fundo: 'neve', cenario: { pinheironeve: 8, pedraneve: 2, boneco: 1, casa: 1, placa: 1 }, neblina: 2.4,
    s: [[130, 0, 0], [120, 2.4, 24], [110, -3, 24], [120, 3.4, 0], [100, 0, -20], [130, -3.6, -28], [120, 0, 0], [110, 3, 20], [120, -2.4, 0], [130, 4, -20], [110, 0, 18], [120, -4, 0], [150, 0, -18], [110, 3, 0], [120, -2, 0], [120, 0, 0]],
    obj: { gelo: 9, rampa: 2, nitro: 4, chave: 2, caixa: 4, grana: 4 },
  },
  {
    id: 'neon', pais: 'jp', nome: 'Avenida Neon', lugar: 'Tóquio', clima: 'noite', musica: 'neon',
    dica: 'A pista com mais dinheiro. Quem passa primeiro leva.',
    cor: { ceu: ['#0a0726', '#2b0f5c', '#b0247f'], nevoa: '#4a1a6b', chao: ['#1d1a38', '#191630'], asfalto: ['#34344a', '#303045'], zebra: ['#ff2f9e', '#22e0ff'], linha: '#22e0ff' },
    fundo: 'cidade', noite: 1, cenario: { predio: 8, neon: 4, poste: 3, placa: 1 }, neblina: 2.2,
    s: [[140, 0, 0], [110, 4, 0], [90, 0, 0], [110, 4, 0], [140, 0, 10], [110, -4.6, 0], [100, 0, -10], [120, -3, 0], [130, 3, 0], [160, 0, 0], [110, 5, 0], [90, 0, 0], [120, -5, 0], [140, 0, 12], [120, 2.4, -12], [150, 0, 0], [110, -3.6, 0], [100, 0, 0]],
    obj: { grana: 9, saco: 2, turbo: 4, nitro: 4, chave: 1, caixa: 4 },
  },
  {
    id: 'selva', pais: 'br', nome: 'Trilha da Onça', lugar: 'Amazônia', clima: 'chuva', musica: 'samba:-4:12',
    dica: 'Temporal: pneu de chuva. Poça freia e óleo cega.',
    cor: { ceu: ['#2c4a4a', '#5b7f78', '#9db5a0'], nevoa: '#7f9c90', chao: ['#2f6b34', '#29602e'], asfalto: ['#4a4a48', '#454543'], zebra: ['#8a5a2b', '#e6d8a8'], linha: '#d9d2a8' },
    fundo: 'selva', cenario: { arvore: 9, samambaia: 4, pedra: 1, placa: 1 }, neblina: 3,
    s: [[120, 0, 0], [110, 3, 8], [110, -3, -8], [100, 4, 0], [120, 0, 14], [120, -4.6, 0], [110, 3, -14], [130, 0, 0], [120, 4, 10], [110, -4, 10], [120, 2, -20], [140, 0, 0], [120, -3.4, 0], [110, 4.4, 0], [110, -2, 12], [130, 0, -12], [100, 0, 0]],
    obj: { poca: 7, oleo: 5, nitro: 4, chave: 3, caixa: 4, grana: 3, saco: 1 },
  },
  {
    id: 'vulcao', pais: 'is', nome: 'Boca do Vulcão', lugar: 'Islândia', clima: 'cinzas', musica: 'final:-3:-8',
    dica: 'Curvas fechadas, óleo e rampas. A mais traiçoeira da copa.',
    cor: { ceu: ['#14080c', '#5a1410', '#ff6a1f'], nevoa: '#5a201a', chao: ['#2c2226', '#271d21'], asfalto: ['#4b4448', '#464044'], zebra: ['#ff5a1f', '#1a1214'], linha: '#ffb35c' },
    fundo: 'vulcao', noite: 1, cenario: { lava: 6, pedra: 5, placa: 1 }, neblina: 2.6,
    s: [[120, 0, 0], [110, -4, 14], [100, 4.6, 14], [120, 0, -10], [100, 5.4, 0], [120, -3, -18], [130, 0, 24], [110, -5.4, 0], [100, 3, -12], [150, 0, -12], [110, 5, 8], [110, -5, 8], [120, 0, -16], [110, 3.4, 0], [120, -4.4, 0], [140, 0, 0], [100, 2, 0]],
    obj: { oleo: 6, rampa: 3, nitro: 5, chave: 3, caixa: 5, grana: 3, saco: 1, turbo: 3 },
  },
  {
    id: 'final', pais: 'mundo', nome: 'Grande Final', lugar: 'Autódromo das Estrelas', clima: 'noite', musica: 'final',
    dica: 'A decisão! Tem de tudo um pouco, então guarde nitro para o final.',
    cor: { ceu: ['#060a24', '#142a6b', '#3f6fd6'], nevoa: '#1f3a80', chao: ['#1f7a3d', '#1b6e36'], asfalto: ['#55565f', '#505159'], zebra: ['#ffc81f', '#e5282c'], linha: '#ffffff' },
    fundo: 'estadio', noite: 1, cenario: { arquibancada: 5, poste: 4, bandeira: 4, pneus: 3, placa: 2 }, neblina: 1.4,
    s: [[170, 0, 0], [110, 4.6, 0], [90, -3, 0], [120, 0, 14], [110, -4.6, 0], [120, 3, -14], [160, 0, 0], [100, 5.4, 0], [100, -5.4, 0], [130, 0, 0], [130, 3, 18], [120, -3, -18], [170, 0, 0], [110, 5, 0], [110, 2, 0], [120, -4, 0], [150, 0, 0]],
    obj: { grana: 6, saco: 2, oleo: 4, rampa: 2, turbo: 3, nitro: 5, chave: 2, caixa: 5 },
  },
  // ---------- volta ao mundo ----------
  {
    id: 'paulista', pais: 'br', nome: 'Avenida Paulista', lugar: 'São Paulo', clima: 'sol', musica: 'asfalto',
    dica: 'Reta de avenida e esquina fechada. Use o nitro entre os prédios.',
    cor: { ceu: ['#4a5fa8', '#e79a7a', '#ffd9a0'], nevoa: '#d8b0a0', chao: ['#8f8d94', '#86848c'], asfalto: ['#55565f', '#505159'], zebra: ['#f7f7f7', '#2b2d3a'], linha: '#ffc81f' },
    fundo: 'saopaulo', sol: '#ffe08a', cenario: { predioSP: 7, ipe: 4, poste: 2, placa: 1 }, neblina: 1.8, portico: 'estaiada',
    s: [[150, 0, 0], [100, 4, 0], [120, 0, 0], [100, -4, 0], [140, 0, 8], [110, 3, -8], [130, 0, 0], [110, -4.6, 0], [150, 0, 0], [100, 4.4, 0], [120, 0, 10], [110, -2.6, -10], [140, 0, 0], [110, 3.4, 0], [120, -3, 0], [120, 0, 0]],
    obj: { grana: 5, saco: 1, nitro: 4, chave: 2, caixa: 4, turbo: 2, oleo: 2 },
  },
  {
    id: 'toscana', pais: 'it', nome: 'Colinas da Toscana', lugar: 'Pisa', clima: 'sol', musica: 'italia',
    dica: 'Sobe e desce entre os ciprestes. No topo do morro o carro voa.',
    cor: { ceu: ['#3a8ad0', '#a8dcf0', '#fff0c0'], nevoa: '#dfe6c0', chao: ['#b5b24a', '#a8a542'], asfalto: ['#7a7670', '#74706a'], zebra: ['#2f8a4a', '#f7f7f7'], linha: '#f7f7f7' },
    fundo: 'toscana', sol: '#fff3b0', cenario: { cipreste: 8, videira: 5, casa: 1, placa: 1 }, neblina: 1.4, portico: 'muralha',
    s: [[130, 0, 0], [120, 2.4, 22], [110, -2, -22], [120, 3, 0], [110, -3.4, 26], [130, 0, -14], [120, 3.6, -12], [110, -2.4, 20], [140, 0, -20], [120, -4, 0], [110, 2.8, 18], [120, 0, -18], [130, 3.4, 0], [120, -3, 16], [130, 0, -16], [110, 2, 0]],
    obj: { grana: 5, saco: 1, nitro: 4, chave: 1, caixa: 4, rampa: 2, turbo: 1 },
  },
  {
    id: 'roma', pais: 'it', nome: 'Circuito do Coliseu', lugar: 'Roma', clima: 'sol', musica: 'italia:3:10',
    dica: 'Curvas fechadas em volta das ruínas. Freie antes, não durante.',
    cor: { ceu: ['#c4583a', '#f5a05a', '#ffe0a0'], nevoa: '#efc090', chao: ['#c9a86a', '#bd9c60'], asfalto: ['#6e6460', '#68605c'], zebra: ['#e5282c', '#2f8a4a'], linha: '#fff0d0' },
    fundo: 'roma', sol: '#fff0b0', cenario: { coluna: 6, pinheiroManso: 5, pizzaria: 2, placa: 1 }, neblina: 1.6, portico: 'aqueduto',
    s: [[140, 0, 0], [110, 5, 0], [100, 0, 0], [110, -4.6, 8], [120, 3, -8], [130, 0, 0], [110, -5, 0], [110, 4, 10], [120, 0, -10], [110, 5.2, 0], [120, -3, 0], [150, 0, 0], [110, -4.6, 0], [110, 3.4, 0], [130, 0, 0], [110, -2, 0]],
    obj: { grana: 5, saco: 1, nitro: 4, chave: 2, caixa: 4, oleo: 3, turbo: 2 },
  },
  {
    id: 'paris', pais: 'fr', nome: 'Noite em Paris', lugar: 'Paris', clima: 'noite', musica: 'franca',
    dica: 'Passe por baixo do arco com o turbo ligado.',
    cor: { ceu: ['#1c1a4a', '#5a3a7a', '#f0a080'], nevoa: '#6a4a7a', chao: ['#5a5668', '#545062'], asfalto: ['#46465a', '#414155'], zebra: ['#2a4fc0', '#f2f2f2'], linha: '#f2e8d0' },
    fundo: 'paris', noite: 1, cenario: { predioParis: 6, lampiao: 6, cafe: 3, placa: 1 }, neblina: 2, portico: 'triunfo',
    s: [[160, 0, 0], [110, 3.4, 0], [120, 0, 0], [100, 4.6, 0], [130, -3, 6], [140, 0, -6], [110, -4.6, 0], [120, 2, 0], [160, 0, 0], [110, 4, 0], [100, -4, 0], [130, 0, 10], [120, -3, -10], [130, 0, 0], [110, 3.6, 0], [120, 0, 0]],
    obj: { grana: 5, saco: 1, nitro: 4, chave: 2, caixa: 4, turbo: 4, oleo: 2 },
  },
  {
    id: 'cairo', pais: 'eg', nome: 'Vale das Pirâmides', lugar: 'Gizé', clima: 'sol', musica: 'egito',
    dica: 'Retas longas no deserto. Vácuo e rampa decidem a corrida.',
    cor: { ceu: ['#2f7fc0', '#a8d8e8', '#fff0c8'], nevoa: '#f0deb0', chao: ['#e8c47a', '#ddb86c'], asfalto: ['#85786a', '#7f7264'], zebra: ['#2a6fb5', '#ffd23f'], linha: '#fff0c8' },
    fundo: 'egito', sol: '#ffffff', cenario: { obelisco: 3, palmeira: 4, camelo: 3, farao: 3, pedra: 1, placa: 1 }, neblina: 1.4, portico: 'templo',
    s: [[180, 0, 0], [120, 2.6, 0], [170, 0, 14], [110, -4, -14], [160, 0, 0], [120, 3, 0], [120, -3, 12], [180, 0, -12], [110, 4.4, 0], [120, 0, 0], [110, -3.6, 0], [170, 0, 16], [120, 2.4, -16], [120, -2.4, 0], [130, 0, 0]],
    obj: { grana: 5, saco: 1, rampa: 4, nitro: 5, chave: 1, caixa: 4, turbo: 2 },
  },
  {
    id: 'nilo', pais: 'eg', nome: 'Noite no Nilo', lugar: 'Luxor', clima: 'noite', musica: 'egito:-3:-16',
    dica: 'Escuro, com poças na beira do rio. Fique no meio da pista.',
    cor: { ceu: ['#0a0f30', '#1f3a6a', '#c07a5a'], nevoa: '#3a4a6a', chao: ['#6a5638', '#625032'], asfalto: ['#4c4844', '#474340'], zebra: ['#ffc81f', '#1f3a6a'], linha: '#ffd98a' },
    fundo: 'egito', noite: 1, cenario: { farao: 4, obelisco: 3, palmeira: 5, lampiao: 3, placa: 1 }, neblina: 2.4, portico: 'templo',
    s: [[130, 0, 0], [110, -3, 0], [120, 3.6, 0], [110, 0, 12], [120, -4.4, -12], [140, 0, 0], [110, 4.6, 0], [110, -2.4, 0], [130, 0, 14], [110, 5, -14], [110, -4, 0], [150, 0, 0], [120, 3, 8], [110, -5, -8], [120, 0, 0], [110, 2.6, 0]],
    obj: { grana: 5, saco: 1, poca: 5, nitro: 4, chave: 2, caixa: 5, turbo: 2, oleo: 2 },
  },
  {
    id: 'novaiorque', pais: 'us', nome: 'Quinta Avenida', lugar: 'Nova York', clima: 'sol', musica: 'novaiorque',
    dica: 'Quarteirões retos com esquinas de verdade. Freio e nitro.',
    cor: { ceu: ['#f0705a', '#ffb070', '#ffe8b0'], nevoa: '#e8b090', chao: ['#8a8890', '#827f88'], asfalto: ['#4e4f58', '#494a53'], zebra: ['#ffc81f', '#22252b'], linha: '#ffc81f' },
    fundo: 'novaiorque', sol: '#fff0c0', cenario: { predioNY: 8, taxi: 3, hidrante: 2, poste: 2, placa: 1 }, neblina: 1.8, portico: 'brooklyn',
    s: [[170, 0, 0], [90, 5.4, 0], [150, 0, 0], [90, -5.4, 0], [140, 0, 10], [100, 5, -10], [140, 0, 0], [90, 5.4, 0], [160, 0, 0], [100, -5, 0], [130, 0, 12], [100, -4, -12], [150, 0, 0], [100, 4.6, 0], [140, 0, 0]],
    obj: { grana: 6, saco: 1, nitro: 5, chave: 2, caixa: 4, turbo: 3, oleo: 3 },
  },
  {
    id: 'londres', pais: 'gb', nome: 'Volta do Relógio', lugar: 'Londres', clima: 'chuva', musica: 'inglaterra',
    dica: 'Chove, claro. Pneu de chuva e cuidado com as poças.',
    cor: { ceu: ['#4a5868', '#7f8f9c', '#b8c0c0'], nevoa: '#94a2a8', chao: ['#5f7a58', '#587252'], asfalto: ['#4a4e56', '#454951'], zebra: ['#c8202c', '#f2f2f2'], linha: '#f2f2f2' },
    fundo: 'londres', cenario: { casaLondres: 6, cabine: 4, onibus: 2, lampiao: 3, placa: 1 }, neblina: 2.8, portico: 'torres',
    s: [[140, 0, 0], [110, -4, 0], [120, 2.6, 0], [130, 0, 0], [110, -3.4, 8], [110, 4.6, -8], [140, 0, 0], [110, 3, 0], [110, -5, 0], [130, 0, 0], [120, -2.6, 10], [110, 4, -10], [140, 0, 0], [110, -4.4, 0], [120, 3, 0], [120, 0, 0]],
    obj: { grana: 5, saco: 1, poca: 6, nitro: 4, chave: 3, caixa: 4, oleo: 2 },
  },
  {
    id: 'tamisa', pais: 'gb', nome: 'Névoa do Tâmisa', lugar: 'Londres', clima: 'neblina', musica: 'inglaterra:-5:-24',
    dica: 'Neblina de madrugada: decore as curvas pelo mapa.',
    cor: { ceu: ['#1a2436', '#3a4c60', '#7a8a90'], nevoa: '#5f707a', chao: ['#3a4a44', '#35453f'], asfalto: ['#44474f', '#3f424a'], zebra: ['#f0c419', '#1c2430'], linha: '#f0e0a0' },
    fundo: 'londres', noite: 1, cenario: { lampiao: 7, casaLondres: 5, cabine: 3, onibus: 1, placa: 1 }, neblina: 4.4, portico: 'torres',
    s: [[130, 0, 0], [110, 3.4, 0], [110, -4.4, 0], [120, 0, 10], [110, 4.8, -10], [120, -3, 0], [130, 0, 0], [110, -5, 0], [110, 3, 12], [120, 0, -12], [110, 5, 0], [120, -3.6, 0], [140, 0, 0], [110, 4, 8], [110, -4, -8], [120, 0, 0]],
    obj: { grana: 5, saco: 1, oleo: 5, nitro: 4, chave: 3, caixa: 5, turbo: 2 },
  },
  {
    id: 'fuji', pais: 'jp', nome: 'Cerejeiras do Fuji', lugar: 'Monte Fuji', clima: 'sol', musica: 'japao',
    dica: 'Curvas emendadas descendo o monte. Paraíso de quem faz drift.',
    cor: { ceu: ['#5aa0e0', '#c8e0f5', '#ffe0ea'], nevoa: '#f0d8e4', chao: ['#6fae5a', '#67a553'], asfalto: ['#62646e', '#5d5f69'], zebra: ['#e5282c', '#ffffff'], linha: '#ffffff' },
    fundo: 'fuji', sol: '#ffffff', cenario: { cerejeira: 9, torii: 1, lanterna: 4, placa: 1 }, neblina: 1.8, portico: 'toriiG',
    s: [[130, 0, 0], [110, 3, 20], [110, -4, 20], [110, 4.4, 14], [120, 0, 0], [110, -4.6, -16], [110, 4.6, -14], [110, -4.6, -12], [130, 0, 0], [110, 5, -12], [110, -3, 0], [130, 0, 14], [110, -5, 0], [110, 4, -14], [140, 0, 0], [110, 3, 0]],
    obj: { grana: 5, saco: 1, nitro: 5, chave: 2, caixa: 4, turbo: 2, rampa: 2, oleo: 2 },
  },
]

// tipo -> meia largura para colisão (em unidades de meia pista) e se é coletável
export const OBJ = {
  grana: { r: 0.17, pega: 1 }, saco: { r: 0.18, pega: 1 }, nitro: { r: 0.16, pega: 1 }, chave: { r: 0.16, pega: 1 }, caixa: { r: 0.18, pega: 1 },
  oleo: { r: 0.17 }, gelo: { r: 0.24 }, poca: { r: 0.26 }, palete: { r: 0.17 }, rampa: { r: 0.26 }, turbo: { r: 0.18 },
}
export const PERIGOS = { oleo: 'Óleo', palete: 'Paletes', gelo: 'Gelo', poca: 'Poças', rampa: 'Rampas', grana: 'Dinheiro', turbo: 'Faixa turbo' }
const MACIO = { guardasol: 0, samambaia: 0, bandeira: 0, videira: 0 } // batida não segura o carro
const LARG = { container: 0.55, predio: 0.8, arquibancada: 0.9, casa: 0.5, quiosque: 0.4, guindaste: 0.5, chamine: 0.4, predioSP: 0.8, predioParis: 0.8, predioNY: 0.8, casaLondres: 0.6, onibus: 0.6, pizzaria: 0.5, cafe: 0.5, taxi: 0.45, torii: 0.5, camelo: 0.3 }

// `sorteio` muda só onde ficam os itens e o cenário: cada corrida nasce diferente, o traçado não.
export function montarPista(idx, sorteio = 0) {
  const def = PISTAS[idx]
  const R = rng(1000 + idx * 77 + sorteio * 9973)
  const curva = [], alt = []
  let y = 0
  const suave = (a, b, t) => a + (b - a) * (0.5 - Math.cos(t * Math.PI) / 2)
  const soma = def.s.reduce((a, s) => a + s[2], 0)
  const trechos = def.s.map((s) => [...s])
  trechos[trechos.length - 1][2] -= soma // fecha a volta na mesma altura em que começou
  for (const [n, c, h] of trechos) {
    const e = Math.round(n * 0.3), y0 = y, y1 = y + h * SEG
    for (let i = 0; i < n; i++) {
      const k = i < e ? (i / e) ** 2 : i > n - e ? suave(1, 0, (i - (n - e)) / e) : 1
      curva.push(c * k)
      alt.push(suave(y0, y1, i / n))
    }
    y = y1
  }
  const N = curva.length

  // Objetos: a volta é dividida em vagas embaralhadas, então nada nasce em cima de nada.
  const objs = [], porSeg = Array.from({ length: N }, () => [])
  const pôr = (seg, x, tipo) => {
    seg = ((seg % N) + N) % N
    const o = { i: objs.length, seg, x, tipo }
    objs.push(o); porSeg[seg].push(o)
  }
  const vagas = []
  for (let s = 70; s < N - 40; s += 30) vagas.push(s)
  // rampa e palete só em trecho reto, para serem justos
  const reta = (s) => { for (let k = -10; k < 26; k++) if (Math.abs(curva[(s + k + N) % N]) > 1.2) return false; return true }
  const embaralha = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = (R() * (i + 1)) | 0;[a[i], a[j]] = [a[j], a[i]] } return a }
  embaralha(vagas)
  const tirar = (f) => { const i = f ? vagas.findIndex(f) : 0; return i < 0 ? vagas.shift() : vagas.splice(i, 1)[0] }
  const faixa = () => FAIXAS[(R() * 4) | 0]
  for (const tipo of ['rampa', 'palete', 'caixa', 'saco', 'grana', 'nitro', 'chave', 'turbo', 'oleo', 'gelo', 'poca']) {
    for (let k = 0; k < (def.obj[tipo] || 0); k++) {
      const s = tirar(tipo === 'rampa' || tipo === 'turbo' ? reta : null)
      if (s === undefined) break
      if (tipo === 'grana') { // quase sempre uma nota só; às vezes duas ou três
        const f = faixa(), q = R(), n = q < 0.55 ? 1 : q < 0.85 ? 2 : 3; for (let j = 0; j < n; j++) pôr(s + j * 5, f, 'grana')
      }
      else if (tipo === 'caixa') { const p = (R() * 4) | 0; FAIXAS.forEach((f, j) => j !== p && pôr(s, f, 'caixa')) }
      else if (tipo === 'palete') { // deixa sempre pelo menos uma faixa livre
        const livre = (R() * 4) | 0, livre2 = R() < 0.6 ? (livre + 1 + ((R() * 3) | 0)) % 4 : -1
        FAIXAS.forEach((f, j) => j !== livre && j !== livre2 && pôr(s + ((R() * 5) | 0), f, 'palete'))
      } else pôr(s, tipo === 'rampa' ? (R() < 0.5 ? -0.4 : 0.4) : faixa(), tipo)
    }
  }

  // Cenário na beira da pista
  const cena = Array.from({ length: N }, () => [])
  const sacola = Object.entries(def.cenario).flatMap(([t, n]) => Array(n).fill(t))
  for (let s = 6; s < N; s += 3 + ((R() * 4) | 0)) {
    const tipo = sacola[(R() * sacola.length) | 0], lado = R() < 0.5 ? -1 : 1, l = LARG[tipo] || 0.18
    const x = lado * (1.32 + l + (tipo === 'poste' ? 0 : R() * R() * 2.6))
    cena[s].push({ tipo, x, r: tipo in MACIO ? 0 : l * 0.75, v: (R() * 3) | 0 })
  }
  for (let s = 10; s < N; s += 9) if (Math.abs(curva[s]) > 3.2) cena[s].push({ tipo: curva[s] > 0 ? 'setaD' : 'setaE', x: curva[s] > 0 ? -1.22 : 1.22, r: 0.1, v: 0 })

  // Portal do país: um monumento por cima da pista, duas vezes por volta
  if (def.portico) for (const k of [0.36, 0.72]) {
    const s = Math.round(N * k); for (let j = -3; j < 5; j++) cena[s + j].length = 0
    cena[s].push({ tipo: def.portico, x: 0, r: 0, v: 0 })
  }

  return { idx, def, N, L: N * SEG, curva, alt, objs, porSeg, cena, mapa: contorno(curva) }
}

// Curva pseudo-3D não fecha um círculo de verdade; aqui o traçado é "fechado" para o minimapa.
function contorno(curva) {
  const N = curva.length, tot = curva.reduce((a, c) => a + c, 0)
  const k = 0.0062, falta = (Math.sign(tot || 1) * Math.PI * 2 - tot * k) / N
  let a = 0, x = 0, y = 0
  const p = []
  for (let i = 0; i < N; i++) { a += curva[i] * k + falta; x += Math.sin(a); y -= Math.cos(a); p.push([x, y]) }
  const ex = x, ey = y
  let a0 = 1e9, b0 = 1e9, a1 = -1e9, b1 = -1e9
  p.forEach((q, i) => { q[0] -= (ex * i) / N; q[1] -= (ey * i) / N; a0 = Math.min(a0, q[0]); a1 = Math.max(a1, q[0]); b0 = Math.min(b0, q[1]); b1 = Math.max(b1, q[1]) })
  const s = 1 / Math.max(a1 - a0, b1 - b0), ox = (1 - (a1 - a0) * s) / 2, oy = (1 - (b1 - b0) * s) / 2
  return p.map((q) => [(q[0] - a0) * s + ox, (q[1] - b0) * s + oy])
}

// Dinheiro é contado: quem pega leva e ele não volta. Só na última volta a pista ganha uma segunda (e última) leva.
// Nitro e caixa reaparecem quase na hora (em segundos), para quem vem atrás também ter a chance.
export const REPOE = 0.8, repoe = (o) => o.tipo === 'nitro' || o.tipo === 'caixa'
// Devolve em qual "leva" o objeto está naquela volta; os outros itens voltam a cada volta.
export const leva = (o, volta, voltas) => (o.tipo !== 'grana' && o.tipo !== 'saco' ? volta : voltas > 1 && volta >= voltas - 1 ? voltas - 1 : 0)
