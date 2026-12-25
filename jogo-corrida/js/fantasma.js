// Fantasma: grava a sua melhor corrida de 3 voltas em cada pista e mostra de novo, transparente.
// Fica no aparelho e viaja para os amigos quando vocês entram na mesma sala, igual aos recordes.
import { limparNome, limparVisual, PECAS, NIVEL_MAX } from './data.js'
import { novoCarro, passo, pilotar } from './physics.js'
import { VOLTAS_RANK, compr, minimo } from './recordes.js'

const HZ = 8, TAM = 5, PASSO = 4, INICIO = 4000, DUR_MAX = 240, CHAVE = 'copa-nitro-fantasmas'
// Cada amostra vira 5 letras: avanço (2), posição na pista + nitro + inclinação (2) e altura (1).
const ABC = Array.from({ length: 92 }, (_, i) => String.fromCharCode(35 + i)).filter((c) => c !== '\\').slice(0, 90).join(''), B = 90
const dois = (n) => ABC[(n / B) | 0] + ABC[n % B], lim = (v, a, b) => Math.max(a, Math.min(b, Math.round(v)))

export class Gravador {
  constructor() { this.q = ''; this.n = 0; this.d = -INICIO }
  // t = tempo de corrida. A amostra é corrigida para o instante exato, mesmo se o quadro atrasar.
  amostra(t, c) {
    while (t >= this.n / HZ && this.n < DUR_MAX * HZ) {
      const dd = lim((c.dist - c.v * (t - this.n / HZ) - this.d) / PASSO, 0, B * B - 1); this.d += dd * PASSO
      const jeito = (c.dir > 0.3 ? 2 : c.dir < -0.3 ? 0 : 1) * 2 + (c.nitroT > 0 || c.turboT > 0 ? 1 : 0)
      this.q += dois(dd) + dois(lim((c.x + 3) * 150, 0, 900) * 8 + jeito) + ABC[lim(c.y / 20, 0, B - 1)]; this.n++
    }
  }
  fechar(t, c) { const fim = (this.n + 1) / HZ; this.amostra(this.n / HZ, { ...c, dist: c.dist + c.v * (this.n / HZ - t) }); this.amostra(fim, { ...c, dist: c.dist + c.v * (fim - t) }); return this.q }
}

export class Fantasma {
  constructor(f) {
    Object.assign(this, { nome: f.nome, look: f.look, tempo: f.tempo }); this.a = []
    let d = -INICIO
    for (let i = 0; i < f.q.length; i += TAM) {
      const v = [0, 1, 2, 3, 4].map((k) => ABC.indexOf(f.q[i + k])); d += (v[0] * B + v[1]) * PASSO
      const m = v[2] * B + v[3]; this.a.push([d, (m >> 3) / 150 - 3, v[4] * 20, ((m & 7) >> 1) - 1, m & 1])
    }
  }
  em(t) { // onde ele estava no tempo t; nada depois que ele termina
    const i = Math.floor(t * HZ), p = this.a[Math.max(0, i)], q = this.a[i + 1]
    if (t <= 0) return { dist: this.a[0][0], x: this.a[0][1], y: 0, v: 0, dir: 0, nitro: 0 }
    if (!p || !q) return null
    const f = t * HZ - i, m = (k) => p[k] + (q[k] - p[k]) * f
    return { dist: m(0), x: m(1), y: m(2), v: (q[0] - p[0]) * HZ, dir: p[3], nitro: p[4] }
  }
  quando(dist) { // em que tempo ele passou por aqui
    const a = this.a; let i = 0, j = a.length - 1
    if (dist <= a[0][0] || dist > a[j][0]) return null
    while (j - i > 1) { const k = (i + j) >> 1; if (a[k][0] < dist) i = k; else j = k }
    return (i + (dist - a[i][0]) / Math.max(1, a[j][0] - a[i][0])) / HZ
  }
}

// Fantasma da casa: para nunca correr sozinho, um piloto automático faz as 3 voltas em pistas ainda sem gravação.
const casa = new Map()
export function fantasmaCasa(pista) {
  const id = pista.def.id
  if (!casa.has(id)) {
    const look = limparVisual({ car: 'cobra', c1: '#dff6ff', c2: '#5cf0ff' }), clima = pista.def.clima, tire = clima === 'chuva' || clima === 'neve' ? 'chuva' : 'macio'
    const c = novoCarro({ look, tire, up: Object.fromEntries(PECAS.map((p) => [p.id, NIVEL_MAX])) }, 0, clima), g = new Gravador(), bot = { hab: 0.9, mul: 0.9 }, inp = {}, fim = pista.L * VOLTAS_RANK
    let t = 0
    for (; c.dist < fim && t < DUR_MAX - 2; t += 1 / 60) { g.amostra(t, c); pilotar(c, pista, [c], bot, inp); passo(c, inp, 1 / 60, pista, () => {}) }
    casa.set(id, { nome: 'Fantasma', look, tempo: Math.round(t * 100) / 100, q: g.fechar(t, c) })
  }
  return casa.get(id)
}

// ---------- guardar e trocar ----------
let F = {}
try { F = JSON.parse(localStorage.getItem(CHAVE)) || {} } catch {}
const guardar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(F)) } catch {} }
function limpa(id, f) { // nada que vem da rede entra sem conferir
  if (!Object.hasOwn(compr, id) || !f || typeof f.q !== 'string') return null
  const t = Math.round(+f.tempo * 100) / 100, n = f.q.length / TAM
  if (!(t >= minimo(id, 'c') && t <= DUR_MAX) || !Number.isInteger(n) || n < t * HZ || n > t * HZ + 4) return null
  for (const c of f.q) if (!ABC.includes(c)) return null
  const r = { nome: limparNome(f.nome), look: limparVisual(f.look), tempo: t, q: f.q }, fim = new Fantasma(r).a[n - 1][0], total = compr[id] * VOLTAS_RANK
  return fim >= total - 400 && fim < total + 9000 ? r : null
}
// de: 'meu' = gravado neste aparelho; 'turma' = de um amigo, só quando é mais rápido que o meu
export const fantasma = (id, de) => (Object.hasOwn(F, id) ? F[id][de] : null) || null
export const melhorFantasma = (id) => { const a = fantasma(id, 'meu'), b = fantasma(id, 'turma'); return a && b ? (b.tempo < a.tempo ? b : a) : a || b }
export function gravar(id, bruto) {
  const f = limpa(id, bruto), velho = fantasma(id, 'meu')
  if (!f || (velho && velho.tempo <= f.tempo)) return false
  F[id] = { ...F[id], meu: f }; if (F[id].turma?.tempo >= f.tempo) delete F[id].turma
  guardar(); return true
}
export function juntarFantasma(id, bruto) {
  const melhor = Object.hasOwn(compr, id) && melhorFantasma(id)
  if (melhor && !(bruto?.tempo < melhor.tempo)) return false
  const f = limpa(id, bruto); if (!f) return false
  F[id] = { ...F[id], turma: f }; guardar(); return true
}
export const pacoteFantasma = (id) => ({ t: 'fan', p: id, f: melhorFantasma(id) })
export const pacotesFantasma = () => Object.keys(F).filter((id) => Object.hasOwn(compr, id) && melhorFantasma(id)).map(pacoteFantasma)
