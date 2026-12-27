// Toda a arte do jogo é desenhada por código e depois "pixelizada":
// cor em 15 bits (como nos consoles 16-bit), sem meia transparência e com contorno escuro.
import { rng } from './tracks.js'
import { CENA_MUNDO, FUNDO_MUNDO } from './mundo.js'

const ESC = '#14121f'
export function tela(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c }
export function tom(hex, f) { // f<0 escurece, f>0 clareia
  const n = parseInt(hex.slice(1), 16), a = f < 0 ? 0 : 255, k = Math.abs(f)
  const m = (v) => Math.round(v + (a - v) * k)
  return '#' + ((1 << 24) | (m(n >> 16) << 16) | (m((n >> 8) & 255) << 8) | m(n & 255)).toString(16).slice(1)
}
function pixel(c, contorno = true) {
  const g = c.getContext('2d'), { width: w, height: h } = c, im = g.getImageData(0, 0, w, h), d = im.data
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 120) { d[i + 3] = 0; continue }
    d[i + 3] = 255
    for (let k = 0; k < 3; k++) d[i + k] = Math.min(255, Math.round(d[i + k] / 8.226) * 8.226)
  }
  if (contorno) {
    const a = new Uint8Array(w * h)
    for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] ? 1 : 0
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x
      if (a[i]) continue
      if ((x && a[i - 1]) || (x < w - 1 && a[i + 1]) || (y && a[i - w]) || (y < h - 1 && a[i + w])) { d[i * 4] = 20; d[i * 4 + 1] = 18; d[i * 4 + 2] = 31; d[i * 4 + 3] = 255 }
    }
  }
  g.putImageData(im, 0, 0)
  return c
}
export const faz = (w, h, fn, cont) => { const c = tela(w, h), g = c.getContext('2d'); fn(g, w, h); return pixel(c, cont) }
export const pol = (g, cor, ...p) => { g.fillStyle = cor; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill() }
export const ret = (g, cor, x, y, w, h) => { g.fillStyle = cor; g.fillRect(x, y, w, h) }
export const bola = (g, cor, x, y, rx, ry = rx) => { g.fillStyle = cor; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill() }

// ---------- Carros (vistos de trás; de frente só no retrovisor) ----------
const FORMA = {
  cobra:   { b: 45, alt: 21, tb: 32, tt: 24, th: 17, luz: 'redonda', esc: 2, pw: 12, ph: 19 },
  faisca:  { b: 45, alt: 20, tb: 36, tt: 28, th: 16, luz: 'alta', esc: 1, pw: 13, ph: 18, teto: 1 },
  trovao:  { b: 47, alt: 24, tb: 35, tt: 27, th: 15, luz: 'barra', esc: 2, pw: 14, ph: 20 },
  vespa:   { b: 48, alt: 18, tb: 28, tt: 18, th: 15, luz: 'fina', esc: 3, pw: 14, ph: 20 },
  jamanta: { b: 49, alt: 24, tb: 36, tt: 30, th: 15, luz: 'alta', esc: 1, pw: 15, ph: 22, vao: 5 },
  cometa:  { b: 25, alt: 17, tb: 11, tt: 7, th: 13, luz: 'f1', esc: 1, pw: 17, ph: 25, f1: 1 },
  perua:   { b: 46, alt: 20, tb: 42, tt: 36, th: 20, luz: 'alta', esc: 2, pw: 13, ph: 18, teto: 1 },
  ronin:   { b: 44, alt: 20, tb: 31, tt: 22, th: 18, luz: 'quatro', esc: 1, pw: 13, ph: 19 },
}
// no visual clássico, cada carro novo usa a forma em pixel mais parecida
const PARECE = { miata: 'ronin', ferrari: 'vespa', lambo: 'vespa', mclaren: 'vespa', porsche: 'vespa', supra: 'ronin', skyline: 'ronin', bmw: 'cobra', civic93: 'faisca', uno: 'faisca', fusca: 'faisca', mustang: 'trovao' }, forma = (c) => FORMA[c] || FORMA[PARECE[c] || 'cobra']
export const CARRO_W = 124, CARRO_H = 78
const ESCAPE = { 1: [20], 2: [-22, 22], 3: [-6, 0, 6] }
// Onde sai o fogo: posição dos canos no desenho do carro naquela inclinação.
export function canos(look, passo) {
  const F = forma(look.car), e = passo / 3
  return (F.f1 ? [0] : ESCAPE[F.esc]).map((x) => [CARRO_W / 2 - e * 5 + x, CARRO_H - 3 - (F.vao || 3) - (F.f1 ? 2 : 0) - e * x * 0.052])
}
// Labareda em 6 quadros: azul na boca do cano, branca no miolo e laranja na ponta.
export const FOGO_W = 22, FOGO_H = 34, FOGO_N = 6
const fogos = []
export function fogo(q) {
  return fogos[q] ||= faz(FOGO_W, FOGO_H, (g) => {
    const comp = [30, 24, 33, 27, 31, 22][q], fase = q * 2.1
    for (const [cor, k, c] of [['#e8391a', 1, 1], ['#ff8a1f', 0.8, 0.86], ['#ffd23f', 0.56, 0.68], ['#fffbe0', 0.32, 0.46]]) for (let y = 0; y < comp * c; y++) {
      const p = y / (comp * c), larg = 9 * k * Math.sin(Math.PI * Math.min(1, 0.22 + p * 0.78)) ** 0.8 * (1 - p * 0.35), x = FOGO_W / 2 + Math.sin(y * 0.38 + fase) * p * 3.2
      ret(g, cor, Math.round(x - larg), y, Math.max(1, Math.round(larg * 2)), 1)
    }
    for (let y = 0; y < 5; y++) ret(g, y < 3 ? '#4fb4ff' : '#a8e0ff', FOGO_W / 2 - 3, y, 6, 1)
    if (q & 1) { ret(g, '#ff8a1f', 4 + q, comp, 2, 2); ret(g, '#ffd23f', 15 - q, Math.min(31, comp + 2), 1, 2) } // línguas que se soltam
  }, false)
}

// números da placa em traços retos, para não borrar em nenhum tamanho
const TRACO = [0x77, 0x24, 0x5d, 0x6d, 0x2e, 0x6b, 0x7b, 0x25, 0x7f, 0x6f]
function algarismo(g, n, x, y) {
  if (n === 7) ret(g, '#1b1a28', x, y, 2, 1);
  [[1, 0, 3, 1], [0, 0, 1, 4], [4, 0, 1, 4], [1, 3, 3, 1], [0, 3, 1, 4], [4, 3, 1, 4], [1, 6, 3, 1]].forEach((r, i) => { if (TRACO[n] >> i & 1) ret(g, '#1b1a28', x + r[0], y + r[1], r[2], r[3]) })
}

// esterco: de -1 a 1 (um pouco mais quando derrapa); dano: 0 (inteiro) a 3 (acabado)
function carro(v, esterco, freio, frente, dano = 0, roda = 0) {
  const F = forma(v.car), c = tela(CARRO_W, CARRO_H)
  let g = c.getContext('2d')
  const chao = CARRO_H - 3, vao = F.vao || 3, e = esterco, d = Math.sign(e), a = Math.abs(e)
  const tomba = (x) => Math.round(-e * (x - cx) * 0.052) - (freio && !frente ? 1 : 0) // a carroceria deita para fora da curva e a traseira levanta na freada
  // Virando: a traseira inteira (com rodas) vai para um lado, a lateral aparece do outro
  // e a cabine, que fica mais à frente, desloca um pouco para dentro da curva.
  const cx = Math.round(CARRO_W / 2 - e * 5), cab = chao - vao - F.alt
  let rigido = false
  const X = (x, y) => cx + x + (rigido ? 0 : e * Math.max(0, cab - y) * 0.2)
  const P = (cor, ...p) => { const q = []; for (let i = 0; i < p.length; i += 2) q.push(X(p[i], p[i + 1]), p[i + 1]); pol(g, cor, ...q) }
  const { c1, c2 } = v, claro = tom(c1, 0.38), esc = tom(c1, -0.32), esc2 = tom(c1, -0.58)
  const baixo = chao - vao, topo = baixo - F.alt, teto = topo - F.th, b = F.b
  // roda da frente e lateral, só do lado que a curva mostra
  if (e || F.f1) for (const l of F.f1 ? [-1, 1] : [d]) {
    const w = F.f1 ? 13 : 9, x = Math.round(F.f1 ? l * 38 + e * 9 : d * (b - 4 + a * 9)), h = F.ph * 0.8
    ret(g, '#101017', cx + x - (w >> 1), chao - 5 - h, w, h); ret(g, '#2a2a35', cx + x - (w >> 1) + 1, chao - 5 - h, w - 2, 2)
  }
  if (e && !F.f1) {
    g.save(); g.translate(0, tomba(cx + d * b))
    pol(g, esc, cx + d * (b - 9), topo, cx + d * (b + a * 5), topo + 2, cx + d * (b + a * 10), topo + 6, cx + d * (b + a * 10), baixo - 9, cx + d * (b - 5), baixo - 1)
    pol(g, esc2, cx + d * (b - 2), baixo - 8, cx + d * (b + a * 10), baixo - 13, cx + d * (b + a * 10), baixo - 9, cx + d * (b - 5), baixo - 1)
    ret(g, '#101017', Math.round(cx + d * (b - 3 + a * 9)) - 4, chao - 5 - F.ph * 0.62, 8, F.ph * 0.62)
    P(esc2, d * (F.tt - 2), teto, d * (F.tt + a * 5), teto + 2, d * (F.tb + a * 9), topo + 2, d * (F.tb - 2), topo + 2)
    P('#16223a', d * F.tt, teto + 4, d * (F.tt + a * 4), teto + 5, d * (F.tb + a * 6), topo - 1, d * F.tb, topo - 1)
    g.restore()
  }
  // pneus
  for (const l of [-1, 1]) {
    const x = l * (b - (F.f1 ? -14 : F.pw / 2 - 1)) - F.pw / 2
    ret(g, '#191922', cx + x, chao - F.ph, F.pw, F.ph)
    ret(g, '#3d3d4b', cx + x + 2, chao - F.ph, F.pw - 4, 2)
    for (let y = chao - F.ph + 3 + roda * 2; y < chao; y += 4) { ret(g, '#07070c', cx + x, y, F.pw, 1); ret(g, '#2b2b36', cx + x + 1, y + 1, F.pw - 2, 1) } // a banda de rodagem gira
    ret(g, '#07070c', Math.round(cx + x + F.pw / 2) - 1, chao - F.ph + 2, 2, F.ph - 2)
  }
  // daqui em diante é a carroceria: vai numa camada à parte, que se inclina por cima das rodas
  const corpoTela = tela(CARRO_W, CARRO_H); g = corpoTela.getContext('2d')
  if (F.f1) {
    ret(g, '#3b3b47', cx - 38, chao - 13, 76, 3)
    P(esc2, -b, baixo, -b + 3, topo + 4, b - 3, topo + 4, b, baixo)
    P(c1, -b + 3, baixo - 4, -b + 6, topo, b - 6, topo, b - 3, baixo - 4)
    P(claro, -b + 6, topo + 2, -b + 7, topo, b - 7, topo, b - 6, topo + 2)
    P(esc, b - 14, baixo - 4, b - 11, topo + 3, b - 6, topo, b - 3, baixo - 4); P(esc, -b + 3, baixo - 4, -b + 6, topo + 5, -b + 9, topo + 3, -b + 8, baixo - 4)
    P(c1, -11, topo, -7, teto, 7, teto, 11, topo); P(claro, -9, topo, -6, teto, -4, teto, -6, topo); P(esc, 6, topo, 4, teto, 7, teto, 11, topo)
    P(c2, -4, topo + 9, -3, teto, 3, teto, 4, topo + 9)
    bola(g, '#f2f2f2', X(0, teto - 2), teto - 2, 6, 5); P('#1b2a45', -6, teto - 1, -6, teto - 4, 6, teto - 4, 6, teto - 1); P('#fff', -3, teto - 5, -2, teto - 6, 2, teto - 6, 1, teto - 5)
    P('#1c1c26', -16, baixo, -13, baixo - 4, 13, baixo - 4, 16, baixo); for (const x of [-9, -3, 3, 9]) P('#4a4a58', x, baixo, x, baixo - 4, x + 1, baixo - 4, x + 1, baixo)
    P(esc2, -46, teto + 7, -46, teto - 9, -43, teto - 9, -43, teto + 7); P(esc2, 43, teto + 7, 43, teto - 9, 46, teto - 9, 46, teto + 7)
    P(c2, -44, teto - 3, -44, teto - 9, 44, teto - 9, 44, teto - 3); P(tom(c2, -0.3), -44, teto - 3, -44, teto - 5, 44, teto - 5, 44, teto - 3); P(tom(c2, 0.45), -43, teto - 8, -43, teto - 9, 43, teto - 9, 43, teto - 8)
    P(freio ? '#ff5040' : '#8e1a1a', -5, baixo - 4, -5, baixo - 11, 5, baixo - 11, 5, baixo - 4)
    bola(g, '#e4e7ef', cx, baixo - 2, 4, 3); bola(g, '#14121f', cx, baixo - 2, 2.4, 1.7)
    if (dano) amassar(g, P, F, dano, { b, topo, baixo, teto, esc2, claro })
  } else {
    // teto e vidro
    P(esc, -F.tb, topo + 1, -F.tt, teto, F.tt, teto, F.tb, topo + 1)
    P(c1, -F.tt - 1, teto + 3, -F.tt, teto, F.tt, teto, F.tt + 1, teto + 3)
    P(claro, -F.tt + 2, teto + 1, -F.tt + 2, teto, F.tt - 2, teto, F.tt - 2, teto + 1)
    for (const l of [-1, 1]) { P(esc2, l * (F.tt + 4), teto + F.th * 0.55 + 5, l * (F.tt + 4), teto + F.th * 0.55, l * (F.tb + 7), teto + F.th * 0.55, l * (F.tb + 7), teto + F.th * 0.55 + 5); P(claro, l * (F.tt + 4), teto + F.th * 0.55 + 1, l * (F.tt + 4), teto + F.th * 0.55, l * (F.tb + 7), teto + F.th * 0.55, l * (F.tb + 7), teto + F.th * 0.55 + 1) } // retrovisores
    const vy1 = v.car === 'perua' ? teto + 14 : topo - 1
    P('#16223a', -F.tb + 5, vy1, -F.tt + 3, teto + 4, F.tt - 3, teto + 4, F.tb - 5, vy1)
    P('#22375a', -F.tb + 7, vy1, -F.tb + 9, vy1 - 4, F.tb - 9, vy1 - 4, F.tb - 7, vy1) // o céu refletido embaixo do vidro
    if (!frente) for (const [x, cor] of [[-9, c2], [10, null]]) { bola(g, '#0b1120', X(x, vy1 - 1), vy1, 5, 5); if (cor) { bola(g, cor, X(x, vy1 - 4), vy1 - 5, 4, 4); P('#0b1120', x - 4, vy1 - 3, x - 4, vy1 - 4, x + 4, vy1 - 4, x + 4, vy1 - 3) } } // bancos e o capacete do piloto
    g.save(); g.globalAlpha = 0.62; P('#7fb4e0', -F.tb + 10, vy1, -F.tt + 7, teto + 4, -F.tt + 13, teto + 4, -F.tb + 18, vy1); P('#7fb4e0', -F.tb + 21, vy1, -F.tt + 16, teto + 4, -F.tt + 18, teto + 4, -F.tb + 24, vy1); P('#4d79a8', F.tt - 12, teto + 4, F.tt - 8, teto + 4, F.tb - 12, vy1, F.tb - 18, vy1); g.restore()
    // carroceria
    const corpo = [-b + 4, baixo, -b, baixo - F.alt * 0.42, -b + 3, topo + 4, -b + 8, topo, b - 8, topo, b - 3, topo + 4, b, baixo - F.alt * 0.42, b - 4, baixo]
    P(c1, ...corpo)
    // pintura, recortada na lataria
    g.save(); g.beginPath()
    for (let i = 0; i < corpo.length; i += 2) g.lineTo(X(corpo[i], corpo[i + 1]), corpo[i + 1])
    g.closePath(); g.clip()
    if (v.pint === 'faixa') P(c2, -7, baixo, -6, topo - 1, 6, topo - 1, 7, baixo)
    if (v.pint === 'dupla') { P(c2, -12, baixo, -11, topo - 1, -4, topo - 1, -4, baixo); P(c2, 4, baixo, 4, topo - 1, 11, topo - 1, 12, baixo) }
    if (v.pint === 'meio') P(c2, -b, baixo, -b, topo + F.alt * 0.5, b, topo + F.alt * 0.5, b, baixo)
    if (v.pint === 'chama') for (const l of [-1, 1]) for (let i = 0; i < 4; i++) P(c2, l * b, topo + 3 + i * 5, l * (b - 21 + i * 3), topo + 5 + i * 5, l * b, topo + 8 + i * 5)
    if (v.pint === 'xadrez') for (let i = -8; i < 8; i++) for (let j = 0; j < 3; j++) if ((i + j) & 1) P(c2, i * 6, topo + j * 4 + 4, i * 6, topo + j * 4, i * 6 + 6, topo + j * 4, i * 6 + 6, topo + j * 4 + 4)
    P(claro, -b, topo + 2, -b, topo, b, topo, b, topo + 2)
    g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(0, topo + 2, CARRO_W, Math.round(F.alt * 0.16)) // luz do céu por cima
    g.fillStyle = 'rgba(10,8,25,.2)'; g.fillRect(0, Math.round(baixo - F.alt * 0.52), CARRO_W, F.alt)
    g.fillStyle = 'rgba(10,8,25,.3)'; g.fillRect(0, Math.round(baixo - F.alt * 0.36), CARRO_W, F.alt)
    g.fillStyle = 'rgba(255,255,255,.32)'; g.fillRect(0, Math.round(baixo - F.alt * 0.52) - 1, CARRO_W, 1) // vinco
    for (const l of [-1, 1]) { g.globalAlpha = 0.35; P(l < 0 ? '#ffffff' : '#0a0819', l * b, baixo, l * b, topo, l * (b - 3), topo, l * (b - 4), baixo); g.globalAlpha = 1 }
    g.restore()
    if (v.pint === 'faixa') P(c2, -5, teto + 3, -4, teto, 4, teto, 5, teto + 3)
    if (v.pint === 'dupla') { P(c2, -9, teto + 3, -9, teto, -3, teto, -3, teto + 3); P(c2, 3, teto + 3, 3, teto, 9, teto, 9, teto + 3) }
    // para-choque
    P('#23232e', -b + 7, baixo, -b + 5, baixo - 5, b - 5, baixo - 5, b - 7, baixo); P('#454555', -b + 6, baixo - 4, -b + 5, baixo - 5, b - 5, baixo - 5, b - 6, baixo - 4)
    if (!frente) for (const l of [-1, 1]) P('#d8342c', l * (b - 15), baixo - 1, l * (b - 15), baixo - 3, l * (b - 8), baixo - 3, l * (b - 8), baixo - 1) // olho de gato
    for (let i = -2; i <= 2; i++) P('#0e0e15', i * 8 - 1, baixo, i * 8 - 1, baixo - 4, i * 8 + 1, baixo - 4, i * 8 + 1, baixo)
    // lanternas
    const l1 = frente ? '#ffe9a0' : freio ? '#ff4a38' : '#a81c20', l2 = frente ? '#ffffff' : freio ? '#ffd9c2' : '#e8463c', ly = topo + 5
    for (const l of [-1, 1]) {
      const R = (cor, x0, y0, w, h) => P(cor, l * x0, y0 + h, l * x0, y0, l * (x0 + w), y0, l * (x0 + w), y0 + h)
      if (F.luz === 'redonda') for (const k of [0, 11]) { bola(g, '#1b1420', X(l * (b - 10 - k), ly + 3), ly + 3, 5); bola(g, l1, X(l * (b - 10 - k), ly + 3), ly + 3, 4); bola(g, l2, X(l * (b - 10 - k), ly + 2), ly + 2, 1.6) }
      if (F.luz === 'quatro') for (const k of [0, 9]) { R('#1b1420', b - 13 - k, ly - 1, 8, 8); R(l1, b - 12 - k, ly, 6, 6); R(l2, b - 11 - k, ly + 1, 3, 2) }
      if (F.luz === 'alta') { R('#1b1420', b - 11, ly - 1, 8, 14); R(l1, b - 10, ly, 6, 8); R(l2, b - 9, ly + 1, 3, 3); R('#ffb63d', b - 10, ly + 8, 6, 3) }
      if (F.luz === 'fina') { R('#1b1420', b - 26, ly - 1, 22, 5); R(l1, b - 25, ly, 20, 3); R(l2, b - 22, ly, 10, 1) }
      if (F.luz === 'barra') { R('#1b1420', 13, ly - 1, b - 17, 8); for (let k = 0; k < 3; k++) { R(l1, 14 + k * 10, ly, 8, 6); R(l2, 15 + k * 10, ly + 1, 5, 2) } }
    }
    if (dano) amassar(g, P, F, dano, { b, topo, baixo, teto, esc2, claro })
    // placa com o número
    if (!frente) ret(g, '#f4f1e4', X(-10, baixo - 10) | 0, baixo - 12, 20, 9)
    if (!frente) [...String(v.num).padStart(2, '0')].forEach((n, i) => algarismo(g, +n, (X(-10, baixo) | 0) + 4 + i * 7, baixo - 11))
    // escapamentos
    const es = ESCAPE[F.esc]
    if (frente) for (let y = 0; y < 3; y++) P('#0e0e15', -15, baixo - 14 + y * 3, -15, baixo - 16 + y * 3, 15, baixo - 16 + y * 3, 15, baixo - 14 + y * 3) // grade
    else for (const x of es) { bola(g, '#8d92a3', cx + x, baixo - 0.5, 4.2, 3.6); bola(g, '#eceff6', cx + x, baixo - 1, 3.6, 3); bola(g, '#14121f', cx + x, baixo - 0.6, 2.4, 1.9) }
    // aerofólio (peça rígida; nos carros altos vai em cima do teto, para não tampar o vidro)
    rigido = true
    const alto = F.teto
    if (dano > 2 && !frente) { g.save(); g.translate(cx, topo); g.rotate(0.1); g.translate(-cx, -topo) } // asa torta
    if (v.asa === 'baixo') { P(esc2, -b + 9, topo + 1, -b + 7, topo - 4, b - 7, topo - 4, b - 9, topo + 1); P(c1, -b + 7, topo - 2, -b + 6, topo - 5, b - 6, topo - 5, b - 7, topo - 2); P(claro, -b + 7, topo - 4, -b + 6, topo - 5, b - 6, topo - 5, b - 7, topo - 4) }
    if (v.asa === 'gt' && alto) {
      const d = e * F.th * 0.2, m = F.tt + 3, y = teto - 4, A = (cor, x0, y0, w, h) => ret(g, cor, Math.round(cx + d + x0), y0, w, h)
      A('#1c1c26', -16, y, 4, 6); A('#1c1c26', 12, y, 4, 6); A(tom(c2, -0.35), -m, y, m * 2, 3); A(c2, -m, y - 3, m * 2, 3); A(tom(c2, 0.45), -m, y - 3, m * 2, 1); A(esc2, -m - 2, y - 5, 3, 10); A(esc2, m - 1, y - 5, 3, 10)
    }
    if (v.asa === 'gt' && !alto) {
      const y = Math.min(topo - 11, teto + 6)
      P('#1c1c26', -22, topo + 1, -22, y, -18, y, -18, topo + 1); P('#1c1c26', 18, topo + 1, 18, y, 22, y, 22, topo + 1)
      P(tom(c2, -0.35), -b + 2, y + 3, -b + 2, y - 1, b - 2, y - 1, b - 2, y + 3); P(c2, -b + 2, y, -b + 2, y - 3, b - 2, y - 3, b - 2, y); P(tom(c2, 0.45), -b + 3, y - 2, -b + 3, y - 3, b - 3, y - 3, b - 3, y - 2)
      P(esc2, -b, y + 6, -b, y - 6, -b + 3, y - 6, -b + 3, y + 6); P(esc2, b - 3, y + 6, b - 3, y - 6, b, y - 6, b, y + 6)
    }
  }
  if (!F.f1 && dano > 2 && !frente) g.restore()
  // inclina em degraus de 1 ponto, para o desenho continuar nítido
  const base = c.getContext('2d')
  for (let x = 0, x1; x < CARRO_W; x = x1) { const y = tomba(x); for (x1 = x + 1; x1 < CARRO_W && tomba(x1) === y;) x1++; base.drawImage(corpoTela, x, 0, x1 - x, CARRO_H, x, y, x1 - x, CARRO_H) }
  return pixel(c)
}
// Batidas: 1 = riscos e canto amassado, 2 = lanterna quebrada e vidro trincado, 3 = lata aberta e para-choque pendurado
function amassar(g, P, F, dano, { b, topo, baixo, teto, esc2, claro }) {
  const preto = '#14121f', lata = '#8d8f9c', meio = (topo + baixo) / 2
  P(esc2, -b, topo + 3, -b + 9, topo, -b + 6, topo + 6, -b + 10, meio + 1, -b, meio + 3); P(claro, -b + 6, topo + 6, -b + 10, meio + 1, -b + 8, meio + 1, -b + 5, topo + 6)
  for (const [x, y, n] of F.f1 ? [[-14, 5, 9]] : [[-27, 3, 12], [-24, 6, 8]]) P(lata, x, topo + y + 1, x, topo + y, x + n, topo + y - 1, x + n, topo + y)
  if (dano < 2) return
  P(preto, b - 14, topo + 3, b - 3, topo + 3, b - 2, topo + 12, b - 9, topo + 10, b - 13, topo + 12); P('#e8463c', b - 12, topo + 5, b - 9, topo + 4, b - 11, topo + 8); P(lata, b - 6, topo + 9, b - 3, topo + 6, b - 4, topo + 10)
  if (!F.f1) for (const [x0, y0, x1, y1] of [[4, 5, 12, 11], [12, 11, 8, 15], [12, 11, 19, 9], [4, 5, 0, 10]]) P('#dfe9f5', x0, teto + y0, x0 + 1, teto + y0, x1 + 1, teto + Math.min(y1, F.th - 2), x1, teto + Math.min(y1, F.th - 2))
  if (dano < 3) return
  P(preto, -b + 1, meio, -b + 13, meio - 3, -b + 10, meio + 3, -b + 15, baixo - 5, -b + 3, baixo - 4); P(lata, -b + 4, meio + 1, -b + 10, meio - 1, -b + 8, meio + 3)
  if (F.f1) return
  P(preto, b * 0.2, topo + 1, b * 0.55, topo + 1, b * 0.45, topo + 4, b * 0.35, topo + 3)
  P('#23232e', 8, baixo - 4, b - 5, baixo - 1, b - 8, baixo + 3, 8, baixo) // para-choque caindo de um lado
}
const cacheCarro = new Map()
// Um desenho por posição, feito só quando aparece. passo: de -4 a 4 (3 = curva cheia, 4 = derrapando)
export function spriteCarro(v, passo = 0, freio = 0, dano = 0, frente = false, roda = 0) {
  const k = [v.car, v.c1, v.c2, v.pint, v.asa, v.num, passo, freio ? 1 : 0, dano, frente ? 1 : 0, roda].join()
  let s = cacheCarro.get(k)
  if (!s) { if (cacheCarro.size > 800) cacheCarro.clear(); cacheCarro.set(k, s = carro(v, passo / 3, freio, frente, dano, roda)) }
  return s
}

// ---------- Objetos da pista ----------
const FAZ = {
  grana: [34, 26, 380, (g) => { for (const [x, y] of [[10, 20], [23, 20], [16, 12]]) { bola(g, '#a86a10', x, y + 1, 9, 5); bola(g, '#ffc81f', x, y - 1, 9, 5); bola(g, '#ffeb8a', x - 1, y - 2, 6, 3); ret(g, '#c98712', x - 1, y - 4, 2, 5) } }],
  saco: [40, 42, 420, (g) => { bola(g, '#8a5a24', 20, 28, 17, 13); bola(g, '#c78b3f', 19, 26, 15, 12); pol(g, '#c78b3f', 13, 16, 9, 5, 20, 9, 31, 5, 27, 16); ret(g, '#6b3f14', 13, 14, 14, 3); g.fillStyle = '#1f6b2f'; g.font = '24px "Jersey 10"'; g.textAlign = 'center'; g.fillText('$', 20, 35) }],
  nitro: [26, 44, 300, (g) => { ret(g, '#1a57c4', 5, 12, 16, 30); ret(g, '#4f9dff', 7, 12, 4, 30); ret(g, '#0d357f', 18, 12, 3, 30); ret(g, '#ffc81f', 5, 21, 16, 9); ret(g, '#dfe4ee', 9, 6, 8, 6); ret(g, '#8b93a7', 6, 3, 14, 4); pol(g, '#e5282c', 14, 21, 9, 27, 13, 27, 11, 31, 18, 25, 14, 25, 16, 21) }],
  chave: [40, 36, 360, (g) => { ret(g, '#c92a2a', 3, 14, 34, 20); ret(g, '#ff6257', 3, 14, 34, 4); ret(g, '#7d1414', 3, 30, 34, 4); g.strokeStyle = '#d6d9e2'; g.lineWidth = 3; g.strokeRect(13, 7, 14, 8); ret(g, '#fff', 17, 19, 6, 12); ret(g, '#fff', 14, 22, 12, 6) }],
  caixa: [40, 40, 400, (g) => { ret(g, '#6a35d6', 3, 5, 34, 32); ret(g, '#a678ff', 3, 5, 34, 4); ret(g, '#a678ff', 3, 5, 4, 32); ret(g, '#3d1a8f', 33, 5, 4, 32); ret(g, '#3d1a8f', 3, 33, 34, 4); g.fillStyle = '#ffe45c'; g.font = '36px "Jersey 10"'; g.textAlign = 'center'; g.fillText('?', 20, 32) }],
  palete: [60, 40, 520, (g) => { for (let k = 0; k < 3; k++) { const y = 4 + k * 12; ret(g, '#c99355', 2, y, 56, 4); ret(g, '#e8b978', 2, y, 56, 1); ret(g, '#7a4d22', 4, y + 4, 9, 6); ret(g, '#7a4d22', 26, y + 4, 9, 6); ret(g, '#7a4d22', 47, y + 4, 9, 6); ret(g, '#4e2f12', 13, y + 4, 13, 5); ret(g, '#4e2f12', 35, y + 4, 12, 5); ret(g, '#a87539', 2, y + 9, 56, 3) } }],
}
// ---------- Cenário: [w, h, largura no mundo, desenho] ----------
const placaTxt = [['TURBO COLA', '#e5282c', '#fff'], ['PNEUS JACARÉ', '#1f7a3d', '#ffe45c'], ['RÁDIO 88', '#2a2fa8', '#5cf0ff']]
const arvoreCopa = (g, x, y, r, a, b, c) => { bola(g, c, x, y + 3, r, r * 0.8); bola(g, b, x, y, r, r * 0.8); bola(g, a, x - r * 0.25, y - r * 0.28, r * 0.62, r * 0.42) }
const pinheiro = (g, neve) => { ret(g, '#5a3a1e', 27, 78, 7, 16); for (let i = 0; i < 4; i++) { const y = 8 + i * 18, w = 12 + i * 6; pol(g, '#1d5231', 30, y - 6, 30 - w, y + 24, 30 + w, y + 24); pol(g, '#2f7a45', 30, y - 6, 30 - w, y + 24, 30, y + 20); if (neve) pol(g, '#f4faff', 30, y - 6, 30 - w * 0.62, y + 13, 24, y + 9, 30, y + 14, 38, y + 9, 30 + w * 0.6, y + 13) } }
const pedra = (g, a, b, c) => { pol(g, b, 2, 38, 8, 16, 22, 5, 40, 9, 54, 24, 58, 38); pol(g, a, 8, 16, 22, 5, 30, 14, 18, 26, 6, 30); pol(g, c, 40, 9, 54, 24, 58, 38, 38, 38, 32, 22) }
const predio = (cor, luz, letreiro) => (g, w, h) => { ret(g, cor, 4, 8, w - 8, h - 8); ret(g, tom(cor, 0.2), 4, 8, 5, h - 8); ret(g, tom(cor, -0.35), w - 14, 8, 10, h - 8); const R = rng(cor.length * 91 + w + luz.length + parseInt(cor.slice(1), 16)); for (let y = 16; y < h - 10; y += 9) for (let x = 13; x < w - 18; x += 9) ret(g, R() < 0.55 ? luz : tom(cor, -0.45), x, y, 5, 5); ret(g, letreiro, 10, h - 26, w - 26, 9); ret(g, '#fff', 13, h - 23, w - 32, 2) }

const CENA = {
  palmeira: [84, 116, 1500, (g) => { for (let i = 0; i < 14; i++) ret(g, i & 1 ? '#8a6234' : '#a67a45', 40 + Math.sin(i / 5) * 6, 114 - i * 6, 7, 6); for (const [dx, dy] of [[-36, 8], [-32, -14], [-12, -26], [16, -26], [34, -12], [38, 10], [-20, 20], [22, 22]]) { pol(g, '#1d7a3a', 45, 32, 45 + dx * 0.5, 22 + dy * 0.7, 43 + dx, 34 + dy, 45 + dx * 0.55, 36 + dy * 0.7); pol(g, '#46b552', 45, 31, 45 + dx * 0.5, 22 + dy * 0.7, 43 + dx, 34 + dy) } bola(g, '#7a4a1e', 42, 36, 4); bola(g, '#7a4a1e', 49, 37, 4) }],
  guardasol: [60, 52, 800, (g, w, h, v) => { ret(g, '#e9e3d2', 29, 18, 3, 32); const c = ['#e5282c', '#ffc81f', '#2a7de1'][v]; pol(g, c, 3, 24, 14, 9, 30, 3, 46, 9, 57, 24); pol(g, '#fff', 14, 24, 21, 7, 30, 3, 25, 24); pol(g, '#fff', 35, 24, 30, 3, 40, 7, 46, 24) }],
  quiosque: [90, 70, 1500, (g) => { ret(g, '#c98a4b', 12, 34, 66, 34); ret(g, '#3a2413', 20, 38, 50, 14); ret(g, '#f0d8a0', 12, 52, 66, 4); pol(g, '#d9b25c', 2, 36, 45, 4, 88, 36); pol(g, '#b98f3c', 45, 4, 88, 36, 60, 36) }],
  pinheiro: [60, 96, 1050, (g) => pinheiro(g)], pinheironeve: [60, 96, 1050, (g) => pinheiro(g, 1)],
  pedra: [60, 40, 700, (g) => pedra(g, '#a8917c', '#7d6858', '#54453b')], pedraneve: [60, 40, 700, (g) => { pedra(g, '#aab6c4', '#8492a2', '#5b6878'); pol(g, '#fff', 8, 16, 22, 5, 40, 9, 48, 17, 34, 14, 24, 19) }],
  casa: [100, 84, 1700, (g, w, h, v) => { const c = ['#e8d5b0', '#c96f4a', '#dfe6ea'][v]; ret(g, c, 12, 40, 76, 42); ret(g, tom(c, -0.25), 66, 40, 22, 42); pol(g, '#7a2f26', 4, 42, 28, 10, 74, 10, 96, 42); pol(g, '#a3483a', 4, 42, 28, 10, 40, 10, 22, 42); ret(g, '#5a3a22', 42, 56, 14, 26); ret(g, '#ffe28a', 20, 52, 14, 12); ret(g, '#ffe28a', 69, 52, 12, 12); ret(g, '#5d4a42', 66, 4, 9, 14) }],
  cacto: [50, 80, 750, (g) => { const b = (x, y, w, h) => { ret(g, '#2f8a48', x, y, w, h); ret(g, '#5cc06b', x + 2, y, 3, h); ret(g, '#1d5f30', x + w - 3, y, 3, h) }; b(19, 6, 13, 73); b(4, 26, 9, 22); b(4, 42, 17, 8); b(37, 18, 9, 24); b(30, 36, 16, 8) }],
  caveira: [60, 40, 620, (g) => { bola(g, '#efe6cf', 30, 20, 14, 13); ret(g, '#efe6cf', 22, 28, 16, 10); bola(g, '#3a2a22', 24, 20, 4); bola(g, '#3a2a22', 36, 20, 4); pol(g, '#d9caa6', 17, 14, 2, 4, 4, 18, 16, 20); pol(g, '#d9caa6', 43, 14, 58, 4, 56, 18, 44, 20) }],
  container: [130, 84, 2100, (g, w, h, v) => { const cs = [['#c4402f', '#2a6fb5'], ['#e0a020', '#2f8a5a'], ['#4a5fb8', '#c4402f']][v]; cs.forEach((c, k) => { const y = 2 + k * 41, x = k ? 2 : 8; ret(g, c, x, y, 118, 40); for (let i = 0; i < 118; i += 8) ret(g, tom(c, -0.28), x + i, y + 3, 3, 34); ret(g, tom(c, 0.3), x, y, 118, 3); ret(g, tom(c, -0.5), x, y + 37, 118, 3) }) }],
  guindaste: [110, 150, 3000, (g) => { ret(g, '#e0a020', 24, 30, 8, 118); ret(g, '#b07810', 70, 30, 8, 118); g.strokeStyle = '#e0a020'; g.lineWidth = 4; for (let y = 40; y < 140; y += 26) { g.beginPath(); g.moveTo(28, y); g.lineTo(74, y + 26); g.stroke() } ret(g, '#f2b705', 4, 22, 104, 10); pol(g, '#f2b705', 44, 22, 52, 2, 58, 2, 66, 22); ret(g, '#22252b', 14, 32, 2, 40); ret(g, '#c4402f', 6, 72, 20, 12) }],
  barril: [44, 44, 520, (g, w, h, v) => { const c = ['#e0602a', '#2a7de1', '#e0a020'][v]; for (const [x, y] of [[2, 14], [22, 14], [12, 2]]) { ret(g, c, x, y, 18, 28); ret(g, tom(c, 0.35), x + 3, y, 3, 28); ret(g, tom(c, -0.45), x, y + 8, 18, 2); ret(g, tom(c, -0.45), x, y + 18, 18, 2) } }],
  poste: [60, 130, 1000, (g) => { ret(g, '#5b6070', 28, 14, 5, 116); ret(g, '#888fa3', 28, 14, 2, 116); ret(g, '#5b6070', 10, 10, 40, 4); ret(g, '#fff2b8', 6, 13, 14, 5); ret(g, '#fff2b8', 41, 13, 14, 5); ret(g, '#3a3e4b', 24, 122, 13, 8) }],
  chamine: [80, 150, 1700, (g) => { pol(g, '#8a4a3a', 24, 148, 30, 10, 50, 10, 56, 148); pol(g, '#b5674f', 24, 148, 30, 10, 36, 10, 33, 148); for (const y of [16, 44, 72]) ret(g, '#eee3d0', 28, y, 24, 9); ret(g, '#ff5a3a', 38, 4, 5, 6); ret(g, '#4a4654', 2, 108, 76, 40); for (let x = 8; x < 72; x += 14) ret(g, '#ffd27a', x, 118, 8, 9) }],
  boneco: [44, 62, 560, (g) => { bola(g, '#c9d9e8', 22, 48, 17, 14); bola(g, '#fff', 20, 46, 15, 13); bola(g, '#fff', 22, 26, 11); ret(g, '#22252b', 12, 13, 20, 4); ret(g, '#22252b', 15, 2, 14, 12); ret(g, '#e5282c', 12, 34, 20, 4); ret(g, '#22252b', 18, 24, 2, 2); ret(g, '#22252b', 25, 24, 2, 2); pol(g, '#ff7a1a', 21, 28, 32, 30, 21, 31) }],
  predio: [92, 170, 2500, (g, w, h, v) => predio(['#2c2a5a', '#3a2350', '#1f3a5a'][v], ['#ffe28a', '#7df3ff', '#ff9adf'][v], ['#ff2f9e', '#22e0ff', '#ffe45c'][v])(g, w, h)],
  neon: [54, 110, 950, (g, w, h, v) => { const c = ['#ff2f9e', '#22e0ff', '#ffe45c'][v]; ret(g, '#1a1730', 4, 2, 46, 78); g.strokeStyle = c; g.lineWidth = 3; g.strokeRect(8, 6, 38, 70); g.fillStyle = c; g.font = '30px "Jersey 10"'; g.textAlign = 'center';['24H', 'BAR', 'GO!'][v].split('').forEach((t, i) => g.fillText(t, 27, 30 + i * 20)); ret(g, '#5b6070', 24, 80, 6, 30) }],
  arvore: [110, 130, 1900, (g) => { pol(g, '#5a3a1e', 46, 128, 50, 60, 62, 60, 68, 128); pol(g, '#7a5230', 46, 128, 50, 60, 54, 60, 54, 128); arvoreCopa(g, 30, 50, 27, '#4fae4a', '#2c7a34', '#1a5226'); arvoreCopa(g, 80, 48, 28, '#4fae4a', '#2c7a34', '#1a5226'); arvoreCopa(g, 55, 32, 31, '#6cc65a', '#358c3c', '#1f5c2a'); g.strokeStyle = '#3d8a3a'; g.lineWidth = 2; for (const x of [22, 40, 78, 92]) { g.beginPath(); g.moveTo(x, 62); g.quadraticCurveTo(x + 5, 84, x - 2, 98); g.stroke() } }],
  samambaia: [70, 44, 760, (g) => { for (let i = -5; i <= 5; i++) { pol(g, i & 1 ? '#3f9e45' : '#23692c', 35, 43, 35 + i * 4, 14 + Math.abs(i) * 2, 35 + i * 7, 20 + Math.abs(i) * 4, 35 + i * 3, 26) } }],
  lava: [80, 50, 1000, (g) => { pol(g, '#2a1c20', 2, 48, 14, 20, 28, 24, 40, 6, 54, 20, 66, 18, 78, 48); pol(g, '#ff5a1f', 36, 12, 42, 8, 46, 22, 42, 32, 50, 48, 38, 48, 36, 32, 32, 24); pol(g, '#ffd23f', 39, 14, 42, 12, 42, 26, 40, 34, 45, 48, 41, 48); ret(g, '#ff7a2f', 16, 34, 9, 3); ret(g, '#ff7a2f', 60, 30, 8, 3) }],
  arquibancada: [150, 90, 2800, (g) => { ret(g, '#3a3f58', 2, 30, 146, 58); const R = rng(5), cs = ['#e5282c', '#ffc81f', '#fff', '#2a7de1', '#38b54a', '#ff7ac0', '#222']; for (let y = 34; y < 78; y += 8) { ret(g, '#5a607e', 2, y + 6, 146, 2); for (let x = 5; x < 146; x += 5) { ret(g, cs[(R() * 7) | 0], x, y + 2, 4, 4); ret(g, '#e0b08a', x + 1, y, 2, 2) } } ret(g, '#e5282c', 0, 14, 150, 9); ret(g, '#fff', 0, 14, 150, 2); for (const x of [6, 74, 140]) ret(g, '#8b93a7', x, 22, 4, 20); ret(g, '#ffc81f', 2, 80, 146, 8) }],
  bandeira: [44, 100, 620, (g, w, h, v) => { const c = ['#e5282c', '#ffc81f', '#2a7de1'][v]; ret(g, '#c9ccd6', 6, 4, 4, 96); pol(g, c, 10, 6, 40, 12, 36, 26, 40, 60, 10, 54); pol(g, tom(c, -0.3), 28, 10, 40, 12, 36, 26, 40, 60, 28, 57) }],
  pneus: [66, 40, 800, (g) => { for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) { const c = (r + i) & 1 ? '#e5282c' : '#f2f2f2'; ret(g, c, 2 + i * 16, 2 + r * 12, 15, 11); ret(g, '#1c1c26', 5 + i * 16, 5 + r * 12, 9, 5) } }],
  placa: [120, 84, 1900, (g, w, h, v) => { const [t, a, b] = placaTxt[v]; ret(g, '#5b6070', 22, 50, 6, 34); ret(g, '#5b6070', 92, 50, 6, 34); ret(g, '#e9e3d2', 2, 2, 116, 50); ret(g, a, 5, 5, 110, 44); g.fillStyle = b; g.textAlign = 'center'; const p = t.split(' '); g.font = '28px "Jersey 10"'; g.fillText(p[0], 60, 25); g.fillText(p[1], 60, 45) }],
  setaD: [44, 50, 520, (g) => { ret(g, '#5b6070', 20, 36, 5, 14); ret(g, '#ffc81f', 2, 2, 40, 34); pol(g, '#1b1a28', 14, 6, 24, 6, 34, 19, 24, 32, 14, 32, 24, 19) }],
  setaE: [44, 50, 520, (g) => { ret(g, '#5b6070', 20, 36, 5, 14); ret(g, '#ffc81f', 2, 2, 40, 34); pol(g, '#1b1a28', 30, 6, 20, 6, 10, 19, 20, 32, 30, 32, 20, 19) }],
  largada: [320, 130, 4300, (g) => { ret(g, '#5b6070', 4, 10, 9, 120); ret(g, '#5b6070', 307, 10, 9, 120); ret(g, '#1b1a28', 0, 4, 320, 40); for (let x = 0; x < 320; x += 10) for (let r = 0; r < 2; r++) if (((x / 10) + r) & 1) { ret(g, '#fff', x, 4 + r * 6, 10, 6); ret(g, '#fff', x, 32 + r * 6, 10, 6) } g.fillStyle = '#ffc81f'; g.font = '24px "Jersey 10"'; g.textAlign = 'center'; g.fillText('COPA NITRO  •  LARGADA', 160, 31) }],
}
const cache = {}
export function sprite(tipo, v = 0) {
  const k = tipo + v
  if (!cache[k]) {
    const d = FAZ[tipo] || CENA[tipo] || CENA_MUNDO[tipo], w = d[0], h = d[1]
    // 1px de folga para o contorno não ser cortado
    const c = faz(w + 2, h + 2, (g) => { g.translate(1, 1); d[3](g, w, h, v) })
    cache[k] = { img: c, w: d[2] }
  }
  return cache[k]
}
export function limparCache() { for (const k in cache) delete cache[k]; cacheCarro.clear() } // usado quando a fonte termina de carregar

// ---------- Fundo com paralaxe ----------
export const FUNDO_W = 1024, FUNDO_H = 150
export function fundo(def, idx) {
  const R = rng(idx * 31 + 7), W = FUNDO_W, H = FUNDO_H, nev = def.cor.nevoa
  const camada = (fn) => faz(W, H, (g) => { for (const dx of [-W, 0, W]) { g.save(); g.translate(dx, 0); fn(g); g.restore() } }, false)
  const cordilheira = (n, h0, h1, cor, luz, topo) => {
    const p = []; for (let i = 0; i < n; i++) p.push([((i + R() * 0.7) * W) / n, H - h0 - R() * (h1 - h0), (W / n) * (0.8 + R() * 0.7)])
    return (g) => { for (const [x, y, w] of p) { pol(g, cor, x - w, H, x, y, x + w, H); pol(g, luz, x - w, H, x, y, x - w * 0.12, y + (H - y) * 0.42, x - w * 0.34, H); if (topo) pol(g, topo, x - w * 0.3, y + (H - y) * 0.3, x, y, x + w * 0.3, y + (H - y) * 0.3, x + w * 0.1, y + (H - y) * 0.22, x - w * 0.06, y + (H - y) * 0.34) } }
  }
  const morros = (n, h0, h1, cor) => { const p = []; for (let i = 0; i < n; i++) p.push([(i * W) / n + R() * 40, (W / n) * (0.8 + R() * 0.5), h0 + R() * (h1 - h0)]); return (g) => { for (const [x, w, h] of p) bola(g, cor, x, H + 4, w, h) } }
  const blocos = (n, h0, h1, cor, luz, extra) => { const p = []; for (let i = 0; i < n; i++) p.push([(i * W) / n, (W / n) * (0.7 + R() * 0.5), h0 + R() * (h1 - h0), Array.from({ length: 60 }, () => R())]); return (g) => { for (const [x, w, h, r] of p) { ret(g, cor, x, H - h, w, h); let k = 0; if (luz) for (let y = H - h + 5; y < H - 4; y += 7) for (let a = 4; a < w - 5; a += 7) if (r[k++ % 60] < 0.32) ret(g, luz, x + a, y, 3, 3); if (extra) extra(g, x, H - h, w, r) } } }
  const mix = (a, b, t) => { const p = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)); const x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('') }
  const T = {
    mar: () => [camada((g) => { ret(g, '#2f8fd0', -W, H - 26, W * 3, 26); for (let i = 0; i < 40; i++) ret(g, '#7fd0f0', (i * 137) % W, H - 23 + ((i * 7) % 20), 18, 1) }), camada((() => { const a = morros(5, 40, 96, '#3f8f6a'), b = morros(4, 26, 50, '#2c7656'); return (g) => { a(g); b(g); ret(g, '#f4e2b0', 0, H - 6, W, 6) } })())],
    morros: () => [camada(cordilheira(7, 60, 110, mix('#4f7f86', nev, 0.45), mix('#6f9da0', nev, 0.45))), camada(morros(9, 28, 60, mix('#3a6b52', nev, 0.3)))],
    canion: () => [camada(blocos(9, 40, 88, '#a8462f', null, (g, x, y, w) => { ret(g, '#c9603d', x, y, w, 6); ret(g, '#8a3526', x, y + 22, w, 4); ret(g, '#8a3526', x + w - 10, y, 10, 90) })), camada(blocos(12, 14, 40, '#7b2d26', null, (g, x, y, w) => ret(g, '#a5432f', x, y, w, 3)))],
    porto: () => [camada((g) => { ret(g, '#4f86a8', 0, H - 24, W, 24); for (let i = 0; i < 5; i++) { const x = i * 205 + 20; pol(g, '#2f3d52', x, H - 34, x + 120, H - 34, x + 108, H - 16, x + 12, H - 16); for (let k = 0; k < 6; k++) ret(g, ['#b5483a', '#d09a30', '#3a6fa5'][(k + i) % 3], x + 16 + k * 14, H - 48 + (k & 1) * 6, 13, 14 - (k & 1) * 6); ret(g, '#e9e3d2', x + 100, H - 56, 14, 22) } }), camada((g) => { for (let i = 0; i < 7; i++) { const x = i * 146 + 30; ret(g, '#6b5a4a', x, H - 92, 5, 92); ret(g, '#6b5a4a', x + 26, H - 92, 5, 92); ret(g, '#8a7258', x - 30, H - 96, 92, 6); pol(g, '#8a7258', x + 8, H - 96, x + 14, H - 118, x + 18, H - 118, x + 24, H - 96) } })],
    fabrica: () => [camada(blocos(20, 30, 70, '#231c38', '#ffb35c')), camada(blocos(9, 20, 44, '#151226', '#ffd27a', (g, x, y, w) => { ret(g, '#151226', x + 14, y - 50, 12, 52); bola(g, '#4a3a4c', x + 24, y - 56, 14, 7); bola(g, '#4a3a4c', x + 42, y - 66, 18, 8); ret(g, '#ff5a3a', x + 18, y - 50, 4, 3) }))],
    neve: () => [camada(cordilheira(8, 76, 138, '#7f9dbd', '#a9c3dc', '#ffffff')), camada(cordilheira(11, 26, 62, '#5f82a6', '#86a6c6', '#f4faff'))],
    cidade: () => [camada(blocos(22, 50, 120, '#24114a', '#ff7ac8')), camada(blocos(17, 22, 76, '#120a2c', '#5cf0ff', (g, x, y, w, r) => { if (r[1] < 0.5) ret(g, r[2] < 0.5 ? '#ff2f9e' : '#22e0ff', x + 4, y + 3, w - 10, 3); if (r[3] < 0.3) ret(g, '#120a2c', x + w / 2, y - 18, 2, 18) }))],
    selva: () => [camada(cordilheira(6, 50, 90, '#4f7a70', '#5f8c80')), camada((() => { const p = Array.from({ length: 60 }, (_, i) => [i * 17.2, 26 + R() * 34, 14 + R() * 12]); return (g) => { for (const [x, h, r] of p) { ret(g, '#1f4a30', x - 2, H - h, 4, h); bola(g, '#235a36', x, H - h, r, r * 0.8) } ret(g, '#1f4a30', 0, H - 18, W, 18) } })())],
    vulcao: () => [camada((() => { const m = cordilheira(8, 24, 60, '#2a1014', '#3d181a'); return (g) => { pol(g, '#3a1518', 300, H, 440, H - 128, 500, H - 128, 660, H); pol(g, '#571f1c', 300, H, 440, H - 128, 456, H - 128, 390, H); pol(g, '#ff6a1f', 444, H - 128, 496, H - 128, 484, H - 116, 478, H - 80, 486, H - 40, 470, H, 462, H - 50, 466, H - 92, 456, H - 116); pol(g, '#ffd23f', 452, H - 128, 488, H - 128, 474, H - 112, 470, H - 70, 468, H - 112); for (const [x, y, r] of [[470, 6, 22], [500, -2, 26], [440, -2, 20]]) bola(g, '#4a1c1c', x, y, r, r * 0.6); m(g) } })()), camada(cordilheira(14, 12, 40, '#170a0e', '#24100f'))],
    estadio: () => [camada(blocos(24, 26, 70, '#101a48', '#ffe28a')), camada((g) => { for (let i = 0; i < 4; i++) { const x = i * 256; ret(g, '#0b1232', x, H - 38, 200, 38); for (let k = 0; k < 90; k++) ret(g, ['#ffc81f', '#fff', '#e5282c', '#5cf0ff'][k % 4], x + 4 + ((k * 53) % 192), H - 34 + ((k * 7) % 28), 2, 2); for (const d of [10, 180]) { ret(g, '#26326b', x + d, H - 104, 5, 70); ret(g, '#fff8d8', x + d - 10, H - 112, 25, 10) } } })],
  }
  return T[def.fundo] ? T[def.fundo]() : FUNDO_MUNDO[def.fundo]({ camada, cordilheira, morros, blocos, def, W, H })
}
