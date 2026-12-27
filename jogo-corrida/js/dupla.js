// Carreira em dupla: cada par de nomes tem a sua viagem, guardada igual nos dois aparelhos.
// `seq` cresce a cada gravação; quando as cópias diferem, vale a mais nova.
import { CARREIRA, duros, DIFICULDADES, DINHEIRO_INICIAL, NIVEL_MAX, PECAS, limparNome, limparVisual } from './data.js'

const CHAVE = 'copa-nitro-duplas', MAX = 12
export const PASSA_DUPLA = 2 // são 4 duplas; as 2 melhores seguem viagem
export const nomeChave = (n) => limparNome(n).toLowerCase()
export const chaveDupla = (a, b) => [nomeChave(a), nomeChave(b)].sort().join('|')
export const novaDupla = () => ({ seq: 0, aberta: 0, medalhas: [], duro: [], dif: 'normal', pil: {}, foto: null })

const int = (v, a, b) => Math.max(a, Math.min(b, Math.trunc(+v) || 0))
const limparUp = (u) => Object.fromEntries(PECAS.map((p) => [p.id, int(u?.[p.id], 0, NIVEL_MAX)]))
function limparPil(v) {
  const pil = {}
  for (const [n, p] of Object.entries(v || {}).slice(0, 2)) if (n !== '__proto__') pil[nomeChave(n)] = { grana: int(p?.grana ?? DINHEIRO_INICIAL, 0, 999999), up: limparUp(p?.up) }
  return pil
}
export function limparDupla(d) {
  if (!d || typeof d !== 'object') return null
  const pil = limparPil(d.pil)
  const f = d.foto, n = int(f?.n, 0, CARREIRA.length - 1)
  return {
    seq: int(d.seq, 0, 1e9), aberta: int(d.aberta, 0, CARREIRA.length), medalhas: Array.from({ length: CARREIRA.length }, (_, i) => int(d.medalhas?.[i], 0, 3)), duro: duros(d), aberto: !!d.aberto,
    dif: DIFICULDADES.some((x) => x.id === d.dif) ? d.dif : 'normal', pil,
    foto: f && Array.isArray(f.js) && f.js.length <= 8 ? { n, ini: f.ini && limparPil(f.ini), duro: f.duro !== false, etapa: int(f.etapa, 0, CARREIRA[n].pistas.length), js: f.js.map((j) => ({ bot: !!j?.bot, nome: limparNome(j?.nome), look: limparVisual(j?.look || {}), up: limparUp(j?.up), ...(j?.grana >= 0 && { grana: int(j.grana, 0, 999999) }), pts: int(j?.pts, 0, 99), vit: int(j?.vit, 0, 9) })) } : null,
  }
}
let D = {}
try { D = JSON.parse(localStorage.getItem(CHAVE)) || {} } catch {}
export const lerDupla = (k) => (Object.hasOwn(D, k) ? limparDupla(D[k]) : null)
export function guardarDupla(k, bruto) {
  const d = limparDupla(bruto); if (!d || typeof k !== 'string' || k.length > 40 || k === '__proto__' || d.seq < (lerDupla(k)?.seq ?? -1)) return
  delete D[k]; D[k] = d; for (const velha of Object.keys(D).slice(0, -MAX)) delete D[velha]
  try { localStorage.setItem(CHAVE, JSON.stringify(D)) } catch {}
}
export const maisLonge = () => Object.keys(D).reduce((m, k) => Math.max(m, lerDupla(k).aberta), 0)
