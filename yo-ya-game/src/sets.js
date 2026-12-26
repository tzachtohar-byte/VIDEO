import {T,PI,sin,cos,abs,min,max,floor,sqrt,exp,cl,lp,ss,ln,h,cv,clay,M,U,G0,me,sph,box,cyl,cap,tor,pln,rt,grp,at,txt,word,guy,bake} from './lib.js';
export const scene=new T.Scene();
const reg=(n,g,D)=>{g.visible=false;scene.add(g);D[n]=g;return g};
export const S={},O={},C={};
/* ---- cast ---- */
const cast={
hero:{str:['#f3e6c8','#2b2b38',7],pants:0x2b2b38,hair:'mop',hc:0x5a2d14,nw:1.35,skin:0xf2b98f},
judge:{shirt:0x1d1b26,robe:0x1d1b26,hair:'wig',hc:0xd8d2c4,mus:1,skin:0xe9a585,b:1.2,tie:0xffffff},
cop1:{shirt:0x2d4f8f,pants:0x1f3563,hat:'cap',hatc:0x1f3563,mus:1,hair:'side',hc:0x20140e,btn:1,b:1.15},
cop2:{shirt:0x2d4f8f,pants:0x1f3563,hat:'cap',hatc:0x1f3563,hair:'side',hc:0x9a4b1c,btn:1,b:.85,sc:1.08,skin:0xd69468},
host:{shirt:0xc54fa0,pants:0x7a2f86,hair:'pomp',hc:0x15100e,tie:0xf6c945,btn:1,skin:0xf0b48a,sc:1.05},
asaf:{shirt:0xd23c2a,pants:0x2f3f55,hat:'cap',hatc:0xd23c2a,hair:'side',hc:0xd2691e,btn:1,b:.86,nw:.9},
insp:{shirt:0x8a7a55,coat:0xb79b66,pants:0x4a3d2a,hat:'bowler',hatc:0x3c3024,hair:'side',hc:0x3c3024,mus:1,b:.85,sc:1.12,gl:0},
uncle:{str:['#bfe0c8','#7fb592',9],pants:0x7fb592,hat:'night',hatc:0x7fb592,hair:'side',hc:0x8a8078,beard:1,b:1.4,shoe:0xb5651d,nose:0xe0705a},
cousin:{bare:1,pants:0x2a6fb0,shorts:2,barefoot:1,short:1,hat:'swim',hatc:0xe8472f,hair:'none',b:.78,skin:0xf6c7a2},
g1:{shirt:0xffffff,bare:1,pants:0xd9342b,shorts:2,barefoot:1,short:1,hat:'guard',hatc:0xffffff,hair:'side',hc:0x20140e,mus:1,skin:0xc27a4b,b:1.1},
g2:{bare:1,pants:0xd9342b,shorts:2,barefoot:1,short:1,hat:'guard',hatc:0xf4c430,hair:'side',hc:0xc98a2b,skin:0xd68f60,b:.95},
gtr:{shirt:0xf2b134,pants:0x8a3b12,hair:'afro',hc:0x2a160c,skin:0xb87446,gl:1},
bass:{shirt:0x6b3fa0,pants:0x2b2b45,hair:'long',hc:0xb5742c,mus:1,sc:1.08,b:.85},
drum:{shirt:0x2f9e8f,pants:0x31424a,hair:'side',hc:0x1c120c,mus:1,b:1.2},
keys:{shirt:0xe4572e,pants:0x51304a,hair:'bun',hc:0x3a1a12,gl:1,b:.95},
};
Object.entries(cast).forEach(([n,o],i)=>{o.id=i;C[n]=guy(o);scene.add(C[n].root)});
/* ---- ants ---- */
const ant=(col,prof)=>{const m=M(col,{s:70,sp:0x666666}),g=G0(),b=G0(),hd=G0();g.add(b);b.position.y=.55;b.add(sph(.2,m,0,.25,0,1,1.2,.9),sph(.3,m,0,-.12,-.28,1,.9,1.3),hd);hd.position.y=.55;hd.add(sph(.27,m,0,.12,0,1.05,1,.95));
 const ey=[-1,1].map(s=>{const w=sph(.09,M(0xffffff,{map:null,s:80}),s*.11,.2,.2),p=sph(.04,M(0x111111),s*.11,.2,.275);hd.add(w,p);return p});
 [-1,1].forEach(s=>hd.add(rt(cap(.018,.34,m,s*.14,.5,.0),.2,0,-s*.4),sph(.045,m,s*.22,.68,.04)));const mo=sph(.08,M(0x4a1016),0,.0,.225,1,.4,.5);hd.add(mo);
 if(prof)hd.add(rt(tor(.11,.018,M(0xf2c84b),-.12,.2,.26)),rt(tor(.11,.018,M(0xf2c84b),.12,.2,.26)),cyl(.24,.26,.12,M(0x1c1c2a),0,.37,-.02),rt(box(.66,.035,.66,M(0x1c1c2a),0,.44,-.02),0,.6));
 const legs=[];for(let i=0;i<3;i++)for(const s of[-1,1]){const L=at(G0(),s*.12,i==0?.32:i==1?.1:-.05,.05);const c=cap(.035,.42,m,0,-.24,0);L.add(c);if(i>0)L.add(sph(.06,m,0,-.48,.04,1,.6,1.5));L.userData={i,s};b.add(L);legs.push(L)}
 return{root:g,b,hd,legs,mo,ey}};
export const ants=[];for(let i=0;i<9;i++){const a=ant([0x7a2a18,0x8f3a1c,0x5e2014][i%3],i==0);ants.push(a);a.root.visible=false;scene.add(a.root)}
/* ---- props ---- */
const wood=M(0x8a4f27),dk=M(0x4a2a17),cream=M(0xf1e2bf),chrome=M(0xb9bfc6,{s:120,sp:0xffffff}),gold=M(0xf0b93a,{s:110,sp:0xffe9a0}),blk=M(0x1b1a20,{s:60}),red=M(0xd43a2a),teal=M(0x2a9d8f),white=M(0xffffff);
export const chairs={};
const ch=(n,...p)=>chairs[n]=reg('ch_'+n,grp(...p),O);
{const legs=(w,d,H,m)=>[-1,1].flatMap(a=>[-1,1].map(b=>box(.1,H,.1,m,a*w,H/2,b*d)));
const el=()=>[legs(.4,.35,.6,wood),box(1,.14,.9,wood,0,.62,0),box(.16,1.7,.12,wood,-.4,1.3,-.42),box(.16,1.7,.12,wood,.4,1.3,-.42),[0,1,2].map(i=>box(.8,.2,.08,dk,0,1+i*.42,-.42)),box(.14,.1,.85,wood,-.5,1.02,0),box(.14,.1,.85,wood,.5,1.02,0),box(.1,.4,.1,wood,-.5,.8,.35),box(.1,.4,.1,wood,.5,.8,.35),box(.16,.05,.14,M(0x6b2b1b),-.5,1.09,.15),box(.16,.05,.14,M(0x6b2b1b),.5,1.09,.15),box(.6,.4,.12,chrome,0,2.05,-.56),sph(.07,M(0xff3b20,{e:0xff2200,ei:.8}),-.15,2.1,-.48),sph(.07,M(0x44ff66,{e:0x22ff44,ei:.7}),.15,2.1,-.48)];
ch('el',el());
O.el=chairs.el;
ch('arm',box(1.3,.45,1.1,M(0xc4472d),0,.45,0,.15),box(1.3,1.1,.35,M(0xc4472d),0,1.05,-.5,.16),box(.3,.75,1.1,M(0xa93822),-.65,.6,0,.14),box(.3,.75,1.1,M(0xa93822),.65,.6,0,.14),legs(.5,.4,.2,dk));
ch('beach',rt(box(1,.07,1.1,M(0xffffff,{map:cv(64,64,(x)=>{x.fillStyle='#ffd23f';x.fillRect(0,0,64,64);x.fillStyle='#ee6c4d';for(let i=0;i<4;i++)x.fillRect(i*16,0,8,64)})}),0,.62,.05),-.1),rt(box(1,1.3,.07,M(0xffffff,{map:cv(64,64,(x)=>{x.fillStyle='#ffd23f';x.fillRect(0,0,64,64);x.fillStyle='#ee6c4d';for(let i=0;i<4;i++)x.fillRect(i*16,0,8,64)})}),0,1.15,-.65),-.4),rt(box(.07,1.3,.07,wood,-.53,.45,0),.8),rt(box(.07,1.3,.07,wood,.53,.45,0),.8),rt(box(.07,1.3,.07,wood,-.53,.45,0),-.8),rt(box(.07,1.3,.07,wood,.53,.45,0),-.8));
ch('wc',cyl(.32,.24,.55,white,0,.28,.05),rt(tor(.33,.08,white,0,.6,.1),PI/2),box(.9,.65,.3,white,0,1.05,-.45,.08),cyl(.03,.03,.9,chrome,.3,1.8,-.45),sph(.06,M(0xd43a2a),.3,1.35,-.3),cyl(.07,.07,.3,chrome,0,1.42,-.45));
ch('king',box(1.1,.6,.95,gold,0,.32,0),box(1.1,2,.18,gold,0,1.35,-.48,.08),box(.85,1.5,.1,M(0xa3123a),0,1.35,-.38),box(.9,.16,.8,M(0xa3123a),0,.66,0),sph(.16,gold,-.5,2.42,-.48),sph(.16,gold,.5,2.42,-.48),sph(.22,M(0xd43a2a,{s:120}),0,2.45,-.48),box(.18,.14,.9,gold,-.55,1.02,0),box(.18,.14,.9,gold,.55,1.02,0));
ch('office',cyl(.05,.05,.5,chrome,0,.35,0),[0,1,2,3,4].map(i=>rt(box(.6,.06,.09,blk,sin(i*1.257)*.25,.1,cos(i*1.257)*.25),0,i*1.257+PI/2)),box(.95,.16,.9,M(0x2f6f9f),0,.63,0),box(.85,.95,.14,M(0x2f6f9f),0,1.3,-.48));
ch('baby',legs(.5,.45,.62,M(0xf7a8c0)),box(.8,.12,.75,white,0,.64,0),box(.8,.9,.1,M(0xf7a8c0),0,1.05,-.38),box(1.1,.07,.4,white,0,1.12,.42),cyl(.12,.09,.16,M(0x6ec6ca),.3,1.2,.42));
ch('barber',cyl(.42,.48,.1,chrome,0,.05,0),cyl(.1,.1,.55,chrome,0,.35,0),box(1,.2,.95,M(0x7a1f2b),0,.62,0),box(.95,1.1,.2,M(0x7a1f2b),0,1.3,-.45),box(.5,.3,.14,M(0x7a1f2b),0,2.0,-.45),box(.14,.12,.8,chrome,-.55,1.05,0),box(.14,.12,.8,chrome,.55,1.05,0));}
reg('dome',grp(cyl(.18,.36,.26,chrome,0,.1,0),sph(.18,chrome,0,.23,0,1,.6,1),cyl(.04,.04,.12,gold,0,.36,0),tor(.35,.035,gold,0,0,0).rotateX(PI/2)),O);
// wheels + jet for the electric chair
const wheel=(r=.3)=>{const g=grp(rt(tor(r,.09,blk,0,0,0),0,PI/2),rt(cyl(r*.75,r*.75,.08,chrome,0,0,0),0,0,PI/2));for(let i=0;i<4;i++)g.add(rt(box(.1,r*1.4,.05,red,0,0,0),i*PI/4));return g};
O.wh=[[-.6,.55],[.6,.55],[-.6,-.5],[.6,-.5]].map(([x,z])=>at(wheel(.28),x,.28,z));reg('wheels',grp(O.wh,cyl(.03,.03,.9,chrome,0,.95,.75).rotateX(.5),tor(.24,.04,blk,0,1.35,.52).rotateX(-.9),sph(.13,M(0xfff2a8,{e:0xffe070,ei:1}),-.3,.6,.62),sph(.13,M(0xfff2a8,{e:0xffe070,ei:1}),.3,.6,.62)),O);
/* car with a face */
{const b=M(0x5fb7c9,{s:90,sp:0x99aabb}),g=grp(box(1.7,.7,3.2,b,0,.65,0,.28),box(1.45,.75,1.6,b,0,1.25,-.15,.25),box(1.3,.45,1.65,M(0x22313d,{s:120,sp:0xffffff}),0,1.3,-.15,.12),box(1.5,.42,1.1,M(0x22313d,{s:120,sp:0xffffff}),0,1.3,-.15,.12),box(1.8,.14,.16,chrome,0,.42,1.58),box(1.8,.14,.16,chrome,0,.42,-1.58));
O.cw=[[-.8,1],[.8,1],[-.8,-1],[.8,-1]].map(([x,z])=>at(wheel(.3),x,.34,z));g.add(...O.cw);
O.ce=[-1,1].map(s=>{const e=grp(sph(.24,M(0xffffff,{s:90,map:null}),0,0,0),sph(.11,blk,0,0,.17),sph(.24,b,0,.12,-.02,1.08,.8,1.08));e.position.set(s*.48,.85,1.5);g.add(e);return e});O.cm=rt(tor(.25,.045,M(0x5a1a1a),0,.42,1.62,PI));g.add(O.cm);O.tears=[-1,1].map(s=>{const d=sph(.07,M(0x8fdcff,{s:120}),s*.48,.6,1.75);g.add(d);return d});g.add(rt(pln(.7,.22,M(0xf6c945,{map:txt('פרייבט',{w:256,h:80,f:62,bg:'#ffffff',c:'#222'})}),0,.62,-1.63),0,PI));reg('car',g,O)}
/* bike */
{const g=grp();O.bw=[.75,-.75].map(z=>{const w=grp(rt(tor(.42,.04,blk),0,PI/2));for(let i=0;i<5;i++)w.add(rt(cyl(.008,.008,.82,chrome,0,0,0,6),i*PI/5));w.position.set(0,.46,z);g.add(w);return w});const r=M(0xd23c2a,{s:80});g.add(rt(cap(.04,.95,r,0,.75,.1),1.2),rt(cap(.04,.75,r,0,.7,-.35),-.35),rt(cap(.04,.7,r,0,.45,-.35),PI/2),rt(cap(.04,.8,r,0,.8,.65),-.18),rt(cap(.03,.6,chrome,0,1.22,.55),0,0,PI/2),box(.28,.1,.36,blk,0,1.12,-.42),box(.6,.45,.4,M(0xc99a5b),0,1.05,1.0,.05),box(.5,.3,.12,M(0xffffff),0,1.3,1.0));reg('bike',g,O)}
/* small props */
{const g=grp(cyl(.55,.55,1.3,wood,0,0,0).rotateZ(PI/2),cyl(.6,.6,.14,gold,-.5,0,0).rotateZ(PI/2),cyl(.6,.6,.14,gold,.5,0,0).rotateZ(PI/2),cap(.11,3.2,wood,0,-1.8,0));const w=grp(at(g,0,3.6,0));reg('gavel',w,O)}
reg('scroll',grp(pln(1.2,3,M(0xfdf0cf,{d:1,map:cv(256,640,(x,w,H)=>{x.fillStyle='#fdf0cf';x.fillRect(0,0,w,H);x.fillStyle='#5b3a22';for(let i=0;i<24;i++)x.fillRect(30+h(i)*30,40+i*20,130+h(i+5)*60,7);x.fillStyle='#c22';x.beginPath();x.arc(128,560,46,0,7);x.fill();x.fillStyle='#fff';x.font='70px Suez';x.textAlign='center';x.fillText('!',128,585)})}),0,-1.5,0),cyl(.09,.09,1.4,wood,0,0,0).rotateZ(PI/2),cyl(.09,.09,1.4,wood,0,-3,0).rotateZ(PI/2)),O);
{const cols=['#e4572e','#f3a712','#2a9d8f','#6b3fa0','#d6437f','#3a86c8','#8ab833','#f1e2bf'];const m=M(0xffffff,{map:cv(1024,1024,(x)=>{for(let i=0;i<8;i++){x.fillStyle=cols[i];x.beginPath();x.moveTo(512,512);x.arc(512,512,512,i*PI/4,(i+1)*PI/4);x.fill();x.save();x.translate(512,512);x.rotate((i+.5)*PI/4);x.translate(330,0);x.rotate(PI/2);x.fillStyle=i==7?'#222':'#fff';x.font='150px Suez';x.textAlign='center';x.textBaseline='middle';if(i%2==0){for(let k=0;k<4;k++){x.beginPath();x.arc(30*cos(k*PI/2+.78),30*sin(k*PI/2+.78)-10,27,0,7);x.fill()}x.fillRect(-5,0,10,70)}else{x.beginPath();x.moveTo(20,-80);x.lineTo(-45,15);x.lineTo(-4,15);x.lineTo(-22,80);x.lineTo(46,-22);x.lineTo(5,-22);x.fill()}x.restore()}})});
const d=me(new T.CircleGeometry(1.9,48),m,0,0,.1);O.spin=grp(d,sph(.2,gold,0,0,.15));const g=grp(rt(cyl(2.05,2.05,.16,gold,0,2.6,0,48),PI/2),at(O.spin,0,2.6,0),rt(me(new T.ConeGeometry(.16,.5,12),red,0,4.6,.25),PI),box(.25,1.4,.25,wood,-1,.5,-.2).rotateZ(-.3),box(.25,1.4,.25,wood,1,.5,-.2).rotateZ(.3),box(2,.75,.12,M(0xffffff,{map:txt('מזל',{w:512,h:192,f:150,bg:'#b3202c',c:'#ffe08a',bd:'#ffe08a'})}),0,5.15,0));
for(let i=0;i<16;i++)g.add(sph(.07,M(0xfff2b0,{e:0xffd860,ei:.8}),1.97*sin(i*PI/8),2.6+1.97*cos(i*PI/8),.14));reg('fortune',g,O)}
const pot=()=>grp(cyl(.3,.2,.45,M(0xc8643a),0,.22,0),cyl(.34,.34,.1,M(0xc8643a),0,.45,0),cyl(.02,.02,.5,M(0x3f8f3f),0,.7,0),sph(.1,M(0xf6c945),0,.98,0),[0,1,2,3,4].map(i=>sph(.1,M(0xf15bb5),sin(i*1.257)*.15,.98,cos(i*1.257)*.15,1,.5,1)));
reg('pot1',pot(),O);reg('pot2',pot(),O);
reg('marks',grp([-1.6,1.6].map(x=>grp(rt(box(.9,.03,.16,red,x,.03,0),0,.78),rt(box(.9,.03,.16,red,x,.03,0),0,-.78)))),O);
reg('mic',grp(cyl(.03,.03,.35,blk,0,0,0),sph(.08,chrome,0,.22,0)),O);
reg('stand',grp(cyl(.22,.25,.05,blk,0,.03,0),cyl(.025,.025,1.35,chrome,0,.7,0),sph(.09,blk,0,1.42,.05)),O);
const git=(c,l)=>grp(sph(.3,M(c,{s:100,sp:0xaaaaaa}),0,-.0,0,1.05,.95,.22),sph(.23,M(c,{s:100,sp:0xaaaaaa}),.3,0,0,1,.95,.28),box(l,.08,.06,dk,.45+l/2,0,.03),box(.22,.14,.05,dk,.5+l,0,.03),cyl(.09,.09,.02,blk,.18,0,.075).rotateX(PI/2),box(.1,.18,.04,chrome,-.1,0,.075));
reg('git',git(0xd43a2a,.75),O);reg('bas',git(0x2a9d8f,1),O);
{const c=(r,H,x,y,z,m,rx=0)=>rt(grp(cyl(r,r,H,m,0,0,0),cyl(r*1.03,r*1.03,.04,chrome,0,H/2,0),cyl(r*.98,r*.98,.03,cream,0,H/2+.02,0),cyl(r*1.03,r*1.03,.04,chrome,0,-H/2,0)),rx).translateX(0)&&0;const dr=M(0xe07a1f,{s:80,sp:0x888888});const D=(r,H,x,y,z,rx)=>{const g=grp(cyl(r,r,H,dr,0,0,0),cyl(r*1.03,r*1.03,.05,chrome,0,H/2,0),cyl(r*.97,r*.97,.03,cream,0,H/2+.02,0));g.rotation.x=rx;g.position.set(x,y,z);return g};
const kick=D(.52,.45,0,.55,.95,PI/2);const face=me(new T.CircleGeometry(.45,32),M(0xffffff,{map:txt('יו\nיה',{w:256,h:256,f:96,bg:'#f5e6c4',c:'#d43a2a'})}),0,.55,1.245);O.cym=[[-1,1.75,.55],[1,1.7,.55]].map(([x,y,z])=>{const q=at(grp(cyl(.38,.38,.02,gold,0,0,0),sph(.08,gold,0,.03,0,1,.6,1)),x,y,z);return q});
reg('kit',grp(kick,face,D(.27,.25,-.35,1.2,.75,.35),D(.27,.25,.35,1.2,.75,.35),D(.32,.2,-.75,.95,.3,.15),D(.36,.45,.8,.75,.2,.1),O.cym,cyl(.02,.02,1.7,chrome,-1,.87,.55),cyl(.02,.02,1.65,chrome,1,.85,.55),cyl(.3,.3,.5,blk,0,.42,-.35)),O)}
reg('organ',grp(box(1.7,.75,.6,wood,0,.6,0),box(1.6,.08,.4,white,0,1.02,.05),[...Array(14)].map((_,i)=>i%7!=2&&i%7!=6?box(.05,.06,.2,blk,-.72+i*.11,1.08,-.02):null),box(1.7,.2,.12,wood,0,1.08,.3)),O);
reg('stickL',grp(cyl(.02,.02,.55,cream,0,-.25,0)),O);reg('stickR',grp(cyl(.02,.02,.55,cream,0,-.25,0)),O);
reg('bag',grp(box(.55,.45,.2,M(0x9a6232),0,0,0),box(.5,.2,.22,M(0x7c4c25),0,.12,.01)),O);
reg('diploma',grp(box(1.3,.95,.07,gold,0,0,0),pln(1.12,.78,M(0xffffff,{map:cv(512,356,(x,w,H)=>{x.fillStyle='#fdf4da';x.fillRect(0,0,w,H);x.strokeStyle='#b98a2e';x.lineWidth=8;x.strokeRect(18,18,w-36,H-36);x.fillStyle='#7a2318';x.font='100px Suez';x.textAlign='center';x.fillText('תואר',w/2,140);x.fillStyle='#8a7a60';for(let i=0;i<3;i++)x.fillRect(110,185+i*30,292,8);x.fillStyle='#d43a2a';x.beginPath();x.arc(400,285,34,0,7);x.fill()})}),0,0,.045)),O);
O.lens=sph(.62,M(0xcfefff,{op:.28,s:160,sp:0xffffff}),0,0,0,1,1,.25);O.lens.castShadow=false;reg('magn',grp(tor(.64,.075,gold,0,0,0),O.lens,cap(.08,.8,wood,0,-1.15,0)),O);
reg('boot',grp(cyl(.75,.7,3.4,M(0x2a1a12,{s:80}),0,2.4,0),sph(.85,M(0x2a1a12,{s:80}),0,.62,.75,1,.75,1.7),box(1.5,.22,3,M(0x7a4a22),0,.08,.6),cyl(.85,.85,.35,M(0xb98a2e),0,4.1,0)),O);
reg('sof',grp(cyl(.1,.12,3,wood,0,1.5,0),box(2.4,1.1,.14,M(0xffffff,{map:txt('סוף',{w:512,h:256,f:170,bg:'#f5e6c4',c:'#a32318',bd:'#a32318'})}),0,2.7,.08)),O);
reg('cloud',grp([[0,0,.5],[-.45,-.05,.38],[.45,-.05,.4],[.15,.25,.36],[-.2,.2,.33]].map(([x,y,r])=>sph(r,M(0x6d7787),x,y,0,1,.85,.9))),O);
O.bulbm=new T.MeshPhongMaterial({color:0xfff3b0,emissive:0xffcc33,emissiveIntensity:0});reg('bulb',grp(sph(.24,O.bulbm,0,0,0,1,1.1,1),cyl(.12,.1,.2,chrome,0,-.3,0)),O);
reg('board',grp(box(3.4,2,.12,wood,0,2,0),pln(3.15,1.75,M(0xffffff,{map:cv(768,427,(x,w,H)=>{x.fillStyle='#23533f';x.fillRect(0,0,w,H);x.strokeStyle='#f4f1e4';x.fillStyle='#f4f1e4';x.lineWidth=7;x.font='78px Suez';x.textAlign='center';x.fillText('שיעור ראשון',w/2,90);[[250,270,48],[335,250,38],[415,255,44]].forEach(([a,b,r])=>{x.beginPath();x.arc(a,b,r,0,7);x.stroke()});for(let i=0;i<3;i++){x.beginPath();x.moveTo(300+i*38,285);x.lineTo(280+i*45,365);x.stroke()}x.beginPath();x.moveTo(500,270);x.lineTo(640,270);x.lineTo(605,240);x.moveTo(640,270);x.lineTo(605,300);x.stroke()})}),0,2,.07),box(.12,2,.12,wood,-1.4,1,-.05),box(.12,2,.12,wood,1.4,1,-.05)),O);
reg('desk',grp(box(1.1,.07,.6,wood,0,.72,.0),box(.07,.72,.5,dk,-.48,.36,0),box(.07,.72,.5,dk,.48,.36,0),box(.7,.08,.5,M(0xf6c945),0,.4,-.65),box(.06,.4,.06,dk,-.3,.2,-.65),box(.06,.4,.06,dk,.3,.2,-.65)),O);
{const y=M(0xffd23f,{s:80});reg('ring',grp(rt(tor(.46,.17,y,0,0,0),PI/2),sph(.17,y,0,.35,.5),cyl(.07,.1,.3,y,0,.17,.5),sph(.07,M(0xf26b21),0,.33,.67,1,.6,1.3),sph(.025,blk,-.08,.4,.63),sph(.025,blk,.08,.4,.63)),O)}
reg('hats',grp([-1.1,1.1].map((x,i)=>at(grp(cyl(.27,.31,.2,i?M(0xf4c430):white,0,.1,0),cyl(.42,.5,.07,i?M(0xf4c430):white,0,0,0)),x,0,0))),O);
reg('letter',grp(box(.6,.4,.02,M(0xfff8e6),0,0,0,.005),rt(me(new T.ConeGeometry(.02,.02,3),red,0,0,.02)),box(.1,.12,.01,red,.2,.1,.012,.004)),O);
reg('tub',grp((()=>{const q=me(new T.SphereGeometry(1,40,16,0,PI*2,PI/2,PI/2),M(0xfdfdfd,{s:100,sp:0xffffff,d:1}),0,1.02,0);q.scale.set(1.68,.9,.88);return q})(),rt(tor(1,.07,white,0,1.0,0),PI/2),cyl(.05,.05,.5,chrome,1.45,1.35,0),[-1,1].flatMap(a=>[-1,1].map(b=>sph(.14,gold,a*.9,.12,b*.45)))),O);O.tub.children[1].scale.set(1.66,.86,1);
O.tubw=me(new T.CircleGeometry(1,40),M(0x7fd3e6,{s:140,sp:0xffffff}),0,.98,0);O.tubw.rotation.x=-PI/2;O.tubw.scale.set(1.6,.82,1);O.tub.children[0].visible=true;O.tub.add(O.tubw);
reg('balloons',grp([0xd43a2a,0xf6c945,0x2a9d8f,0x6b3fa0,0xf15bb5].map((c,i)=>grp(sph(.36,M(c,{s:110,sp:0xffffff}),sin(i*2.5)*.42,1.6+cos(i*2.5)*.3,cos(i*1.9)*.25,1,1.2,1),rt(cyl(.008,.008,1.3,cream,sin(i*2.5)*.21,.65,0,6),0,0,-sin(i*2.5)*.32)))),O);
/* ---- letters / confetti / bubbles / sparks : instanced ---- */
const inst=(n,g,m,c)=>{const o=new T.InstancedMesh(g,m,c);o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.visible=false;scene.add(o);O[n]=o;return o};
const env=cv(128,84,(x)=>{x.fillStyle='#fffaf0';x.fillRect(0,0,128,84);x.strokeStyle='#b9a78a';x.lineWidth=3;x.strokeRect(1,1,126,82);x.beginPath();x.moveTo(0,0);x.lineTo(64,46);x.lineTo(128,0);x.stroke();x.fillStyle='#d43a2a';x.fillRect(100,56,18,20)});
inst('env',new T.BoxGeometry(.5,.33,.02),new T.MeshLambertMaterial({map:env}),420).castShadow=true;
inst('conf',new T.PlaneGeometry(.12,.16),new T.MeshLambertMaterial({side:2}),320);{const cs=[0xe4572e,0xf3a712,0x2a9d8f,0x6b3fa0,0xf15bb5,0x3a86c8];for(let i=0;i<320;i++)O.conf.setColorAt(i,new T.Color(cs[i%6]))}
inst('bub',new T.SphereGeometry(1,10,8),new T.MeshPhongMaterial({color:0xd8f6ff,transparent:true,opacity:.55,shininess:150}),160);
inst('rain',new T.CylinderGeometry(.012,.012,.28,5),new T.MeshBasicMaterial({color:0x9fd4ff}),80);
inst('puff',new T.SphereGeometry(1,12,9),new T.MeshLambertMaterial({color:0xf3ead8,transparent:true,opacity:.8}),60);
const _m=new T.Matrix4,_q=new T.Quaternion,_e=new T.Euler,_p=new T.Vector3,_s=new T.Vector3;
export const fill=(n,c,fn)=>{const o=O[n];o.visible=true;o.count=c;for(let i=0;i<c;i++){const[x,y,z,a=0,b=0,d=0,s=1]=fn(i);o.setMatrixAt(i,_m.compose(_p.set(x,y,z),_q.setFromEuler(_e.set(a,b,d)),typeof s=='number'?_s.set(s,s,s):_s.set(...s)))}o.instanceMatrix.needsUpdate=true};
// bolts
const bm=U(0x2f8fd8,{add:1,fog:false}),bm2=U(0xffffff,{add:1,fog:false});O.bolts=[...Array(5)].map(()=>{const g=G0();for(let i=0;i<9;i++){const q=G0();q.add(new T.Mesh(new T.BoxGeometry(.022,1,.022),bm2),new T.Mesh(new T.BoxGeometry(.05,1,.05),bm));g.add(q)}g.visible=false;scene.add(g);return g});
const Y=new T.Vector3(0,1,0);
export const bolt=(i,a,b,t,w=.25)=>{const g=O.bolts[i];g.visible=true;const k=floor(t*18)*9+i*50;let p=new T.Vector3(...a);const e=new T.Vector3(...b);g.children.forEach((q,j)=>{const u=(j+1)/9,n=new T.Vector3(...a).lerp(e,u);if(j<8)n.add(_p.set(h(k+j)-.5,h(k+j+.3)-.5,h(k+j+.6)-.5).multiplyScalar(w*2));const d=n.clone().sub(p),l=d.length();q.position.copy(p).addScaledVector(d,.5);q.quaternion.setFromUnitVectors(Y,d.normalize());q.scale.set(1,l,1);p=n})};
/* ================= SETS ================= */
const set=(n,g,o)=>{g.visible=false;scene.add(g);S[n]={g,...o}};
const wall=(w,H,m,x,y,z)=>pln(w,H,m,x,y,z);
const flr=(w,d,m,y=0)=>{const o=pln(w,d,m,0,y,0);o.rotation.x=-PI/2;return o};
const rep=(t,a,b)=>{t=t.clone();t.repeat.set(a,b);t.needsUpdate=true;return t};
const paper=(a,b,c)=>cv(256,256,x=>{x.fillStyle=a;x.fillRect(0,0,256,256);for(const[p,q]of[[128,128],[0,0],[256,0],[0,256],[256,256]]){[[88,b],[64,c],[40,a],[22,b]].forEach(([r,k])=>{x.fillStyle=k;x.beginPath();x.arc(p,q,r,0,7);x.fill()})}});
const tile=(a,b,g)=>cv(128,128,x=>{x.fillStyle=g;x.fillRect(0,0,128,128);x.fillStyle=a;x.fillRect(2,2,60,60);x.fillRect(66,66,60,60);x.fillStyle=b;x.fillRect(66,2,60,60);x.fillRect(2,66,60,60)});
const planks=(a,b)=>cv(256,256,x=>{for(let i=0;i<8;i++){x.fillStyle=i%2?a:b;x.fillRect(0,i*32,256,32);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(0,i*32,256,2);x.fillRect(h(i)*256,i*32,3,32)}});
/* TV room */
{O.tvc=document.createElement('canvas');O.tvc.width=512;O.tvc.height=384;O.tvt=new T.CanvasTexture(O.tvc);O.tvt.colorSpace=T.SRGBColorSpace;
const scr=new T.Mesh(new T.PlaneGeometry(2.5,1.88,12,12),new T.MeshBasicMaterial({map:O.tvt}));{const p=scr.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,-.045*((p.getX(i)/1.25)**2+(p.getY(i)/.94)**2))}scr.position.set(-.3,2.25,.905);
O.lampm=new T.MeshPhongMaterial({color:0xf3a24a,emissive:0xff9a30,emissiveIntensity:.8,side:2});
set('room',grp(flr(16,12,M(0xffffff,{map:rep(planks('#7a4522','#8a5028'),3,3)})),wall(16,8,M(0xffffff,{map:rep(paper('#e9a23b','#c65a1e','#f4d58a'),8,4)}),0,4,-1.6),box(4.6,1,1.4,wood,0,.6,0),box(3.6,2.5,1.5,M(0x9b5a2b,{s:70}),0,2.3,0,.22),box(2.75,2.1,.12,blk,-.3,2.25,.74,.05),scr,cyl(.13,.13,.12,chrome,1.4,2.8,.8).rotateX(PI/2),cyl(.13,.13,.12,chrome,1.4,2.4,.8).rotateX(PI/2),[0,1,2,3].map(i=>box(.4,.04,.05,dk,1.4,1.5+i*.12,.76)),cyl(.02,.02,1.5,chrome,-.4,4.2,-.1).rotateZ(.5),cyl(.02,.02,1.5,chrome,.4,4.2,-.1).rotateZ(-.5),sph(.06,chrome,-.76,4.86,-.1),sph(.06,chrome,.76,4.86,-.1),
 cyl(.06,.06,3,gold,3.7,1.5,-.4),me(new T.CylinderGeometry(.45,.85,1,28,1,true),O.lampm,3.7,3.3,-.4),cyl(.4,.45,.08,gold,3.7,.04,-.4),cyl(.45,.35,.7,M(0xc65a1e),-3.6,.35,-.3),[...Array(9)].map((_,i)=>rt(cap(.09,1.5,M(0x3e8a4a),-3.6+sin(i*2.2)*.35,1.5,-.3+cos(i*2.2)*.3,),cos(i*2.2)*.35,0,-sin(i*2.2)*.4)),rt(flr(7,4,M(0xffffff,{map:rep(paper('#a33b20','#f0b93a','#5a2015'),3,2)}),.02),-PI/2).translateY(-3.4)),{bg:0x1b0f10,hemi:[0xffd9a8,0x3a1c18,.35],key:[0xffc27a,1.2,3,7,6],rim:[0xff9a4a,.5],pt:[0x9fd0ff,6,-.3,2.4,3],r:7})}
/* Stage */
{const cur=new T.PlaneGeometry(1,8,40,1);const cg=(w)=>{const g=new T.PlaneGeometry(w,8.4,floor(w*10),1),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.2*sin(p.getX(i)*6)+.06*sin(p.getX(i)*13));g.computeVertexNormals();return g};
const vm=M(0xb3202c,{d:1,s:40,sp:0x662222});O.back=me(cg(20),M(0x7a1f55,{d:1,s:40}),0,4.2,-5);O.cuL=me(cg(8),vm,-4,4.2,4.6);O.cuR=me(cg(8),vm,4,4.2,4.6);
O.tiles=new T.InstancedMesh(new T.BoxGeometry(1.14,.12,1.14),new T.MeshPhongMaterial({shininess:80,specular:0x444444}),140);O.tiles.receiveShadow=true;const m=new T.Matrix4;for(let i=0;i<140;i++){m.setPosition((i%14-6.5)*1.2,-.06,(floor(i/14)-5)*1.2);O.tiles.setMatrixAt(i,m);O.tiles.setColorAt(i,new T.Color(0xffffff))}
O.bulbs=new T.InstancedMesh(new T.SphereGeometry(.13,10,8),new T.MeshBasicMaterial({color:0xffffff}),64);for(let i=0;i<64;i++){const u=i/63,a=u*24;let x,y;if(u<.28){x=-7.6;y=.4+u/.28*6.6}else if(u<.72){x=-7.6+(u-.28)/.44*15.2;y=7.2+.7*sin((u-.28)/.44*PI)}else{x=7.6;y=7-(u-.72)/.28*6.6}m.setPosition(x,y,-4.2);O.bulbs.setMatrixAt(i,m);O.bulbs.setColorAt(i,new T.Color(0xffffff))}
const wm=M(0xffd23f,{s:90,sp:0xffffff,e:0xff8800,ei:.25}),wm2=M(0xc93a1e),wm3=M(0x4fd1c5,{s:90,sp:0xffffff,e:0x009988,ei:.25}),wm4=M(0x1d5e8a);
O.yo=word('יו',wm,wm2);O.ya=word('יה',wm3,wm4);reg('Lyo',O.yo,O);reg('Lya',O.ya,O);
set('stage',grp(O.back,O.cuL,O.cuR,O.tiles,O.bulbs,box(9,.5,3,M(0x3a1c3a),0,.2,-3.1,.08),flr(40,40,M(0x24122a),-.15)),{bg:0x1d0d25,hemi:[0xffe2f0,0x402050,.75],key:[0xfff0d8,2.1,4,10,8],rim:[0xff5fb0,1.1],pt:[0x40d8ff,14,-5,4,2],r:9})}
/* Court */
set('court',grp(flr(22,18,M(0xffffff,{map:rep(tile('#d9c9a6','#7b5a3e','#4a3424'),8,7)})),wall(22,10,M(0xffffff,{map:rep(planks('#6b3d20','#7a4726'),2,2)}),0,5,-5),[...Array(7)].map((_,i)=>box(.35,9,.3,dk,-9+i*3,4.5,-4.9)),box(6.4,3.2,1.6,M(0x7a4322),0,1.6,-3,.1),box(6.9,.25,2,M(0x5a2f16),0,3.3,-3),box(2.6,1.1,.12,M(0xffffff,{map:txt('בית משפט',{w:512,h:216,f:104,bg:'#e8c56a',c:'#4a2410',bd:'#4a2410'})}),0,1.75,-2.15),box(2.2,1.1,.12,M(0x7a4322),0,.55,2.6),[-1,1].map(s=>box(.12,1.1,1.4,M(0x7a4322),s*1.05,.55,2)),[-1,1].map(s=>grp(cyl(.06,.06,2.4,gold,s*5.2,1.2,-2.6),rt(cap(.05,1.6,gold,s*5.2,2.4,-2.6),0,0,PI/2+.15*s),cyl(.45,.3,.12,gold,s*5.2-.8,1.6,-2.6),cyl(.45,.3,.12,gold,s*5.2+.8,1.9,-2.6))),
 [0,1,2].map(r=>[-1,1].map(s=>box(3.4,.9,.35,M(0x6b3a1c),s*5.6,.45,2.5+r*1.6)))),{bg:0x2a1710,hemi:[0xffe4c0,0x4a2a1a,.7],key:[0xffe8c0,2.3,-4,11,8],rim:[0xffb060,.7],r:9});
/* Chair chamber */
O.lever=at(grp(cap(.06,.9,chrome,0,.5,0),sph(.14,red,0,1.05,0)),3.2,1.9,-2.7);
set('cell',grp(flr(18,16,M(0xffffff,{map:rep(tile('#9fb8a4','#8aa592','#51685a'),8,7)})),wall(18,9,M(0xffffff,{map:rep(tile('#a9c7b2','#a3c0ab','#5f7a69'),9,4.5)}),0,4.5,-3.2),rt(wall(18,9,M(0xffffff,{map:rep(tile('#a9c7b2','#a3c0ab','#5f7a69'),9,4.5)}),6.5,4.5,2),0,-PI/2),rt(wall(18,9,M(0xffffff,{map:rep(tile('#a9c7b2','#a3c0ab','#5f7a69'),9,4.5)}),-6.5,4.5,2),0,PI/2),box(1.3,2,.35,M(0x59636e),3.2,2,-3),O.lever,[0,1,2].map(i=>sph(.09,M([0xff3b20,0xf6c945,0x44ff66][i],{e:[0xff2200,0xffaa00,0x22ff44][i],ei:.9}),2.8+i*.4,2.75,-2.8)),box(1.6,.7,.1,M(0xffffff,{map:txt('זהירות\nמתח',{w:384,h:168,f:72,bg:'#f6c945',c:'#1b1a20',bd:'#1b1a20'})}),-3.2,3.4,-3.1),rt(cap(.05,3,blk,1.7,3.9,-3),0,0,1.3),cyl(1.6,1.7,.16,M(0x4a5a50),0,.02,0,40),cyl(.02,.02,3,blk,0,7,1),me(new T.ConeGeometry(.7,.45,28,1,true),M(0x2f4a3a,{d:1}),0,5.5,1),sph(.18,M(0xfff7cc,{e:0xffee99,ei:1}),0,5.32,1)),{bg:0x18231d,hemi:[0xd8ffe8,0x22332a,.55],key:[0xf4ffd8,2.4,1,9,5],rim:[0x60ffc0,.7],r:7});
/* Pastel limbo for chair swapping and wheel */
O.limbo=new T.MeshPhongMaterial({color:0xffffff,shininess:5});{const f=new T.Mesh(new T.PlaneGeometry(60,60),O.limbo);f.rotation.x=-PI/2;f.receiveShadow=true;O.disc=cyl(1.9,2,.24,M(0xf6efe0,{s:60}),0,-.1,0,48);
O.rays=G0();for(let i=0;i<12;i++){const m=new T.Mesh(new T.CircleGeometry(30,2,i*PI/6,PI/12),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.16,fog:false,depthWrite:false}));O.rays.add(m)}O.rays.position.set(0,2.5,-14);set('limbo',grp(f,O.disc,O.rays),{bg:0xf3a712,hemi:[0xffffff,0xffd9a0,1.15],key:[0xffffff,1.9,-4,10,7],rim:[0xffffff,.6],r:8})}
/* Street (scrolls along z) */
const house=(i,big=1)=>{const c=[0xe9b44c,0xd96c4a,0x7fb7be,0xe7d7b1,0xb5838d,0x9bbf85,0xf0a6a0][i%7],w=3+h(i)*1.4,H=2.8+h(i+.4)*2.6,g=grp(box(w,H,3,M(c),0,H/2,0,.1));const r=i%3;if(r==0){const q=me(new T.ConeGeometry(w*.78,1.4,4),M(0xb4462a),0,H+.7,0);q.rotation.y=PI/4;g.add(q)}else if(r==1)g.add(box(w+.3,.25,3.3,M(0xf4ead2),0,H+.1,0),cyl(.35,.35,.8,white,.6,H+.65,0),cyl(.02,.02,1.2,chrome,-.7,H+.8,0));else g.add(rt(cyl(1.6,1.6,w,M(0xb4462a),0,H-.1,0,3),0,0,PI/2));
 const lit=M(0x3b5566,{s:120,sp:0xffffff}),fr=M(0xfaf3e0);for(let y=0;y<floor(H/1.5);y++)for(const x of[-w/4,w/4]){g.add(box(.85,.95,.1,fr,x,1.0+y*1.45+(y?.25:.35),1.5),box(.65,.75,.08,lit,x,1.0+y*1.45+(y?.25:.35),1.54))}g.add(box(.8,1.5,.12,M([0x7a2318,0x2f5d50,0x3d3b6b][i%3]),0,.75,1.54));if(i%2)g.add(rt(box(w*.8,.08,.8,M([0xd43a2a,0x2a9d8f][i>>1&1]),0,1.9,1.9),.3));return g};
const tree=(s=1)=>{const g=grp(cyl(.13,.2,1.3,M(0x7a4a2a),0,.65,0),sph(.8,M(0x5c9a47),0,1.9,0),sph(.6,M(0x6cab52),.45,1.6,.2),sph(.55,M(0x4f8a3e),-.45,1.65,.1),sph(.5,M(0x74b45a),.1,2.5,.1));g.scale.setScalar(s);return g};
O.hs=[];{const g=G0();for(let i=0;i<20;i++){const s=i%2?1:-1,q=house(i);q.rotation.y=-s*PI/2;q.userData={z:floor(i/2)*5.4,x:s*7.3};O.hs.push(q);g.add(q)}for(let i=0;i<14;i++){const s=i%2?1:-1,q=i%4<2?tree(.9+h(i)*.4):grp(cyl(.05,.08,3.4,blk,0,1.7,0),rt(cap(.04,.7,blk,-s*.35,3.4,0),0,0,PI/2),sph(.2,M(0xfff2b0,{e:0xffcf60,ei:.6}),-s*.75,3.3,0));q.userData={z:floor(i/2)*7.7+2.5,x:s*4.3};O.hs.push(q);g.add(q)}
O.dash=[...Array(18)].map((_,i)=>{const d=box(.18,.02,1.4,white,0,.012,0,.005);d.castShadow=false;d.userData={z:i*3,x:0};g.add(d);return d});
O.sun=new T.Mesh(new T.CircleGeometry(5,48),U(0xffe08a,{fog:false}));O.sun.position.set(0,7,-44);
set('street',grp(g,flr(120,120,M(0x8fb563),-.03),flr(6.6,120,M(0x6a6470),0),[-1,1].map(s=>box(1.6,.16,120,M(0xd8cbb2),s*4,.06,0,.03)),O.sun),{bg:0xf7c873,fog:[18,52],hemi:[0xfff0d0,0x8a7a50,.95],key:[0xfff0c8,2.2,-7,10,6],rim:[0xffb870,.7],r:10})}
export const scroll=(d,cz=0)=>{const w=(o,L)=>{let z=(o.userData.z+d)%L;if(z<0)z+=L;o.position.set(o.userData.x,o.position.y,z-L/2+cz)};O.hs.slice(0,20).forEach(o=>w(o,54));O.hs.slice(20).forEach(o=>w(o,53.9));O.dash.forEach(o=>w(o,54))};
/* Post office */
O.shelfE=G0();{const im=new T.InstancedMesh(new T.BoxGeometry(.5,.3,.03),O.env.material,90),m=new T.Matrix4,e=new T.Euler,q=new T.Quaternion;for(let i=0;i<90;i++){m.compose(new T.Vector3(-5.2+(i%15)*.75+h(i)*.1,1.55+floor(i/15)*.62+.17,-3.65+h(i+.2)*.1),q.setFromEuler(e.set(-.15,h(i+.6)*.6-.3,h(i+.3)*.5-.25)),new T.Vector3(1,1,1));im.setMatrixAt(i,m)}O.shelfE.add(im)}
O.door=at(grp(box(1.9,3.4,.12,M(0x2f5d50),.95,1.7,0),sph(.09,gold,1.7,1.7,.12)),4.2,0,-3.5);
set('post',grp(flr(20,16,M(0xffffff,{map:rep(tile('#e8d9b8','#c9563c','#8a6a4a'),9,7)})),wall(20,9,M(0xf0c979),0,4.5,-4),box(12,.12,.7,wood,-.0,1.4,-3.65),[...Array(6)].map((_,i)=>box(11.4,.07,.55,wood,0,1.55+i*.62+.0,-3.65)),[...Array(16)].map((_,i)=>box(.06,3.9,.55,wood,-5.6+i*.75,3.4,-3.65)),O.shelfE,rt(wall(16,9,M(0xe6bd6c),8.2,4.5,2),0,-PI/2),rt(wall(16,9,M(0xe6bd6c),-8.2,4.5,2),0,PI/2),box(3.6,1,.14,M(0xffffff,{map:txt('דואר',{w:640,h:178,f:150,bg:'#c22a20',c:'#fff3d0',bd:'#fff3d0'})}),0,6.2,-3.7),box(2.3,3.7,.3,dk,5.15,1.85,-3.72),O.door,rt(grp(cyl(.55,.55,.3,M(0xc22a20),0,1.6,0),box(1.1,1.6,.9,M(0xc22a20),0,.8,0),box(.7,.08,.05,blk,0,1.3,.46)),0,.4).translateX(-6).translateZ(-1)),{bg:0x3a2417,hemi:[0xfff0d0,0x7a5030,.85],key:[0xfff4d8,2.2,4,10,8],rim:[0xffc070,.6],r:8});
O.counter=reg('counter',grp(box(5,.14,1.1,wood,0,1.0,0),box(4.8,1,.9,M(0xa3572c),0,.5,0)),O);
/* Meadow */
{const gg=new T.PlaneGeometry(70,50,50,36),p=gg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),d=sqrt(x*x+y*y);p.setZ(i,ss(7,16,d)*(1.2*sin(x*.35)+1.2*cos(y*.3+1)+1))}gg.computeVertexNormals();const gr=me(gg,M(0x86b84f,{map:rep(clay,6,5)}),0,0,0,0);gr.rotation.x=-PI/2;
const fl=G0();for(let i=0;i<46;i++){const a=i*2.4,r=3.2+h(i)*8,x=sin(a)*r,z=cos(a)*r;if(z>3&&abs(x)<3)continue;fl.add(cyl(.015,.015,.4,M(0x4f8a3e),x,.2,z,6),sph(.1,M([0xf15bb5,0xffffff,0xf6c945,0xd43a2a][i%4]),x,.42,z,1,.6,1))}
O.hill=grp(me(new T.ConeGeometry(2.1,2.4,28),M(0xa5673a),0,1.1,0),sph(1.95,M(0xa5673a),0,.1,0,1.15,.45,1.1),sph(.42,M(0x2a140c),0,.5,1.55,1,1.15,.5),rt(box(1.3,.5,.08,M(0xffffff,{map:txt('נמלים',{w:320,h:128,f:88,bg:'#f5e6c4',c:'#5e2014',bd:'#5e2014'})}),0,1.75,1.05),-.5));
O.hamm=at(G0(),-3.6,0,-1.2);{const q=new T.PlaneGeometry(3.6,1.1,20,6),v=q.attributes.position;for(let i=0;i<v.count;i++)v.setZ(i,-.75*(1-(v.getX(i)/1.8)**2)+.12*(v.getY(i)/.55)**2*2);q.computeVertexNormals();const c=me(q,M(0xffffff,{d:1,map:cv(128,32,x=>{['#d43a2a','#f6c945','#2a9d8f','#f1e2bf'].forEach((k,i)=>{for(let j=0;j<4;j++){x.fillStyle=k;x.fillRect((j*4+i)*8,0,8,32)}})})}),0,1.75,0);c.rotation.x=-PI/2;O.hamm.add(c,at(tree(1.25),-2.1,0,0),at(tree(1.35),2.1,0,0))}
const sky=[];for(let i=0;i<7;i++)sky.push(grp([0,1,2].map(j=>sph(1+h(i*3+j)*.6,M(0xffffff,{e:0x8899aa,ei:.4}),-15+i*5+j*1.2-1.2,8+h(i)*3+.4*(j==1),-16,1,.65,.5))));
O.mside=grp(at(tree(1.5),7.5,.2,-4),at(tree(1.2),-8.5,.3,-5),at(tree(1.7),4.2,.0,-8),at(tree(1.2),9,.6,1));
set('meadow',grp(gr,fl,O.hill,O.hamm,sky,O.mside),{bg:0x9fd8e8,fog:[20,55],hemi:[0xf4fbff,0x7a9a50,1],key:[0xfff3c8,2.2,5,10,7],rim:[0xffe0a0,.6],r:9})}
/* Bathroom */
set('bath',grp(flr(16,14,M(0xffffff,{map:rep(tile('#f7f2e4','#e58fa0','#b8707e'),8,7)})),wall(16,9,M(0xffffff,{map:rep(tile('#8fd0d2','#9adadb','#e9f7f5'),9,5)}),0,4.5,-3),rt(wall(16,9,M(0xffffff,{map:rep(tile('#8fd0d2','#9adadb','#e9f7f5'),9,5)}),6.5,4.5,2),0,-PI/2),rt(wall(16,9,M(0xffffff,{map:rep(tile('#8fd0d2','#9adadb','#e9f7f5'),9,5)}),-6.5,4.5,2),0,PI/2),box(1.3,.5,.16,gold,-3.4,2.3,-2.95),box(1,.12,.1,blk,-3.4,2.3,-2.86),box(2,2.6,.1,white,3.8,4,-2.95),box(1.7,2.3,.1,M(0xbfe9ff,{e:0x88c8ee,ei:.5}),3.8,4,-2.9),box(1.9,.1,.1,white,3.8,4,-2.84),box(1.1,.6,.06,M(0xffffff,{map:txt('שחייה\nבהתכתבות',{w:384,h:210,f:72,bg:'#fff6dc',c:'#1d5e8a',bd:'#1d5e8a'})}),-3.1,4.3,-2.93)),{bg:0x204a50,hemi:[0xffffff,0x9a7078,1],key:[0xfffaf0,1.9,4,9,8],rim:[0x9ff0ff,.6],r:7});S.bath.g.children.at(-1).scale.set(2.2,2.2,1);
/* Beach */
{O.seaG=new T.PlaneGeometry(60,34,90,50);O.sea=me(O.seaG,new T.MeshPhongMaterial({color:0x2b9fc0,shininess:120,specular:0x2a4a55,transparent:true,opacity:.93}),0,.1,-19);O.sea.rotation.x=-PI/2;const sand=flr(60,24,M(0xf0d79a,{map:rep(clay,5,2)}));sand.position.set(0,0,9);const slope=rt(pln(60,14,M(0xe0c384),0,-1.0,-9.9),-PI/2+.15);
O.tower=at(grp([-1,1].flatMap(a=>[-1,1].map(b=>rt(cap(.09,2.7,white,a*.75,1.4,b*.6),-b*.08,0,a*.08))),box(1.9,.14,1.6,red,0,2.8,0),box(1.9,1,.1,red,0,3.4,-.75),box(2.3,.1,2,M(0xf6c945),0,4.95,0),[-1,1].map(a=>cyl(.05,.05,2.2,white,a*.9,3.9,-.7)),box(1.2,.42,.06,M(0xffffff,{map:txt('מציל',{w:256,h:90,f:76,bg:'#ffffff',c:'#d43a2a'})}),0,4.72,1.02),box(1.1,.07,.5,wood,0,3.4,.55)),4.4,0,-1.5);
O.umb=at(grp(cyl(.05,.05,2.8,white,0,1.4,0),me(new T.ConeGeometry(1.7,.7,16),M(0xffffff,{map:cv(256,16,x=>{for(let i=0;i<8;i++){x.fillStyle=i%2?'#ffffff':'#e4572e';x.fillRect(i*32,0,32,16)}})}),0,2.8,0)),-5,0,1.5);O.umb.rotation.z=.12;
O.sun2=new T.Mesh(new T.CircleGeometry(3.4,40),U(0xfff0b0,{fog:false}));O.sun2.position.set(-9,11,-38);
set('beach',grp(sand,slope,O.sea,O.tower,O.umb,O.sun2),{bg:0x8fdcf0,fog:[25,60],hemi:[0xffffff,0xe0c080,1.05],key:[0xfff6d8,2.2,-5,10,8],rim:[0xffffff,.6],r:9})}
/* Underwater */
{const g=G0();for(let i=0;i<14;i++){const q=G0();for(let j=0;j<6;j++)q.add(sph(.16,M([0x2f8f5b,0x3faa6a,0xd1495b][i%3]),0,j*.36,0,1,1.4,.35));q.position.set((h(i)-.5)*16,0,-2-h(i+.5)*5);q.userData={i};g.add(q)}O.weed=g;O.fish=[...Array(9)].map((_,i)=>{const m=M([0xf3a712,0xe4572e,0xf15bb5][i%3],{s:80});return grp(sph(.28,m,0,0,0,1.4,.9,.5),rt(me(new T.ConeGeometry(.22,.35,4),m,-.48,0,0),0,0,-PI/2),sph(.05,blk,.25,.06,.12))});
const sh=U(0xaef4ff,{add:1,op:.1,fog:false});O.shafts=[...Array(5)].map((_,i)=>{const m=new T.Mesh(new T.CylinderGeometry(.5,1.8,14,16,1,true),sh);m.position.set(-7+i*3.4,6,-4);m.rotation.z=.18;return m});
set('under',grp(flr(50,40,M(0xd9c48a,{map:rep(clay,5,4)})),g,O.fish,O.shafts,sph(.8,M(0x7a8088),-4.6,.3,-1.5,1.4,.8,1),sph(.6,M(0x8a8f97),5,.2,-1,1.3,.8,1)),{bg:0x157a94,fog:[7,24],hemi:[0xb8f4ff,0x2a6a70,.95],key:[0xd8fbff,1.7,2,12,4],rim:[0x60e0ff,.8],r:8})}
/* Doors corridor */
O.drs=[];{const g=G0();for(let i=0;i<5;i++){const x=(i-2)*3.1;const hole=box(1.75,3.15,.2,M(0x140c12),x,1.55,-1.95,.03);const hinge=at(G0(),x-.8,0,-1.8);const d=[0xd43a2a,0xf3a712,0x2a9d8f,0x6b3fa0,0x3a86c8][i];hinge.add(box(1.6,3,.12,M(d,{s:60}),.8,1.5,0,.05),box(1.1,1,.05,M(d),.8,2.15,.07,.04),box(1.1,1,.05,M(d),.8,.85,.07,.04),sph(.09,gold,1.42,1.45,.12));O.drs.push(hinge);g.add(hole,hinge,box(.18,3.35,.35,cream,x-.95,1.65,-1.85),box(.18,3.35,.35,cream,x+.95,1.65,-1.85),box(2.1,.22,.35,cream,x,3.3,-1.85))}
set('doors',grp(g,flr(24,24,M(0xffffff,{map:rep(paper('#7a1f2b','#a33b20','#e9a23b'),10,10)})),wall(24,8,M(0xffffff,{map:rep(paper('#9ab87a','#6f9a5a','#e7e0b0'),12,4)}),0,4,-2),box(24,.5,.1,wood,0,.25,-1.93)),{bg:0x202018,hemi:[0xfff4dd,0x6a4a3a,.95],key:[0xfff2d8,1.9,3,9,9],rim:[0xffc080,.4],r:10})}
/* Planet */
O.pl=G0();{const R=6;O.pl.add(me(new T.SphereGeometry(R,64,48),M(0x86b84f,{map:rep(clay,6,4)}),0,0,0));
const put=(o,a,b,s=1)=>{const g=G0();o.position.y=R-.05;o.scale.setScalar(s);g.add(o);g.rotation.order='XZY';g.rotation.set(a,0,b);O.pl.add(g)};
O.pl.add(rt(tor(R,.75,M(0x6a6470),0,0,0),0,PI/2).translateX(0));O.pl.children[1].scale.set(1.0,1.0,1);
for(let i=0;i<16;i++){const a=i*PI/8;put(house(i),a,(i%2?1:-1)*(.36+.06*h(i)),.42);put(tree(),a+.2,(i%2?-1:1)*(.3),.42);put(tree(),a+.1,(i%2?1:-1)*.72,.6);put(house(i+3),a+.15,(i%2?-1:1)*.68,.5)}
const cl_=G0();for(let i=0;i<12;i++){const a=i*2.4,q=grp([0,1,2].map(j=>sph(.55,M(0xffffff,{e:0x8899aa,ei:.35}),j*.6-.6,.15*(j==1),0,1,.7,.7)));q.position.set((i%2?1:-1)*(3.6+h(i)*2.5),sin(a)*8.3,cos(a)*8.3);q.rotation.x=-a+PI/2;cl_.add(q)}O.clouds=cl_;
const st=G0();for(let i=0;i<90;i++){const m=new T.Mesh(new T.SphereGeometry(.05+h(i)*.09,6,5),U(0xfff6d8,{fog:false}));m.position.set((h(i+.1)-.5)*70,(h(i+.2)-.35)*50,-26-h(i+.3)*8);st.add(m)}O.stars=st;
set('planet',grp(O.pl,cl_,st),{bg:0x1c1a3a,hemi:[0xe8ecff,0x3a3a6a,.8],key:[0xfff0d0,2.3,7,12,8],rim:[0xff9a60,.9],r:10,sc:[0,5,0]})}

/* new game props */
export const mk={
 mailbox:()=>{const g=grp(cyl(.06,.08,1,blk,0,.5,0),box(.75,.6,.95,red,0,1.25,0,.12),rt(cyl(.375,.375,.95,red,0,1.5,0),PI/2),box(.5,.09,.03,blk,0,1.42,.49),box(.05,.4,.05,gold,.42,1.7,.1),box(.05,.16,.3,gold,.42,1.85,.2));bake(g);return g},
 clover:()=>{const m=M(0x3fbf5a,{s:90,sp:0x99ffaa,e:0x1a8a30,ei:.5});const g=grp([0,1,2,3].map(i=>sph(.17,m,.17*cos(i*PI/2+.78),.17*sin(i*PI/2+.78),0,1,1,.4)),cap(.03,.25,m,0,-.35,0));bake(g);return g},
 barrier:()=>{const g=grp(box(1.5,.32,.12,M(0xffffff,{map:cv(128,32,x=>{for(let i=0;i<8;i++){x.fillStyle=i%2?'#ffffff':'#d43a2a';x.fillRect(i*16,0,16,32)}})}),0,.68,0),box(.1,.85,.1,wood,-.6,.42,0),box(.1,.85,.1,wood,.6,.42,0));bake(g);return g},
 van:()=>{const y=M([0xf3a712,0x8a4fc0,0x2a9d8f][floor(Math.random()*3)],{s:80}),g=grp(box(1.55,1.6,2.6,y,0,1.15,0,.2),box(1.3,.6,.1,M(0x22313d,{s:120}),0,1.45,-1.3),box(1.6,.14,.12,chrome,0,.5,-1.32),sph(.12,M(0xff5540,{e:0xff2200,ei:.6}),-.55,.8,-1.3),sph(.12,M(0xff5540,{e:0xff2200,ei:.6}),.55,.8,-1.3),[-1,1].flatMap(a=>[-1,1].map(b=>rt(cyl(.32,.32,.2,blk,a*.72,.32,b*.8),0,0,PI/2))));bake(g);return g},
 crumb:()=>{const g=grp(box(.42,.34,.36,M(0xe0a458),0,0,0,.12),box(.36,.1,.3,M(0xfff1cf),0,.16,0,.04));bake(g);return g},
 mark:()=>{const m=new T.Mesh(new T.RingGeometry(.55,.8,28),new T.MeshBasicMaterial({color:0xff3b20,transparent:true,opacity:.85,depthWrite:false}));m.rotation.x=-PI/2;const g=grp(m);g.userData.m=m;return g},
 glow:()=>{const m=new T.Mesh(new T.RingGeometry(.8,1,32),new T.MeshBasicMaterial({color:0xffe08a,transparent:true,opacity:.8,depthWrite:false}));return grp(m)},
 bubble:()=>grp(new T.Mesh(new T.SphereGeometry(.42,18,14),new T.MeshPhongMaterial({color:0xc8f4ff,transparent:true,opacity:.5,shininess:160,specular:0xffffff}))),
 puffer:()=>{const m=M(0xe4572e,{s:60}),g=grp(sph(.42,m,0,0,0),[...Array(14)].map((_,i)=>{const y=1-i/13*2,r=sqrt(1-y*y),a=i*2.4,c=me(new T.ConeGeometry(.07,.26,6),m);const d=new T.Vector3(cos(a)*r,y,sin(a)*r);c.position.copy(d).multiplyScalar(.48);c.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d);return c}),sph(.12,white,-.3,.12,.24),sph(.05,blk,-.38,.13,.33),sph(.12,white,-.12,.14,.36),sph(.05,blk,-.15,.15,.47));bake(g);return g},
 rail:()=>{const m=new T.Mesh(new T.PlaneGeometry(1.7,15),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.2,depthWrite:false}));m.rotation.x=-PI/2;const g=grp(m);g.userData.m=m;return g},
 duck:()=>{const g=O.ring.clone(true);g.visible=true;return g}, elc:()=>{const g=O.el.clone(true);g.visible=true;return g}, yoN:()=>{const g=O.yo.clone(true);g.visible=true;return g}, yaN:()=>{const g=O.ya.clone(true);g.visible=true;return g}
};
{const dyn=new Set();const f=v=>{if(Array.isArray(v))v.forEach(f);else if(v&&v.isObject3D){dyn.add(v)}};Object.values(O).forEach(f);[...O.weed.children,...O.drs.flatMap(d=>[d])].forEach(o=>dyn.add(o));dyn.forEach(o=>{o.userData._v=o.visible;o.userData.k=1;});
 const all=[...dyn];all.forEach(o=>{if(o.isGroup&&!O.bolts.includes(o)){o.visible=true;bake(o)}});Object.values(S).forEach(s=>{s.g.visible=true;bake(s.g);s.g.visible=false});ants.forEach(a=>{a.root.visible=true;a.hd.traverse(m=>{if(m==a.mo)m.userData.k=1});a.legs.forEach(l=>{bake(l);l.userData.k=1});bake(a.hd,1);bake(a.b,1);a.root.visible=false});all.forEach(o=>o.visible=o.userData._v)}
