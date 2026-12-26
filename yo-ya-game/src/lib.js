import * as T from 'three';
import AUD from './beats.json';
import GLY from './glyphs.json';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
export {T};
export const PI=Math.PI,{sin,cos,abs,min,max,floor,sqrt,exp}=Math;
export const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x, lp=(a,b,u)=>a+(b-a)*u, ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export const ln=(a,b,x)=>cl((x-a)/(b-a));
export const back=x=>{x=cl(x);const c=1.9;return 1+(c+1)*(x-1)**3+c*(x-1)**2};
export const bounce=x=>{x=cl(x);const n=7.5625,d=2.75;if(x<1/d)return n*x*x;if(x<2/d)return n*(x-=1.5/d)*x+.75;if(x<2.5/d)return n*(x-=2.25/d)*x+.9375;return n*(x-=2.625/d)*x+.984};
export const h=n=>{const x=sin(n*127.1+11.7)*43758.5453;return x-floor(x)};
const REAL=AUD.beats,FLAT=[...Array(900)].map((_,i)=>i*60/117.5);
let B=FLAT,VO=null;export const setBeats=real=>{B=real?REAL:FLAT;VO=real?AUD.voc:null};
export const bf=t=>{let i=0,j=B.length-1;if(t<=B[0])return (t-B[0])/.51;if(t>=B[j])return j+(t-B[j])/.51;while(j-i>1){const m=(i+j)>>1;if(B[m]<=t)i=m;else j=m}return i+(t-B[i])/(B[j]-B[i])};
export const bt=i=>i<0?B[0]+i*.51:i>=B.length?B.at(-1)+(i-B.length+1)*.51:B[i];
export const snap=t=>bt(Math.round(bf(t)));
export const pl=(t,k=5)=>{const f=bf(t);return exp(-k*(f-floor(f)))};
export const vo=t=>{if(!VO){const f=bf(t)*2;return .75*abs(sin(f*PI*.5))*(floor(bf(t)/4)%4<3?1:0)}const k=t*30,i=floor(k);return lp(VO[i]||0,VO[i+1]||0,k-i)};
await Promise.race([document.fonts.load('80px Suez','אבג'),new Promise(r=>setTimeout(r,4000))]);
export const cv=(w,hh,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=hh;const x=c.getContext('2d');fn(x,w,hh);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=2;return t};
export const clay=cv(256,256,(x,w)=>{x.fillStyle='#f6f6f6';x.fillRect(0,0,w,w);for(let i=0;i<420;i++){const g=215+h(i)*40|0;x.fillStyle=`rgba(${g},${g},${g},.35)`;x.beginPath();x.ellipse(h(i+.1)*w,h(i+.2)*w,3+h(i+.3)*16,1+h(i+.4)*4,h(i+.5)*3,0,7);x.fill()}});
const mc={};
export const M=(c,o={})=>{const k=c+JSON.stringify(o,(a,b)=>b&&b.isTexture?b.uuid:b);return mc[k]??=new T.MeshPhongMaterial({color:c,map:o.map||clay,shininess:o.s??22,specular:o.sp??0x2a2a2a,emissive:o.e??0,emissiveIntensity:o.ei??1,emissiveMap:o.em||null,transparent:!!o.op,opacity:o.op??1,side:o.d?2:0,depthWrite:!o.op})};
export const U=(c,o={})=>new T.MeshBasicMaterial({color:c,map:o.map||null,transparent:!!(o.op||o.add),opacity:o.op??1,side:2,blending:o.add?T.AdditiveBlending:1,depthWrite:!(o.op||o.add),fog:o.fog??true});
const gc={};const G=(k,f)=>gc[k]??=f();
export const G0=()=>new T.Group();
export const me=(g,m,x=0,y=0,z=0,sh=1)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=!!sh;o.receiveShadow=true;return o};
export const sph=(r,m,x,y,z,sx=1,sy=1,sz=1)=>{const o=me(G('s'+(r>.2),()=>new T.SphereGeometry(1,r>.2?28:16,r>.2?20:10)),m,x,y,z);o.scale.set(r*sx,r*sy,r*sz);return o};
export const box=(w,hh,d,m,x,y,z,r)=>me(G(['b',w,hh,d,r],()=>{r??=min(w,hh,d)*.18;return new RoundedBoxGeometry(w,hh,d,2,r)}),m,x,y,z);
export const cyl=(a,b,hh,m,x,y,z,n=24)=>me(G(['c',a,b,hh,n],()=>new T.CylinderGeometry(a,b,hh,n)),m,x,y,z);
export const cap=(r,l,m,x,y,z)=>me(G(['k',r,l],()=>new T.CapsuleGeometry(r,l,5,14)),m,x,y,z);
export const tor=(r,q,m,x,y,z,a=PI*2)=>me(G(['t',r,q,a],()=>new T.TorusGeometry(r,q,12,36,a)),m,x,y,z);
export const pln=(w,hh,m,x,y,z)=>me(G(['p',w,hh],()=>new T.PlaneGeometry(w,hh)),m,x,y,z,0);
export const rt=(o,x=0,y=0,z=0)=>{o.rotation.set(x,y,z);return o};
export const grp=(...a)=>{const g=G0();a.flat(9).forEach(o=>o&&g.add(o));return g};
export const at=(o,x=0,y=0,z=0)=>{o.position.set(x,y,z);return o};
export const txt=(s,o={})=>{const w=o.w||512,hh=o.h||256;return cv(w,hh,x=>{x.fillStyle=o.bg||'#f5e6c4';x.fillRect(0,0,w,hh);if(o.bd){x.strokeStyle=o.bd;x.lineWidth=14;x.strokeRect(14,14,w-28,hh-28)}x.fillStyle=o.c||'#7a2318';x.textAlign='center';x.textBaseline='middle';x.direction='rtl';const L=s.split('\n');x.font=`${o.f||130}px Suez`;L.forEach((l,i)=>x.fillText(l,w/2,hh/2+(i-(L.length-1)/2)*(o.f||130)*1.1+6))})};
const GL=GLY;
export const word=(s,mat,mat2,d=.35)=>{const g=G0();let x=0;for(const c of s){const q=GL.g[c],sp=new T.ShapePath();let k=1/GL.u,cp;for(const[a,p]of q.p){const v=p.map(r=>[r[0]*k,r[1]*k]);if(a=='moveTo')sp.moveTo(...v[0]);else if(a=='lineTo')sp.lineTo(...v[0]);else if(a=='curveTo')sp.bezierCurveTo(...v[0],...v[1],...v[2]);else if(a=='qCurveTo'){for(let i=0;i<v.length-1;i++){const c0=v[i],e=i==v.length-2?v[i+1]:[(v[i][0]+v[i+1][0])/2,(v[i][1]+v[i+1][1])/2];sp.quadraticCurveTo(...c0,...e)}}}
  const ge=new T.ExtrudeGeometry(sp.toShapes(),{depth:d,bevelEnabled:true,bevelSize:.025,bevelThickness:.04,bevelSegments:3,curveSegments:8});x-=q.a*k;const m=me(ge,[mat,mat2],x,0,0);m.castShadow=true;g.add(m)}
  g.children.forEach(m=>m.position.x-=x/2);return grp(g)};
/* ---------- people ---------- */
const stripes=(a,b,n=6)=>cv(64,128,(x,w,H)=>{x.fillStyle=a;x.fillRect(0,0,w,H);x.fillStyle=b;for(let i=0;i<n;i++)x.fillRect(0,i*H/n,w,H/n/2)});
export const guy=o=>{const sk=M(o.skin||0xf0b48a),sh=o.str?M(0xffffff,{map:stripes(...o.str)}):M(o.shirt||0xd9622b),pa=M(o.pants||0x35506b),so=M(o.shoe||0x3a2318,{s:60}),hc=M(o.hc||0x3b2216),sl=o.bare?sk:sh,b=o.b||1;
  const root=G0(),hip=G0(),tor_=G0(),head=G0();hip.position.y=.74;root.add(hip);hip.add(tor_);tor_.add(head);head.position.y=.72;
  const lg=o.shorts?sk:pa;
  tor_.add(sph(.36,o.bare?sk:sh,0,.3,0,.92*b,1.12,.8*b),sph(.3,pa,0,.02,0,1.05*b,.72,.88*b),cyl(.1,.12,.16,sk,0,.66,0));
  if(o.robe)tor_.add(cyl(.3*b,.55*b,1,M(o.robe),0,-.12,0));
  if(o.coat)tor_.add(cyl(.33*b,.46*b,.75,M(o.coat),0,-.02,0),rt(box(.62*b,.09,.62*b,M(0x5a4020),0,.12,0),0,.0,0));
  if(o.tie)tor_.add(rt(cyl(.0,.09,.14,M(o.tie),-.07,.6,.27),0,0,-PI/2),rt(cyl(.0,.09,.14,M(o.tie),.07,.6,.27),0,0,PI/2));
  if(o.btn)for(let i=0;i<3;i++)tor_.add(sph(.03,M(0xf2c84b,{s:80}),0,.18+i*.14,.29*b+(i==1?.015:0)));
  head.add(sph(.34,sk,0,.24,0,1,1.12,.95));
  const nose=sph(.1,M(o.nose||0xe58d6a),0,.2,.36,o.nw||1,.95,1.25);head.add(nose);
  const eyes=[-1,1].map(s=>{const g=at(G0(),s*.125,.34,.275);const w=sph(.098,M(0xffffff,{s:70,map:null}),0,0,0,1,1.15,.7),p=sph(.043,M(0x1a1210,{s:90}),0,0,.062);g.add(w,p);head.add(g);return{g,p}});
  const brow=[-1,1].map(s=>{const m=box(.17,.045,.06,hc,s*.13,.49,.3);m.userData.k=1;head.add(m);return m});
  const mouth=sph(.1,M(0x4a1016,{s:50}),0,.02,.3,1,.3,.4);head.add(mouth);const tng=sph(.06,M(0xd9584f),0,-.0,.325,1,.3,.4);head.add(tng);const lip=rt(tor(.105,.02,M(0x5a1a18,{s:50}),0,.09,.315,PI*.74),0,0,PI*1.13);lip.castShadow=false;const lipG=at(grp(lip),0,0,0);head.add(lipG);
  head.add(sph(.075,sk,-.34,.24,0,.6,1,1),sph(.075,sk,.34,.24,0,.6,1,1));
  if(o.mus)head.add(rt(cap(.04,.12,hc,-.08,.1,.35),0,0,1.9),rt(cap(.04,.12,hc,.08,.1,.35),0,0,-1.9));
  if(o.beard)head.add(sph(.3,hc,0,.0,.05,1.02,.62,.92));
  if(o.gl){head.add(rt(tor(.115,.016,M(0x222222),-.125,.34,.35)),rt(tor(.115,.016,M(0x222222),.125,.34,.35)))}
  const hair=G0();head.add(hair);const H=o.hair||'mop';
  if(H=='mop'){hair.add(sph(.36,hc,0,.36,-.06,1,.85,.95));for(let i=0;i<7;i++)hair.add(sph(.11,hc,sin(i*.9-2.7)*.29,.53+.05*cos(i*2),cos(i*.9-2.7)*.12+.12))}
  if(H=='afro'){for(let i=0;i<26;i++){const y=1-i/25*1.25,r=sqrt(max(0,1-y*y)),a=i*2.4;if(cos(a)*r>.55&&y<.55)continue;hair.add(sph(.2,hc,sin(a)*r*.36,.38+y*.3,cos(a)*r*.3-.06))}}
  if(H=='long')hair.add(sph(.37,hc,0,.36,-.07,1.02,.9,.95),sph(.3,hc,-.26,.02,-.12,.45,1.4,.7),sph(.3,hc,.26,.02,-.12,.45,1.4,.7),sph(.3,hc,0,.02,-.2,1.1,1.4,.5));
  if(H=='bun')hair.add(sph(.365,hc,0,.36,-.07,1,.88,.95),sph(.17,hc,0,.74,-.08));
  if(H=='side')hair.add(sph(.16,hc,-.31,.32,-.08,.7,1,1.2),sph(.16,hc,.31,.32,-.08,.7,1,1.2));
  if(H=='wig'){const w=M(0xf1ece0);hair.add(sph(.37,w,0,.4,-.07,1,.8,.95));for(let i=0;i<4;i++)hair.add(rt(cap(.075,.12,w,-.34,.32-i*.15,0),PI/2),rt(cap(.075,.12,w,.34,.32-i*.15,0),PI/2))}
  if(H=='pomp'){hair.add(sph(.36,hc,0,.36,-.08,1,.85,.95),sph(.24,hc,0,.62,.14,1.15,.75,1.1))}
  // electrified hair
  const zap=G0();for(let i=0;i<16;i++){const a=i*2.4,y=1-i/16*.8,r=sqrt(1-y*y);const c=me(G('zap',()=>new T.ConeGeometry(.07,.5,8)),hc);const d=new T.Vector3(sin(a)*r,y,cos(a)*r*.9-.15).normalize();c.position.copy(d).multiplyScalar(.45).add(new T.Vector3(0,.32,0));c.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d);zap.add(c)}zap.visible=false;head.add(zap);
  const hat=G0();head.add(hat);const K=o.hat;
  const cm=M(o.hatc||0x23407a);
  if(K=='cap')hat.add(cyl(.4,.34,.2,cm,0,.62,-.02),cyl(.345,.345,.09,M(0x15151c,{s:70}),0,.5,-.02),sph(.24,M(0x15151c,{s:70}),0,.48,.27,1.2,.15,.8),sph(.055,M(0xf2c84b,{s:90}),0,.62,.36));
  if(K=='bowler')hat.add(sph(.31,cm,0,.56,-.03,1,.95,1),cyl(.48,.48,.04,cm,0,.52,-.03));
  if(K=='night')hat.add(rt(me(new T.ConeGeometry(.33,.7,20),cm,.08,.82,-.08),0,0,-.35),sph(.09,M(0xffffff),.3,1.13,-.12),rt(tor(.31,.06,M(0xffffff),0,.5,-.03),PI/2));
  if(K=='guard')hat.add(cyl(.27,.31,.2,cm,0,.6,-.02),cyl(.42,.5,.07,cm,0,.5,-.02));
  if(K=='swim')hat.add(sph(.36,cm,0,.32,-.04,1.0,.98,.96),rt(tor(.1,.03,M(0xffcc33),-.125,.6,.25),-.6),rt(tor(.1,.03,M(0xffcc33),.125,.6,.25),-.6));
  const mort=grp(cyl(.3,.33,.16,M(0x1c1c2a),0,.56,-.02),rt(box(.85,.04,.85,M(0x1c1c2a),0,.66,-.02),0,.5),cyl(.015,.015,.3,M(0xf2c84b),.42,.54,.1),sph(.05,M(0xf2c84b),.42,.38,.1));mort.visible=false;head.add(mort);
  const spec=grp(rt(tor(.13,.022,M(0x222222),-.14,.34,.36)),rt(tor(.13,.022,M(0x222222),.14,.34,.36)));spec.visible=false;head.add(spec);
  const arm=s=>{const S=at(G0(),s*.36*(.75+.25*b),.52,0),E=at(G0(),0,-.36,0),Hn=at(G0(),0,-.36,0);S.add(cap(.095,.28,sl,0,-.17,0),E);E.add(cap(.08,.26,o.short?sk:sl,0,-.16,0),Hn);const m=sph(.115,sk,0,0,0,.9,1.1,.75);Hn.add(m,sph(.045,sk,-s*.09,.0,.05,1,1.4,1));tor_.add(S);return{S,E,H:Hn,s}};
  const leg=s=>{const S=at(G0(),s*.16*b,0,0),E=at(G0(),0,-.32,0);S.add(cap(.12,.24,o.shorts?(o.shorts==2?pa:lg):pa,0,-.14,0),E);E.add(cap(.095,.24,lg,0,-.14,0),sph(.13,o.barefoot?sk:so,0,-.35,.07,.85,.6,1.45));hip.add(S);return{S,E}};
  const g={root,hip,tor:tor_,head,eyes,brow,mouth,tng,lipG,hair,zap,hat,mort,spec,L:arm(1),R:arm(-1),lL:leg(1),lR:leg(-1),o,sc:o.sc||1};
  root.traverse(m=>{if(m.isGroup)bake(m,1)});return g};
/* pose: a=[raiseX,outZ,elbow], l=[hipX,knee,outZ] */
let CT=0;export const setT=t=>CT=t;
export const P=(g,p={})=>{const t=CT,k=g.o.id||0;
  g.hip.position.y=.74+(p.y||0);g.hip.rotation.set(p.px||0,p.pr||0,p.pz||0);g.tor.rotation.set(p.lx||0,p.ly||0,p.lz||0);const sq=p.sq||0;g.tor.scale.set(1+sq*.5,1-sq,1+sq*.5);
  g.head.rotation.set(p.hx||0,p.hy||0,p.hz||0);const hs=p.hs||1;g.head.scale.set(hs,hs,hs);
  for(const[a,q]of[[g.L,p.aL||p.a],[g.R,p.aR||p.a]]){const v=q||[.05,.18,-.25];a.S.rotation.set(v[0],0,a.s*v[1]);a.E.rotation.set(v[2]||0,0,a.s*(v[3]||0))}
  for(const[a,q,s]of[[g.lL,p.lL||p.l,1],[g.lR,p.lR||p.l,-1]]){const v=q||[0,0];a.S.rotation.set(v[0],0,s*(v[2]||.03));a.E.rotation.set(v[1],0,0)}
  const bk=(t*.31+k*.37)%1<.035?.12:1,wd=p.wide||1,ey=p.eye??1;
  g.eyes.forEach((e,i)=>{e.g.scale.set(wd,wd*max(.1,min(bk,ey)),1);e.p.position.x=(p.ex||0)*.045;e.p.position.y=(p.ey||0)*.05});
  const mo=p.mood||0;g.brow.forEach((b,i)=>{const s=i?1:-1;b.rotation.z=s*mo*.45;b.position.y=.49+(p.bu||0)*.09-(mo>0?.03:0)});
  const m=p.m||0,sm=p.smile??.5;g.mouth.scale.set(.1*(1.25-.4*m+sm*.35),.1*(.16+m*1.05),.045);g.tng.scale.set(.055,.02+.03*m,.02);g.tng.position.y=.02-.055*m;g.tng.visible=m>.25;g.mouth.visible=m>.12;g.lipG.visible=m<=.12;{const q=sm<0?-1:1,k=max(.25,abs(sm));g.lipG.scale.set(.85+.25*k,q*k,1);g.lipG.position.y=q>0?-.02+.0*k:-.04;g.lipG.position.y+=q>0?(k-1)*-.0:0}
  g.zap.visible=!!p.zap;g.hair.visible=!p.zap;g.hat.visible=!p.nohat;g.mort.visible=!!p.mort;g.spec.visible=!!p.spec;return g};
export const sing=t=>cl(vo(t)*1.15*(0.55+.45*abs(sin(t*17))));
export const walk=(ph,am=1,x={})=>{const s=sin(ph*PI),c=cos(ph*PI);return{lL:[-.6*s*am,max(0,-c)*.9*am],lR:[.6*s*am,max(0,c)*.9*am],aL:[.6*s*am,.15,-.45],aR:[-.6*s*am,.15,-.45],y:abs(c)*.06*am-.02,lz:.05*s,hz:-.04*s,...x}};
export const dance=(st,t,ph=0,x={})=>{const b=bf(t)+ph,f=b-floor(b),i=floor(b),dn=(1-cos(f*2*PI))/2,sg=i%2?1:-1,q=sg*(1-exp(-7*f))*2-sg,k=.32*(1-f)*(1-f);
  if(st==0)return{y:-.1*k*3,l:[-.45*k*2,.9*k*2],lz:.13*q,hz:-.1*q,aL:[-1.3-1.2*(q>0?q:0),.35,-.9],aR:[-1.3-1.2*(q<0?-q:0),.35,-.9],smile:1,...x};
  if(st==1)return{y:-.1,l:[-.35,.65],pr:.5*q,ly:-.8*q,aL:[-.9,.5,-1.3],aR:[-.9,.5,-1.3],hy:.2*q,smile:1,...x};
  if(st==2)return{y:.16*sin(f*PI),l:[0,.25*sin(f*PI)],aL:[-2.7,.25+.35*q,-.2],aR:[-2.7,.25-.35*q,-.2],hz:.15*q,smile:1,m:.4,...x};
  if(st==3)return{y:-.06-.08*dn,l:[-.3,.6],lx:.12,aL:[-.2,.9+.5*q,-2],aR:[-.2,.9+.5*q,-2],hx:-.15*dn,hy:.3*q,smile:1,...x};
  return{lL:[q>0?-.9*sin(f*PI):0,q>0?1.2*sin(f*PI):0],lR:[q<0?-.9*sin(f*PI):0,q<0?1.2*sin(f*PI):0],y:.05*sin(f*PI),lz:-.1*q,aL:[-.8*q,.3,-.9],aR:[.8*q,.3,-.9],hz:.12*q,smile:1,...x}};
export const shrug=(t,x={})=>{const p=pl(t,4);return{aL:[-.45,.55,-1.2,1.1],aR:[-.45,.55,-1.2,1.1],y:.03*p,hz:.22*sin(bf(t)*PI),bu:1,mood:-.6,sq:-.05*p,smile:-.5,m:sing(t)*.8,...x}};
export const sit=(x={})=>({y:0,l:[-1.52,1.5,.1],a:[-.75,.12,-.85],...x});

/* merge meshes that share a material, to keep phones fast. flat=1: only direct children */
export const bake=(node,flat)=>{const by=new Map(),kill=[];node.updateWorldMatrix(true,true);const inv=node.matrixWorld.clone().invert();
 const walk_=n=>{for(const c of [...n.children]){if(c.userData.k||c.isInstancedMesh||c.isLight||!c.visible)continue;if(c.isMesh&&!Array.isArray(c.material)&&!c.children.length){const key=c.material.uuid+c.castShadow+c.receiveShadow;(by.get(key)||by.set(key,[]).get(key)).push(c)}else if(!flat&&!c.isMesh)walk_(c)}};walk_(node);
 for(const L of by.values()){if(L.length<2)continue;const gs=L.map(m=>{let g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();for(const a in g.attributes)if(!['position','normal','uv'].includes(a))g.deleteAttribute(a);g.clearGroups();g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,m.matrixWorld));return g});const G=mergeGeometries(gs);if(!G)continue;const o=new T.Mesh(G,L[0].material);o.castShadow=L[0].castShadow;o.receiveShadow=L[0].receiveShadow;node.add(o);L.forEach(m=>m.parent.remove(m))}};
