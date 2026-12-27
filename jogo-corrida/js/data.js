// Dados do jogo: carros, peças, itens e regras da copa.
// Tudo que é "balanceamento" mora aqui — mexa à vontade.

// Notas de 1 a 5. A soma é parecida entre os carros para ninguém sair na vantagem.
export const CARS = [
  { id: 'cobra',   nome: 'Civic 99',    desc: 'Equilibrado, bom em tudo',        vel: 3, acel: 3, grip: 3, nitro: 3, forca: 3 },
  { id: 'faisca',  nome: 'Gol Quadrado Turbo', desc: 'Leve, arranca na frente de todos', vel: 2, acel: 5, grip: 4, nitro: 2, forca: 2 },
  { id: 'trovao',  nome: 'Opala SS',    desc: 'Seis canecos: bruto, voa na reta',       vel: 5, acel: 3, grip: 1, nitro: 3, forca: 3 },
  { id: 'vespa',   nome: 'RX-7',        desc: 'Rotativo leve e colado no chão',   vel: 4, acel: 3, grip: 4, nitro: 2, forca: 2 },
  { id: 'jamanta', nome: 'Saveiro Quadrada', desc: 'Picape tanque: bate e não sente', vel: 3, acel: 2, grip: 3, nitro: 2, forca: 5 },
  { id: 'cometa',  nome: 'Cometa F',    desc: 'Fórmula: rápido e frágil',        vel: 5, acel: 4, grip: 4, nitro: 1, forca: 1 },
  { id: 'perua',   nome: 'Kombi Nitro', desc: 'Perua com foguete no porta-malas',  vel: 2, acel: 3, grip: 2, nitro: 5, forca: 3 },
  { id: 'ronin',   nome: 'Silvia S15',  desc: 'Rei das curvas de lado',          vel: 3, acel: 4, grip: 5, nitro: 2, forca: 1 },
  { id: 'supra',   nome: 'Supra',       desc: 'Seis em linha: demora e some',    vel: 5, acel: 2, grip: 3, nitro: 3, forca: 2 },
  { id: 'skyline', nome: 'Skyline GT-R', desc: 'Tração nas quatro, gruda e vai',  vel: 4, acel: 4, grip: 4, nitro: 1, forca: 2 },
  { id: 'ferrari', nome: 'Ferrari F40', desc: 'Foguete na reta, frágil na batida', vel: 5, acel: 3, grip: 3, nitro: 3, forca: 1 },
  { id: 'lambo',   nome: 'Lamborghini', desc: 'Larga, brava e grudada no chão',  vel: 5, acel: 3, grip: 3, nitro: 1, forca: 3 },
  { id: 'porsche', nome: 'Porsche 911', desc: 'Freia tarde e sai na frente',     vel: 4, acel: 4, grip: 4, nitro: 2, forca: 1 },
  { id: 'mclaren', nome: 'McLaren',     desc: 'Leve como pluma, nitro de sobra', vel: 4, acel: 4, grip: 3, nitro: 3, forca: 1 },
  { id: 'bmw',     nome: 'BMW M3',      desc: 'Certinho em toda curva',          vel: 4, acel: 3, grip: 4, nitro: 2, forca: 2 },
  { id: 'mustang', nome: 'Mustang V8',  desc: 'Pesado, forte e faminto por reta', vel: 4, acel: 3, grip: 2, nitro: 3, forca: 3 },
  { id: 'fusca',   nome: 'Fusca Turbo', desc: 'Pequeno, valente e cheio de nitro', vel: 2, acel: 4, grip: 3, nitro: 4, forca: 2 },
  { id: 'miata',   nome: 'Miata',       desc: 'Conversível leve que ama curva',  vel: 4, acel: 3, grip: 5, nitro: 2, forca: 1 },
  { id: 'uno',     nome: 'Uno Turbo',   desc: 'Levíssimo: larga e já sumiu',     vel: 3, acel: 5, grip: 3, nitro: 3, forca: 1 },
  { id: 'civic93', nome: 'Civic 93',    desc: 'Hatch VTi que gira alto',         vel: 3, acel: 4, grip: 4, nitro: 2, forca: 2 },
]
export const carById = (id) => CARS.find((c) => c.id === id) || CARS[0]

export const CORES = ['#e5282c', '#ff7a1a', '#ffc81f', '#38b54a', '#12b5a6', '#2a7de1', '#5b3fd1', '#d63aa8', '#f2f2f2', '#8b93a7', '#2b2d3a', '#7a4a28']
export const PINTURAS = [
  { id: 'lisa', nome: 'Lisa' }, { id: 'faixa', nome: 'Faixa' }, { id: 'dupla', nome: 'Dupla' },
  { id: 'meio', nome: 'Bicolor' }, { id: 'chama', nome: 'Chamas' }, { id: 'xadrez', nome: 'Xadrez' },
]
export const ASAS = [{ id: 'sem', nome: 'Sem' }, { id: 'baixo', nome: 'Baixo' }, { id: 'gt', nome: 'GT' }]
export const NEONS = [
  { id: '', nome: 'Sem' }, { id: '#35d0ff', nome: 'Azul' }, { id: '#ff4fd8', nome: 'Rosa' },
  { id: '#6dff5c', nome: 'Verde' }, { id: '#ffb01f', nome: 'Âmbar' },
]
export const EMOJIS = ['😂', '😡', '😱', '😎', '👋', '👍']
export const BUZINAS = ['Bi-bi', 'Caminhão', 'Musical', 'Pato']

export const NIVEL_MAX = 5
export const PECAS = [
  // niveis[0] é a peça de fábrica; os outros são os que se compra, em ordem
  { id: 'motor',  nome: 'Motor',     desc: 'Mais velocidade final',            base: 600, niveis: ['1.0 de fábrica', '1.6 quatro cilindros', '2.0 turbo', 'V6 biturbo', 'V8 com compressor', 'V12 de competição'] },
  { id: 'cambio', nome: 'Câmbio',    desc: 'Arranca e retoma mais rápido',     base: 450, niveis: ['4 marchas', '5 marchas', '5 marchas curtas', '6 marchas', 'Sequencial', 'Borboleta de fórmula'] },
  { id: 'pneu',   nome: 'Pneus',     desc: 'Segura mais nas curvas',           base: 450, niveis: ['Aro de ferro', 'Radial', 'Esportivo', 'Perfil baixo', 'Semi-slick', 'Slick de corrida'] },
  { id: 'nitro',  nome: 'Nitro',     desc: 'Cargas extras e sopro mais longo', base: 500, niveis: ['Garrafinha', 'Garrafa', 'Garrafão', 'Par de garrafas', 'Trio cromado', 'Foguete'] },
  { id: 'casco',  nome: 'Blindagem', desc: 'Menos dano e batidas mais leves',  base: 350, niveis: ['Lata original', 'Para-choque de aço', 'Quebra-mato', 'Chapa reforçada', 'Gaiola de proteção', 'Titânio'] },
]
export const precoPeca = (id, nivel) => {
  const p = PECAS.find((q) => q.id === id)
  return Math.round((p.base * (1 + nivel * 0.75)) / 50) * 50
}

// Composto do pneu: troca grátis antes de cada corrida. A graça é ler a previsão do tempo.
export const COMPOSTOS = [
  { id: 'macio', nome: 'Macio', desc: 'Pista seca',  seco: 1.12, chuva: 0.74, neve: 0.72 },
  { id: 'misto', nome: 'Misto', desc: 'Serve em tudo', seco: 1.0, chuva: 0.92, neve: 0.9 },
  { id: 'chuva', nome: 'Chuva', desc: 'Chuva e neve', seco: 0.9, chuva: 1.12, neve: 1.08 },
]

// Itens da caixa surpresa.
export const ITENS = {
  oleo:   { nome: 'Galão de óleo', desc: 'Derrama óleo atrás de você: pega o primeiro que passar' },
  pulso:  { nome: 'Pulso',         desc: 'Corta o motor de quem está logo à frente' },
  escudo: { nome: 'Escudo',        desc: 'Protege de óleo, palete e pulso' },
  turbo:  { nome: 'Turbo',         desc: 'Sopro de nitro grátis' },
  ima:    { nome: 'Ímã',           desc: 'Puxa o dinheiro da pista' },
}

export const PONTOS = [10, 8, 6, 5, 4, 3, 2, 1]
export const PREMIO = [900, 750, 600, 500, 420, 350, 300, 250]
export const VALOR = { grana: 50, saco: 200 } // dinheiro no chão
export const DINHEIRO_INICIAL = 1000
export const MAX_JOGADORES = 8

// Os rivais: cada um tem carro preferido, a ordem em que gasta o dinheiro e um jeito de correr.
//   nitro = quanto abusa do nitro; plano = o que costuma fazer com ele (os outros variam); hab = quanto desvia do que está na pista; freia = quanto arrisca na freada
export const RIVAIS = {
  // ela = cor do cabelo das pilotas no pódio
  // a melhor da turma: está em toda corrida com bots, sempre no Miata rosa; ritmo = quanto anda acima dos outros do mesmo nível
  'Shewi':       { ela: '#4a2418', car: 'miata',   gasta: ['motor', 'pneu'],   fala: 'Miata rosa, pé pesado e quase não erra', nitro: 1.4, freia: 0.04, hab: 0.2, ritmo: 0.015,
    look: { car: 'miata', c1: '#ffb7d5', c2: '#ffffff', pint: 'lisa', asa: 'baixo', neon: '', num: 86, buz: 2 } },
  'Zeca Pneu':   { car: 'ronin',   gasta: ['pneu', 'motor'],   fala: 'não freia em curva', freia: 0.03 },
  'Dona Marcha': { ela: '#7a4a20', car: 'faisca',  gasta: ['cambio', 'motor'], fala: 'larga como ninguém' },
  'Turbina':     { car: 'perua',   gasta: ['nitro', 'motor'],  fala: 'vive no nitro', nitro: 2, plano: 'queima' },
  'Kid Asfalto': { car: 'cobra',   gasta: ['motor', 'pneu'],   fala: 'não erra nada', hab: 0.15 },
  'Biela':       { car: 'trovao',  gasta: ['motor', 'cambio'], fala: 'só pensa em motor' },
  'Lady Drift':  { ela: '#e0b050', car: 'ronin',   gasta: ['pneu', 'nitro'],   fala: 'faz curva no limite', freia: 0.04 },
  'Capô':        { car: 'jamanta', gasta: ['casco', 'motor'],  fala: 'não sai da frente', hab: -0.2 },
  'Chico Reta':  { car: 'trovao',  gasta: ['motor', 'nitro'],  fala: 'voa na reta', nitro: 1.4, hab: -0.1 },
  'Faixa Preta': { car: 'vespa',   gasta: ['cambio', 'pneu'],  fala: 'desvia de tudo', hab: 0.2 },
  'Juju Nitro':  { ela: '#1e1822', car: 'perua',   gasta: ['nitro', 'cambio'], fala: 'guarda nitro para o fim', nitro: 1.7, plano: 'guarda' },
  'Radiador':    { car: 'cobra',   gasta: ['casco', 'motor'],  fala: 'aguenta pancada' },
  'Vó Veloz':    { ela: '#c9ccd6', car: 'cometa',  gasta: ['motor', 'pneu'],   fala: 'corre mais que o neto', freia: 0.02, hab: 0.1 },
}
export const NOMES_BOT = Object.keys(RIVAIS)
// Como os rivais correm em cada nível. O carro deles segue as mesmas regras do seu; o que muda é o piloto e o bolso.
//   mul = quanto usam da velocidade do carro; freia = quanto arriscam na freada
//   nitro = chance de usar, por quadro, na reta; hab = desvio de óleo, poça e palete (de, até); busca = quanto procuram nitro e caixa
//   espera = quanto tiram o pé quando abrem de você; larga = chance de acertar a largada; verba = dinheiro com que começam, junta = quanto ganham pela carreira (1 = igual a você); preparo = acerto do carro na velocidade final
//   igual = sem vantagem: mesmo dinheiro e nitro que você, e motor que nunca passa do seu (cada carro mantém o seu jeito); esperto = pilota, gasta e usa os itens com cabeça
export const DIFICULDADES = [
  { id: 'facil', nome: 'Fácil', mul: 0.96, freia: 1.05, nitro: 0.004, hab: [0.4, 0.7], busca: 0.4, espera: 0.04, larga: 0, verba: 0.7, junta: 0.6 },
  { id: 'normal', nome: 'Normal', mul: 1, freia: 1.1, nitro: 0.018, hab: [0.6, 0.9], busca: 0.8, espera: 0.02, larga: 0.25, verba: 1.4, junta: 1.2 },
  { id: 'dificil', nome: 'Difícil', mul: 1.03, freia: 1.12, nitro: 0.03, hab: [0.85, 1], busca: 1, espera: 0, larga: 0.5, verba: 2, junta: 1.25, preparo: 1.003 },
  // liberado para quem termina a carreira: tudo igual ao seu, a diferença é só o piloto
  { id: 'supremo', nome: 'Supremo', mul: 1.04, freia: 1.2, nitro: 0.05, hab: [1, 1.1], busca: 1, espera: 0, larga: 0.9, verba: 1, junta: 1, igual: true, esperto: true },
]
export const niveis = (livre, atual) => DIFICULDADES.filter((d) => d.id !== 'supremo' || livre || atual === d.id)
// O Supremo abre para quem passou por todos os países no Difícil. `duro` marca em quais isso já aconteceu; `aberto` guarda a conquista de quem recomeçou a carreira depois.
export const liberou = (viagem) => !!viagem.aberto || CARREIRA.every((_, i) => viagem.duro?.[i])
// Viagens salvas antes dessa regra não guardavam o nível de cada país: vale o nível em que a viagem estava.
export const duros = (v) => CARREIRA.map((_, i) => (Array.isArray(v?.duro) ? !!v.duro[i] : v?.dif === 'dificil' && v.medalhas?.[i] > 0))
export const nivelDe = (id) => DIFICULDADES.find((d) => d.id === id) || DIFICULDADES[1]

export const hexOk = (c, d) => (typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c) ? c : d)
// Limpa o visual recebido pela rede: nada fora das listas passa.
export function limparVisual(v = {}) {
  const tem = (l, x, d) => (l.some((o) => o.id === x) ? x : d)
  return {
    car: tem(CARS, v.car, 'cobra'), c1: hexOk(v.c1, '#e5282c'), c2: hexOk(v.c2, '#f2f2f2'),
    pint: tem(PINTURAS, v.pint, 'lisa'), asa: tem(ASAS, v.asa, 'sem'), neon: tem(NEONS, v.neon, ''),
    num: Math.max(0, Math.min(99, parseInt(v.num) || 0)), buz: Math.max(0, Math.min(3, parseInt(v.buz) || 0)),
  }
}
export const limparNome = (n) => String(n || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 12) || 'Piloto'

// ---------- modo carreira ----------
// Cada etapa é um país: soma os pontos das corridas e precisa ficar entre os 3 primeiros para seguir viagem.
export const CARREIRA = [
  { pais: 'br', nome: 'Brasil', gp: 'GP do Brasil', pistas: ['orla', 'serra', 'paulista'] },
  { pais: 'it', nome: 'Itália', gp: 'GP da Itália', pistas: ['toscana', 'roma'] },
  { pais: 'fr', nome: 'França', gp: 'GP da França', pistas: ['alpes', 'paris'] },
  { pais: 'eg', nome: 'Egito', gp: 'GP do Egito', pistas: ['cairo', 'nilo'] },
  { pais: 'us', nome: 'Estados Unidos', gp: 'GP dos Estados Unidos', pistas: ['canion', 'novaiorque'] },
  { pais: 'gb', nome: 'Inglaterra', gp: 'GP da Inglaterra', pistas: ['londres', 'tamisa'] },
  { pais: 'jp', nome: 'Japão', gp: 'GP do Japão', pistas: ['fuji', 'neon'] },
  { pais: 'br', nome: 'Brasil, a volta', gp: 'GP do Brasil 2', pistas: ['selva', 'porto', 'fabrica'] },
  { pais: 'mundo', nome: 'Final mundial', gp: 'Final mundial', pistas: ['vulcao', 'final'] },
]
// Carreira em dupla: junta os pontos de cada par (eq) e devolve as duplas em ordem.
export function duplas(js) {
  const m = new Map()
  for (const j of js) { const d = m.get(j.eq) || { eq: j.eq, js: [], pts: 0, vit: 0 }; d.js.push(j); d.pts += j.pts; d.vit += j.vit; m.set(j.eq, d) }
  return [...m.values()].sort((a, b) => b.pts - a.pts || b.vit - a.vit || a.eq - b.eq)
}
export const PASSA = 3 // colocação mínima para liberar o próximo país
// Os rivais começam mansos e melhoram a cada país. A verba é o que um piloto teria juntado até ali (prêmio + dinheiro da pista).
const JUNTA = 800
export const rivais = (etapa, dif) => {
  const d = nivelDe(dif)
  return { mul: d.mul - 0.02 + etapa * 0.0025, verba: d.verba * DINHEIRO_INICIAL + d.junta * JUNTA * CARREIRA.slice(0, etapa).reduce((a, e) => a + e.pistas.length, 0) }
}
// Melhor motor que se encontra entre os rivais daquela etapa.
export const motorRival = (etapa, dif) => { const j = { nome: 'Biela', up: { motor: 0, cambio: 0, pneu: 0, nitro: 0, casco: 0 }, grana: rivais(etapa, dif).verba }; gastar(j); return j.up.motor }
// Quanto o piloto já juntou: o dinheiro no bolso mais o que pagou pelas peças.
export const patrimonio = (j) => PECAS.reduce((s, p) => { for (let n = 0; n < (j.up?.[p.id] || 0); n++) s += precoPeca(p.id, n); return s }, j.grana || 0)
// No Supremo o rival paga pelo mesmo nitro que você tem e compra motor, a peça que mais rende, só até o nível do seu.
// O que sobra vai para as peças preferidas dele, sem gastar o que vai fazer falta no próximo motor.
export function gastarIgual(j, seu) {
  const compra = (id) => { const c = precoPeca(id, j.up[id]); if (j.up[id] >= NIVEL_MAX || j.grana < c) return false; j.grana -= c; j.up[id]++; return true }
  while (j.up.nitro < seu.nitro && compra('nitro'));
  while (j.up.motor < seu.motor && compra('motor'));
  const pref = RIVAIS[j.nome]?.gasta || [], peso = (id) => j.up[id] - (pref.includes(id) ? 1.5 : 0) + (id === 'casco' ? 0.5 : 0)
  for (;;) {
    const id = ['pneu', 'cambio', 'casco'].filter((k) => j.up[k] < NIVEL_MAX).sort((a, b) => peso(a) - peso(b))[0]
    if (!id || (j.up.motor < NIVEL_MAX && j.grana - precoPeca(id, j.up[id]) + 600 < precoPeca('motor', j.up.motor)) || !compra(id)) return
  }
}
// Gasta o dinheiro do rival como um jogador faria: as preferidas dele vão na frente, sem deixar as outras para trás.
export function gastar(j) {
  const pref = RIVAIS[j.nome]?.gasta || []
  for (;;) {
    const p = PECAS.filter((q) => j.up[q.id] < NIVEL_MAX).sort((a, b) => (j.up[a.id] - (pref.includes(a.id) ? 1.5 - pref.indexOf(a.id) * 0.5 : 0)) - (j.up[b.id] - (pref.includes(b.id) ? 1.5 - pref.indexOf(b.id) * 0.5 : 0)))[0]
    if (!p || j.grana < precoPeca(p.id, j.up[p.id])) return
    j.grana -= precoPeca(p.id, j.up[p.id]); j.up[p.id]++
  }
}
