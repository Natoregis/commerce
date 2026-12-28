// Luz de cinema: desenha a mesma pista com WebGL2. Carros e cenário continuam em pixel; chão, céu, sombra, reflexo,
// farol e acabamento de filme são calculados ponto a ponto. Sem WebGL2 o jogo segue no desenho clássico (render.js).
import { SEG, ROAD } from './tracks.js'
import { mod } from './physics.js'
import { sprite, spriteCarro, canos, fogo, tela, tom, FOGO_W, FOGO_H, FOGO_N, CARRO_W, CARRO_H, FUNDO_W, FUNDO_H } from './sprites.js'

import { Garagem, visual, canoReal, freioReal, REAL_W, REAL_H, PE } from './carros.js'

const VISAO = 170, CAM_H = 1050, CAM_D = 0.84, FRENTE = 1120, CARRO_MUNDO = 470 * 1.32
const PNEU = (38 / CARRO_W) * CARRO_MUNDO / ROAD, LARG_PNEU = PNEU * 0.15
const NIVEL = [2.5, 2, 1.6, 1.25], NIVEL_LEVE = [1.5, 1.25, 1] // pontos desenhados para cada ponto do jogo; os carros são sempre feitos na resolução cheia
const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const cor = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
const mist = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)

// ---------- clima de luz de cada pista ----------
// ceu = alto, meio, horizonte; sol = [x, altura] na tela; noite 0 a 1; molha = quanto a pista reflete; tipo: 0 mato, 1 areia, 2 neve, 3 calçada
// ate = como a luz fica no fim da corrida (a hora passa enquanto se corre)
const TARDE = { sol: [0.66, 0.40], corSol: '#ffae5c', forca: 1, amb: [0.98, 0.9, 0.86] }
const AMB = {
  alpes: { ...TARDE, tipo: 2, molha: 0.5, lago: 1, ceu: ['#2a3f92', '#cf6f92', '#ffc488'], nevoa: '#eab0a4', amb: [0.96, 0.9, 1],
    ate: { ceu: ['#070b26', '#16275a', '#4a5f96'], nevoa: '#3a4a7c', amb: [0.36, 0.43, 0.68], noite: 1, forca: 0, aurora: 1 } },
  orla: { ...TARDE, tipo: 1, molha: 0.08, lago: 1, ceu: ['#2467c8', '#e59a94', '#ffd48e'], nevoa: '#ffc894',
    ate: { ceu: ['#2b2a6b', '#c4587a', '#ff9a5c'], nevoa: '#d98a80', amb: [0.72, 0.6, 0.74], noite: 0.45, forca: 0.9, sol: [0.66, 0.62], corSol: '#ff7a4a' } },
}
AMB.neon = { tipo: 3, molha: 1 }
const padrao = (d) => ({
  tipo: { neve: 2 }[d.clima] ?? (/neon|cidade|paris|londres|fabrica|porto|roma|sp|nova/.test(d.fundo) ? 3 : /mar|canion|deserto|egito|nilo/.test(d.fundo) ? 1 : 0),
  molha: d.clima === 'chuva' ? 1 : d.noite ? 0.6 : d.clima === 'neblina' ? 0.3 : 0.06, ceu: d.cor.ceu, nevoa: d.cor.nevoa, sol: [0.68, 0.6], corSol: d.sol || '#fff0d0',
  forca: d.noite || !d.sol ? 0 : 0.8, amb: d.noite ? [0.5, 0.5, 0.7] : d.clima === 'chuva' ? [0.74, 0.8, 0.84] : [1, 0.98, 0.94], noite: d.noite ? 1 : 0, aurora: 0,
})

// Aparelho simples: pouca memória ou placa de vídeo de entrada. No automático, já começa no gráfico leve.
const FRACO = /PowerVR|SwiftShader|llvmpipe|Mali-(4|T|G31|G51|G52|G57)|Adreno \(TM\) ([345]\d\d|61\d)/i
const simples = (gl) => { const e = gl.getExtension('WEBGL_debug_renderer_info'), placa = String(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); return (navigator.deviceMemory || 8) <= 4 || FRACO.test(placa) }

// ---------- programas ----------
// Onde há #ifdef LEVE, o gráfico leve usa a conta mais barata.
const VS_TELA = `#version 300 es
out vec2 uv; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); uv=p; gl_Position=vec4(p*2.-1.,0,1); }`
const CAB = `#version 300 es
precision highp float; precision highp sampler2D; in vec2 uv; out vec4 o;
uniform vec2 uR; uniform float uT,uHor,uVel,uNoite; uniform vec3 uCar; uniform sampler2D uRuido;
float lum(vec3 c){ return dot(c,vec3(.299,.587,.114)); }
`
// Céu, fundo e chão. A linha (y) da tela sabe a que ponto da pista pertence: uPista = [z no mundo, centro, meia largura, trecho]
const FS_FUNDO = CAB + `
uniform sampler2D uPista,uF0,uF1,uChao,uReflexo,uLuz; uniform vec3 uCeu[3],uNevoa,uTerra[2],uAsf[2],uZeb[2],uLinha,uCorSol,uAmb; uniform vec2 uSol,uPar,uFy; uniform vec4 uLago;
uniform float uForca,uMolha,uNeb,uTipo,uAurora,uL,uEx;
const float ROAD=${ROAD}.;
vec3 ceu(vec2 p,bool simples){
  float t=clamp(p.y/(uHor*1.06),0.,1.)*2.; vec3 c=t<1.?mix(uCeu[0],uCeu[1],smoothstep(0.,1.,t)):mix(uCeu[1],uCeu[2],smoothstep(0.,1.,t-1.));
  vec2 ds=(p-uSol)/uR.y; float r=length(ds*vec2(1.,1.15));
  c+=uCorSol*uForca*(.30*exp(-r*4.2)+.32*exp(-r*13.));
  float alto=max(uHor-p.y,0.); vec2 q=vec2((p.x-uR.x*.5+uPar.x*.35)/(alto+34.),60./(alto+34.));
  float n=texture(uRuido,q*.16+vec2(uT*.002,0)).b*.62+texture(uRuido,q*.47-vec2(uT*.004,.3)).b*.38;
  float nv=smoothstep(.5,.74,n)*smoothstep(0.,40.,alto)*(1.-uNoite*.55);
  #ifdef LEVE
  float n2=n-.04;
  #else
  float n2=texture(uRuido,q*.16+vec2(uT*.002,0)+normalize(vec2(uSol.x-p.x,uSol.y-p.y)+.01)*.03).b;
  #endif
  vec3 claro=mix(uCeu[2]*1.08,uCorSol,.35*uForca)+.12, esc=mix(uCeu[0],uCeu[1],.55)*.92;
  c=mix(c,mix(esc,claro,clamp(.5+(n-n2)*5.+.35*uForca*exp(-r*2.),0.,1.)),nv*.78);
  if(!simples){ c+=uCorSol*uForca*smoothstep(.066,.058,r)*1.5; }
  if(uNoite>.2){ vec2 g=floor(p*.5); float e=fract(sin(dot(g,vec2(12.98,78.23)))*43758.5); c+=step(.9965,e)*(1.-nv)*uNoite*(.5+.5*sin(uT*3.+e*900.))*smoothstep(0.,50.,alto); }
  if(uAurora>.01){ float x=p.x*.006+uPar.x*.0012, f=0.; for(int i=0;i<3;i++){ float k=float(i); float y=uHor*(.30+.13*k)+(texture(uRuido,vec2(x*.22+k*.31+uT*.004,.2+k*.17+uT*.003)).b-.5)*uHor*.75; float d=y-p.y;
      float raia=.55+.45*texture(uRuido,vec2(x*1.9+k*.4+uT*.012,.7)).b*1.6; f+=smoothstep(-3.,5.,d)*exp(-max(d,0.)/(uHor*.2))*raia*(1.-.22*k); }
    c+=uAurora*f*mix(vec3(.12,.95,.55),vec3(.5,.25,.95),clamp((uHor*.62-p.y)/uHor,0.,1.))*.62; }
  return c; }
vec3 longe(vec2 p,bool simples){
  vec3 c=ceu(p,simples); if(!simples&&p.y>uFy[0]+146.){ vec3 lo=mix(uTerra[0],uTerra[1],.5)*uAmb; return mix(lo,mix(uNevoa,uCorSol,.45*uForca*exp(-abs(p.x-uSol.x)/uR.x*5.)),.62); }
  for(int i=0;i<2;i++){ float y=(p.y-uFy[i])/${FUNDO_H}.; if(y<0.||y>1.) continue; vec2 q=vec2((p.x+uPar[i])/${FUNDO_W}.,y); vec4 f=i==0?textureLod(uF0,q,0.):textureLod(uF1,q,0.); if(f.a<.02) continue;
    vec2 d=normalize(uSol-p)*vec2(1.6/${FUNDO_W}.,1.6/${FUNDO_H}.); float ab=i==0?textureLod(uF0,q+d,0.).a:textureLod(uF1,q+d,0.).a;
    vec3 b=f.rgb/f.a; float acesa=smoothstep(.55,.85,max(b.r,b.g))*uNoite*(uTipo>1.5&&uTipo<2.5?0.:1.); float g=texture(uRuido,q*vec2(9.,1.6)).b-.5; vec3 k=b*(1.+g*.3)*mix(uAmb,vec3(1),acesa)*(1.+acesa*.9);
    k=mix(k,mix(uNevoa,uCorSol,.35*uForca*exp(-abs(p.x-uSol.x)/uR.x*4.)),(1.-acesa*.7)*clamp((i==0?.30:.10)+y*y*y*.5,0.,.85)); k*=1.-(uTipo>1.5&&uTipo<2.5?-.12:.22)*uForca; k+=(1.-ab)*uCorSol*uForca*.8; c=mix(c,k,f.a); }
  return c; }
float faixa(float u,float a,float b,float w){ return smoothstep(a-w,a+w,u)*(1.-smoothstep(b-w,b+w,u)); }
void main(){
  vec2 p=vec2(uv.x,1.-uv.y)*uR; int lin=int(p.y/uR.y*float(textureSize(uPista,0).x)); vec4 L=texelFetch(uPista,ivec2(lin,0),0);
  if(L.z<=0.){ o=vec4(longe(p,false),1); return; }
  float u=(p.x-L.y)/L.z, w=1.2/L.z, d=ROAD*${CAM_D}*uEx/L.z, X=u*ROAD, Z=L.x, au=abs(u); vec2 m=vec2(X,Z);
  vec4 a=texture(uRuido,m/2600.), b=texture(uRuido,m/760.), c=texture(uRuido,m/210.), g=texture(uRuido,m/9000.); vec2 nr=(a.xy-.5)*1.3+(b.xy-.5)+(c.xy-.5)*.7;
  vec3 ch=texture(uChao,uv).rgb; vec2 px=vec2(1.5/uR.x,1.5/uR.y); float marca=ch.g, esq=marca, dir=marca, somb=ch.r;
  #ifndef LEVE
  esq=texture(uChao,uv-vec2(px.x,0)).g; dir=texture(uChao,uv+vec2(px.x,0)).g; somb=0.; { float rr=mix(1.,3.5,clamp(L.z/600.,0.,1.)); for(int i=0;i<5;i++){ vec2 q=vec2(float(i-2),float((i*2)%5-2))*px*rr*.7; somb+=texture(uChao,uv+q).r; } somb/=5.; }
  #endif
  float ao=ch.b, par=mod(floor(Z/${SEG * 4}.),2.); vec2 sd=normalize(vec2((uSol.x-uR.x*.5)/uR.x*1.6,1.)); float sol=dot(-nr,sd);
  // terreno
  vec3 k=mix(uTerra[0],uTerra[1],smoothstep(.35,.65,a.b)); float brilho=0., rug=1.;
  if(uTipo>1.5&&uTipo<2.5){ float l=clamp(.70+(sol*.6+dot(-(a.xy-.5),sd))*1.5,0.,1.); vec3 azul=vec3(.52,.58,.88), clara=mix(vec3(.98,.98,1.),uCorSol,.30*uForca)*1.06; k=mix(azul,clara,smoothstep(.1,.9,l));
    k+=vec3(1.,.42,.34)*uForca*.17*pow(1.-l,1.5)+uCorSol*uForca*.12*smoothstep(.55,.8,b.b); // a luz entra na neve e sai mais quente
    float f=texture(uRuido,m/90.+sin(uT*.7)*.002).a; k+=step(.93,f)*smoothstep(6000.,900.,d)*(uForca*.8+uNoite*.35); }
  else if(uTipo<.5){ k*=.70+.62*c.b*.6+.3*b.b; k*=1.+sol*.55; k=mix(k,k*vec3(1.18,1.1,.62),smoothstep(.56,.72,g.b)*.55); }
  else if(uTipo<1.5){ float onda=sin(Z*.022+X*.006+a.b*9.); k*=.93+.07*onda*smoothstep(7000.,1500.,d)+.16*(b.b-.5)+sol*.42; }
  else { vec2 f=abs(fract(m/420.)-.5); float j=smoothstep(.5,.5-max(.012,w*2.2),max(f.x,f.y)); k*=.86+.22*b.b+sol*.18; k*=mix(.72+smoothstep(2000.,9000.,d)*.26,1.,j); brilho=uMolha*.4*smoothstep(.45,.62,a.b); rug=.5; }
  k*=1.-.035*par;
  // asfalto
  float est=1.-smoothstep(1.-w,1.+w,au), zeb=(1.-smoothstep(1.12-w,1.12+w,au))*(1.-est);
  if(au<1.12+w*2.){
    float trilho=0.;
    #ifndef LEVE
    for(int i=0;i<4;i++){ float x0=float(i)*.48-.72; trilho+=exp(-pow((abs(u-x0)-.125)/.045,2.)); } trilho=min(trilho,1.);
    #endif
    vec3 as=mix(uAsf[1],uAsf[0],.5+(b.b-.5)*.8)*(.88+.22*c.b)*(1.-.16*trilho); as*=1.+sol*.16; as*=1.-.35*smoothstep(.018,.0,abs(a.b-.5))*smoothstep(.62,.72,g.b)*smoothstep(4000.,1500.,d);
    float gasta=.62+.55*b.b, ln=faixa(au,.94,.97,w)+par*(faixa(u,-.49,-.47,w)+faixa(u,-.01,.01,w)+faixa(u,.47,.49,w)); as=mix(as,uLinha*.95,clamp(ln*gasta,0.,.95));
    if(Z<${SEG * 3}.){ vec2 q=floor(vec2(u*6.+6.,Z/${SEG}.)); as=mix(vec3(.1,.1,.14),vec3(.95),mod(q.x+q.y,2.)); }
    brilho=uMolha*smoothstep(.40,.62,a.b*.6+g.b*.4+trilho*.05); rug=mix(.75,.12,brilho);
    vec3 zb=mix(uZeb[0],uZeb[1],par)*(.82+.25*c.b)*(1.-.35*smoothstep(1.06,1.12,au)); 
    vec3 e=mix(as,zb,zeb);
    if(uTipo>1.5&&uTipo<2.5){ // a neve invade as beiradas e assenta fora do trilho dos pneus
      float s=smoothstep(.44,.60,a.b*.45+b.b*.3+c.b*.1+smoothstep(.70,1.12,au)*.34-trilho*.10); float l=clamp(.56+sol*1.2+trilho*.0,0.,1.); vec3 ne=mix(vec3(.50,.60,.90),mix(vec3(.97,.98,1.),uCorSol,.25*uForca),l); e=mix(e,ne,s*.92); brilho*=1.-s; rug=mix(rug,1.,s);
      ch.g*=1.; }
    k=mix(k,e,max(est,zeb)); }
  // marca de pneu: risco escuro no asfalto, sulco fundo na neve (uma parede clara, outra na sombra)
  float mk=smoothstep(.05,.7,marca); if(uTipo>1.5&&uTipo<2.5){ k=mix(k,k*vec3(.58,.68,.90),mk*.7); k+=clamp((dir-esq)*(uSol.x>uR.x*.5?1.:-1.),-.6,.6)*vec3(.30,.28,.34); } else k=mix(k,vec3(.05,.045,.07),mk*.62);
  // água e gelo: espelho do céu, das montanhas e do que está na beira
  float lago=0.; if(uLago.w>0.){ float b0=2.05+(g.b-.5)*1.1+(a.b-.5)*.28, s=u*uLago.z, e=min(Z-uLago.x,uLago.y-Z); lago=smoothstep(b0-.02,b0+.02+w,s-max(0.,1400.-e)*.0011)*step(0.,e); float praia=smoothstep(b0-.35,b0,s-max(0.,1400.-e)*.0011)*step(0.,e)*(1.-lago); k*=1.-.22*praia; }
  float mo=max(brilho,lago);
  if(mo>.02){ vec2 on=lago>.5?vec2(texture(uRuido,m/vec2(900.,2200.)+vec2(uT*.012,uT*.02)).x-.5,texture(uRuido,m/vec2(700.,1500.)-uT*.016).y-.5):nr*.35; float lon=clamp(d/9000.,0.,1.);
    vec2 pr=vec2(p.x+on.x*7.*(1.-lon*.7),2.*(uHor+3.)-p.y+on.y*9.*(1.-lon*.7)); pr.y=lago>.5?pr.y:pr.y*.9;
    #ifdef LEVE
    vec3 r=mix(uCeu[1],uCeu[2],clamp(pr.y/uHor,0.,1.));
    #else
    vec3 r=longe(vec2(pr.x,clamp(pr.y,2.,uHor)),true);
    vec4 e=textureLod(uReflexo,uv+on*vec2(.020,.035),lago>.5?.6:rug*3.2+.8); r=mix(r,e.rgb/max(e.a,.001),e.a*.92);
    #endif
    float fr=lago>.5?mix(.74,.97,lon):mix(.30+.32*uNoite,.88,smoothstep(700.,7000.,d)); if(lago>.5) r=mix(r,mix(uCeu[0],vec3(.10,.50,.62),.35)*uAmb,.36*(1.-lon*.6)); k=mix(k,r*mix(vec3(.80,.90,1.),vec3(1),lon),mo*fr*(uTipo>1.5&&uTipo<2.5&&lago<.5?.8:1.));
    float gl=exp(-pow((p.x+on.x*60.-uSol.x)/(26.+L.z*.05),2.)); k+=uCorSol*uForca*gl*mo*(.35+1.3*smoothstep(.02,.16,abs(on.y)))*(lago>.5?.8:.6); }
  float rasa=exp(-pow((p.x-uSol.x)/(uR.x*.16),2.))*uForca; k+=uCorSol*rasa*.16*smoothstep(500.,9000.,d)*(1.-lago);
  // luz e sombra
  k*=mix(vec3(1),vec3(.24,.27,.50),clamp(somb*1.25,0.,1.)*(.88-.25*lago)*(1.-uNoite*.6)); k*=1.-.62*clamp(ao,0.,1.)*(1.-lago);
  vec3 am=mix(uAmb,vec3(1),lago*.6); vec3 li=k*am;
  if(uNoite>.01){ float dz=d-${FRENTE - 150}., lx=X-uCar.z*ROAD; float ab=260.+max(dz,0.)*.24; float f=0.; for(int i=0;i<2;i++){ float q=(lx-(float(i)*2.-1.)*170.)/ab; f+=exp(-q*q*1.5); } f*=smoothstep(-120.,500.,dz)*exp(-max(dz-1500.,0.)/6200.); li+=k*vec3(1.,.88,.66)*f*uNoite*(uTipo>1.5&&uTipo<2.5?.46:.72)*(.75+.5*b.b); }
  li+=(k*.85+.05)*texture(uLuz,uv).rgb*1.5+texture(uLuz,uv+nr*vec2(.02,.05)).rgb*brilho*(1.-lago)*.55;
  float nn=L.w/${VISAO}., fo=1.-exp(-nn*nn*uNeb); vec3 nv=mix(uNevoa,uCorSol,.45*uForca*exp(-abs(p.x-uSol.x)/uR.x*5.)); o=vec4(mix(li,nv,fo*(1.-lago*.7)),1); }`

const VS_Q = `#version 300 es
layout(location=0) in vec2 aP; layout(location=1) in vec2 aU; layout(location=2) in vec4 aC; layout(location=3) in vec4 aD; uniform vec2 uR; out vec2 vU; out vec4 vC,vD; void main(){ vU=aU; vC=aC; vD=aD; gl_Position=vec4(aP.x/uR.x*2.-1.,1.-aP.y/uR.y*2.,0,1); }`
// modo 0 = cena; 1 = sombra e marcas no chão; 2 = reflexo; 3 = luz somada
const FS_Q = `#version 300 es
precision highp float; precision highp sampler2D; in vec2 vU; in vec4 vC,vD; out vec4 o; uniform sampler2D uTex,uRuido,uPista; uniform int uModo; uniform vec2 uR,uDir; uniform vec3 uAmb,uCorSol,uNevoa; uniform float uForca,uNoite,uNeve;
float A(vec2 q,float l){ return q.x<0.||q.y<0.||q.x>1.||q.y>1.?0.:textureLod(uTex,q,l).a; }
void main(){
  if(uModo==1){ float n=texelFetch(uPista,ivec2(int((1.-gl_FragCoord.y/uR.y)*float(textureSize(uPista,0).x)),0),0).w; if(n<vD.x-1.6||n>vD.y+1.6) discard; o=vec4(vC.rgb*A(vU,vD.z)*vC.a,0); return; }
  vec4 t=texture(uTex,vU,uModo==0&&vD.z>.03&&vD.z<.09?-.8:0.); if(t.a<.01) discard;
  if(uModo==3){ o=vec4(t.rgb*vC.rgb*vC.a,0); return; }
  if(vD.z<0.){ o=vec4(t.rgb*vC.rgb*vC.a,t.a*vC.a*(1.-vD.w)); return; }
  vec3 b=t.rgb/t.a; vec2 s=vec2(textureSize(uTex,0)), e=2.2/s; float em=smoothstep(.74,.96,max(b.r,max(b.g,b.b)))*uNoite; if(uNeve>0.) em*=smoothstep(.3,.6,max(b.r,max(b.g,b.b))-min(b.r,min(b.g,b.b)));
  if(uModo==2){ b=mix(b*uAmb,b*1.7,em); o=vec4(mix(uNevoa,b,vD.x)*t.a*vC.a,t.a*vC.a); return; }
  #ifdef LEVE
  float qc=vD.z; if(qc>.03&&qc<.09) b*=1.06; vec3 kl=b*mix(1.,smoothstep(-.12,.30,1.-vU.y)*.4+.6,qc)*(1.-.07*uForca), rl=mix(kl*mix(uAmb,vec3(1),qc>.03&&qc<.09?.22:0.),b*1.3,em)+kl*vec3(1.,.88,.68)*vD.y*1.15*uNoite;
  o=vec4(mix(uNevoa,rl,vD.x)*t.a*vC.a,t.a*vC.a); return;
  #else
  vec2 n=vec2(A(vU-vec2(e.x,0),2.4)-A(vU+vec2(e.x,0),2.4),A(vU-vec2(0,e.y),2.4)-A(vU+vec2(0,e.y),2.4)); float l=dot(n,uDir), q=vD.z;
  float g=texture(uRuido,vU*s/70.).b-.5; vec3 k=b*(1.+l*.62*q+g*.34*q)*(1.-.07*uForca);
  k*=mix(1.,smoothstep(-.12,.30,1.-vU.y)*.4+.6,q);
  if(uNeve>0.&&q>.5){ float c=0.; for(int i=1;i<4;i++) c=max(c,1.-A(vU-vec2(0.,float(i))/s,0.)); vec3 ne=mix(vec3(.72,.80,.98),vec3(1.,.97,.96),.5+.5*l); k=mix(k,ne,c*smoothstep(-.12,.1,g+n.y*-.3)*.95); }
  bool ca=q>.03&&q<.09; vec3 r=mix(k*mix(uAmb,vec3(1),ca?.22:0.),b*1.4,em); r+=k*vec3(1.,.88,.68)*vD.y*1.15*uNoite;
  float bd=1.-A(vU+uDir*1.4/s,0.); float ch=smoothstep(.85,1.,t.a); if(ca){ float ct=min(min(A(vU+vec2(e.x,0),0.),A(vU-vec2(e.x,0),0.)),A(vU-vec2(0,e.y),0.)); r*=mix(.55,1.,smoothstep(.3,.95,ct)); } r+=uCorSol*uForca*bd*ch*(.35+.5*q)*.9; r+=vec3(.35,.55,.6)*uNoite*ch*(1.-A(vU-vec2(0,1.2)/s,0.))*.16;
  o=vec4(mix(uNevoa,r,vD.x)*t.a*vC.a,t.a*vC.a);
  #endif
}`

const FS_CLARO = CAB + `uniform sampler2D uC; uniform float uCorte; void main(){ vec3 s=vec3(0); vec2 e=1./vec2(textureSize(uC,0)); for(int i=0;i<4;i++){ vec3 c=min(texture(uC,uv+(vec2(i&1,i>>1)*2.-1.)*e).rgb,vec3(4)); float m=max(c.r,max(c.g,c.b)); s+=c*smoothstep(uCorte,uCorte+.5,m); } o=vec4(s*.25,1); }`
const FS_BORRA = CAB + `uniform sampler2D uC; uniform vec2 uD; void main(){ vec3 s=texture(uC,uv).rgb*.227; s+=(texture(uC,uv+uD*1.385).rgb+texture(uC,uv-uD*1.385).rgb)*.316; s+=(texture(uC,uv+uD*3.231).rgb+texture(uC,uv-uD*3.231).rgb)*.0703; o=vec4(s,1); }`
// raios de sol, calculados pequenos e só ampliados no fim
const FS_RAIO = CAB + `uniform sampler2D uC; uniform vec2 uSol; void main(){ float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))); vec2 s=vec2(uSol.x/uR.x,1.-uSol.y/uR.y), dd=(s-uv)/14., q=uv+dd*j; vec3 r=vec3(0); float pe=1.; for(int i=0;i<14;i++){ r+=texture(uC,q).rgb*pe; q+=dd; pe*=.922; } o=vec4(r/14.,1); }`
const FS_FILME = CAB + `uniform sampler2D uC,uB1,uB2,uRaio; uniform float uOleo; uniform vec2 uSol,uFoco; uniform vec4 uFa; uniform float uForca,uNitro,uPoeira; uniform vec3 uCorSol;
float cone(vec2 p,vec2 a,vec2 b,float w0,float w1){ vec2 d=b-a; float t=dot(p-a,d)/dot(d,d); if(t<0.||t>1.) return 0.; float x=abs(d.x*(p.y-a.y)-d.y*(p.x-a.x))/length(d); return smoothstep(1.,.15,x/mix(w0,w1,t))*pow(1.-t,1.4)*smoothstep(0.,.06,t); }
void main(){ vec2 p=vec2(uv.x,1.-uv.y)*uR; vec2 f=vec2(uFoco.x,1.-uFoco.y), v=uv-f; float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));
  vec2 dc=(p-vec2(uCar.x,uCar.y-uCar.z*.26))/(uCar.z*vec2(.72,.52)); float livre=smoothstep(.8,1.5,length(dc)); float forte=smoothstep(.10,.75,length(v*vec2(1.,1.25)))*livre*uVel*(.045+uNitro*.075);
  vec3 c=texture(uC,uv).rgb; if(uOleo>.02){ for(int i=0;i<10;i++){ float k=float(i)+j, a=k*2.4; c+=texture(uC,uv+vec2(cos(a)*uR.y/uR.x,sin(a))*sqrt(k/10.)*uOleo*.030).rgb; } c/=11.; } // óleo na tela: tudo borrado
  #ifndef LEVE
  else if(forte>.0012){ for(int i=1;i<6;i++){ c+=texture(uC,uv-v*forte*(float(i)-.5+j)/6.).rgb; } c/=6.; if(uNitro>.02){ vec2 q=uv-v*forte*.5, d=v*uNitro*.006*livre; c.r=mix(c.r,texture(uC,q-d).r,.6); c.b=mix(c.b,texture(uC,q+d).b,.6); } }
  else  { vec2 e=1./vec2(textureSize(uC,0)); vec3 m=(texture(uC,uv+vec2(e.x,0)).rgb+texture(uC,uv-vec2(e.x,0)).rgb+texture(uC,uv+vec2(0,e.y)).rgb+texture(uC,uv-vec2(0,e.y)).rgb)*.25; c+=clamp(c-m,-.12,.12)*.7; }
  c+=texture(uB1,uv).rgb*.34+texture(uB2,uv).rgb*.42;
  if(uForca>.02) c+=texture(uRaio,uv).rgb*uForca*.55*uCorSol;
  #endif
  if(uNoite>.02){ float po=.55+.9*(texture(uRuido,p/260.+vec2(uT*.05,-uT*.12)).b*.6+texture(uRuido,p/90.+vec2(-uT*.09,uT*.2)).b*.4-.3); vec2 b=uFa.xy; float w=uCar.z; float cn=0.; for(int i=0;i<2;i++){ float s=float(i)*2.-1.; cn+=smoothstep(.9,1.35,length(dc))*cone(p,vec2(uCar.x+s*w*.27,uCar.y-w*.24),b+vec2(s*w*.20,0),w*.07,w*.62); } c+=vec3(1.,.90,.70)*cn*po*uNoite*(.30-uPoeira*.06); }
  // filme: contraste em S, sombras frias, luzes quentes, bordas escuras e um grão bem leve
  c=max(c,0.); vec3 h=max(c-.72,0.); c=min(c,.72)+.28*(1.-exp(-h/.28)); c=mix(c,c*c*(3.-2.*c),.42); float y=lum(c); c=mix(vec3(y),c,1.24); c=mix(c*vec3(.94,.99,1.08),c*vec3(1.045,1.,.95),smoothstep(.15,.75,y));
  vec2 vg=(uv-.5)*vec2(1.,.92); c*=1.-dot(vg,vg)*.62; c+=(fract(sin(dot(gl_FragCoord.xy+uT*60.,vec2(12.9,78.2)))*43758.5)-.5)*.022; o=vec4(c,1); }`

// retrovisor: o quadro já pronto, colado no lugar da moldura
const FS_COPIA = CAB + `uniform sampler2D uC; void main(){ vec3 c=texture(uC,uv).rgb; c*=vec3(.95,.99,1.05); c+=vec3(.10,.12,.15)*smoothstep(.10,.0,abs(uv.x*.55+uv.y*.35-.62)); o=vec4(c,1); }`

const macio = (n = 64, p = 1.6) => { const c = tela(n, n), g = c.getContext('2d'), d = g.createImageData(n, n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const r = Math.hypot(x + 0.5 - n / 2, y + 0.5 - n / 2) / (n / 2), i = (y * n + x) * 4; d.data[i] = d.data[i + 1] = d.data[i + 2] = 255; d.data[i + 3] = 255 * Math.max(0, 1 - r) ** p } g.putImageData(d, 0, 0); return c }
// Ruído que se repete sem emenda: rg = relevo (normal), b = altura, a = grão solto
function ruido(n = 256) {
  let s = 7; const R = () => ((s = (s * 16807) % 2147483647) / 2147483647), h = new Float32Array(n * n)
  for (let o = 4, a = 0.5; o <= 128; o *= 2, a *= 0.56) { const g = Float32Array.from({ length: o * o }, R); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = (x / n) * o, v = (y / n) * o, i = u | 0, j = v | 0, f = u - i, k = v - j, F = f * f * (3 - 2 * f), K = k * k * (3 - 2 * k), G = (a, b) => g[(b % o) * o + (a % o)]; h[y * n + x] += a * ((G(i, j) * (1 - F) + G(i + 1, j) * F) * (1 - K) + (G(i, j + 1) * (1 - F) + G(i + 1, j + 1) * F) * K) } }
  let a = 9, b = -9; for (const v of h) { a = Math.min(a, v); b = Math.max(b, v) } const d = new Uint8Array(n * n * 4), H = (x, y) => (h[((y + n) % n) * n + ((x + n) % n)] - a) / (b - a)
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4; d[i] = lim(0.5 + (H(x + 1, y) - H(x - 1, y)) * 4) * 255; d[i + 1] = lim(0.5 + (H(x, y + 1) - H(x, y - 1)) * 4) * 255; d[i + 2] = H(x, y) * 255; d[i + 3] = R() * 255 }
  return d
}

export class Luz {
  constructor(T) {
    this.T = T; this.liga = false; this.cv = document.createElement('canvas'); this.cv.id = 'luz'; this.cv.hidden = true; T.cv.before(this.cv)
    const gl = this.gl = this.cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' }); if (!gl) return
    this.ok = true
  }
  // Compila só o que o modo escolhido usa: em celular simples, compilar tudo demora.
  prepara(leve) {
    const gl = this.gl, nome = leve ? 'leve' : 'alto'; this.Ps ||= {}; this.def = leve ? '\n#define LEVE' : ''
    try { this.P = this.Ps[nome] ||= { fundo: this.prog(VS_TELA, FS_FUNDO), q: this.prog(VS_Q, FS_Q), filme: this.prog(VS_TELA, FS_FILME), copia: this.prog(VS_TELA, FS_COPIA), ...(!leve && { claro: this.prog(VS_TELA, FS_CLARO), borra: this.prog(VS_TELA, FS_BORRA), raio: this.prog(VS_TELA, FS_RAIO) }) } } catch (e) { console.warn('luz', e); return this.ok = false }
    if (this.tx) return true
    this.hdr = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')); gl.getExtension('OES_texture_float_linear'); this.an = gl.getExtension('EXT_texture_filter_anisotropic')
    this.tx = new Map(); this.ruido = this.textura(null, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, ruido()); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); if (this.an) gl.texParameterf(gl.TEXTURE_2D, this.an.TEXTURE_MAX_ANISOTROPY_EXT, 8)
    this.linhas = gl.createTexture(); this.buf = gl.createBuffer(); this.idx = gl.createBuffer(); this.vao = gl.createVertexArray(); this.vazio = gl.createVertexArray(); this.MAX = 3000; this.dados = new Float32Array(this.MAX * 48)
    gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); gl.bufferData(gl.ARRAY_BUFFER, this.dados.byteLength, gl.DYNAMIC_DRAW); [[2, 0], [2, 8], [4, 16], [4, 32]].forEach(([n, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 48, o) })
    const ix = new Uint16Array(this.MAX * 6); for (let i = 0; i < this.MAX; i++) ix.set([0, 1, 2, 0, 2, 3].map((k) => k + i * 4), i * 6); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.idx); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); gl.bindVertexArray(null)
    this.bola = macio(); this.po = macio(64, 0.9); this.cheio = tela(2, 2); { const g = this.cheio.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 2, 2) } this.disco = tela(64, 64); { const g = this.disco.getContext('2d'); g.fillStyle = '#fff'; g.beginPath(); g.arc(32, 32, 31, 0, 7); g.fill() }
    this.gar = new Garagem(gl); this.letras = new Map(); this.flocos = Array.from({ length: 130 }, () => [Math.random(), Math.random(), Math.random()]); return true
  }
  prog(vs, fs) {
    const gl = this.gl, p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s.replace('300 es', '300 es' + this.def)); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h) }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const a = gl.getActiveUniform(p, i), n = a.name.replace('[0]', ''); u[n] = { l: gl.getUniformLocation(p, a.name), t: a.type } } return { p, u }
  }
  usa(P, v) {
    const gl = this.gl; gl.useProgram(P.p); let un = 0
    for (const k in P.u) { const x = v[k] ?? this.com[k], { l, t } = P.u[k]; if (x === undefined) continue
      if (t === gl.SAMPLER_2D) { gl.activeTexture(gl.TEXTURE0 + un); gl.bindTexture(gl.TEXTURE_2D, x); if (k === 'uTex') this.unTex = un; gl.uniform1i(l, un++) } else if (t === gl.FLOAT) gl.uniform1f(l, x); else if (t === gl.INT) gl.uniform1i(l, x); else if (t === gl.FLOAT_VEC2) gl.uniform2fv(l, x); else if (t === gl.FLOAT_VEC3) gl.uniform3fv(l, x); else gl.uniform4fv(l, x) }
  }
  textura(im, repete) {
    const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); const w = repete ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    if (im) { gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D) } return t
  }
  tex(im) { if (im.naPlaca) return im.naPlaca; let t = this.tx.get(im); if (!t) { if (this.tx.size > 500) this.limpa(); this.tx.set(im, t = this.textura(im)); if (im === this.bola || im === this.po || im === this.disco || im.liso) this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MAG_FILTER, this.gl.LINEAR) } return t }
  limpa() { for (const t of this.tx.values()) this.gl.deleteTexture(t); this.tx.clear() }
  alvo(w, h, hdr, mip) {
    const gl = this.gl, t = gl.createTexture(), f = gl.createFramebuffer(); w = Math.max(2, Math.round(w)); h = Math.max(2, Math.round(h)); gl.bindTexture(gl.TEXTURE_2D, t); hdr && this.hdr && !this.leve ? gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null) : gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_NEAREST : gl.LINEAR); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }
  }
  ajustar() {
    const { W, H } = this.T, rev = this.rev, e = rev ? (this.leve ? 1.25 : 2.5) : Math.min(this.esc, Math.max(this.leve ? 1 : 1.25, ((devicePixelRatio || 1) * (innerHeight || H)) / H)); const lados = [W, H, e, !!this.leve].join(); if (this.lados === lados) return; this.lados = lados
    for (const a of Object.values(this.A || {})) { this.gl.deleteTexture(a.t); this.gl.deleteFramebuffer(a.f) }
    const w = Math.round(W * e), h = Math.round(H * e); if (!rev) { this.cv.width = w; this.cv.height = h; this.vidro = null }
    this.A = { cena: this.alvo(w, h, 1), chao: this.alvo(W * Math.min(e, 2), H * Math.min(e, 2)), reflexo: this.leve ? this.alvo(2, 2, 0, 1) : this.alvo(W, H, 0, 1), luz: this.alvo(W / 2, H / 2, 1), b1: this.alvo(W / 2, H / 2, 1), b1b: this.alvo(W / 2, H / 2, 1), raio: this.alvo(W / 2, H / 2, 1), b2: this.alvo(W / 6, H / 6, 1), b2b: this.alvo(W / 6, H / 6, 1), ...(rev && { fim: this.alvo(w, h) }) }
    this.lin = new Float32Array(h * 4); const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, this.linhas); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, h, 1, 0, gl.RGBA, gl.FLOAT, this.lin); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST)
  }
  // Modos: alto, leve (mesmo visual com contas mais baratas), classico (pixel) e auto, que escolhe pelo aparelho.
  mostra(modo) {
    this.modo = modo = modo === true ? 'alto' : modo === false ? 'classico' : modo; let leve = false; if (this.ok && modo !== 'classico') { let ja = ''; try { ja = localStorage.getItem('copa-nitro-leve') || '' } catch { } leve = modo === 'leve' || (modo === 'auto' && (!!ja || simples(this.gl))) }
    this.liga = modo !== 'classico' && !!this.ok && this.prepara(leve); if (this.liga && (this.leve !== leve || !this.q)) { this.leve = this.gar.leve = leve; this.gar.esvazia(); this.escala = leve ? NIVEL_LEVE : NIVEL; this.quadros = this.soma = 0; this.q = { vezes: 0 }; this.nivel(0) }
    visual.real = this.liga; this.cv.hidden = !this.liga; this.T.cv.classList.toggle('sobre', this.liga)
  }
  alivia() { // no automático, um aparelho que não dá conta passa para o leve e fica assim nas próximas vezes
    if (this.modo !== 'auto' || this.leve) return false; try { localStorage.setItem('copa-nitro-leve', '1') } catch { } this.mostra('auto'); this.avisa?.(); return true
  }
  pista(p) {
    this.p = p; this.limpa(); this.gar.limpa(); this.q.vezes = 0; this.fundos = this.T.fundos.slice(0, 2).map((f) => { const t = this.textura(f, true); this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_T, this.gl.CLAMP_TO_EDGE); this.tx.set(f, t); return t })
    const a = { ...padrao(p.def), ...AMB[p.def.id] }, pr = (o) => ({ ceu: o.ceu.map(cor).flat(), nevoa: cor(o.nevoa), corSol: cor(o.corSol), sol: o.sol, amb: o.amb, noite: o.noite || 0, forca: o.forca, aurora: o.aurora || 0 }); this.amb = a; this.de = pr(a); this.ate = a.ate ? pr({ ...a, ...a.ate }) : this.de
    { const c = a.ceu.map(cor), cl = (q, f, m = 0) => q.map((x) => x * f + m), dir = [(a.sol[0] - 0.5) * 1.7, 0.50, 0.80], l = Math.hypot(...dir); visual.amb = { id: '@' + p.idx, ar: [...cl(mist(c[0], c[1], 0.25), 0.85, 0.06), ...cl(c[2], 1.02, 0.06), ...cl(cor(p.def.cor.chao[0]), 0.34, 0.04)], sol: [...dir.map((x) => x / l), a.forca], cs: cor(a.corSol) } }
    // tudo que aparece na pista vai para a placa de vídeo agora, e não no meio da corrida
    { const ja = new Set(), leva = (tipo, x) => { const k = tipo + '/' + x; if (ja.has(k)) return; ja.add(k); const s = sprite(tipo, x); if (s?.img) this.tex(s.img) }; leva('largada'); for (const l of p.cena) for (const q of l) leva(q.tipo, q.v); for (const l of p.porSeg) for (const o of l) if (!/turbo|oleo|gelo|poca|rampa/.test(o.tipo)) leva(o.tipo); for (const im of [this.bola, this.po, this.cheio, this.disco]) this.tex(im); for (let i = 0; i < FOGO_N; i++) this.tex(fogo(i)) }
    // lagos: trechos quase retos, com a margem livre de cenário
    this.lagos = []; if (a.lago) for (let s = 60; s < p.N - 190; s += 10) { let c = 0; for (let k = 0; k < 150; k += 5) c = Math.max(c, Math.abs(p.curva[s + k])); if (c < 3.3 && !p.cena.slice(s, s + 150).some((l) => l.some((q) => q.x === 0))) { const lado = this.lagos.length & 1 ? -1 : 1; this.lagos.push([s * SEG, (s + 150) * SEG, lado]); for (let k = 0; k < 150; k++) p.cena[s + k] = p.cena[s + k].filter((q) => q.x * lado < 1.75); s += 330 } }
  }
  // ---- quadros (retângulos com textura) ----
  poe(L, im, x0, y0, x1, y1, x2, y2, x3, y3, c, d, u0 = 0, v0 = 0, u1 = 1, v1 = 1) { L.push([im, x0, y0, u0, v0, x1, y1, u1, v0, x2, y2, u1, v1, x3, y3, u0, v1, c, d]) }
  caixa(L, im, x, y, w, h, c, d, v1 = 1) { this.poe(L, im, x, y, x + w, y, x + w, y + h, x, y + h, c, d, 0, 0, 1, v1) }
  joga(L, alvo, modo, limpa, vals = {}) {
    const gl = this.gl, D = this.dados, n = Math.min(L.length, this.MAX); gl.bindFramebuffer(gl.FRAMEBUFFER, alvo.f); gl.viewport(0, 0, alvo.w, alvo.h); if (limpa) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT) } if (!n) return
    for (let i = 0, o = 0; i < n; i++) { const q = L[i], c = q[17], d = q[18]; for (let k = 0; k < 4; k++) { for (let j = 0; j < 4; j++) D[o++] = q[1 + k * 4 + j]; for (let j = 0; j < 4; j++) D[o++] = c[j]; for (let j = 0; j < 4; j++) D[o++] = d[j] } }
    const lote = []; for (let i = 0; i < n; i++) { const t = this.tex(L[i][0]); if (lote.length && lote.at(-1)[0] === t) lote.at(-1)[2]++; else lote.push([t, i, 1]) }
    gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); gl.bufferData(gl.ARRAY_BUFFER, D, gl.STREAM_DRAW, 0, n * 48); gl.enable(gl.BLEND); modo === 1 ? gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR) : gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    this.usa(this.P.q, { uModo: modo, uTex: lote[0][0], uR: modo === 1 ? [alvo.w, alvo.h] : this.com.uR, ...vals }); if (modo === 1) gl.uniform2fv(this.P.q.u.uR.l, this.com.uR)
    gl.activeTexture(gl.TEXTURE0 + this.unTex); for (const [t, i, q] of lote) { gl.bindTexture(gl.TEXTURE_2D, t); gl.drawElements(gl.TRIANGLES, q * 6, gl.UNSIGNED_SHORT, i * 12) } gl.disable(gl.BLEND)
  }
  passe(P, alvo, v) { const gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, alvo ? alvo.f : null); gl.viewport(0, 0, alvo ? alvo.w : this.cv.width, alvo ? alvo.h : this.cv.height); gl.bindVertexArray(this.vazio); this.usa(P, v); gl.drawArrays(gl.TRIANGLES, 0, 3) }

  // Qualidade: medida só na corrida (o menu roda a 30 quadros de propósito). Se está lento, experimenta o nível mais leve:
  // se nem assim melhora, o limite é do aparelho (economia de bateria) e a nitidez volta; se melhora, sobe até onde ficar liso.
  medir(v) {
    if (this.fixo || v.prog === undefined || !(v.dt > 0) || v.dt > 0.09) { this.quadros = this.soma = 0; return }
    if (++this.quadros <= 15) return; this.soma += v.dt; if (this.quadros < 65) return
    const m = this.soma / 50, lento = m > 0.0225, fim = this.escala.length - 1, q = this.q; this.quadros = this.soma = 0
    const trava = (n, base) => { this.nivel(n); q.fase = 'certo'; q.base = base }
    if (!q.fase || q.fase === 'certo') { if (lento && m > (q.base || 0) * 1.3 && this.n < fim && q.vezes++ < 3) { q.antes = m; q.fase = 'sonda'; this.nivel(fim) } }
    else if (q.fase === 'sonda') { if (m > 0.04 && this.alivia()) return; if (m > q.antes * 0.88 && m < 0.04) trava(0, q.antes); else if (lento) { if (m < 0.028 || !this.alivia()) trava(fim, m) } else { q.fase = 'sobe'; this.nivel(fim - 1) } }
    else if (lento) trava(this.n + 1, 0.0225); else if (this.n) this.nivel(this.n - 1); else trava(0, m)
  }
  nivel(n) { this.n = n; this.esc = this.escala[n] }
  // ---- retrovisor: a mesma pista, com a mesma luz, percorrida ao contrário ----
  troca(o) { for (const k of ['T', 'A', 'lin', 'linhas', 'lados', 'lagos', 'p', 'ni']) [this[k], o[k]] = [o[k], this[k]] }
  espelho(cv, v) {
    const p = this.p, L = p.L, N = p.N, volta = (z) => L - mod(z, L)
    if (this.esp?.de !== p) {
      const f = (a, d) => Array.from({ length: N }, (_, i) => a[mod(N - d - i, N)]), W = 240, H = 72, F = () => new Float32Array(VISAO + 2), M = this.T
      const T = { W, H, hor: H * 0.40, ex: W * 0.74, ey: H * 1.02, par: [300, 420], t: 0, treme: 0, fundos: M.fundos, riscos: { get: (n) => M.riscos.get(N - 1 - n)?.map(([a, b]) => [b, a]) } }; for (const k of ['sx', 'sy', 'sw', 'corte', 'cx', 'cy']) T[k] = F()
      this.esp = { ...(this.esp || { A: null, lados: '', linhas: this.gl.createTexture() }), T, ni: 0, de: p, p: { ...p, curva: f(p.curva, 1), alt: f(p.alt, 0), cena: f(p.cena, 0), porSeg: f(p.porSeg, 0) }, lagos: this.lagos.map(([a, b, l]) => [L - b, L - a, l]) }; T.p = this.esp.p
    }
    if (cv.width !== 1) cv.width = cv.height = 1 // o desenho vem de baixo: aqui fica só a moldura
    const e = this.esp; e.vale = 5; e.vez = ((e.vez || 0) + 1) % (this.leve ? 4 : 2); if (e.vez && e.pronto) return // um quadro sim, outro não (no leve, um a cada quatro)
    const w = { ...v, dist: volta(v.dist) + FRENTE, dt: v.dt * (this.leve ? 4 : 2), nitro: false, prog: v.prog, manchas: (v.manchas || []).map((m) => ({ ...m, dist: volta(m.dist) })), carros: v.carros.filter((o) => !o.eu).map((o) => ({ ...o, dist: volta(o.dist), nome: '', emo: null })) }
    this.troca(e); this.rev = true; try { this.desenhar(w) } finally { this.rev = false; this.troca(e) } e.pronto = true
  }
  cola2(e) { // o quadro do retrovisor no lugar da moldura
    if (!(e.vale-- > 0) || !e.pronto) return; const gl = this.gl
    if (!this.vidro) { const el = document.getElementById('retrovisor'), a = el?.getBoundingClientRect(), b = this.cv.getBoundingClientRect(); if (!a?.width || !b.width) return; const k = this.cv.width / b.width, m = el.clientLeft; this.vidro = [(a.left - b.left + m) * k, (b.bottom - a.bottom + m) * k, (a.width - m * 2) * k, (a.height - m * 2) * k].map(Math.round) }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(...this.vidro); gl.bindVertexArray(this.vazio); this.usa(this.P.copia, { uC: e.A.fim.t }); gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  desenhar(v) {
    const T = this.T, { W, H, p, hor } = T, N = p.N, L = p.L, d = p.def, gl = this.gl; if (this.p !== p) this.pista(p); this.ajustar(); T.t += v.dt; const t = T.t
    if (!this.rev) { this.medir(v); this.gar.quadro() }
    const leve = this.leve, V = this.rev ? (leve ? 55 : 80) : leve ? 135 : VISAO // no retrovisor, o longe nem aparece
    const q0 = lim(v.prog ?? 0), hora = q0 * q0 * (3 - 2 * q0), A = this.de, B = this.ate, m = (k) => (typeof A[k] === 'number' ? A[k] + (B[k] - A[k]) * hora : mist(A[k], B[k], hora)), noite = m('noite'), forca = m('forca') * (this.rev ? 0.3 : 1), nev = d.neblina
    T.treme = Math.max(0, T.treme - v.dt * 3); const tx = T.treme > 0 ? (Math.random() - 0.5) * T.treme * 9 : 0, ty = T.treme > 0 ? (Math.random() - 0.5) * T.treme * 9 : 0
    const camZ = v.dist - FRENTE, base = Math.floor(camZ / SEG), frac = camZ / SEG - base, altEm = (z) => { const s = Math.floor(z / SEG), f = z / SEG - s, a = p.alt[mod(s, N)]; return a + (p.alt[mod(s + 1, N)] - a) * f }
    const camY = altEm(v.dist) + CAM_H + v.y * 0.6, camX = v.x * ROAD * 0.86, sCar = mod(Math.floor(v.dist / SEG), N), incl = altEm(v.dist + 6000) - altEm(v.dist), oy = lim(-incl / 260, -30, 30)
    T.par[0] += p.curva[sCar] * v.vel * v.dt * 0.0021; T.par[1] += p.curva[sCar] * v.vel * v.dt * 0.004
    // projeção, com a mesma câmera do desenho clássico
    const { sx, sy, sw, corte, cx, cy } = T; let ax = 0, dx = -p.curva[mod(base, N)] * frac
    for (let n = 0; n <= V + 1; n++) { const s = mod(base + n, N), z = Math.max(60, (base + n) * SEG - camZ), k = CAM_D / z; cx[n] = ax; cy[n] = p.alt[s]; sx[n] = W / 2 + (ax - camX) * k * T.ex + tx; sy[n] = hor + (camY - p.alt[s]) * k * T.ey + ty; sw[n] = ROAD * k * T.ex; ax += dx; dx += p.curva[s] }
    const F = this.lin, nl = F.length / 4; F.fill(0); let maxY = H
    for (let n = 0; n < V; n++) {
      corte[n] = maxY; const y1 = sy[n], y2 = sy[n + 1]; if (y2 >= maxY || y2 >= y1) continue
      const z1 = Math.max(60, (base + n) * SEG - camZ), z2 = z1 + SEG, a = Math.max(0, Math.ceil((y2 / H) * nl - 0.5)), b = Math.min(nl - 1, Math.floor((Math.min(maxY, y1) / H) * nl))
      for (let r = a; r <= b; r++) { const f = lim((y1 - ((r + 0.5) / nl) * H) / (y1 - y2)), z = 1 / (1 / z1 + (1 / z2 - 1 / z1) * f), g = (z - z1) / SEG; F[r * 4] = mod((base + n + g) * SEG, L); F[r * 4 + 1] = sx[n] + (sx[n + 1] - sx[n]) * f; F[r * 4 + 2] = sw[n] + (sw[n + 1] - sw[n]) * f; F[r * 4 + 3] = n + g }
      maxY = Math.max(0, y2)
    }
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.linhas); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, nl, 1, gl.RGBA, gl.FLOAT, F)
    const sol = m('sol'), SX = this.rev ? -W * 0.5 : W * sol[0], SY = hor * sol[1] - oy * 0.5, dirS = Math.hypot(SX - W / 2, hor * 0.7), uDir = [(SX - W / 2) / dirS || 0.5, -0.75]
    const chao = [], reflexo = [], luzes = [], cena = [], molha = this.amb.molha, espelha = !this.rev && !leve && (molha > 0.15 || this.lagos.length)
    // onde um ponto do mundo (lado x em meias pistas, distância z da câmera) cai na tela
    const ponto = (x, z) => { const i = lim(z / SEG + frac, 0, V), n = Math.min(V - 1, i | 0), f = i - n, k = CAM_D / Math.max(60, z); return [W / 2 + (cx[n] + (cx[n + 1] - cx[n]) * f + x * ROAD - camX) * k * T.ex + tx, hor + (camY - cy[n] - (cy[n + 1] - cy[n]) * f) * k * T.ey + ty, k] }
    const farol = (x, z) => { if (this.rev) return 0; const dz = z - FRENTE; if (dz < 100) return 0; const q = ((x - v.x) * ROAD) / (420 + dz * 0.26); return Math.exp(-q * q) * Math.exp(-Math.max(0, dz - 2500) / 7000) }
    // sombra: o contorno do objeto deitado no chão, para o lado oposto ao sol
    const lx = -Math.sign(SX - W / 2) * (0.9 + 0.7 * forca), lz = 0.42, fs = (1 - noite) * (0.35 + 0.6 * forca)
    const sombra = (im, x, z, w, alt, n, pe = 0) => {
      if (this.rev) return; const f = lim((VISAO - n) / 40) * fs; if (f < 0.03) return
      const cp = Math.min(1, (z - 340) / (alt * lz)), l = Math.hypot(lx, lz), px = (lz / l) * w * 0.55, pz = (lx / l) * w * 0.55, dx = alt * cp * lx, dz = alt * cp * lz; if (cp <= 0.05) return
      const q = [[-px + dx, -pz - dz], [px + dx, pz - dz], [px, pz], [-px, -pz]].map(([a, b]) => [ponto(x + a / ROAD, Math.max(300, z + b)), z + b]), xs = q.map((c) => c[0][0]), zs = q.map((c) => c[1]); if (Math.max(...xs) < 0 || Math.min(...xs) > W) return
      const c = q.flatMap((e) => [e[0][0], e[0][1]]); this.poe(chao, im, ...c, [f, 0, 0, 1], [Math.min(...zs) / SEG + frac, Math.max(...zs) / SEG + frac, 1.6, 0], 0, (1 - cp) * (1 - pe), 1, 1 - pe)
    }
    const mancha = (im, x, y, rx, ry, c, dd) => this.caixa(cena, im, x - rx, y - ry, rx * 2, ry * 2, c, dd || [1, 0, -1, 0])
    const ruaLuz = (x, y, rx, ry, c, f) => this.caixa(luzes, this.bola, x - rx, y - ry, rx * 2, ry * 2, [...c, f], [1, 0, 0, 0])
    // marcas de pneu
    for (let n = 0; n < 70; n++) { const rs = T.riscos.get(mod(base + n, N)); if (!rs || sy[n + 1] >= corte[n] || sw[n] * LARG_PNEU < 0.3) continue; for (const [a, b] of rs) for (const s of [-PNEU, PNEU]) { const e = Math.max(LARG_PNEU, 0.6 / sw[n]); this.poe(chao, this.cheio, sx[n + 1] + sw[n + 1] * (b + s - e), sy[n + 1], sx[n + 1] + sw[n + 1] * (b + s + e), sy[n + 1], sx[n] + sw[n] * (a + s + e), sy[n], sx[n] + sw[n] * (a + s - e), sy[n], [0, 1, 0, 0.8], [n, n + 1, 0, 0]) } }
    const porSeg = new Map(), perto = (z) => v.dist + (mod(z - v.dist + L / 2, L) - L / 2), guarda = (z, x, obj) => { const n = Math.floor((z - camZ) / SEG); if (n >= 1 && n < V) { if (!porSeg.has(n)) porSeg.set(n, []); porSeg.get(n).push({ d: z, x, obj }) } }
    for (const k of v.carros) guarda(perto(k.dist), k.x, k); for (const k of v.manchas || []) guarda(perto(k.dist), k.x, { mancha: 1 })
    const nomes = []
    const cola = (im, wm, x, y, k, n, claro, fl, rel, al = 1, pe = 0) => { y += pe
      const w = wm * k * T.ex, h = (w * im.height) / im.width, some = Math.max(0, y - corte[n]); if (w < 1.5 || x + w / 2 < 0 || x - w / 2 > W || some >= h) return 0
      const r = 1 - some / h; this.caixa(cena, im, x - w / 2, y - h, w, h * r, [1, 1, 1, al], [claro, fl, rel, 0], r); if (espelha && y - h < H && !some) this.poe(reflexo, im, x - w / 2, y + h - 2 * pe, x + w / 2, y + h - 2 * pe, x + w / 2, y - 2 * pe, x - w / 2, y - 2 * pe, [1, 1, 1, al], [claro, fl, 0, 0]); return w
    }
    const TIPO_LUZ = { poste: [1, 0.85, 0.55], lampiao: [1, 0.75, 0.42], neon: [0.35, 0.9, 1], cafe: [1, 0.7, 0.4], quiosque: [1, 0.75, 0.45], predio: [0.9, 0.35, 0.9], placa: [0.5, 0.6, 0.8] }
    for (let n = V - 1; n >= 1; n--) {
      const s = mod(base + n, N), z = (base + n) * SEG - camZ, k = CAM_D / Math.max(60, z), claro = Math.exp(-((n / VISAO) ** 2) * nev), alfa = lim((V - n) / 12), X0 = sx[n], Y0 = sy[n]
      if (s === 1) cola(sprite('largada').img, sprite('largada').w, X0, Y0, k, n, claro, farol(0, z), 0.4, alfa)
      for (const q of p.cena[s]) {
        const sp = sprite(q.tipo, q.v), x = X0 + sw[n] * q.x, w = cola(sp.img, sp.w, x, Y0, k, n, claro, farol(q.x, z), 1, alfa); if (n < 90 && Math.abs(q.x) < 7 && q.x) sombra(sp.img, q.x, z, sp.w, (sp.w * sp.img.height) / sp.img.width, n)
        if (w > 6 && Y0 <= corte[n] + 2) this.caixa(chao, this.bola, x - w * 0.46, Y0 - w * 0.09, w * 0.92, w * 0.2, [0, 0, 0.95, 1], [n - 3, n + 2, 0, 0]); if (noite > 0.05 && TIPO_LUZ[q.tipo] && w > 4) ruaLuz(x - Math.sign(q.x) * w * 0.25, Y0, w * 1.35 + 6, w * 0.40 + 4, TIPO_LUZ[q.tipo], noite * 0.75 * claro)
      }
      for (const o of p.porSeg[s]) {
        if (v.escondido && v.escondido(o)) continue; const X = X0 + sw[n] * o.x, Y = Y0, r = k * T.ex; if (Y > corte[n] + 2) continue
        if (o.tipo === 'turbo') { const y2 = sy[Math.min(VISAO, n + 3)], X2 = sx[Math.min(VISAO, n + 3)] + sw[Math.min(VISAO, n + 3)] * o.x, a = sw[n] * 0.17, b = sw[Math.min(VISAO, n + 3)] * 0.17, br = 1.1 + Math.sin(t * 9 - n * 0.4) * 0.3; this.poe(cena, this.cheio, X2 - b, y2, X2 + b, y2, X + a, Y, X - a, Y, [1 * br, 0.42 * br, 0.08, 0.9], [1, 0, -1, 0]); this.poe(cena, this.cheio, X2 - b * 0.55, y2, X2 + b * 0.55, y2, X + a * 0.55, Y, X - a * 0.55, Y, [1.5 * br, 1.25 * br, 0.4, 0.95], [1, 0, -1, 0]); ruaLuz(X, Y, a * 2.4, a * 0.5, [1, 0.55, 0.15], 0.5) }
        else if (o.tipo === 'oleo') { mancha(this.disco, X, Y - 300 * r * 0.17, 300 * r, 300 * r * 0.17, [0.05, 0.04, 0.08, 0.93]); mancha(this.disco, X + 180 * r, Y - 300 * r * 0.1, 165 * r, 300 * r * 0.12, [0.05, 0.04, 0.08, 0.93]); mancha(this.bola, X - 90 * r, Y - 300 * r * 0.21, 150 * r, 300 * r * 0.07, [0.55, 0.45, 0.9, 0.8]) }
        else if (o.tipo === 'gelo' || o.tipo === 'poca') { const c = o.tipo === 'gelo' ? [0.72, 0.9, 1] : mist(this.com?.uCeu ? this.com.uCeu.slice(3, 6) : [0.5, 0.6, 0.6], [0.3, 0.45, 0.5], 0.4), l = mist(c, m('amb'), 0.3).map((q) => q * (1 - noite * 0.45)); mancha(this.disco, X, Y - 430 * r * 0.17, 430 * r, 430 * r * 0.17, [...l, 0.72]); mancha(this.disco, X + 258 * r, Y - 430 * r * 0.1, 236 * r, 430 * r * 0.12, [...l, 0.72]); mancha(this.bola, X - 120 * r, Y - 430 * r * 0.21, 240 * r, 430 * r * 0.09, [1.3, 1.25, 1.2, 0.85]) }
        else if (o.tipo === 'rampa') this.rampa(cena, X, Y, k, n, m('amb'))
        else { const sp = sprite(o.tipo), sobe = o.tipo === 'palete' ? 0 : (60 + Math.sin(t * 5 + o.i) * 40) * k * T.ey, w = cola(sp.img, sp.w, X, Y - sobe, k, n, claro, Math.max(0.25, farol(o.x, z)), 0.5, alfa); if (w > 3) this.caixa(chao, this.bola, X - w * 0.45, Y - w * 0.09, w * 0.9, w * 0.18, [0, 0, 0.8, 1], [n - 3, n + 2, 0, 0]); if (w > 3 && (o.tipo === 'nitro' || o.tipo === 'caixa')) ruaLuz(X, Y, w * 1.5, w * 0.35, o.tipo === 'nitro' ? [0.2, 0.6, 1] : [0.6, 0.35, 1], 0.55) }
      }
      const lst = porSeg.get(n); if (!lst) continue; lst.sort((a, b) => b.d - a.d)
      for (const { d: z0, x, obj } of lst) {
        const zz = z0 - camZ, [X, Y, kk] = ponto(x, zz)
        if (obj.mancha) { const r = kk * T.ex; if (Y <= corte[n] + 2) { mancha(this.disco, X, Y - 51 * r, 300 * r, 51 * r, [0.05, 0.04, 0.08, 0.93]); mancha(this.bola, X - 90 * r, Y - 63 * r, 150 * r, 21 * r, [0.55, 0.45, 0.9, 0.8]) } continue }
        const some = W < H && !obj.eu ? lim((zz - 800) / 220) : 1; if (some > 0) this.carro(obj, x, zz, X, Y, kk, n, { cena, chao, luzes, reflexo, nomes, cola, sombra, ruaLuz, claro, farol, noite, forca, al: some * alfa * (obj.fantasma || 1), espelha, comNome: zz > FRENTE - 200, v })
      }
    }
    if (!this.rev) this.pontos(cena, v, W, H, noite, m('amb'))
    const foco = ponto(v.x * 0.5, 14000), fa = ponto(v.x, 7800)
    let lago = [0, 0, 0, 0]; const aqui = mod(v.dist, L); for (const l of this.lagos) if (aqui < l[1] + 500 && aqui > l[0] - VISAO * SEG) lago = [...l, 1]
    const D = d.cor; this.com = { uR: [W, H], uT: t % 600, uHor: hor, uVel: this.rev ? 0 : lim(v.vel / 12500, 0, 1.25), uNoite: noite, uCar: this.rev ? [-999, 0, 60] : [T.euX ?? W / 2, T.euY ?? H, T.euW ?? 60], uRuido: this.ruido, uPista: this.linhas, uCeu: m('ceu'), uNevoa: m('nevoa'), uCorSol: m('corSol'), uSol: [SX, SY], uForca: forca, uAmb: m('amb'), uDir, uNeve: this.amb.tipo === 2 ? 1 : 0 }
    const Q = this.A; this.joga(chao, Q.chao, 1, true); this.joga(luzes, Q.luz, 3, true); this.joga(reflexo, Q.reflexo, 2, true); if (reflexo.length) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, Q.reflexo.t); gl.generateMipmap(gl.TEXTURE_2D) }
    this.passe(this.P.fundo, Q.cena, { uCar: [T.euX ?? 0, T.euY ?? 0, this.rev ? 60 : v.x], uF0: this.fundos[0], uF1: this.fundos[1] || this.fundos[0], uChao: Q.chao.t, uReflexo: Q.reflexo.t, uLuz: Q.luz.t, uTerra: D.chao.map(cor).flat(), uAsf: D.asfalto.map(cor).flat(), uZeb: D.zebra.map(cor).flat(), uLinha: cor(D.linha), uPar: [mod(T.par[0], FUNDO_W), mod(T.par[1], FUNDO_W)], uFy: [hor - FUNDO_H + 6 - oy * 0.6 + ty, this.fundos[1] ? hor - FUNDO_H + 6 - oy + ty : 9999], uLago: lago, uMolha: molha, uNeb: nev, uTipo: this.amb.tipo, uAurora: m('aurora'), uL: L, uEx: T.ex })
    this.joga(cena, Q.cena, 0, false)
    if (!this.rev && !leve) { this.passe(this.P.claro, Q.b1, { uC: Q.cena.t, uCorte: this.hdr ? 0.92 : 0.8 }); const b = (a, c, x, y) => this.passe(this.P.borra, c, { uC: a.t, uD: [x / a.w, y / a.h] }); b(Q.b1, Q.b1b, 1, 0); b(Q.b1b, Q.b1, 0, 1); b(Q.b1, Q.b2, 1.4, 0); b(Q.b2, Q.b2b, 0, 1.2); b(Q.b2b, Q.b2, 1.2, 0); if (forca > 0.02) this.passe(this.P.raio, Q.raio, { uC: Q.b1.t }) }
    this.passe(this.P.filme, this.rev ? Q.fim : null, { uNoite: this.rev ? 0 : noite, uC: Q.cena.t, uB1: Q.b1.t, uB2: Q.b2.t, uRaio: Q.raio.t, uOleo: this.rev ? 0 : this.oleo || 0, uFoco: [foco[0] / W, foco[1] / H], uFa: [fa[0], fa[1] - H * 0.02, 0, 0], uNitro: (this.ni = (this.ni || 0) + ((v.nitro ? 1 : 0) - (this.ni || 0)) * Math.min(1, v.dt * 6)), uPoeira: /neve|neblina|chuva/.test(d.clima) ? 1 : 0.2 })
    if (this.rev) return; if (this.esp) this.cola2(this.esp)
    // por cima do acabamento: chuva, nomes e emojis
    const cima = []; if (d.clima === 'chuva') this.chuva(cima, v, W, H); this.escreve(cima, nomes); if (cima.length) this.joga(cima, { f: null, w: this.cv.width, h: this.cv.height }, 0, false)
  }

  carro(o, xm, zz, x, y, k, n, C) {
    const T = this.T, tam = CARRO_MUNDO * (this.rev ? 1.2 : 1), w = tam * k * T.ex, h = (w * CARRO_H) / CARRO_W, { v, al } = C; if (w < 2 || x < -w || x > T.W + w || y > T.corte[n] + h) return
    const sobe = (o.y || 0) * k * T.ey, giro = (o.dir || 0) * 3, e = Math.round(giro) + (o.risca && Math.abs(giro) > 1.4 ? Math.sign(giro) : 0), passo = lim(e, -4, 4), dist = zz < 1700 ? 5 : zz < 2900 ? 9 : zz < 5200 ? 16 : 32, olha = -Math.atan(((xm - v.x * 0.86) * ROAD * 224) / (275 * Math.max(700, zz))) / 0.105, // de que lado e de que distância a câmera vê este carro
      vira = giro + (o.risca && Math.abs(giro) > 1.4 ? Math.sign(giro) : 0) + olha, suave = lim(Math.round(vira * 2) / 2, -6, 6), solto = !!(o.y || o.fantasma), vivo = o.eu && !this.rev ? this.vivo(o, vira, dist, solto, v) : null, foto = vivo || this.gar.rival(o, suave, !!this.rev, dist, solto, w, T.t), real = foto ? [foto, REAL_W / CARRO_W] : null, pe = real ? (PE * w) / CARRO_W : 0, im = real ? real[0] : spriteCarro(o.look, passo, o.freio, o.dano, false, o.vel > 1500 ? (T.t * 24 | 0) & 1 : 0), largo = tam * (real ? real[1] : 1)
    const B = y - sobe, pulo = o.y ? 0 : Math.sin(T.t * 42 + x) * (o.vel > 1500 && !vivo ? 0.45 : 0), luz = (dx, dy, r, ry, c, f) => this.caixa(C.cena, this.bola, x + dx * w - r, B + dy * h - ry, r * 2, ry * 2, [...c, f * al], [1, 0, -1, 1])
    if (!o.fantasma) { C.sombra(im, xm, zz, largo, 260, n, real ? PE / REAL_H : 0); if (!real || solto) { this.caixa(C.chao, this.bola, x - w * 0.5, y - h * 0.15, w, h * 0.26, [0, 0, 1, 1], [n - 4, n + 2, 0, 0]); this.caixa(C.chao, this.bola, x - w * 0.4, y - h * 0.1, w * 0.8, h * 0.17, [0, 0, 1, 1], [n - 4, n + 2, 0, 0]) } }
    if (o.look.neon) C.ruaLuz(x, y, w * 0.85, h * 0.34, cor(o.look.neon), 1.1)
    C.cola(im, largo, x, B + pulo, k, n, C.claro, o.eu ? 0.12 : Math.max(0.1, C.farol(xm, zz)), real ? 0.06 : 0.32, al, pe)
    if (this.rev) { if (C.noite > 0.2 && w > 4) for (const l of [-0.30, 0.30]) { luz(l, -0.36, w * 0.30, h * 0.30, [1.5, 1.35, 1.0], C.noite * 0.8); luz(l, -0.36, w * 0.09, h * 0.12, [1.8, 1.7, 1.5], C.noite) } return }
    const L = real ? freioReal(o.look, suave, dist).map(([a, b]) => [(a - REAL_W / 2) / CARRO_W, ((b - REAL_H) / CARRO_W) * (w / h) + pe / h]) : (o.look.car === 'cometa' ? [0] : [-0.27, 0.27]).map((l) => [l, -0.3])
    if (w > 5 && !o.fantasma) for (const [l, ly] of L) { const f = o.freio ? 1 : C.noite * 0.5; if (f > 0.05) { luz(l, ly, w * 0.17, h * 0.2, [1.6, 0.16, 0.08], f * 0.75); C.ruaLuz(x + l * w, y + h * 0.05, w * 0.4, h * 0.2, [1, 0.08, 0.04], f * 0.7) } }
    if (C.noite > 0.05 && !o.eu && !o.fantasma) C.ruaLuz(x, y - h * 0.35, w * 1.1, h * 0.35, [1, 0.88, 0.65], C.noite * 0.5) // farol dos rivais no chão à frente deles
    // neve, areia ou água que cada roda levanta
    const ti = this.amb.tipo, vel = lim((o.vel || 0) / 11000), fora = Math.abs(xm) > 1.02, chuva = this.p.def.clima === 'chuva'
    const forca = o.y || vel < 0.12 ? 0 : ti === 2 ? 0.55 + (o.risca || fora ? 0.45 : 0) : chuva ? 0.5 : fora ? (ti === 3 ? 0.15 : 0.7) : o.risca ? 0.45 : 0
    if (forca && w > 7) { const c0 = ti === 2 ? [1.12, 1.1, 1.14] : chuva ? [0.75, 0.82, 0.86] : fora ? cor(tom(this.p.def.cor.chao[0], ti === 1 ? 0.15 : -0.1)) : [0.85, 0.85, 0.9], am = mist(this.com?.uAmb || [1, 1, 1], this.com?.uCorSol || [1, 1, 1], 0.25 * C.forca), c = c0.map((q, i) => q * (am[i] * 0.95 + 0.08)), sem = o.eu ? 0.3 : (o.look.num || 0) * 0.137
      for (let j = 0; j < (this.leve ? 6 : 12); j++) { const s = j & 1 ? 1 : -1, f = (T.t * (1.9 + (j % 5) * 0.17) + j / 12 + sem) % 1, r = w * (0.07 + f * 0.33), X = x + s * w * (0.36 + f * (0.34 + (j % 3) * 0.12)) - (o.dir || 0) * f * w * 0.5, Y = y - h * 0.04 - Math.sin(f * 2.2) * h * (0.20 + (j % 4) * 0.13) * (0.5 + vel); this.caixa(C.cena, this.po, X - r, Y - r * 0.72, r * 2, r * 1.44, [...c, (1 - f) ** 1.2 * 0.95 * forca * vel * al], [1, 0, -1, 0]) }
      if (ti === 2 && w > 24 && !this.leve) for (let j = 0; j < 14; j++) { const s = j & 1 ? 1 : -1, f = (T.t * (2.3 + (j % 4) * 0.3) + j * 0.271 + sem) % 1, X = x + s * w * (0.34 + f * (0.15 + (j % 5) * 0.11)), Y = y - Math.sin(f * 3) * h * (0.18 + (j % 5) * 0.11) * vel; this.caixa(C.cena, this.disco, X - 1.3, Y - 1.3, 2.6, 2.6, [...c, (1 - f) * al], [1, 0, -1, 0]) } }
    if ((o.nitro || o.estalo) && w > 8) { const fz = o.nitro ? 1 : 0.5, q = (T.t * 22) | 0, ez = w / CARRO_W; C.ruaLuz(x, y + h * 0.1, w * 1.05, h * 0.45, [1, 0.5, 0.14], 1.5 * fz)
      ;(real ? canoReal(o.look, suave, dist).map(([a, b]) => [a - (REAL_W - CARRO_W) / 2, b - (REAL_H - CARRO_H)]) : canos(o.look, passo)).forEach(([px, py], i, l) => { const kk = ez * (l.length > 2 ? 0.72 : l.length > 1 ? 0.9 : 1.15), lw = Math.max(2, FOGO_W * kk), lh = FOGO_H * kk * fz * (0.85 + Math.random() * 0.3), X = x - w / 2 + px * ez, Y = B - h + py * ez - 1 + pe; this.caixa(C.cena, fogo((q + i * 2) % FOGO_N), X - lw / 2, Y, lw, lh, [1.9, 1.6, 1.5, al], [1, 0, -1, 0]); this.caixa(C.cena, this.bola, X - lw * 1.4, Y - lh * 0.2, lw * 2.8, lh * 1.3, [1.3, 0.5, 0.12, 0.5 * al * fz], [1, 0, -1, 1]) }) }
    if (o.escudo) this.caixa(C.cena, this.disco, x - w * 0.52, B - h * 1.04, w * 1.04, h * 1.24, [0.3, 0.95, 1.1, 0.24 + Math.sin(T.t * 9) * 0.07], [1, 0, -1, 0.6])
    if (o.pulso && w > 8) for (let i = 0; i < 6; i++) luz((Math.random() - 0.5) * 0.8, -Math.random(), w * 0.07, h * 0.1, [1.8, 1.6, 0.5], 0.9)
    if (o.eu) { T.euX = x; T.euY = B; T.euW = w }
    if ((o.nome && !o.eu && C.comNome && w > 13) || (o.emo && w > 8)) C.nomes.push([o, x, B, w, h, C.comNome])
  }
  // Molas do seu carro: a carroceria deita nas curvas, senta ao acelerar, mergulha ao frear e treme com a velocidade e o chão.
  vivo(o, vira, dist, solto, v) {
    const dt = lim(v.dt || 0.016, 0.001, 0.05), vel = o.vel || 0, S = (this.mola ||= { giro: vira, vel, ac: 0, x: [0, 0, 0], v: [0, 0, 0], roda: 0, ar: 0 }), t = this.T.t
    S.giro += (lim(vira, -6, 6) - S.giro) * Math.min(1, dt * 13); S.ac += (lim((vel - S.vel) / dt / 6500, -1.6, 1.2) - S.ac) * Math.min(1, dt * 9); S.vel = vel; S.roda = (S.roda + (vel * dt) / 260) % 60
    const r = lim(vel / 11000), fora = Math.abs(o.dist !== undefined ? o.x : 0) > 1.02, tr = r * (fora ? 0.028 : 0.0045), alvo = [lim(S.giro * 0.017 * (0.4 + r), -0.085, 0.085) * (o.risca ? 1.25 : 1), S.ac * 0.017 + (o.nitro ? 0.022 : 0) - (o.freio && vel > 1500 ? 0.026 : 0), 0]
    if (S.ar > 0 && !o.y) S.v[2] -= 1.3; S.ar = o.y || 0
    for (let i = 0; i < 3; i++) { S.v[i] += ((alvo[i] - S.x[i]) * 170 - S.v[i] * 13) * dt; S.x[i] = lim(S.x[i] + S.v[i] * dt, -0.11, 0.11) }
    return this.gar.meu(o.look, S.giro, o.freio, o.dano || 0, dist, solto, [S.x[0] + Math.sin(t * 31) * tr * 0.5, S.x[1] + Math.sin(t * 23 + 1) * tr * 0.4, S.x[2] + (Math.sin(t * 43) * 0.6 + Math.sin(t * 27) * 0.4) * tr, S.roda], 1 + (mod(v.dist, 1e6) / 760))
  }
  rampa(L, x, y, k, n, amb) {
    const T = this.T, w = 430 * k * T.ex, h = 190 * k * T.ey, y2 = T.sy[Math.min(VISAO, n + 2)], u = [1, 0, -1, 0], c = (h) => [...cor(h).map((q, i) => q * amb[i]), 1]; this.caixa(L, this.cheio, x - w, y2 - h, w * 2, h, c('#6b3f14'), u)
    for (let i = 0; i < 4; i++) { const a = y + (y2 - h - y) * (i / 4), b = y + (y2 - h - y) * ((i + 1) / 4); this.caixa(L, this.cheio, x - w, b, w * 2, a - b + 0.5, c(i & 1 ? '#ffc81f' : '#e5282c'), u) }
    this.poe(L, this.cheio, x, y2 - h * 0.9, x, y2 - h * 0.9, x + w * 0.4, y - (y - y2 + h) * 0.3, x - w * 0.4, y - (y - y2 + h) * 0.3, [1, 1, 1, 1], u)
  }
  pontos(L, v, W, H, noite, amb) {
    const T = this.T, dt = v.dt, u = [1, 0, -1, 0]; T.pts = T.pts.filter((q) => (q.t -= dt) > 0)
    for (const q of T.pts) { q.vy += (q.g || 0) * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += (q.cr || 0) * dt; const c = cor(q.c), vivo = /^#(ff|e8)/.test(q.c), r = q.r * (q.cr ? 1.5 : 0.5); this.caixa(L, q.cr ? this.po : this.cheio, q.x - r, q.y - r, r * 2, r * 2, [...c.map((k, i) => (vivo ? k * 1.5 : k * amb[i])), q.cr ? (q.t / q.m) * 0.5 : 1], u) }
    const k = this.p.def.clima; if (k !== 'neve' && k !== 'cinzas') return; const p = v.vel / 12000, hx = 0.5, hy = T.hor / H
    for (const [i, f] of this.flocos.entries()) { if (this.leve && i > 55) break; const z = 0.25 + f[2]; f[1] += dt * (0.10 + 0.12 * f[2]) + (f[1] - hy) * dt * p * 1.5 * z; f[0] += (f[0] - hx) * dt * p * 1.7 * z + Math.sin(T.t + i) * dt * 0.02; if (f[1] > 1.05 || f[0] < -0.05 || f[0] > 1.05 || f[1] < -0.05) { f[0] = Math.random(); f[1] = Math.random() * 0.75 - 0.02 }
      const X = f[0] * W, Y = f[1] * H, r = 0.7 + f[2] * f[2] * 2.4, dx = (f[0] - hx) * p * 20 * z, dy = (f[1] - hy) * p * 13 * z + 0.5, c = k === 'neve' ? amb.map((q) => q * 0.9 + 0.25) : i % 3 ? [1.7, 0.7, 0.2] : [0.3, 0.26, 0.28], l = Math.hypot(dx, dy) || 1, nx = (-dy / l) * r, ny = (dx / l) * r, ex = (dx / l) * r, ey = (dy / l) * r; this.poe(L, this.bola, X - nx - ex, Y - ny - ey, X + nx - ex, Y + ny - ey, X + nx + dx + ex, Y + ny + dy + ey, X - nx + dx + ex, Y - ny + dy + ey, [...c, 0.75 - f[2] * 0.25], u) }
  }
  chuva(L, v, W, H) {
    const p = v.vel / 12000, hor = this.T.hor, u = [1, 0, -1, 0], c = [0.80, 0.89, 0.92, 0.5]
    for (let i = this.leve ? 35 : 0; i < 70; i++) { const x = Math.random() * W, y = Math.random() * H, dx = ((x - W / 2) / W) * 22 * p + 1, dy = 10 + 8 * p; this.poe(L, this.cheio, x - 0.4, y, x + 0.4, y, x + dx + 0.4, y + dy, x + dx - 0.4, y + dy, c, u) }
    for (let i = 0; i < 26; i++) this.caixa(L, this.cheio, Math.random() * W, hor + Math.random() * (H - hor), 2, 0.8, c, u)
  }
  // texto ou emoji vira imagem uma vez só e depois é colado
  letra(k, w, h, fn) { let c = this.letras.get(k); if (!c) { if (this.letras.size > 60) this.letras.clear(); c = tela(Math.ceil(w), h); c.liso = true; fn(c.getContext('2d'), c.width, h); this.letras.set(k, c) } return c }
  escreve(L, l) {
    const u = [1, 0, -1, 0], cola = (c, x, y, h) => { const w = (c.width / c.height) * h; this.caixa(L, c, x - w / 2, y, w, h, [1, 1, 1, 1], u) }
    for (const [o, x, B, w, h, comNome] of l) {
      const nome = o.nome && !o.eu && comNome && w > 13
      if (o.emo && w > 8) { const q = Math.min(1, (performance.now() - o.emo.ini) / 180), t = lim(w * 0.34, 14, 24) * (0.5 + q * 0.5 + Math.sin(q * Math.PI) * 0.25), r = t * 0.82
        cola(this.letra('e' + o.emo.e, 128, 128, (g) => { for (const [c, k] of [['#14121f', 63], ['#f4f1e4', 59]]) { g.fillStyle = c; g.beginPath(); g.arc(64, 64, k, 0, 7); g.fill() } g.font = '76px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000'; g.fillText(o.emo.e, 64, 70) }), x, B - h - t * 0.72 - (nome ? 18 : 4) - r, r * 2) }
      if (!nome) continue
      const t = Math.max(10, Math.min(20, Math.round(w / 50) * 10)), c = o.par ? '#ffc81f' : o.fantasma ? '#ffffff' : tom(o.look.c1, 0.55)
      cola(this.letra('n' + o.nome + c, 40 + o.nome.length * 30, 72, (g, W) => { g.font = '56px "Jersey 10"'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = '#14121f'; g.strokeText(o.nome, W / 2, 54); g.fillStyle = c; g.fillText(o.nome, W / 2, 54) }), x, B - h - 3 - t * 0.96, t * 1.286)
    }
  }
}
