// Oficina ilustrada: um desenho para cada nível de cada peça e os números que ela muda.
import { faz, pol, ret, bola, tom } from './sprites.js'
import { atributos, VREF } from './physics.js'
import { PECAS, NIVEL_MAX } from './data.js'
import { visual } from './carros.js'
import { fotoPeca } from './pecas3d.js'

const W = 132, H = 92
const tubo = (g, cor, lw, ...p) => { for (const [c, w] of [[tom(cor, -0.5), lw + 2], [cor, lw], [tom(cor, 0.45), Math.max(1, lw * 0.3)]]) { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke() } }
const caixa = (g, cor, x, y, w, h) => { ret(g, cor, x, y, w, h); ret(g, tom(cor, 0.35), x, y, w, 3); ret(g, tom(cor, 0.2), x, y, 3, h); ret(g, tom(cor, -0.35), x, y + h - 4, w, 4); ret(g, tom(cor, -0.35), x + w - 4, y, 4, h) }
const polia = (g, x, y, r, c = '#8b93a7') => { bola(g, '#1c1a28', x, y, r); bola(g, c, x, y, r - 3); bola(g, '#1c1a28', x, y, Math.max(2, r * 0.3)) }
const parafuso = (g, x, y) => { ret(g, '#dfe4ee', x, y, 3, 3); ret(g, '#5b6070', x + 1, y + 1, 1, 1) }

const D = {
  motor(g, n) {
    const aco = ['#8a7a6a', '#8b93a7', '#7a8496', '#9aa0b0', '#a8aebc', '#c9ccd6'][n], tampa = ['#5b6070', '#2a6fb5', '#d8342c', '#d8342c', '#ff8a1f', '#ffc81f'][n]
    if (n < 3) { // em linha: cilindros lado a lado
      const cil = n ? 4 : 3, w = 18 + cil * 16, x = 62 - w / 2
      caixa(g, aco, x, 40, w, 34); caixa(g, tom(aco, -0.25), x + 6, 74, w - 14, 12)
      for (let i = 0; i < cil; i++) { ret(g, tom(aco, -0.4), x + 11 + i * 16, 46, 10, 20); ret(g, tom(aco, 0.15), x + 12 + i * 16, 47, 3, 18) }
      caixa(g, tampa, x + 4, 26, w - 8, 14); for (let i = 0; i < cil; i++) { ret(g, '#22252b', x + 13 + i * 16, 19, 5, 8); ret(g, '#e5282c', x + 14 + i * 16, 16, 3, 4) }
      polia(g, x - 4, 64, 11); polia(g, x - 3, 44, 7); g.strokeStyle = '#22252b'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 14, 62); g.lineTo(x - 9, 42); g.moveTo(x + 6, 66); g.lineTo(x + 4, 44); g.stroke()
      if (n === 0) { bola(g, '#22252b', 62, 15, 20, 7); bola(g, '#5b6070', 62, 12, 20, 6); ret(g, '#7a4a28', 74, 60, 10, 3) }
      if (n === 2) { tubo(g, '#c9ccd6', 6, 104, 54, 112, 36, 96, 18, 50, 12); bola(g, '#5b6070', 106, 62, 15); bola(g, '#c9ccd6', 106, 62, 11); bola(g, '#22252b', 106, 62, 5); for (let a = 0; a < 6; a++) pol(g, '#8b93a7', 106, 62, 106 + Math.cos(a) * 9, 62 + Math.sin(a) * 9, 106 + Math.cos(a + 0.4) * 9, 62 + Math.sin(a + 0.4) * 9) }
      return
    }
    const cil = n === 3 ? 3 : n === 4 ? 4 : 6, abre = 34 // em V: duas bancadas inclinadas
    for (const s of [-1, 1]) { const X = (x) => 66 + s * x
      pol(g, tom(aco, -0.2), X(4), 62, X(14), 72, X(abre + 18), 44, X(abre + 6), 28); pol(g, aco, X(2), 58, X(8), 66, X(abre + 12), 40, X(abre + 4), 30)
      pol(g, tampa, X(abre - 6), 34, X(abre + 8), 48, X(abre + 22), 38, X(abre + 6), 22); pol(g, tom(tampa, 0.4), X(abre - 4), 33, X(abre), 37, X(abre + 10), 26, X(abre + 6), 23)
      for (let i = 0; i < cil; i++) tubo(g, n === 5 ? '#ffb347' : '#c9ccd6', n === 5 ? 3 : 4, X(abre + 16 - i * 1.5), 44 + i * 1.5, X(abre + 24 - i * (n === 5 ? 3 : 4)), 60 + i, X(abre + 12 - i * 3), 76)
      if (n === 3) { bola(g, '#5b6070', X(50), 74, 12); bola(g, '#c9ccd6', X(50), 74, 8); bola(g, '#22252b', X(50), 74, 4) }
    }
    caixa(g, aco, 46, 56, 40, 28); polia(g, 66, 72, 13, '#c9ccd6'); polia(g, 52, 60, 6); polia(g, 80, 60, 6)
    if (n === 3) { caixa(g, '#3a3f58', 48, 24, 36, 18); g.fillStyle = '#ffc81f'; g.font = '16px "Jersey 10"'; g.textAlign = 'center'; g.fillText('V6', 66, 38) }
    if (n === 4) { caixa(g, '#c9ccd6', 48, 26, 36, 20); for (let x = 52; x < 80; x += 5) ret(g, '#5b6070', x, 30, 2, 13); caixa(g, '#e5282c', 44, 8, 44, 16); ret(g, '#22252b', 49, 12, 14, 8); ret(g, '#22252b', 69, 12, 14, 8) }
    if (n === 5) { caixa(g, '#22252b', 40, 28, 52, 12); for (let i = 0; i < 6; i++) { const x = 41 + i * 8.6; pol(g, '#ffc81f', x, 10, x + 8, 10, x + 6, 28, x + 2, 28); ret(g, '#22252b', x + 1, 11, 6, 3) } g.fillStyle = '#fff'; g.font = '14px "Jersey 10"'; g.textAlign = 'center'; g.fillText('V12', 66, 54) }
  },
  cambio(g, n) {
    if (n < 4) { // caixa aberta com engrenagens e a alavanca
      const eng = 3 + n, c = ['#8a7a6a', '#8b93a7', '#7f8fa8', '#a8b4c8'][n]
      pol(g, tom(c, -0.35), 6, 40, 30, 30, 122, 40, 126, 78, 112, 88, 18, 88, 6, 78); pol(g, '#1c1a28', 14, 46, 32, 38, 116, 46, 118, 74, 108, 82, 22, 82, 14, 74)
      ret(g, '#c9ccd6', 10, 60, 114, 4)
      for (let i = 0; i < eng; i++) { const x = 24 + i * (86 / (eng - 0.4)), r = 19 - i * (n > 1 ? 1.6 : 2.4), cor = n === 3 ? '#ffc81f' : n === 2 ? '#d8b070' : '#c9ccd6'; for (let y = -r; y < r; y += 5) ret(g, tom(cor, -0.35), x - 1, 62 + y, 10, 3); ret(g, cor, x, 62 - r + 2, 8, r * 2 - 4); ret(g, tom(cor, 0.4), x, 62 - r + 2, 2, r * 2 - 4) }
      tubo(g, '#c9ccd6', 4, 92, 38, 100, 12); bola(g, ['#22252b', '#e5282c', '#2a6fb5', '#f2f2f2'][n], 101, 10, 8); bola(g, '#fff', 98, 7, 2)
      g.fillStyle = '#ffc81f'; g.font = '22px "Jersey 10"'; g.textAlign = 'center'; g.fillText([4, 5, 5, 6][n] + 'M', 30, 24)
    } else if (n === 4) { // sequencial
      caixa(g, '#5b6070', 26, 58, 80, 28); for (const x of [32, 98]) for (const y of [63, 77]) parafuso(g, x, y); caixa(g, '#e5282c', 44, 48, 44, 12); tubo(g, '#dfe4ee', 7, 66, 50, 66, 20); bola(g, '#22252b', 66, 14, 11, 12); bola(g, '#5b6070', 62, 9, 4); for (const [y, t] of [[30, '+'], [74, '−']]) { g.fillStyle = '#ffc81f'; g.font = '34px "Jersey 10"'; g.textAlign = 'center'; g.fillText(t, 98, y) } pol(g, '#ffc81f', 26, 34, 34, 20, 42, 34); pol(g, '#8b93a7', 26, 40, 34, 52, 42, 40)
    } else { // volante de fórmula com borboletas
      pol(g, '#ff8a1f', 14, 22, 36, 16, 36, 40, 20, 44); pol(g, '#ff8a1f', 118, 22, 96, 16, 96, 40, 112, 44); pol(g, '#2b2d3a', 22, 24, 42, 14, 90, 14, 110, 24, 116, 62, 104, 82, 90, 76, 86, 66, 46, 66, 42, 76, 28, 82, 16, 62); pol(g, '#454860', 24, 26, 42, 17, 90, 17, 108, 26, 106, 30, 88, 22, 44, 22, 28, 30)
      ret(g, '#101822', 46, 24, 40, 20); ret(g, '#6dff5c', 49, 27, 34, 3); g.fillStyle = '#5cf0ff'; g.font = '16px "Jersey 10"'; g.textAlign = 'center'; g.fillText('7', 66, 43); for (const [x, y, c] of [[34, 34, '#e5282c'], [98, 34, '#38b54a'], [34, 48, '#ffc81f'], [98, 48, '#2a7de1'], [52, 54, '#ff4fd8'], [66, 54, '#f2f2f2'], [80, 54, '#ff7a1a']]) bola(g, c, x, y, 4)
    }
  },
  pneu(g, n) { // de frente com o aro + a banda de rodagem ao lado
    const x = 46, y = 47, R = 40, aro = [22, 23, 25, 29, 29, 27][n], b = '#24242e', larg = [20, 23, 27, 31, 35, 40][n]
    bola(g, b, x, y, R); bola(g, '#3a3a48', x, y, R - 3); bola(g, b, x, y, R - 6)
    if (n === 5) { g.strokeStyle = '#ffc81f'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 33, 0, 7); g.stroke() } if (n === 4) { g.strokeStyle = '#f2f2f2'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 34, 0, 7); g.stroke() }
    const c = ['#8b8478', '#b4bac8', '#dfe4ee', '#dfe4ee', '#3a3f58', '#ffc81f'][n]; bola(g, tom(c, -0.45), x, y, aro); bola(g, '#16151f', x, y, aro - 3)
    if (n === 0) { bola(g, c, x, y, aro - 3); for (let a = 0; a < 8; a++) bola(g, '#3a342c', x + Math.cos(a * 0.785) * 13, y + Math.sin(a * 0.785) * 13, 3); bola(g, tom(c, 0.3), x, y, 6) }
    else { const raios = [0, 6, 5, 5, 10, 3][n]; for (let i = 0; i < raios; i++) { const a = (i / raios) * 6.283 - 1.57, w = [0, 0.16, 0.24, 0.2, 0.09, 0.36][n]; pol(g, c, x + Math.cos(a - 1) * 4, y + Math.sin(a - 1) * 4, x + Math.cos(a - w) * (aro - 2), y + Math.sin(a - w) * (aro - 2), x + Math.cos(a + w) * (aro - 2), y + Math.sin(a + w) * (aro - 2), x + Math.cos(a + 1) * 4, y + Math.sin(a + 1) * 4) } bola(g, n === 5 ? '#e5282c' : tom(c, -0.2), x, y, 6); if (n > 2) pol(g, '#e5282c', x + aro - 9, y - 12, x + aro - 2, y - 8, x + aro - 1, y + 8, x + aro - 8, y + 12) }
    const X = 110 - larg / 2; ret(g, b, X, 7, larg, 80); ret(g, '#3a3a48', X, 9, 2, 76); ret(g, '#101017', X + larg - 3, 9, 3, 76)
    if (n < 2) for (let k = 0; k < 10; k++) { ret(g, '#0c0c12', X + 3, 10 + k * 8, larg - 7, 2); ret(g, '#0c0c12', X + larg / 2 - 1, 8, 2, 78) }
    if (n === 1 || n === 2) for (let k = 0; k < 9; k++) { pol(g, '#0c0c12', X + 3, 12 + k * 9, X + larg / 2, 18 + k * 9, X + larg / 2, 20 + k * 9, X + 3, 14 + k * 9); pol(g, '#0c0c12', X + larg - 4, 12 + k * 9, X + larg / 2, 18 + k * 9, X + larg / 2, 20 + k * 9, X + larg - 4, 14 + k * 9) }
    if (n === 3) for (const k of [0.3, 0.55, 0.78]) ret(g, '#0c0c12', X + larg * k, 8, 2, 78)
    if (n === 4) { ret(g, '#0c0c12', X + larg * 0.36, 8, 2, 78); ret(g, '#0c0c12', X + larg * 0.64, 8, 2, 78) }
    if (n === 5) { ret(g, '#3c3c4a', X + 7, 8, 5, 78); ret(g, '#ffc81f', X + 2, 8, 2, 78) }
  },
  nitro(g, n) {
    const garrafa = (x, y, w, h, c) => { bola(g, c, x + w / 2, y + 4, w / 2, 6); ret(g, c, x, y + 4, w, h); ret(g, tom(c, 0.5), x + 3, y + 5, Math.max(2, w * 0.14), h - 4); ret(g, tom(c, -0.4), x + w - w * 0.22, y + 5, w * 0.22, h - 1); ret(g, '#ffc81f', x, y + h * 0.4, w, h * 0.26); g.fillStyle = '#1c1a28'; g.font = Math.max(12, w * 0.62 | 0) + 'px "Jersey 10"'; g.textAlign = 'center'; g.fillText('N₂O'.slice(0, w > 26 ? 3 : 1), x + w / 2, y + h * 0.62); ret(g, '#c9ccd6', x + w / 2 - 4, y - 9, 8, 9); ret(g, '#e5282c', x + w / 2 - 8, y - 12, 16, 4) }
    if (n === 0) garrafa(57, 44, 18, 38, '#2a6fb5')
    if (n === 1) garrafa(53, 28, 26, 54, '#2a6fb5')
    if (n === 2) { garrafa(46, 18, 40, 66, '#2a7de1'); tubo(g, '#c9ccd6', 3, 70, 10, 100, 12, 108, 40) }
    if (n === 3) { garrafa(28, 22, 32, 62, '#2a7de1'); garrafa(72, 22, 32, 62, '#2a7de1'); tubo(g, '#ff8a1f', 4, 44, 14, 66, 6, 88, 14); ret(g, '#5b6070', 22, 74, 88, 6) }
    if (n === 4) { for (const x of [8, 50, 92]) garrafa(x, 24, 32, 60, '#c9ccd6'); tubo(g, '#e5282c', 4, 24, 15, 66, 6, 108, 15); ret(g, '#22252b', 4, 76, 124, 7); for (const x of [12, 62, 116]) parafuso(g, x, 78) }
    if (n === 5) { pol(g, '#ff7a1a', 6, 46, 30, 30, 30, 62); pol(g, '#ffd23f', 12, 46, 30, 36, 30, 56); pol(g, '#5b6070', 28, 26, 40, 34, 40, 58, 28, 66); ret(g, '#e8ecf4', 40, 30, 58, 32); ret(g, '#fff', 40, 33, 58, 4); ret(g, '#a8aebc', 40, 54, 58, 8); pol(g, '#e5282c', 98, 30, 126, 46, 98, 62); pol(g, '#e5282c', 42, 30, 58, 30, 42, 10); pol(g, '#a81c20', 42, 62, 58, 62, 42, 82); ret(g, '#ffc81f', 62, 30, 8, 32); g.fillStyle = '#1c1a28'; g.font = '20px "Jersey 10"'; g.textAlign = 'center'; g.fillText('N₂O', 84, 52) }
  },
  casco(g, n) {
    const c = ['#a86a50', '#8b93a7', '#5b6070', '#7f8fa8', '#e5282c', '#cfe0ea'][n]
    if (n === 0) { pol(g, c, 14, 32, 40, 20, 100, 22, 120, 36, 118, 74, 16, 76); pol(g, tom(c, 0.3), 14, 32, 40, 20, 100, 22, 98, 28, 42, 27, 18, 38); for (const [x, y, r] of [[40, 52, 9], [84, 60, 7], [100, 42, 5]]) { bola(g, '#6a3a24', x, y, r, r * 0.8); bola(g, '#c98a5a', x - 1, y - 1, r * 0.5) } ret(g, '#e9e3d2', 58, 40, 20, 14); ret(g, '#d8d0b8', 62, 38, 8, 18) }
    if (n === 1) { pol(g, c, 8, 42, 24, 30, 108, 30, 124, 42, 124, 62, 108, 70, 24, 70, 8, 62); pol(g, tom(c, 0.55), 10, 42, 24, 33, 108, 33, 122, 42, 108, 40, 24, 40); ret(g, tom(c, -0.45), 24, 60, 84, 6); for (const x of [30, 94]) { ret(g, '#22252b', x, 46, 10, 8); parafuso(g, x + 3, 48) } ret(g, '#3a3f4c', 30, 70, 10, 14); ret(g, '#3a3f4c', 92, 70, 10, 14) }
    if (n === 2) { ret(g, '#2b2d3a', 14, 58, 104, 20); for (const x of [32, 52, 72, 92]) tubo(g, '#9aa2b4', 5, x, 14, x, 76); tubo(g, '#c9ccd6', 7, 20, 74, 24, 18, 34, 10, 98, 10, 108, 18, 112, 74); tubo(g, '#c9ccd6', 6, 22, 42, 110, 42); for (const x of [22, 110]) { bola(g, '#1c1a28', x, 30, 9); bola(g, '#fff2b8', x, 30, 6) } }
    if (n === 3) for (const [x, y] of [[12, 12], [68, 12], [12, 50], [68, 50]]) { caixa(g, c, x, y, 53, 35); for (const a of [5, 45]) for (const b of [5, 27]) parafuso(g, x + a, y + b); pol(g, tom(c, 0.35), x + 14, y + 5, x + 24, y + 5, x + 14, y + 28, x + 6, y + 28) }
    if (n === 4) { pol(g, '#2b2d3a', 10, 74, 122, 74, 118, 86, 14, 86); tubo(g, c, 7, 16, 76, 34, 18, 98, 18, 116, 76); tubo(g, c, 6, 34, 20, 100, 74); tubo(g, c, 6, 98, 20, 32, 74); tubo(g, c, 5, 24, 50, 108, 50); pol(g, '#ffc81f', 56, 58, 76, 58, 80, 82, 52, 82); ret(g, '#22252b', 60, 62, 12, 14) }
    if (n === 5) { pol(g, tom(c, -0.45), 66, 4, 112, 16, 108, 56, 66, 90, 24, 56, 20, 16); pol(g, c, 66, 9, 106, 20, 103, 53, 66, 83, 29, 53, 26, 20); pol(g, tom(c, 0.6), 66, 9, 26, 20, 29, 53, 66, 83); pol(g, '#5cf0ff', 66, 22, 92, 30, 89, 49, 66, 68, 43, 49, 40, 30); pol(g, '#2a7de1', 66, 22, 92, 30, 89, 49, 66, 68); pol(g, '#fff', 70, 28, 56, 48, 65, 48, 60, 62, 78, 42, 68, 42, 76, 28) }
  },
}
const cache = {}
const pixelada = (id, n) => (cache[id + n] ||= faz(W + 2, H + 2, (g) => { g.translate(1, 1); D[id](g, n) }))
const copia = (cv, im, foto) => { cv.width = im.width; cv.height = im.height; cv.classList.toggle('foto', foto); cv.getContext('2d').drawImage(im, 0, 0) }
// No visual novo a peça é uma foto em 3D, revelada uma por quadro para a loja não travar; no clássico (ou sem WebGL2), o desenho em pixel.
const fila = new Map()
function revela() {
  const [k, t] = fila.entries().next().value; fila.delete(k); const f = (cache[k] ||= fotoPeca(t.id, t.n, ...(t.grande ? [528, 368] : [192, 134])))
  for (const cv of t.cvs) f ? copia(cv, f, true) : copia(cv, pixelada(t.id, t.n), false)
  if (fila.size) requestAnimationFrame(revela)
}
export function pintaPeca(cv, id, n, grande) {
  if (!visual.real) { copia(cv, pixelada(id, n), false); return cv }
  const k = id + n + (grande ? 'G' : 'p'), mini = cache[id + n + 'p']
  if (cache[k]) copia(cv, cache[k], true); else { if (mini) copia(cv, mini, true); if (!fila.size) requestAnimationFrame(revela); const t = fila.get(k) || { id, n, grande, cvs: [] }; t.cvs.push(cv); fila.set(k, t) }
  return cv
}
export const limparPecas = () => { for (const k in cache) delete cache[k] }

// O que a peça muda, com os números de verdade da física: [rótulo, texto, enchimento de 0 a 1]
export function efeitoPeca(id, nivel, jogador, clima) {
  const a = atributos({ ...jogador, up: { ...jogador.up, [id]: nivel } }, clima), n1 = (v) => v.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  const f = (v, x, y) => Math.max(0.04, Math.min(1, (v - x) / (y - x)))
  const cv = Math.round(((a.vmax / VREF) ** 3 * 520 + nivel * 46 - 180) / 5) * 5
  return {
    motor: [['Potência', cv + ' cv', f(cv, 60, 700)], ['Velocidade', Math.round((a.vmax / VREF) * 300) + ' km/h', f(a.vmax, 9800, 12600)]],
    cambio: [['Arrancada', Math.round(a.acel / 10) + ' pontos', f(a.acel, 3000, 6300)]],
    pneu: [['Aderência', Math.round(a.grip * 100) + '%', f(a.grip, 0.7, 1.7)]],
    nitro: [['Cargas', String(a.nitros), f(a.nitros, 0, 7)], ['Sopro', n1(a.nitroDur) + ' s', f(a.nitroDur, 1.2, 3.3)]],
    casco: [['Proteção', Math.round(a.casco * 100) + '%', f(a.casco, 0, 0.82)]],
  }[id]
}
export const nomePeca = (id, n) => PECAS.find((p) => p.id === id).niveis[Math.min(NIVEL_MAX, n)]
