// Teclado, toque e controle (gamepad) viram os mesmos comandos.
const TECLAS = {
  ArrowLeft: 'esq', KeyA: 'esq', ArrowRight: 'dir', KeyD: 'dir', ArrowUp: 'gas', KeyW: 'gas', ArrowDown: 'freio', KeyS: 'freio',
  Space: 'nitro', KeyE: 'item', ShiftLeft: 'item', ShiftRight: 'item', KeyH: 'buzina', KeyC: 'retro', KeyQ: 'retro',
}
export const entrada = {
  k: {}, toque: {}, pulso: {}, auto: false, ativa: false,
  iniciar(raiz) {
    addEventListener('keydown', (e) => { const a = TECLAS[e.code]; if (!a || !this.ativa) return; e.preventDefault(); if (!e.repeat) { this.k[a] = 1; this.pulso[a] = 1 } })
    addEventListener('keyup', (e) => { const a = TECLAS[e.code]; if (a) this.k[a] = 0 })
    addEventListener('blur', () => { this.k = {}; this.toque = {} })
    // Os dedos são recalculados a cada evento: dá para deslizar de um botão para o outro sem levantar.
    const ler = (e) => {
      if (!this.ativa) return
      if (e.cancelable && e.target.closest?.('.toque')) e.preventDefault()
      const agora = {}
      for (const t of e.touches) { const b = document.elementFromPoint(t.clientX, t.clientY)?.closest?.('[data-t]'); if (b) agora[b.dataset.t] = 1 }
      for (const a in agora) if (!this.toque[a]) { this.pulso[a] = 1; navigator.vibrate?.(8) }
      this.toque = agora
      raiz.querySelectorAll('[data-t]').forEach((b) => b.classList.toggle('on', !!agora[b.dataset.t]))
    }
    for (const n of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) raiz.addEventListener(n, ler, { passive: false })
    // mouse nos botões da tela (tablets híbridos e testes)
    raiz.addEventListener('mousedown', (e) => { const b = e.target.closest('[data-t]'); if (b) { this.toque[b.dataset.t] = 1; this.pulso[b.dataset.t] = 1 } })
    addEventListener('mouseup', () => { this.toque = {} })
  },
  ler() {
    const g = { ...this.toque }; for (const a in this.k) if (this.k[a]) g[a] = 1
    let eixo = 0
    const p = [...(navigator.getGamepads?.() || [])].find((x) => x && x.connected)
    if (p) {
      eixo = Math.abs(p.axes[0]) > 0.18 ? p.axes[0] : 0
      const b = (i) => p.buttons[i]?.pressed, m = { gas: b(0) || b(7), freio: b(1) || b(6), nitro: b(2) || b(5), item: b(3) || b(4), buzina: b(10), retro: b(11) || b(8), esq: b(14), dir: b(15) }
      this.gp = this.gp || {}
      for (const a in m) { if (m[a]) { g[a] = 1; if (!this.gp[a]) this.pulso[a] = 1 } this.gp[a] = m[a] }
    }
    const r = { steer: Math.max(-1, Math.min(1, (g.dir ? 1 : 0) - (g.esq ? 1 : 0) + eixo)), gas: !!g.gas || (this.auto && !g.freio), brake: !!g.freio, gasReal: !!g.gas, pulso: this.pulso }
    this.pulso = {}
    return r
  },
}
