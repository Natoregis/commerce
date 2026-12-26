import { DO_MUNDO } from './musicas.js'
// Som 100% sintetizado: músicas originais em estilo chiptune, motor e efeitos.
// Notação: "E5.2" = nota mi da 5ª oitava por 2 semicolcheias; "-.4" = pausa. Cada linha da melodia é um compasso (16).
const M = {
  ...DO_MUNDO,
  menu: { bpm: 112, som: 'suave', bat: 'leve', baixo: 'x..x..x.x..x..x.',
    ac: ['Am', 'F', 'C', 'G', 'Am', 'F', 'Dm', 'E'],
    mel: ['A4.6 C5.2 E5.6 D5.2', 'C5.6 A4.2 F4.4 A4.4', 'G4.6 C5.2 E5.6 G5.2', 'D5.8 B4.4 D5.4', 'E5.6 C5.2 A5.6 G5.2', 'F5.4 E5.4 C5.8', 'D5.4 F5.4 A5.4 F5.4', 'E5.8 G#4.4 B4.4'] },
  asfalto: { bpm: 154, som: 'pulso', bat: 'rock', baixo: 'x.xxx.xxx.xxx.xx',
    ac: ['Em', 'C', 'D', 'Bm', 'Em', 'C', 'D', 'B', 'C', 'D', 'Em', 'G', 'C', 'D', 'B', 'B'],
    mel: ['E5.3 B4.3 E5.2 F#5.2 G5.2 F#5.2 E5.2', 'G5.3 E5.3 C5.2 D5.2 E5.2 G5.4', 'A5.3 F#5.3 D5.2 E5.2 F#5.2 A5.4', 'B5.6 A5.2 F#5.4 D5.4', 'E5.3 B4.3 E5.2 G5.2 B5.2 A5.2 G5.2', 'E5.3 G5.3 C6.2 B5.4 G5.4', 'A5.2 B5.2 A5.2 F#5.2 D5.4 F#5.4', 'D#5.4 F#5.4 B5.8',
      'E5.2 G5.2 C6.4 B5.2 G5.2 E5.4', 'F#5.2 A5.2 D6.4 C6.2 A5.2 F#5.4', 'G5.2 B5.2 E6.6 D6.2 B5.4', 'D6.4 B5.4 G5.4 B5.4', 'C6.3 B5.3 G5.2 E5.4 G5.4', 'D6.3 C6.3 A5.2 F#5.4 A5.4', 'B5.2 A5.2 F#5.2 D#5.2 B4.8', '-.4 B4.2 D#5.2 F#5.2 A5.2 B5.4'] },
  serra: { bpm: 142, som: 'suave', bat: 'rock', baixo: 'x..xx.x.x..xx.x.',
    ac: ['Dm', 'Bb', 'F', 'C', 'Dm', 'Bb', 'Gm', 'A', 'Bb', 'C', 'F', 'Dm', 'Gm', 'Bb', 'A', 'A'],
    mel: ['D5.4 F5.2 A5.6 G5.2 F5.2', 'D5.4 F5.2 Bb5.6 A5.4', 'C6.4 A5.4 F5.2 G5.2 A5.4', 'G5.6 E5.2 C5.8', 'D5.4 F5.2 A5.4 D6.2 C6.4', 'Bb5.4 A5.2 F5.6 D5.4', 'G5.2 A5.2 Bb5.4 D6.4 Bb5.4', 'A5.6 C#5.2 E5.4 A5.4',
      'D6.6 C6.2 Bb5.4 F5.4', 'E5.2 G5.2 C6.8 D6.4', 'C6.4 A5.4 F5.4 C6.4', 'D6.4 A5.4 F5.4 A5.4', 'Bb5.4 G5.4 D5.4 G5.4', 'F5.2 G5.2 Bb5.4 D6.8', 'C#6.4 A5.4 E5.4 A5.4', 'A4.2 C#5.2 E5.2 G5.2 A5.8'] },
  fabrica: { bpm: 136, som: 'serra', bat: 'quatro', baixo: '..x...x...x...x.',
    ac: ['Cm', 'Cm', 'Ab', 'Bb', 'Cm', 'Cm', 'Fm', 'G', 'Ab', 'Bb', 'Cm', 'Eb', 'Fm', 'Fm', 'G', 'G'],
    mel: ['C5.2 -.2 C5.2 Eb5.2 -.2 G5.2 F5.2 Eb5.2', 'C5.2 -.2 Bb4.2 C5.6 -.4', 'Eb5.2 -.2 Eb5.2 Ab5.2 -.2 G5.2 Eb5.4', 'F5.4 D5.4 Bb4.4 D5.4', 'C5.2 -.2 C5.2 Eb5.2 -.2 G5.2 Bb5.4', 'C6.6 Bb5.2 G5.4 Eb5.4', 'F5.2 Ab5.2 C6.4 Ab5.4 F5.4', 'G5.8 B4.4 D5.4',
      'C6.4 Ab5.2 Eb5.2 C6.4 Eb6.4', 'D6.4 Bb5.2 F5.2 D6.8', 'Eb6.4 D6.2 C6.2 G5.8', 'Bb5.4 G5.4 Eb5.4 G5.4', 'Ab5.2 G5.2 F5.4 C6.8', 'Ab5.4 C6.4 F6.8', 'D6.4 B5.4 G5.4 D5.4', 'G5.2 F5.2 D5.2 B4.2 G4.8'] },
  neon: { bpm: 146, som: 'pulso', bat: 'quatro', baixo: 'x.x.x.x.x.x.x.x.',
    ac: ['F#m', 'D', 'A', 'E', 'F#m', 'D', 'E', 'C#', 'D', 'E', 'F#m', 'A', 'D', 'E', 'C#', 'C#'],
    mel: ['F#5.2 A5.2 C#6.4 B5.2 A5.2 F#5.4', 'D5.2 F#5.2 A5.4 F#5.8', 'E5.2 A5.2 C#6.4 B5.2 C#6.2 A5.4', 'G#5.6 E5.2 B4.8', 'F#5.2 A5.2 C#6.4 E6.4 C#6.4', 'D6.4 C#6.2 A5.2 F#5.8', 'E5.4 G#5.4 B5.4 E6.4', 'C#6.8 G#5.4 F5.4',
      'F#6.4 E6.2 D6.2 A5.8', 'G#5.2 B5.2 E6.4 D6.2 B5.2 G#5.4', 'A5.2 C#6.2 F#6.6 E6.2 C#6.4', 'E6.4 C#6.4 A5.4 C#6.4', 'D6.3 C#6.3 A5.2 F#5.8', 'E6.3 D6.3 B5.2 G#5.8', 'C#6.2 B5.2 G#5.2 F5.2 C#5.8', 'C#5.2 F5.2 G#5.2 C#6.2 F6.4 G#6.4'] },
  final: { bpm: 164, som: 'serra', bat: 'rock', baixo: 'xxx.xxx.xxx.xxx.',
    ac: ['Am', 'Am', 'F', 'G', 'Am', 'C', 'Dm', 'E', 'F', 'G', 'C', 'Am', 'Dm', 'F', 'E', 'E'],
    mel: ['A5.2 E5.2 A5.2 B5.2 C6.4 B5.2 A5.2', 'E6.6 D6.2 C6.4 A5.4', 'F5.2 A5.2 C6.4 A5.2 C6.2 F6.4', 'G6.4 D6.4 B5.4 G5.4', 'A5.2 E5.2 A5.2 B5.2 C6.4 E6.4', 'G6.4 E6.4 C6.4 G5.4', 'F6.4 D6.2 A5.2 F5.4 A5.4', 'G#5.4 B5.4 E6.8',
      'A6.4 G6.2 F6.2 C6.8', 'B6.4 A6.2 G6.2 D6.8', 'G6.3 E6.3 C6.2 E6.4 G6.4', 'A6.6 E6.2 C6.4 A5.4', 'D6.2 F6.2 A6.4 F6.4 D6.4', 'C6.2 F6.2 A6.4 G6.2 F6.2 C6.4', 'E6.2 D6.2 B5.2 G#5.2 E5.8', 'E5.2 G#5.2 B5.2 D6.2 E6.8'] },
}
const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
const midi = (n) => { const m = /^([A-G])([#b]?)(\d)$/.exec(n); return 12 * (+m[3] + 1) + SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) }
const hz = (m) => 440 * 2 ** ((m - 69) / 12)
const acorde = (a) => { const m = /^([A-G])([#b]?)(m?)$/.exec(a), r = SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); return [r, r + (m[3] ? 3 : 4), r + 7] }
for (const s of Object.values(M)) {
  s.acordes = s.ac.map(acorde)
  s.notas = s.mel.map((l, i) => { let t = 0; const r = {}; for (const q of l.split(' ')) { const [n, d] = q.split('.'); if (n !== '-') r[t] = [hz(midi(n)), +d]; t += +d } if (t !== (s.n || 16)) console.warn('compasso torto', i, l, t); return r })
}
export const MUSICAS = Object.keys(M)

class Som {
  constructor() { this.vm = 0.6; this.ve = 0.8; this.atual = null }
  ligar() { // só pode ser chamado depois de um toque ou clique
    if (this.c) { if (this.c.state !== 'running') this.c.resume(); return }
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return
    const c = (this.c = new AC())
    const lim = c.createDynamicsCompressor(); lim.connect(c.destination)
    this.gm = c.createGain(); this.ge = c.createGain(); this.gm.connect(lim); this.ge.connect(lim)
    this.volumes(this.vm, this.ve)
    this.eco = c.createDelay(1); const fb = c.createGain(), ge = c.createGain(); fb.gain.value = 0.34; ge.gain.value = 0.28; this.eco.connect(fb); fb.connect(this.eco); this.eco.connect(ge); ge.connect(this.gm)
    const n = c.createBuffer(1, c.sampleRate, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    this.ru = n
    const L = 24, im = new Float32Array(L), re = new Float32Array(L); for (let k = 1; k < L; k++) im[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * 0.25)
    this.pulso = c.createPeriodicWave(re, im)
    if (this.pedida) { const m = this.pedida; this.pedida = null; this.musica(m) }
  }
  volumes(m, e) { this.vm = m; this.ve = e; if (this.c) { this.gm.gain.value = m * 0.5; this.ge.gain.value = e } }

  musica(nome) {
    if (!this.c) { this.pedida = nome; return }
    if (this.atual === nome) return
    this.atual = nome; clearInterval(this.rel)
    if (!nome) return
    // "egito:-3:-12" é a mesma música 3 semitons abaixo e 12 bpm mais lenta: pistas do mesmo país não soam iguais
    const [base, tom, bpm] = nome.split(':')
    this.passo = 0; this.prox = this.c.currentTime + 0.08
    const s = { ...M[base], bpm: M[base].bpm + (+bpm || 0), tom: +tom || 0 }; this.eco.delayTime.value = (60 / s.bpm) * 0.75
    this.rel = setInterval(() => { // agenda um pouco à frente para nunca engasgar
      if (this.c.state !== 'running') { this.prox = this.c.currentTime + 0.1; return }
      if (this.prox < this.c.currentTime - 0.3) this.prox = this.c.currentTime + 0.05
      while (this.prox < this.c.currentTime + 0.22) { this.tocar(s, this.passo++, this.prox); this.prox += 15 / s.bpm }
    }, 60)
  }
  nota(tipo, f, t, d, v, corte, eco) {
    const c = this.c, o = c.createOscillator(), g = c.createGain(), l = c.createBiquadFilter()
    if (tipo === 'pulso') o.setPeriodicWave(this.pulso); else o.type = tipo
    o.frequency.value = f; l.type = 'lowpass'; l.frequency.value = corte
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.008); g.gain.setValueAtTime(v * 0.8, t + d * 0.6); g.gain.exponentialRampToValueAtTime(0.0008, t + d)
    o.connect(l); l.connect(g); g.connect(this.gm); if (eco) g.connect(this.eco); o.start(t); o.stop(t + d + 0.02)
    return o
  }
  bate(k, t, forte) {
    const c = this.c, g = c.createGain(); g.connect(this.gm)
    const som = { t: ['triangle', 880, 620, 0.06, 0.3], g: ['square', 1180, 1180, 0.09, 0.05], m: ['sine', forte ? 130 : 105, 58, 0.3, forte ? 0.8 : 0.5] }[k]
    if (som) { const [tp, a, b, d, v] = som, o = c.createOscillator(); o.type = tp; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(g); o.start(t); o.stop(t + d + 0.02); return }
    if (k === 'b') { const o = c.createOscillator(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12); g.gain.setValueAtTime(0.75, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18); o.connect(g); o.start(t); o.stop(t + 0.2); return }
    const n = c.createBufferSource(), f = c.createBiquadFilter(), d = k === 'c' ? 0.16 : k === 'o' ? 0.12 : 0.035
    n.buffer = this.ru; f.type = k === 'c' ? 'bandpass' : 'highpass'; f.frequency.value = k === 'c' ? 1900 : 7500; f.Q.value = 0.6
    g.gain.setValueAtTime(k === 'c' ? 0.5 : 0.13, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); n.connect(f); f.connect(g); n.start(t, Math.random() * 0.5, d + 0.02)
  }
  tocar(s, p, t) {
    const N = s.n || 16, u = 15 / s.bpm, comp = ((p / N) | 0) % s.ac.length, i = p % N, volta = (p / (N * s.ac.length)) | 0, ac = s.acordes[comp].map((x) => x + s.tom), leve = s.bat === 'leve'
    // baixo
    if (s.baixo[i] === 'x') { const r = ac[0] + (i % 8 === 6 && N === 16 ? 12 : 0); this.nota('sawtooth', hz(36 + r), t, u * 1.7, 0.3, 620) }
    // harmonia: acordes marcados (acomp) ou arpejo, que muda de desenho a cada repetição
    if (s.acomp) { if (s.acomp[i] === 'x') for (const x of ac) this.nota('triangle', hz(60 + x), t, u * 1.3, 0.11, 2400, true) }
    else {
      const ord = volta & 1 ? [0, 2, 1, 2, 3, 2, 1, 2] : [0, 1, 2, 3, 2, 1, 2, 1], q = ord[i % 8], n = 60 + (q === 3 ? ac[0] + 12 : ac[q])
      if (!leve || i % 2 === 0) this.nota('pulso', hz(n), t, u * 1.1, 0.075, 2600, true)
    }
    // melodia, com segunda voz uma terça/quarta abaixo depois da primeira passada
    const m = s.notas[comp][i]
    if (m && !(!leve && volta % 3 === 2 && comp < 4)) {
      const [tp, v, corte, cola] = { pulso: ['pulso', 0.2, 4200], suave: ['triangle', 0.36, 4200], serra: ['sawtooth', 0.13, 4200], corda: ['sawtooth', 0.2, 2600, 1], sanfona: ['square', 0.1, 2200], metal: ['sawtooth', 0.17, 2000] }[s.som]
      const f = m[0] * 2 ** (s.tom / 12), d = Math.min(m[1], cola ? 3 : 99) * u * 0.96 // corda: nota curta, como bandolim ou cavaquinho
      const o = this.nota(tp, f, t, d, v, corte, true), o2 = this.nota(tp, f, t, d, v * 0.55, corte * 0.75); o2.detune.value = s.som === 'sanfona' ? 16 : 9
      if (m[1] >= 4 && !cola) { const l = this.c.createOscillator(), lg = this.c.createGain(); l.frequency.value = 5.6; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(16, t + d * 0.7); l.connect(lg); lg.connect(o.detune); l.start(t); l.stop(t + d) }
      if (volta > 0) { const alvo = 69 + 12 * Math.log2(f / 440); let h = Math.round(alvo) - 3; while (!ac.some((a) => (a - h) % 12 === 0)) h--; this.nota(tp, hz(h), t, d, v * 0.5, corte * 0.6) }
    }
    // bateria
    if (typeof s.bat === 'object') { for (const k in s.bat) if (s.bat[k][i] !== '.') this.bate(k, t, s.bat[k][i] === 'X'); return }
    const vira = comp % 8 === 7 && i >= 12
    if (s.bat === 'rock') { if (i === 0 || i === 6 || i === 8 || (i === 11 && comp & 1)) this.bate('b', t); if (i === 4 || i === 12 || vira) this.bate('c', t); if (i % 2 === 0) this.bate(i === 14 ? 'o' : 'h', t) }
    if (s.bat === 'quatro') { if (i % 4 === 0) this.bate('b', t); if (i === 4 || i === 12 || vira) this.bate('c', t); this.bate(i % 4 === 2 ? 'o' : 'h', t) }
    if (leve) { if (i === 0 || i === 10) this.bate('b', t); if (i === 8) this.bate('c', t); if (i % 4 === 2) this.bate('h', t) }
  }

  // ---- motor: rpm sobe dentro da marcha e cai na troca ----
  motor(liga) {
    if (!this.c) return
    if (this.mt) { const m = this.mt; this.mt = null; m.g.gain.setTargetAtTime(0, this.c.currentTime, 0.08); setTimeout(() => { m.o.forEach((o) => o.stop()); m.g.disconnect() }, 500) }
    if (!liga) return
    const c = this.c, g = c.createGain(), f = c.createBiquadFilter(), o = [1, 0.5, 1.01].map((k, i) => { const x = c.createOscillator(); x.type = i === 1 ? 'square' : 'sawtooth'; const gg = c.createGain(); gg.gain.value = i === 1 ? 0.5 : 0.35; x.connect(gg); gg.connect(f); x.start(); x.k = k; return x })
    const n = c.createBufferSource(), nf = c.createBiquadFilter(), ng = c.createGain(); n.buffer = this.ru; n.loop = true; nf.type = 'bandpass'; nf.frequency.value = 1500; nf.Q.value = 1.5; ng.gain.value = 0; n.connect(nf); nf.connect(ng); ng.connect(this.ge); n.start(); o.push(n); n.k = 0
    f.type = 'lowpass'; f.frequency.value = 700; g.gain.value = 0; f.connect(g); g.connect(this.ge)
    this.mt = { g, f, o, ng, nf }
  }
  girar(rpm, gas, chiado, terra) {
    if (!this.mt) return
    const t = this.c.currentTime, m = this.mt, f = 52 + rpm * 150
    m.o.forEach((o) => { if (o.k) o.frequency.setTargetAtTime(f * o.k, t, 0.03) })
    m.f.frequency.setTargetAtTime(420 + rpm * 1500 + (gas ? 500 : 0), t, 0.05); m.g.gain.setTargetAtTime(gas ? 0.085 : 0.05, t, 0.05)
    m.nf.frequency.setTargetAtTime(terra ? 300 : 1700, t, 0.05); m.ng.gain.setTargetAtTime(chiado ? 0.16 : terra ? 0.3 : 0, t, 0.05)
  }

  // ---- efeitos ----
  bip(f, d = 0.1, tipo = 'square', v = 0.16, ate, atraso = 0) {
    if (!this.c) return
    const c = this.c, t = c.currentTime + atraso, o = c.createOscillator(), g = c.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + d)
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(g); g.connect(this.ge); o.start(t); o.stop(t + d + 0.02)
  }
  chiado(f, d, v, tipo = 'lowpass', ate) {
    if (!this.c) return
    const c = this.c, t = c.currentTime, n = c.createBufferSource(), l = c.createBiquadFilter(), g = c.createGain(); n.buffer = this.ru; n.loop = true; l.type = tipo; l.frequency.setValueAtTime(f, t); if (ate) l.frequency.exponentialRampToValueAtTime(ate, t + d)
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); n.connect(l); l.connect(g); g.connect(this.ge); n.start(t, Math.random() * 0.5); n.stop(t + d)
  }
  fx(n, a) {
    if (!this.c) return
    const b = (...x) => this.bip(...x), r = (...x) => this.chiado(...x)
    switch (n) {
      case 'clique': return b(660, 0.05, 'square', 0.07)
      case 'ok': b(660, 0.07); return b(990, 0.12, 'square', 0.14, 0, 0.07)
      case 'erro': return b(180, 0.2, 'sawtooth', 0.14, 110)
      case 'grana': b(988, 0.07); return b(1319, 0.25, 'square', 0.14, 0, 0.07)
      case 'saco': return [784, 988, 1175, 1568].forEach((f, i) => b(f, 0.14, 'square', 0.13, 0, i * 0.055))
      case 'pega': b(520, 0.16, 'triangle', 0.3, 1040); return
      case 'caixa': return [523, 659, 784, 1047, 784, 1047].forEach((f, i) => b(f, 0.09, 'triangle', 0.24, 0, i * 0.05))
      case 'nitro': r(500, 1.1, 0.5, 'bandpass', 4200); return b(110, 0.7, 'sawtooth', 0.16, 420)
      case 'turbo': return b(300, 0.4, 'sawtooth', 0.13, 1300)
      case 'oleo': r(900, 0.5, 0.45, 'lowpass', 160); return b(420, 0.55, 'sine', 0.3, 90)
      case 'poca': return r(2600, 0.35, 0.4, 'bandpass', 700)
      case 'gelo': return [2100, 2600, 3100].forEach((f, i) => b(f, 0.08, 'sine', 0.13, 0, i * 0.04))
      case 'palete': r(1500, 0.35, 0.8, 'lowpass', 200); b(170, 0.1, 'square', 0.25, 70); return b(240, 0.08, 'square', 0.18, 90, 0.07)
      case 'batida': r(900, 0.28, 0.35 + a * 0.5, 'lowpass', 120); return b(110, 0.18, 'square', 0.22, 45)
      case 'salto': return b(260, 0.35, 'triangle', 0.3, 720)
      case 'pouso': return r(400, 0.16, 0.6, 'lowpass', 90)
      case 'pulso': b(1700, 0.4, 'sawtooth', 0.16, 70); return r(3000, 0.4, 0.22, 'highpass')
      case 'escudo': b(700, 0.25, 'sine', 0.3, 1400); return
      case 'luz': return b(440, 0.26, 'square', 0.2)
      case 'verde': return b(880, 0.7, 'square', 0.22)
      case 'volta': b(784, 0.1); return b(1175, 0.2, 'square', 0.15, 0, 0.1)
      case 'flash': r(5200, 0.05, 0.12, 'highpass'); return b(2400, 0.03, 'square', 0.03)
      case 'champanhe': r(700, 0.12, 0.7, 'lowpass', 160); b(300, 0.09, 'sine', 0.4, 900); return setTimeout(() => this.chiado(3200, 1.4, 0.22, 'bandpass', 1500), 90)
      case 'torcida': return r(900, 2.6, 0.3, 'bandpass', 1300)
      case 'chegada': return [523, 523, 523, 698, 880, 784, 880, 1047].forEach((f, i) => b(f, i === 7 ? 0.7 : 0.13, 'square', 0.16, 0, [0, 0.12, 0.24, 0.36, 0.52, 0.68, 0.8, 0.92][i]))
      case 'emoji': b(740, 0.06, 'triangle', 0.3, 990); return b(1110, 0.1, 'triangle', 0.3, 1480, 0.07)
      case 'buzina':
        if (a === 1) { b(147, 0.8, 'sawtooth', 0.3); return b(185, 0.8, 'sawtooth', 0.26) }
        if (a === 2) return [392, 392, 392, 523, 659].forEach((f, i) => { b(f, 0.13, 'sawtooth', 0.4, 0, i * 0.13) })
        if (a === 3) { b(520, 0.13, 'sawtooth', 0.44, 260); return b(500, 0.16, 'sawtooth', 0.44, 230, 0.18) }
        for (const t of [0, 0.16]) { b(415, 0.11, 'square', 0.22, 0, t); b(523, 0.11, 'square', 0.22, 0, t) }
    }
  }
}
export const som = new Som()
