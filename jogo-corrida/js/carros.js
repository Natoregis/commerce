// Carros modelados em 3D por código: o perfil de lado e a largura geram a lataria; lanternas, vidros e frisos são pintados por cima.
// Medidas em metros. x = lado, y = altura, z = da traseira (0) até a frente (L). O resultado vira uma figura por posição do volante.
import { tela, tom } from './sprites.js'
const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mis = (a, b, t) => a + (b - a) * t
export const REAL_W = 200, REAL_H = 130, ESC = 3.4, POR_M = 55, PE = 28 // tamanho da figura (na mesma unidade dos carros antigos), pontos por metro e folga embaixo para a sombra
// Câmera: na pista ela tem de ser a mesma da estrada (alta e perto), senão o carro parece colado por cima. ESTUDIO é a da oficina e a do retrovisor.
const ESTUDIO = [6.6, 2.05], ALTA = 2.5, LARGO = 1.07, BAIXO = 0.95
const camera = (D) => (D ? [D, ALTA] : ESTUDIO), pisa = ([D, H], M, frente) => H * (1 - D / (D + (frente ? M.L - M.rf : M.rz))) // altura na figura em que o pneu mais perto toca o chão

// topo = perfil visto de lado; vt/vf = onde ficam o vidro de trás e o para-brisa (z); lat = janelas laterais; hw = meia largura; tw = meia largura do teto
export const MODELOS = {
  faisca: { L: 3.8, hw: 0.80, tw: 0.60, base: 0.27, cinta: 0.90, topo: [[0.05, 0.91], [0.13, 0.94], [0.52, 1.35], [0.85, 1.39], [1.8, 1.39], [2.42, 0.97], [3.72, 0.86]], vt: [0.17, 0.48], vf: [1.92, 2.38], rz: 0.68, rf: 3.05, r: 0.285, quina: 0.05, aro: 'estrela', frente: 'reta',
    lat: [[0.62, 0.95, 0.80, 1.28, 1.13, 1.30, 1.13, 0.95], [1.19, 0.95, 1.19, 1.30, 1.78, 1.30, 2.14, 0.97]], porta: [1.16, 2.2], preto: 1,
    tras(D, f) { D.p('plastico', '#17171d', 0, 0.44, 0.79, 0.24, 0.03); D.p('luz', '#c3161c', 0, 0.505, 0.79, 0.022); D.lente([[0.46, 0.66], [0.765, 0.66], [0.765, 0.86], [0.46, 0.86]], (l) => { l(0.46, 0.66, 0.10, 0.20, '#d8d8e0', 0.2); l(0.565, 0.66, 0.2, 0.125, '#d01a1e', 1); l(0.565, 0.79, 0.2, 0.07, '#ff8a1e', 0.35) }); D.p('plastico', '#1b1b22', 0, 0.76, 0.45, 0.19); D.placa(0.76); D.txt('GOL', -0.62, 0.61, 0.07); D.txt('TURBO', 0.60, 0.61, 0.07, '#e23a3a'); D.limpador(0.98) } },
  civic93: { L: 4.05, hw: 0.85, tw: 0.60, base: 0.24, cinta: 0.86, topo: [[0.05, 0.86], [0.16, 0.90], [0.78, 1.29], [1.1, 1.34], [1.85, 1.34], [2.85, 0.90], [3.95, 0.70]], vt: [0.19, 0.76], vf: [1.98, 2.78], rz: 0.74, rf: 3.28, r: 0.285, quina: 0.13, aro: 'cinco', frente: 'fina',
    lat: [[0.72, 0.92, 0.98, 1.24, 1.26, 1.26, 1.26, 0.92], [1.32, 0.92, 1.32, 1.27, 1.90, 1.27, 2.50, 0.93]], porta: [1.29, 2.55],
    tras(D) { D.linha(0.60); D.lente([[0.40, 0.665], [0.83, 0.68], [0.83, 0.80], [0.40, 0.80]], (l) => { l(0.40, 0.66, 0.43, 0.14, '#c8141c', 1); l(0.40, 0.66, 0.14, 0.06, '#e8e8ee', 0.2); l(0.70, 0.66, 0.14, 0.06, '#ff8a1e', 0.35) }); D.nicho(0.45); D.txt('CIVIC', -0.60, 0.61, 0.055); D.txt('VTi', 0.62, 0.61, 0.06, '#e23a3a'); D.limpador(0.93) } },
  cobra: { L: 4.45, hw: 0.86, tw: 0.61, base: 0.24, cinta: 0.92, topo: [[0.05, 0.96], [0.18, 1.0], [0.68, 1.02], [1.32, 1.34], [1.6, 1.38], [2.15, 1.38], [3.02, 0.96], [4.35, 0.74]], vt: [0.74, 1.27], vf: [2.25, 2.95], rz: 0.86, rf: 3.55, r: 0.285, quina: 0.12, aro: 'multi', frente: 'fina',
    lat: [[1.12, 0.97, 1.40, 1.28, 1.72, 1.31, 1.72, 0.97], [1.78, 0.97, 1.78, 1.31, 2.18, 1.31, 2.72, 0.98]], porta: [1.75, 2.75], porta2: 1.05,
    tras(D) { D.linha(0.60); D.lente([[0.38, 0.74], [0.42, 0.90], [0.85, 0.92], [0.85, 0.70], [0.60, 0.70]], (l) => { l(0.36, 0.68, 0.5, 0.26, '#c8141c', 1); l(0.40, 0.68, 0.2, 0.085, '#e8e8ee', 0.2); l(0.62, 0.70, 0.24, 0.07, '#ff8a1e', 0.35) }); D.nicho(0.78); D.p('metal', '#d9dce6', 0, 0.875, 0.30, 0.022); D.txt('CIVIC', -0.56, 0.635, 0.055); D.txt('EX', 0.62, 0.635, 0.055) } },
  supra: { L: 4.5, hw: 0.93, tw: 0.60, base: 0.22, cinta: 0.87, topo: [[0.05, 0.88], [0.16, 0.93], [0.42, 0.95], [1.35, 1.23], [1.7, 1.275], [2.1, 1.275], [3.0, 0.90], [4.4, 0.62]], vt: [0.50, 1.34], vf: [2.18, 2.94], rz: 0.88, rf: 3.45, r: 0.325, quina: 0.17, aro: 'cinco', frente: 'olho', asaPropria: 'arco',
    lat: [[1.02, 0.93, 1.36, 1.16, 1.62, 1.20, 1.62, 0.93], [1.68, 0.93, 1.68, 1.21, 2.12, 1.21, 2.66, 0.93]], porta: [1.6, 2.72],
    tras(D) { D.linha(0.58); D.lente([[0.34, 0.62], [0.34, 0.79], [0.80, 0.81], [0.89, 0.74], [0.86, 0.62]], (l, c) => { l(0.3, 0.6, 0.62, 0.24, '#14080a', 0); c(0.435, 0.705, 0.078, '#e01c20', 1); c(0.60, 0.71, 0.078, '#e01c20', 1); c(0.745, 0.715, 0.058, '#ff8a1e', 0.4) }); D.nicho(0.45); D.txt('SUPRA', 0, 0.70, 0.075); D.txt('TURBO', 0.62, 0.55, 0.045, '#e23a3a') } },
  skyline: { L: 4.6, hw: 0.90, tw: 0.62, base: 0.22, cinta: 0.92, topo: [[0.05, 0.97], [0.14, 1.0], [0.62, 1.02], [1.32, 1.32], [1.62, 1.36], [2.15, 1.36], [3.02, 0.97], [4.5, 0.78]], vt: [0.68, 1.28], vf: [2.24, 2.96], rz: 0.88, rf: 3.55, r: 0.325, quina: 0.08, aro: 'cinco', frente: 'reta', asaPropria: 'dupla',
    lat: [[1.10, 0.98, 1.38, 1.26, 1.66, 1.29, 1.66, 0.98], [1.72, 0.98, 1.72, 1.30, 2.18, 1.30, 2.70, 0.98]], porta: [1.68, 2.78],
    tras(D) { D.linha(0.60); D.p('plastico', '#101015', 0, 0.80, 0.86, 0.225, 0.05); D.anel(0.69, 0.80, 0.10); D.anel(0.44, 0.80, 0.082); D.p('plastico', '#1a1a20', 0, 0.80, 0.27, 0.14, 0.02); D.txt('GT-R', 0.17, 0.80, 0.075, '#e23a3a'); D.txt('SKYLINE', -0.12, 0.80, 0.05); D.nicho(0.45) } },
  vespa: { L: 4.3, hw: 0.89, tw: 0.56, base: 0.21, cinta: 0.82, topo: [[0.05, 0.80], [0.16, 0.86], [0.42, 0.88], [1.18, 1.16], [1.5, 1.225], [1.85, 1.225], [2.75, 0.84], [4.2, 0.56]], vt: [0.50, 1.22], vf: [1.93, 2.68], rz: 0.84, rf: 3.27, r: 0.315, quina: 0.22, aro: 'cinco', frente: 'baixa', asaPropria: 'arco',
    lat: [[0.98, 0.90, 1.24, 1.10, 1.46, 1.15, 1.46, 0.90], [1.52, 0.89, 1.52, 1.16, 1.88, 1.16, 2.42, 0.89]], porta: [1.46, 2.5],
    tras(D) { D.lente([[0, 0.61], [0, 0.735], [0.80, 0.735], [0.87, 0.67], [0.83, 0.61]], (l, c) => { l(0, 0.58, 0.9, 0.2, '#140709', 0); c(0.50, 0.672, 0.055, '#e01c20', 1); c(0.635, 0.672, 0.055, '#e01c20', 1); c(0.765, 0.672, 0.05, '#ff8a1e', 0.4) }); D.txt('RX-7', 0, 0.672, 0.075, '#c9ccd8'); D.linha(0.565); D.nicho(0.43) } },
  ronin: { L: 4.45, hw: 0.87, tw: 0.58, base: 0.21, cinta: 0.86, topo: [[0.05, 0.89], [0.16, 0.94], [0.56, 0.96], [1.22, 1.23], [1.52, 1.285], [2.0, 1.285], [2.9, 0.89], [4.35, 0.66]], vt: [0.62, 1.18], vf: [2.08, 2.83], rz: 0.88, rf: 3.40, r: 0.31, quina: 0.13, aro: 'multi', frente: 'olho', asaPropria: 'arco',
    lat: [[1.04, 0.93, 1.30, 1.18, 1.56, 1.22, 1.56, 0.93], [1.62, 0.93, 1.62, 1.225, 2.05, 1.225, 2.58, 0.93]], porta: [1.56, 2.64],
    tras(D) { D.linha(0.58); D.lente([[0.36, 0.655], [0.40, 0.80], [0.86, 0.83], [0.86, 0.70], [0.74, 0.635]], (l, c) => { l(0.3, 0.6, 0.6, 0.3, '#b5121a', 0.8); c(0.52, 0.725, 0.062, '#f0f0f4', 0.25); c(0.70, 0.735, 0.068, '#ff3038', 1) }); D.nicho(0.75); D.txt('SILVIA', -0.55, 0.60, 0.055); D.txt('spec-R', 0.58, 0.60, 0.055) } },
  trovao: { L: 4.65, hw: 0.88, tw: 0.60, base: 0.27, cinta: 0.90, topo: [[0.05, 0.89], [0.16, 0.94], [1.0, 0.98], [1.72, 1.32], [2.0, 1.375], [2.45, 1.375], [3.08, 0.98], [4.55, 0.90]], vt: [1.08, 1.66], vf: [2.55, 3.02], rz: 1.0, rf: 3.68, r: 0.315, quina: 0.05, aro: 'rali', frente: 'redonda',
    lat: [[1.42, 0.95, 1.74, 1.27, 2.02, 1.31, 2.02, 0.95], [2.08, 0.95, 2.08, 1.315, 2.46, 1.315, 2.84, 0.96]], porta: [2.05, 3.02],
    tras(D) { D.p('plastico', '#15151b', 0, 0.71, 0.80, 0.21, 0.02); D.anel(0.70, 0.71, 0.082, 1); D.anel(0.51, 0.71, 0.082, 1); D.p('metal', '#c9cdd9', 0, 0.725, 0.40, 0.018); D.txt('OPALA', 0, 0.775, 0.06, '#e6e8f0'); D.txt('SS', 0, 0.665, 0.06, '#e23a3a'); D.p('metal', '#dfe2ec', 0, 0.49, 0.86, 0.12, 0.03); D.p('metal', '#8e93a4', 0, 0.445, 0.86, 0.02); D.placa(0.36) } },
  jamanta: { L: 4.15, hw: 0.81, tw: 0.60, base: 0.29, cinta: 0.92, topo: [[0.04, 0.93], [0.10, 0.94], [1.42, 0.95], [1.52, 1.36], [1.72, 1.41], [2.2, 1.41], [2.82, 0.99], [4.07, 0.87]], vt: [1.43, 1.51], vf: [2.30, 2.78], rz: 0.80, rf: 3.40, r: 0.295, quina: 0.04, aro: 'estrela', frente: 'reta', cacamba: [0.14, 1.36],
    lat: [[1.66, 0.97, 1.66, 1.32, 2.18, 1.32, 2.54, 0.99]], porta: [1.62, 2.62], preto: 1,
    tras(D) { D.p('plastico', '#17171d', 0, 0.42, 0.80, 0.18, 0.03); D.lente([[0.66, 0.55], [0.785, 0.55], [0.785, 0.87], [0.66, 0.87]], (l) => { l(0.66, 0.55, 0.125, 0.12, '#e8e8ee', 0.2); l(0.66, 0.67, 0.125, 0.12, '#d01a1e', 1); l(0.66, 0.79, 0.125, 0.08, '#ff8a1e', 0.35) }); D.txt('SAVEIRO', 0, 0.75, 0.13); D.linha(0.545); D.placa(0.42) } },
  perua: { L: 4.35, hw: 0.86, tw: 0.70, base: 0.32, cinta: 1.15, topo: [[0.05, 1.02], [0.09, 1.14], [0.24, 1.72], [0.5, 1.86], [3.7, 1.86], [4.02, 1.68], [4.26, 1.12]], vt: [0.10, 0.23], vf: [4.04, 4.24], rz: 0.95, rf: 3.35, r: 0.30, quina: 0.13, aro: 'calota', frente: 'kombi', bicolor: 1, teto: 1,
    lat: [[0.40, 1.24, 0.40, 1.60, 1.35, 1.60, 1.35, 1.24], [1.42, 1.24, 1.42, 1.60, 2.42, 1.60, 2.42, 1.24], [2.50, 1.24, 2.50, 1.60, 3.55, 1.60, 3.75, 1.24]], porta: [2.46, 3.6],
    tras(D) { D.lente([[0.66, 0.74], [0.76, 0.74], [0.76, 0.98], [0.66, 0.98]], (l) => { l(0.66, 0.74, 0.1, 0.06, '#e8e8ee', 0.2); l(0.66, 0.80, 0.1, 0.11, '#d01a1e', 1); l(0.66, 0.91, 0.1, 0.07, '#ff8a1e', 0.35) }); D.p('tinta', '#e9e6da', 0, 0.44, 0.86, 0.11, 0.03); D.risco(-0.52, 0.55, -0.52, 0.86); D.risco(0.52, 0.55, 0.52, 0.86); D.linha(0.86, 0.52); D.linha(1.02); D.placa(0.70); D.txt('KOMBI', 0.42, 0.94, 0.07) } },
}
// ---- importados e mais clássicos do Brasil ----
Object.assign(MODELOS, {
  ferrari: { L: 4.4, hw: 0.97, tw: 0.54, base: 0.21, cinta: 0.83, topo: [[0.05, 0.84], [0.14, 0.89], [0.7, 0.92], [1.62, 1.09], [1.85, 1.165], [2.2, 1.165], [3.05, 0.84], [3.8, 0.76], [4.3, 0.50]], vt: [0.75, 1.62], vf: [2.28, 3.0], rz: 0.90, rf: 3.40, r: 0.33, quina: 0.09, aro: 'cinco', frente: 'baixa', asaPropria: 'f40', escape: 2,
    lat: [[1.60, 0.90, 1.74, 1.06, 1.94, 1.10, 1.94, 0.88], [2.0, 0.88, 2.0, 1.105, 2.24, 1.105, 2.74, 0.88]], porta: [1.9, 2.82], ripas: 1,
    tras(D) { D.p('plastico', '#0e0e13', 0, 0.665, 0.90, 0.20, 0.02); for (let i = 0; i < 6; i++) D.p('plastico', '#26262e', 0, 0.59 + i * 0.03, 0.88, 0.008); D.anel(0.76, 0.665, 0.078); D.anel(0.57, 0.665, 0.078); D.txt('FERRARI', 0, 0.80, 0.05, '#e9ebf2'); D.txt('F40', 0, 0.665, 0.085, '#e9ebf2'); D.linha(0.55); D.placa(0.44) } },
  lambo: { L: 4.5, hw: 0.98, tw: 0.52, base: 0.20, cinta: 0.82, topo: [[0.05, 0.86], [0.12, 0.90], [0.5, 0.93], [1.55, 1.10], [1.9, 1.15], [2.15, 1.15], [3.15, 0.84], [3.95, 0.77], [4.42, 0.47]], vt: [0.95, 1.62], vf: [2.22, 3.15], rz: 0.92, rf: 3.55, r: 0.345, quina: 0.06, aro: 'multi', frente: 'olho', escape: 2,
    lat: [[1.72, 0.90, 1.86, 1.07, 2.0, 1.085, 2.0, 0.88], [2.05, 0.88, 2.05, 1.09, 2.22, 1.09, 2.88, 0.86]], porta: [1.86, 2.95], ripas: 1,
    tras(D) { D.p('plastico', '#0d0d12', 0, 0.69, 0.90, 0.17, 0.02); D.lente([[0.44, 0.70], [0.60, 0.752], [0.90, 0.765], [0.90, 0.74], [0.63, 0.728], [0.53, 0.70], [0.63, 0.668], [0.90, 0.655], [0.90, 0.63], [0.60, 0.642]], (l) => l(0.4, 0.6, 0.55, 0.2, '#ff2a30', 1)); D.lente([[0.66, 0.70], [0.74, 0.714], [0.90, 0.712], [0.90, 0.688], [0.74, 0.686]], (l) => l(0.6, 0.6, 0.4, 0.2, '#ff2a30', 1)); D.txt('LAMBORGHINI', 0, 0.80, 0.05, '#e9ebf2'); D.placa(0.69); for (const s of [-1, 1]) { D.p('plastico', '#0a0a0e', s * 0.62, 0.46, 0.24, 0.16, 0.02); for (let i = 0; i < 3; i++) D.p('plastico', '#2a2a33', s * 0.62, 0.41 + i * 0.05, 0.22, 0.01) } } },
  porsche: { L: 4.45, hw: 0.92, tw: 0.57, base: 0.23, cinta: 0.86, topo: [[0.05, 0.78], [0.16, 0.86], [0.55, 0.95], [1.5, 1.24], [1.85, 1.30], [2.2, 1.30], [2.98, 0.93], [3.7, 0.82], [4.35, 0.62]], vt: [0.78, 1.52], vf: [2.28, 2.92], rz: 0.82, rf: 3.27, r: 0.335, quina: 0.24, aro: 'cinco', frente: 'oval', asaPropria: 'arco', escape: 2,
    lat: [[1.18, 0.95, 1.42, 1.16, 1.72, 1.215, 1.72, 0.92], [1.78, 0.92, 1.78, 1.225, 2.2, 1.225, 2.68, 0.92]], porta: [1.72, 2.74],
    tras(D) { D.lente([[0, 0.665], [0, 0.72], [0.74, 0.735], [0.90, 0.70], [0.88, 0.64], [0.60, 0.65]], (l) => l(0, 0.6, 0.95, 0.2, '#d3161d', 1)); D.txt('PORSCHE', 0, 0.61, 0.075, '#e9ebf2'); D.txt('911', 0.62, 0.59, 0.06, '#e9ebf2'); D.linha(0.555); D.nicho(0.44) } },
  mclaren: { L: 4.5, hw: 0.97, tw: 0.52, base: 0.20, cinta: 0.80, topo: [[0.05, 0.82], [0.14, 0.88], [0.6, 0.93], [1.6, 1.11], [1.95, 1.18], [2.3, 1.18], [3.15, 0.84], [3.9, 0.76], [4.42, 0.50]], vt: [0.85, 1.62], vf: [2.38, 3.1], rz: 0.88, rf: 3.50, r: 0.34, quina: 0.20, aro: 'multi', frente: 'olho', escape: 2,
    lat: [[1.62, 0.90, 1.80, 1.08, 2.0, 1.11, 2.0, 0.87], [2.06, 0.87, 2.06, 1.115, 2.34, 1.115, 2.86, 0.86]], porta: [1.9, 2.95], ripas: 1,
    tras(D) { D.p('plastico', '#0c0c11', 0, 0.62, 0.90, 0.26, 0.06); for (let i = 0; i < 5; i++) D.p('plastico', '#23232b', 0, 0.53 + i * 0.045, 0.62, 0.01); D.lente([[0.30, 0.755], [0.70, 0.765], [0.90, 0.70], [0.92, 0.58], [0.86, 0.58], [0.84, 0.68], [0.68, 0.735], [0.30, 0.725]], (l) => l(0.2, 0.5, 0.8, 0.3, '#ff2028', 1)); D.txt('McLaren', 0, 0.80, 0.055, '#e9ebf2'); D.placa(0.42) } },
  bmw: { L: 4.5, hw: 0.90, tw: 0.61, base: 0.23, cinta: 0.92, topo: [[0.05, 0.95], [0.15, 1.0], [0.66, 1.02], [1.36, 1.32], [1.68, 1.37], [2.15, 1.37], [2.98, 0.97], [4.4, 0.78]], vt: [0.72, 1.31], vf: [2.24, 2.92], rz: 0.88, rf: 3.61, r: 0.325, quina: 0.13, aro: 'cinco', frente: 'rins', escape: 2,
    lat: [[1.12, 0.98, 1.42, 1.27, 1.72, 1.30, 1.72, 0.98], [1.78, 0.98, 1.78, 1.305, 2.18, 1.305, 2.68, 0.98]], porta: [1.72, 2.76],
    tras(D) { D.linha(0.60); D.lente([[0.42, 0.70], [0.42, 0.86], [0.86, 0.90], [0.88, 0.70]], (l) => { l(0.4, 0.68, 0.5, 0.24, '#c8141c', 1); l(0.42, 0.80, 0.46, 0.05, '#ffb0a0', 0.4) }); D.p('metal', '#d9dce6', 0, 0.885, 0.30, 0.018); D.txt('M3', 0.56, 0.645, 0.075, '#e9ebf2'); D.nicho(0.77) } },
  mustang: { L: 4.7, hw: 0.94, tw: 0.62, base: 0.25, cinta: 0.95, topo: [[0.05, 0.98], [0.14, 1.03], [0.6, 1.06], [1.5, 1.33], [1.85, 1.385], [2.25, 1.385], [2.98, 1.02], [4.6, 0.88]], vt: [0.68, 1.45], vf: [2.34, 2.92], rz: 0.95, rf: 3.70, r: 0.34, quina: 0.08, aro: 'rali', frente: 'reta', escape: 2,
    lat: [[1.36, 1.02, 1.62, 1.26, 1.86, 1.30, 1.86, 1.0], [1.92, 1.0, 1.92, 1.315, 2.28, 1.315, 2.72, 1.0]], porta: [1.86, 2.86],
    tras(D) { D.p('plastico', '#0e0e13', 0, 0.80, 0.88, 0.25, 0.03); D.lente([[0.38, 0.70], [0.38, 0.90], [0.85, 0.90], [0.85, 0.70]], (l) => { l(0.36, 0.68, 0.52, 0.24, '#0e0709', 0); for (let i = 0; i < 3; i++) l(0.40 + i * 0.155, 0.70, 0.125, 0.20, '#d3161d', 1) }); D.txt('MUSTANG', 0, 0.80, 0.085, '#e9ebf2'); D.linha(0.62); D.nicho(0.45) } },
  fusca: { L: 4.0, hw: 0.78, tw: 0.54, base: 0.30, cinta: 0.92, topo: [[0.05, 0.62], [0.10, 0.80], [0.32, 1.02], [0.75, 1.24], [1.2, 1.44], [1.6, 1.50], [2.05, 1.48], [2.45, 1.04], [3.1, 0.92], [3.7, 0.72], [3.92, 0.55]], vt: [0.68, 1.12], vf: [2.08, 2.44], rz: 0.80, rf: 3.20, r: 0.31, quina: 0.26, aro: 'calota', frente: 'fusca', escape: 2,
    lat: [[1.02, 1.02, 1.16, 1.30, 1.48, 1.38, 1.48, 1.0], [1.54, 1.0, 1.54, 1.39, 2.02, 1.38, 2.28, 1.0]], porta: [1.5, 2.36],
    tras(D) { D.lente([[0.55, 0.60], [0.55, 0.76], [0.60, 0.80], [0.67, 0.80], [0.72, 0.76], [0.72, 0.60]], (l) => { l(0.5, 0.58, 0.3, 0.07, '#e8e8ee', 0.2); l(0.5, 0.65, 0.3, 0.08, '#d01a1e', 1); l(0.5, 0.73, 0.3, 0.08, '#ff8a1e', 0.35) }); D.risco(-0.36, 0.52, -0.30, 0.96); D.risco(0.36, 0.52, 0.30, 0.96); D.linha(0.96, 0.30); for (let i = -4; i <= 4; i++) D.p('plastico', '#111116', i * 0.055, 0.90, 0.014, 0.09); D.placa(0.66); D.p('metal', '#dfe2ec', 0, 0.45, 0.80, 0.085, 0.04); for (const s of [-1, 1]) D.p('metal', '#dfe2ec', s * 0.40, 0.48, 0.025, 0.18, 0.02); D.txt('FUSCA', 0, 0.80, 0.06) } },
  cometa: { L: 4.7, hw: 0.40, tw: 0.16, base: 0.13, cinta: 0.52, topo: [[0.05, 0.42], [0.3, 0.52], [0.9, 0.74], [1.5, 1.0], [1.72, 0.98], [1.85, 0.66], [2.5, 0.58], [3.4, 0.46], [4.6, 0.24]], vt: [1.9, 1.95], vf: [2.5, 2.45], rz: 0.62, rf: 3.75, r: 0.36, quina: 0.06, aro: 'cinco', frente: 'f1', f1: 1, eixo: 0.97, pneu: 0.40, lat: [], porta: [9, 9.1],
    tras(D) { D.p('plastico', '#0e0e13', 0, 0.26, 0.36, 0.20, 0.03); D.lente([[0, 0.40], [0, 0.48], [0.045, 0.48], [0.045, 0.40]], (l) => l(0, 0.4, 0.1, 0.1, '#ff2028', 1)) } },
  miata: { L: 3.95, hw: 0.84, tw: 0.60, base: 0.22, cinta: 0.84, topo: [[0.05, 0.77], [0.16, 0.84], [0.5, 0.875], [1.1, 0.88], [2.3, 0.89], [3.1, 0.80], [3.6, 0.70], [3.87, 0.52]], vt: [0.9, 1.1], vf: [2.12, 2.36], rz: 0.80, rf: 3.08, r: 0.29, quina: 0.24, aro: 'cinco', frente: 'baixa', aberto: 1, lat: [], porta: [1.25, 2.3],
    tras(D) { D.lente([[0.44, 0.60], [0.40, 0.655], [0.44, 0.715], [0.74, 0.725], [0.81, 0.665], [0.76, 0.605]], (l, c) => { l(0.38, 0.58, 0.45, 0.16, '#c8141c', 1); l(0.72, 0.58, 0.10, 0.16, '#ff8a1e', 0.35); c(0.61, 0.662, 0.034, '#f0f0f4', 0.25) }); D.linha(0.76, 0.62); D.risco(-0.62, 0.76, -0.60, 0.88); D.risco(0.62, 0.76, 0.60, 0.88); D.txt('M I A T A', 0, 0.71, 0.075); D.nicho(0.47) } },
  uno: { L: 3.65, hw: 0.78, tw: 0.62, base: 0.27, cinta: 0.92, topo: [[0.05, 0.93], [0.09, 0.96], [0.24, 1.36], [0.5, 1.43], [1.75, 1.43], [2.42, 0.98], [3.57, 0.84]], vt: [0.10, 0.23], vf: [1.88, 2.36], rz: 0.62, rf: 2.98, r: 0.275, quina: 0.05, aro: 'estrela', frente: 'reta', preto: 1,
    lat: [[0.36, 0.97, 0.44, 1.32, 1.02, 1.34, 1.02, 0.97], [1.08, 0.97, 1.08, 1.34, 1.72, 1.34, 2.12, 0.98]], porta: [1.05, 2.18],
    tras(D) { D.p('plastico', '#17171d', 0, 0.45, 0.77, 0.26, 0.03); D.p('luz', '#c3161c', 0, 0.50, 0.77, 0.018); D.lente([[0.60, 0.62], [0.755, 0.62], [0.755, 0.90], [0.60, 0.90]], (l) => { l(0.6, 0.62, 0.16, 0.07, '#e8e8ee', 0.2); l(0.6, 0.69, 0.16, 0.13, '#d01a1e', 1); l(0.6, 0.82, 0.16, 0.08, '#ff8a1e', 0.35) }); D.placa(0.76); D.txt('UNO', -0.44, 0.64, 0.07); D.txt('TURBO i.e.', 0.36, 0.64, 0.055, '#e23a3a'); D.limpador(0.99) } },
})
export const temReal = (car) => !!MODELOS[car]

for (const M of Object.values(MODELOS)) if (!M.f1) { M.rz -= 0.12; M.r *= 1.09; M.base += 0.02 }
// ---------- pintura: quatro vistas (traseira, frente, lado, cima) numa folha só ----------
const PX = 256, FOLHA = 1280, VISTA = { tras: [0, 0, 512, 500], frente: [512, 0, 512, 500], lado: [0, 500, 1280, 500], cima: [0, 1000, 1280, 280] }
function pintura(v, M, q = 1) {
  const F = Math.round(FOLHA * q), cor = tela(F, F), mat = tela(F, F), rel = tela(F, F), a = cor.getContext('2d'), b = mat.getContext('2d'), h3 = rel.getContext('2d'), MAT = { vidro: '#f00', luz: '#0f0', metal: '#00f', plastico: '#000', tinta: '#fff' }
  for (const g of [a, b, h3]) g.scale(q, q); h3.fillStyle = '#808080'; h3.fillRect(0, 0, FOLHA, FOLHA); const ALT = { plastico: '#6a6a6a', vidro: '#585858', metal: '#b4b4b4' }
  const vista = (n, fn, ex, ey, x0, y0 = 0) => { const [x, y, w, h] = VISTA[n]; for (const g of [a, b, h3]) { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x + x0, y + h - y0); g.scale(ex, -ey) } fn(); for (const g of [a, b, h3]) g.restore() }
  const usa = (m, c, fn) => { a.fillStyle = c; b.fillStyle = MAT[m]; for (const g of [a, b]) { g.beginPath(); fn(g); g.fill() } if (ALT[m]) { h3.fillStyle = ALT[m]; h3.beginPath(); fn(h3); h3.fill() } }
  const cam = (l) => (g) => l.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))), pol = (m, c, l) => usa(m, c, (g) => { cam(l)(g); g.closePath() })
  const cx = (m, c, x, y, w, h, r = 0) => usa(m, c, (g) => (r ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h))), bol = (m, c, x, y, r) => usa(m, c, (g) => g.arc(x, y, r, 0, 7))
  const traco = (c, w, l) => { a.strokeStyle = c; b.strokeStyle = '#000'; h3.strokeStyle = c === sulco ? '#303030' : '#8a8a8a'; for (const g of [a, b, h3]) { g.lineWidth = w; g.beginPath(); cam(l)(g); g.stroke() } }
  const dois = (f) => { f(1); f(-1) }, sulco = 'rgba(6,6,12,.62)', alt = (z) => perfil(M)(z)
  const listra = (n) => { const l = { faixa: [[-0.13, 0.26]], dupla: [[-0.21, 0.15], [0.06, 0.15]] }[v.pint]; if (l) for (const [x, w] of l) n === 'cima' ? cx('tinta', v.c2, 0, x, 5, w) : cx('tinta', v.c2, x, 0.3, w, 1.6); if (v.pint === 'meio' && n !== 'cima') cx('tinta', v.c2, -1, 0, 7, M.cinta * 0.66); if (M.bicolor) { if (n === 'cima') cx('tinta', '#f1eee2', 0, -1, 5, 2); else cx('tinta', '#f1eee2', -1, 1.03, 7, 1) } }
  const D = {
    p: (m, c, x, y, hw, h, r) => cx(m, c, x - hw, y - h / 2, hw * 2, h, r), linha: (y, w = 0.95) => { traco(sulco, 0.012, [[-w, y], [w, y]]); traco('rgba(255,255,255,.22)', 0.006, [[-w, y - 0.010], [w, y - 0.010]]) }, risco: (...p) => traco(sulco, 0.012, [[p[0], p[1]], [p[2], p[3]]]),
    placa: (y) => { cx('plastico', '#101014', -0.235, y - 0.085, 0.47, 0.17, 0.015); cx('tinta', '#e9ebf0', -0.215, y - 0.068, 0.43, 0.136, 0.012); cx('tinta', '#1d3f9e', -0.215, y + 0.034, 0.43, 0.034); D.txt('NIT' + String(v.num).padStart(2, '0'), 0, y - 0.018, 0.082, '#16161e') },
    nicho: (y) => { cx('plastico', '#141419', -0.29, y - 0.105, 0.58, 0.21, 0.03); D.placa(y) },
    txt: (t, x, y, h, c = '#d5d8e2') => { for (const [g, k] of [[a, c], [b, '#00f']]) { g.save(); g.translate(x, y); g.scale(1, -1); g.fillStyle = k; g.font = `600 ${h * 1.12}px Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 0, 0); g.restore() } },
    lente: (l, fn) => dois((s) => { const e = l.map(([x, y]) => [x * s, y]), gr = e.map(([x, y]) => [x, y]); a.strokeStyle = '#0c0c11'; b.strokeStyle = '#000'; h3.strokeStyle = '#2c2c2c'; for (const g of [a, b, h3]) { g.lineWidth = 0.022; g.lineJoin = 'round'; g.beginPath(); cam(gr)(g); g.closePath(); g.stroke() } h3.fillStyle = '#a4a4a4'; h3.beginPath(); cam(e)(h3); h3.closePath(); h3.fill()
      for (const g of [a, b]) { g.save(); g.beginPath(); cam(e)(g); g.closePath(); g.clip() }
      const luz = (q) => `rgb(0,${Math.round(255 * lim(q * 0.35))},60)` // de 0.245 para cima é luz de freio: quem acende é o sombreador
      fn((x, y, w, h, c, q) => { a.fillStyle = c; a.fillRect(s > 0 ? x : -x - w, y, w, h); b.fillStyle = luz(q); b.fillRect(s > 0 ? x : -x - w, y, w, h); a.fillStyle = 'rgba(0,0,0,.16)'; for (let k = 0.012; k < w; k += 0.026) a.fillRect((s > 0 ? x : -x - w) + k, y, 0.006, h); const gd = a.createLinearGradient(0, y, 0, y + h); gd.addColorStop(0, 'rgba(0,0,0,.42)'); gd.addColorStop(0.45, 'rgba(0,0,0,0)'); gd.addColorStop(0.75, 'rgba(255,255,255,.20)'); gd.addColorStop(1, 'rgba(0,0,0,.25)'); a.fillStyle = gd; a.fillRect(s > 0 ? x : -x - w, y, w, h) },
        (x, y, r, c, q) => { bol('metal', '#3a3a44', x * s, y, r * 1.14); a.fillStyle = c; b.fillStyle = luz(q); for (const g of [a, b]) { g.beginPath(); g.arc(x * s, y, r, 0, 7); g.fill() } a.fillStyle = 'rgba(255,255,255,.35)'; a.beginPath(); a.ellipse(x * s - r * 0.2, y + r * 0.42, r * 0.5, r * 0.24, 0, 0, 7); a.fill(); a.fillStyle = 'rgba(0,0,0,.25)'; a.beginPath(); a.arc(x * s, y, r * 0.34, 0, 7); a.fill() })
      for (const g of [a, b]) g.restore() }),
    anel: (x, y, r, cromo) => dois((s) => { bol('metal', cromo ? '#e3e6f0' : '#4a4a55', x * s, y, r * 1.12); bol('plastico', '#0c0c10', x * s, y, r); a.fillStyle = '#c4161c'; b.fillStyle = 'rgb(0,90,60)'; for (const g of [a, b]) { g.beginPath(); g.arc(x * s, y, r * 0.92, 0, 7); g.fill() } a.fillStyle = '#7d0c12'; a.beginPath(); a.arc(x * s, y, r * 0.45, 0, 7); a.fill(); a.fillStyle = 'rgba(255,255,255,.4)'; a.beginPath(); a.ellipse(x * s - r * 0.25, y + r * 0.45, r * 0.42, r * 0.18, 0.3, 0, 7); a.fill() }),
    limpador: (y) => traco('#0b0b10', 0.016, [[0.02, y], [0.34, y + 0.07]]),
  }
  const vidro = (y0, y1, b0, b1) => { if (M.aberto) return; const l = [[-b0, y0], [-b1, y1], [b1, y1], [b0, y0]]; pol('plastico', '#0d0d12', l.map(([x, y]) => [x * 1.06, y + (y > (y0 + y1) / 2 ? 0.02 : -0.02)])); pol('vidro', '#10151f', l); a.save(); a.beginPath(); cam(l)(a); a.clip(); const hv = y1 - y0; a.fillStyle = '#05060a'; for (const x of [-0.30, 0.30]) { a.beginPath(); a.roundRect(x - 0.19, y0 - 0.2, 0.38, 0.2 + hv * 0.42, 0.06); a.fill(); a.beginPath(); a.roundRect(x - 0.10, y0 + hv * 0.40, 0.20, hv * 0.22, 0.04); a.fill() } a.fillStyle = v.c2; a.beginPath(); a.arc(-0.30, y0 + hv * 0.62, hv * 0.17, 0, 7); a.fill(); a.fillStyle = 'rgba(0,0,0,.55)'; a.fillRect(-1, y0 - 0.1, 2, hv + 0.2); a.restore() }
  const [t0, t1] = M.vt, [f0, f1] = M.vf, bv = M.hw * 0.80, bt = M.tw - 0.05
  if (M.f1) vista('tras', () => { listra('tras'); M.tras(D) }, PX, PX, 256)
  else vista('tras', () => { listra('tras'); vidro(alt(t0) + 0.01, alt(t1) - 0.01, bv, bt); if (M.preto) cx('plastico', '#17171d', -1, 0, 2, M.base + 0.06); cx('plastico', '#131318', -M.hw * 0.70, M.base - 0.05, M.hw * 1.40, 0.135, 0.03); for (let i = -4; i <= 4; i++) cx('metal', '#2b2b34', i * M.hw * 0.15 - 0.008, M.base - 0.05, 0.016, 0.11); traco('rgba(255,255,255,.16)', 0.008, [[-M.hw * 0.9, M.base + 0.12], [M.hw * 0.9, M.base + 0.12]]); const tp = alt(0.12) - 0.02; dois((s) => D.risco(M.hw * 0.80 * s, tp, M.hw * 0.74 * s, 0.60)); M.tras(D); if (!M.cacamba && !M.teto && !M.aberto) { cx('plastico', '#0c0c11', -0.13, alt(t0) + 0.035, 0.26, 0.032, 0.01); a.fillStyle = '#7d0c12'; b.fillStyle = 'rgb(0,90,0)'; for (const g of [a, b]) g.fillRect(-0.115, alt(t0) + 0.042, 0.23, 0.018) } }, PX, PX, 256)
  vista('frente', () => {
    listra('frente'); if (M.f1) return; vidro(alt(f1) + 0.01, alt(f0) - 0.01, bv, bt); const y = alt(M.L - 0.12) - 0.10, w = M.hw, q = M.frente, farol = (l) => D.lente(l, (r) => r(0, 0, 1, 2, '#eef3ff', 0.65))
    if (q === 'reta') { cx('plastico', '#101015', -w * 0.88, y - 0.10, w * 1.76, 0.17, 0.02); farol([[w * 0.52, y - 0.08], [w * 0.86, y - 0.08], [w * 0.86, y + 0.05], [w * 0.52, y + 0.05]]) }
    if (q === 'fina') { cx('plastico', '#101015', -w * 0.42, y - 0.05, w * 0.84, 0.07, 0.03); farol([[w * 0.46, y - 0.06], [w * 0.92, y - 0.03], [w * 0.92, y + 0.06], [w * 0.46, y + 0.02]]) }
    if (q === 'olho') { farol([[w * 0.46, y - 0.09], [w * 0.84, y - 0.07], [w * 0.92, y + 0.07], [w * 0.60, y + 0.04]]) }
    if (q === 'baixa') { farol([[w * 0.52, y - 0.05], [w * 0.88, y - 0.04], [w * 0.88, y + 0.03], [w * 0.52, y + 0.02]]) }
    if (q === 'redonda') { cx('plastico', '#101015', -w * 0.92, y - 0.12, w * 1.84, 0.20, 0.02); for (const x of [0.54, 0.78]) dois((s) => { bol('metal', '#e3e6f0', x * s * w, y - 0.02, 0.095); a.fillStyle = '#eef3ff'; b.fillStyle = 'rgb(0,170,60)'; for (const g of [a, b]) { g.beginPath(); g.arc(x * s * w, y - 0.02, 0.078, 0, 7); g.fill() } }); D.p('metal', '#dfe2ec', 0, 0.48, 0.86, 0.12, 0.03) }
    if (q === 'kombi') { dois((s) => { bol('metal', '#e3e6f0', 0.58 * s, 0.80, 0.115); a.fillStyle = '#eef3ff'; b.fillStyle = 'rgb(0,170,60)'; for (const g of [a, b]) { g.beginPath(); g.arc(0.58 * s, 0.80, 0.095, 0, 7); g.fill() } }); D.p('tinta', '#e9e6da', 0, 0.44, 0.86, 0.11, 0.03) }
    if (q === 'oval' || q === 'fusca') { const r = q === 'fusca' ? 0.105 : 0.12, xx = q === 'fusca' ? 0.56 : 0.68, yy = q === 'fusca' ? 0.60 : 0.60; dois((s) => { bol('metal', '#e3e6f0', xx * s, yy, r * 1.15); a.fillStyle = '#eef3ff'; b.fillStyle = 'rgb(0,170,60)'; for (const g of [a, b]) { g.beginPath(); g.arc(xx * s, yy, r, 0, 7); g.fill() } }); if (q === 'fusca') D.p('metal', '#dfe2ec', 0, 0.45, 0.80, 0.085, 0.04) }
    if (q === 'rins') { dois((s) => cx('plastico', '#0e0e13', s > 0 ? 0.02 : -0.24, y - 0.09, 0.22, 0.13, 0.04)); farol([[w * 0.36, y - 0.08], [w * 0.90, y - 0.05], [w * 0.92, y + 0.06], [w * 0.36, y + 0.05]]) }
    if (!/redonda|kombi|fusca/.test(q)) { if (M.preto) D.p('plastico', '#17171d', 0, 0.44, 0.82, 0.22, 0.03); cx('plastico', '#0d0d12', -w * 0.55, 0.30, w * 1.1, 0.16, 0.04) } D.placa(0.44)
  }, PX, PX, 256)
  vista('lado', () => {
    listra('lado'); if (v.pint === 'chama') for (let i = 0; i < 6; i++) pol('tinta', v.c2, [[M.L, 0.36 + i * 0.09], [M.L - 1.5 - (i % 3) * 0.45, 0.42 + i * 0.09], [M.L, 0.46 + i * 0.09]]); if (v.pint === 'xadrez') for (let i = 0; i < 30; i++) for (let j = 0; j < 3; j++) if ((i + j) & 1) cx('tinta', v.c2, i * 0.13, 0.50 + j * 0.10, 0.13, 0.10)
    if (M.preto) cx('plastico', '#17171d', 0, 0.50, 5, 0.10); if (!M.f1) cx('plastico', '#121217', 0, 0, 5, M.base + 0.05)
    for (const l of M.lat) { const c = []; for (let i = 0; i < l.length; i += 2) c.push([l[i], l[i + 1]]); a.strokeStyle = '#0d0d12'; b.strokeStyle = '#000'; for (const g of [a, b]) { g.lineWidth = 0.05; g.lineJoin = 'round'; g.beginPath(); cam(c)(g); g.closePath(); g.stroke() } pol('vidro', '#1b2230', c) }
    for (const z of [...M.porta, ...(M.porta2 ? [M.porta2] : [])]) D.risco(z, M.base + 0.1, z, M.cinta); traco('rgba(255,255,255,.20)', 0.012, [[0.1, M.cinta * 0.79], [M.L - 0.2, M.cinta * 0.74]]); traco(sulco, 0.010, [[0.1, M.cinta * 0.775], [M.L - 0.2, M.cinta * 0.725]]); cx('plastico', '#15151b', M.porta[0] + 0.07, M.cinta * 0.86, 0.17, 0.035, 0.015)
    if (!M.f1) for (const z of [M.rz, M.rf]) bol('plastico', '#060609', z, M.r, M.r * 1.17)
    if (M.pint !== 0 && !M.bicolor) { bol('tinta', '#f4f4f0', mis(...M.porta, 0.52), M.cinta * 0.60, 0.17); D.txt(String(v.num), mis(...M.porta, 0.52), M.cinta * 0.60, 0.2, '#16161e') }
  }, 256, 256, 0)
  vista('cima', () => { listra('cima'); if (M.f1) return; if (M.aberto) cx('plastico', '#101015', 1.12, -0.62, 0.98, 1.24, 0.1); else for (const [z0, z1, i0, i1] of [[t0, t1, bv, bt], [f1, f0, bv, bt]]) { pol('plastico', '#0d0d12', [[z0 - (z1 > z0 ? 0.03 : -0.03), -i0 * 1.05], [z1, -i1 * 1.05], [z1, i1 * 1.05], [z0 - (z1 > z0 ? 0.03 : -0.03), i0 * 1.05]]); pol('vidro', '#1b2230', [[z0, -i0], [z1, -i1], [z1, i1], [z0, i0]]) }
    if (M.ripas) for (let i = 0; i < 6; i++) { const z = mis(t0, t1, 0.08 + i * 0.16), h = mis(bv, bt, i / 6) * 0.94; cx('plastico', '#0d0d12', z, -h, 0.075, h * 2) }
    if (M.cacamba) { cx('plastico', '#1a1a20', M.cacamba[0], -M.hw * 0.86, M.cacamba[1] - M.cacamba[0], M.hw * 1.72); for (let i = 0; i < 7; i++) cx('plastico', '#25252d', M.cacamba[0], -0.6 + i * 0.18, M.cacamba[1] - M.cacamba[0], 0.05) } traco(sulco, 0.012, [[f1 + 0.05, -M.hw * 0.8], [M.L - 0.2, -M.hw * 0.72]]); traco(sulco, 0.012, [[f1 + 0.05, M.hw * 0.8], [M.L - 0.2, M.hw * 0.72]]) }, 256, 140, 0, 140)
  { const t = tela(F * (q < 1 ? 0.5 : 1), F * (q < 1 ? 0.5 : 1)), g = t.getContext('2d'); g.filter = `blur(${1.6 * t.width / FOLHA}px)`; g.drawImage(rel, 0, 0, t.width, t.height); return [cor, mat, t] }
}

// Amassados: uma folha só, igual para todos os carros, com os três graus e o trinco do vidro lado a lado
function amassados() {
  const t = tela(1024, 256), g = t.getContext('2d'); g.scale(0.5, 0.5)
  const nesta = (n, fn) => { g.save(); g.beginPath(); g.rect(n * 512, 0, 512, 512); g.clip(); g.translate(n * 512 + 256, 500); g.scale(256, -256); fn(); g.restore() }
  const traco = (c, w, l) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); l.forEach((q) => g.lineTo(...q)); g.stroke() }, pol = (c, l) => { g.fillStyle = c; g.beginPath(); l.forEach((q) => g.lineTo(...q)); g.fill() }
  for (let d = 1; d < 4; d++) nesta(d - 1, () => { let s = 11; const R = () => ((s = (s * 16807) % 2147483647) / 2147483647)
    for (let i = 0; i < d * 7; i++) { const x = R() * 1.6 - 0.8, y = 0.35 + R() * 0.5; traco(i % 3 ? 'rgba(190,192,204,.85)' : 'rgba(12,12,18,.8)', 0.008 + R() * 0.012, [[x, y], [x + 0.1 + R() * 0.16, y + (R() - 0.5) * 0.1]]) }
    if (d > 1) pol('#0b0b10', [[-0.84, 0.44], [-0.62, 0.50], [-0.52, 0.42], [-0.66, 0.32], [-0.84, 0.30]]); if (d > 2) { pol('#0b0b10', [[0.40, 0.58], [0.84, 0.60], [0.86, 0.80], [0.64, 0.74]]); pol('#8d8f9c', [[0.1, 0.36], [0.5, 0.42], [0.42, 0.30]]) } })
  nesta(3, () => { for (let i = 0; i < 6; i++) traco('rgba(225,235,250,.75)', 0.008, [[0, 1], [Math.cos(i) * 0.22, 1 + Math.sin(i) * 0.15]]) }); return t
}

// ---------- malha ----------
const suave = (p, n = 2) => { for (; n--;) { const q = [p[0]]; for (let i = 0; i < p.length - 1; i++) { const [a, b] = [p[i], p[i + 1]]; q.push(a.map((v, k) => mis(v, b[k], 0.25)), a.map((v, k) => mis(v, b[k], 0.75))) } q.push(p.at(-1)); p = q } return p }
const perfis = new Map()
function perfil(M) { let f = perfis.get(M); if (!f) { const p = suave(M.topo, 2); perfis.set(M, f = (z) => { if (z <= p[0][0]) return p[0][1]; for (let i = 1; i < p.length; i++) if (z <= p[i][0]) return mis(p[i - 1][1], p[i][1], (z - p[i - 1][0]) / (p[i][0] - p[i - 1][0] || 1)); return p.at(-1)[1] }) } return f }
function malha(M, asa) {
  const V = [], I = [], alt = perfil(M), teto = Math.max(...M.topo.map((p) => p[1])), q = M.quina
  const grade = (P, nu, nv, tipo = 0) => { const b = V.length / 7, G = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) G.push(P(i, j)); const at = (i, j) => G[lim(i, 0, nu) * (nv + 1) + lim(j, 0, nv)]
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const p = at(i, j), a = at(i + 1, j), c = at(i - 1, j), d = at(i, j + 1), e = at(i, j - 1), u = a.map((v, k) => v - c[k]), w = d.map((v, k) => v - e[k]); let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1; const ce = tipo ? P.c : [0, 0.55, lim(p[2], M.L * 0.22, M.L * 0.78)]; if (n[0] * (p[0] - ce[0]) + n[1] * (p[1] - ce[1]) + n[2] * (p[2] - ce[2]) < 0) l = -l; V.push(...p, n[0] / l, n[1] / l, n[2] / l, tipo) }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const k = b + i * (nv + 1) + j; I.push(k, k + 1, k + nv + 1, k + 1, k + nv + 2, k + nv + 1) } }
  const larg = (z) => { const a = lim(z / 1.1), b = lim((M.L - z) / 1.2); return (M.hw - 0.012 + (M.teto ? 0 : 0.034) * Math.exp(-(((z - M.rz) / 0.36) ** 4)) + (M.teto ? 0 : 0.028) * Math.exp(-(((z - M.rf) / 0.36) ** 4)) - 0.020 * Math.exp(-(((z - (M.rz + M.rf) / 2) / 0.6) ** 2))) * (1 - q * 0.55 * (1 - a) ** 2.2) * (1 - (q * 0.9 + 0.04) * (1 - b) ** 2.2) }
  const secao = (z) => { const h = larg(z), yt = alt(z), ys = Math.min(M.cinta, yt - 0.005) , c = lim((yt - ys - 0.10) / 0.16), y0 = M.base, k = ys - y0, tw = mis(h * 0.6, M.tw, c)
    return suave([[h * 0.88, y0], [h * 0.975, y0 + 0.05], [h, y0 + k * 0.40], [h * 0.988, y0 + k * 0.66], [h * 0.992, y0 + k * 0.78], [h * 0.955, ys - 0.035], [mis(h * 0.90, h * 0.885, c), mis(mis(ys, yt, 0.55), ys + 0.015, c)], [mis(h * 0.72, tw + 0.03, c), mis(mis(ys, yt, 0.9), yt - 0.09, c)], [mis(h * 0.45, tw - 0.06, c), yt - 0.012], [0.12, yt + 0.004], [0, yt + 0.005]], 2) }
  const zs = []; for (let z = 0.10; z < M.L - 0.12; z += 0.05) zs.push(z); zs.push(M.L - 0.12); const S = zs.map(secao), n = S[0].length - 1
  for (const s of [1, -1]) grade((i, j) => [S[i][j][0] * s, S[i][j][1], zs[i]], zs.length - 1, n)
  const ponta = (sec, z0, d) => grade((j, i) => { const t = i / 8 - 1, [x, y] = sec[j], u = lim((y - M.base) / 0.32); return [x * t, y, z0 + d * (0.10 * (1 - Math.abs(t) ** (2 + 4 * (1 - q * 3.5))) * (0.35 + 0.65 * u) - 0.035 * lim((y - 0.58) / 0.05) * (1 - Math.abs(t) ** 6))] }, n, 16)
  ponta(S[0], zs[0], -1); ponta(S.at(-1), zs.at(-1), 1)
  const bloco = (x0, x1, y0, y1, z0, z1, tipo) => { const c = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]; for (const [a, f] of [[0, x0], [0, x1], [1, y0], [1, y1], [2, z0], [2, z1]]) { const P = (i, j) => (a === 0 ? [f, i ? y1 : y0, j ? z1 : z0] : a === 1 ? [i ? x1 : x0, f, j ? z1 : z0] : [i ? x1 : x0, j ? y1 : y0, f]); P.c = c; grade(P, 1, 1, tipo) } }
  // rodas: tipo 1 = pneu, 2 = aro (desenhado no shader), 3 = lona/preto
  for (const z of [M.rz, M.rf]) for (const s of [1, -1]) { const xe = s * (M.eixo || M.hw + 0.050), xi = s * ((M.eixo || M.hw) - (M.pneu || 0.20)), r = M.r, P = (i, j) => { const a = (i / 28) * Math.PI * 2, [x, k] = [[xi, 0.90], [mis(xi, xe, 0.10), 1], [mis(xi, xe, 0.88), 1], [xe, 0.93], [xe + s * 0.004, 0.72]][j]; return [x, r + Math.sin(a) * r * k, z + Math.cos(a) * r * k] }; P.c = [(xe + xi) / 2, r, z]; grade(P, 28, 4, 1)
    const A = (i, j) => { const a = (i / 28) * Math.PI * 2, k = (j / 3) * 0.72; return [xe + s * (0.004 - (1 - j / 3) * 0.03), r + Math.sin(a) * r * k, z + Math.cos(a) * r * k] }; A.c = [xi, r, z]; grade(A, 28, 3, 2) }
  bloco(-M.hw * 0.8, M.hw * 0.8, M.base - 0.05, M.base + 0.04, 0.3, M.L - 0.3, 3)
  const nc = M.escape || 1, cen = M.f1 ? 0 : 0.52, ye = M.f1 ? 0.42 : 0; dois2((s) => { const x = s * M.hw * cen, P = (i, j) => { const a = (i / 14) * Math.PI * 2, k = [0.052, 0.052, 0.038, 0.034][j]; return [x + Math.cos(a) * k, M.base + 0.035 + ye + Math.sin(a) * k, [0.25, -0.02, -0.02, 0.12][j]] }; P.c = [x, M.base, 0.1]; grade(P, 14, 3, 4) }, nc)
  if (M.f1) { const esf = (x, y, z, a, b, c, tipo) => { const P = (i, j) => { const u = (i / 16) * Math.PI * 2, w = (j / 10) * Math.PI; return [x + Math.cos(w) * a, y + Math.sin(u) * Math.sin(w) * b, z + Math.cos(u) * Math.sin(w) * c] }; P.c = [x, y, z]; grade(P, 16, 10, tipo) }
    esf(0, 0.80, 2.02, 0.15, 0.17, 0.17, 6); bloco(-0.13, 0.13, 0.79, 0.85, 2.14, 2.20, 7); for (const s of [1, -1]) { esf(s * 0.50, 0.36, 1.75, 0.26, 0.22, 0.85, 5); for (const [z, y] of [[M.rz, 0.42], [M.rz + 0.22, 0.30], [M.rf, 0.36], [M.rf - 0.24, 0.26]]) bloco(s * 0.2, s * 0.62, y - 0.018, y + 0.018, z - 0.025, z + 0.025, 3); bloco(s * 0.56 - 0.014, s * 0.56 + 0.014, 0.44, 0.99, -0.12, 0.42, 5); bloco(s * 0.95 - 0.012, s * 0.95 + 0.012, 0.08, 0.30, 4.30, 4.75, 5) }
    bloco(-0.56, 0.56, 0.90, 0.945, -0.06, 0.24, 6); bloco(-0.56, 0.56, 0.84, 0.865, 0.0, 0.34, 3); bloco(-0.56, 0.56, 0.50, 0.53, -0.04, 0.2, 3); bloco(-0.045, 0.045, 0.45, 0.86, 0.08, 0.2, 3); bloco(-0.95, 0.95, 0.10, 0.135, 4.35, 4.70, 6); bloco(-0.62, 0.62, 0.06, 0.12, 0.05, 3.2, 3) }
  if (M.aberto) { const [w0] = M.vf // sem capota: bancos, piloto de capacete, arcos e moldura do para-brisa
    const esf = (x, y, z, a, b, c, tipo) => { const P = (i, j) => { const u = (i / 16) * Math.PI * 2, w = (j / 10) * Math.PI; return [x + Math.cos(w) * a, y + Math.sin(u) * Math.sin(w) * b, z + Math.cos(u) * Math.sin(w) * c] }; P.c = [x, y, z]; grade(P, 16, 10, tipo) }
    for (const s of [1, -1]) { bloco(s * 0.36 - 0.19, s * 0.36 + 0.19, 0.84, 1.00, 1.24, 1.34, 3); bloco(s * 0.36 - 0.10, s * 0.36 + 0.10, 1.00, 1.09, 1.25, 1.31, 3); bloco(s * 0.60, s * 0.635, 0.84, 1.20, w0 - 0.03, w0 + 0.02, 3) }
    esf(-0.36, 1.15, 1.44, 0.145, 0.16, 0.16, 6); esf(-0.36, 0.88, 1.48, 0.22, 0.18, 0.13, 3); bloco(-0.635, 0.635, 1.18, 1.215, w0 - 0.03, w0 + 0.02, 3) }
  if (!M.f1) for (const s of [1, -1]) { const z = M.vf[1] - 0.24, y = M.cinta + 0.085, P = (i, j) => { const a = (i / 12) * Math.PI * 2, k = Math.sin((j / 6) * Math.PI), q = Math.cos((j / 6) * Math.PI); return [s * (M.hw + 0.055) + q * 0.105, y + Math.sin(a) * k * 0.066, z + Math.cos(a) * k * 0.055] }; P.c = [s * (M.hw + 0.055), y, z]; grade(P, 12, 6, 5); bloco(s * (M.hw + 0.055) - 0.082, s * (M.hw + 0.055) + 0.082, y - 0.045, y + 0.045, z - 0.062, z - 0.050, 7); bloco(s * M.hw * 0.86, s * (M.hw + 0.03), y - 0.055, y - 0.025, z - 0.02, z + 0.03, 3) }
  // aerofólios
  const deck = alt(0.12), w = M.hw, arco = (h, esp, z0, cd) => { const P = (i, j) => { const t = i / 24 - 0.5, x = t * 2 * w * 0.93, y = deck + h * (1 - Math.abs(t * 2) ** 5), a = [[0, 0], [0, esp], [cd, esp * 0.7], [cd, 0], [0, 0]][j]; return [x, y + a[1], z0 + a[0]] }; P.c = [0, deck + h * 0.6, z0 + cd / 2]; grade(P, 24, 4, 5) }
  if (M.f1) return [new Float32Array(V), new Uint32Array(I)]
  if (asa === 'baixo') { if (M.teto || M.vt[0] < 0.4) bloco(-M.tw * 0.95, M.tw * 0.95, teto - 0.03, teto + 0.02, M.vt[1] - 0.20, M.vt[1] + 0.12, 5); else if (M.asaPropria === 'arco') arco(0.17, 0.035, 0.08, 0.20); else if (M.asaPropria === 'f40') { bloco(-w * 0.97, w * 0.97, deck + 0.24, deck + 0.275, 0.04, 0.34, 5); for (const s of [1, -1]) bloco(s * w * 0.95 - 0.025, s * w * 0.95 + 0.025, deck - 0.06, deck + 0.25, 0.05, 0.52, 5) } else if (M.asaPropria) { bloco(-w * 0.9, w * 0.9, deck + 0.17, deck + 0.205, 0.08, 0.32, 5); for (const s of [1, -1]) { bloco(s * w * 0.9 - 0.012, s * w * 0.9 + 0.012, deck - 0.02, deck + 0.21, 0.06, 0.34, 5); bloco(s * w * 0.45 - 0.02, s * w * 0.45 + 0.02, deck, deck + 0.18, 0.14, 0.26, 5) } } else bloco(-w * 0.86, w * 0.86, deck + 0.01, deck + 0.055, 0.05, 0.24, 5) }
  if (asa === 'gt') { const y = M.teto ? teto + 0.13 : Math.max(deck + 0.30, M.vt[0] < 0.4 ? teto + 0.06 : 0), z = M.vt[0] < 0.4 || M.teto ? 0.30 : 0.10, b = M.teto || M.vt[0] < 0.4 ? teto - 0.04 : deck, l = M.teto ? M.tw : w * 0.94; bloco(-l, l, y, y + 0.028, z, z + 0.27, 6); for (const s of [1, -1]) { bloco(s * l - 0.012, s * l + 0.012, y - 0.07, y + 0.09, z - 0.02, z + 0.30, 5); bloco(s * l * 0.5 - 0.014, s * l * 0.5 + 0.014, b - 0.02, y, z + 0.08, z + 0.24, 3) } }
  return [new Float32Array(V), new Uint32Array(I)]
}
// tapete no chão embaixo do carro: é onde o shader pinta a sombra que prende os pneus na pista
const CHAO_N = 30 * 8 * 6
function chao(M, [V, I]) {
  const b = V.length / 7, x = (M.eixo || M.hw) + 0.45, q = [], t = [] // em quadradinhos, para a perspectiva não torcer a sombra
  for (let i = 0; i <= 30; i++) for (let j = 0; j <= 8; j++) { q.push((j / 4 - 1) * x, 0, -0.35 + (i / 30) * (M.L + 0.7), 0, 1, 0, 9); if (i < 30 && j < 8) { const k = b + i * 9 + j; t.push(k, k + 1, k + 9, k + 1, k + 10, k + 9) } }
  return [new Float32Array([...V, ...q]), new Uint32Array([...I, ...t])]
}
function dois2(f, n) { f(1); if (n > 1) f(-1) }

// ---------- desenho ----------
const VS = `#version 300 es
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in float aT; uniform float uG,uPiv; uniform vec4 uCam,uBal; uniform vec2 uTam; uniform float uVira; out vec3 vP,vN,vW,vM; out float vT;
void main(){ float c=cos(uG),s=sin(uG); vec3 a=aP; if(aT<.5||(aT>2.5&&aT<8.5)) a+=vec3(-(aP.y-.35)*uBal.x,uBal.z+aP.x*uBal.x+(aP.z-uPiv)*uBal.y,0.); vec3 q=(a-vec3(0,0,uPiv))*vec3(${LARGO},${BAIXO},1.); vec3 w=vec3(q.x*c+q.z*s,q.y,-q.x*s+q.z*c); vN=vec3(aN.x*c+aN.z*s,aN.y,-aN.x*s+aN.z*c); vP=aP; vM=aN; vW=w; vT=aT;
  float d=w.z+uPiv+uCam.x; float k=uCam.x/d; vec2 t=vec2(w.x*k,(uCam.y+(w.y-uCam.y)*k))*uCam.z; gl_Position=vec4(t.x/uTam.x*2.,(t.y-uCam.w*uCam.z+${PE}.)/uTam.y*2.-1.,(w.z+uPiv+2.)/10.*2.-1.,1); gl_Position.y*=uVira; }`
const FS = `#version 300 es
precision highp float; in vec3 vP,vN,vW,vM; in float vT; out vec4 o; uniform sampler2D uCor,uMat,uRel,uAmassa; uniform vec2 uDano; uniform float uG; uniform vec3 uC1,uC2; uniform vec4 uCam; uniform float uPiv,uAro,uR,uAnda,uFreio; uniform vec4 uZr,uBal,uSl; uniform vec3 uAr[3],uCs;
const float F=${FOLHA}.;
vec3 ceu(vec3 r){ float y=r.y; // estúdio ao ar livre: horizonte quente, céu azul, chão escuro, uma faixa de luz comprida e o sol
  vec3 c=y>0.?mix(uAr[1],uAr[0],smoothstep(0.,.62,y)):mix(uAr[2],uAr[2]*.26,smoothstep(0.,-.45,y)); if(uAnda>0.){ float s=sin(vP.z*1.7+uAnda)*.6+sin(vP.z*2.9+uAnda*1.63+r.x*2.)*.4; c*=mix(1.,.62+.75*smoothstep(-.35,.55,s),smoothstep(.75,.15,abs(y-.12))); } c+=uCs*uSl.w*(2.4*pow(max(dot(r,uSl.xyz),0.),90.)+.38*pow(max(dot(r,uSl.xyz),0.),7.));
  c*=mix(.82,1.,smoothstep(-.02,.05,abs(y))); float f=abs(y-.50+.16*r.x-.10*r.x*r.x); c+=vec3(1.15,1.12,1.05)*smoothstep(.085,.05,f)*smoothstep(1.,.35,abs(r.x)); c+=vec3(2.6,2.2,1.6)*pow(max(dot(r,normalize(vec3(.50,.66,-.40))),0.),220.); return c; }
float rel(vec2 q){ return textureLod(uRel,q/F,0.).r; }
void main(){ vec3 n=normalize(vN), m=normalize(vM), v=normalize(vec3(vW.x,vW.y-uCam.y,vW.z+uPiv+uCam.x)); if(dot(n,v)>0.&&vT>.5) n=-n; int t=int(vT+.5);
  if(t==9){ vec2 p=vec2(abs(vP.x),abs(vP.z-uZr.z*.5)), h=vec2(uZr.w-.10,uZr.z*.5-.22), e=max(p-h,0.); float s=1.-smoothstep(0.,.50,length(e)); vec2 r=vec2(p.x-uZr.w+.10,min(abs(vP.z-uZr.x),abs(vP.z-uZr.y))); s=max(s*s*.80,.92*(1.-smoothstep(.5,1.3,length(r/vec2(.15,.17))))); o=vec4(vec3(.012,.012,.022)*s,s); return; }
  vec3 L=normalize(vec3(.40,.86,-.24)), c; vec2 q; float lado=0.;
  if(t==0){ float ax=abs(m.x);
    if(ax>.70&&vP.z>.09&&vP.z<9.){ q=vec2(clamp(vP.z,0.,4.98)*256.,1000.-vP.y*256.); lado=1.; } else if(m.z<-.62||vP.z<.09) q=vec2(256.+vP.x*256.,500.-vP.y*256.); else if(m.z>.62){ q=vec2(768.+vP.x*256.,500.-vP.y*256.); lado=2.; } else { q=vec2(clamp(vP.z,0.,4.98)*256.,1140.-vP.x*140.); lado=3.; }
    vec2 e=vec2(rel(q+vec2(1.5,0))-rel(q-vec2(1.5,0)),rel(q-vec2(0,1.5))-rel(q+vec2(0,1.5)))*1.5; vec3 bn=lado<.5||(lado>1.5&&lado<2.5)?vec3(-e.x,-e.y,0.):lado<1.5?vec3(0.,-e.y,-e.x):vec3(-e.y,0.,-e.x); float cg=cos(uG),sg=sin(uG); n=normalize(n+vec3(bn.x*cg+bn.z*sg,bn.y,-bn.x*sg+bn.z*cg)); }
  vec3 r=reflect(v,n); float nl=max(dot(n,L),0.), d=nl*.72+.28*(n.y*.5+.5), nv=clamp(-dot(n,v),0.,1.), fr=.04+.96*pow(1.-nv,5.);
  if(t==0){ vec4 k=textureLod(uCor,q/F,.4), a=textureLod(uMat,q/F,.4); if(uDano.x>.5&&lado<.5){ vec2 g=vec2(clamp(q.x,3.,509.),clamp(q.y,0.,500.)); vec4 d=texture(uAmassa,vec2(g.x+(uDano.x-1.)*512.,g.y)/vec2(2048.,512.)); if(uDano.x>1.5){ g=q-vec2(312.,500.-uDano.y*256.)+vec2(256.,244.); if(all(greaterThan(g,vec2(3.)))&&all(lessThan(g,vec2(509.)))) d=max(d,texture(uAmassa,(g+vec2(1536.,0.))/vec2(2048.,512.))); } k=k*(1.-d.a)+d; a.rgb*=1.-d.a; } vec3 b=mix(uC1,k.a>0.?k.rgb/k.a:uC1,k.a); if(uFreio>.5&&lado<.5&&k.a*(1.-step(.5,min(a.r,min(a.g,a.b))))>.5){ float br=smoothstep(.225,.25,a.g)*step(a.r,.05); b=mix(b,vec3(1.,.14,.09)*(.75+.5*max(b.r,max(b.g,b.b))),br); k.rgb=mix(k.rgb,b,br); a.g=mix(a.g,1.,br); } float pin=1.-k.a*(1.-step(.5,min(a.r,min(a.g,a.b)))), out1=(1.-pin)*k.a, gl=a.r*out1, lu=a.g*out1, me=a.b*out1*(1.-step(.1,a.g)), pl=clamp(out1-gl-me-step(.1,a.g)*out1,0.,1.);
    vec3 E=ceu(r); float ao=mix(.55,1.,smoothstep(.18,.62,vP.y))*(lado==1.?mix(1.,.62,exp(-pow((min(abs(vP.z-uZr.x),abs(vP.z-uZr.y))-uR*1.15)/.05,2.))*step(vP.y,uR*2.3)):1.);
    vec3 fl=b*(.16+1.02*d)+b*b*pow(max(dot(r,L),0.),6.)*.42; // tinta metálica com verniz por cima
    c=fl*ao+E*(fr*1.25+.085)*mix(.6,1.,ao)*pin; c=mix(c,(k.rgb*.62+E*(.30+.95*fr))*mix(.8,1.,ao),gl); c=mix(c,b*(.25+.35*d)+E*.55*b,me); c=mix(c,b*(.45+.9*d)*ao+E*(.035+.35*fr),pl);
    float la=step(.1,a.g)*out1; c=mix(c,b*(.42+.5*d)+E*(.10+.8*fr)+b*lu*.95,la); }
  else if(t==1) { float zc=abs(vP.z-uZr.x)<abs(vP.z-uZr.y)?uZr.x:uZr.y, g=step(.34,fract(atan(vP.y-uR,vP.z-zc)*3.02+uBal.w+vP.x*3.)); c=vec3(.048,.048,.056)*(.5+1.7*d)*(.70+.30*step(.35,fract(vP.x*34.)))*mix(1.,.55+.75*g,1.-smoothstep(.4,.8,abs(m.x)))+ceu(r)*fr*.25; }
  else if(t==2){ float zc=abs(vP.z-uZr.x)<abs(vP.z-uZr.y)?uZr.x:uZr.y; vec2 w=vec2(vP.z-zc,vP.y-uR)/uR; float a=atan(w.y,w.x)+uBal.w*.33, l=length(w), N=uAro<.5?5.:uAro<1.5?10.:uAro<2.5?8.:5.; float p=.5+.5*cos(a*N), e=smoothstep(uAro<1.5&&uAro>.5?.45:.30,uAro<1.5&&uAro>.5?.62:.52,p); float bor=smoothstep(.60,.63,l); e=max(max(e,bor),1.-smoothstep(.15,.18,l)); if(uAro>3.5) e=1.; vec3 dn=normalize(n+vec3(0.,sin(a)*(bor>.5?.5:(p-.7)*.8),0.)); vec3 fu=mix(vec3(.02),vec3(.30,.30,.33)*(.7+.3*sin(l*60.)),step(l,.48)); c=mix(fu,vec3(.62,.63,.68)*(.25+.75*d)+ceu(reflect(v,dn))*.45,e); c*=1.-.55*smoothstep(.17,.14,l)*step(.09,l); }
  else if(t==3) c=vec3(.035,.035,.042)*(.5+d);
  else if(t==4) c=vec3(.30,.31,.35)*(.25+.5*d)+min(ceu(r),1.)*.28;
  else if(t==7) c=vec3(.10,.12,.16)+ceu(r)*.55;
  else { vec3 b=t==5?uC1:uC2; c=b*(.16+1.02*d)+ceu(r)*(fr*1.25+.085); }
  c=c/(1.+max(max(c.r,max(c.g,c.b))-.92,0.)*.55); o=vec4(c,1); }`
const AROS = { cinco: 0, multi: 1, estrela: 2, rali: 3, calota: 4 }
let G = null
function abre() { const cv = tela(REAL_W * ESC, REAL_H * ESC), gl = cv.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true }); return gl ? { ...estudio(gl, 3), cv } : {} }
// max = quantas pinturas ficam guardadas (cada uma ocupa bastante memória de vídeo)
function estudio(gl, max) {
  const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) { console.warn('carro', gl.getShaderInfoLog(h)); return {} } gl.attachShader(p, h) } gl.linkProgram(p); gl.useProgram(p)
  const u = {}; for (const n of ['uG', 'uPiv', 'uCam', 'uTam', 'uCor', 'uMat', 'uRel', 'uC1', 'uC2', 'uAro', 'uR', 'uZr', 'uBal', 'uAnda', 'uSl', 'uAr', 'uCs', 'uFreio', 'uVira', 'uAmassa', 'uDano']) u[n] = gl.getUniformLocation(p, n); return { amassa: envia(gl, amassados()), gl, p, u, max, malhas: new Map(), folhas: new Map() }
}
const rgb = (h) => [1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255) ** 1.25)
const giro = (passo) => passo * 0.105
const cache = new Map()
// Luz refletida na lataria: a da oficina, ou a do céu da pista em que se corre (visual.amb, posto por luz.js)
const OFICINA = { id: '', ar: [0.22, 0.38, 0.74, 1.02, 0.90, 0.80, 0.20, 0.19, 0.22], sol: [0, 1, 0, 0], cs: [1, 1, 1] }
function envia(gl, c) { const t = gl.createTexture(); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); return t }
const base = (v) => [v.car, v.c1, v.c2, v.pint, v.asa, v.num].join()
function folha(G, v, M, q) { // a pintura de um carro; a mais usada fica por último, a primeira é a que sai
  const { gl } = G, k = base(v); let f = G.folhas.get(k); if (f) G.folhas.delete(k)
  else { if (G.folhas.size >= G.max) { const [c, x] = G.folhas.entries().next().value; x.forEach((t) => gl.deleteTexture(t)); G.folhas.delete(c) } f = pintura(v, M, q).map((c) => envia(gl, c)) }
  G.folhas.set(k, f); return f
}
function pinta(G, v, M, passo, freio, dano, frente, D, solto, bal, anda, w, h, q = 1, corrida = false) {
  const { gl, u } = G, cam = camera(D), am = (D && visual.amb) || OFICINA
  const km = v.car + v.asa; let m = G.malhas.get(km); if (!m) { const [V, I] = chao(M, malha(M, v.asa)), vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, V, gl.STATIC_DRAW); [[3, 0], [3, 12], [1, 24]].forEach(([n, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 28, o) }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW); G.malhas.set(km, m = { vao, n: I.length }) }
  gl.activeTexture(gl.TEXTURE0); const f = folha(G, v, M, q)
  gl.useProgram(G.p); gl.viewport(0, 0, w, h); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.bindVertexArray(m.vao)
  gl.uniform1f(u.uVira, corrida ? -1 : 1); gl.uniform1f(u.uFreio, freio ? 1 : 0); gl.uniform1f(u.uG, giro(passo) + (frente ? Math.PI : 0)); gl.uniform1f(u.uPiv, frente ? M.L * 0.66 : M.L * 0.34); gl.uniform4f(u.uCam, ...cam, POR_M, pisa(cam, M, frente)); gl.uniform2f(u.uTam, REAL_W, REAL_H); gl.uniform4f(u.uBal, ...bal); gl.uniform1f(u.uAnda, anda); gl.uniform3fv(u.uAr, am.ar); gl.uniform4f(u.uSl, ...am.sol); gl.uniform3fv(u.uCs, am.cs); gl.uniform3fv(u.uC1, rgb(v.c1)); gl.uniform3fv(u.uC2, rgb(v.c2)); gl.uniform1f(u.uAro, AROS[M.aro]); gl.uniform1f(u.uR, M.r); gl.uniform4f(u.uZr, M.rz, M.rf, M.L, M.eixo || M.hw)
  gl.uniform2f(u.uDano, dano || 0, perfil(M)(M.vt ? M.vt[0] : 0) + 0.18); [...f, G.amassa].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i([u.uCor, u.uMat, u.uRel, u.uAmassa][i], i) }); if (!solto) { gl.depthMask(false); gl.drawElements(gl.TRIANGLES, CHAO_N, gl.UNSIGNED_INT, (m.n - CHAO_N) * 4); gl.depthMask(true) } gl.drawElements(gl.TRIANGLES, m.n - CHAO_N, gl.UNSIGNED_INT, 0); gl.disable(gl.DEPTH_TEST)
}
// Foto do carro para os menus: [imagem, quanto ela é mais larga que o desenho em pixel]; sem modelo ou no visual clássico devolve null
export const visual = { real: false }
export function figura(v, passo = 0, freio = 0, dano = 0) {
  if (!visual.real) return null
  if (!G) G = abre(); const M = MODELOS[v.car], larga = REAL_W / 124; if (!G.gl || !M || G.gl.isContextLost()) return null
  const k = [base(v), freio ? 1 : 0, dano, passo].join('/'); let s = cache.get(k); if (s) { cache.delete(k); cache.set(k, s); return [s, larga] }
  if (cache.size >= 16) cache.delete(cache.keys().next().value)
  pinta(G, v, M, passo, freio, dano, false, 0, false, [passo * 0.011, 0, 0, passo * 0.37], 0, G.cv.width, G.cv.height)
  s = tela(G.cv.width, G.cv.height); s.getContext('2d').drawImage(G.cv, 0, 0); cache.set(k, s); return [s, larga]
}
// ---------- carros na corrida ----------
// Desenhados direto na placa de vídeo da corrida, sem cópia. Cada carro tem uma imagem só, que é refeita: o seu a cada quadro
// e, dos rivais, os que mais precisam (POR_QUADRO de cada vez). Assim o custo por quadro é fixo, com 2 ou com 8 carros.
const POR_QUADRO = 2
export class Garagem {
  constructor(gl) {
    this.G = estudio(gl, 10); this.gl = gl; this.ok = !!this.G.gl; this.c = new Map(); this.fila = new Map(); if (!this.ok) return
    const w = this.w = REAL_W * ESC, h = this.h = REAL_H * ESC; this.ms = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.ms)
    for (const [f, onde] of [[gl.RGBA8, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT16, gl.DEPTH_ATTACHMENT]]) { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, 4, f, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, onde, gl.RENDERBUFFER, r) }
    this.ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  }
  quadroDe(chave, menor) {
    let im = this.c.get(chave); if (im) return im; const gl = this.gl, t = gl.createTexture(), f = gl.createFramebuffer(), w = Math.round(this.w / menor), h = Math.round(this.h / menor)
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1 + Math.floor(Math.log2(w)), gl.RGBA8, w, h); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); this.c.set(chave, im = { width: w, height: h, naPlaca: t, f, pose: null }); return im
  }
  desenha(im, v, passo, freio, dano, frente, D, solto, bal, anda, q) {
    const gl = this.gl, { width: w, height: h } = im; gl.bindFramebuffer(gl.FRAMEBUFFER, this.ms); pinta(this.G, v, MODELOS[v.car], passo, freio, dano, frente, D, solto, bal, anda, w, h, q, true)
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, im.f); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT])
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, im.naPlaca); gl.generateMipmap(gl.TEXTURE_2D)
  }
  // o seu carro, com volante sem degraus, molas, rodas e reflexo; bal = [inclina para o lado, empina, sobe, giro da roda]
  meu(v, passo, freio, dano, D, solto, bal, anda) { if (!this.ok || !MODELOS[v.car]) return null; const im = this.quadroDe('eu', this.leve ? 1.7 : 1); this.desenha(im, v, passo, freio, dano, false, D, solto, bal, anda, this.leve ? 0.6 : 1); return im }
  // rival: devolve a imagem que tem e, se a pose mudou, entra na fila; w = largura na tela, que dá a preferência
  rival(o, passo, frente, D, solto, w, t) {
    const v = o.look; if (!this.ok || !MODELOS[v.car]) return null
    const chave = base(v) + frente + (o.nome || ''), im = this.quadroDe(chave, frente || this.leve ? 2 : 1), freio = frente ? 0 : o.freio, pose = [passo, freio ? 1 : 0, o.dano, D, solto].join(), anda = !frente && !this.leve && w > 45 && o.vel > 1500
    const faz = () => { im.pose = pose; this.desenha(im, v, passo, freio, o.dano || 0, frente, D, solto, [passo * 0.011, 0, 0, (t * 23) % 60], 0, this.leve ? 0.4 : 0.625) }
    if (!im.pose) faz(); else if (im.pose !== pose || anda) { im.falta = (im.falta || 0) + (im.pose !== pose ? 4 : 1) * (w + 20); this.fila.set(im, faz) } return im
  }
  quadro() { // no começo de cada quadro: refaz os rivais que mais precisam
    if (!this.fila.size) return
    for (const [im, faz] of [...this.fila].sort((a, b) => b[0].falta - a[0].falta).slice(0, this.leve ? 1 : POR_QUADRO)) { faz(); im.falta = 0 } this.fila.clear()
  }
  esvazia() { if (!this.ok) return; this.limpa(); for (const f of this.G.folhas.values()) f.forEach((t) => this.gl.deleteTexture(t)); this.G.folhas.clear() } // ao trocar de gráfico
  limpa() { for (const im of this.c.values()) { this.gl.deleteTexture(im.naPlaca); this.gl.deleteFramebuffer(im.f) } this.c.clear(); this.fila.clear() }
}
// onde um ponto do carro (x para o lado, y altura, z a partir da traseira) cai na figura, contando do canto de cima
export function pontoReal(v, passo, Dc, x, y, z) { const M = MODELOS[v.car], c = camera(Dc), a = giro(passo), piv = M.L * 0.34; x *= LARGO; z -= piv; const X = x * Math.cos(a) + z * Math.sin(a), k = c[0] / (z * Math.cos(a) - x * Math.sin(a) + piv + c[0]); return [REAL_W / 2 + X * k * POR_M, REAL_H - PE - (c[1] + (y * BAIXO - c[1]) * k - pisa(c, M)) * POR_M] }
export function canoReal(v, passo, D) { const M = MODELOS[v.car]; return (M.f1 ? [0] : M.escape ? [-0.52, 0.52] : [0.52]).map((l) => pontoReal(v, passo, D, l * M.hw, M.base + (M.f1 ? 0.45 : 0.035), -0.04)) }
export const freioReal = (v, passo, D) => { const M = MODELOS[v.car]; return (M.f1 ? [0] : [-0.74, 0.74]).map((l) => pontoReal(v, passo, D, l * M.hw, M.f1 ? 0.44 : M.teto ? 0.86 : 0.70, 0)) }
