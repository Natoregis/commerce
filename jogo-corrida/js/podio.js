// Pódio animado: pilotos com a cor do carro, taça, champanhe, torcida e fotógrafos.
import { tela, pol, ret, bola, tom } from './sprites.js'
import { bandeira } from './mundo.js'
import { rng } from './tracks.js'
import { som } from './audio.js'
import { RIVAIS } from './data.js'
import { visual } from './carros.js'
import { K, cenario3d, piloto3d, taca3d, fotografo3d } from './podio3d.js'

const W = 480, H = 264, PELE = ['#e8b48a', '#a86a42', '#f2c9a4', '#7a4a2c', '#c98a5c']
const LUGAR = [{ x: 240, y: 158, cor: '#ffc81f' }, { x: 134, y: 178, cor: '#c9ccd6' }, { x: 346, y: 190, cor: '#c98a4b' }]
const menosMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches
let vivo = 0

function membro(g, cor, w, ...p) { for (const [c, l] of [['#14121f', w + 3], [cor, w]]) { g.strokeStyle = c; g.lineWidth = l; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke() } }
function membro2(g, a, b, c, d) { g.strokeStyle = '#14121f'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke() } // cílios
function taca(g, x, y, cor, k = 1) { // y = base
  g.save(); g.translate(x, y); g.scale(k, k); const e = '#14121f', c2 = tom(cor, 0.5), c3 = tom(cor, -0.35)
  g.strokeStyle = e; g.lineWidth = 5; g.beginPath(); g.arc(-11, -23, 6, 0, 7); g.arc(11, -23, 6, 0, 7); g.stroke(); g.strokeStyle = cor; g.lineWidth = 2.5; g.stroke()
  pol(g, e, -13, -34, 13, -34, 10, -16, 4, -10, 4, -6, 9, 1, -9, 1, -4, -6, -4, -10, -10, -16); pol(g, cor, -11, -32, 11, -32, 8, -17, 2, -11, 2, -5, 7, -1, -7, -1, -2, -5, -2, -11, -8, -17); pol(g, c2, -9, -30, -4, -30, -4, -18, -7, -19); pol(g, c3, 5, -31, 10, -31, 7, -18, 3, -14); g.restore()
}
function garrafa(g, x, y, a) { g.save(); g.translate(x, y); g.rotate(a); ret(g, '#14121f', -6, -16, 12, 24); ret(g, '#14121f', -4, -26, 8, 12); ret(g, '#1f6a3a', -4, -14, 8, 20); ret(g, '#4aa060', -4, -14, 2, 20); ret(g, '#ffe9b0', -4, -6, 8, 8); ret(g, '#ffc81f', -2, -24, 4, 10); g.restore() }

// pés em (x, y). pose: 'taca' (braços para cima), 'espuma' (sacudindo a garrafa), 'acena'
// cabelo = cor do cabelo comprido das pilotas (vazio = piloto de cabelo curto)
function piloto(g, x, y, look, pele, pose, t, lado, premio, cabelo) {
  const { c1, c2 } = look, esc = tom(c1, -0.35), pulo = pose === 'taca' ? Math.abs(Math.sin(t * 5)) * 3 : Math.abs(Math.sin(t * 9)) * 1.5; y -= pulo
  const ombro = y - 41, m = {}
  membro(g, esc, 7, x - 5, y - 20, x - 6, y - 4); membro(g, esc, 7, x + 5, y - 20, x + 6, y - 4); ret(g, '#14121f', x - 12, y - 5, 10, 6); ret(g, '#14121f', x + 2, y - 5, 10, 6); ret(g, c2, x - 11, y - 1, 8, 1); ret(g, c2, x + 3, y - 1, 8, 1)
  if (pose === 'taca') { const s = Math.sin(t * 5) * 2; membro(g, c1, 6, x - 9, ombro + 3, x - 14, ombro - 12, x - 8, ombro - 27 + s); membro(g, c1, 6, x + 9, ombro + 3, x + 14, ombro - 12, x + 8, ombro - 27 + s); m.taca = ombro - 24 + s }
  if (pose === 'acena') { membro(g, c1, 6, x - lado * 9, ombro + 3, x - lado * 15, ombro + 13, x - lado * 9, ombro + 20) }
  const cb = Math.sin(t * 5 + 1) * 1.5, hc = ombro - 11
  if (cabelo) { const l = (d, c) => pol(g, c, x - 9 - d, hc - 3, x + 9 + d, hc - 3, x + 11 + d + cb, hc + 10, x + 10 + d + cb, hc + 23 + d, x + 4 + cb, hc + 20 + d, x - 4 + cb, hc + 20 + d, x - 10 - d + cb, hc + 23 + d, x - 11 - d + cb, hc + 10); l(2, '#14121f'); l(0, cabelo) }
  // tronco
  const ci = cabelo ? 3 : 0
  pol(g, '#14121f', x - 13 + ci, ombro - 3, x + 13 - ci, ombro - 3, x + 11 - ci, y - 26, x + 11, y - 17, x - 11, y - 17, x - 11 + ci, y - 26); pol(g, c1, x - 11 + ci, ombro - 1, x + 11 - ci, ombro - 1, x + 9 - ci, y - 26, x + 9, y - 19, x - 9, y - 19, x - 9 + ci, y - 26); pol(g, tom(c1, 0.35), x - 11 + ci, ombro - 1, x - 7 + ci, ombro - 1, x - 6, y - 19, x - 9, y - 19); pol(g, c2, x - 3, ombro - 1, x + 3, ombro - 1, x + 3, y - 19, x - 3, y - 19); ret(g, '#14121f', x - 10, y - 23, 20, 3); ret(g, '#ffc81f', x - 2, y - 23, 4, 3)
  // cabeça e boné
  const cy = ombro - 11; bola(g, '#14121f', x, cy, 10); bola(g, pele, x, cy, 8); bola(g, '#14121f', x - 3, cy, 1.2, 1.8); bola(g, '#14121f', x + 3, cy, 1.2, 1.8); g.fillStyle = '#7a1f1f'; g.beginPath(); g.arc(x, cy + 3, 3.2, 0, Math.PI); g.fill(); ret(g, '#fff', x - 2.5, cy + 3, 5, 1)
  if (cabelo) { ret(g, '#d8315f', x - 3, cy + 5.5, 6, 1.4); for (const s of [-1, 1]) { membro2(g, x + s * 3, cy - 1.6, x + s * 5.8, cy - 3); bola(g, 'rgba(255,90,120,.45)', x + s * 5.2, cy + 2.6, 1.8, 1.2); pol(g, cabelo, x + s * 9.5, cy - 4, x + s * 6.5, cy - 4, x + s * 7.6, cy + 6, x + s * 9.5, cy + 12); bola(g, '#ffe45c', x + s * 8, cy + 5, 1.2) } }
  g.fillStyle = '#14121f'; g.beginPath(); g.arc(x, cy - 2, 10.5, Math.PI, 0); g.fill(); g.fillStyle = c1; g.beginPath(); g.arc(x, cy - 3, 8.5, Math.PI, 0); g.fill(); ret(g, c2, x - 9, cy - 5, 18, 2); ret(g, '#14121f', x - 10 + lado * 4, cy - 3, 20, 3)
  // braços na frente
  if (pose === 'taca') { bola(g, pele, x - 8, m.taca - 3, 4); bola(g, pele, x + 8, m.taca - 3, 4); taca(g, x, m.taca, premio, 1) }
  if (pose === 'acena') { const a = Math.sin(t * 7) * 5; membro(g, c1, 6, x + lado * 9, ombro + 3, x + lado * 17, ombro - 8, x + lado * 15 + a, ombro - 24); bola(g, pele, x + lado * 15 + a, ombro - 26, 4) }
  if (pose === 'espuma') { const s = Math.sin(t * 22) * 2, bx = x + lado * 17, by = ombro - 4 + s, a = lado * 0.75; membro(g, c1, 6, x - lado * 9, ombro + 3, x - lado * 4, ombro + 12, bx - lado * 5, by + 5); membro(g, c1, 6, x + lado * 9, ombro + 3, x + lado * 16, ombro + 8, bx - lado * 1, by); garrafa(g, bx, by, a); bola(g, pele, bx - lado * 5, by + 5, 4); bola(g, pele, bx, by - 1, 4); m.bico = [bx + Math.sin(a) * 25, by - Math.cos(a) * 25, lado] }
  return m
}
function fotografo(g, x, y, i, t) { // de costas, câmera erguida
  const roupa = ['#3a3f58', '#5a3a3a', '#2f4a4a', '#4a4a3a', '#3a3a5a', '#4a3048'][i % 6], cab = ['#2a1c14', '#7a4a20', '#14121f', '#b8863a', '#5a2a1a', '#8b8b93'][i % 6], b = Math.sin(t * 2 + i * 2) * 1.5; y += b
  membro(g, roupa, 9, x - 15, y + 12, x - 17, y - 6, x - 8, y - 20); membro(g, roupa, 9, x + 15, y + 12, x + 17, y - 6, x + 8, y - 20)
  ret(g, '#14121f', x - 14, y - 34, 28, 19); ret(g, '#3a3f4c', x - 12, y - 32, 24, 15); ret(g, '#14121f', x - 6, y - 40, 12, 8); ret(g, '#8b93a7', x - 4, y - 38, 8, 4); ret(g, '#5cf0ff', x - 8, y - 29, 16, 9)
  bola(g, '#14121f', x, y - 7, 13, 14); bola(g, cab, x, y - 7, 11, 12); bola(g, tom(cab, 0.25), x - 3, y - 11, 5, 4); pol(g, '#14121f', x - 24, y + 40, x - 20, y + 9, x - 8, y + 4, x + 8, y + 4, x + 20, y + 9, x + 24, y + 40); pol(g, roupa, x - 22, y + 40, x - 18, y + 11, x - 7, y + 6, x + 7, y + 6, x + 18, y + 11, x + 22, y + 40); ret(g, '#ffc81f', x - 12, y + 15, 24, 9); g.fillStyle = '#14121f'; g.font = '10px "Jersey 10"'; g.textAlign = 'center'; g.fillText('FOTO', x, y + 23)
}

function cenario(ps, titulo, pais) {
  const c = tela(W, H), g = c.getContext('2d'), R = rng(77); g.imageSmoothingEnabled = false
  const ceu = g.createLinearGradient(0, 0, 0, 120); ceu.addColorStop(0, '#1b2a6b'); ceu.addColorStop(1, '#5a6fd0'); g.fillStyle = ceu; g.fillRect(0, 0, W, H)
  // arquibancadas com a torcida nas cores dos três primeiros
  const cores = ps.flatMap((p) => (p.par ? [p, p.par] : [p])).flatMap((p) => [p.look.c1, p.look.c1, p.look.c2]).concat('#f2f2f2', '#ffc81f', '#2a7de1')
  for (let f = 0; f < 10; f++) { ret(g, f & 1 ? '#2b2f52' : '#33385f', 0, 46 + f * 14, W, 14); for (let x = (f & 1) * 5; x < W; x += 10) { bola(g, PELE[(R() * 5) | 0], x + 3, 50 + f * 14, 3); ret(g, cores[(R() * cores.length) | 0], x, 53 + f * 14, 7, 7) } }
  for (let i = 0; i < 9; i++) { const x = 14 + i * 56 + R() * 20, y = 62 + R() * 60, k = ps[(R() * ps.length) | 0]?.look.c1 || '#fff'; if (x > 90 && x < 390) continue; ret(g, '#e9e3d2', x, y - 16, 2, 26); pol(g, k, x + 2, y - 16, x + 22, y - 13, x + 18, y - 7, x + 22, y - 2, x + 2, y - 4) }
  // painel e nome do GP
  ret(g, '#14121f', 82, 6, 316, 152); ret(g, '#e5282c', 85, 9, 310, 146); ret(g, '#c01e26', 85, 70, 310, 85); for (let x = 85; x < 395; x += 10) for (let y = 0; y < 2; y++) if ((x / 10 + y) & 1) ret(g, '#f7f7f7', x, 9 + y * 5, 10, 5)
  g.textAlign = 'center'; g.font = '30px "Jersey 10"'; g.fillStyle = '#14121f'; g.fillText(titulo.toUpperCase(), 241, 45); g.fillStyle = '#ffe45c'; g.fillText(titulo.toUpperCase(), 240, 43)
  if (pais) for (const x of [90, 342]) { ret(g, '#14121f', x - 1, 22, 50, 34); g.drawImage(bandeira(pais), x, 23) }
  // chão e degraus
  ret(g, '#3a3f58', 0, 182, W, H); ret(g, '#50567a', 0, 182, W, 3)
  LUGAR.forEach((l, i) => { const w = 104; ret(g, '#14121f', l.x - w / 2 - 2, l.y - 2, w + 4, H); ret(g, l.cor, l.x - w / 2, l.y, w, H); ret(g, tom(l.cor, 0.5), l.x - w / 2, l.y, w, 5); ret(g, tom(l.cor, -0.3), l.x + w / 2 - 8, l.y + 5, 8, H)
    g.fillStyle = '#14121f'
    if (ps[i]?.par) { g.font = '18px "Jersey 10"'; g.fillText(ps[i].nome, l.x, l.y + 17, w - 6); g.fillText(ps[i].par.nome, l.x, l.y + 31, w - 6); g.font = '26px "Jersey 10"'; g.fillText(i + 1, l.x, l.y + 52); return }
    g.font = '20px "Jersey 10"'; g.fillText(ps[i]?.nome || '', l.x, l.y + 19, w - 6); g.font = '34px "Jersey 10"'; g.fillText(i + 1, l.x, l.y + 46) })
  return c
}

// Na carreira em dupla cada piloto traz `par`, e os dois dividem o degrau.
export function abrirPodio(cv, { pilotos, titulo, pais }) {
  const id = ++vivo, ps = pilotos.slice(0, 3), g = cv.getContext('2d'), novo = visual.real, k = novo ? K : 1, fundo = novo ? cenario3d(W, H, ps, titulo, pais, LUGAR, PELE) : cenario(ps, titulo, pais), R = Math.random
  cv.width = W * k; cv.height = H * k; cv.classList.toggle('foto', novo); g.scale(k, k); g.imageSmoothingEnabled = novo; if (novo) g.imageSmoothingQuality = 'high'
  const gotas = [], papel = Array.from({ length: 70 }, () => ({ x: R() * W, y: R() * H - H, v: 24 + R() * 40, f: R() * 7, c: ['#ffc81f', '#5cf0ff', '#ff4fd8', '#6dff5c', '#fff', '#e5282c'][(R() * 6) | 0] })), luz = []
  const FOTOS = [24, 86, 178, 302, 394, 456]; let t = 0, antes = performance.now(), prox = 0.5, estouro = 0
  const passo = (ag) => {
    if (id !== vivo || !cv.isConnected) return
    requestAnimationFrame(passo); if (ag - antes < 28 || !cv.offsetParent) { if (ag - antes > 500) antes = ag; return }
    const dt = Math.min(0.1, (ag - antes) / 1000); antes = ag; t += dt
    const fase = t % 15, espuma = fase > 5 && fase < 11.5
    if (espuma && !estouro) { estouro = 1; som.fx('champanhe') } if (!espuma) estouro = 0
    g.drawImage(fundo, 0, 0, W, H)
    for (const i of [2, 1, 0]) { const p = ps[i], l = LUGAR[i]; if (!p) continue
      const lado = i === 0 ? (Math.sin(t * 1.4) > 0 ? 1 : -1) : i === 1 ? 1 : -1, pose = espuma ? 'espuma' : i === 0 || fase < 5 ? 'taca' : 'acena'
      if (pose !== 'taca') (novo ? taca3d : taca)(g, l.x - (p.par ? 0 : 38), l.y, l.cor, i ? 0.8 : 1)
      const dois = p.par ? [[p, -23, pose, p.par ? -1 : lado], [p.par, 23, pose === 'taca' ? 'acena' : pose, 1]] : [[p, 0, pose, lado]]
      for (const [q, dx, ps2, la] of dois) { const pl = PELE[(q.nome.length + q.look.num) % 5], ela = (q.bot && RIVAIS[q.nome]?.ela) || '', m = (novo && piloto3d(g, l.x + dx, l.y, q.look, pl, ps2, t + i + dx, la, l.cor, ela)) || piloto(g, l.x + dx, l.y, q.look, pl, ps2, t + i + dx, la, l.cor, ela)
      if (m.bico) for (let k = 0; k < 5; k++) { const a = -1.05 + (R() - 0.5) * 0.4, v = 130 + R() * 90; gotas.push({ x: m.bico[0], y: m.bico[1], vx: Math.cos(a) * v * m.bico[2], vy: Math.sin(a) * v, r: 1 + R() * 2.4, t: 1.3 }) } }
    }
    for (const o of gotas) { o.t -= dt; o.vy += 210 * dt; o.x += o.vx * dt; o.y += o.vy * dt; const s = o.r * 2 | 0; if (novo) { g.globalAlpha = Math.min(0.85, o.t * 1.3); bola(g, o.t > 0.7 ? '#ffffff' : '#fff0c8', o.x, o.y, o.r * 0.75); g.globalAlpha = 1 } else ret(g, o.t > 0.7 ? '#ffffff' : '#fff0b8', o.x | 0, o.y | 0, s, s) }
    for (let i = gotas.length; i--;) if (gotas[i].t <= 0 || gotas[i].y > H) gotas.splice(i, 1)
    for (const o of papel) { o.y += o.v * dt; o.f += dt * 5; if (o.y > H) { o.y = -6; o.x = R() * W } if (novo) { g.save(); g.translate(o.x + Math.sin(o.f) * 5, o.y); g.rotate(o.f * 0.7); g.scale(1, Math.cos(o.f * 1.7)); ret(g, o.c, -2, -1.3, 4, 2.6); ret(g, `rgba(255,255,255,${Math.max(0, Math.sin(o.f * 1.7)) * 0.5})`, -2, -1.3, 4, 2.6); g.restore() } else ret(g, o.c, (o.x + Math.sin(o.f) * 5) | 0, o.y | 0, 2 + Math.abs(Math.sin(o.f)) * 3, 4) }
    // flash: só um brilho na câmera, nunca a tela inteira piscando
    if ((prox -= dt) <= 0) { prox = (menosMovimento ? 1.6 : 0.35) + R() * 0.7; luz.push({ i: (R() * FOTOS.length) | 0, t: 0.16 }); som.fx('flash') }
    FOTOS.forEach((x, i) => (novo ? fotografo3d : fotografo)(g, x, novo ? 242 : 252, i, t))
    for (const f of luz) { f.t -= dt; const x = FOTOS[f.i], y = novo ? 204 : 214, k = f.t > 0.08 ? 1 : 0.55; for (let a = 0; a < 8; a++) { const q = (a * Math.PI) / 4, r = (a & 1 ? 12 : 24) * k; pol(g, '#ffffff', x + Math.cos(q - 0.5) * 4, y + Math.sin(q - 0.5) * 4, x + Math.cos(q) * r, y + Math.sin(q) * r, x + Math.cos(q + 0.5) * 4, y + Math.sin(q + 0.5) * 4) } bola(g, '#fffbe0', x, y, 7 * k) }
    for (let i = luz.length; i--;) if (luz[i].t <= 0) luz.splice(i, 1)
  }
  requestAnimationFrame(passo)
}
export const fecharPodio = () => { vivo++ }
