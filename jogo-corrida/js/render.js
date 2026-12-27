// Pista pseudo-3D no estilo 16-bit: a estrada é uma pilha de faixas projetadas de perto para longe.
import { SEG, ROAD } from './tracks.js'
import { mod } from './physics.js'
import { sprite, spriteCarro, fundo, tela, tom, FUNDO_W, FUNDO_H, CARRO_W, CARRO_H, canos, fogo, FOGO_W, FOGO_H, FOGO_N } from './sprites.js'

import { Luz } from './luz.js'
import { figura } from './carros.js'

const VISAO = 170, CAM_H = 1050, CAM_D = 0.84, FRENTE = 1120
const CARRO_MUNDO = 470 // largura do sprite inteiro, com folga lateral
const PNEU = (38 / CARRO_W) * CARRO_MUNDO * 1.32 / ROAD, LARG_PNEU = PNEU * 0.13 // onde os pneus riscam, em meias pistas
const COR_RISCO = 'rgba(14,12,24,.42)'

const lim01 = (v) => Math.max(0, Math.min(1, v))

// Fantasma: o mesmo carro, puxado para o azul claro.
const palidos = new WeakMap()
function palido(im) {
  if (!palidos.has(im)) {
    const c = document.createElement('canvas'); c.width = im.width; c.height = im.height
    const g = c.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(200,244,255,.5)'; g.fillRect(0, 0, c.width, c.height); palidos.set(im, c)
  }
  return palidos.get(im)
}

export class Tela {
  constructor(canvas) {
    this.cv = canvas; this.g = canvas.getContext('2d')
    for (const k of ['sx', 'sy', 'sw', 'corte', 'cx', 'cy']) this[k] = new Float32Array(VISAO + 2)
    this.par = [0, 0]; this.pts = []; this.t = 0; this.treme = 0; this.ajustar()
    addEventListener('resize', () => this.ajustar()); this.luz = new Luz(this); this.luz.mostra(!/classico/.test(localStorage.getItem('copa-nitro-visual')))
  }
  medida(k) { // pontos do canvas: 1 no desenho clássico; mais no novo, em que ele só leva nomes, chuva e confete por cima
    this.dens = k; const w = Math.round(this.W * k), h = Math.round(this.H * k); if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h } this.g.imageSmoothingEnabled = false
  }
  ajustar() {
    const w = innerWidth || 800, h = innerHeight || 450, a = w / h
    // resolução baixa de propósito: é o que dá a cara de 16-bit e roda liso no celular
    this.H = a >= 1 ? 300 : Math.round(Math.min(560, 300 / a)); this.W = a >= 1 ? Math.round(300 * Math.min(a, 3)) : 300
    this.medida(this.dens || 1); if (this.luz) this.luz.vidro = null
    this.ex = a >= 1 ? this.H * 0.86 : this.W * 0.62
    this.hor = a >= 1 ? this.H * 0.47 : this.H * 0.36
    this.ey = (this.H * (a >= 1 ? 0.93 : 0.66) - this.hor) * (FRENTE / (CAM_D * CAM_H))
    this.ceu = null
  }
  pista(p) { this.p = p; this.par = [0, 0]; this.fundos = fundo(p.def, p.idx); this.ceu = null; this.pts = []; this.clima = []; this.riscos = new Map(); this.fila = []; this.ultimo = new Map() }
  // Marcas de pneu: um par de riscos por trecho da pista, que fica até a corrida acabar (ou até juntar marca demais).
  marcar(id, dist, x, risca) {
    const u = this.ultimo.get(id)
    if (!risca) { if (u) this.ultimo.delete(id); return }
    if (u && dist < u.dist) return
    this.ultimo.set(id, { dist, x })
    if (!u || dist - u.dist > 1500) return
    const em = (d) => u.x + (x - u.x) * lim01((d - u.dist) / Math.max(1, dist - u.dist))
    for (let s = Math.floor(u.dist / SEG); s < Math.floor(dist / SEG); s++) {
      const n = mod(s, this.p.N); let l = this.riscos.get(n); if (!l) this.riscos.set(n, l = [])
      if (l.length > 7) continue
      const r = [u.dist > s * SEG ? u.ini ?? u.x : em(s * SEG), em((s + 1) * SEG)]; this.ultimo.get(id).ini = r[1]
      l.push(r); this.fila.push(n); if (this.fila.length > 1500) this.riscos.get(this.fila.shift())?.shift()
    }
    if (this.ultimo.get(id).ini === undefined) this.ultimo.get(id).ini = u.ini
  }
  fazCeu() {
    const { W, H, hor } = this, d = this.p.def, c = tela(W, H), g = c.getContext('2d')
    const faixas = 26, cs = d.cor.ceu.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)))
    for (let i = 0; i < faixas; i++) { const t = (i / (faixas - 1)) * 1.999, a = cs[t | 0], b = cs[(t | 0) + 1], f = t % 1; g.fillStyle = `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * f))})`; g.fillRect(0, (i * hor * 1.15) / faixas, W, H) }
    if (d.noite) for (let i = 0; i < 70; i++) { g.fillStyle = i % 5 ? '#8fa0d8' : '#fff'; g.fillRect((i * 97.3) % W | 0, ((i * 53.7) % (hor * 0.7)) | 0, 1, 1) }
    if (d.sol) { const x = W * 0.68, y = hor * 0.58, r = 24; g.globalAlpha = 0.25; g.fillStyle = d.sol; g.beginPath(); g.arc(x, y, r * 1.6, 0, 7); g.fill(); g.globalAlpha = 1; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill() }
    if (d.id === 'final' || d.id === 'neon') { g.fillStyle = '#fdf6d8'; g.beginPath(); g.arc(W * 0.24, hor * 0.32, 13, 0, 7); g.fill(); g.fillStyle = '#e2d6a8'; g.fillRect(W * 0.24 - 4 | 0, hor * 0.32 | 0, 5, 4) }
    this.ceu = c
  }

  // v = { dist, x, y, carros:[{dist,x,y,look,dir,freio,nitro,escudo,nome,eu,oleo,pulso}], escondido(o), manchas:[{dist,x}], vel, dt }
  desenhar(v) {
    const { g, W, H, p, hor } = this
    if (!p) return
    if (this.luz.liga) return this.luz.desenhar(v)
    const N = p.N, L = p.L, c = p.def.cor
    this.t += v.dt
    if (!this.ceu) this.fazCeu()
    g.setTransform(1, 0, 0, 1, 0, 0)
    this.treme = Math.max(0, this.treme - v.dt * 3)
    if (this.treme > 0) g.translate(((Math.random() - 0.5) * this.treme * 9) | 0, ((Math.random() - 0.5) * this.treme * 9) | 0)

    const camZ = v.dist - FRENTE, base = Math.floor(camZ / SEG), frac = camZ / SEG - base
    const altEm = (d) => { const s = Math.floor(d / SEG), f = d / SEG - s, a = p.alt[mod(s, N)], b = p.alt[mod(s + 1, N)]; return a + (b - a) * f }
    const camY = altEm(v.dist) + CAM_H + v.y * 0.6, camX = v.x * ROAD * 0.86
    const sCar = mod(Math.floor(v.dist / SEG), N)

    // fundo
    const incl = altEm(v.dist + 6000) - altEm(v.dist)
    const oy = Math.max(-30, Math.min(30, -incl / 260))
    g.drawImage(this.ceu, 0, 0)
    this.par[0] += p.curva[sCar] * v.vel * v.dt * 0.0021; this.par[1] += p.curva[sCar] * v.vel * v.dt * 0.004
    this.fundos.forEach((f, i) => { const y = (hor - FUNDO_H + 6 - oy * (0.6 + i * 0.4)) | 0; let x = -mod(this.par[i] | 0, FUNDO_W); for (; x < W; x += FUNDO_W) g.drawImage(f, x, y) })

    // projeção
    let ax = 0, dx = -p.curva[mod(base, N)] * frac
    for (let n = 0; n <= VISAO + 1; n++) {
      const s = mod(base + n, N), z = Math.max(60, (base + n) * SEG - camZ), k = CAM_D / z
      this.cx[n] = ax; this.cy[n] = p.alt[s]
      this.sx[n] = W / 2 + (ax - camX) * k * this.ex; this.sy[n] = Math.round(hor + (camY - p.alt[s]) * k * this.ey); /* linha inteira: sem fresta entre as faixas */ this.sw[n] = ROAD * k * this.ex
      ax += dx; dx += p.curva[s]
    }
    // estrada, de perto para longe
    let maxY = H
    const { sx, sy, sw, corte } = this
    for (let n = 0; n < VISAO; n++) {
      corte[n] = maxY
      const y1 = Math.min(H, sy[n]), y2 = sy[n + 1]
      if (y2 >= maxY || y2 >= y1) continue
      const s = mod(base + n, N), par = ((s / 4) | 0) & 1, fogo = 1 - Math.exp(-((n / VISAO) ** 2) * p.def.neblina)
      const Y1 = Math.min(maxY, Math.ceil(y1)), Y2 = Math.floor(y2)
      g.fillStyle = c.chao[par]; g.fillRect(0, Y2, W, Y1 - Y2)
      const x1 = sx[n], x2 = sx[n + 1], w1 = sw[n], w2 = sw[n + 1], yb = sy[n]
      const T = (cor, a, b) => { g.fillStyle = cor; g.beginPath(); g.moveTo(x1 + w1 * a, yb); g.lineTo(x1 + w1 * b, yb); g.lineTo(x2 + w2 * b, y2); g.lineTo(x2 + w2 * a, y2); g.fill() }
      if (yb > maxY) { g.save(); g.beginPath(); g.rect(0, 0, W, maxY); g.clip() }
      T(c.zebra[par], -1.12, 1.12); T(c.asfalto[par], -1, 1)
      if (s < 3) { for (let q = 0; q < 12; q++) T((q + s) & 1 ? '#f7f7f7' : '#1b1a28', -1 + q / 6, -1 + (q + 1) / 6) }
      else if (n < 110) {
        T(c.linha, -0.97, -0.94); T(c.linha, 0.94, 0.97)
        if (par) { T(c.linha, -0.49, -0.47); T(c.linha, -0.01, 0.01); T(c.linha, 0.47, 0.49) }
      }
      for (const o of p.porSeg[s]) { // coisas pintadas no chão
        if (n > 120) break
        if (o.tipo === 'turbo') { T('#ff7a1a', o.x - 0.17, o.x + 0.17); T('#ffe45c', o.x - 0.1, o.x + 0.1) }
      }
      const rs = n < 70 && this.riscos.get(s)
      if (rs && w1 * LARG_PNEU > 0.35) for (const [a, b] of rs) for (const q of [a - PNEU, a + PNEU]) { // de a (perto) até b (longe)
        const z = q + b - a, e = Math.max(LARG_PNEU, 0.6 / w1); g.fillStyle = COR_RISCO; g.beginPath(); g.moveTo(x1 + w1 * (q - e), yb); g.lineTo(x1 + w1 * (q + e), yb); g.lineTo(x2 + w2 * (z + e), y2); g.lineTo(x2 + w2 * (z - e), y2); g.fill()
      }
      if (yb > maxY) g.restore()
      if (fogo > 0.02) { g.globalAlpha = fogo; g.fillStyle = c.nevoa; g.fillRect(0, Y2, W, Y1 - Y2); g.globalAlpha = 1 }
      maxY = Math.max(0, Y2)
    }

    // sprites, de longe para perto
    const porSeg = new Map()
    const guarda = (d, x, obj) => { const n = Math.floor((d - camZ) / SEG); if (n >= 1 && n < VISAO) { if (!porSeg.has(n)) porSeg.set(n, []); porSeg.get(n).push({ d, x, obj }) } }
    const perto = (d) => v.dist + (mod(d - v.dist + L / 2, L) - L / 2) // mesma posição na volta, sem importar a volta
    for (const k of v.carros) guarda(perto(k.dist), k.x, k)
    for (const m of v.manchas || []) guarda(perto(m.dist), m.x, { mancha: 1 })
    for (let n = VISAO - 1; n >= 1; n--) {
      const s = mod(base + n, N), z = (base + n) * SEG - camZ
      const k = CAM_D / Math.max(60, z), nev = Math.exp(-((n / VISAO) ** 2) * p.def.neblina), alfa = Math.min(1, nev * 1.5, (VISAO - n) / 12)
      g.globalAlpha = alfa
      if (s === 1) this.colar(sprite('largada'), sx[n], sy[n], k, corte[n])
      for (const q of p.cena[s]) { const sp = sprite(q.tipo, q.v); this.colar(sp, sx[n] + sw[n] * q.x, sy[n], k, corte[n]) }
      for (const o of p.porSeg[s]) {
        if (v.escondido && v.escondido(o)) continue
        const X = sx[n] + sw[n] * o.x, Y = sy[n]
        if (o.tipo === 'oleo' || o.tipo === 'gelo' || o.tipo === 'poca') this.mancha(X, Y, k, corte[n], o.tipo)
        else if (o.tipo === 'rampa') this.rampa(X, Y, k, n, corte[n])
        else if (o.tipo !== 'turbo') { const sobe = o.tipo === 'palete' ? 0 : (60 + Math.sin(this.t * 5 + o.i) * 40) * k * this.ey; this.colar(sprite(o.tipo), X, Y - sobe, k, corte[n]) }
      }
      const lst = porSeg.get(n)
      if (lst) {
        g.globalAlpha = Math.min(1, alfa * 1.2)
        lst.sort((a, b) => b.d - a.d)
        for (const { d, x, obj } of lst) {
          const f = (d - camZ) / SEG - n, zz = d - camZ, kk = CAM_D / Math.max(60, zz)
          const mx = this.cx[n] + (this.cx[n + 1] - this.cx[n]) * f, my = this.cy[n] + (this.cy[n + 1] - this.cy[n]) * f
          const X = W / 2 + (mx + x * ROAD - camX) * kk * this.ex, Y = hor + (camY - my) * kk * this.ey
          if (obj.mancha) this.mancha(X, Y, kk, corte[n], 'oleo')
          else {
            // com o celular em pé sobra tela embaixo: quem ficou para trás some aos poucos, em vez de passar gigante sob os botões
            const some = W < H && !obj.eu ? Math.max(0, Math.min(1, (zz - 800) / 220)) : 1, al = g.globalAlpha
            if (some > 0) { g.globalAlpha = al * some * (obj.fantasma || 1); this.carro(obj, X, Y, kk, corte[n], v, zz > FRENTE - 200); g.globalAlpha = al }
          }
        }
      }
    }
    g.globalAlpha = 1
    if (p.def.noite) this.farol()
    this.particulas(v); this.tempo(v)
  }

  // Retrovisor: a mesma pista olhada para trás, num quadro pequeno.
  retrovisor(cv, v) {
    if (this.luz.liga) return this.luz.espelho(cv, v)
    if (cv.width !== 240) { cv.width = 240; cv.height = 72 }
    const p = this.p, g = cv.getContext('2d'), W = cv.width, H = cv.height, N = p.N, L = p.L, c = p.def.cor, V = 80, hor = H * 0.36, ex = W * 0.62, ey = H * 0.95
    g.imageSmoothingEnabled = false; g.fillStyle = c.ceu[1]; g.fillRect(0, 0, W, H); g.fillStyle = c.nevoa; g.fillRect(0, hor - 5, W, H)
    const base = Math.floor(v.dist / SEG), f0 = v.dist / SEG - base, camY = p.alt[mod(base, N)] + 1000 + v.y * 0.6, camX = v.x * ROAD
    const X = [], Y = [], S = [], C = []; let ax = 0, dx = 0, topo = H
    for (let n = 0; n <= V; n++) { const s = mod(base - n, N), k = CAM_D / Math.max(120, (n + f0) * SEG); S[n] = k; X[n] = W / 2 + (ax - camX) * k * ex; Y[n] = Math.round(hor + (camY - p.alt[s]) * k * ey); ax += dx; dx += p.curva[s] }
    for (let n = 0; n < V; n++) {
      C[n] = topo; const y1 = Math.min(topo, Y[n]), y2 = Y[n + 1]; if (y2 >= y1) continue
      const s = mod(base - n - 1, N), par = ((s / 4) | 0) & 1, w1 = ROAD * S[n] * ex, w2 = ROAD * S[n + 1] * ex
      const T = (cor, a, b) => { g.fillStyle = cor; g.beginPath(); g.moveTo(X[n] + w1 * a, Y[n]); g.lineTo(X[n] + w1 * b, Y[n]); g.lineTo(X[n + 1] + w2 * b, y2); g.lineTo(X[n + 1] + w2 * a, y2); g.fill() }
      g.save(); g.beginPath(); g.rect(0, 0, W, topo); g.clip(); g.fillStyle = c.chao[par]; g.fillRect(0, y2, W, y1 - y2)
      T(c.zebra[par], -1.12, 1.12); T(c.asfalto[par], -1, 1); if (par) { T(c.linha, -0.5, -0.47); T(c.linha, -0.015, 0.015); T(c.linha, 0.47, 0.5) }
      if (n < 34) for (const [a, b] of this.riscos.get(s) || []) for (const q of [-PNEU, PNEU]) T(COR_RISCO, (a + b) / 2 + q - LARG_PNEU * 1.4, (a + b) / 2 + q + LARG_PNEU * 1.4)
      g.restore(); topo = y2
    }
    const cola = (im, x, y, w, corte) => { const h = (w * im.height) / im.width, r = 1 - Math.max(0, y - corte) / h; if (w > 1.5 && r > 0 && x > -w && x < W + w) g.drawImage(im, 0, 0, im.width, im.height * r, Math.round(x - w / 2), Math.round(y - h), Math.round(w), Math.round(h * r)) }
    const atras = v.carros.filter((o) => !o.eu).map((o) => ({ o, d: mod(v.dist - o.dist, L) })).filter((q) => q.d > 80 && q.d < (V - 1) * SEG).sort((a, b) => b.d - a.d)
    let q = 0
    for (let n = V - 1; n >= 0; n--) {
      const s = mod(base - n, N)
      if (n > 1) for (const e of p.cena[s]) { const sp = sprite(e.tipo, e.v); cola(sp.img, X[n] + ROAD * S[n] * ex * e.x, Y[n], sp.w * S[n] * ex, C[n]) }
      for (; q < atras.length && atras[q].d / SEG >= n; q++) {
        const { o, d } = atras[q], i = Math.min(V - 1, Math.max(0, d / SEG - f0)), a = Math.floor(i), f = i - a, k = CAM_D / Math.max(330, d)
        const px = X[a] + (X[a + 1] - X[a]) * f, py = Y[a] + (Y[a + 1] - Y[a]) * f, rw = (S[a] + (S[a + 1] - S[a]) * f) * ROAD * ex
        g.globalAlpha = o.fantasma || 1; const re = figura(o.look, 0, 0, 0, true, 2), fr = re ? re[0] : spriteCarro(o.look, 0, 0, 0, true); cola(o.fantasma ? palido(fr) : fr, px + rw * o.x, Math.min(H + 4, py) - (o.y || 0) * k * ey, CARRO_MUNDO * 1.25 * (re ? re[1] : 1) * k * ex, C[a] + 4); g.globalAlpha = 1
      }
    }
  }

  colar(sp, x, y, k, corte) {
    const w = sp.w * k * this.ex, h = (w * sp.img.height) / sp.img.width
    if (w < 1.5 || x + w / 2 < 0 || x - w / 2 > this.W) return
    const some = Math.max(0, y - corte)
    if (some >= h) return
    const r = 1 - some / h
    this.g.drawImage(sp.img, 0, 0, sp.img.width, sp.img.height * r, Math.round(x - w / 2), Math.round(y - h), Math.round(w), Math.round(h * r))
  }
  mancha(x, y, k, corte, tipo) {
    if (y > corte + 1) return
    const g = this.g, r = (tipo === 'oleo' ? 300 : 430) * k * this.ex, ry = Math.max(1, r * 0.17)
    const [a, b] = { oleo: ['#0d0b14', '#4b3f7a'], gelo: ['#bfe6fa', '#ffffff'], poca: ['#35586a', '#8fb8c4'] }[tipo]
    g.fillStyle = a; g.beginPath(); g.ellipse(x, y - ry, r, ry, 0, 0, 7); g.ellipse(x + r * 0.6, y - ry * 0.6, r * 0.55, ry * 0.7, 0, 0, 7); g.fill()
    if (r > 5) { g.fillStyle = b; g.beginPath(); g.ellipse(x - r * 0.3, y - ry * 1.25, r * 0.36, ry * 0.32, 0, 0, 7); g.fill() }
  }
  rampa(x, y, k, n, corte) {
    if (y > corte + 1) return
    const g = this.g, w = 430 * k * this.ex, h = 190 * k * this.ey, y2 = this.sy[Math.min(VISAO, n + 2)]
    g.fillStyle = '#6b3f14'; g.fillRect(x - w, y2 - h, w * 2, h)
    for (let i = 0; i < 4; i++) { g.fillStyle = i & 1 ? '#ffc81f' : '#e5282c'; const a = i / 4, b = (i + 1) / 4, Ya = y + (y2 - h - y) * a, Yb = y + (y2 - h - y) * b; g.beginPath(); g.moveTo(x - w, Ya); g.lineTo(x + w, Ya); g.lineTo(x + w, Yb); g.lineTo(x - w, Yb); g.fill() }
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x, y2 - h * 0.9); g.lineTo(x + w * 0.4, y - (y - y2 + h) * 0.3); g.lineTo(x - w * 0.4, y - (y - y2 + h) * 0.3); g.fill()
  }

  carro(o, x, y, k, corte, v, comNome = true) {
    const g = this.g, w = CARRO_MUNDO * 1.32 * k * this.ex, h = (w * CARRO_H) / CARRO_W
    if (w < 2 || x < -w || x > this.W + w || y > corte + h) return
    const sobe = (o.y || 0) * k * this.ey, sh = w * 0.4
    if (o.look.neon) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 + Math.sin(this.t * 6) * 0.08; g.fillStyle = o.look.neon; g.beginPath(); g.ellipse(x, y, sh * 1.18, h * 0.13, 0, 0, 7); g.fill(); g.restore() }
    g.save(); g.globalAlpha *= 0.42; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x, y - 1, sh, h * 0.08, 0, 0, 7); g.fill(); g.restore()
    const giro = (o.dir || 0) * 3, e = Math.round(giro) + (o.risca && Math.abs(giro) > 1.4 ? Math.sign(giro) : 0) // derrapando, vira um pouco mais
    const passo = Math.max(-4, Math.min(4, e)), im0 = spriteCarro(o.look, passo, o.freio, o.dano, false, o.vel > 1500 ? (this.t * 24 | 0) & 1 : 0), im = o.fantasma ? palido(im0) : im0
    const pulo = o.y ? 0 : Math.sin(this.t * 42 + x) * (o.vel > 1500 ? 0.45 : 0)
    const X = Math.round(x - w / 2), Y = Math.round(y - h - sobe + pulo), some = Math.max(0, y - sobe - corte)
    g.imageSmoothingEnabled = w < CARRO_W * 0.85 // reduzido sem suavizar, o carro perde linhas do desenho
    if (some < h) g.drawImage(im, 0, 0, CARRO_W, CARRO_H * (1 - some / h), X, Y, Math.round(w), Math.round(h * (1 - some / h)))
    g.imageSmoothingEnabled = false
    const B = y - sobe
    if (o.freio && w > 14) { // a luz de freio ilumina em volta
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= 0.2; g.fillStyle = '#ff2a1a'
      for (const l of o.look.car === 'cometa' ? [0] : [-0.27, 0.27]) { g.beginPath(); g.ellipse(x + l * w, B - h * 0.27, w * 0.13, h * 0.15, 0, 0, 7); g.fill() } g.restore()
    }
    if ((o.nitro || o.estalo) && w > 8) this.fogo(o, passo, x, B, w, h)
    if (o.escudo) { g.save(); g.globalAlpha = 0.28 + Math.sin(this.t * 9) * 0.1; g.fillStyle = '#5cf0ff'; g.beginPath(); g.ellipse(x, B - h * 0.42, w * 0.52, h * 0.62, 0, 0, 7); g.fill(); g.globalAlpha = 0.9; g.strokeStyle = '#d8fbff'; g.lineWidth = 1; g.stroke(); g.restore() }
    if (o.pulso && w > 8) { g.strokeStyle = '#ffe45c'; g.lineWidth = 1; for (let i = 0; i < 3; i++) { g.beginPath(); let a = x + (Math.random() - 0.5) * w * 0.8, b = B - h; g.moveTo(a, b); for (let j = 0; j < 4; j++) { a += (Math.random() - 0.5) * w * 0.25; b += h * 0.28; g.lineTo(a, b) } g.stroke() } }
    if (o.emo && w > 8) { // emoji num balão, com um pulinho ao aparecer
      const q = Math.min(1, (performance.now() - o.emo.ini) / 180), t = Math.round(Math.max(14, Math.min(24, w * 0.34)) * (0.5 + q * 0.5 + Math.sin(q * Math.PI) * 0.25)), yb = Math.round(B - h - t * 0.72 - (o.nome && !o.eu && comNome && w > 13 ? 18 : 4))
      g.fillStyle = '#14121f'; g.beginPath(); g.arc(x, yb, t * 0.78 + 1, 0, 7); g.fill(); g.fillStyle = '#f4f1e4'; g.beginPath(); g.arc(x, yb, t * 0.78, 0, 7); g.fill()
      g.font = `${t}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000'; g.fillText(o.emo.e, Math.round(x), yb + Math.round(t * 0.08)); g.textBaseline = 'alphabetic'
    }
    if (o.eu) { this.euX = x; this.euY = B; this.euW = w }
    else if (o.nome && comNome && w > 13) {
      const t = Math.max(10, Math.min(20, Math.round((w / 5) / 10) * 10)); g.font = `${t}px "Jersey 10"`; g.textAlign = 'center'; if (o.fantasma) g.globalAlpha = Math.min(1, g.globalAlpha * 1.6) // o nome continua legível
      const y0 = Math.round(B - h - 3); g.fillStyle = '#14121f'; for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.fillText(o.nome, Math.round(x) + a, y0 + b)
      g.fillStyle = o.par ? '#ffc81f' : o.fantasma ? '#ffffff' : tom(o.look.c1, 0.55); g.fillText(o.nome, Math.round(x), y0)
    }
  }

  // Fogo do escapamento: labaredas que mudam a cada instante e clareiam o chão. Num estalo, só uma chama curta.
  fogo(o, passo, x, B, w, h) {
    const g = this.g, e = w / CARRO_W, forca = o.nitro ? 1 : 0.5, q = this.t * 22 | 0
    g.save(); g.globalCompositeOperation = 'lighter'; const al = g.globalAlpha; g.globalAlpha = al * (0.42 + Math.random() * 0.16) * forca
    g.translate(x, B + h * 0.04); g.scale(1, 0.32); const luz = g.createRadialGradient(0, 0, 0, 0, 0, w * 0.56); luz.addColorStop(0, '#ff8a2a'); luz.addColorStop(0.5, '#ff7a1a55'); luz.addColorStop(1, '#ff7a1a00'); g.fillStyle = luz; g.fillRect(-w * 0.56, -w * 0.56, w * 1.12, w * 1.12); g.restore()
    canos(o.look, passo).forEach(([cx, cy], i, l) => {
      const im = fogo((q + i * 2) % FOGO_N), k = e * (l.length > 2 ? 0.72 : l.length > 1 ? 0.9 : 1.15), lw = Math.max(2, FOGO_W * k), lh = FOGO_H * k * forca * (0.85 + Math.random() * 0.3)
      g.drawImage(im, Math.round(x - w / 2 + cx * e - lw / 2), Math.round(B - h + cy * e - 1), Math.round(lw), Math.round(lh))
    })
  }
  farol() {
    if (!this.euW) return
    const g = this.g, x = this.euX, y = this.euY - this.euW * 0.3
    g.save(); g.globalCompositeOperation = 'lighter'
    for (const e of [1, 0.62]) { g.fillStyle = 'rgba(255,238,170,.075)'; g.beginPath(); g.moveTo(x - this.euW * 0.42 * e, y); g.lineTo(this.W / 2 - this.W * 0.2 * e, this.hor + 10); g.lineTo(this.W / 2 + this.W * 0.2 * e, this.hor + 10); g.lineTo(x + this.euW * 0.42 * e, y); g.fill() }
    g.restore()
  }

  // ---- partículas em espaço de tela ----
  solta(tipo, n = 1) {
    if (this.euX === undefined || this.pts.length > 160) return
    const x = this.euX, y = this.euY, w = this.euW, r = Math.random
    for (let i = 0; i < n; i++) {
      const l = r() < 0.5 ? -1 : 1
      if (tipo === 'fumaca') this.pts.push({ x: x + l * w * 0.32, y: y - 3, vx: l * r() * 30, vy: -10 - r() * 20, t: 0.5, m: 0.5, r: 2 + r() * 4, cr: 14, c: '#d9dbe2' })
      if (tipo === 'terra') this.pts.push({ x: x + l * w * 0.32, y: y - 2, vx: l * r() * 60, vy: -40 - r() * 60, g: 220, t: 0.45, m: 0.45, r: 1 + r() * 2, c: tom(this.p.def.cor.chao[1], -0.2) })
      if (tipo === 'brasa') this.pts.push({ x: x + (r() - 0.5) * w * 0.5, y: y + 2, vx: l * r() * 50, vy: 20 + r() * 70, g: -60, t: 0.4, m: 0.4, r: 1 + r() * 2, c: ['#ffd23f', '#ff8a1f', '#e8391a'][(r() * 3) | 0] })
      if (tipo === 'faisca') this.pts.push({ x: x + l * w * 0.4 * r(), y: y - w * 0.2, vx: (r() - 0.5) * 220, vy: -60 - r() * 120, g: 380, t: 0.5, m: 0.5, r: 1, c: r() < 0.5 ? '#ffe45c' : '#ff9a3a' })
      if (tipo === 'lasca') this.pts.push({ x: x + (r() - 0.5) * w, y: y - w * 0.3, vx: (r() - 0.5) * 260, vy: -90 - r() * 150, g: 420, t: 0.9, m: 0.9, r: 2 + r() * 3, c: r() < 0.5 ? '#c99355' : '#7a4d22' })
      if (tipo === 'grana') this.pts.push({ x: x + (r() - 0.5) * w * 0.6, y: y - w * 0.3, vx: (r() - 0.5) * 120, vy: -90 - r() * 90, g: 260, t: 0.6, m: 0.6, r: 2, c: r() < 0.5 ? '#ffc81f' : '#ffeb8a' })
      if (tipo === 'confete') this.pts.push({ x: r() * this.W, y: -5, vx: (r() - 0.5) * 40, vy: 40 + r() * 60, t: 4, m: 4, r: 2, c: ['#e5282c', '#ffc81f', '#5cf0ff', '#6dff5c', '#ff4fd8'][(r() * 5) | 0] })
    }
  }
  particulas(v) {
    const g = this.g, dt = v.dt
    this.pts = this.pts.filter((q) => (q.t -= dt) > 0)
    for (const q of this.pts) { q.vy += (q.g || 0) * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += (q.cr || 0) * dt; g.globalAlpha = q.cr ? (q.t / q.m) * 0.55 : 1; g.fillStyle = q.c; const r = Math.round(q.r); if (q.cr) { g.beginPath(); g.arc(q.x, q.y, r, 0, 7); g.fill() } else g.fillRect(q.x | 0, q.y | 0, r, r) }
    g.globalAlpha = 1
  }
  tempo(v) {
    const g = this.g, { W, H, hor } = this, k = this.p.def.clima, p = v.vel / 12000, C = this.clima
    if (k === 'chuva') {
      g.strokeStyle = 'rgba(205,228,235,.55)'; g.lineWidth = 1; g.beginPath()
      for (let i = 0; i < 70; i++) { const x = Math.random() * W, y = Math.random() * H, d = (x - W / 2) / W; g.moveTo(x, y); g.lineTo(x + d * 22 * p + 1, y + 10 + 8 * p) } g.stroke()
      g.fillStyle = 'rgba(205,228,235,.5)'; for (let i = 0; i < 26; i++) g.fillRect(Math.random() * W, hor + Math.random() * (H - hor), 2, 1)
    } else if (k === 'neve' || k === 'cinzas') {
      while (C.length < 80) C.push([Math.random(), Math.random(), 0.4 + Math.random()])
      C.forEach((f, i) => { const d = f[0] - 0.5; f[1] += v.dt * (0.16 + p * 0.5) * f[2]; f[0] += v.dt * (d * p * 1.4 * f[2] + 0.03); if (f[1] > 1 || f[0] < 0 || f[0] > 1) { f[0] = Math.random(); f[1] = Math.random() * 0.4 } g.fillStyle = k === 'neve' ? '#fff' : i % 3 ? '#ff8a3a' : '#5a4448'; const s = f[2] > 1 ? 2 : 1; g.fillRect((f[0] * W) | 0, (f[1] * H) | 0, s, s) })
    }
    if (v.nitro) { // riscos de velocidade
      g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1; g.beginPath()
      for (let i = 0; i < 16; i++) { const a = Math.random() * 6.283, r = W * (0.36 + Math.random() * 0.2); const x = W / 2 + Math.cos(a) * r, y = hor + Math.sin(a) * r * 0.7; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 26, y + Math.sin(a) * 18) } g.stroke()
    }
  }
}
