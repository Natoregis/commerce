// Teclado, toque e controle (gamepad) viram os mesmos comandos.
const TECLAS = {
  ArrowLeft: 'esq', KeyA: 'esq', ArrowRight: 'dir', KeyD: 'dir', ArrowUp: 'gas', KeyW: 'gas', ArrowDown: 'freio', KeyS: 'freio',
  Space: 'nitro', KeyE: 'item', ShiftLeft: 'item', ShiftRight: 'item', KeyH: 'buzina', KeyC: 'retro', KeyQ: 'retro',
  Digit1: 'e0', Digit2: 'e1', Digit3: 'e2', Digit4: 'e3', Digit5: 'e4', Digit6: 'e5',
}
export const entrada = {
  k: {}, toque: {}, pulso: {}, eixo: 0, auto: false, ativa: false,
  iniciar(raiz) {
    addEventListener('keydown', (e) => { const a = TECLAS[e.code]; if (!a || !this.ativa) return; e.preventDefault(); if (!e.repeat) { this.k[a] = 1; this.pulso[a] = 1 } })
    addEventListener('keyup', (e) => { const a = TECLAS[e.code]; if (a) this.k[a] = 0 })
    this.largar = () => { this.k = {}; this.toque = {}; this.pulso = {}; soltar(); raiz.querySelectorAll('[data-t]').forEach((b) => b.classList.remove('on')) }
    addEventListener('blur', () => this.largar())
    // Analógico: nasce onde o dedo encosta. Se o dedo passa da borda, o centro vai junto,
    // então basta voltar um pouco para virar para o outro lado.
    const zona = raiz.querySelector('.alav'), aro = zona.querySelector('.aro'), pino = aro.firstElementChild
    let cx = null, cy = 0
    const soltar = () => { cx = null; this.eixo = 0; aro.style.transform = pino.style.transform = ''; zona.classList.remove('on') }
    const mover = (x, y) => {
      const z = zona.getBoundingClientRect(), R = aro.offsetWidth * 0.36, casaX = z.left + aro.offsetLeft + aro.offsetWidth / 2, casaY = z.top + aro.offsetTop + aro.offsetHeight / 2
      if (cx === null) { cx = x; cy = Math.min(casaY + 8, y); zona.classList.add('on') }
      if (x > cx + R) cx = x - R; else if (x < cx - R) cx = x + R
      cx = Math.max(casaX - 8, Math.min(casaX + R * 0.8, cx)) // sem invadir os outros botões
      const v = Math.max(-1, Math.min(1, (x - cx) / R)), folga = 0.1
      this.eixo = Math.abs(v) < folga ? 0 : Math.sign(v) * (Math.abs(v) - folga) / (1 - folga)
      aro.style.transform = `translate(${cx - casaX}px, ${cy - casaY}px)`
      pino.style.transform = `translate(${v * R}px, ${Math.max(-R, Math.min(R, y - cy)) * 0.5}px)`
    }
    // Os dedos são recalculados a cada evento: dá para deslizar de um botão para o outro sem levantar.
    const ler = (e) => {
      if (!this.ativa) { this.toque = {}; soltar(); return }
      if (e.cancelable && e.target.closest?.('.toque')) e.preventDefault()
      const agora = {}
      let dedo = null
      for (const t of e.touches) {
        if (t.target.closest?.('.alav')) { dedo ||= t; continue } // quem começou no analógico não aperta outros botões no caminho
        const b = document.elementFromPoint(t.clientX, t.clientY)?.closest?.('[data-t]'); if (b) agora[b.dataset.t] = 1
      }
      if (dedo) { if (dedo.identifier !== this.dedoId) soltar(); this.dedoId = dedo.identifier; mover(dedo.clientX, dedo.clientY) } else soltar()
      for (const a in agora) if (!this.toque[a]) { this.pulso[a] = 1; navigator.vibrate?.(8) }
      this.toque = agora
      raiz.querySelectorAll('[data-t]').forEach((b) => b.classList.toggle('on', !!agora[b.dataset.t]))
    }
    for (const n of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) raiz.addEventListener(n, ler, { passive: false })
    // mouse nos botões da tela (tablets híbridos e testes)
    raiz.addEventListener('mousedown', (e) => { const b = e.target.closest('[data-t]'); if (b) { this.toque[b.dataset.t] = 1; this.pulso[b.dataset.t] = 1 } })
    let arrasta = false
    zona.addEventListener('mousedown', (e) => { if (this.ativa) { arrasta = true; mover(e.clientX, e.clientY) } })
    addEventListener('mousemove', (e) => { if (arrasta) mover(e.clientX, e.clientY) })
    addEventListener('mouseup', () => { this.toque = {}; if (arrasta) { arrasta = false; soltar() } })
  },
  ler() {
    const g = { ...this.toque }; for (const a in this.k) if (this.k[a]) g[a] = 1
    let eixo = this.eixo
    const p = [...(navigator.getGamepads?.() || [])].find((x) => x && x.connected)
    if (p) {
      if (Math.abs(p.axes[0]) > 0.18) eixo += p.axes[0]
      const b = (i) => p.buttons[i]?.pressed, m = { gas: b(0) || b(7), freio: b(1) || b(6), nitro: b(2) || b(5), item: b(3) || b(4), buzina: b(10), retro: b(11) || b(8), esq: b(14), dir: b(15) }
      this.gp = this.gp || {}
      for (const a in m) { if (m[a]) { g[a] = 1; if (!this.gp[a]) this.pulso[a] = 1 } this.gp[a] = m[a] }
    }
    const r = { steer: Math.max(-1, Math.min(1, (g.dir ? 1 : 0) - (g.esq ? 1 : 0) + eixo)), gas: !!g.gas || (this.auto && !g.freio), brake: !!g.freio, gasReal: !!g.gas, pulso: this.pulso }
    this.pulso = {}
    return r
  },
}
