// Fantasma: grava a melhor corrida de 3 voltas ('c') e a melhor volta ('v') de cada piloto em cada pista
// e mostra de novo, transparente. Fica no aparelho e viaja para os amigos na sala, igual aos recordes.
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
  // base = onde começou a volta, para gravar uma volta só
  amostra(t, c, base = 0) {
    while (t >= this.n / HZ && this.n < DUR_MAX * HZ) {
      const dd = lim((c.dist - base - c.v * (t - this.n / HZ) - this.d) / PASSO, 0, B * B - 1); this.d += dd * PASSO
      const jeito = (c.dir > 0.3 ? 2 : c.dir < -0.3 ? 0 : 1) * 2 + (c.nitroT > 0 || c.turboT > 0 ? 1 : 0)
      this.q += dois(dd) + dois(lim((c.x + 3) * 150, 0, 900) * 8 + jeito) + ABC[lim(c.y / 20, 0, B - 1)]; this.n++
    }
  }
  fechar(t, c, base) { const fim = (this.n + 1) / HZ; this.amostra(this.n / HZ, { ...c, dist: c.dist + c.v * (this.n / HZ - t) }, base); this.amostra(fim, { ...c, dist: c.dist + c.v * (fim - t) }, base); return this.q }
}

export class Fantasma {
  // corrida = { L, voltas }: o fantasma de uma volta só é repetido, sem salto, para dar a corrida inteira
  constructor(f, corrida) {
    Object.assign(this, { nome: f.nome, look: f.look, tempo: f.tempo, volta: !!corrida }); this.a = []
    let d = -INICIO
    for (let i = 0; i < f.q.length; i += TAM) {
      const v = [0, 1, 2, 3, 4].map((k) => ABC.indexOf(f.q[i + k])); d += (v[0] * B + v[1]) * PASSO
      const m = v[2] * B + v[3]; this.a.push([d, (m >> 3) / 150 - 3, v[4] * 20, ((m & 7) >> 1) - 1, m & 1])
    }
    if (corrida) this.emendar(corrida)
  }
  // Larga parado como você, faz a volta gravada e, ao cruzar a linha, segue para a próxima no mesmo embalo.
  emendar({ L, voltas }) {
    const T = this.tempo, ARRANCA = 4, GRID = 300, r = this.a, fim = r.length - 1
    const le = (t) => { const p = Math.min(fim - 1, Math.max(0, Math.floor(t * HZ))), f = Math.min(1, t * HZ - p), k = (i) => r[p][i] + (r[p + 1][i] - r[p][i]) * f; return [k(0), k(1), k(2), r[p][3], r[p][4]] }
    const parado = (r[Math.min(fim, 4)][0] - r[0][0]) * (HZ / 4) < 4000 // a volta gravada saiu do grid
    const d0 = parado ? 0 : le(0)[0], esc = L / (le(T)[0] - d0), [, xf, yf] = le(T)
    // se a volta gravada tem a arrancada, nas seguintes ele já chega embalado: tira a arrancada e estica o resto para dar o mesmo tempo
    const vel = (t) => (le(t + 0.25)[0] - le(t)[0]) * 4; let emb = 0; if (parado) while (emb < 6 && vel(emb) < 9500) emb += 0.25
    const ve = parado ? vel(emb) : 1, te = parado ? le(emb)[0] / ve : 0, corta = emb - te
    const perde = parado ? 0 : ARRANCA / 2, total = T * voltas + perde
    this.a = []
    for (let i = 0; i <= Math.ceil(total * HZ) + HZ * 2; i++) {
      const t = i / HZ, s = parado ? t : t < ARRANCA ? (t * t) / (2 * ARRANCA) : t - perde // sem grid gravado, acelera do zero em 4 s
      const n = Math.floor(s / T + 1e-9), u = Math.max(0, s - n * T), w = n && parado ? (u * (T - corta)) / T : u, q = le(n && parado ? w + corta : u), d = (n && w < te ? ve * w : q[0] - d0) * esc
      if (!n && !parado) { const j = Math.max(0, 1 - t / 3); q[0] = d - GRID * j; q[1] += (0.42 - q[1]) * j }
      else q[0] = n * L + d
      if (n && u < 1) { q[1] = xf + (q[1] - xf) * u; q[2] = yf * (1 - u) + q[2] * u } // emenda a posição na pista
      this.a.push(q)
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
export function fantasmaCasa(pista, tipo) {
  const id = pista.def.id
  if (!casa.has(id)) {
    const look = limparVisual({ car: 'cobra', c1: '#dff6ff', c2: '#5cf0ff' }), clima = pista.def.clima, tire = clima === 'chuva' || clima === 'neve' ? 'chuva' : 'macio'
    const c = novoCarro({ look, tire, up: Object.fromEntries(PECAS.map((p) => [p.id, NIVEL_MAX])) }, 0, clima), g = new Gravador(), bot = { hab: 0.9, mul: 0.9 }, inp = {}, fim = pista.L * VOLTAS_RANK
    let t = 0, gv = new Gravador(), n = 0, ini = 0, v = null
    const fecha = () => { const tv = t - ini; if (!v || tv < v.tempo) v = { tempo: Math.round(tv * 100) / 100, q: gv.fechar(tv, c, n * pista.L) }; gv = new Gravador(); ini = t; n++ }
    for (; c.dist < fim && t < DUR_MAX - 2; t += 1 / 60) { if (c.dist >= (n + 1) * pista.L) fecha(); g.amostra(t, c); gv.amostra(t - ini, c, n * pista.L); pilotar(c, pista, [c], bot, inp); passo(c, inp, 1 / 60, pista, () => {}) }
    fecha(); casa.set(id, { v: { nome: 'Fantasma', look, ...v }, c: { nome: 'Fantasma', look, tempo: Math.round(t * 100) / 100, q: g.fechar(t, c) } })
  }
  return casa.get(id)[tipo]
}

// ---------- guardar e trocar ----------
let F = {}
try { F = JSON.parse(localStorage.getItem(CHAVE)) || {} } catch {}
const chave = (n) => limparNome(n).toLowerCase(), guardar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(F)) } catch {} }
const certo = (id, tipo) => Object.hasOwn(compr, id) && (tipo === 'c' || tipo === 'v')
function limpa(id, tipo, f) { // nada que vem da rede entra sem conferir
  if (!certo(id, tipo) || !f || typeof f.q !== 'string') return null
  const t = Math.round(+f.tempo * 100) / 100, n = f.q.length / TAM
  if (!(t >= minimo(id, tipo) && t <= DUR_MAX) || !Number.isInteger(n) || n < t * HZ || n > t * HZ + 4) return null
  for (const c of f.q) if (!ABC.includes(c)) return null
  const r = { nome: limparNome(f.nome), look: limparVisual(f.look), tempo: t, q: f.q }, fim = new Fantasma(r).a[n - 1][0], total = compr[id] * (tipo === 'c' ? VOLTAS_RANK : 1)
  return fim >= total - 400 && fim < total + 9000 ? r : null
}
const lista = (id, tipo) => (certo(id, tipo) && Array.isArray(F[id]?.[tipo]) ? F[id][tipo] : []) // do mais rápido para o mais lento
export const fantasma = (id, tipo, nome) => lista(id, tipo).find((f) => chave(f.nome) === chave(nome))
// Guarda o fantasma se for o melhor daquele piloto. Serve para os meus e para os que chegam dos amigos.
export function juntarFantasma(id, tipo, bruto) {
  const velho = certo(id, tipo) && bruto && fantasma(id, tipo, bruto.nome); if (velho && !(bruto.tempo < velho.tempo)) return false
  const f = limpa(id, tipo, bruto); if (!f) return false
  const nova = [...lista(id, tipo).filter((x) => x !== velho), f].sort((a, b) => a.tempo - b.tempo).slice(0, 10); if (!nova.includes(f)) return false
  F[id] = { ...F[id], [tipo]: nova }; guardar(); return true
}
for (const id in F) if (F[id].meu || F[id].turma) { const { meu, turma } = F[id]; delete F[id].meu; delete F[id].turma; juntarFantasma(id, 'c', meu); juntarFantasma(id, 'c', turma) } // como era guardado antes
export const pacoteFantasma = (id, tipo, nome) => ({ t: 'fan', p: id, k: tipo, f: fantasma(id, tipo, nome) })
export const pacotesFantasma = () => Object.keys(F).flatMap((id) => ['v', 'c'].flatMap((k) => lista(id, k).map((f) => ({ t: 'fan', p: id, k, f }))))
