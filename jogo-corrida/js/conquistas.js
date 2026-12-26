// Conquistas: ficam salvas neste aparelho. `conta` + `meta` = precisa juntar várias vezes.
export const CONQUISTAS = [
  { id: 'vitoria', ic: '🏁', nome: 'Primeira vitória', desc: 'Vença uma corrida contra 3 rivais ou mais.' },
  { id: 'vit10', ic: '🏆', nome: 'Dez vitórias', desc: 'Vença 10 corridas contra 3 rivais ou mais.', conta: 'vitorias', meta: 10 },
  { id: 'perfeita', ic: '🚦', nome: 'Largada perfeita', desc: 'Acelere bem na hora do “JÁ!”.' },
  { id: 'limpo', ic: '✨', nome: 'Sem arranhão', desc: 'Vença uma corrida sem bater em nada.' },
  { id: 'virada', ic: '🔄', nome: 'Virada', desc: 'Comece a última volta fora do 1º lugar e vença.' },
  { id: 'fio', ic: '📸', nome: 'Por um fio', desc: 'Vença por menos de 0,30 segundo.' },
  { id: 'chuva', ic: '🌧️', nome: 'Rei da chuva', desc: 'Vença uma corrida com chuva ou neve.' },
  { id: 'bala', ic: '💨', nome: 'Bala', desc: 'Passe de 370 km/h. Motor bom, nitro e vácuo ajudam.' },
  { id: 'voador', ic: '🛫', nome: 'Voador', desc: 'Salte 15 rampas.', conta: 'saltos', meta: 15 },
  { id: 'tabua', ic: '🔥', nome: 'Pé na tábua', desc: 'Use 50 nitros.', conta: 'nitros', meta: 50 },
  { id: 'apagao', ic: '⚡', nome: 'Apagão', desc: 'Acerte 5 rivais com o pulso.', conta: 'pulsos', meta: 5 },
  { id: 'catador', ic: '💵', nome: 'Catador', desc: 'Pegue 30 notas ou sacos de dinheiro na pista.', conta: 'notas', meta: 30 },
  { id: 'cofre', ic: '💰', nome: 'Cofrinho', desc: 'Junte $5.000 de uma vez.' },
  { id: 'topo', ic: '🔧', nome: 'Topo de linha', desc: 'Compre o último nível de uma peça.' },
  { id: 'sonho', ic: '🛠️', nome: 'Carro dos sonhos', desc: 'Tenha as cinco peças no último nível.' },
  { id: 'mapa', ic: '🗺️', nome: 'Volta ao mundo', desc: 'Termine uma corrida em cada uma das 20 pistas.', conta: 'pistas', meta: 20 },
  { id: 'caca', ic: '👻', nome: 'Caça-fantasma', desc: 'Vença um fantasma.' },
  { id: 'relojoeiro', ic: '⏱️', nome: 'Relojoeiro', desc: 'Corra contra o relógio em 10 pistas diferentes.', conta: 'relogio', meta: 10 },
  { id: 'cheia', ic: '👥', nome: 'Casa cheia', desc: 'Corra com 2 amigos ou mais.' },
  { id: 'amigos', ic: '🤝', nome: 'Dupla dinâmica', desc: 'Passe de um país na carreira em dupla.' },
  { id: 'estrada', ic: '🧳', nome: 'Pé na estrada', desc: 'Passe do primeiro país da carreira.' },
  { id: 'meio', ic: '✈️', nome: 'Meio mundo', desc: 'Chegue aos Estados Unidos na carreira.' },
  { id: 'campeao', ic: '🌍', nome: 'Campeão mundial', desc: 'Vença a final mundial da carreira.' },
  { id: 'ouro', ic: '🥇', nome: 'Só ouro', desc: 'Ganhe ouro em todos os países da carreira.' },
  { id: 'supremo', ic: '👑', nome: 'Supremo', desc: 'Vença a final mundial no nível Supremo.' },
]
const CHAVE = 'copa-nitro-conquistas'
let C = {}
try { C = JSON.parse(localStorage.getItem(CHAVE)) || {} } catch {}
C = { feitas: {}, n: {}, vistas: {}, ...C } // vistas: listas sem repetição (pistas em que já correu)
let aoGanhar = () => {}
export const quandoGanhar = (f) => { aoGanhar = f }
const guardar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(C)) } catch {} }

export const tem = (id) => !!C.feitas[id]
export const quanto = (c) => Math.min(c.meta, C.n[c.conta] || 0)
export const total = () => CONQUISTAS.filter((c) => tem(c.id)).length
export function ganhar(id) {
  const c = CONQUISTAS.find((x) => x.id === id); if (!c || tem(id)) return
  C.feitas[id] = Date.now(); guardar(); aoGanhar(c)
}
function por(conta, n) { C.n[conta] = n; guardar(); for (const c of CONQUISTAS) if (c.conta === conta && n >= c.meta) ganhar(c.id) }
export const somar = (conta) => por(conta, (C.n[conta] || 0) + 1)
export function visitar(conta, item) { const l = (C.vistas[conta] ||= []); if (!l.includes(item)) { l.push(item); por(conta, l.length) } }
