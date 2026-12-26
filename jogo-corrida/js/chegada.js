// Chegada em câmera lenta: guarda os últimos segundos de todos os carros e repete o momento em que o primeiro cruza a linha.
const ANTES = 1.4, PERTO = 0.35, PARADA = 0.8, COLADO = 0.7
const V1 = 0.45, V2 = 0.16, V3 = 0.3 // velocidade: chegando, em cima da linha e depois dela
const ATE_LINHA = (ANTES - PERTO) / V1 + PERTO / V2
const junto = (f) => f.length > 1 && f[1].tempo - f[0].tempo < COLADO
// quanto dura a cena; a sala usa isto para saber quando mostrar o resultado
export const duracao = (f) => ATE_LINHA + PARADA + (junto(f) ? (f[1].tempo - f[0].tempo) / V3 + 0.7 : 1.4)

export class Chegada {
  constructor(fim) { this.fim = fim; this.fita = []; this.r = -1 }
  gravar(t, carros, t1) { // carros: [id, dist, x, y, vel, dir, sinais]; t1 = quando o primeiro chegou
    if (t1 !== undefined && t > t1 + 3.5) return
    this.fita.push({ t, c: new Map(carros.map((c) => [c[0], c])) })
    const corte = (t1 ?? t) - 3.5; while (this.fita.length && this.fita[0].t < corte) this.fita.shift()
  }
  quando(id) { // em que instante da fita este carro cruzou a linha
    for (let i = 1; i < this.fita.length; i++) { const a = this.fita[i - 1], b = this.fita[i], p = a.c.get(id)?.[1], q = b.c.get(id)?.[1]; if (p < this.fim && q >= this.fim) return a.t + ((this.fim - p) / (q - p)) * (b.t - a.t) }
    return null
  }
  // f = tempos oficiais. Pela rede, cada aparelho vê os amigos com um pequeno atraso: aqui cada carro é acertado
  // para cruzar a linha exatamente no seu tempo oficial, então todos veem a mesma chegada.
  comecar(f) {
    this.f = f; this.r = 0; this.linha = this.quando(f[0].id); this.ajuste = new Map()
    if (this.linha === null || this.fita[0].t > this.linha - ANTES) { this.linha = null; return }
    for (const x of f) { const q = this.quando(x.id), k = q === null ? 0 : q - this.linha - (x.tempo - f[0].tempo); this.ajuste.set(x.id, Math.abs(k) < 2 ? k : 0) }
  }
  onde(id, t) {
    const F = this.fita; t += this.ajuste.get(id) || 0
    let i = 1; while (i < F.length - 1 && F[i].t < t) i++
    const a = F[i - 1].c.get(id), b = F[i].c.get(id); if (!a || !b) return null
    const k = Math.max(0, Math.min(1.5, (t - F[i - 1].t) / Math.max(0.001, F[i].t - F[i - 1].t))), m = (n) => a[n] + (b[n] - a[n]) * k
    return { id, dist: m(1), x: m(2), y: m(3), vel: m(4), dir: b[5], f: b[6] }
  }
  // avança a cena; devolve { passou, vel, carros, dist, x } ou só { passou } quando este aparelho não tem a fita (entrou no meio)
  quadro(dt) {
    const r = (this.r += dt), passou = r >= ATE_LINHA, a = (ANTES - PERTO) / V1
    if (this.linha === null) return { passou }
    const s = r < a ? -ANTES + r * V1 : !passou ? -PERTO + (r - a) * V2 : Math.max(0, r - ATE_LINHA - PARADA) * V3
    const carros = [...this.fita[0].c.keys()].map((id) => this.onde(id, this.linha + s)).filter(Boolean)
    const p = carros.find((c) => c.id === this.f[0].id), q = junto(this.f) && carros.find((c) => c.id === this.f[1].id)
    const v = r < a ? V1 : !passou ? V2 : r < ATE_LINHA + PARADA ? 0 : V3
    // a câmera vem colada em quem ganhou e para na linha: dali se vê o segundo chegar
    const folga = q ? Math.min(700, Math.max(0, this.fim - this.onde(q.id, this.linha).dist)) : 0
    if (!passou) this.cx = p.x
    return { passou, vel: v, carros, dist: Math.min(p.dist, this.fim) - 60 - folga, x: this.cx * 0.7 }
  }
}
