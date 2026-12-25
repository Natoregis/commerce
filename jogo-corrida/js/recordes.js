// Ranking por pista, sem banco de dados nem login: cada aparelho guarda a sua tabela
// e, quando os amigos entram na mesma sala, as tabelas se juntam sozinhas (veja main.js).
import { CARS, hexOk, limparNome } from './data.js'
import { PISTAS, SEG } from './tracks.js'

export const VOLTAS_RANK = 3 // o ranking de corrida só compara provas do mesmo tamanho
const TAM = 10, CHAVE = 'copa-nitro-recordes'
let T = {}
try { T = JSON.parse(localStorage.getItem(CHAVE)) || {} } catch {}
const guardar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(T)) } catch {} }
export const compr = Object.assign(Object.create(null), Object.fromEntries(PISTAS.map((p) => [p.id, p.s.reduce((a, s) => a + s[0], 0) * SEG])))

export const minimo = (id, tipo) => (compr[id] / 15000) * (tipo === 'c' ? VOLTAS_RANK : 1) // mais rápido que isso nenhum carro anda

// tipo 'c' = corrida inteira, 'v' = melhor volta. Cada linha: [nome, carro, cor, tempo]
function limpa(id, tipo, l) {
  if (!Array.isArray(l)) return null
  const t = Math.round(+l[3] * 100) / 100
  return t >= minimo(id, tipo) && t < 1800 ? [limparNome(l[0]), CARS.some((c) => c.id === l[1]) ? l[1] : 'cobra', hexOk(l[2], '#e5282c'), t] : null
}
export const ranking = (id, tipo) => (Array.isArray(T[id]?.[tipo]) ? T[id][tipo] : [])
export const recorde = (id, tipo) => ranking(id, tipo)[0]
function por(id, tipo, bruto) { // cada piloto aparece uma vez, com o melhor tempo dele; devolve a posição se entrou
  const l = limpa(id, tipo, bruto), nome = l && l[0].toLowerCase(); if (!l) return 0
  const tab = ranking(id, tipo), velho = tab.find((x) => x[0].toLowerCase() === nome)
  if (velho && velho[3] <= l[3]) return 0
  const nova = [...tab.filter((x) => x !== velho), l].sort((a, b) => a[3] - b[3]).slice(0, TAM), p = nova.indexOf(l) + 1
  if (p) (T[id] ||= {})[tipo] = nova
  return p
}
export function anotar(id, { nome, look, corrida, volta }) {
  if (!compr[id]) return {}
  const r = { c: corrida ? por(id, 'c', [nome, look.car, look.c1, corrida]) : 0, v: volta ? por(id, 'v', [nome, look.car, look.c1, volta]) : 0 }
  if (r.c || r.v) guardar(); return r
}
export function juntar(id, m) { // tabela que veio de outro aparelho; devolve se algo mudou
  if (!compr[id] || !m || typeof m !== 'object') return false
  let mudou = false
  for (const tipo of ['c', 'v']) if (Array.isArray(m[tipo])) for (const l of m[tipo].slice(0, TAM)) if (por(id, tipo, l)) mudou = true
  if (mudou) guardar(); return mudou
}
export const pacote = (id) => ({ t: 'rec', p: id, l: { c: ranking(id, 'c'), v: ranking(id, 'v') } }) // uma pista por mensagem: pequena para a rede
export const pacotes = () => PISTAS.filter((p) => ranking(p.id, 'c').length || ranking(p.id, 'v').length).map((p) => pacote(p.id))
