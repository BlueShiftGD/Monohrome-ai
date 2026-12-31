"use strict";
const W=1280,H=720;
let TOUCH=matchMedia("(pointer:coarse)").matches||location.search.includes("touch");
const SET_DEF={sens:1,vol:1,sfx:1,mus:1,qual:1,bright:1,fov:70,grain:1,strobe:1,sprintHold:false,sprintTog:false,btnS:1,btnA:1,joyFixed:false,haptic:true,invX:false,smooth:0,fps:83,showFps:false,mono:false,ceil:true,noiseFx:true,monSnd:true,hum:true,keys:{}};
const SET=(()=>{let o={};try{o=JSON.parse(localStorage.getItem("wn_set")||"{}")||{}}catch(e){}const r=Object.assign({},SET_DEF,o);r.keys=Object.assign({},o.keys||{});return r})();
const saveSet=()=>{try{localStorage.setItem("wn_set",JSON.stringify(SET))}catch(e){}};
const Q0=Math.max(0,Math.min(2,SET.qual|0));
const[RW,RH]=(TOUCH?[[176,99],[240,135],[352,198]]:[[240,135],[320,180],[480,270]])[Q0];
let K=Math.tan(Math.PI*SET.fov/360),PROJ=RW/2/K;
const vib=p=>{if(SET.haptic&&navigator.vibrate)try{navigator.vibrate(p)}catch(e){}};
let LUT=new Uint8ClampedArray(256),sprintLatch=false,smDX=0;
const strobeL=t=>{const s=SET.strobe;return Math.sin(t*31)>.1?.95-.2*(1-s):.04+.56*(1-s)};
const FPSMIN=()=>SET.fps===0?0:SET.fps===30?29:SET.fps===60?13:12;
function mouseTurn(dt){if(TOUCH)return 0;const d=cl(mouseDX,-300,300),sg=SET.invX?-1:1;
  if(SET.smooth<=0){smDX=0;return d*sg}
  smDX+=d;const t=smDX*(1-Math.pow(SET.smooth,dt*60));smDX-=t;return t*sg}
const DEFK={use:"KeyE",torch:"KeyF",cracker:"KeyG",item:"KeyQ",cycle:"KeyZ",mark:"KeyM",sprint:"ShiftLeft"};
let REV={},DIS=new Set();
function buildKeys(){REV={};DIS=new Set();for(const a in DEFK){const c=SET.keys[a];if(c&&c!==DEFK[a]){REV[c]=DEFK[a];DIS.add(DEFK[a]);if(a==="sprint")DIS.add("ShiftRight")}}}
const tr=c=>REV[c]||(DIS.has(c)?"x"+c:c);
const MAXM=8,KEYS=5,SZ=41,CN=20,MP=[{sp:3.2,pat:1.6,vt:14,vn:9,hr:6},{sp:3,pat:1.5,vt:12,vn:8,hr:8},{sp:3.5,pat:1.9,vt:16,vn:10,hr:5}],JG=1,JT=5,PATROL=0,CHASE=1,SEARCH=2;
const PASS=v=>v===0||v===3||v===6||v===7;
const IT=(k,max)=>{const o={get n(){return t("item."+k+".n")},get d(){return t("item."+k+".d")}};if(max)o.max=max;return o};
const ITEMS={};["fuse","cracker","adren","stim","shadow","flash","wire"].forEach(k=>ITEMS[k]=IT(k));
const USE=["cracker","adren","stim","shadow","flash","wire"];
const SLOTS=5,TORCH_SEC=90;
const DIFFS=["easy","normal","hard","nightmare"];
const DIFF={
  easy:{
    lives:10,
    safe:true, safeR:4.2,
    marks:true,
    sirenMul:1,
    sniff:null,
    lvl:{ stands:[14,16],
          hides:[20,18],
          doors:[10,10] },
    ai:{
      spd:.80,
      vis:.55,
      hear:.55,
      react:.9,
      lose:1.0,
      linger:[1.5,4],
      searchR:0,
      searchSp:.62,
      direct:3,
      repath:.4,
      lurk:9,
      grace:7,
      idleP:.20, idleT:[2,5],
      wanderP:.40, wanderR:6,
      freezeP:.18,
      dark:1.12
    },
    bash:{ on:false },
    light:{
      first:[2,6],
      gap:[3,10],
      burst:[.5,1.6],
      black:[.4,1.2],
      blackP:1/3,
      at:[75,140],
      len:[100,140],
      back:[1.2,2],
      again:null
    },
    dir:{ gap:[60,90], raidP:.5, shortLen:12 }
  },
  normal:{
    lives:5,
    safe:true, safeR:4.2,
    marks:true,
    sirenMul:1,
    sniff:null,
    lvl:{ stands:[10,11],
          hides:[14,13],
          doors:[5,5] },
    ai:{
      spd:.85,
      vis:.80,
      hear:.80,
      react:0,
      lose:2.0,
      linger:[3,8],
      searchR:0, searchSp:.62,
      direct:4.5, repath:.4,
      lurk:6.5, grace:5,
      idleP:0, idleT:[3,7], wanderP:0, wanderR:6,
      freezeP:.18, dark:1.12
    },
    bash:{ on:true, time:4.2, hits:null, iv:.85, lead:0 },
    light:{ first:[2,6], gap:[3,10], burst:[.5,1.6], black:[.4,1.2], blackP:1/3, at:[75,140], len:[100,140], back:[1.2,2], again:null },
    dir:{ gap:[60,90], raidP:.5, shortLen:12 }
  },
  hard:{
    lives:3,
    safe:true, safeR:4.2,
    marks:true,
    sirenMul:1,
    sniff:null,
    lvl:{ stands:[7,8], hides:[10,9], doors:[5,5] },
    ai:{
      spd:1, vis:1, hear:1,
      react:0, lose:2.5, linger:[3,8],
      searchR:0, searchSp:.62,
      direct:4.5, repath:.4,
      lurk:6.5, grace:5,
      idleP:0, idleT:[3,7], wanderP:0, wanderR:6,
      freezeP:.18, dark:1.12
    },
    bash:{ on:true, time:3.5, hits:null, iv:.85, lead:0 },
    light:{ first:[2,6], gap:[3,10], burst:[.5,1.6], black:[.4,1.2], blackP:1/3, at:[75,140], len:[100,140], back:[1.2,2], again:null },
    dir:{ gap:[60,90], raidP:.5, shortLen:12 }
  },
  nightmare:{
    lives:1,
    safe:false, safeR:4.2,
    marks:false,
    sirenMul:.7,
    sniff:[10,15],
    lvl:{ stands:[7,8], hides:[10,9], doors:[5,5] },
    ai:{
      spd:1.35,
      vis:1.30,
      hear:1.40,
      react:0,
      lose:4.5,
      linger:[6,13],
      searchR:7, searchSp:.8,
      direct:6.5, repath:.2,
      lurk:4.5, grace:3,
      idleP:0, idleT:[3,7], wanderP:0, wanderR:6,
      freezeP:.18, dark:1.12
    },
    bash:{ on:true, time:0, hits:[1,3], iv:.85, lead:.35 },
    light:{
      first:[1,3],
      gap:[1.5,5],
      burst:[1,3],
      black:[1.5,4],
      blackP:.5,
      at:[40,80],
      len:[130,180],
      back:[1.2,2],
      again:[120,180]
    },
    dir:{ gap:[25,45], raidP:.5, shortLen:18 }
  }
};

["bottle","glow","battery","energy","pills","wedge","smoke"].forEach(k=>ITEMS[k]=IT(k));
  ITEMS.lockpick=IT("lockpick",1);ITEMS.detector=IT("detector",1);ITEMS.mirror=IT("mirror",1);
ITEMS.torch=IT("torch");
USE.push("bottle","glow","battery","energy","pills","wedge","smoke","lockpick","detector","mirror");
const LOOT=[["junk",30],["bottle",12],["glow",10],["battery",9],["energy",8],["pills",7],["wedge",6],["smoke",6],
  ["lockpick",5],["detector",4],["mirror",3],
  ["cracker",0],["adren",0],["stim",0],["shadow",0],["flash",0],["wire",0]];
const LOOT_SUM=LOOT.reduce((a,r)=>a+r[1],0);
function lootTable(lv){if(lv&&lv.only)return Object.entries(lv.only);
  if(!lv||!lv.mulP)return LOOT;
  return LOOT.map(([k,w])=>{const m=lv.mulP[k];return[k,m&&w>0&&LOOT_SUM-m*w>0?m*w*(LOOT_SUM-w)/(LOOT_SUM-m*w):w]})}
function rollLoot(cnt,lv){
  const tb=lootTable(lv),sum=tb===LOOT?LOOT_SUM:tb.reduce((a,r)=>a+r[1],0);
  for(let t=0;t<12;t++){let r=R()*sum,k="junk";for(const[n,w]of tb){if((r-=w)<0){k=n;break}}
    const m=ITEMS[k]&&ITEMS[k].max;if(!m||(cnt[k]|0)<m){cnt[k]=(cnt[k]|0)+1;return k}}
  return"junk"}
const PARTS={gear:["part.gear.n","part.gear.d"],fuel:["part.fuel.n","part.fuel.d"]};
const ph=i=>t("ph."+i);
let R=Math.random;const mulberry=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const rnd=(a,b)=>a+R()*(b-a),ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pick=a=>a[Math.floor(R()*a.length)];
const hyp=Math.hypot,mod=(a,b)=>((a%b)+b)%b,D4=[[1,0],[-1,0],[0,1],[0,-1]],cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=ri(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
const cv=document.getElementById("c"),ctx=cv.getContext("2d");cv.width=W;cv.height=H;
const F=(s,b)=>s+"px "+(b?"MonoFontBold":"MonoFont")+",monospace";
function T(s,f,x,y,col,c,a){ctx.font=f;ctx.textAlign=c?"center":"left";ctx.textBaseline=c?"middle":"top";ctx.globalAlpha=a==null?1:a;
  ctx.fillStyle="#000";ctx.fillText(s,x+2,y+2);ctx.fillStyle=col||"#e6e6e6";ctx.fillText(s,x,y);ctx.globalAlpha=1}
const rect=(x,y,w,h)=>({x,y,w,h}),inR=(r,p)=>p[0]>=r.x&&p[0]<r.x+r.w&&p[1]>=r.y&&p[1]<r.y+r.h;
const rc=(cx,cy,w,h)=>rect(Math.floor(cx-w/2),Math.floor(cy-h/2),w,h);
const gr=v=>{v=cl(v|0,0,255);return`rgb(${v},${v},${v})`};
function circ(x,y,r,fill,stroke,lw){ctx.beginPath();ctx.arc(x,y,r-(stroke?lw/2:0),0,7);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.lineWidth=lw;ctx.strokeStyle=stroke;ctx.stroke()}}
function box(r,fill,stroke,lw){ctx.fillStyle=fill;ctx.fillRect(r.x,r.y,r.w,r.h);if(stroke){ctx.lineWidth=lw;ctx.strokeStyle=stroke;ctx.strokeRect(r.x+lw/2,r.y+lw/2,r.w-lw,r.h-lw)}}
function heart(x,y,s,col){const r=s*.28;ctx.fillStyle=col;ctx.beginPath();ctx.arc(x-r,y-r*.6,r,0,7);ctx.arc(x+r,y-r*.6,r,0,7);ctx.fill();
  ctx.beginPath();ctx.moveTo(x-2*r+1,y-r*.2);ctx.lineTo(x+2*r-1,y-r*.2);ctx.lineTo(x,y+s*.55);ctx.fill()}
const ICONS="key code note junk gear fuel fuse cracker adren stim shadow flash wire torch bottle glow battery energy pills wedge smoke lockpick detector mirror".split(" "),ITEMIMG=new Image();
ITEMIMG.src="items.png";
function itemImg(k,x,y,s){const i=ICONS.indexOf(k==="codeA"||k==="codeB"?"code":k&&k.indexOf("note.")===0?"note":k);if(i<0||!ITEMIMG.complete||!ITEMIMG.naturalWidth)return false;
  const c=ITEMIMG.naturalWidth/6;ctx.drawImage(ITEMIMG,(i%6)*c,Math.floor(i/6)*c,c,c,x-s/2,y-s/2,s,s);return true}
function icon(k,x,y,s){if(itemImg(k,x,y,s*1.35))return;const u=s/2;ctx.save();ctx.translate(x,y);ctx.strokeStyle=ctx.fillStyle="#e6e6e6";ctx.lineWidth=2;ctx.lineJoin=ctx.lineCap="round";
  const P=(...a)=>{ctx.beginPath();for(let i=0;i<a.length;i+=2)i?ctx.lineTo(a[i]*u,a[i+1]*u):ctx.moveTo(a[i]*u,a[i+1]*u)};
  switch(k){
    case"bottle":P(-.2,-.2,-.2,.8,.2,.8,.2,-.2,.12,-.35,.12,-.8,-.12,-.8,-.12,-.35,-.2,-.2);ctx.stroke();break;
    case"glow":ctx.rotate(-.7);ctx.globalAlpha=.35;circ(0,0,u*.95,"#fff");ctx.globalAlpha=1;ctx.fillStyle="#fff";ctx.fillRect(-.14*u,-.8*u,.28*u,1.6*u);break;
    case"battery":ctx.strokeRect(-.7*u,-.35*u,1.3*u,.7*u);ctx.fillRect(.6*u,-.15*u,.2*u,.3*u);P(-.4,0,-.1,0);ctx.stroke();break;
    case"energy":ctx.strokeRect(-.35*u,-.7*u,.7*u,1.4*u);P(.1,-.45,-.15,.05,.12,.05,-.1,.5);ctx.stroke();break;
    case"pills":ctx.rotate(-.6);ctx.fillRect(-.7*u,-.28*u,.7*u,.56*u);ctx.strokeRect(-.7*u,-.28*u,1.4*u,.56*u);break;
    case"wedge":P(-.8,.6,.8,.6,.8,.1);ctx.closePath();ctx.fill();break;
    case"smoke":circ(-.4*u,.2*u,.45*u,0,"#e6e6e6",2);circ(.3*u,.1*u,.55*u,0,"#e6e6e6",2);circ(0,-.3*u,.4*u,0,"#e6e6e6",2);break;
    case"lockpick":P(-.7,.7,.4,-.4,.7,-.1);ctx.stroke();break;
    case"detector":circ(0,0,.3*u,"#e6e6e6");for(const[r,a0]of[[.65,-.9],[.95,-.9],[.65,Math.PI-.9]]){ctx.beginPath();ctx.arc(0,0,r*u,a0,a0+1.8);ctx.stroke()}break;
    case"mirror":ctx.beginPath();ctx.ellipse(0,-.2*u,.5*u,.65*u,0,0,7);ctx.stroke();P(0,.45,0,.9);ctx.stroke();break;
    default:ctx.restore();T(ITEMS[k].n[0],F(24,1),x,y,"#e6e6e6",1);return}
  ctx.restore()}

const AC=window.AudioContext||window.webkitAudioContext;let ac;try{ac=new AC()}catch(e){}
const master=ac&&ac.createGain(),sfxB=ac&&ac.createGain(),musB=ac&&ac.createGain();if(ac){sfxB.connect(master);musB.connect(master);master.connect(ac.destination)}
const SND={};
["lamp","running","monster","scream","boiled","locust","scream_boiled","scream_locust","menu_music","sfx_dash","sfx_boom","sfx_open","sfx_step","sfx_mark","sfx_pickup","sfx_door_open","sfx_door_close","sfx_drawer","sfx_trap","sfx_glass","sfx_win","sfx_click","sfx_siren","sfx_lift","sfx_hide","sfx_pulse","m4_click","m4_breath","m4_growl","m4_step","m4_scream","voice_help","voice_alive","voice_cry","final","pa_spawn","pa_cable","pa_gate","pa_lift","b_wheel","b_valve","b_pump","b_lever","b_door","b_step","b_locust_step","b_locust_cry","b_search","b_pickup","b_scare","b_page","b_lamp","b_keys","b_gate","b_crash","b_scrape","f_collapse","f_wind","f_night","f_step","f_page","f_eat","f_stomach","f_wood","f_fire","f_crash","f_black_near","f_pole"].forEach(async n=>{for(const x of[".mp3",".ogg",".wav"])try{
  const r=await fetch(n+x);if(!r.ok)continue;SND[n]=await ac.decodeAudioData(await r.arrayBuffer());return}catch(e){}});
class Ch{
  constructor(){this.src=null;this.l=1;this.r=1}
  busy(){return!!this.src}
  play(buf,lp,l,r){if(!ac)return;this.stop();const s=ac.createBufferSource(),a=ac.createGain(),b=ac.createGain(),m=ac.createChannelMerger(2);
    s.buffer=buf;s.loop=!!lp;s.connect(a);s.connect(b);a.connect(m,0,0);b.connect(m,0,1);m.connect(this===CH.scream?sfxB:musB);
    a.gain.value=l;b.gain.value=r;s.onended=()=>{if(this.src===s)this.src=null};s.start();this.src=s;this.ga=a;this.gb=b}
  stop(){if(this.src){const s=this.src;this.src=null;s.onended=null;try{s.stop();s.disconnect()}catch(e){}}}
  vol(l,r){if(!this.src)return;const t=ac.currentTime;this.ga.gain.setTargetAtTime(l,t,.03);this.gb.gain.setTargetAtTime(r,t,.03)}
}
const CH={lamp:new Ch,scream:new Ch,music:new Ch,final:new Ch};
const unlock=()=>{if(ac&&ac.state==="suspended")ac.resume()};
const angD=(a,b)=>mod(a-b+Math.PI,2*Math.PI)-Math.PI;
const SYN={door_open:"open",door_close:"open",pickup:"open",mark:"open",drawer:"open",trap:"open",glass:"open",click:"open",hide:"step",siren:"boom",lift:"boom"};
const SIRS=[];
function stopSiren(){while(SIRS.length){const s=SIRS.pop();try{s.stop();s.disconnect()}catch(e){}}}
function playPan(buf,v,pan){const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf;g.gain.value=v;s.connect(g);
  if(ac.createStereoPanner){const pn=ac.createStereoPanner();pn.pan.value=cl(pan||0,-1,1);g.connect(pn);pn.connect(sfxB)}else g.connect(sfxB);s.start();return s}
function blip(kind,vol,pan,alt){if(!ac||ac.state!=="running"||!(vol>.01))return;if(kind==="trap"&&vol>=1)vib([120,50,120]);else if(kind==="boom"&&vol>.5)vib(140);if(kind==="siren"&&typeof game!=="undefined"&&game&&game.fin&&game.fin.music)return;
  if(alt&&alt[0]==="-"){if(SND[alt.slice(1)])return;alt=0}const sm=alt&&SND[alt]||SND["sfx_"+kind];if(sm){const s=playPan(sm,Math.min(1.5,vol),pan);if(kind==="siren"){SIRS.push(s);s.onended=()=>{const i=SIRS.indexOf(s);if(i>=0)SIRS.splice(i,1)}}return}kind=SYN[kind]||kind;const dur=kind==="dash"||kind==="boom"?.4:kind==="open"?.12:.09,n=Math.floor(ac.sampleRate*dur),b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<n;i++){const e=1-i/n;d[i]=(Math.random()*2-1)*e*e}
  const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime;s.buffer=b;
  if(kind==="dash"){f.type="bandpass";f.Q.value=1.2;f.frequency.setValueAtTime(500,t);f.frequency.exponentialRampToValueAtTime(3000,t+dur)}else{f.type="lowpass";f.frequency.value=kind==="open"?2600:kind==="boom"?900:380}
  g.gain.value=Math.min(1,vol)*(kind==="dash"?1.4:kind==="open"?1.5:kind==="boom"?3.4:3);s.connect(f);f.connect(g);
  if(ac.createStereoPanner){const pn=ac.createStereoPanner();pn.pan.value=cl(pan||0,-1,1);g.connect(pn);pn.connect(sfxB)}else g.connect(sfxB);s.start(t)}
function playBuf(buf,v){if(!ac||!buf||ac.state!=="running")return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf;g.gain.value=v;s.connect(g);g.connect(sfxB);s.start()}
function loopSnd(ch,n,l,r){if(!SND[n])return;l=cl(l,0,1);r=cl(r,0,1);ch.busy()?ch.vol(l,r):ch.play(SND[n],1,l,r)}

class Level{
  constructor(D,CD,mp){this.D=D||DIFF.hard;this.CD=CD||{};this.mp=!!mp;this.size=SZ;this.gate_floor=0;this.wedge=new Set();this.smokes=[];while(!this.build());}
  maze(){const c=CN,S=SZ,g=Array.from({length:S},()=>Array(S).fill(1));g[1][1]=0;
    const st=[[0,0]],seen=new Set([0]);
    while(st.length){const[cx,cy]=st[st.length-1],nb=[];
      for(const[dx,dy]of D4){const nx=cx+dx,ny=cy+dy;if(nx>=0&&nx<c&&ny>=0&&ny<c&&!seen.has(nx*64+ny))nb.push([nx,ny,dx,dy])}
      if(nb.length){const[nx,ny,dx,dy]=pick(nb);g[cy*2+1+dy][cx*2+1+dx]=0;g[ny*2+1][nx*2+1]=0;seen.add(nx*64+ny);st.push([nx,ny])}else st.pop()}
    for(let rm=0,t=0;rm<16&&t<1500;t++){const x=ri(1,S-2),y=ri(1,S-2);if(g[y][x]===1&&x%2!==y%2){g[y][x]=0;rm++}}
    return g}
  dead(g){const o=[];for(let y=1;y<SZ-1;y+=2)for(let x=1;x<SZ-1;x+=2)if(D4.filter(([dx,dy])=>g[y+dy][x+dx]===0).length===1)o.push([x,y]);return o}
  spread(c,n,ds){c=shuf(c.slice());for(const d of ds){const ch=[];for(const[x,y]of c){if(ch.every(([a,b])=>hyp(x-a,y-b)>=d))ch.push([x,y]);if(ch.length===n)return ch}}return null}
  exitOf(g,sx,sy){for(const[dx,dy]of D4)if(g[sy+dy][sx+dx]===0)return[sx+dx+.5,sy+dy+.5,Math.atan2(dy,dx)];return[sx+.5,sy+.5,0]}
  story(){
    const path=this.path_to([1,1],[Math.floor(this.gate_c[0]),Math.floor(this.gate_c[1])],0);
    if(path.length<12)return;
    const trim=this.D.safe?2:5,cut=path.slice(0,-trim);this.cable=new Set(cut.map(c=>c[0]+":"+c[1]));
    const all=this.floors[0].stands;if(all.length<2)return;
    const m0=Math.floor(cut.length*.33),m1=Math.max(m0+1,Math.ceil(cut.length*.66)),midC=cut.slice(m0,m1),
      dm=n=>Math.min(...midC.map(c=>hyp(n.x-c[0]-.5,n.y-c[1]-.5))),dg=n=>hyp(n.x-this.gate_c[0],n.y-this.gate_c[1]);
    const a=all.reduce((b,n)=>dm(n)<dm(b)?n:b),b=all.filter(n=>n!==a).reduce((q,n)=>dg(n)<dg(q)?n:q);
    const junk=()=>{for(const fl of this.floors)for(const n of fl.stands)for(let j=0;j<2;j++)if(n.drawers[j][0]==="junk")return[n,j];return null};
    const put=(n,j,it)=>{if(n.drawers[j][0]!=="junk"){const d=junk();if(d&&!(d[0]===n&&d[1]===j))d[0].drawers[d[1]]=n.drawers[j]}n.drawers[j]=it};
    put(a,0,["key",""]);put(a,1,["note.c3",""]);put(b,0,["gear","part.gear.d"]);put(b,1,["note.act",""])}
  cap(n,len,base){return n<=base?n:Math.min(n,Math.max(base,len))}
  build(){const S=SZ,SR=this.D.safeR,B=DIFF.hard.lvl,g0=this.maze(),g1=this.maze();g0[1][0]=5;g0[S-2][S-1]=4;
    this.start=[1.5,1.5];this.gate_c=[S-.5,S-1.5];this.start_angle=g0[1][2]===0?0:Math.PI/2;
    const far=(x,y,p,d)=>hyp(x+.5-p[0],y+.5-p[1])>=d;
    const k1=new Set(this.dead(g1).map(c=>c[0]*64+c[1]));
    const opts=this.dead(g0).filter(c=>k1.has(c[0]*64+c[1])&&far(c[0],c[1],this.start,7)&&far(c[0],c[1],this.gate_c,SR+4));
    if(!opts.length)return false;
    const[sx,sy]=pick(opts);this.stairs={x:sx+.5,y:sy+.5};this.stairs_exit=[this.exitOf(g0,sx,sy),this.exitOf(g1,sx,sy)];
    this.floors=[{grid:g0,stands:[],lamps:[]},{grid:g1,stands:[],lamps:[]}];const sc=[sx+.5,sy+.5];
    for(let fi=0;fi<2;fi++){const fl=this.floors[fi];
      let d=this.dead(fl.grid).filter(c=>!(c[0]===sx&&c[1]===sy)&&far(c[0],c[1],sc,3));
      if(fi===0)d=d.filter(c=>far(c[0],c[1],this.start,7)&&far(c[0],c[1],this.gate_c,9));
      const ch=this.spread(d,this.cap(this.D.lvl.stands[fi],d.length,B.stands[fi]),[9,7,5,3,0]);if(!ch)return false;
      fl.stands=ch.map(([x,y])=>({x:x+.5,y:y+.5,drawers:[["junk","junk.0"],["junk","junk.0"]],opened:[false,false]}))}
    this.code=String(ri(0,9999)).padStart(4,"0");this.sc=0;
    const sl=fi=>shuf(this.floors[fi].stands.flatMap(n=>[[n,0],[n,1]])),sa=sl(0),sb=sl(1);
    if(this.CD.noObj){}
    else{const n0=ri(2,3);[...sa.splice(0,n0),...sb.splice(0,KEYS-n0)].forEach(([n,j])=>n.drawers[j]=["key",""]);
      const rest=shuf([...sa,...sb]),pp=[["gear",PARTS.gear[1]],["gear",PARTS.gear[1]],["fuel",PARTS.fuel[1]]];
      if(rest.length<1+pp.length)return false;
      rest[0][0].drawers[rest[0][1]]=["code",this.code];
      pp.forEach((p,k)=>{const e=rest[k+1];e[0].drawers[e[1]]=p})}
    {const jk=shuf(this.floors.flatMap(fl=>fl.stands.flatMap(n=>[[n,0],[n,1]])).filter(([n,j])=>n.drawers[j][0]==="junk")),cnt={};
      jk.forEach(([n,j],i)=>{const k=i===0&&!this.CD.noFuse?"fuse":rollLoot(cnt,this.CD.lvl);if(k!=="junk")n.drawers[j]=[k,"item."+k+".d"]})}
    if(this.CD.torchStand){
      const IMP=["key","code","codeA","codeB","gear","fuel","fuse","torch"],st=this.floors[0].stands.slice().sort((a,b)=>hyp(a.x-this.start[0],a.y-this.start[1])-hyp(b.x-this.start[0],b.y-this.start[1]));
      for(let n=this.mp?4:1,k=3;n>0&&k<=st.length+4;k++){const c=st.slice(0,k).flatMap(s=>[[s,0],[s,1]]).filter(([s,j])=>!IMP.includes(s.drawers[j][0]));if(c.length){const[s,j]=pick(c);s.drawers[j]=["torch","item.torch.d"];n--}}}
    const JUNK=Array.from({length:10},(_,i)=>"junk."+i);
    for(const fl of this.floors)for(const n of fl.stands)for(let j=0;j<2;j++)if(n.drawers[j][0]==="junk")n.drawers[j]=["junk",pick(JUNK)];
    for(let fi=0;fi<2;fi++){const g=this.floors[fi].grid,cand=[];
      for(let y=1;y<S-1;y++)for(let x=1;x<S-1;x++)if(g[y][x]===1&&x%2!==y%2&&far(x,y,sc,2.5)){
        if(fi===0&&!(far(x,y,this.start,5)&&far(x,y,this.gate_c,SR+2.5)))continue;cand.push([x,y])}
      const ex=this.sc===0?[1,2][fi]:0,nc=this.cap(this.D.lvl.hides[fi],cand.length-ex,B.hides[fi]),w=this.spread(cand,nc+ex,[10,8,6,4,0]);if(!w)return false;w.forEach(([x,y],i)=>g[y][x]=i<nc?2:8)}
    this.easter=null;{const ec=[];
      for(let fi=0;fi<2;fi++){const fl=this.floors[fi],g=fl.grid;
        for(const[x,y]of this.dead(g)){
          if(x===sx&&y===sy)continue;
          if(fl.stands.some(n=>Math.floor(n.x)===x&&Math.floor(n.y)===y))continue;
          if(fi===0&&!(far(x,y,this.start,7)&&far(x,y,this.gate_c,9)))continue;
          const op=D4.find(([dx,dy])=>g[y+dy][x+dx]===0),walls=D4.filter(([dx,dy])=>g[y+dy][x+dx]===1);
          if(op&&walls.length)ec.push([fi,x,y,op,walls])}}
      if(ec.length){const[fi,x,y,op,walls]=pick(ec),g=this.floors[fi].grid,bk=[-op[0],-op[1]],wl=g[y+bk[1]][x+bk[0]]===1?bk:pick(walls);
        this.easter={f:fi,mx:x+wl[0],my:y+wl[1],cx:x,cy:y}}}
    for(const fl of this.floors)for(let y=1;y<S-1;y+=2)for(let x=1;x<S-1;x+=2)
      if(R()<.38||(x===1&&y===1)||(x===S-2&&y===S-2))fl.lamps.push([x+.5,y+.5]);
    this.cells=[];for(let y=1;y<S-1;y+=2)for(let x=1;x<S-1;x+=2)this.cells.push([x,y]);
    this.lift=[.5,1.5];this.doors=[[],[]];this.pon=new Set();
    for(let fi=0;fi<2;fi++){const g=this.floors[fi].grid,cd=[];
      for(let y=1;y<S-1;y++)for(let x=1;x<S-1;x++)if(g[y][x]===0&&x%2!==y%2&&far(x,y,sc,3)&&far(x,y,this.start,4)&&(fi||far(x,y,this.gate_c,SR+3)))cd.push([x,y]);
      const d=this.spread(cd,this.cap(this.D.lvl.doors[fi],cd.length,B.doors[fi]),[8,6,4,0]);if(!d)return false;d.forEach(([x,y])=>{g[y][x]=6;this.doors[fi].push([x,y])})}
    for(let fi=0;fi<2;fi++){const fl=this.floors[fi],g=fl.grid,cd=[];
      for(const[x,y]of this.cells)if(g[y][x]===0&&far(x,y,sc,3)&&far(x,y,this.start,5)&&(fi||far(x,y,this.gate_c,SR+3))&&!fl.stands.some(n=>hyp(n.x-x-.5,n.y-y-.5)<1.5))cd.push([x,y]);
      const hz=this.spread(cd,8,[7,5,3,0]);if(!hz)return false;fl.haz=hz.map(([x,y],i)=>({x:x+.5,y:y+.5,t:i<2?"b":"g",cd:0,sprung:false}))}
    {const st=this.start,dd=c=>hyp(c[0]+.5-st[0],c[1]+.5-st[1]),cs=this.cells.slice().sort((a,b)=>dd(a)-dd(b)),n0=cs.find(c=>dd(c)>=1)||cs[0],K=["spawn","cable","gate","lift"];
      this.pa=[n0,...shuf(cs.filter(c=>c!==n0)).slice(0,7)].map((c,i)=>({x:c[0]+.5,y:c[1]+.5,f:0,key:"pa."+K[i%4],once:false}))}
    this.story();return true}
  in_safe(x,y,f){return this.D.safe&&f===0&&hyp(x-this.gate_c[0],y-this.gate_c[1])<this.D.safeR}
  pass(v){return PASS(v)&&(v!==3||this.D.bash.on)}
  solid(x,y,f){const ix=Math.floor(x),iy=Math.floor(y);if(ix<0||iy<0||ix>=SZ||iy>=SZ)return true;{const v=this.floors[f].grid[iy][ix];return!(v===0||v===6||v===7)}}
  los(x0,y0,x1,y1,f){const n=Math.max(1,Math.floor(hyp(x1-x0,y1-y0)/.2));for(let i=1;i<n;i++){const t=i/n;if(this.solid(x0+(x1-x0)*t,y0+(y1-y0)*t,f))return false}return true}
  smoked(x0,y0,x1,y1,f){for(const s of this.smokes){if(s.f!==f)continue;const dx=x1-x0,dy=y1-y0,l2=dx*dx+dy*dy,t=l2?cl(((s.x-x0)*dx+(s.y-y0)*dy)/l2,0,1):0;
      if(hyp(x0+dx*t-s.x,y0+dy*t-s.y)<1.6)return true}return false}
  losM(x0,y0,x1,y1,f){return this.los(x0,y0,x1,y1,f)&&!this.smoked(x0,y0,x1,y1,f)}
  walls_between(x0,y0,x1,y1,f){const n=Math.max(1,Math.floor(hyp(x1-x0,y1-y0)/.2));let prev=this.solid(x0,y0,f),c=0;
    for(let i=1;i<=n;i++){const t=i/n,cur=this.solid(x0+(x1-x0)*t,y0+(y1-y0)*t,f);if(cur&&!prev)c++;prev=cur}return c}
  path_to(s,goal,f){const g=this.floors[f].grid,key=c=>c[0]*64+c[1],prev=new Map([[key(s),null]]),q=[s];let best=s,bd=(s[0]-goal[0])**2+(s[1]-goal[1])**2;
    for(let h=0;h<q.length;h++){const cur=q[h],d=(cur[0]-goal[0])**2+(cur[1]-goal[1])**2;if(d<bd){best=cur;bd=d;if(!d)break}
      for(const[dx,dy]of D4){const n=[cur[0]+dx,cur[1]+dy];if(prev.has(key(n)))continue;const row=g[n[1]];if(!row||!this.pass(row[n[0]]))continue;
        if(this.in_safe(n[0]+.5,n[1]+.5,f))continue;prev.set(key(n),cur);q.push(n)}}
    const p=[];let c=best;while(c&&!(c[0]===s[0]&&c[1]===s[1])){p.push(c);c=prev.get(key(c))}return p.reverse()}
  far_cell(from,min,f){const s=[Math.floor(from[0]),Math.floor(from[1])],g=this.floors[f].grid,dist=new Map([[s[0]*64+s[1],0]]),q=[s];
    for(let h=0;h<q.length;h++){const c=q[h],dc=dist.get(c[0]*64+c[1]);for(const[dx,dy]of D4){const n=[c[0]+dx,c[1]+dy],k=n[0]*64+n[1];
      if(!dist.has(k)&&this.pass(g[n[1]][n[0]])){dist.set(k,dc+1);q.push(n)}}}
    const ok=c=>c[0]%2===1&&c[1]%2===1&&!this.in_safe(c[0]+.5,c[1]+.5,f),all=[...dist].map(([k,d])=>[[Math.floor(k/64),k%64],d]);
    let o=all.filter(([c,d])=>d>=min&&ok(c));if(!o.length)o=all.filter(([c])=>ok(c));const c=pick(o)[0];return[c[0]+.5,c[1]+.5]}
}

function makeFinalLevel(D){const S=SZ,g=Array.from({length:S},()=>Array(S).fill(1)),Lf=Object.create(Level.prototype),lamps=[],op=[];
  for(let y=19;y<=21;y++)for(let x=1;x<=39;x++)g[y][x]=x===3?1:0;
  g[20][3]=3;
  for(let x=6;x<=39;x++){const k=(x-6)%FIN.P;
    if(k%2===0){g[18][x]=3;g[22][x]=3}
    if(FIN.openN.includes(k)){g[18][x]=6;g[17][x]=0;op.push([x,18])}
    if(FIN.openS.includes(k)){g[22][x]=6;g[23][x]=0;op.push([x,22])}
    if(k%4===0)lamps.push([x+.5,20.5])}
  Object.assign(Lf,{D:D||DIFF.hard,CD:{},mp:false,size:S,gate_floor:0,wedge:new Set(),smokes:[],start:[FIN.px0,20.5],start_angle:0,gate_c:[-99,-99],
    stairs:{x:-60,y:-60},stairs_exit:[[-60,-60,0],[-60,-60,0]],lift:[-99,-99],pon:new Set(),easter:null,code:"0000",sc:0,cells:[],
    floors:[{grid:g,stands:[],lamps,haz:[]},{grid:g.map(r=>r.slice()),stands:[],lamps:[],haz:[]}],doors:[op,[]]});
  return Lf}
function makeLiftLevel(D){const S=SZ,g=Array.from({length:S},()=>Array(S).fill(1)),Lf=Object.create(Level.prototype);
  for(let y=19;y<=20;y++)for(let x=19;x<=20;x++)g[y][x]=0;
  g[18][19]=g[18][20]=3;g[19][18]=8;
  Object.assign(Lf,{D:D||DIFF.hard,CD:{},mp:false,size:S,gate_floor:0,wedge:new Set(),smokes:[],start:[19.4,19.8],start_angle:0,gate_c:[-99,-99],
    stairs:{x:-60,y:-60},stairs_exit:[[-60,-60,0],[-60,-60,0]],lift:[-99,-99],pon:new Set(),easter:null,code:"0000",sc:0,cells:[],crack:{x:20,y:20},cabin:true,hgt:.9,
    items:[{k:"gun",x:20,y:20.75}],
    floors:[{grid:g,stands:[],lamps:[[20,20]],haz:[]},{grid:g.map(r=>r.slice()),stands:[],lamps:[],haz:[]}],doors:[[],[]]});
  return Lf}
// ---------- акт 3: бункер, хаб ----------
const BK={door:[[19,14],[20,14],[21,14]],panel:[23,14],sock:[10,17],lift:[[36,26],[36,27]],hides:[[14,15],[36,15],[16,32],[34,32]],
  wings:[{id:"store",x:14,y:23,fx:15.02,fy:23.5},{id:"pipes",x:21,y:32,fx:21.5,fy:31.98},{id:"living",x:29,y:32,fx:29.5,fy:31.98},{id:"lab",x:36,y:18,fx:35.98,fy:18.5}],
  pillars:[[19,19],[25,19],[31,19],[22,23],[28,23],[19,27],[25,27],[31,27]],
  dim:[[20.5,15.5],[15.5,18.5]],full:[[20.5,15.5],[15.5,21.5],[21.5,21.5],[28.5,18.5],[34.5,21.5],[21.5,29.5],[30.5,28.5],[12.5,17.5],[34.5,29.5]],bad:[26.5,25.5]};
function makeBunkerLevel(D){const S=SZ,g=Array.from({length:S},()=>Array(S).fill(1)),Lf=Object.create(Level.prototype);
  const room=(x0,y0,w,h)=>{for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++)g[y][x]=0},set=([x,y],v)=>{g[y][x]=v};
  room(15,15,21,17);room(11,16,3,4);g[16][14]=0;for(const[x,y]of BK.pillars)g[y][x]=1;
  BK.door.forEach(c=>set(c,4));set(BK.panel,8);set(BK.sock,8);BK.lift.forEach(c=>set(c,5));BK.hides.forEach(c=>set(c,2));BK.wings.forEach(w=>set([w.x,w.y],3));
  const cable=new Set();for(let x=15;x<=23;x++)cable.add(x+":15");for(const c of["15:16","14:16","13:16","12:16","11:16","11:17"])cable.add(c);
  Object.assign(Lf,{bunker:true,D:D||DIFF.hard,CD:{},mp:false,size:S,gate_floor:0,wedge:new Set(),smokes:[],start:[34.5,26.5],start_angle:Math.PI,gate_c:[-99,-99],
    stairs:{x:-60,y:-60},stairs_exit:[[-60,-60,0],[-60,-60,0]],lift:[-99,-99],pon:new Set(),easter:null,code:"0000",sc:0,cells:[],cable,jerk:0,far:10,
    items:[{k:"psu",x:35.5,y:31.5}],
    floors:[{grid:g,stands:[],lamps:BK.dim,haz:[]},{grid:g.map(r=>r.slice()),stands:[],lamps:[],haz:[]}],doors:[[],[]]});
  return Lf}
// ---------- акт 3: трубы ----------
const PMAP=[
"########8########",
"#8....L#.......8#",
"#.###.##.###.##.#",
"#.#...........#.#",
"#.#.##.###.##.#.#",
"L...#...#...#...L",
"#.#.##.#.#.##.#.#",
"#.#....#.#....#.#",
"#.####.....####.#",
"#......#.#......#",
"#.##.###L###.##.#",
"#....#..8..#....#",
"####.#.###.#.####",
"#...............#",
"########D########"];
const PIPE={need:7,burst:1.6,roam:1.05,hunt:2.45,rage:2.9};
function makePipesLevel(D){const S=SZ,O=12,g=Array.from({length:S},()=>Array(S).fill(1)),Lf=Object.create(Level.prototype),cells=[],front={},valves={},fmap=new Uint8Array(S*S);
  let pump=null,door=null,vi=0;
  PMAP.forEach((row,j)=>[...row].forEach((ch,i)=>{const x=O+i,y=O+j;g[y][x]=ch==="."?0:ch==="L"?2:ch==="D"?3:ch==="8"?8:1;
    if(ch===".")cells.push([x,y]);if(ch==="8"){if(j===0)pump=[x,y];else valves[x+":"+y]=vi++}if(ch==="D")door=[x,y];
    const h=(i*5+j*11+i*j)%13;fmap[y*S+x]=h===2?2:h===7?1:3}));
  for(const k in g)for(let x=0;x<S;x++)if(g[k][x]===2){const y=+k;for(const[dx,dy]of D4)if(g[y+dy][x+dx]===0){front[x+":"+y]=[dx,dy];break}}
  const at=(i,j)=>[O+i+.5,O+j+.5];
  Object.assign(Lf,{bunker:true,pipes:true,D:D||DIFF.hard,CD:{},mp:false,size:S,gate_floor:0,wedge:new Set(),smokes:[],start:[door[0]+.5,door[1]-.5],start_angle:Math.PI,gate_c:[-99,-99],
    stairs:{x:-60,y:-60},stairs_exit:[[-60,-60,0],[-60,-60,0]],lift:[-99,-99],pon:new Set(),easter:null,code:"0000",sc:0,cells,cable:new Set(),jerk:0,far:9,front,valves,pump,door,fmap,
    lampPos:[at(8,13),at(3,9),at(13,9),at(8,3),at(1,3),at(15,7),at(8,8)],
    jets:[{p:at(3,13),o:0},{p:at(12,3),o:2},{p:at(2,5),o:4},{p:at(13,8),o:1}],
    items:[],floors:[{grid:g,stands:[],lamps:[],haz:[]},{grid:g.map(r=>r.slice()),stands:[],lamps:[],haz:[]}],doors:[[],[]]});
  for(const j of Lf.jets){j.it={k:"steam0",x:j.p[0],y:j.p[1],on:false};}
  return Lf}
const PIPES={
  held(g){return keys.has("KeyE")||(TOUCH&&Object.values(g.touch.bf).includes("e"))},
  far(g,min){const p=g.player,L=g.level,c=L.cells.filter(c=>hyp(c[0]+.5-p.x,c[1]+.5-p.y)>=min);return pick(c.length?c:L.cells)},
  update(g,dt){const p=g.player,L=g.level,b=g.bk,it=g.interact,held=this.held(g);if(!b.mon)return;
    MIC.update(dt);
    let working=false;
    if(it&&held&&it.k==="bk.valve"&&b.valves[it.i]<PIPE.need){working=true;b.valves[it.i]=Math.min(PIPE.need,b.valves[it.i]+dt);g.hold=2*b.valves[it.i]/PIPE.need;
      if(b.valves[it.i]>=PIPE.need){blip("boom",.5,0,"b_valve");g.notify(t("bk.n.valve"),2.5);L.pon.add("v"+it.i);g.hold=0}}
    else if(it&&held&&it.k==="bk.pump"&&!b.pressure&&b.valves.every(v=>v>=PIPE.need)){working=true;b.pumpT+=dt;g.hold=b.pumpT/2;
      if(b.pumpT>=4){b.pressure=true;g.hold=0;L.jerk=1.5;blip("boom",.9,0,"b_pump");blip("lift",1,0,"-b_pump");vib([200,80,200,80,400]);g.notify(t("bk.n.pressure"),4);MOB.spawn(g);b.grace=2.5;b.ping=2.5}}
    else g.hold=0;
    if(working){const was=b.work;b.work+=dt;b.creak-=dt;if(b.creak<=0){b.creak=.45;blip("drawer",.45,0,it.k==="bk.pump"?"b_pump":"b_valve")}
      if(Math.floor(b.work/PIPE.burst)>Math.floor(was/PIPE.burst))MOB.hear(g,p.x,p.y);
      const near=b.work%PIPE.burst>PIPE.burst*.45;if(near&&!b.scrape&&SND.b_scrape&&ac.state==="running")b.scrape=playPan(SND.b_scrape,.9,0);else if(!near)b.scrape=null}
    else b.work=Math.max(0,Math.min(b.work,PIPE.burst*.99)-dt*1.3);
    if(!working&&b.scrape){try{b.scrape.stop()}catch(e){}b.scrape=null}
    for(const j of L.jets){const q=(g.t+j.o)%6,on=q<3,d=hyp(p.x-j.p[0],p.y-j.p[1]);j.it.on=on;j.it.k="steam"+(Math.floor(g.t*9)&1);
      if(on&&!j.was&&SET.monSnd)g.snd3d("open",j.p[0],j.p[1],0,7,.35);j.was=on;
      if(on&&d<.6&&!p.crouch&&!p.hidden){if(!j.hit){j.hit=true;blip("boom",.35,0);g.shake=.3;MOB.hear(g,p.x,p.y)}}else j.hit=false}
    MOB.update(g,dt);if(g.mode!=="play")return;
    L.items=L.items.concat(L.jets.filter(j=>j.it.on).map(j=>j.it))},
  look(g){const p=g.player,L=g.level,b=g.bk,[dist,v,,,mx,my]=g.cast(p.x,p.y,Math.cos(p.angle),Math.sin(p.angle));if(dist>=1.6)return null;
    if(v===2)return{k:"hide",o:[mx,my]};
    if(v===3)return{k:"bk.back",tip:"bk.tip.back"};
    if(v===8){const i=L.valves[mx+":"+my];if(i!==undefined)return{k:"bk.valve",i,tip:b.valves[i]>=PIPE.need?"bk.tip.done":"bk.tip.valve"};
      return{k:"bk.pump",tip:b.pressure?"bk.tip.done":b.valves.every(q=>q>=PIPE.need)?"bk.tip.pump":"bk.tip.look"}}
    return null},
  use(g,it){const b=g.bk;
    if(it.k==="bk.back")g.bk_leave_pipes();
    else if(it.k==="bk.pump"){if(!b.pressure&&!b.valves.every(q=>q>=PIPE.need))g.notify(t("bk.n.pumpneed"),3)}
    else if(it.k!=="bk.valve")return false;
    return true}};
// ---------- акт 3: жилой блок и склад ----------
const ROOMS={
  living:{map:[
    "#######8#######",
    "#S...........S#",
    "#.##.##.##.##.#",
    "#S#...#.#...#S#",
    "L.#.#.....#.#.L",
    "#...#.###.#...#",
    "#S#...#S....#S#",
    "#.##.##.##.##.#",
    "#S...........S#",
    "#######D#######"],far:8,lamps:[[7,1],[2,4],[12,4],[7,8]]},
  lab:{map:[
    "#######8#######",
    "#.............#",
    "#.###.###.###.#",
    "#.#...#.#...#.#",
    "#.#L..#.#..L#.#",
    "#.#.#.....#.#.#",
    "#...#.###.#...#",
    "#.#...#.#...#.#",
    "#.###.....###.#",
    "#......#......#",
    "#.##.#.#.#.##.#",
    "#....#...#....#",
    "#######D#######"],far:9,lamps:[[7,11],[7,5],[7,1]]},
  store:{map:[
    "########8########",
    "#...............#",
    "#.###.##.##.###.#",
    "#.#L..#...#..L#.#",
    "#.#.###.#.###.#.#",
    "#...#.......#...#",
    "#.#.#.##.##.#.#.#",
    "#.#...#...#...#.#",
    "#.###.#.#.#.###.#",
    "L.......#.......L",
    "#.##.##...##.##.#",
    "#...............#",
    "########D########"],far:10,lamps:[[8,11],[2,7],[14,7],[8,5],[8,1]]}};
function makeRoom(id,D){const M=ROOMS[id],S=SZ,O=12,g=Array.from({length:S},()=>Array(S).fill(1)),Lf=Object.create(Level.prototype),cells=[],front={},fmap=new Uint8Array(S*S),stands=[];
  let door=null,goal=null;
  M.map.forEach((row,j)=>[...row].forEach((ch,i)=>{const x=O+i,y=O+j;g[y][x]=ch==="."||ch==="S"?0:ch==="L"?2:ch==="D"?3:ch==="8"?8:1;
    if(ch===".")cells.push([x,y]);if(ch==="8")goal=[x,y];if(ch==="D")door=[x,y];if(ch==="S")stands.push({x:x+.5,y:y+.5,drawers:[["junk","junk.0"],["junk","junk.0"]],opened:[false,false]});
    fmap[y*S+x]=id==="store"?((i*5+j*11)%13===2?2:3):((i*7+j*5)%11===3?1:0)}));
  for(let y=0;y<S;y++)for(let x=0;x<S;x++)if(g[y][x]===2)for(const[dx,dy]of D4)if(g[y+dy][x+dx]===0){front[x+":"+y]=[dx,dy];break}
  Object.assign(Lf,{bunker:true,room:true,kind:id,D:D||DIFF.hard,CD:{},mp:false,size:S,gate_floor:0,wedge:new Set(),smokes:[],start:[door[0]+.5,door[1]-.5],start_angle:-Math.PI/2,gate_c:[-99,-99],
    stairs:{x:-60,y:-60},stairs_exit:[[-60,-60,0],[-60,-60,0]],lift:[-99,-99],pon:new Set(),easter:null,code:"0000",sc:0,cells,cable:new Set(),jerk:0,far:M.far,front,goal,door,fmap,
    lampPos:M.lamps.map(([i,j])=>[O+i+.5,O+j+.5]),items:[],floors:[{grid:g,stands,lamps:[],haz:[]},{grid:g.map(r=>r.slice()),stands:[],lamps:[],haz:[]}],doors:[[],[]]});
  return Lf}

// звуки монстра: файлы m4_*.mp3 / voice_*.mp3, если файла нет — тихая синтетика
function m4Play(name,vol,pan,rate){if(!ac||vol<=.01)return 0;let b=typeof name==="string"?SND[name]:name;const voice=typeof name!=="string"||name.indexOf("voice_")===0;
  if(!voice&&!SET.monSnd)return 0;
  if(!b){const d=name==="m4_click"?.5:1.1,n=Math.floor(ac.sampleRate*d);b=ac.createBuffer(1,n,ac.sampleRate);const a=b.getChannelData(0);let q=0;
    for(let i=0;i<n;i++){const t=i/ac.sampleRate,env=Math.sin(Math.PI*i/n);q+=((Math.random()*2-1)-q)*.08;a[i]=name==="m4_click"?((t*14)%1<.05?(Math.random()*2-1):0):env*(q*2+((t*(name==="m4_growl"?55:80))%1-.5)*.6)}}
  const src=ac.createBufferSource(),g=ac.createGain(),P=ac.createStereoPanner?ac.createStereoPanner():null;src.buffer=b;src.playbackRate.value=rate||1;g.gain.value=Math.min(1.4,vol);
  src.connect(g);if(P){P.pan.value=cl(pan||0,-1,1);g.connect(P);P.connect(sfxB)}else g.connect(sfxB);src.start();
  if(voice||name==="m4_growl")MIC.mute=Math.max(MIC.mute,ac.currentTime+Math.min(1.8,b.duration/(rate||1))*(vol>.12?1:.3)+.2);return b.duration}

// микрофон: только громкость и короткие обрывки в памяти вкладки, никуда не отправляется
const MIC={on:false,stream:null,an:null,src:null,data:null,floor:.01,level:0,power:0,over:0,mute:0,rec:null,recT:0,quiet:0,clips:[],cal:0,sum:0,n:0,gen:0,
  async start(){this.stop();const gen=this.gen;if(!ac||!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return false;
    try{const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:false,autoGainControl:false}});
      if(gen!==this.gen){st.getTracks().forEach(t=>t.stop());return false}
      if(ac.state!=="running")ac.resume();this.stream=st;this.src=ac.createMediaStreamSource(st);this.an=ac.createAnalyser();this.an.fftSize=1024;this.src.connect(this.an);this.data=new Float32Array(1024);
      Object.assign(this,{on:true,cal:3,sum:0,n:0,level:0,power:0,over:0,quiet:0,mute:0});return true}catch(e){return false}},
  rms(){this.an.getFloatTimeDomainData(this.data);let q=0;for(const v of this.data)q+=v*v;return Math.sqrt(q/this.data.length)},
  update(dt){if(!this.on)return;const r=this.rms();
    if(this.cal>0){this.cal-=dt;this.sum+=r;this.n++;if(this.cal<=0)this.floor=cl(this.sum/Math.max(1,this.n),.004,.05);return}
    const deaf=ac.currentTime<this.mute,th=Math.max(this.floor*2.6,.018);this.level=deaf?0:r;
    this.over=!deaf&&r>th?this.over+dt:0;this.power=this.over>.1?cl((r-th)/.12,.05,1):0;
    if(!this.rec&&this.over>.15&&window.MediaRecorder)this.record();
    if(this.rec){this.recT+=dt;this.quiet=this.power>0?0:this.quiet+dt;if(this.recT>2.8||this.quiet>.6||deaf){const rc=this.rec;this.rec=null;if(this.recT<.6)rc.drop=true;try{rc.stop()}catch(e){}}}},
  record(){try{const rc=new MediaRecorder(this.stream),parts=[],gen=this.gen;rc.ondataavailable=e=>parts.push(e.data);
      rc.onstop=async()=>{if(rc.drop||gen!==this.gen)return;try{const buf=await ac.decodeAudioData(await new Blob(parts).arrayBuffer());if(gen===this.gen){this.clips.push(buf);if(this.clips.length>3)this.clips.shift()}}catch(e){}};
      rc.start();this.rec=rc;this.recT=0;this.quiet=0}catch(e){}},
  stop(){this.gen++;if(this.rec){this.rec.drop=true;try{this.rec.stop()}catch(e){}this.rec=null}if(this.stream)this.stream.getTracks().forEach(t=>t.stop());if(this.src)try{this.src.disconnect()}catch(e){}
    this.stream=this.src=this.an=null;this.on=false;this.clips=[];this.level=this.power=this.over=0}};

function micAsk(g){g.mode="mic";g.grab(false);
  const d=document.createElement("div");d.id="wn-mic";d.style.cssText="position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.92);font-family:monospace;color:#e6e0d4;text-align:center;padding:16px";
  const box_=document.createElement("div");box_.style.cssText="max-width:520px;max-height:100%;overflow:auto";
  const el=(tag,txt,css)=>{const e=document.createElement(tag);e.textContent=txt;e.style.cssText=css;box_.appendChild(e);return e};
  el("h2",t("bk.mic.title"),"color:#ff5a48;margin:0 0 14px");el("p",t("bk.mic.body"),"white-space:pre-line;line-height:1.5;font-size:15px");
  const bc="display:block;width:100%;margin:10px 0 0;padding:13px;font:bold 16px monospace;border:2px solid #a52a20;background:#1a0b09;color:#fff;cursor:pointer";
  const yes=el("button",t("bk.mic.yes"),bc),no=el("button",t("bk.mic.no"),bc+";border-color:#555;background:#111;color:#bbb");
  d.appendChild(box_);document.body.appendChild(d);g.micbox=d;
  const done=()=>{if(g.micbox!==d)return;d.remove();g.micbox=null;if(g.mode!=="mic")return;g.mode="play";keys.clear();MOB.spawn(g);g.grab(true);if(!g.bk.noted){g.bk.noted=true;g.readNote("bk.note.pipes")}};
  yes.onclick=async()=>{yes.disabled=no.disabled=true;yes.textContent=t("bk.mic.wait");const ok=await MIC.start();if(g.micbox!==d){MIC.stop();return}
    if(!ok){yes.textContent=t("bk.mic.fail");setTimeout(done,1800);return}yes.textContent=t("bk.mic.quiet");const cal=setInterval(()=>{if(g.micbox!==d||!MIC.on||MIC.cal<=0){clearInterval(cal);done();return}MIC.update(.1)},100)};
  no.onclick=done}

const MOB={
  spawn(g){const c=PIPES.far(g,8);g.bk.mon={x:c[0]+.5,y:c[1]+.5,path:[],goal:null,state:"roam",wait:0,step:0,anim:0,repath:0,click:2,breath:1};g.bk.grace=5;g.bk.lure=rnd(8,13);g.bk.echo=rnd(20,35);g.bk.heard=0;g.bk.growl=0},
  snd(g,name,x,y,range,gain,rate){const p=g.player,dx=x-p.x,dy=y-p.y,d=Math.max(.01,hyp(dx,dy)),v=Math.pow(Math.max(0,1-d/range),1.3)*gain*(g.level.walls_between(p.x,p.y,x,y,0)?.6:1);
    return m4Play(name,v,(-dx*Math.sin(p.angle)+dy*Math.cos(p.angle))/d,rate)},
  hear(g,x,y){const m=g.bk.mon,fresh=m.state!=="hunt";m.state="hunt";m.goal=[Math.floor(x),Math.floor(y)];m.path=[];m.repath=0;m.wait=0;if(fresh&&g.bk.heard<=0){g.bk.heard=5;g.bk.growl=1.1}},
  update(g,dt){const p=g.player,L=g.level,b=g.bk,m=b.mon,rage=b.pressure;
    if(b.growl>0){b.growl-=dt;if(b.growl<=0)this.snd(g,"m4_growl",m.x,m.y,24,1.2)}b.grace=Math.max(0,b.grace-dt);b.heard=Math.max(0,b.heard-dt);
    if(rage){b.ping-=dt;if(b.ping<=0&&!p.hidden){b.ping=3.2;this.hear(g,p.x,p.y)}}
    const dist=hyp(m.x-p.x,m.y-p.y);
    if(MIC.power>0){const r=4+MIC.power*14;if(dist<r)this.hear(g,p.x,p.y)}
    if(!p.hidden&&p.moving){const r=p.noise>.8?10:p.noise>.4?4:p.noise>.2?2.5:1;if(dist<r)this.hear(g,p.x,p.y)}
    b.lure-=dt;if(b.lure<=0){b.lure=rnd(13,22);if(m.state==="roam"){const v=pick(["voice_help","voice_alive","voice_cry"]),far=PIPES.far(g,4),own=Math.random()<.5;
      this.snd(g,v,own?m.x:far[0]+.5,own?m.y:far[1]+.5,26,1.1,rnd(.9,1))}}
    b.echo-=dt;if(b.echo<=0){if(MIC.clips.length){b.echo=rnd(30,60);const c=MIC.clips.splice(ri(0,MIC.clips.length-1),1)[0],w=PIPES.far(g,3);this.snd(g,c,w[0]+.5,w[1]+.5,26,1.6,rnd(.86,.94))}else b.echo=6}
    if(m.wait>0){m.wait-=dt;if(m.wait<=0){m.state="roam";m.goal=null}}
    else{const sp=rage?PIPE.rage:m.state==="hunt"?PIPE.hunt:PIPE.roam;
      if(!m.goal){const close=L.cells.filter(c=>hyp(c[0]+.5-p.x,c[1]+.5-p.y)<4.5);m.goal=Math.random()<.3&&close.length?pick(close):pick(L.cells);m.path=[];m.repath=0}
      m.repath-=dt;if(!m.path.length&&m.repath<=0){m.path=L.path_to([Math.floor(m.x),Math.floor(m.y)],m.goal,0);m.repath=.4}
      if(m.path.length){const[cx,cy]=m.path[0],dx=cx+.5-m.x,dy=cy+.5-m.y,d=hyp(dx,dy),st=sp*dt;if(d<=st){m.x=cx+.5;m.y=cy+.5;m.path.shift()}else{m.x+=dx/d*st;m.y+=dy/d*st}
        m.step-=st;if(m.step<=0){m.step=.65;m.anim=(m.anim+1)%4;if(!(m.anim&1))this.snd(g,"m4_step",m.x,m.y,13,m.state==="hunt"?1:.6)}}
      else if(Math.floor(m.x)===m.goal[0]&&Math.floor(m.y)===m.goal[1]){if(m.state==="hunt"){m.state="search";m.wait=rage?.4:2.5}else m.goal=null}
      else m.goal=null}
    m.click-=dt;if(m.click<=0){m.click=rnd(4,8);if(m.state!=="hunt")this.snd(g,"m4_click",m.x,m.y,14,.9)}
    m.breath-=dt;if(m.breath<=0&&dist<4){m.breath=rnd(5,7);this.snd(g,"m4_breath",m.x,m.y,6,1)}
    const loud=MIC.power>0;
    if(!b.grace&&(p.hidden?(loud&&dist<1.25):dist<(p.crouch&&!p.moving&&!loud?.42:.7))){g.kill({type:3});if(g.mode!=="play")return}
    b.near=dist;m4Frames();L.items=[{k:"m4_"+m.anim,x:m.x,y:m.y}]}};

const BOIL={walk:1.5,turn:.4,wake:1.6,kill:.65};
const LIV={beds:[[4,1],[10,1],[2,5],[12,5],[4,6],[10,6]],
  setup(b){const d1=ri(1,6),d2=ri(2,7),free=shuf([0,1,2,3,4,5].filter(i=>i!==d1-1)),gone=new Set(shuf([1,2,3,4,5,6,7,8,9,10,11]).slice(0,d2)),
      row=a=>a.map(i=>i+(gone.has(i)?" ✗":" ●")).join("     ");
    b.liv={d1,d2,gone:[...gone].sort((x,y)=>x-y),diary:free.slice(0,3),read:new Set(),list:row([1,2,3,4])+"\n"+row([5,6,7,8])+"\n"+row([9,10,11]),awake:false,t:0,flk:rnd(9,14),mon:null};this.sleep(b,0)},
  pos(i){const[x,y]=this.beds[i];return{x:12+x+.5,y:12+y+.5}},
  sleep(b,rest){const v=b.liv;v.mon=Object.assign(this.pos(v.d1-1),{up:false,rest,un:0,path:[],repath:0,step:0})},
  enter(g){const v=g.bk.liv;g.level.dark=0;v.t=0;this.sleep(g.bk,3);this.draw(g)},
  draw(g){const v=g.bk.liv,m=v.mon,it=[];DECAL.boil_lie=[.95,.55,lieSprite()];
    this.beds.forEach((q,i)=>{const d=v.diary.indexOf(i);it.push(Object.assign(this.pos(i),{k:d>=0&&!v.read.has(d)?"bedd":"bed",n:i+1,diary:d}))});
    it.push({k:m.up?"boil":"boil_lie",x:m.x,y:m.y});g.level.items=it},
  seen(g,m){const p=g.player,L=g.level,dx=m.x-p.x,dy=m.y-p.y;return!p.hidden&&!(L.dark>0)&&hyp(dx,dy)<9&&Math.abs(angD(Math.atan2(dy,dx),p.angle))<Math.atan(K)+.06&&L.los(p.x,p.y,m.x,m.y,0)},
  update(g,dt){const p=g.player,L=g.level,b=g.bk,v=b.liv,m=v.mon;v.t+=dt;if(v.t>30)v.awake=true;
    L.dark=Math.max(0,(L.dark||0)-dt);
    if(v.awake){const was=v.flk;v.flk-=dt;if(was>1.1&&v.flk<=1.1)blip("drawer",.9,0,"b_lamp");if(v.flk<=0){v.flk=rnd(12,20);L.dark=1;blip("boom",.35,0,"-b_lamp")}}
    const home=this.pos(v.d1-1),seen=this.seen(g,m),dist=hyp(m.x-p.x,m.y-p.y);m.rest=Math.max(0,m.rest-dt);m.un=seen?0:m.un+dt;
    if(!m.up){if(v.awake&&!m.rest&&!p.hidden&&m.un>BOIL.wake){m.up=true;m.un=0;m.path=[];g.snd3d("door_close",m.x,m.y,0,20,.9,"b_door")}}
    else if(!seen&&(p.hidden||m.un>BOIL.turn)){const to=p.hidden?home:p;m.repath-=dt;
      if(m.repath<=0){m.repath=.35;m.path=L.path_to([Math.floor(m.x),Math.floor(m.y)],[Math.floor(to.x),Math.floor(to.y)],0)}
      while(m.path.length&&hyp(m.path[0][0]+.5-m.x,m.path[0][1]+.5-m.y)<.1)m.path.shift();
      const tx=m.path.length?m.path[0][0]+.5:to.x,ty=m.path.length?m.path[0][1]+.5:to.y,dx=tx-m.x,dy=ty-m.y,d=hyp(dx,dy),st=Math.min(d,BOIL.walk*dt);
      if(d>.01){m.x+=dx/d*st;m.y+=dy/d*st;m.step-=st;if(m.step<=0){m.step=.7;g.snd3d("step",m.x,m.y,0,14,1.1,"b_step")}}
      if(p.hidden&&hyp(m.x-home.x,m.y-home.y)<.15)this.sleep(b,9)}
    if(v.mon.up&&!p.hidden&&!seen&&dist<BOIL.kill){g.kill({type:1});if(g.mode!=="play")return}
    this.draw(g)}};
let LIE=null;
function lieSprite(){const s=SPR_BOILED;if(LIE&&LIE.from===s.gy)return LIE.sp;const w=s.h,h=Math.round(s.w*1.9),
    turn=a=>{const o=new Uint8Array(w*h);for(let y=0;y<s.w;y++)for(let x=0;x<w;x++)o[y*w+x]=a[x*s.w+y];return o},
    sp={w,h,gy:turn(s.gy),al:turn(s.al)};if(s.cc)sp.cc={r:turn(s.cc.r),g:turn(s.cc.g),b:turn(s.cc.b)};LIE={from:s.gy,sp};return sp}

const STORE={parts:["lamp","batt","filt"],
  spots(L){const out=[],g=L.floors[0].grid;for(const[x,y]of L.cells){const w=D4.filter(([dx,dy])=>g[y+dy][x+dx]===1);if(w.length){const[dx,dy]=pick(w);out.push({cx:x+.5,cy:y+.5,dx,dy})}}return shuf(out)},
  setup(b,L){const all=this.spots(L),far=(q,x,y,d)=>hyp(q.cx-x,q.cy-y)>=d,[sx,sy]=L.start,
      take=(n,gap,ok)=>{for(let k=gap;;k-=.5){const got=[];for(const q of all){if(got.length<n&&!q.used&&ok(q)&&got.every(o=>far(o,q.cx,q.cy,k)))got.push(q)}if(got.length===n||k<=0){got.forEach(q=>q.used=true);return got}}},
      at=(q,o)=>({x:q.cx+q.dx*o,y:q.cy+q.dy*o});
    const bench=all.filter(q=>far(q,sx,sy,1.2)).sort((u,v)=>hyp(u.cx-sx,u.cy-sy)-hyp(v.cx-sx,v.cy-sy))[0];bench.used=true;
    const marks=take(2,7,q=>far(q,sx,sy,4)&&far(q,bench.cx,bench.cy,4)).map((q,i)=>Object.assign(at(q,.46),{n:i+3,v:ri(0,9),seen:false}));
    const loot=shuf(this.parts.concat([null,null,null,null,null,null])),boxes=take(loot.length,3.5,q=>far(q,sx,sy,3)).map((q,i)=>Object.assign(at(q,.22),{loot:loot[i],open:false}));
    b.st={bench:at(bench,.2),boxes,marks,have:new Set(),built:false,met:false,fx:0,ghost:null,knock:0,kt:0,kp:null}},
  enter(g){const st=g.bk.st;st.ghost=null;st.knock=0;g.bk.amb=rnd(5,9);if(!st.met){st.met=true;g.readNote("bk.note.inv")}},
  draw(g){const st=g.bk.st,it=st.boxes.map(o=>({k:o.open?"boxo":"box",x:o.x,y:o.y,box:o}));it.push({k:"bench",x:st.bench.x,y:st.bench.y,bench:true});
    if(st.ghost)it.push({k:"wraith",x:st.ghost.x,y:st.ghost.y});g.level.items=it},
  scare(g,o){const p=g.player,L=g.level,st=g.bk.st,kind=st.fx++%3;
    if(kind===0){g.snd3d("door_close",p.x-Math.cos(p.angle)*3,p.y-Math.sin(p.angle)*3,0,20,1.4,"b_scare");blip("boom",.5,0,"-b_scare");L.jerk=.6;vib([200])}
    else if(kind===1){const c=shuf(L.cells.slice()).find(([x,y])=>{const d=hyp(x+.5-o.x,y+.5-o.y);return d>2.5&&d<8&&L.los(o.x,o.y,x+.5,y+.5,0)});
      if(c){st.ghost={x:c[0]+.5,y:c[1]+.5,t:6,see:.55};blip("drawer",.4,0,"b_scare")}}
    else{st.knock=4;st.kt=.2;st.kp=pick(L.cells)}},
  update(g,dt){const p=g.player,L=g.level,b=g.bk,st=b.st,it=g.interact,held=PIPES.held(g);
    p.charge=st.built?1:Math.max(p.charge,.25);
    if(it&&held&&it.k==="bk.case"&&!b.card){g.hold+=dt*2/3.5;b.creak-=dt;if(b.creak<=0){b.creak=.6;blip("drawer",.5,0,"b_search")}
      if(g.hold>=2){g.hold=0;b.card=true;blip("pickup",1,0,"b_pickup");g.notify(t("bk.n.card"),4)}}
    else if(it&&held&&it.k==="bk.box"&&!it.o.open){g.hold+=dt*2/1.8;b.creak-=dt;if(b.creak<=0){b.creak=.45;blip("drawer",.6,0,"b_search")}
      if(g.hold>=2){g.hold=0;const o=it.o;o.open=true;g.interact=null;
        if(o.loot){st.have.add(o.loot);blip("pickup",1,0,"b_pickup");g.notify(t("bk.n.part."+o.loot),3.5)}else{g.notify(t("bk.n.empty"),2);this.scare(g,o)}}}
    else if(it&&held&&it.k==="bk.bench"&&!st.built&&st.have.size===3){g.hold+=dt*2/3;b.creak-=dt;if(b.creak<=0){b.creak=.5;blip("drawer",.7,0,"b_search")}
      if(g.hold>=2){g.hold=0;st.built=true;p.charge=1;p.torch=true;blip("pickup",1,0,"b_pickup");blip("lift",.6,0,"-b_pickup");g.notify(t("bk.n.uv"),6)}}
    else g.hold=0;
    if(st.ghost){const h=st.ghost,dx=h.x-p.x,dy=h.y-p.y;h.t-=dt;if(Math.abs(angD(Math.atan2(dy,dx),p.angle))<Math.atan(K))h.see-=dt;if(h.t<=0||h.see<=0||hyp(dx,dy)<1.5)st.ghost=null}
    if(st.knock>0){st.kt-=dt;if(st.kt<=0){st.kt=.45;st.knock--;g.snd3d("step",st.kp[0]+.5,st.kp[1]+.5,0,30,1.3,"b_scare")}}
    b.amb-=dt;if(b.amb<=0){b.amb=rnd(9,18);const c=PIPES.far(g,4);g.snd3d(pick(["step","drawer","door_close","open"]),c[0]+.5,c[1]+.5,0,20,.8)}
    this.draw(g)},
  look(g){const p=g.player,L=g.level,st=g.bk.st;let best=null,bd=1.4;
    for(const o of L.items){if(!(o.box&&!o.box.open||o.bench))continue;const d=hyp(o.x-p.x,o.y-p.y);if(d<bd&&Math.abs(angD(Math.atan2(o.y-p.y,o.x-p.x),p.angle))<.7&&L.los(p.x,p.y,o.x,o.y,0)){best=o;bd=d}}
    if(!best)return null;
    return best.bench?{k:"bk.bench",tip:st.built?"bk.tip.done":st.have.size===3?"bk.tip.build":"bk.tip.look"}:{k:"bk.box",o:best.box,tip:"bk.tip.search"}},
  uv(g,cx,cy,dx_,dy_,hor,pz){const p=g.player,L=g.level,out=[];for(const m of g.bk.st.marks){const ex=m.x-cx,ey=m.y-cy,d=ex*dx_+ey*dy_;if(d<.35||d>5||!L.los(p.x,p.y,m.x,m.y,0))continue;
      const sx=W/2*(1+(ey*dx_-ex*dy_)/(d*K));if(sx<W*.08||sx>W*.92)continue;if(d<4)m.seen=true;
      out.push({x:sx,y:(hor+PROJ*(pz-.05)/d)*H/RH,size:Math.round(cl(PROJ*.3/d*H/RH,16,130)),text:m.n+") "+m.v,al:cl(1.6-d/3.5,.2,1)})}return out}};

const LOC={wander:.9,hunt:2.1,term:1.5,kill:.6,need:6,lure:12,cool:22};
const LAB={recs:[[3,9],[11,9],[7,5]],lures:[[1,3],[13,3]],
  setup(b){const at=([x,y])=>({x:12+x+.5,y:12+y+.5});
    b.lab={prog:0,done:false,met:false,read:new Set(),rec:this.recs.map((q,i)=>Object.assign(at(q),{i})),lure:this.lures.map((q,i)=>Object.assign(at(q),{i,on:0,cd:0})),mon:null}},
  enter(g){const v=g.bk.lab;for(const l of v.lure)l.on=l.cd=0;v.mon={x:12+pick([1,13])+.5,y:13.5,path:[],repath:0,rest:4,goal:null,step:0,cry:3,hunt:false};g.player.torch=false;this.draw(g);
    if(!v.met){v.met=true;g.readNote("bk.note.lab")}},
  draw(g){const v=g.bk.lab,it=v.rec.map(o=>({k:"rec",x:o.x,y:o.y,rec:o}));for(const l of v.lure)it.push({k:l.on>0?"lure1":"lure0",x:l.x,y:l.y,lure:l});
    it.push({k:"locust",x:v.mon.x,y:v.mon.y});g.level.items=it},
  update(g,dt){const p=g.player,L=g.level,b=g.bk,v=b.lab,m=v.mon,it=g.interact;
    for(const l of v.lure){l.on=Math.max(0,l.on-dt);l.cd=Math.max(0,l.cd-dt)}
    let typing=false;
    if(it&&it.k==="bk.term"&&!v.done&&b.card&&PIPES.held(g)){typing=true;v.prog+=dt;g.hold=2*Math.min(1,v.prog/LOC.need);b.creak-=dt;if(b.creak<=0){b.creak=.35;blip("drawer",.4,0,"b_keys")}
      if(v.prog>=LOC.need){v.done=true;g.hold=0;blip("open",1,0,"b_door");blip("lift",.8,0,"-b_door");g.notify(t("bk.n.unlock"),5)}}else g.hold=0;
    m.rest=Math.max(0,m.rest-dt);
    const d=hyp(m.x-p.x,m.y-p.y),lit=v.lure.find(l=>l.on>0),torch=p.torch&&!p.hidden&&(d<4||d<9&&L.los(p.x,p.y,m.x,m.y,0)),
        run=p.sprinting&&!p.hidden&&d<4.5;
    let speed=LOC.wander,hunt=false;
    if(torch){m.goal=[p.x,p.y];speed=LOC.hunt;hunt=true}
    else if(lit){m.goal=[lit.x,lit.y];speed=LOC.hunt}
    else if(run){m.goal=[p.x,p.y];speed=LOC.hunt;hunt=true}
    else if(typing){m.goal=[p.x,p.y];speed=LOC.term;hunt=true}
    else if(!m.goal||hyp(m.x-m.goal[0],m.y-m.goal[1])<.3){const c=PIPES.far(g,3);m.goal=[c[0]+.5,c[1]+.5]}
    if(hunt&&!m.hunt){g.snd3d("dash",m.x,m.y,0,24,1.3,"b_locust_cry");m.repath=0}m.hunt=hunt;
    if(!m.rest){m.repath-=dt;const gx=m.goal[0],gy=m.goal[1];
      if(m.repath<=0){m.repath=.3;m.path=L.path_to([Math.floor(m.x),Math.floor(m.y)],[Math.floor(gx),Math.floor(gy)],0)}
      while(m.path.length&&hyp(m.path[0][0]+.5-m.x,m.path[0][1]+.5-m.y)<.1)m.path.shift();
      const tx=m.path.length?m.path[0][0]+.5:gx,ty=m.path.length?m.path[0][1]+.5:gy,dx=tx-m.x,dy=ty-m.y,len=hyp(dx,dy),st=Math.min(len,speed*dt);
      if(len>.01){m.x+=dx/len*st;m.y+=dy/len*st;m.step-=st;if(m.step<=0){m.step=.6;g.snd3d("step",m.x,m.y,0,14,hunt?1.3:.8,"b_locust_step")}}}
    m.cry-=dt;if(m.cry<=0){m.cry=rnd(4,8);g.snd3d("dash",m.x,m.y,0,18,.5,"b_locust_cry")}
    if(!m.rest&&!p.hidden&&hyp(m.x-p.x,m.y-p.y)<LOC.kill){g.kill({type:2});if(g.mode!=="play")return}
    this.draw(g)},
  look(g){const p=g.player,L=g.level,v=g.bk.lab;
    for(const o of L.items){if(!o.rec&&!o.lure)continue;if(hyp(o.x-p.x,o.y-p.y)<1.4&&Math.abs(angD(Math.atan2(o.y-p.y,o.x-p.x),p.angle))<.7&&L.los(p.x,p.y,o.x,o.y,0))
      return o.rec?{k:"bk.rec",o:o.rec,tip:"bk.tip.record"}:{k:"bk.lure",o:o.lure,tip:o.lure.on>0?"bk.tip.lit":o.lure.cd>0?"bk.tip.cool":"bk.tip.lure"}}
    const[dist,w]=g.cast(p.x,p.y,Math.cos(p.angle),Math.sin(p.angle));
    return dist<1.6&&w===8?{k:"bk.term",tip:v.done?"bk.tip.done":g.bk.card?"bk.tip.term":"bk.tip.look"}:null},
  use(g,it){const b=g.bk,v=b.lab;
    if(it.k==="bk.rec"){v.read.add(it.o.i);g.readNote("bk.note.rec"+(it.o.i+1))}
    else if(it.k==="bk.lure"){const l=it.o;if(!l.on&&!l.cd){l.on=LOC.lure;l.cd=LOC.cool;v.mon.repath=0;blip("open",.7,0,"b_lamp")}}
    else if(it.k==="bk.term"){if(!v.done&&!b.card)g.notify(t("bk.n.needcard"),3)}
    else return false;
    return true}};

const ROOM={
  update(g,dt){const p=g.player,L=g.level,b=g.bk;
    if(L.kind==="lab"){LAB.update(g,dt);return}
    if(L.kind==="store"){STORE.update(g,dt);return}
    if(g.interact&&g.interact.k==="bk.case"&&PIPES.held(g)&&!b.card){g.hold+=dt*2/3.5;b.creak-=dt;if(b.creak<=0){b.creak=.6;blip("drawer",.5,0,"b_search")}
      if(g.hold>=2){g.hold=0;b.card=true;blip("pickup",1,0,"b_pickup");g.notify(t("bk.n.card"),4)}}else g.hold=0;
    if(L.kind==="living"){LIV.update(g,dt);return}
    b.amb-=dt;if(b.amb<=0){b.amb=rnd(9,18);const c=PIPES.far(g,4);g.snd3d(pick(["step","drawer","door_close","open"]),c[0]+.5,c[1]+.5,0,20,.8)}},
  look(g){const p=g.player,L=g.level,b=g.bk;if(L.kind==="store"){const r=STORE.look(g);if(r)return r}
    if(L.kind==="lab"){const r=LAB.look(g);if(r)return r}
    for(const o of L.items)if(o.diary>=0&&hyp(o.x-p.x,o.y-p.y)<1.4&&Math.abs(angD(Math.atan2(o.y-p.y,o.x-p.x),p.angle))<.7&&L.los(p.x,p.y,o.x,o.y,0))return{k:"bk.diary",o,tip:"bk.tip.read"};
    for(const o of L.floors[0].stands)if(hyp(o.x-p.x,o.y-p.y)<1.1&&Math.abs(mod(Math.atan2(o.y-p.y,o.x-p.x)-p.angle+Math.PI,2*Math.PI)-Math.PI)<.8&&L.los(p.x,p.y,o.x,o.y,0))return{k:"stand",o};
    const[dist,v,,,mx,my]=g.cast(p.x,p.y,Math.cos(p.angle),Math.sin(p.angle));if(dist>=1.6)return null;
    if(v===2)return{k:"hide",o:[mx,my]};
    if(v===3)return{k:"bk.back",tip:"bk.tip.back"};
    if(v===8)return L.kind==="living"?{k:"bk.board",tip:"bk.tip.look"}:{k:"bk.case",tip:b.card?"bk.tip.done":"bk.tip.case"};
    return null},
  use(g,it){if(it.k==="bk.back"){g.bk_leave_room();return true}if(it.k==="bk.board"){g.noteArgs={list:g.bk.liv.list};g.readNote("bk.note.board");return true}if(g.level.kind==="lab"&&LAB.use(g,it))return true;if(it.k==="bk.diary"){const v=g.bk.liv;v.read.add(it.o.diary);v.awake=true;g.readNote("bk.note.diary"+(it.o.diary+1));return true}if(it.k==="bk.bench"){const st=g.bk.st;if(st.built)g.notify(t("bk.n.uv"),5);else if(st.have.size<3)g.notify(t("bk.n.parts",{n:st.have.size}),3);return true}return it.k==="bk.case"||it.k==="bk.box"}};
// свой набор хуков: условия забега из this.CD в бункер не попадают
const FINAL={gate:30,watch:1.8,dark:1.25,light:2.8,walk:1.4,run:2.35,roam:.75,kill:.6,hear:7};
function turnSprite(s){const w=s.h,h=s.w,turn=a=>{const o=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)o[y*w+x]=a[x*s.w+y];return o},sp={w,h,gy:turn(s.gy),al:turn(s.al)};
  if(s.cc)sp.cc={r:turn(s.cc.r),g:turn(s.cc.g),b:turn(s.cc.b)};return sp}
const CINE={len:3.4,
  scenes:[{id:"living",cam:[13.5,13.5,0],from:[24.5,13.5],to:[15.2,13.5],mon:"boil",props:["bed","stand","bed","bed","stand","bed","stand","bed"]},
    {id:"store",cam:[13.5,23.5,0],from:[24.5,23.5],to:[15.2,23.5],mon:"locust",props:["box","boxo","box","stand","box","box","boxo","box","box"]},
    {id:"lab",cam:[13.5,13.5,0],from:[24.5,13.5],to:[15.2,13.5],mon:"m4",props:["rec","lure0","box","bed","rec","lure0","stand","box"]},
    {id:"hall",cam:[24,17,Math.PI/2],len:5.5}],
  art(){m4Frames();DECAL.bed=[1,.34,SPR_COT];DECAL.boil=[.62,1.15,SPR_BOILED];DECAL.locust=[.42,1.15,SPR_LOCUST];DECAL.box=[.5,.4,mkBox(false)];DECAL.boxo=[.5,.4,mkBox(true)];DECAL.stand=[.5,.36,SPR_STAND];DECAL.wr_stand=[.34,.5,turnSprite(SPR_STAND)];DECAL.wr_bed=[.36,.8,turnSprite(SPR_COT)];DECAL.wr_box=[.34,.46,turnSprite(mkBox(false))]},
  wreck(k){return k==="bed"?pick(["wr_bed","bed"]):k==="stand"?"wr_stand":k==="box"?pick(["boxo","wr_box"]):k},
  start(g){const b=g.bk;this.art();b.cine={i:-1,t:0,hub:g.level,debris:this.litter()};b.fin=null;g.mode="cine";g.interact=null;g.hold=0;g.msg_t=0;this.next(g)},
  litter(){const out=[],kinds=["bed","bed","bed","bed","stand","stand","stand","box","box","box","rec","lure0"],big={bed:1,stand:1};
    for(let n=0;n<600&&out.length<30;n++){const x=rnd(15.8,35.2),y=rnd(17.5,30.8);
      if(BK.pillars.some(([a,c])=>hyp(x-a-.5,y-c-.5)<1.5)||out.some(o=>hyp(x-o.x,y-o.y)<2)||(x>18&&x<26&&y<19))continue;const k=pick(kinds);out.push({k:this.wreck(k),x,y,z:0,block:!!big[k]})}return out},
  next(g){const b=g.bk,c=b.cine,p=g.player;c.i++;c.t=0;if(c.i>=this.scenes.length){this.chase(g);return}const S=this.scenes[c.i];
    if(S.id==="hall"){g.level=c.hub;c.hub.debris=[];c.props=c.debris.map(o=>{const from=pick([[21.5,30.5],[29.5,30.5],[34.5,20]]),T=rnd(.7,1.3);return{to:o,k:o.k,x:from[0],y:from[1],z:0,wait:rnd(.2,2.6),T,age:0,x0:from[0],y0:from[1]}});
      c.mons=[{k:"boil",x:29.5,y:31,tx:28,ty:21},{k:"m4",x:21.5,y:31,tx:22,ty:20.5},{k:"locust",x:35,y:22,tx:26,ty:22}]}
    else{const L=makeRoom(S.id,g.D);L.cine=true;L.gone=b.liv?b.liv.gone:[];L.floors[0].stands=[];g.level=L;
      c.props=S.props.map((k,i)=>({k,x:16.2+i*(7.6/(S.props.length-1)),y:S.from[1]+(i%2?.22:-.22),z:0,vx:0,vy:0,vz:0,hit:false}));c.mons=[{k:S.mon,x:S.from[0],y:S.from[1]}]}
    g.reset_player(true);Object.assign(p,{x:S.cam[0],y:S.cam[1],angle:S.cam[2],cam:[S.cam[0],S.cam[1]],torch:true,charge:1,floor:0,z:0,cr:0});g.level.items=[];g.fade=.6;blip("boom",.9,0,"b_crash");vib([120])},
  crash(g,x,y){g.level.jerk=.45;g.snd3d(pick(["door_close","boom","drawer"]),x,y,0,30,1.3,"b_crash")},
  update(g,dt){const c=g.bk.cine,S=this.scenes[c.i],p=g.player,L=g.level;c.t+=dt;g.fade=Math.max(0,g.fade-dt*2);L.jerk=Math.max(0,L.jerk-dt);p.cam=[p.x,p.y];BUNK.light(g);const anim=Math.floor(c.t*8)%4;
    if(S.id==="hall"){for(const m of c.mons){const d=hyp(m.tx-m.x,m.ty-m.y),st=Math.min(d,3*dt);if(d>.05){m.x+=(m.tx-m.x)/d*st;m.y+=(m.ty-m.y)/d*st}}
      for(const o of c.props){if(o.wait>0){o.wait-=dt;continue}if(o.age>=o.T)continue;o.age=Math.min(o.T,o.age+dt);const q=o.age/o.T;o.x=o.x0+(o.to.x-o.x0)*q;o.y=o.y0+(o.to.y-o.y0)*q;o.z=Math.sin(q*Math.PI)*.55;if(q>=1)this.crash(g,o.x,o.y)}}
    else{const m=c.mons[0],q=Math.min(1,c.t/(this.len-.5));m.x=S.from[0]+(S.to[0]-S.from[0])*q;
      for(const o of c.props){if(!o.hit&&m.x-o.x<.7){o.hit=true;o.vx=-rnd(.2,1.1);o.vy=rnd(-.35,.35);o.vz=rnd(1.3,2.2);this.crash(g,o.x,o.y)}
        if(o.hit&&(o.z>0||o.vz>0)){o.vz-=5.5*dt;o.z+=o.vz*dt;o.x+=o.vx*dt;o.y=cl(o.y+o.vy*dt,S.from[1]-.35,S.from[1]+.35);if(o.z<=0){o.z=0;o.vz=0;o.k=this.wreck(o.k);this.crash(g,o.x,o.y)}}}}
    L.items=c.props.filter(o=>!(o.wait>0)).map(o=>({k:o.k,x:o.x,y:o.y,z:o.z})).concat(c.mons.map(m=>({k:m.k==="m4"?"m4_"+anim:m.k,x:m.x,y:m.y})));
    if(c.t>(S.len||this.len))this.next(g)},
  skip(g){if(g.mode==="cine"&&g.bk.cine)this.chase(g)},
  draw(g){const c=g.bk.cine,S=this.scenes[Math.min(c.i,this.scenes.length-1)],h=Math.round(H*.1);ctx.fillStyle="#000";ctx.fillRect(0,0,W,h);ctx.fillRect(0,H-h,W,h);
    if(g.fade>0){ctx.fillStyle=`rgba(0,0,0,${Math.min(1,g.fade)})`;ctx.fillRect(0,h,W,H-2*h)}
    T(t("bk.cine."+S.id),F(32,1),W/2,h/2-16,"#f0f0f0",1);T(t(TOUCH?"bk.cine.tap":"bk.cine.skip"),F(18),W/2,H-h/2-9,"#999",1)},
  // ---------- финальный побег ----------
  chase(g,again){const b=g.bk,p=g.player;this.art();g.level=b.cine.hub;const L=g.level,left=again&&b.fin?Math.min(FINAL.gate,b.fin.left+8):FINAL.gate;
    BK.hides.forEach(([x,y])=>L.floors[0].grid[y][x]=1);L.debris=b.cine.debris;BK.door.forEach(([x,y])=>L.floors[0].grid[y][x]=4);
    const mon=(type,x,y,wait)=>({type,x,y,wait,path:[],repath:0,goal:null,step:0});
    if(!again)g.lives=Math.max(g.lives,Math.min(3,g.maxl));b.fin={left,open:false,mons:[mon(1,29.5,31.4,2),mon(2,35.4,18.5,4),mon(3,21.5,31.4,6)]};
    g.mode="play";g.reset_player(true);Object.assign(p,{x:23.8,y:15.7,angle:Math.PI/2,cam:[23.8,15.7],torch:false,charge:1,stamina:1,exhausted:false});g.fade=.8;g.hold=0;g.interact=null;g.grab(true);
    this.draw_items(g);blip("lift",1,0);if(!again)g.readNote("bk.note.final")},
  draw_items(g){const f=g.bk.fin,anim=Math.floor(g.t*7)%4;g.level.items=g.level.debris.concat(f.mons.map(m=>({k:m.type===1?"boil":m.type===2?"locust":"m4_"+anim,x:m.x,y:m.y})))},
  run(g,dt){const b=g.bk,f=b.fin,p=g.player,L=g.level;L.jerk=Math.max(0,L.jerk-dt);
    if(!f.open){const was=Math.ceil(f.left/8);f.left=Math.max(0,f.left-dt);if(Math.ceil(f.left/8)<was){L.jerk=.5;blip("lift",.8,0,"b_gate")}
      if(!f.left){f.open=true;BK.door.forEach(([x,y])=>L.floors[0].grid[y][x]=0);L.jerk=1.2;blip("door_open",1,0,"b_gate");vib([300,100,300])}}
    if(f.open&&p.y<14.85){if(typeof FOREST!=="undefined")FOREST.begin(g);else g.win_end();return}
    for(const m of f.mons){if(m.wait>0){m.wait-=dt;continue}const dx=p.x-m.x,dy=p.y-m.y,d=hyp(dx,dy);let speed=0;
      if(m.type===1){const seen=Math.abs(angD(Math.atan2(-dy,-dx),p.angle))<Math.atan(K)+.06&&L.los(p.x,p.y,m.x,m.y,0);if(!seen){speed=FINAL.watch;m.goal=[p.x,p.y]}}
      else if(m.type===2){speed=p.torch?FINAL.light:FINAL.dark;m.goal=[p.x,p.y]}
      else{if(p.moving&&!p.crouch&&d<(p.sprinting?14:FINAL.hear)){speed=p.sprinting?FINAL.run:FINAL.walk;m.goal=[p.x,p.y]}
        else{speed=FINAL.roam;if(!m.goal||hyp(m.x-m.goal[0],m.y-m.goal[1])<.4)m.goal=[rnd(16,35),rnd(16,31)]}}
      if(speed){m.repath-=dt;const[gx,gy]=m.goal;let tx=gx,ty=gy;
        if(!L.los(m.x,m.y,gx,gy,0)||m.path.length){if(m.repath<=0){m.repath=.3;m.path=L.los(m.x,m.y,gx,gy,0)?[]:L.path_to([Math.floor(m.x),Math.floor(m.y)],[Math.floor(gx),Math.floor(gy)],0)}
          while(m.path.length&&hyp(m.path[0][0]+.5-m.x,m.path[0][1]+.5-m.y)<.15)m.path.shift();if(m.path.length){tx=m.path[0][0]+.5;ty=m.path[0][1]+.5}}
        const ex=tx-m.x,ey=ty-m.y,len=hyp(ex,ey),st=Math.min(len,speed*dt);if(len>.01){m.x+=ex/len*st;m.y+=ey/len*st;m.step-=st;
          if(m.step<=0){m.step=.7;if(m.type===3)MOB.snd(g,"m4_step",m.x,m.y,16,1);else g.snd3d("step",m.x,m.y,0,16,1.2)}}}
      const still=m.type===3&&p.crouch&&!p.moving;
      if(hyp(p.x-m.x,p.y-m.y)<(still?.42:FINAL.kill)&&!(m.type===1&&!speed)){g.kill({type:m.type});if(g.mode!=="play")return}}
    this.draw_items(g)}};

const BUNK={
  light(g){g.light=1;g.fstate="normal";const L=g.level,on=g.bk.power;L.far=on?19:12;
    if(L.room){L.far=L.pipes?10:ROOMS[L.kind].far;L.floors[0].lamps=L.lampPos;return true}
    L.floors[0].lamps=on?(Math.sin(g.t*23)+Math.sin(g.t*7.3)>.4?BK.full:BK.full.concat([BK.bad])):BK.dim;return true},
  onUpdate(g,dt){const p=g.player,L=g.level,b=g.bk;if(g.mode==="cine"){CINE.update(g,dt);return}if(g.mode!=="play")return;
    L.jerk=Math.max(0,L.jerk-dt);
    if(p.torch){p.charge=Math.max(0,p.charge-dt/TORCH_SEC);if(p.charge<=0)p.torch=false}
    if(L.pipes){PIPES.update(g,dt);return}
    if(L.kind){ROOM.update(g,dt);return}
    if(b.fin){CINE.run(g,dt);return}
    const held=keys.has("KeyE")||(TOUCH&&Object.values(g.touch.bf).includes("e"));
    if(g.interact&&g.interact.k==="bk.wing"&&g.interact.o.id==="pipes"&&b.step>=4&&!b.wheel&&held){g.hold+=dt*2/3;b.creak-=dt;if(b.creak<=0){b.creak=.5;blip("drawer",.6,0,"b_wheel")}
      if(g.hold>=2){g.hold=0;b.wheel=true;blip("door_open",1,0,"b_door");g.bk_enter_pipes()}return}
    if(g.interact&&g.interact.k==="bk.sock"&&b.has&&held){g.hold+=dt;if(g.hold>=2){g.hold=0;b.has=false;b.power=true;b.step=3;
      L.pon.add("0:"+BK.sock.join(":"));L.pon.add("0:"+BK.panel.join(":"));blip("boom",.6,0,"b_lever");g.notify(t("bk.n.power"),3)}}else g.hold=0;
    if(g.mode!=="play")return;
    b.knock-=dt;if(b.knock<=0){b.knock=rnd(40,70);b.door=pick(BK.wings);b.n=3;b.gap=0}
    if(b.n>0){b.gap-=dt;if(b.gap<=0){b.n--;b.gap=.42;g.snd3d("step",b.door.fx,b.door.fy,0,30,.6)}}},
  bkLook(g){const p=g.player,L=g.level;if(g.bk.fin&&!L.pipes&&!L.kind)return null;if(L.pipes)return PIPES.look(g);if(L.kind)return ROOM.look(g);
    for(const o of L.items)if(hyp(o.x-p.x,o.y-p.y)<1.3&&Math.abs(angD(Math.atan2(o.y-p.y,o.x-p.x),p.angle))<.8)return{k:"bk.psu",o,tip:"bk.tip.psu"};
    const[dist,v,,,mx,my]=g.cast(p.x,p.y,Math.cos(p.angle),Math.sin(p.angle));if(dist>=1.6)return null;
    if(v===2)return{k:"hide",o:[mx,my]};
    if(v===3){const w=BK.wings.find(w=>w.x===mx&&w.y===my);return w?{k:"bk.wing",o:w,tip:g.bk.pressure&&(w.id==="living"||(w.id==="store"&&g.bk.skey))?"bk.tip.door":w.id==="pipes"&&g.bk.step>=4?(g.bk.wheel?"bk.tip.door":"bk.tip.wheel"):"bk.tip.door"}:null}
    if(v===4)return{k:"bk.gate",tip:"bk.tip.door"};
    if(v===5)return{k:"bk.lift",tip:"bk.tip.door"};
    if(v===8)return mx===BK.sock[0]?{k:"bk.sock",tip:g.bk.power?"bk.tip.look":g.bk.has?"bk.tip.insert":"bk.tip.look"}:{k:"bk.panel",tip:"bk.tip.panel"};
    return null},
  bkUse(g,it){const b=g.bk,L=g.level,say=k=>g.notify(t(k),3);if(L.pipes)return PIPES.use(g,it);if(L.kind)return ROOM.use(g,it);
    if(it.k==="bk.wing"&&it.o.id==="pipes"&&b.step>=4){if(b.wheel)g.bk_enter_pipes();return true}
    if(it.k==="bk.wing"&&b.pressure&&it.o.id==="lab"){if(b.labOpen)g.bk_enter_room("lab");else if(!b.liv||!b.st)say("bk.n.nocode");else{g.mode="keypad";g.pad="";g.pad_msg="bk.pad.hint";g.grab(false)}return true}
    if(it.k==="bk.wing"&&b.pressure&&it.o.id==="living"){g.bk_enter_room("living");return true}
    if(it.k==="bk.wing"&&b.pressure&&it.o.id==="store"){if(b.skey)g.bk_enter_room("store");else say("bk.n.storekey");return true}
    if(it.k==="bk.panel"&&b.pressure&&!b.card){say("bk.n.needcard");return true}
    if(it.k==="bk.panel"&&b.pressure&&!(b.lab&&b.lab.done)){say("bk.n.needlab");return true}
    if(it.k==="bk.panel"&&b.pressure){b.step=6;blip("lift",1,0);CINE.start(g);return true}
    if(it.k==="bk.psu"){L.items=L.items.filter(o=>o!==it.o);b.has=true;b.step=Math.max(b.step,2);g.interact=null;blip("pickup",.8,0,"b_pickup");say("bk.n.psu")}
    else if(it.k==="bk.wing")say("bk.n."+it.o.id);
    else if(it.k==="bk.lift")say("bk.n.lift");
    else if(it.k==="bk.gate")say("bk.n.gate");
    else if(it.k==="bk.sock"){if(b.power)say("bk.n.sockon");else if(!b.has){b.step=Math.max(b.step,2);say("bk.n.sock")}}
    else if(it.k==="bk.panel"){if(!b.power){b.step=Math.max(b.step,1);say("bk.n.dead")}
      else{b.step=4;L.jerk=1.2;blip("lift",1,0,"b_lever");blip("door_close",1,0,"-b_lever");vib([200,80,200]);say("bk.n.press")}}
    else return false;
    return true},
  // свет по мировым координатам + подписи над проходами
  shade(g,{buf,zb,hor,cx,cy,dx_,dy_,plx,ply,pz}){const p=g.player,L=g.level,P=L.room,on=!P&&g.bk.power,base=(L.dark>0?.15:1)*(L.debris||L.cine?.55:P?.17:on?.34:.16),r2=P?9:on?22:10,pow=(L.dark>0?.08:1)*(P?.7:on?.55:.6),lamps=L.floors[0].lamps,EM=bkArt().EM,dim=!L.cine&&(L.kind==="store"||L.kind==="lab"),amb=L.kind==="lab"?.2:.035,fl=L.kind==="lab"&&!L.cine?g.bk.lab.lure.filter(l=>l.on>0):[],
      al=P?L.pipes&&g.bk.pressure:!on,red=!SET.mono&&al,pulse=al&&Math.floor(g.t*(P?2.6:1.4))%2===0?.55:1;
    for(let c=0;c<RW;c++){const cm=2*c/RW-1,rx=dx_+plx*cm,ry=dy_+ply*cm;
      for(let y=0,i=c;y<RH;y++,i+=RW){const q=y-hor,d=q?Math.min(zb[c],PROJ*(q>0?.5+pz:.5-pz)/Math.abs(q)):zb[c],x=cx+rx*d,z=cy+ry*d;let l=base,em=0;
        if(dim)l=amb;for(const q of fl){const k=1-((x-q.x)*(x-q.x)+(z-q.y)*(z-q.y))/7;if(k>0){l+=k*.85;em+=k*.3}}for(const[a,b]of lamps){const k=1-((x-a)*(x-a)+(z-b)*(z-b))/r2;if(k>0){l+=k*pow*pulse*(dim?.2:1);em+=k}}
        let tl=0;if(p.torch){const sx=cm*.9,sy=(y-hor)/(RH*.62),k=1-(sx*sx+sy*sy);if(k>0)tl=Math.max(0,1-d/10)*Math.min(1,k*1.8)}
        if(red&&em>0&&!EM[i]){const w=Math.min(1,em*1.6)*(1-Math.min(1,tl*1.5));chR[i]*=1+w*1.1;chG[i]*=1-w*.65;chB[i]*=1-w*.7}
        l=Math.min(1.05,Math.max(l,tl));const v=buf[i]*l;buf[i]=Math.min(255,p.hidden?v:Math.max(v,EM[i]))*VIG[i]}}
    g.uv=L.kind==="store"&&!L.cine&&g.bk.st.built&&p.torch&&!p.hidden?STORE.uv(g,cx,cy,dx_,dy_,hor,pz):null;
    if(p.hidden)return true;
    const marks=P?[[L.door[0]+.5,L.door[1]-.02,"bk.s.out"]]:BK.wings.map(w=>[w.fx,w.fy,"bk.s."+w.id]).concat([[20.5,15.02,"bk.s.out"],[14.98,16.5,"bk.s.el"],[35.98,27,"bk.s.lift"]]);
    for(const[mx,my,k]of marks){const ex=mx-cx,ey=my-cy,d=ex*dx_+ey*dy_;if(d<.6||d>9||!L.los(p.x,p.y,mx,my,0))continue;
      const sx=W/2*(1+(ey*dx_-ex*dy_)/(d*K)),sy=(hor+PROJ*(pz-.3)/d)*H/RH;g.labels.push([sx,Math.max(22,sy),t(k),d])}
    return true}};
let BKART=null;
function bkArt(){if(BKART)return BKART;
  const TAU=Math.PI*2,EM=new Uint8Array(RW*RH);
  const rect_=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},disc=(g,c,x,y,r)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()},
    ring=(g,c,x,y,r,w)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke()},
    line=(g,c,w,pts)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap="round";g.lineJoin="round";g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()},
    txt=(g,s,x,y,px,c)=>{g.fillStyle=c;g.font="bold "+px+"px monospace";g.textAlign="center";g.textBaseline="middle";g.fillText(s,x,y)};
  const bolt=(g,x,y,r=4)=>{disc(g,"#1c1c1c",x+1,y+2,r+1);disc(g,"#8d8d88",x,y,r);disc(g,"#c4c4bd",x-1,y-1,r*.45)};
  const plate=(g,x,y,w,h,c,hi="rgba(255,255,255,.22)",lo="rgba(0,0,0,.5)")=>{rect_(g,c,x,y,w,h);rect_(g,hi,x,y,w,3);rect_(g,hi,x,y,3,h);rect_(g,lo,x,y+h-3,w,3);rect_(g,lo,x+w-3,y,3,h)};
  const hazard=(g,x,y,w,h)=>{g.save();g.beginPath();g.rect(x,y,w,h);g.clip();rect_(g,"#b08a22",x,y,w,h);g.fillStyle="#151310";
    for(let i=-h;i<w+h;i+=28){g.beginPath();g.moveTo(x+i,y+h);g.lineTo(x+i+14,y+h);g.lineTo(x+i+14+h,y);g.lineTo(x+i+h,y);g.fill()}g.restore()};
  const grime=(g,w,h,seed,n=1)=>{const r=mulberry(seed),k=w*h/65536*n;
    for(let i=0;i<2600*k;i++){const v=r()<.5?0:255;rect_(g,`rgba(${v},${v},${v},${.03+r()*.08})`,r()*w,r()*h,1+r()*3,1+r()*3)}
    for(let i=0;i<9*k;i++){const x=r()*w,y=r()*h*.5,l=20+r()*90,gr=g.createLinearGradient(0,y,0,y+l);gr.addColorStop(0,"rgba(40,26,14,.45)");gr.addColorStop(1,"rgba(40,26,14,0)");rect_(g,gr,x,y,2+r()*7,l)}};
  const crack=(g,x,y,seed,len=9)=>{const r=mulberry(seed),p=[[x,y]];let a=r()*TAU;for(let i=0;i<len;i++){a+=(r()-.5)*1.5;x+=Math.cos(a)*11;y+=Math.sin(a)*11;p.push([x,y])}line(g,"rgba(12,10,8,.85)",2,p)};
  const lamp=(g,e,x,y,r,col,lit)=>{disc(g,"#14130f",x,y,r+3);disc(g,lit?col:"#2b2624",x,y,r);disc(g,lit?"#fff6dc":"#4a4440",x-r*.3,y-r*.3,r*.3);if(e&&lit){disc(e,"#fff",x,y,r)}};
  const make=(w,h,draw,gain=1.45)=>{const mk=()=>{const c=document.createElement("canvas");c.width=w;c.height=h;return[c,c.getContext("2d",{willReadFrequently:true})]},[,g]=mk(),[,e]=mk();
    draw(g,e,w,h);const d=g.getImageData(0,0,w,h).data,m=e.getImageData(0,0,w,h).data,a=new Float32Array(w*h),em=new Uint8Array(w*h);let lit=false;
    for(let i=0;i<w*h;i++){a[i]=(.299*d[i*4]+.587*d[i*4+1]+.114*d[i*4+2])/255*gain;if(m[i*4+3]>60){em[i]=Math.min(255,(.299*d[i*4]+.587*d[i*4+1]+.114*d[i*4+2])*1.25);lit=true}}
    return{w,h,a,cc:chromaOf(d,w*h,false),em:lit?em:null}};

  const concrete=(g,w,h,seed)=>{rect_(g,"#77776f",0,0,w,h);
    for(let x=0;x<w;x+=128){plate(g,x+2,20,124,142,"#7d7d74","rgba(255,255,255,.14)","rgba(0,0,0,.35)");for(const[bx,by]of[[14,32],[114,32],[14,150],[114,150]])bolt(g,x+bx,by,3)}
    rect_(g,"#3b3a35",0,0,w,18);for(let x=10;x<w;x+=42)rect_(g,"#22211e",x,3,8,12);
    rect_(g,"#45514a",0,168,w,74);rect_(g,"rgba(255,255,255,.2)",0,168,w,3);rect_(g,"#24231f",0,242,w,14);
    grime(g,w,h,seed)};
  const walls=[
    make(256,256,(g,e)=>{concrete(g,256,256,11);crack(g,180,40,4,7)}),
    make(256,256,(g,e)=>{concrete(g,256,256,23);for(const[x,c]of[[46,"#6b4a36"],[78,"#59605f"]]){rect_(g,"rgba(0,0,0,.45)",x+7,0,18,242);const gr=g.createLinearGradient(x,0,x+18,0);gr.addColorStop(0,"#2b2a27");gr.addColorStop(.35,c);gr.addColorStop(.55,"#b9b4a8");gr.addColorStop(1,"#22211f");rect_(g,gr,x,0,18,242);for(const y of[34,120,208])plate(g,x-4,y,26,12,"#4a4844")}
      ring(g,"#8a2a1e",87,132,17,6);line(g,"#8a2a1e",4,[[72,132],[102,132]]);line(g,"#8a2a1e",4,[[87,117],[87,147]])}),
    make(256,256,(g,e)=>{concrete(g,256,256,37);plate(g,60,52,136,92,"#3a3b38");for(let y=64;y<134;y+=13){rect_(g,"#0c0c0b",72,y,112,7);rect_(g,"#6c6d68",72,y+7,112,2)}for(const[x,y]of[[68,60],[188,60],[68,136],[188,136]])bolt(g,x,y);line(g,"rgba(20,14,8,.6)",9,[[110,146],[108,196]])}),
    make(256,256,(g,e)=>{concrete(g,256,256,41);txt(g,"03",128,92,78,"rgba(28,27,22,.85)");rect_(g,"rgba(125,125,116,.9)",60,88,136,5);hazard(g,0,168,256,16);
      for(let i=0;i<5;i++)line(g,"#d8d6cc",3,[[190+i*9,112],[188+i*9,142]]);line(g,"#d8d6cc",3,[[182,136],[238,118]])}),
  ];
  const pillar=make(256,256,(g)=>{rect_(g,"#6f6e66",0,0,256,256);plate(g,0,0,30,256,"#55544e");plate(g,226,0,30,256,"#55544e");for(let y=16;y<256;y+=56){bolt(g,15,y);bolt(g,241,y)}hazard(g,30,186,196,56);rect_(g,"#24231f",0,242,256,14);crack(g,90,30,9,11);crack(g,170,90,17,6);grime(g,256,256,51)});

  const locker=make(256,256,(g)=>{rect_(g,"#161915",0,0,256,256);plate(g,6,6,244,234,"#56604f");
    for(const[x,n]of[[16,"17"],[132,"18"]]){plate(g,x,18,108,212,"#66715d");for(let i=0;i<5;i++){rect_(g,"#10120e",x+22,34+i*11,64,5);rect_(g,"#8b9682",x+22,39+i*11,64,2)}
      plate(g,x+30,96,48,22,"#b9b6a4");txt(g,n,x+54,108,17,"#1b1a15");for(let i=0;i<3;i++){rect_(g,"#10120e",x+22,194+i*11,64,4)}}
    plate(g,104,130,11,46,"#c9c6b8");plate(g,141,130,11,46,"#c9c6b8");disc(g,"#0b0b09",110,184,5);disc(g,"#0b0b09",146,184,5);
    for(const y of[36,200]){plate(g,8,y,12,30,"#343a30");plate(g,236,y,12,30,"#343a30")}
    for(let i=0;i<3;i++)line(g,"rgba(225,225,210,.75)",2,[[160+i*11,126],[176+i*11,170]]);rect_(g,"#23221e",0,242,256,14);grime(g,256,256,61,.7)});
  const lockerSide=make(256,256,(g)=>{rect_(g,"#161915",0,0,256,256);plate(g,6,6,244,234,"#4a5344");plate(g,26,26,204,194,"#515b4a","rgba(0,0,0,.45)","rgba(255,255,255,.16)");
    line(g,"rgba(0,0,0,.35)",5,[[40,40],[216,206]]);line(g,"rgba(255,255,255,.12)",2,[[44,38],[220,204]]);for(let x=18;x<256;x+=44){bolt(g,x,15);bolt(g,x,231)}for(let y=58;y<220;y+=44){bolt(g,15,y);bolt(g,241,y)}
    hazard(g,6,224,244,0);rect_(g,"#23221e",0,242,256,14);grime(g,256,256,67,1.2)});

  const frame=(g,c="#3c3b36")=>{concrete(g,256,256,73);plate(g,30,26,196,218,c);rect_(g,"#0d0d0c",44,40,168,204)};
  const doorLamp=(g,e,on)=>lamp(g,e,236,70,9,"#ff3b28",on);
  const doors={
    store:on=>make(256,256,(g,e)=>{frame(g);for(let y=42;y<226;y+=17){plate(g,46,y,164,16,"#7a7568")}hazard(g,46,224,164,14);
      line(g,"#2a2823",5,[[60,206],[196,206]]);ring(g,"#b5ab8c",128,204,12,6);plate(g,110,208,36,30,"#a48a3c");disc(g,"#201a0c",128,221,5);txt(g,"▣▣▣",128,112,30,"rgba(30,28,22,.8)");doorLamp(g,e,on);grime(g,256,256,79,.6)}),
    pipes:on=>make(256,256,(g,e)=>{concrete(g,256,256,83);disc(g,"#181715",128,140,112);disc(g,"#6a5446",128,140,104);ring(g,"#3a2e27",128,140,86,8);
      for(let i=0;i<12;i++)bolt(g,128+Math.cos(i*TAU/12)*96,140+Math.sin(i*TAU/12)*96,6);
      for(let i=0;i<6;i++)line(g,"#8f2b1c",11,[[128,140],[128+Math.cos(i*TAU/6+.3)*58,140+Math.sin(i*TAU/6+.3)*58]]);ring(g,"#a3331f",128,140,60,14);ring(g,"#d4664c",128,140,65,2);disc(g,"#2a2522",128,140,18);bolt(g,128,140,9);
      line(g,"#c9c4b4",9,[[86,190],[172,92]]);for(let i=0;i<60;i++){const r=mulberry(i+5);disc(g,`rgba(225,230,230,${.05+r()*.13})`,210+r()*40,60+r()*90,4+r()*13)}doorLamp(g,e,on);grime(g,256,256,89,.6)}),
    living:on=>make(256,256,(g,e)=>{frame(g,"#4b4033");for(let x=46;x<210;x+=33)plate(g,x,42,32,202,"#6e5a42");for(let i=0;i<50;i++){const r=mulberry(i+90);rect_(g,"rgba(30,20,10,.35)",48+r()*160,44+r()*190,2,10+r()*26)}
      plate(g,104,58,48,36,"#141311");line(g,"#8a877c",3,[[104,70],[152,70]]);line(g,"#8a877c",3,[[104,82],[152,82]]);
      for(const[a,b]of[[112,126],[176,160]]){g.save();g.translate(128,(a+b)/2);g.rotate(a<150?.12:-.14);plate(g,-106,-12,212,26,"#8a7152");bolt(g,-92,1,5);bolt(g,92,1,5);g.restore()}
      for(let i=0;i<4;i++)line(g,"#e3ddcd",3,[[66+i*13,188],[82+i*13,232]]);plate(g,180,136,14,34,"#b3ab97");doorLamp(g,e,on);grime(g,256,256,97,.5)}),
    lab:on=>make(256,256,(g,e)=>{frame(g,"#8d9191");plate(g,46,42,82,202,"#b9bdbb");plate(g,129,42,82,202,"#b9bdbb");rect_(g,"#1b1b1a",127,42,3,202);
      for(const x of[62,145]){plate(g,x,64,50,58,on?"#31473f":"#171c1b");line(g,"rgba(255,255,255,.35)",3,[[x+8,112],[x+34,72]])}crack(g,170,92,101,6);
      disc(g,"#c9a227",128,162,27);for(let i=0;i<3;i++){const a=i*TAU/3-Math.PI/2;g.fillStyle="#15130c";g.beginPath();g.moveTo(128,162);g.arc(128,162,22,a-.45,a+.45);g.fill()}disc(g,"#c9a227",128,162,7);disc(g,"#15130c",128,162,4);
      plate(g,220,120,30,48,"#2a2b29");for(let i=0;i<9;i++)rect_(g,"#8a8b84",224+i%3*9,138+(i/3|0)*9,6,6);rect_(g,on?"#d23020":"#0c0c0b",224,125,22,9);if(on)rect_(e,"#fff",224,125,22,9);grime(g,256,256,103,.35)})};

  const gate=(on,blink,pr)=>make(768,256,(g,e)=>{rect_(g,"#55544c",0,0,768,256);
    plate(g,0,0,768,34,"#44433c");for(let x=20;x<768;x+=52)bolt(g,x,17,6);
    plate(g,0,34,62,208,"#4b4a43");plate(g,706,34,62,208,"#4b4a43");
    for(const x of[62,706-30]){const gr=g.createLinearGradient(x,0,x+30,0);gr.addColorStop(0,"#222");gr.addColorStop(.4,"#b4b2a8");gr.addColorStop(1,"#1d1d1b");rect_(g,gr,x,38,30,204);for(const y of[60,126,196])plate(g,x-4,y,38,16,"#2f2e2a")}
    plate(g,96,40,286,200,"#737269");plate(g,386,40,286,200,"#737269");rect_(g,"#0a0a09",380,40,8,200);
    for(const x0 of[108,398]){for(const y of[52,136])plate(g,x0,y,262,70,"#6a695f","rgba(0,0,0,.4)","rgba(255,255,255,.18)");for(let x=x0+12;x<x0+262;x+=47){bolt(g,x,46);bolt(g,x,129);bolt(g,x,213)}}
    hazard(g,96,218,576,22);
    for(const x of[124,404])plate(g,x,108,240,22,"#3d3c36");for(const x of[180,330,438,588])plate(g,x,100,26,38,"#96948a");
    disc(g,"#1a1917",384,148,66);disc(g,"#7b7970",384,148,60);for(let i=0;i<8;i++){const a=i*TAU/8;line(g,"#2a2925",12,[[384+Math.cos(a)*30,148+Math.sin(a)*30],[384+Math.cos(a)*56,148+Math.sin(a)*56]])}
    ring(g,"#34322d",384,148,56,10);disc(g,"#d8d4c4",384,148,31);ring(g,"#111",384,148,31,4);for(let i=0;i<=8;i++){const a=Math.PI*.75+i*Math.PI*1.5/8;line(g,i<3?"#a01d12":"#222",3,[[384+Math.cos(a)*20,148+Math.sin(a)*20],[384+Math.cos(a)*27,148+Math.sin(a)*27]])}
    const na=Math.PI*(pr?2.05:.75);line(g,pr?"#1d8a3a":"#c01f10",5,[[384,148],[384+Math.cos(na)*24,148+Math.sin(na)*24]]);disc(g,"#111",384,148,5);txt(g,pr?"bar 9":"bar 0",384,165,10,"#222");
    if(on)disc(e,"rgba(255,255,255,.9)",384,148,29);
    for(const x of[150,618]){rect_(g,"#1a1916",x-62,52,124,46);txt(g,"S-03",x,76,38,"#e8e3cc")}
    for(const x of[31,737]){lamp(g,e,x,62,16,"#ff2a18",on&&blink&&!pr);lamp(g,e,x,108,10,"#38d060",pr);
      line(g,"#161513",8,[[x,130],[x+(x<384?14:-14),170],[x,242]])}
    for(let i=0;i<4;i++){line(g,"rgba(230,226,214,.7)",3,[[228+i*14,150],[212+i*14,208]])}
    g.save();g.translate(532,178);g.fillStyle="rgba(110,20,14,.72)";disc(g,g.fillStyle,0,8,13);for(let i=0;i<5;i++)line(g,"rgba(110,20,14,.72)",6,[[(i-2)*6,2],[(i-2)*11,-20+Math.abs(i-2)*5]]);g.restore();
    rect_(g,"#1f1e1b",0,242,768,14);grime(g,768,256,107,.8)});

  const liftDoor=on=>make(512,256,(g,e)=>{concrete(g,512,256,109);plate(g,40,22,432,222,"#4c4c47");
    for(const x of[58,258]){plate(g,x,54,196,190,"#8b8b83");for(let i=x+18;i<x+190;i+=24){rect_(g,"rgba(255,255,255,.16)",i,58,5,182);rect_(g,"rgba(0,0,0,.22)",i+5,58,3,182)}}
    rect_(g,"#070706",253,54,6,190);plate(g,196,26,120,24,"#17171a");for(const[x,d]of[[226,-1],[286,1]]){g.fillStyle=on&&d>0?"#35d35c":"#34332f";const f=c=>{c.beginPath();c.moveTo(x-9,38+d*-7);c.lineTo(x+9,38+d*-7);c.lineTo(x,38+d*7);c.fill()};f(g);if(on&&d>0){e.fillStyle="#fff";f(e)}}
    hazard(g,58,230,396,12);plate(g,482,118,20,48,"#2a2a27");lamp(g,e,492,132,6,"#35d35c",on);grime(g,512,256,113,.6)});

  const panel=(on,pressed,blink,pr)=>make(256,256,(g,e)=>{concrete(g,256,256,127);plate(g,34,34,188,196,"#4a5058");for(const[x,y]of[[44,44],[212,44],[44,220],[212,220]])bolt(g,x,y);
    plate(g,56,52,144,70,"#101110");const sc=on?(pressed?"#4a0d08":"#0d3a1c"):"#0b0c0b";rect_(g,sc,62,58,132,58);
    if(on){if(pr){rect_(g,"#0d3a1c",62,58,132,58)}rect_(e,"rgba(255,255,255,.85)",62,58,132,58);if(pr){txt(g,"9 bar OK",128,87,24,"#6dff8f")}else if(pressed){if(blink)txt(g,"0 bar  !",128,87,24,"#ff5a45")}else{txt(g,"▮▮▮▮▯",128,76,20,"#6dff8f");txt(g,"> _",blink?128:133,101,18,"#6dff8f")}}
    else{line(g,"rgba(255,255,255,.14)",4,[[72,108],[112,64]]);crack(g,150,80,131,5)}
    for(let i=0;i<3;i++)lamp(g,e,72+i*28,140,8,["#38d060","#e0b020","#ff3020"][i],on&&(pressed?i===2&&blink:i===0));
    plate(g,160,132,40,84,"#26282b");rect_(g,"#070707",175,142,10,64);const ly=pressed?196:150;line(g,"#c9c7bd",9,[[180,172],[180,ly]]);disc(g,"#14100e",180,ly,15);disc(g,"#b8281a",180,ly-1,12);
    for(let r=0;r<2;r++)for(let i=0;i<3;i++)plate(g,62+i*30,166+r*28,22,20,"#8b8d88");line(g,"#111",9,[[34,186],[10,186],[0,150]]);hazard(g,34,230,188,10);grime(g,256,256,137,.4)});

  const socket=on=>make(256,256,(g,e)=>{concrete(g,256,256,139);plate(g,26,30,204,208,"#8a6f2c");rect_(g,"#14130f",40,44,176,180);
    hazard(g,26,30,204,14);txt(g,"⚡",70,76,44,"#e0b020");
    for(let i=0;i<3;i++){ring(g,"#a9a79c",120+i*32,78,11,4);disc(g,"#1c1b17",120+i*32,78,8);lamp(g,e,120+i*32,78,5,"#ffd24a",on)}
    if(on){plate(g,56,112,144,96,"#59666c");for(let i=0;i<6;i++)rect_(g,"#1a2022",68+i*14,122,7,44);plate(g,156,122,34,44,"#2b3235");lamp(g,e,173,144,10,"#38e070",true);hazard(g,66,180,124,16);
      for(const x of[70,186]){line(g,"#b23a22",7,[[x,112],[x,96]])}}
    else{rect_(g,"#050504",56,112,144,96);ring(g,"#6e6c62",128,160,0,0);g.setLineDash([10,8]);g.strokeStyle="#b7a45c";g.lineWidth=3;g.strokeRect(60,116,136,88);g.setLineDash([]);
      for(const x of[92,128,164]){plate(g,x-7,142,14,36,"#8b6a3a")}
      line(g,"#8f2a1a",6,[[70,112],[64,150],[86,180],[78,200]]);line(g,"#27496b",6,[[186,112],[196,148],[170,186]]);disc(g,"#d8c07a",78,200,5);disc(g,"#d8c07a",170,186,5)}
    line(g,"#111",10,[[230,150],[256,150]]);grime(g,256,256,149,.5)});

  const flat=(seed,kind)=>make(256,256,(g)=>{rect_(g,"#56564f",0,0,256,256);
    if(kind==="slab"||kind==="crack"){plate(g,3,3,250,250,"#5b5b54","rgba(255,255,255,.1)","rgba(0,0,0,.55)");for(const[x,y]of[[18,18],[238,18],[18,238],[238,238]])bolt(g,x,y,3);if(kind==="crack"){crack(g,40,60,seed,15);crack(g,150,180,seed+1,8);disc(g,"rgba(30,20,12,.3)",170,90,38)}}
    if(kind==="drain"){plate(g,3,3,250,250,"#53534c");plate(g,58,58,140,140,"#2a2a27");for(let x=72;x<190;x+=18){rect_(g,"#060606",x,70,9,116)}for(const[x,y]of[[68,68],[188,68],[68,188],[188,188]])bolt(g,x,y)}
    if(kind==="steel"){plate(g,2,2,252,252,"#4c5153");for(let y=18;y<250;y+=32)for(let x=18;x<250;x+=32){const d=((x+y)/32)&1;line(g,"#80878a",6,[[x-8,y+(d?8:-8)],[x+8,y+(d?-8:8)]])}}
    if(kind==="haz"){plate(g,3,3,250,250,"#5b5b54");hazard(g,0,20,256,56);rect_(g,"#a5832a",0,226,256,10)}
    grime(g,256,256,seed,.8)});
  const floors=[flat(151,"slab"),flat(157,"crack"),flat(163,"drain"),flat(167,"steel"),flat(173,"haz")];
  const ceils=[0,1].map(k=>make(256,256,(g)=>{rect_(g,"#3a3a36",0,0,256,256);plate(g,0,0,256,34,"#57564f");plate(g,0,0,34,256,"#57564f");for(let x=17;x<256;x+=48){bolt(g,x,17);bolt(g,17,x)}
    if(k){for(const[x,c]of[[90,"#6b4a36"],[140,"#545c5e"],[182,"#2b2b28"]]){rect_(g,c,x,0,x>160?12:30,256);rect_(g,"rgba(255,255,255,.2)",x+5,0,4,256);for(let y=20;y<256;y+=90)plate(g,x-5,y,x>160?22:40,14,"#3a3833")}}
    else{plate(g,64,64,162,162,"#44443f","rgba(0,0,0,.5)","rgba(255,255,255,.12)")}grime(g,256,256,179+k,.9)}));

  const ICON=(w,h,fn)=>{const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d",{willReadFrequently:true});fn(g);const d=g.getImageData(0,0,w,h).data,gy=new Uint8Array(w*h),al=new Uint8Array(w*h);
    for(let i=0;i<w*h;i++){gy[i]=.299*d[i*4]+.587*d[i*4+1]+.114*d[i*4+2];al[i]=d[i*4+3]}return{w,h,gy,al,cc:chromaOf(d,w*h,true)}};
  const psu=ICON(128,96,g=>{line(g,"#1b1b19",9,[[28,30],[30,10],[98,10],[100,30]]);plate(g,10,26,108,66,"#66767e");for(let i=0;i<5;i++)rect_(g,"#14191b",20+i*11,38,6,30);plate(g,78,36,32,34,"#2b3235");disc(g,"#38e070",94,52,9);hazard(g,16,74,96,12);line(g,"#b23a22",5,[[20,26],[20,16]]);line(g,"#27496b",5,[[108,26],[108,16]])});
  DECAL.psu=[.55,.42,psu];HASCOL=true;
  const lampSpr=on=>ICON(128,48,g=>{line(g,"#3c3b36",5,[[34,0],[34,12]]);line(g,"#3c3b36",5,[[94,0],[94,12]]);plate(g,8,10,112,14,"#4a4943");
    if(on){rect_(g,"#fff3cf",16,24,96,13)}else{rect_(g,"#34332f",16,24,50,11);g.save();g.translate(70,28);g.rotate(.28);rect_(g,"#2c2b28",0,0,42,10);g.restore();line(g,"#77756a",2,[[66,24],[70,34],[63,42]])}
    for(let x=20;x<116;x+=23)line(g,"#22211e",3,[[x,22],[x,39]]);line(g,"#22211e",3,[[14,39],[114,39]])});
  const beacon=lit=>ICON(48,48,g=>{plate(g,8,2,32,12,"#3f3e38");disc(g,lit?"#ff2614":"#4a1812",24,24,15);disc(g,lit?"#ffb4a0":"#6a3028",19,20,5);for(const x of[12,24,36])line(g,"#181715",3,[[x,13],[x,40]]);line(g,"#181715",3,[[10,31],[38,31]])});
  const lamps={on:lampSpr(true),off:lampSpr(false),red:beacon(true),dark:beacon(false)};

  const rust=(g,seed)=>{rect_(g,"#4d443c",0,0,256,256);for(let x=0;x<256;x+=64){plate(g,x+1,0,62,256,"#554b42","rgba(255,255,255,.08)","rgba(0,0,0,.45)");for(let y=16;y<256;y+=56)bolt(g,x+10,y,3)}grime(g,256,256,seed,1.6)};
  const hpipe=(g,y,h,c)=>{rect_(g,"rgba(0,0,0,.5)",0,y+h-2,256,9);const gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,"#1c1a17");gr.addColorStop(.3,c);gr.addColorStop(.42,"#cfc6b4");gr.addColorStop(.6,c);gr.addColorStop(1,"#171513");rect_(g,gr,0,y,256,h)};
  const flange=(g,x,y,h)=>{plate(g,x,y-5,20,h+10,"#57514a");bolt(g,x+10,y+1,3);bolt(g,x+10,y+h-1,3)};
  const pwalls=[
    make(256,256,(g)=>{rust(g,201);hpipe(g,34,38,"#7a4a32");hpipe(g,96,22,"#5c6466");hpipe(g,188,46,"#4e5a4c");flange(g,40,34,38);flange(g,180,188,46);flange(g,118,96,22);grime(g,256,256,203,.6)}),
    make(256,256,(g)=>{rust(g,211);hpipe(g,20,20,"#5c6466");hpipe(g,204,30,"#7a4a32");for(const x of[60,170]){const gr=g.createLinearGradient(x,0,x+30,0);gr.addColorStop(0,"#191715");gr.addColorStop(.4,"#8a5a3c");gr.addColorStop(.55,"#c9bda8");gr.addColorStop(1,"#161412");rect_(g,gr,x,0,30,256);for(const y of[52,170])plate(g,x-5,y,40,14,"#4d463f")}
      disc(g,"#d8d4c4",128,126,22);ring(g,"#111",128,126,22,5);line(g,"#c01f10",3,[[128,126],[116,138]]);grime(g,256,256,213,.6)}),
    make(256,256,(g)=>{rust(g,221);hpipe(g,44,30,"#4e5a4c");hpipe(g,172,30,"#5c6466");for(let i=0;i<4;i++)line(g,"rgba(228,222,205,.8)",4,[[82+i*24,88],[64+i*24,160]]);grime(g,256,256,223,.7)}),
  ];
  const VC=["#b8301f","#c99a1d","#2f6fa8"];
  const valve=(i,frame,done)=>make(256,256,(g,e)=>{rust(g,231+i);hpipe(g,116,44,"#5c6466");plate(g,54,40,148,190,"#39362f");for(const[x,y]of[[66,52],[190,52],[66,218],[190,218]])bolt(g,x,y,5);
    txt(g,["I","II","III"][i],128,62,30,"#e4dfc9");const a0=frame*Math.PI/12;
    disc(g,"rgba(0,0,0,.45)",136,148,62);ring(g,VC[i],128,140,56,16);ring(g,"rgba(255,255,255,.3)",128,140,62,2);for(let k=0;k<4;k++){const a=a0+k*Math.PI/2;line(g,VC[i],13,[[128,140],[128+Math.cos(a)*52,140+Math.sin(a)*52]])}disc(g,"#2a2723",128,140,17);bolt(g,128,140,9);
    lamp(g,e,128,212,11,done?"#38e070":"#ff3020",true);hazard(g,54,230,148,12)});
  const pump=(n,on)=>make(256,256,(g,e)=>{rust(g,241);plate(g,24,26,208,212,"#4a524e");for(const[x,y]of[[36,38],[220,38],[36,226],[220,226]])bolt(g,x,y,5);
    disc(g,"#181715",128,94,56);disc(g,"#ddd8c6",128,94,48);for(let k=0;k<=8;k++){const a=Math.PI*.75+k*Math.PI*1.5/8;line(g,k<3?"#a01d12":"#222",4,[[128+Math.cos(a)*34,94+Math.sin(a)*34],[128+Math.cos(a)*43,94+Math.sin(a)*43]])}
    const a=Math.PI*(on?2.05:.75);line(g,"#c01f10",6,[[128,94],[128+Math.cos(a)*38,94+Math.sin(a)*38]]);disc(g,"#111",128,94,7);txt(g,"bar",128,118,13,"#222");disc(e,"rgba(255,255,255,.8)",128,94,46);
    for(let k=0;k<3;k++)lamp(g,e,80+k*48,172,11,VC[k],k<n);rect_(g,"#0c0c0b",104,196,48,34);line(g,"#c9c7bd",9,[[128,222],[128,on?232:198]]);disc(g,"#b8281a",128,on?228:196,14);hazard(g,24,238,208,14)});
  const steam=f=>ICON(96,160,g=>{plate(g,30,150,36,10,"#3a3833");const r=mulberry(f+7);for(let i=0;i<46;i++){const y=r()*140,w=8+(140-y)*.2;disc(g,`rgba(228,232,232,${.1+r()*.2})`,48+(r()-.5)*(140-y)*.45,148-(140-y),w*(.5+r()*.7))}});
  DECAL.steam0=[.7,1,steam(0)];DECAL.steam1=[.7,1,steam(1)];
  const lwall=v=>make(256,256,(g)=>{rect_(g,"#6d6a5e",0,0,256,256);for(let x=0;x<256;x+=32){rect_(g,"rgba(0,0,0,.14)",x,0,14,170)}rect_(g,"#4b4334",0,170,256,86);rect_(g,"#8a7c5c",0,166,256,7);
    if(v){for(const y of[70,160]){plate(g,20,y,216,26,"#77705f");plate(g,26,y-12,58,18,"#cfc9b6");plate(g,84,y-6,146,16,"#56616a")}for(const x of[14,232])plate(g,x,34,12,212,"#3d3a33");for(let y=80;y<240;y+=26)plate(g,208,y,30,5,"#3d3a33")}
    else{plate(g,42,56,70,86,"#2c2a26");rect_(g,"#b9b19a",50,64,54,70);disc(g,"#6b6354",77,90,13);rect_(g,"#6b6354",62,104,30,30);line(g,"#7a241a",5,[[60,74],[96,124]]);line(g,"#7a241a",5,[[96,74],[60,124]]);for(let i=0;i<4;i++)line(g,"rgba(40,20,12,.8)",4,[[160+i*15,60],[140+i*15,150]])}
    rect_(g,"#23221e",0,242,256,14);grime(g,256,256,251+v,1.1)});
  const board=gone=>make(256,256,(g,e)=>{rect_(g,"#5f5c51",0,0,256,256);plate(g,18,30,220,190,"#6b4b2c");rect_(g,"#3c4a3a",30,42,196,166);txt(g,"СМЕНА 3",128,58,22,"#e6e0c8");
    let num=0;for(let j=0;j<3;j++)for(let i=0;i<4;i++){const x=42+i*45,y=76+j*42;rect_(g,"#d6d0bc",x,y,34,36);disc(g,"#5a554a",x+17,y+13,7);rect_(g,"#5a554a",x+8,y+20,18,11);if(!(i===2&&j===2)&&gone.includes(++num))line(g,"#a01d12",4,[[x+3,y+3],[x+31,y+33]])}
    rect_(g,"#101010",132,160,34,36);txt(g,"?",149,179,26,"#ff5040");rect_(e,"rgba(255,255,255,.9)",132,160,34,36);grime(g,256,256,257,.6)});
  const shelf=v=>make(256,256,(g)=>{rect_(g,"#1b1a17",0,0,256,256);const r=mulberry(300+v);for(const y of[76,158,240]){let x=12;while(x<232){const w=30+r()*52,h=34+r()*34,c=["#7a6238","#56604f","#6b4a36","#4e5a64","#837c6a"][r()*5|0];if(x+w>244)break;
        if(r()<.28){ring(g,"#111",x+w/2,y-20,19,4);disc(g,c,x+w/2,y-20,18)}else{plate(g,x,y-h,w,h,c);line(g,"rgba(20,14,8,.5)",3,[[x+4,y-h+4],[x+w-4,y-4]]);rect_(g,"#c9c2a8",x+8,y-h+10,Math.min(26,w-14),12)}x+=w+4+r()*14}
      plate(g,0,y,256,11,"#6e6c62")}for(const x of[0,246])plate(g,x,0,10,256,"#5a584f");grime(g,256,256,301+v,.9)});
  const safe=taken=>make(256,256,(g,e)=>{rect_(g,"#3f3e38",0,0,256,256);plate(g,36,34,184,200,"#56606a");for(const[x,y]of[[48,46],[208,46],[48,222],[208,222]])bolt(g,x,y,5);
    rect_(g,"#0c0d0e",62,66,132,100);if(!taken){plate(g,90,94,76,48,"#d9d4c0");rect_(g,"#c99a1d",98,104,20,16);rect_(g,"#3a3a36",124,106,34,5);rect_(g,"#3a3a36",124,118,26,5);rect_(e,"rgba(255,255,255,.9)",90,94,76,48)}
    else txt(g,"—",128,118,40,"#555");lamp(g,e,128,192,12,taken?"#38e070":"#ff3020",true);hazard(g,36,222,184,12);grime(g,256,256,311,.5)});
  const tiles=v=>make(256,256,(g)=>{rect_(g,"#a9b0a6",0,0,256,256);for(let y=0;y<240;y+=40)for(let x=0;x<256;x+=40){rect_(g,"#6f766e",x,y,40,2);rect_(g,"#6f766e",x,y,2,40)}
    rect_(g,"#3f6b58",0,160,256,8);if(v){plate(g,60,44,136,96,"#c9c7ba");rect_(g,"#202a26",72,56,112,72);for(let i=0;i<3;i++){disc(g,"#7d8a80",92+i*36,92,13);rect_(g,"#7d8a80",82+i*36,104,20,20)}}
    else{crack(g,190,30,61,6)}rect_(g,"#23221e",0,242,256,14);grime(g,256,256,401+v,.8)});
  const term=done=>make(256,256,(g,e)=>{rect_(g,"#a9b0a6",0,0,256,256);plate(g,28,30,200,150,"#4a4f4c");const sc=done?"#0d3a1c":"#10283a";rect_(g,sc,42,44,172,118);rect_(e,"rgba(255,255,255,.9)",42,44,172,118);
    txt(g,done?"OPEN":"LOCKED",128,84,30,done?"#6dff8f":"#8fd0ff");txt(g,"> _",128,128,22,done?"#6dff8f":"#8fd0ff");plate(g,50,188,156,30,"#2c302e");for(let i=0;i<9;i++)rect_(g,"#c9c7ba",58+i*16,196,12,12);rect_(g,"#23221e",0,242,256,14);grime(g,256,256,409,.4)});
  const cache=new Map(),lazy=(k,f)=>{let v=cache.get(k);if(!v){v=f();cache.set(k,v)}return v};
  lazy("g00",()=>gate(false,false,false));lazy("g110",()=>gate(true,true,false));lazy("p000",()=>panel(false,false,false));lazy("s0",()=>socket(false));lazy("s1",()=>socket(true));
  const front={"14:15":[1,0],"36:15":[-1,0],"16:32":[0,-1],"34:32":[0,-1]};
  const fmap=new Uint8Array(SZ*SZ);for(let y=0;y<SZ;y++)for(let x=0;x<SZ;x++){const h=(x*7+y*13+x*y)%17;fmap[y*SZ+x]=h===3?1:h===8?2:(x<14?3:0)}
  for(let x=19;x<=21;x++)fmap[15*SZ+x]=4;fmap[20*SZ+20]=2;

  const flats=(y0,y1,zh,sg,isFloor,o)=>{const{hor,cx,cy,dx_,dy_,plx,ply,cc,ROWBG}=o;
    for(let y=y0;y<y1;y++){const dy=(y-hor)*sg,bv=ROWBG[y];if(!(bv>=1))continue;const d=PROJ*zh/dy,sx=2*plx*d/RW,sy=2*ply*d/RW;let fx=cx+(dx_-plx)*d,fy=cy+(dy_-ply)*d,j=y*RW;
      for(let c=0;c<RW;c++,j++,fx+=sx,fy+=sy){const ix=fx|0,iy=fy|0,T=isFloor?floors[(o.fmap||fmap)[(iy*SZ+ix)%(SZ*SZ)]|0]||floors[0]:ceils[(ix%3===0)?1:0],ti=(((fy*TS)|0)&(TS-1))*TS+(((fx*TS)|0)&(TS-1));
        buf[j]=Math.min(255,bv*T.a[ti]*2.3);if(cc&&T.cc){chR[j]=T.cc.r[ti]*CS;chG[j]=T.cc.g[ti]*CS;chB[j]=T.cc.b[ti]*CS}}}};

  const column=(gm,c,o)=>{const{t,wx,side,mx,my,rdx,rdy,h,top,gg,cc,perp,f}=o,L=gm.level,b=gm.bk,on=b.power,blink=Math.floor(gm.t*2)%2===0;
    const flip=(side===0&&rdx<0)||(side===1&&rdy>0);let u=flip?1-wx:wx,T;
    const nx=side===0?mx-(rdx<0?-1:1):mx,ny=side===1?my-(rdy<0?-1:1):my;
    if(L.kind){
      if(L.kind==="lab"&&(t===8||t===1)){const q=(mx*5+my*3)%5===0?1:0;T=t===8?lazy("term"+ +b.lab.done,()=>term(b.lab.done)):lazy("tl"+q,()=>tiles(q))}
      else if(t===2){const fr=L.front[mx+":"+my];T=fr&&nx-mx===fr[0]&&ny-my===fr[1]?locker:lockerSide}
      else if(t===3)T=lazy(L.kind+"d",()=>doors[L.kind](false));
      else if(t===8)T=L.kind==="living"?lazy("board"+L.gone,()=>board(L.gone||[])):lazy("case"+ +b.card,()=>safe(b.card));
      else{const k=(mx*5+my*3)%4;T=L.kind==="living"?lazy("lw"+(k===1?1:0),()=>lwall(k===1?1:0)):lazy("sw"+k,()=>shelf(k))}}
    else if(L.pipes){
      if(t===2){const fr=L.front[mx+":"+my];T=fr&&nx-mx===fr[0]&&ny-my===fr[1]?locker:lockerSide}
      else if(t===3)T=lazy("pipes0",()=>doors.pipes(false));
      else if(t===8){const i=L.valves[mx+":"+my];if(i!==undefined){const q=b.valves[i],dn=q>=PIPE.need,fr=Math.floor(q*7)%6;T=lazy("v"+i+fr+ +dn,()=>valve(i,fr,dn))}
        else{const n=b.valves.filter(q=>q>=PIPE.need).length;T=lazy("u"+n+ +b.pressure,()=>pump(n,b.pressure))}}
      else T=pwalls[[0,1,0,2,1,0,0,1][(mx*5+my*3)&7]]}
    else if(t===4){u=cl((mx-19+u)/3,0,.999);if(b.open>0){const gap=Math.min(.42,b.open/8);if(Math.abs(u-.5)<gap){for(let y=Math.max(0,top);y<Math.min(RH,top+h);y++){const j=y*RW+c;buf[j]=Math.max(0,230-Math.abs(u-.5)/gap*200);EM[j]=buf[j];if(cc){chR[j]=1;chG[j]=1;chB[j]=.92}}return}u=u<.5?u+gap:u-gap}
      const pr=b.pressure,bl=on&&blink&&!pr;T=lazy("g"+ +on+ +bl+ +pr,()=>gate(on,bl,pr))}
    else if(t===5){u=cl((my-22+u)/2,0,.999);T=lazy("l"+ +on,()=>liftDoor(on))}
    else if(t===2){const fr=front[mx+":"+my];T=fr&&nx-mx===fr[0]&&ny-my===fr[1]?locker:lockerSide}
    else if(t===3){const w=BK.wings.find(w=>w.x===mx&&w.y===my),id=w?w.id:"store";T=lazy(id+ +on,()=>doors[id](on))}
    else if(t===8){if(mx===BK.sock[0])T=lazy("s"+ +on,()=>socket(on));else{const pr=on&&b.step>=4,bl=on&&blink,ok=b.pressure;T=lazy("p"+ +on+ +pr+ +bl+ +ok,()=>panel(on,pr,bl,ok))}}
    else{const inRoom=(mx===18||mx===22)&&(my===18||my===22);T=inRoom?pillar:walls[[0,1,0,2,0,3,1,0][(mx*5+my*3)&7]]}
    const tu=Math.min(T.w-1,(u*T.w)|0),C=cc?T.cc:null,a=Math.max(0,top),z=Math.min(RH,top+h),sh=side?.82:1,fog=gg,ef=Math.min(1,f*2.2);
    for(let y=a;y<z;y++){const ti=Math.min(T.h-1,((y-top)*T.h/h)|0)*T.w+tu,j=y*RW+c;buf[j]=Math.min(255,fog*T.a[ti]);
      if(C){chR[j]=C.r[ti]*CS;chG[j]=C.g[ti]*CS;chB[j]=C.b[ti]*CS}else if(cc){chR[j]=chG[j]=chB[j]=1}
      if(T.em&&T.em[ti])EM[j]=T.em[ti]*ef}
    if(t===1&&L.cable.has(nx+":"+ny)){const th=Math.max(2,Math.floor(h*.055)),y0=top+Math.floor(h*.58),clamp=(wx*2)%1<.09,along=mx+my+wx,pulse=on&&((along*1.2-gm.t*1.6)%1+1)%1<.18,sag=Math.round(Math.sin(wx*Math.PI)*h*.018);
      for(let k=0;k<th+(clamp?4:0);k++){const y=y0+sag+k-(clamp?2:0);if(y<0||y>=RH)continue;const j=y*RW+c,q=k/th,v=clamp?gg*1.1:gg*(q<.3?.75:q<.55?.42:.14);buf[j]=Math.min(255,v);if(cc){chR[j]=clamp?1:1.15;chG[j]=1;chB[j]=clamp?1:.8}
        if(pulse&&!clamp&&q<.6){EM[j]=190*ef;if(cc){chR[j]=.55;chG[j]=1.5;chB[j]=.7}}}}};

  const fixtures=(gm,o)=>{const{cx,cy,dx_,dy_,hor,pz,hg,zb,cc}=o,on=gm.bk.power,L=gm.level,lit=L.floors[0].lamps,list=[];
    const bl=Math.floor(gm.t*1.4)%2===0;
    if(L.room){for(const p of L.lampPos)list.push(L.pipes&&gm.bk.pressure?[p,bl?lamps.red:lamps.dark,.2,.2,bl,hg-.5-pz]:[p,L.dark>0?lamps.dark:lamps.on,.6,.22,!(L.dark>0),hg-.5-pz])}
    else{for(const p of BK.full.concat([BK.bad])){const l=on&&lit.includes(p);list.push([p,l?lamps.on:lamps.off,.8,.3,l,hg-.5-pz])}
      for(const p of BK.dim)list.push([[p[0]+.7,p[1]],!on&&bl?lamps.red:lamps.dark,.2,.2,!on&&bl,hg-.5-pz])}
    for(const[[lx,ly],sp,wu,hu,l,up]of list){const sx=lx-cx,sy=ly-cy,d=sx*dx_+sy*dy_;if(d<.45||d>14)continue;const lat=-sx*dy_+sy*dx_,scx=RW/2*(1+lat/(d*K)),sw=Math.floor(PROJ*wu/d),sh=Math.floor(PROJ*hu/d),ys=hor-Math.floor(PROJ*up/d),x0=Math.floor(scx-sw/2);if(sw<2||sh<2)continue;
      const br=Math.max(0,1-d/15);
      for(let c=Math.max(0,x0);c<Math.min(RW,x0+sw);c++){if(d>=zb[c])continue;const u=Math.floor((c-x0)*sp.w/sw);
        for(let y=Math.max(0,ys);y<Math.min(RH,ys+sh);y++){const i=Math.floor((y-ys)*sp.h/sh)*sp.w+u,a=sp.al[i];if(!a)continue;const j=y*RW+c,glow=l&&sp.gy[i]>60;buf[j]=sp.gy[i]*br*(glow?1:.8);if(glow)EM[j]=sp.gy[i]*br;if(cc)pcol(j,a,sp,i)}}}};

  return BKART={EM,flats,column,fixtures}}
const CRACKM=(()=>{const c=document.createElement("canvas");c.width=c.height=128;const g=c.getContext("2d",{willReadFrequently:true}),r=mulberry(12);g.lineCap="round";
  const out=new Uint8Array(16384);
  for(let st=4;st>=1;st--){g.clearRect(0,0,128,128);g.strokeStyle="#fff";
    for(let i=0;i<(st===1?3:4);i++){let x=64,y=64,a=r()*6.283;g.lineWidth=st===1?2.6:2;g.beginPath();g.moveTo(x,y);
      for(let k=0,n=st===1?4:3+st*2;k<n;k++){a+=(r()-.5)*1.3;x+=Math.cos(a)*7;y+=Math.sin(a)*7;g.lineTo(x,y)}g.stroke()}
    const d=g.getImageData(0,0,128,128).data;for(let i=0;i<16384;i++)if(d[i*4+3]>100)out[i]=st}
  return out})();
const NOONE={id:null,x:-99,y:-99,floor:-1,hidden:true,torch:false,sprinting:false};
const SCN=["scn.0","scn.1","scn.2"];
class Monster{
  constructor(pos,f,type,D){this.D=D||DIFF.hard;this.sawT=0;this.roam=null;this.bcnt=0;this.bneed=0;this.type=type||0;this.prox=0;this.aud=0;this.aud_run=0;this.ch={a:new Ch,b:new Ch};this.reposition(pos,f);this.stair_cd=0;this.lost_t=0;this.linger=0;this.linger_total=0;this.repath=0;this.last_known=pos;this.sniff=0;this.sniffId=null;this.freeze=0;this.lit=0;this.rage=0;this.ragecd=0;this.slow=0;this.stun=0;this.wait=0;this.bash=0;this.bt=0;this.g=null}
  reposition(pos,f){this.x=pos[0];this.y=pos[1];this.floor=f;this.state=PATROL;this.path=[];this.goal=null;this.patrol_target=null;this.patrol_stairs=false;
    this.cross=false;this.arrived=false;this.lurk=0;this.grace=this.D.ai.grace;this.sawT=0;this.roam=null;this.seen=false;this.freeze=this.rage=this.slow=this.stun=this.wait=this.bash=0}
  alert(p){if(this.state!==CHASE)this.state=SEARCH;this.roam=null;this.last_known=p;this.arrived=false;this.cross=false;this.linger=0;this.path=[];this.goal=null;this.freeze=0;this.wait=0}
  go_stairs(L){this.state=SEARCH;this.last_known=[L.stairs.x,L.stairs.y];this.arrived=false;this.cross=true;this.lost_t=0;this.path=[];this.goal=null}
  change_floor(L){this.floor=1-this.floor;this.x=L.stairs_exit[this.floor][0];this.y=L.stairs_exit[this.floor][1];this.path=[];this.goal=null;
    this.patrol_target=null;this.patrol_stairs=false;this.stair_cd=10;this.grace=Math.max(this.grace,2)}
  move(wx,wy,sp,dt){const dx=wx-this.x,dy=wy-this.y,d=hyp(dx,dy);if(d<1e-6)return;const s=Math.min(d,sp*dt);this.x+=dx/d*s;this.y+=dy/d*s}
  goto(tx,ty,sp,dt,L,direct){
    if(direct){this.move(tx,ty,sp,dt);return false}
    this.repath-=dt;const goal=[Math.floor(tx),Math.floor(ty)];
    if(this.repath<=0||!this.goal||goal[0]!==this.goal[0]||goal[1]!==this.goal[1]){this.path=L.path_to([Math.floor(this.x),Math.floor(this.y)],goal,this.floor);this.goal=goal;this.repath=this.D.ai.repath}
    while(this.path.length&&hyp(this.path[0][0]+.5-this.x,this.path[0][1]+.5-this.y)<.12)this.path.shift();
    if(!this.path.length)return true;
    {const nx=this.path[0],B=this.D.bash;if(L.floors[this.floor].grid[nx[1]][nx[0]]===3){
      if(!B.on){this.path=[];this.goal=null;return false}
      if(hyp(nx[0]+.5-this.x,nx[1]+.5-this.y)<1.15){
        if(this.bash===0&&B.hits){this.bt=B.lead;this.bcnt=0;this.bneed=ri(B.hits[0],B.hits[1])}
        this.bash+=dt;this.bt-=dt;if(this.bt<=0){this.bt=B.iv;this.bcnt++;this.g.door_bash(this,nx)}
        const wm=L.wedge.has(this.floor+":"+nx[0]+":"+nx[1])?2.5:1;
        if(B.hits?this.bcnt>=Math.ceil(this.bneed*wm):this.bash>=B.time*wm){this.bash=0;this.g.door_break(this.floor,nx)}return false}}this.bash=0}
    this.move(this.path[0][0]+.5,this.path[0][1]+.5,sp,dt);return false}
  roam_near(dt,L,SP){const A=this.D.ai,c0=this.last_known;
    if(this.roam&&!this.goto(this.roam[0],this.roam[1],SP*A.searchSp,dt,L))return;
    this.roam=null;for(let i=0;i<14;i++){const c=pick(L.cells),cx=c[0]+.5,cy=c[1]+.5;if(hyp(cx-c0[0],cy-c0[1])<=A.searchR&&!L.in_safe(cx,cy,this.floor)){this.roam=[cx,cy];return}}}
  update(dt,g){const L=g.level,P=g.mps[this.type],A=this.D.ai;this.g=g;this.stair_cd=Math.max(0,this.stair_cd-dt);this.grace=Math.max(0,this.grace-dt);
    this.slow=Math.max(0,this.slow-dt);this.rage=Math.max(0,this.rage-dt);this.ragecd=Math.max(0,this.ragecd-dt);
    if(this.stun>0){this.stun-=dt;this.seen=false;return}
    const mul=(this.rage>0?1.3:1)*(this.slow>0?.45:1)*(g.fstate==="long"?A.dark:1),SP=P.sp*mul,PT=P.pat*mul*(this.type===2&&this.patrol_stairs?1.35:1);
    let best=null,litT=null;
    for(const t of g.targets()){const s=this.floor===t.floor,d=s?hyp(t.x-this.x,t.y-this.y):99,sf=L.in_safe(t.x,t.y,t.floor),ok=s&&!t.hidden&&!sf,vk=t.shadow?.33:1;
      let sn=ok&&d<(t.torch?P.vt:P.vn)*vk&&L.losM(this.x,this.y,t.x,t.y,this.floor),hd=ok&&t.sprinting&&d<P.hr;
      if(this.freeze>0&&ok&&(d<4.2||(t.torch&&d<P.vt&&L.losM(this.x,this.y,t.x,t.y,this.floor))))this.freeze=0;
      if(this.type===1&&ok&&t.torch&&t.angle!=null&&d<P.vt&&Math.abs(angD(t.angle,Math.atan2(this.y-t.y,this.x-t.x)))<.45&&L.losM(this.x,this.y,t.x,t.y,this.floor))litT=t;
      if(this.grace>0)sn=hd=false;
      const sc=this.sniff>0&&t.id===this.sniffId?3:sn?2:hd?1:0;
      if(!best||sc>best.sc||(sc===best.sc&&d<best.d))best={t,s,d,sf,sn,hd,sc}}
    if(!best)best={t:NOONE,s:false,d:99,sf:false,sn:false,hd:false,sc:0};
    const p=best.t,same=best.s,dist=best.d,seen=best.sn,heard=best.hd;this.seen=seen;
    if(this.type===1){if(litT&&this.ragecd<=0&&this.rage<=0){this.lit+=dt;if(this.lit>1.5){this.lit=0;this.rage=7;this.ragecd=20;this.state=CHASE;this.cross=false;this.lost_t=0;this.last_known=[litT.x,litT.y];g.rage_fx(this)}}else this.lit=Math.max(0,this.lit-dt*1.5)}
    if(this.cross&&same)this.cross=false;
    if(seen){this.sawT+=dt;if(this.state===CHASE||this.sawT>=A.react){this.state=CHASE;this.cross=false;this.lost_t=0;this.last_known=[p.x,p.y]}}
    else{this.sawT=Math.max(0,this.sawT-dt);if(heard&&this.state!==CHASE)this.alert([p.x,p.y])}
    if(this.sniff>0){this.sniff-=dt;if(best.sc===3){if(same){this.state=CHASE;this.lost_t=0;this.cross=false;this.last_known=[p.x,p.y]}else if(!this.cross)this.go_stairs(L)}}
    if(this.state===CHASE&&!same)this.go_stairs(L);
    if(this.state===CHASE&&!seen){this.lost_t+=dt;if(this.lost_t>A.lose){this.state=SEARCH;this.arrived=false;this.linger=0}}
    if(this.state===CHASE){seen?this.goto(p.x,p.y,SP,dt,L,dist<A.direct):this.goto(this.last_known[0],this.last_known[1],SP,dt,L)}
    else if(this.state===SEARCH){
      if(!this.arrived){if(this.goto(this.last_known[0],this.last_known[1],this.cross?SP:SP*A.searchSp,dt,L)){this.arrived=true;this.roam=null;this.linger=0;this.linger_total=rnd(A.linger[0],A.linger[1]);
        if(this.cross){this.cross=false;this.change_floor(L);this.last_known=[this.x,this.y]}}}
      else{this.linger+=dt;if(same&&p.hidden&&dist<2.6){this.lurk+=dt;if(this.lurk>A.lurk){this.lurk=0;g.hit(this,p);return}}else if(A.searchR>0)this.roam_near(dt,L,SP);
        if(this.linger>this.linger_total){this.state=PATROL;this.patrol_target=null;this.lurk=0}}}
    else if(this.freeze>0)this.freeze-=dt;
    else if(this.wait>0)this.wait-=dt;
    else{
      if(!this.patrol_target){this.patrol_stairs=false;
        if(this.stair_cd<=0&&R()<(this.type===2?(same?.4:.7):(same?.12:.5))){this.patrol_target=[L.stairs.x,L.stairs.y];this.patrol_stairs=true}
        else{this.patrol_target=[1.5,1.5];const wd=A.wanderP>0&&R()<A.wanderP;
          for(let i=0;i<(wd?40:20);i++){const c=pick(L.cells),cx=c[0]+.5,cy=c[1]+.5,dd=hyp(cx-this.x,cy-this.y);
            if(!L.in_safe(cx,cy,this.floor)&&(wd?dd>1.5&&dd<A.wanderR:dd>8)){this.patrol_target=[cx,cy];break}}
          if(A.idleP>0&&R()<A.idleP)this.wait=rnd(A.idleT[0],A.idleT[1])}
        if(this.type===0&&this.grace<=0&&!this.patrol_stairs&&R()<A.freezeP)this.freeze=rnd(5,9)}
      if(this.freeze<=0&&this.goto(this.patrol_target[0],this.patrol_target[1],PT,dt,L)){
        if(this.patrol_stairs){if(this.type===2&&R()<.5){this.wait=rnd(5,9);this.patrol_stairs=false;this.patrol_target=null}else this.change_floor(L)}else this.patrol_target=null}}
    if(same&&!p.hidden&&this.grace<=0&&dist<.75)g.hit(this,p)}
}

const world=document.createElement("canvas");world.width=RW;world.height=RH;
const wctx=world.getContext("2d"),wimg=wctx.createImageData(RW,RH),u32=new Uint32Array(wimg.data.buffer),buf=new Uint8ClampedArray(RW*RH),zb=new Float32Array(RW),ROWBG=new Uint8Array(RH),chR=new Float32Array(RW*RH),chG=new Float32Array(RW*RH),chB=new Float32Array(RW*RH);
const mkBGS=()=>[7,11].map(R=>{const a=new Uint8Array(RH+8),hor=(RH+8)>>1;for(let y=0;y<RH+8;y++){const dy=Math.abs(y-hor);
  a[y]=dy<1?0:255*Math.pow(Math.max(0,1-(PROJ*.5/dy)/R),1.4)*(y>hor?.34:.22)}return a});
let BGS=mkBGS();
const VIG=new Float32Array(RW*RH);for(let y=0;y<RH;y++)for(let x=0;x<RW;x++){const dx=(x-RW/2)/(RW/2),dy=(y-RH/2)/(RH/2),
  a=Math.pow(cl((Math.sqrt(dx*dx*.8+dy*dy*1.1)-.45)/.85,0,1),1.6);VIG[y*RW+x]=1-Math.floor(a*235)/255}
const GRAIN=Array.from({length:8},()=>{const a=new Uint8Array(RW*RH);for(let i=0;i<a.length;i++)a[i]=Math.random()*32;return a});
const VAR=Array.from({length:256},()=>rnd(.88,1.06));
const TS=256,TEX={floor:null,wall:null,ceil:null,closet:null,door:null,gate:null,lift:null},TEXC={},TK={2:"closet",3:"door",4:"gate",5:"lift"};
let HASCOL=false,CCON=false;const CS=.02;
function imgPix(im,w,h){const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d",{willReadFrequently:true});g.drawImage(im,0,0,w,h);return g.getImageData(0,0,w,h).data}
function chromaOf(d,n,useA){const r=new Uint8Array(n),g=new Uint8Array(n),b=new Uint8Array(n);let col=false;
  for(let i=0;i<n;i++){const R=d[i*4],G=d[i*4+1],B=d[i*4+2],L=.299*R+.587*G+.114*B+4,x=(R+4)/L,y=(G+4)/L,z=(B+4)/L;
    r[i]=Math.min(255,Math.round(x/CS));g[i]=Math.min(255,Math.round(y/CS));b[i]=Math.min(255,Math.round(z/CS));
    if((!useA||d[i*4+3]>8)&&(Math.abs(x-1)>.06||Math.abs(y-1)>.06||Math.abs(z-1)>.06))col=true}
  return col?{r,g,b}:null}
function pcol(j,a,sp,i){const q=a/255,C=sp.cc;
  if(C){chR[j]=chR[j]*(1-q)+C.r[i]*CS*q;chG[j]=chG[j]*(1-q)+C.g[i]*CS*q;chB[j]=chB[j]*(1-q)+C.b[i]*CS*q}
  else{chR[j]+=(1-chR[j])*q;chG[j]+=(1-chG[j])*q;chB[j]+=(1-chB[j])*q}}
function loadTex(key,names,gain,abs){let i=0;const im=new Image();
  im.onload=()=>{try{const c=document.createElement("canvas");c.width=c.height=TS;const g=c.getContext("2d",{willReadFrequently:true});g.drawImage(im,0,0,TS,TS);
    const d=g.getImageData(0,0,TS,TS).data,a=new Float32Array(TS*TS);let m=0;for(let k=0;k<a.length;k++){a[k]=.299*d[k*4]+.587*d[k*4+1]+.114*d[k*4+2];m+=a[k]}m/=a.length;
    for(let k=0;k<a.length;k++)a[k]=abs?cl(a[k]/255*gain,.02,2.5):cl(1+(a[k]/m-1)*gain,.25,1.9);const C=chromaOf(d,a.length,false);TEXC[key]=C;if(C)HASCOL=true;TEX[key]=a}catch(e){}};
  im.onerror=()=>{if(++i<names.length)im.src=names[i]};im.src=names[0]}
loadTex("floor",["floor.png","02.png","floor.jpg","02.jpg"],1.25);loadTex("wall",["wall.png","24.png","wall.jpg","24.jpg"],1.1);
loadTex("ceil",["ceiling.png"],1.25);
loadTex("lwall",["lift_wall.png","wall.png"],1.1);loadTex("lfloor",["lift_floor.png","floor.png"],1.25);loadTex("lceil",["lift_ceil.png","ceiling.png"],1.25);
loadTex("ldoor",["lift_door.png"],2,true);loadTex("lpanel",["lift_panel.png"],2,true);
for(const[k,f]of[["closet","closet.png"],["door","door.png"],["gate","gate.png"],["lift","lift.png"]])loadTex(k,[f],2,true);
const EGG={on:false,w:0,h:0,gy:null,al:null,u0:0,uw:1,v0:0,vh:1};
(()=>{const im=new Image();im.onerror=()=>{};
  im.onload=()=>{try{const k=Math.min(1,256/Math.max(im.width,im.height)),w=Math.max(1,Math.round(im.width*k)),h=Math.max(1,Math.round(im.height*k));
    const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d",{willReadFrequently:true});g.drawImage(im,0,0,w,h);
    const d=g.getImageData(0,0,w,h).data,gy=new Uint8Array(w*h),al=new Uint8Array(w*h);
    for(let i=0;i<w*h;i++){gy[i]=.299*d[i*4]+.587*d[i*4+1]+.114*d[i*4+2];al[i]=d[i*4+3]}
    const ar=w/h,bw=ar>=1?.8:.8*ar,bh=ar>=1?.8/ar:.8;
    Object.assign(EGG,{w,h,gy,al,uw:bw,u0:(1-bw)/2,vh:bh,v0:(1-bh)/2,on:true})}catch(e){}};
  im.src="easter.png"})();
function eggCol(c,top,h,wx,flip,gg){const E=EGG,u=((flip?1-wx:wx)-E.u0)/E.uw;if(u<0||u>=1)return;
  const iu=(u*E.w)|0,y0=Math.max(0,top+Math.floor(h*E.v0)),y1=Math.min(RH,top+Math.floor(h*(E.v0+E.vh)));
  for(let y=y0;y<y1;y++){const v=(y-top-h*E.v0)/(h*E.vh);if(v<0||v>=1)continue;const i=((v*E.h)|0)*E.w+iu,a=E.al[i];if(!a)continue;
    const px=Math.min(255,gg*(.25+1.5*E.gy[i]/255)),j=y*RW+c;buf[j]=a===255?px:buf[j]*(1-a/255)+px*a/255;if(CCON){const q=a/255;chR[j]+=(1-chR[j])*q;chG[j]+=(1-chG[j])*q;chB[j]+=(1-chB[j])*q}}}
function sprite(w,h,fn){const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d",{willReadFrequently:true});fn(g,w,h);
  const d=g.getImageData(0,0,w,h).data,gy=new Uint8Array(w*h),al=new Uint8Array(w*h);for(let i=0;i<w*h;i++){gy[i]=d[i*4];al[i]=d[i*4+3]}return{w,h,gy,al}}
const poly=(g,p,w,h,c)=>{g.fillStyle=c;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x*w,y*h):g.moveTo(x*w,y*h));g.fill()};
const SPR_MON=sprite(90,300,(g,w,h)=>{poly(g,[[.5,0],[.68,.05],[.9,.02],[.74,.11],[.66,.17],[.62,.2],[.38,.2],[.34,.17],[.26,.11],[.1,.02],[.32,.05]],w,h,"#030303");
  g.fillStyle="#030303";g.fillRect(w*.43,h*.18,w*.14,h*.07);
  poly(g,[[.2,.24],[.8,.24],[.88,.5],[.94,.78],[.84,.8],[.76,.52],[.7,.98],[.54,1],[.46,1],[.3,.98],[.24,.52],[.16,.8],[.06,.78],[.12,.5]],w,h,"#030303")});
Object.assign(SPR_MON,{wu:.42,hu:.98,ey:.092});
const SPR_BOILED=sprite(100,300,(g,w,h)=>{g.strokeStyle="#d8d8d8";g.lineWidth=2;
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2,cx=w*.5,cy=h*.1;g.beginPath();g.moveTo(cx+Math.cos(a)*w*.3,cy+Math.sin(a)*h*.06);g.lineTo(cx+Math.cos(a)*w*.49,cy+Math.sin(a)*h*.11);g.stroke()}
  poly(g,[[.35,.15],[.65,.15],[.9,.3],[.95,.6],[.85,.62],[.78,.4],[.74,.98],[.26,.98],[.22,.4],[.15,.62],[.05,.6],[.1,.3]],w,h,"#040404");
  g.fillStyle="#7a7a7a";g.beginPath();g.ellipse(w*.5,h*.1,w*.3,h*.075,0,0,7);g.fill();
  g.fillStyle="#000";for(const d of[-1,1]){g.beginPath();g.ellipse(w*(.5+d*.1),h*.085,w*.045,h*.016,0,0,7);g.fill()}
  g.beginPath();g.ellipse(w*.5,h*.14,w*.11,h*.032,0,0,7);g.fill()});
Object.assign(SPR_BOILED,{wu:.52,hu:1.0});
const SPR_LOCUST=sprite(80,330,(g,w,h)=>{poly(g,[[.5,0],[.75,.05],[.88,.14],[.82,.22],[.7,.17],[.3,.17],[.18,.22],[.12,.14],[.25,.05]],w,h,"#020202");
  poly(g,[[.4,.17],[.6,.17],[.64,.3],[.8,.34],[.8,.55],[.7,.98],[.55,1],[.45,1],[.3,.98],[.2,.55],[.2,.34],[.36,.3]],w,h,"#030303");
  g.fillStyle="#bdbdbd";g.beginPath();g.ellipse(w*.5,h*.095,w*.17,h*.05,0,0,7);g.fill();
  g.fillStyle="#000";for(const d of[-1,1]){g.beginPath();g.ellipse(w*(.5+d*.08),h*.085,w*.025,h*.01,0,0,7);g.fill()}
  g.beginPath();g.ellipse(w*.5,h*.12,w*.05,h*.012,0,0,7);g.fill()});
Object.assign(SPR_LOCUST,{wu:.36,hu:1.12});
const SPR_MONS=[SPR_MON,SPR_BOILED,SPR_LOCUST];
function skinSprite(kind){return Object.assign(sprite(120,440,(g,w,h)=>{
  const R=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x*w,y*h,a*w,b*h)},E=(x,y,a,b,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x*w,y*h,a*w,b*h,0,0,7);g.fill()},P=(p,c)=>poly(g,p,w,h,c);
  const C=[["#8a8a8a","#5c5c5c","#2a2a2a"],["#3c3c3c","#2b2b2b","#141414"],["#c8c8c8","#b0b0b0","#3a3a3a"],["#dedede","#4a4a4a","#202020"],["#a6a6a6","#a6a6a6","#262626"]][kind],[top,leg,boot]=C;
  P([[.3,.55],[.49,.55],[.47,.94],[.33,.94]],leg);P([[.51,.55],[.7,.55],[.67,.94],[.53,.94]],leg);R(.29,.93,.19,.07,boot);R(.52,.93,.19,.07,boot);
  P([[.24,.19],[.11,.24],[.05,.52],[.15,.53],[.26,.3]],top);P([[.76,.19],[.89,.24],[.95,.52],[.85,.53],[.74,.3]],top);E(.1,.545,.06,.022,boot);E(.9,.545,.06,.022,boot);
  P([[.24,.18],[.76,.18],[.72,.56],[.28,.56]],top);R(.43,.15,.14,.04,"#777");E(.5,.095,.19,.065,"#b8b8b8");
  for(const d of[-1,1])E(.5+d*.075,.09,.028,.011,"#101010");R(.45,.128,.1,.006,"#404040");
  if(kind===0){P([[.3,.06],[.34,.015],[.66,.015],[.7,.06]],"#e0e0e0");R(.25,.055,.5,.014,"#cfcfcf");R(.44,.025,.12,.022,"#fff");R(.3,.19,.07,.36,"#333");R(.63,.19,.07,.36,"#333");R(.28,.4,.44,.035,"#e8e8e8")}
  if(kind===1){P([[.3,.065],[.33,.02],[.67,.02],[.7,.065]],"#222");R(.3,.06,.4,.016,"#0c0c0c");P([[.3,.22],[.7,.22],[.68,.45],[.32,.45]],"#1a1a1a");R(.56,.25,.1,.03,"#d0d0d0");R(.28,.51,.44,.03,"#0e0e0e");R(.45,.51,.1,.03,"#999")}
  if(kind===2){E(.5,.09,.27,.092,"#bdbdbd");E(.5,.095,.19,.052,"#151515");for(const d of[-1,1])E(.5+d*.08,.088,.055,.02,"#d8d8d8");E(.5,.137,.08,.025,"#5a5a5a");R(.3,.3,.4,.012,"#777");R(.49,.19,.02,.36,"#777");R(.27,.52,.46,.03,"#555")}
  if(kind===3){P([[.24,.2],[.45,.2],[.47,.72],[.2,.72]],"#dedede");P([[.55,.2],[.76,.2],[.8,.72],[.53,.72]],"#dedede");R(.45,.19,.1,.33,"#555");R(.48,.2,.04,.24,"#222");E(.5,.04,.2,.035,"#777");for(const d of[-1,1]){g.strokeStyle="#111";g.lineWidth=3;g.strokeRect((.5+d*.08-.055)*w,.075*h,.11*w,.03*h)}}
  if(kind===4){for(let y=.21;y<.55;y+=.055)R(.26,y,.48,.022,"#333");for(let y=.6;y<.92;y+=.06){R(.32,y,.16,.024,"#333");R(.52,y,.16,.024,"#333")}E(.5,.045,.18,.028,"#555");R(.38,.25,.24,.05,"#e8e8e8");R(.41,.268,.18,.012,"#111")}
}),{wu:.4,hu:.84})}
const SPR_PLY=skinSprite(0),SKINS=[SPR_PLY,skinSprite(1),skinSprite(2),skinSprite(3),skinSprite(4)];
const SPR_STAND=sprite(80,70,(g,w,h)=>{g.fillStyle="#969696";g.fillRect(0,0,w,h);g.fillStyle="#cdcdcd";g.fillRect(0,0,w,6);
  g.lineWidth=3;g.strokeStyle="#3c3c3c";g.strokeRect(1.5,1.5,w-3,h-3);
  for(let i=0;i<2;i++){const y=10+i*30;g.fillStyle="#6e6e6e";g.fillRect(7,y,w-14,24);g.lineWidth=2;g.strokeStyle="#282828";g.strokeRect(8,y+1,w-16,22);
    g.fillStyle="#e6e6e6";g.beginPath();g.arc(w/2,y+12,4,0,7);g.fill()}});
const SPR_STAIRS=[true,false].map(up=>sprite(100,200,(g,w,h)=>{g.fillStyle="#aaa";g.fillRect(0,0,w,h);g.fillStyle="#060606";g.fillRect(10,10,w-20,h-10);
  for(let i=0;i<6;i++){const y=h-16-i*22,ins=14+(up?i:5-i)*5;g.fillStyle="#cdcdcd";g.fillRect(ins,y-1,w-2*ins,3);g.fillStyle="#505050";g.fillRect(ins,y+3,w-2*ins,2)}
  const cx=w/2;g.fillStyle="#f0f0f0";g.beginPath();up?(g.moveTo(cx,24),g.lineTo(cx-16,50),g.lineTo(cx+16,50)):(g.moveTo(cx,50),g.lineTo(cx-16,24),g.lineTo(cx+16,24));g.fill();
  g.lineWidth=3;g.strokeStyle="#3c3c3c";g.strokeRect(1.5,1.5,w-3,h-3)}));
const SPR_DOOR=sprite(100,200,(g,w,h)=>{g.fillStyle="#b9b9b9";g.fillRect(0,0,12,h);g.fillRect(w-12,0,12,h);g.fillRect(0,0,w,16);g.fillStyle="#6a6a6a";g.fillRect(12,16,10,h);g.fillRect(w-22,16,10,h)});
const SPR_GLASS=sprite(60,16,(g,w,h)=>{g.fillStyle="#dcdcdc";for(let i=0;i<14;i++){const x=(i*37%54)+3,y=(i*11%10)+2;g.beginPath();g.moveTo(x,y);g.lineTo(x+7,y+2);g.lineTo(x+2,y+5);g.fill()}});
const SPR_TRAP=sprite(60,24,(g,w,h)=>{g.strokeStyle="#9a9a9a";g.lineWidth=3;g.beginPath();g.ellipse(w/2,h*.62,w*.42,h*.3,0,0,7);g.stroke();g.fillStyle="#bdbdbd";
  for(let i=0;i<7;i++){const x=w*.12+i*(w*.76/6);g.beginPath();g.moveTo(x-3,h*.6);g.lineTo(x,h*.15);g.lineTo(x+3,h*.6);g.fill()}});
const SPR_WIRE=sprite(80,8,(g,w,h)=>{g.fillStyle="#cfcfcf";g.fillRect(0,3,w,2);g.fillRect(2,0,3,h);g.fillRect(w-5,0,3,h)});
const SPR_MARK=sprite(40,90,(g,w,h)=>{g.strokeStyle="#d8d8d8";g.fillStyle="#f0f0f0";g.lineWidth=3;g.beginPath();g.moveTo(w*.5,h*.4);g.lineTo(w*.5,h*.94);g.stroke();
  g.beginPath();g.ellipse(w*.5,h*.22,w*.36,h*.2,0,0,7);g.fill();g.fillStyle="#303030";g.beginPath();g.ellipse(w*.5,h*.22,w*.14,h*.08,0,0,7);g.fill();
  g.strokeStyle="#bbb";g.lineWidth=2;g.beginPath();g.ellipse(w*.5,h*.95,w*.4,h*.04,0,0,7);g.stroke()});
const SPR_DROP=sprite(60,40,(g,w,h)=>{poly(g,[[.08,1],[.18,.45],[.38,.18],[.62,.18],[.82,.45],[.92,1]],w,h,"#9a9a9a");g.fillStyle="#e6e6e6";g.fillRect(w*.38,h*.1,w*.24,h*.14);g.strokeStyle="#3c3c3c";g.lineWidth=2;g.strokeRect(w*.3,h*.55,w*.4,h*.25)});
const SPR_CHAIR=sprite(50,84,(g,w,h)=>{g.fillStyle="#a8a8a8";g.fillRect(w*.14,0,w*.72,h*.44);g.fillStyle="#222";g.fillRect(w*.24,h*.07,w*.52,h*.29);
  g.fillStyle="#c4c4c4";g.fillRect(w*.06,h*.46,w*.88,h*.09);g.fillStyle="#8a8a8a";for(const x of[.1,.82])g.fillRect(w*x,h*.55,w*.08,h*.45)});
const SPR_TABLE=sprite(170,64,(g,w,h)=>{g.fillStyle="#c8c8c8";g.fillRect(0,0,w,h*.2);g.fillStyle="#6a6a6a";g.fillRect(0,h*.2,w,h*.07);
  g.fillStyle="#8c8c8c";for(const x of[.02,.95])g.fillRect(w*x,h*.27,w*.035,h*.73);g.fillStyle="#7a7a7a";g.fillRect(w*.04,h*.6,w*.92,h*.05)});
const SPR_COT=sprite(160,34,(g,w,h)=>{g.fillStyle="#7e7e7e";g.fillRect(0,0,w,h*.4);g.fillStyle="#555";for(let i=1;i<8;i++)g.fillRect(w*i/8,0,2,h*.4);
  g.fillStyle="#a2a2a2";g.fillRect(0,h*.4,w,h*.1);g.fillStyle="#6c6c6c";for(const x of[.06,.9])g.fillRect(w*x,h*.5,w*.04,h*.5)});
const SPR_BIN=sprite(48,66,(g,w,h)=>{poly(g,[[.12,.14],[.88,.14],[.78,1],[.22,1]],w,h,"#8e8e8e");g.fillStyle="#c0c0c0";g.fillRect(w*.06,h*.05,w*.88,h*.11);
  g.fillStyle="#5a5a5a";for(const x of[.36,.5,.64])g.fillRect(w*x,h*.26,2,h*.62)});
const SPR_CRACK=sprite(120,20,(g,w,h)=>{g.lineJoin=g.lineCap="round";const P=[[.14,.2],[.27,.7],[.4,.3],[.52,.8],[.66,.35],[.8,.7],[.92,.4],[1,.55]];
  for(const[c,lw]of[["#b4b4b4",5],["#141414",2]]){g.strokeStyle=c;g.lineWidth=lw;g.beginPath();g.moveTo(2,h*.5);P.forEach(([x,y])=>g.lineTo(x*w,y*h));g.stroke()}});
const SPR_LGUN=sprite(40,120,(g,w,h)=>{poly(g,[[.42,0],[.58,0],[.6,.62],[.4,.62]],w,h,"#9a9a9a");poly(g,[[.34,.5],[.66,.5],[.7,.62],[.3,.62]],w,h,"#5a5a5a");
  poly(g,[[.3,.62],[.7,.62],[.78,1],[.22,1]],w,h,"#6a4a3a");g.fillStyle="#d0d0d0";g.fillRect(w*.46,0,w*.08,h*.05)});
const SPR_LHAND=sprite(60,70,(g,w,h)=>{poly(g,[[.22,1],[.78,1],[.8,.55],[.2,.55]],w,h,"#7c7c7c");
  for(const[x,t]of[[.2,.12],[.38,0],[.56,.05],[.74,.2]])poly(g,[[x,.6],[x+.14,.6],[x+.1,t],[x+.04,t]],w,h,"#9a9a9a")});
const DECAL={drop:[.3,.2,SPR_DROP],mark:[.34,.62,SPR_MARK],door:[1,1,SPR_DOOR],glass:[.55,.1,SPR_GLASS],trap:[.5,.14,SPR_TRAP],wire:[.9,.06,SPR_WIRE],chair:[.5,.78,SPR_CHAIR],table:[1.7,.6,SPR_TABLE],cot:[1.7,.32,SPR_COT],cotw:[3,.32,SPR_COT],bin:[.5,.62,SPR_BIN],crack:[.9,.06,SPR_CRACK],gun:[.3,.6,SPR_LGUN],hand:[.3,.45,SPR_LHAND]};
DECAL.psu=[.5,.32,SPR_DROP];
const SPR_BEDD=sprite(160,34,(g,w,h)=>{g.fillStyle="#7e7e7e";g.fillRect(0,0,w,h*.4);g.fillStyle="#555";for(let i=1;i<8;i++)g.fillRect(w*i/8,0,2,h*.4);
  g.fillStyle="#a2a2a2";g.fillRect(0,h*.4,w,h*.1);g.fillStyle="#6c6c6c";for(const x of[.06,.9])g.fillRect(w*x,h*.5,w*.04,h*.5);
  g.fillStyle="#fff";g.fillRect(w*.38,0,w*.22,h*.36);g.fillStyle="#222";for(let i=0;i<3;i++)g.fillRect(w*.4,h*(.07+i*.1),w*.17,2)});
const mkBox=open=>sprite(100,80,(g,w,h)=>{const top=open?30:14;if(open){g.fillStyle="#6a6a6a";g.fillRect(10,4,w-20,18);g.fillStyle="#111";g.fillRect(8,22,w-16,12)}
  g.fillStyle="#8a8a8a";g.fillRect(6,top,w-12,h-top);g.lineWidth=4;g.strokeStyle="#3c3c3c";g.strokeRect(8,top+2,w-16,h-top-4);g.beginPath();g.moveTo(8,top+2);g.lineTo(w-8,h-2);g.stroke();
  if(!open){g.fillStyle="#d8d8d8";g.fillRect(36,36,28,18);g.fillStyle="#333";g.fillRect(40,41,20,2);g.fillRect(40,47,14,2)}});
DECAL.box=[.46,.36,mkBox(false)];DECAL.boxo=[.46,.36,mkBox(true)];DECAL.bench=[.95,.5,SPR_TABLE];DECAL.wraith=[.42,.98,SPR_MON];
const mkLure=on=>sprite(60,170,(g,w,h)=>{g.fillStyle="#555";g.fillRect(27,34,6,h-40);g.fillRect(10,h-10,40,10);g.fillStyle=on?"#fff":"#3a3a3a";g.beginPath();g.arc(30,24,18,0,7);g.fill();
  g.lineWidth=4;g.strokeStyle="#777";g.stroke()});
const SPR_REC=sprite(90,80,(g,w,h)=>{g.fillStyle="#6a6a6a";g.fillRect(4,34,82,8);g.fillRect(10,42,6,38);g.fillRect(74,42,6,38);g.fillStyle="#c9c2a8";g.fillRect(22,20,46,14);g.fillStyle="#eee";g.fillRect(26,16,36,6);g.fillStyle="#a01d12";g.fillRect(52,23,10,6)});
DECAL.lure0=[.24,.68,mkLure(false)];DECAL.lure1=[.24,.68,mkLure(true)];DECAL.rec=[.45,.4,SPR_REC];DECAL.locust=[.36,1.05,SPR_LOCUST];
DECAL.bed=[.95,.3,SPR_COT];DECAL.bedd=[.95,.3,SPR_BEDD];DECAL.boil=[.52,1,SPR_BOILED];
function pngSprite(file,sp,noEyes){const im=new Image();
  im.onload=()=>{try{const k=Math.min(1,256/Math.max(im.width,im.height)),w=Math.max(1,Math.round(im.width*k)),h=Math.max(1,Math.round(im.height*k)),d=imgPix(im,w,h),gy=new Uint8Array(w*h),al=new Uint8Array(w*h);
    for(let i=0;i<w*h;i++){gy[i]=.299*d[i*4]+.587*d[i*4+1]+.114*d[i*4+2];al[i]=d[i*4+3]}
    const cc=chromaOf(d,w*h,true);Object.assign(sp,{w,h,gy,al,cc});if(noEyes)delete sp.ey;if(cc)HASCOL=true}catch(e){}};
  im.onerror=()=>{};im.src=file}
function m4Proc(){return sprite(224,256,g=>{const L_=(c,w,a)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap="round";g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(a[2],a[3]);g.stroke()},E=(c,x,y,rx,ry)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill()};
  for(let i=-5;i<=5;i++)L_("#241416",5,[112+i*9,90,112+i*16,10+Math.abs(i)*8]);E("#8f2f3c",112,112,74,66);for(const d of[-1,1]){L_("#8f2f3c",30,[112+d*52,110,112+d*78,180]);L_("#8f2f3c",20,[112+d*78,180,112+d*86,246])}
  E("#a8404c",112,128,42,48);E("#140405",112,150,26,40);for(let i=-3;i<=3;i++){L_("#e8d8d0",4,[112+i*7,114,112+i*7,136]);L_("#e8d8d0",4,[112+i*6,186,112+i*6,166])}})}
const M4=[m4Proc(),m4Proc()];pngSprite("monster4.png",M4[0]);pngSprite("monster4_walk.png",M4[1]);
function m4Flip(s){const o={w:s.w,h:s.h};for(const k in s){const v=s[k];if(v&&v.length===s.w*s.h){const c=v.slice();for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++)c[y*s.w+x]=v[y*s.w+s.w-1-x];o[k]=c}else if(k==="cc"&&v){o.cc={};for(const q in v){const a=v[q],c=a.slice?a.slice():a;if(a&&a.length===s.w*s.h)for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++)c[y*s.w+x]=a[y*s.w+s.w-1-x];o.cc[q]=c}}else o[k]=v}return o}
let M4F=null;
function m4Frames(){if(!M4F||M4F.a!==M4[0].gy||M4F.b!==M4[1].gy){const fr=[M4[0],M4[1],M4[0],m4Flip(M4[1])];M4F={a:M4[0].gy,b:M4[1].gy};fr.forEach((sp,i)=>DECAL["m4_"+i]=[.98*sp.w/sp.h,.98,sp])}}
[["stand.png",SPR_STAND],["door_open.png",SPR_DOOR],["stairs_up.png",SPR_STAIRS[0]],["stairs_down.png",SPR_STAIRS[1]],["trap.png",SPR_TRAP],["wire.png",SPR_WIRE],["glass.png",SPR_GLASS],["mark.png",SPR_MARK],
 ["monster1.png",SPR_MON,1],["monster2.png",SPR_BOILED,1],["monster3.png",SPR_LOCUST,1],["player.png",SPR_PLY],["chair.png",SPR_CHAIR],["table.png",SPR_TABLE],["cot.png",SPR_COT],["bin.png",SPR_BIN],["lift_gun.png",SPR_LGUN],["lift_hand.png",SPR_LHAND],["lift_crack.png",SPR_CRACK]].forEach(a=>pngSprite(...a));
const JUMPS=[],JIMG=[];
function buildJump(t,ok){const jimg=JIMG[t],c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d");g.fillStyle="#080808";g.fillRect(0,0,W,H);
  if(ok){const s=Math.max(W/jimg.width,H/jimg.height),w=jimg.width*s+1,h=jimg.height*s+1;g.drawImage(jimg,(W-w)/2,(H-h)/2,w,h)}
  else if(t){const red=t===1;g.fillStyle="#020202";g.fillRect(W*.3,H*.4,W*.4,H);g.fillStyle=red?"#7a1414":"#d6bfa0";g.beginPath();g.ellipse(W/2,H*.32,W*.12,H*.22,0,0,7);g.fill();g.fillStyle="#000";for(const d of[-1,1]){g.beginPath();g.ellipse(W/2+d*W*.045,H*.27,W*.02,H*.03,0,0,7);g.fill()}g.beginPath();g.ellipse(W/2,H*.42,W*(red?.06:.025),H*(red?.08:.05),0,0,7);g.fill()}else{g.fillStyle="#020202";g.fillRect(W*.3,H*.1,W*.4,H);g.fillStyle="#f0f0f0";for(const d of[-1,1]){g.beginPath();g.ellipse(W/2+d*W*.045,H*.2,W*.03,H*.035,0,0,7);g.fill()}}
  JUMPS[t]=c}

class TouchUI{
  constructor(){this.sprint=false;this.reset()}
  reset(){this.js=null;this.look=null;this.last=0;this.dx=0;this.home=[190,540];this.base=this.home;this.knob=this.home;this.move=[0,0];this.bf={};this.acts=[]}
  get B(){const b={e:[[1160,540],74,"E"],f:[[1160,370],52,"F"],use:[[1000,450],46,t("touch.use")],next:[[1160,230],38,">"],say:[[1085,150],32,"!"],sprint:[[1000,600],54,t("touch.sprint")],pause:[[1220,150],34,"II"],mark:[[1000,320],38,t("touch.mark")]};if(this.nomark)delete b.mark;if(this.fin)for(const n of["e","f","use","next","say","sprint","mark"])delete b[n];if(this.lift){for(const n of["e","f","use","next","say","sprint","mark"])delete b[n];
  Object.assign(b,{shoot:[[1170,560],72,this.gun?tfin("lift.b.shoot","ВЫСТРЕЛ"):tfin("lift.b.take","ПОДОБРАТЬ")],jump:[[1010,600],62,tfin("lift.b.jump","ПРЫЖОК")],panel:[[1170,390],60,tfin("lift.b.panel","ЩИТОК")],stop:[[1000,440],68,tfin("lift.b.stop","СТОП-КРАН")]})}if(this.forest){for(const n of["use","next","say","mark"])delete b[n];if(this.frNight){b.crouch=[[1000,450],52,t("bk.b.crouch")];b.use=[[1000,310],46,t("fr.b.throw")]}}if(this.bunker){for(const n of["use","next","say","mark"])delete b[n];b.crouch=[[1000,450],52,t("bk.b.crouch")]}const S=SET.btnS;for(const n in b)b[n]=[b[n][0],b[n][1]*S,b[n][2]];return b}
  pop(){const d=this.dx;this.dx=0;return d}
  feed(kind,id,p){const[x,y]=p;
    if(kind==="down"){for(const[n,[c,r]]of Object.entries(this.B))if(hyp(x-c[0],y-c[1])<=r*1.25){this.bf[id]=n;n==="sprint"?(this.sprint=SET.sprintHold?true:!this.sprint):this.acts.push(n);return}
      if(x<480&&y>160){if(this.js===null){this.js=id;this.base=SET.joyFixed?this.home:[Math.max(120,Math.min(x,480)),Math.max(215,Math.min(y,H-120))];this.knob=this.base;this.move=[0,0]}}
      else if(x>=480&&this.look===null){this.look=id;this.last=x}}
    else if(kind==="move"){if(id===this.js){const dx=x-this.base[0],dy=y-this.base[1],d=hyp(dx,dy);
        if(d>1e-6){this.knob=[this.base[0]+dx/d*Math.min(d,110),this.base[1]+dy/d*Math.min(d,110)];this.move=Math.min(1,d/110)<.22?[0,0]:[dx/d,dy/d]}}
      else if(id===this.look){this.dx+=x-this.last;this.last=x}}
    else{if(id===this.js){this.js=null;this.base=this.knob=this.home;this.move=[0,0]}else if(id===this.look)this.look=null;if(SET.sprintHold&&this.bf[id]==="sprint")this.sprint=false;delete this.bf[id]}}
  draw(eReady){circ(this.base[0],this.base[1],110,"rgba(10,4,4,.3)","rgba(214,208,204,.3)",3);circ(this.knob[0],this.knob[1],46,"rgba(139,15,15,.6)","rgba(214,208,204,.75)",3);
    const pr=Object.values(this.bf);for(const[n,[c,r,l]]of Object.entries(this.B)){const on=pr.includes(n)||(n==="sprint"&&this.sprint)||((n==="e"||n==="stop")&&eReady);
      ctx.globalAlpha=SET.btnA;circ(c[0],c[1],r,on?"rgba(139,15,15,.8)":"rgba(30,6,6,.55)",on?"#f2eeeb":"rgba(192,24,24,.85)",3);circ(c[0],c[1],r-6,null,"rgba(214,208,204,.16)",1);
      if(TICO[n]){const cap=r>=44;ctx.globalAlpha=SET.btnA;tIcon(n,c[0],c[1]-(cap?r*.14:0),r*(cap?.42:.5));if(cap)T(l,F(l.length===1?18:15,1),c[0],c[1]+r*.56,"#f2eeeb",1,SET.btnA)}
      else T(l,F(l.length===1?32:22,l.length===1),c[0],c[1],"#f5f5f5",1,SET.btnA);ctx.globalAlpha=1}}
}
const TICO={
  e:[[-.45,.1,-.45,-.45],[-.15,0,-.15,-.8],[.15,0,.15,-.85],[.45,.1,.45,-.6],[-.45,.1,-.45,.45,-.15,.85,.35,.85,.45,.4,.45,.1],[-.45,.35,-.85,-.05]],
  f:[[-.95,-.2,0,-.2,.22,-.45,.45,-.45,.45,.45,.22,.45,0,.2,-.95,.2,-.95,-.2],[-.6,0,-.38,0],[.68,-.38,.95,-.56],[.72,0,1.02,0],[.68,.38,.95,.56]],
  sprint:[[-.65,-.65,0,0,-.65,.65],[.1,-.65,.75,0,.1,.65]],
  pause:[[-.35,-.6,-.35,.6],[.35,-.6,.35,.6]],
  next:[[-.55,-.6,.15,0,-.55,.6],[.55,-.6,.55,.6]],
  say:[[-.8,-.65,.8,-.65,.8,.35,0,.35,-.45,.8,-.4,.35,-.8,.35,-.8,-.65],[0,-.45,0,-.02],[0,.14,0,.16]],
  mark:[[0,.85,-.5,0,-.55,-.4,-.3,-.75,0,-.85,.3,-.75,.55,-.4,.5,0,0,.85],[0,-.45,0,-.3]],
  use:[[-.7,0,-.7,.7,.7,.7,.7,0],[0,.3,0,-.8],[-.35,-.45,0,-.8,.35,-.45]],
  crouch:[[-.55,-.65,0,-.1,.55,-.65],[-.55,-.1,0,.45,.55,-.1],[-.8,.75,.8,.75]]};
function tIcon(n,x,y,u){ctx.lineWidth=Math.max(3,u*.17);ctx.strokeStyle="#f2eeeb";ctx.lineCap="round";ctx.lineJoin="round";
  for(const p of TICO[n]){ctx.beginPath();ctx.moveTo(x+p[0]*u,y+p[1]*u);for(let i=2;i<p.length;i+=2)ctx.lineTo(x+p[i]*u,y+p[i+1]*u);ctx.stroke()}ctx.lineCap="butt";ctx.lineJoin="miter"}

const keys=new Set();let mouseDX=0,locked=false;
const lock=()=>{if(!TOUCH&&document.pointerLockElement!==cv)try{const p=cv.requestPointerLock();p&&p.catch&&p.catch(()=>{})}catch(e){}};
const unlockMouse=()=>{if(document.pointerLockElement)document.exitPointerLock()};
const fs=()=>{const d=document.documentElement;if(document.fullscreenElement)document.exitFullscreen();else if(d.requestFullscreen)
  d.requestFullscreen().then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock("landscape").catch(()=>{})).catch(()=>{})};


const MODES=[
  {id:"normal",nameKey:"cond.normal",descKey:"cond.normal.d",solo:true,mp:true},
  {id:"blackout",nameKey:"cond.blackout",descKey:"cond.blackout.d",solo:true,mp:true},
  {id:"timed",nameKey:"cond.timed",descKey:"cond.timed.d",solo:true,mp:true},
  {id:"silence",nameKey:"cond.silence",descKey:"cond.silence.d",solo:true,mp:true},
  {id:"pack",nameKey:"cond.pack",descKey:"cond.pack.d",solo:true,mp:true},
  {id:"chaos",nameKey:"cond.chaos",descKey:"cond.chaos.d",solo:true,mp:true}];
const condList=mp=>MODES.filter(m=>mp?m.mp:m.solo);
const condOk=(id,mp)=>condList(mp).some(m=>m.id===id)?id:"normal";
function shadeDark(g,r,Rt,amb,fl){
  const{buf,zb,hor,cx,cy,dx_,dy_,plx,ply,pz}=r,p=g.player,src=g.glows.filter(o=>o.f===p.floor).map(o=>[o.x,o.y,3.8,Math.min(1,o.t/3)]);
  if(g.mp)NET.players.forEach(o=>{if(o.seen&&o.m===0&&o.torch&&o.floor===p.floor&&o!==g.spec)src.push([o.x,o.y,5,.7])});
  const rx=new Float32Array(RW),ry=new Float32Array(RW),kk=new Float32Array(RW);
  for(let c=0;c<RW;c++){const cm=2*c/RW-1;rx[c]=dx_+plx*cm;ry[c]=dy_+ply*cm;kk[c]=hyp(rx[c],ry[c])}
  for(let y=0;y<RH;y++){const dy=y-hor,d0=dy>0?PROJ*(.5+pz)/dy:dy<0?PROJ*(.5-pz)/-dy:1e9;
    for(let c=0;c<RW;c++){const d=Math.min(d0,zb[c]);
      let m=amb+(Rt>0?Math.pow(Math.max(0,1-d*kk[c]/Rt),1.4):0)+(fl>0?fl*Math.pow(Math.max(0,1-d*kk[c]/9),1.2):0);
      for(const[sx,sy,sr,sa]of src){const q=Math.max(0,1-hyp(cx+rx[c]*d-sx,cy+ry[c]*d-sy)/sr);if(q>0)m+=q*q*sa}
      const i=y*RW+c;buf[i]*=Math.min(1,m)*VIG[i]}}
  return true}
const CONDS={
  normal:{},
  blackout:{
    noFuse:true,noShort:true,torchSec:150,
    lvl:{mulP:{battery:2}},
    onStart(g){g.fstate="long";g.light=.03;g.ft=999;g.bo_done=true},
    light(g){g.fstate="long";g.light=.03;g.ft=999;g.bo_done=true;return true},
    shade(g,r){return shadeDark(g,r,g.player.torch?9:1.5,.012,0)}
  },
  silence:{
    RUN:1.2,HUM:4,
    onStart(g){g.mps.forEach(P=>{P.vn=1.1;P.vt=1.4;P.hr=999});g.cs.run=0;g.cs.hum=0;if(!g.mp)void 0},
    noiseLocal(g,x,y,f,rad,one){const L=g.level;if(L.in_safe(x,y,f))return true;
      const cost=m=>m.floor===f?hyp(m.x-x,m.y-y):60+hyp(m.x-L.stairs.x,m.y-L.stairs.y)+hyp(L.stairs.x-x,L.stairs.y-y);
      let a=g.monsters.filter(m=>m.state!==CHASE&&!(m.stun>0));if(one){a.sort((u,v)=>cost(u)-cost(v));a=a.slice(0,1)}
      for(const m of a){if(m.floor===f){m.nz=null;m.alert([x,y])}else{m.nz={x,y,f,t:25};if(!m.cross)m.go_stairs(L)}}
      return true},
    onAct(g,k,x,y,f){g.noise(x,y,f,999);if(k==="torch")g.cs.hum=this.HUM},
    onUpdate(g,dt){const p=g.player,s=g.cs;
      if(g.mode==="play"&&!p.hidden){
        s.run=Math.max(0,s.run-dt);if(p.sprinting&&p.moving&&s.run<=0){s.run=this.RUN;g.noise(p.x,p.y,p.floor,999)}
        s.hum=Math.max(0,s.hum-dt);if(p.torch&&s.hum<=0){s.hum=this.HUM;g.noise(p.x,p.y,p.floor,999)}}
      if(g.mp&&!NET.host)return;
      const L=g.level;for(const m of g.monsters){const z=m.nz;if(!z)continue;z.t-=dt;
        if(z.t<=0||m.state===CHASE){m.nz=null;continue}
        if(m.floor===z.f){m.nz=null;m.alert([z.x,z.y])}
        else if(hyp(m.x-L.stairs.x,m.y-L.stairs.y)<.8)m.change_floor(L)}}
  },
  pack:{
    slots:1,swap:true,torchStand:true,
    onStart(g){g.cs.tor=false;if(!g.mp)void 0},
    torchBlock(g){return g.cs.tor?false:"n.pack.notorch"},
    takeBlock(g,k){return k==="torch"&&g.cs.tor?"n.pack.havetorch":false},
    shade(g,r){if(g.cs.tor||g.mode==="spec")return false;return shadeDark(g,r,0,.012,Math.min(1,g.flash_t*2.2))},
    onDraw(g){if(!g.cs.tor&&g.mode!=="spec")T(t("cond.pack.hud"),F(18),30,H-96,"#9a9a9a")}
  },
  chaos:{
    GAP:[30,45],BUFF:15,FUSE:3,
    onStart(g){g.cs.t=rnd(this.GAP[0],this.GAP[1]);g.cs.last="";if(!g.mp)void 0},
    onUpdate(g,dt){if(g.mp&&!NET.host)return;
      if(!(g.mp?["play","drawers","keypad","pause","spec"]:["play","drawers","keypad"]).includes(g.mode))return;
      const s=g.cs;s.t-=dt;if(s.t<=0){s.t=rnd(this.GAP[0],this.GAP[1]);this.fire(g)}},
    onEv(g,ev){if(ev.type!=="chaos")return;if(g.mp&&NET.meta&&NET.meta.host&&ev.from!==NET.meta.host)return;this.apply(g,ev,false)},
    doorList(L){const a=[];L.doors.forEach((d,f)=>d.forEach(([x,y])=>a.push([f,x,y])));return a},
    build(g,k){const L=g.level;
      if(k==="doors"){const all=this.doorList(L),st=all.map(([f,x,y])=>L.floors[f].grid[y][x]),nc=st.filter(v=>v===3).length,no=st.filter(v=>v===6).length;if(nc+no===0)return null;
        const v=nc&&no?pick([3,6]):no?3:6,
          who=[g.player,...(g.mp?[...NET.players.values()].filter(r=>r.seen&&r.m===0):[])],
          busy=(f,x,y)=>who.some(q=>q.floor===f&&hyp(q.x-x-.5,q.y-y-.5)<1.1)||g.monsters.some(m=>m.floor===f&&hyp(m.x-x-.5,m.y-y-.5)<1.3),
          ix=[];all.forEach(([f,x,y],i)=>{if(st[i]===(v===3?6:3)&&!busy(f,x,y))ix.push(i)});
        return ix.length?{type:"chaos",k,v,ix}:null}
      if(k==="crackers"){const c=[];for(const t0 of g.targets()){let n=0;for(let i=0;i<30&&n<2;i++){const q=pick(L.cells),X=q[0]+.5,Y=q[1]+.5,d=hyp(X-t0.x,Y-t0.y);if(d>2.5&&d<7&&!L.in_safe(X,Y,t0.floor)){c.push(X,Y,t0.floor);n++}}}
        return c.length?{type:"chaos",k,c}:null}
      if(k==="buff")return{type:"chaos",k,v:pick(["adr","stim"])};
      return{type:"chaos",k}},
    fire(g){let o=null;for(const k of shuf(["buff","swap","crackers","doors"].filter(e=>e!==g.cs.last))){o=this.build(g,k);if(o)break}
      if(!o)return;g.cs.last=o.k;this.apply(g,o,true);if(g.mp)NET.event(o)},
    snap(L,x,y,f){let b=[1.5,1.5],bd=1e9;for(const[cx,cy]of L.cells){const X=cx+.5,Y=cy+.5,d=hyp(X-x,Y-y);if(d<bd&&!L.in_safe(X,Y,f)){bd=d;b=[X,Y]}}return b},
    apply(g,ev,host){const p=g.player,L=g.level,k=ev.k;
      if(k==="doors"){const all=this.doorList(L);for(const i of Object.values(ev.ix||{})){const d=all[i];if(d)g.door_set(d[0],d[1],d[2],ev.v|0,false)}
        blip("boom",.6,0);void 0}
      else if(k==="buff"){if(g.mode!=="spec"&&g.mode!=="jumpscare"&&g.mpm===0){if(ev.v==="adr"){p.adr=this.BUFF;p.stamina=1;p.exhausted=false}else p.stim=this.BUFF}
        void 0}
      else if(k==="swap"){void 0;
        if(["play","drawers","keypad","pause"].includes(g.mode)&&g.mpm===0){
          if(g.mode==="drawers"||g.mode==="keypad")g.close();
          const nf=1-p.floor,sp=g.free_near(p.x,p.y,nf,2)||L.stairs_exit[nf].slice(0,2);
          p.hidden=false;p.hide_cd=.4;p.floor=nf;p.x=sp[0];p.y=sp[1];p.cam=[sp[0],sp[1]];p.moving=p.sprinting=false;p.z=p.vz=p.dash_t=0;g.fade=.8;g.interact=null}
        if(host)for(const m of g.monsters){const nf=1-m.floor;m.nz=null;m.reposition(this.snap(L,m.x,m.y,nf),nf);m.grace=1.5}}
      else if(k==="crackers"){const c=Object.values(ev.c||{});
        for(let i=0;i+2<c.length;i+=3){const x=+c[i],y=+c[i+1],f=c[i+2]|0;g.fx.push({x,y,f,t:this.FUSE,mine:!!host});g.snd3d("click",x,y,f,22,.9)}
        void 0}}
  },
  timed:{
    noObj:true,noFuse:true,winKey:"cond.timed.win",
    TOTAL:300,WAVES:4,AGGR:1.08,AGGR_SENSE:1.1,
    lvl:{only:{cracker:14,smoke:11,flash:9,adren:9,wedge:9,pills:8}},
    exitLocked(){return"n.cond.locked"},
    onStart(g){g.cs.el=0;g.cs.wave=0;g.bo_done=true;if(!g.mp)void 0},
    onUpdate(g,dt){const s=g.cs;s.el+=dt;const k=Math.min(this.WAVES,Math.floor(s.el/60));while(s.wave<k)this.wave(g,++s.wave)},
    wave(g,n){if(n%2===1||n===this.WAVES){g.mps.forEach(P=>{P.sp*=this.AGGR;P.pat*=this.AGGR;P.vt*=this.AGGR_SENSE;P.vn*=this.AGGR_SENSE;P.hr*=this.AGGR_SENSE});void 0}
      if(n%2===0||n===this.WAVES){if(!g.mp||NET.host)g.start_raid()}},
    checkWin(g){return g.cs.el>=this.TOTAL},
    onDraw(g){const s=Math.ceil(Math.max(0,this.TOTAL-g.cs.el)),low=s<=30,bl=low&&Math.floor(g.t*2)%2===0;
      T(String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0"),F(46,1),W/2,34,bl?"#ff6a5a":low?"#ffb0a5":"#f0f0f0",1);
      T(t("cond.timed.hud"),F(16),W/2,64,"#9a9a9a",1)}
  }
};

const FIN={
  A:25, B:29, C:78, D:115, E:140, F:143, END:200,
  vp:3.9, walk:2.3, strafe:2.7,
  px0:14, door:3.5,
  runAt:2.0, breakAt:1.0, burst:4.9,
  P:16, wrapAt:26, R:13, Rcut:15.5,
  openN:[4,12], openS:[8,14],
  gap:[[29,5.5],[45,6.5],[62,5],[78,5],[90,4],[115,3],[140,3],[143,5],[165,5.5],[200,4.5]], gapStep:1.2,
  sp:[{a:31,b:66,s0:13,s1:9},{a:137,b:200,s0:9,s1:6.5}],
  bump:.55, pulse:[78,115]
};
const LF={top:10,spd:.04,win:5,fade:1.2,pmax:100,
  drain:.7,refill:50,shotCost:8,doorCost:6,reload:10,handWin:3,doorHold:2,hold:3,jam:3,back:.5,drop:3,fall:.4,hit:.5,face:.61,first:8,
  st:[{gap:[18,24],types:["under"],under:4.5,door:5,hand:3},
      {gap:[13,18],types:["under","door"],under:4,door:5,hand:3},
      {gap:[9,13],types:["under","door","hand"],under:3,door:4,hand:2.5}]};
const tfin=(k,d)=>{let s;try{s=t(k)}catch(e){}return s&&s!==k?s:d};
const FSAY=[
  [79,114,[["fin.a0","Черт…"],["fin.a1","Ноги совсем ватные."],["fin.a2","Кажется, я бегу уже целую вечность."],["fin.a3","В легких горит так, будто я наглотался раскаленного песка, а в глазах все плывет"],
    ["fin.a4","Сердце колотится где-то в горле…"],["fin.a5","Сейчас упаду."],["fin.a6","Просто споткнусь о следующую кочку, и всё. Конец."],["fin.a7","Зачем я вообще сюда полез?"],
    ["fin.a8","Зачем пытаюсь?"],["fin.a9","Силы на нуле…"],["fin.a10","Может, просто остановиться?"],["fin.a11","Пусть догоняют, пусть накрывает…"]]],
  [115.5,139.5,[["fin.b0","Нет."],["fin.b1","Нет, черт возьми!"],["fin.b2","Если я сейчас встану — я труп."],["fin.b3","Всё, через что я прошел до этого уровня, все эти попытки, вся эта боль — всё будет зря!"],
    ["fin.b4","Я не для того дошел так далеко, чтобы сдаться в шаге от финиша!"],["fin.b5","Плевать на боль. Плевать, что мышцы сводит судорогой."],
    ["fin.b6","Пока я дышу — я двигаюсь. Вон там, впереди, уже виден свет выхода!"],["fin.b7","Осталось совсем чуть-чуть!"]]],
  [140,143,[["fin.c0","Я выживу!"]]]];
function finSub(tm){for(let si=0;si<FSAY.length;si++){const[a,b,L]=FSAY[si];if(tm<a||tm>=b)continue;
    const w=L.map(r=>r[1].length+14),sum=w.reduce((x,y)=>x+y,0);let s=a;
    for(let i=0;i<L.length;i++){const e=s+(b-a)*w[i]/sum;if(tm<e)return{k:L[i][0],d:L[i][1],big:si===2,al:Math.min(1,(tm-s)/.3,(e-tm)/.4)};s=e}}
  return null}
function heartbeat(v){if(!ac||ac.state!=="running")return;if(SND.sfx_pulse){playBuf(SND.sfx_pulse,v);return}
  const t0=ac.currentTime;[0,.23].forEach((o,i)=>{const os=ac.createOscillator(),g=ac.createGain(),s=t0+o;os.type="sine";os.frequency.setValueAtTime(i?46:60,s);os.frequency.exponentialRampToValueAtTime(26,s+.2);
    g.gain.setValueAtTime(.0001,s);g.gain.linearRampToValueAtTime(v*(i?.75:1),s+.02);g.gain.exponentialRampToValueAtTime(.0001,s+.24);os.connect(g);g.connect(sfxB);os.start(s);os.stop(s+.26)})}
class Game{
  constructor(o){o=o||{};this.mp=!!o.mp;this.diff=DIFFS.includes(o.diff)?o.diff:(o.gm==="nightmare"?"nightmare":"normal");this.speedrun=o.speed!=null?!!o.speed:o.gm==="speed";this.D=DIFF[this.diff];this.cond=condOk(o.cond,this.mp);this.CD=CONDS[this.cond];this.noObj=!!this.CD.noObj;this.seed=o.seed;this.touch=new TouchUI;this.touch.nomark=!this.D.marks;this.exit=null;this.dbg=DBG.state();this.new_game()}
  new_game(){if(this.monsters)this.stopLoops();CH.final.stop();this.fin=null;this.touch.fin=false;this.cs={};this.touch.lift=false;this.lift=null;this.winTxt=null;if(this.mp)R=mulberry(this.seed||1);const L=this.level=new Level(this.D,this.CD,this.mp);
    const npl=this.mp?cl(NET.players.size+1,1,4):1,A=this.D.ai,gmf=A.spd*(1+.05*(npl-1));this.mps=MP.map(P=>({...P,sp:P.sp*gmf,pat:P.pat*gmf,vt:P.vt*A.vis,vn:P.vn*A.vis,hr:P.hr*A.hear}));const p=this.player={};this.reset_player();
    this.monsters=[0,1,2].map(t=>{const mf=pick([0,0,1]);return new Monster(L.far_cell(L.start,26,mf),mf,t,this.D)});
    const bo=rnd(this.D.light.at[0],this.D.light.at[1]);R=Math.random;this.maxl=this.D.lives;this.lives=this.maxl;this.stage="maze";this.route=null;this.actT=0;this.actLives=this.lives;console.info("[WN] stage: maze");this.bo_n=0;this.mpm=0;this.imm=0;this.spec=null;this.specI=0;this.sniff_t=this.D.sniff?rnd(this.D.sniff[0],this.D.sniff[1]):0;this.push_t=0;this.labels=[];this.keys=0;this.has_code=false;this.killer=0;this.bo_at=bo;this.bo_done=false;this.mode="play";this.questStage=0;this.noteDoc=null;this.modePrev=null;this.t=this.play_time=0;this.msg="";this.msg_t=0;
    this.fly=[];this.drag=null;this.ui_stand=null;this.pad="";this.pad_msg="";this.shake=0;this.js_t=0;this.fade=1;this.interact=null;this.light=.9;this.fstate="normal";this.ft=rnd(this.D.light.first[0],this.D.light.first[1]);this.ftick=0;this._tm=null;
    this.inv={};this.slot=0;this.slots=[];this.glows=[];this.det_c=0;this.marks=[];this.markN=0;this.fx=[];this.drops=[];this.did=0;this.dropped=null;this.wires=[];this.wid=0;this.siren=0;this.siren_on=false;this.sirenT=0;this.sirenMine=false;this.gate_open=false;this.parts={gear:0,fuel:0};
    this.lift_on=false;this.lift_ready=false;this.lift_t=0;this.lift_c=0;this.lift_mine=false;this.hold=0;this.hum_t=0;this.wrong=0;this.ca=false;this.cb=false;
    this.dir_t=rnd(this.D.dir.gap[0],this.D.dir.gap[1]);this.raid=null;this.flash_t=0;this.strobe=0;this.sane=1;this.sane_c=0;this.lit=true;this.fear=false;this.ghost=null;this.ghost_t=rnd(8,14);this.step_t=rnd(6,12);this.say_t=0;this.sayI=0;
    this.pa_cd=0;this.pa_heard=new Set();this.paMsg="";this.paT=0;this.grab(true);this.stopLoops();this.hook("onStart")}
  reset_player(keepTorch){const L=this.level,p=this.player,tor=p.torch;p.crouch=false;p.cr=0;p.noise=0;Object.assign(p,{x:L.start[0],y:L.start[1],angle:L.start_angle,stamina:1,exhausted:false,sprinting:false,moving:false,
    hidden:false,hide_tile:null,hide_dir:0,hide_exit:[L.start[0],L.start[1]],look_off:0,cam:[L.start[0],L.start[1]],torch:!!keepTorch&&tor,bob_t:0,hide_cd:0,floor:0,z:0,vz:0,dash_t:0,dash_cd:0,adr:0,stim:0,shadow:0,trapped:0,charge:keepTorch&&p.charge!=null?p.charge:1,pills:0,det:0,mirror:0})}
  get live(){return this.mode==="play"||this.mode==="final"||this.mode==="lift"}
  get SL(){return this.CD.slots||SLOTS}
  grab(on){on?lock():unlockMouse()}
  notify(t,d){this.msg=t;this.msg_t=d||3}
  hook(n,...a){if(this.fin||this.stage==="lift")return;const H=this.stage==="bunker"?BUNK:this.stage==="forest"?FOREST:this.CD,f=H[n];return f?f.call(H,this,...a):undefined}
  stopLoops(){if(typeof FOREST!=="undefined")FOREST.quiet();CH.lamp.stop();(this.monsters||[]).forEach(m=>{m.ch.a.stop();m.ch.b.stop()})}
  update_audio(){if(!Object.keys(SND).length)return;const p=this.player,L=this.level,calm=(L.in_safe(p.x,p.y,p.floor)?.45:1)*(p.stim>0?.55:1)*(this.fin?(this.fin.t>=FIN.E?.2:.38):1);
    for(const m of this.monsters){const dx=m.x-p.x,dy=m.y-p.y,d=Math.max(.01,hyp(dx,dy));let muff,lat;
      if(m.floor===p.floor){muff=Math.pow(.28,L.walls_between(p.x,p.y,m.x,m.y,p.floor));lat=(-dx*Math.sin(p.angle)+dy*Math.cos(p.angle))/d}else{muff=.16;lat=0}
      let mon=Math.pow(Math.max(0,1-d/13),1.8)*calm*muff,run;
      if(m.state===CHASE){mon=Math.min(1,mon*1.5+.1*calm*muff);run=Math.pow(Math.max(0,1-d/16),1.4)*calm*muff}else run=Math.pow(Math.max(0,1-d/6),1.5)*.3*calm*muff;
      m.aud+=(mon-m.aud)*.15;m.aud_run+=(run-m.aud_run)*.15;
      const ms=SET.monSnd?1:0,vl=(1-.8*Math.max(0,lat))*ms,vr=(1+.8*Math.min(0,lat))*ms;
      if(m.type===0){loopSnd(m.ch.a,"monster",m.aud*vl,m.aud*vr);loopSnd(m.ch.b,"running",m.aud_run*vl,m.aud_run*vr)}
      else{const v=Math.max(m.aud*.4,m.aud_run);loopSnd(m.ch.b,m.type===1?"boiled":"locust",v*vl,v*vr)}}
    const lv=!SET.hum||this.fin||this.fstate==="long"?0:(this.fstate!=="normal"||this.strobe>0)?.9:.12;loopSnd(CH.lamp,"lamp",lv,lv)}
  update_prox(){const p=this.player,L=this.level;for(const m of this.monsters){if(m.floor!==p.floor){m.prox*=.8;continue}
    let v=Math.pow(Math.max(0,1-hyp(m.x-p.x,m.y-p.y)/10),1.2);if(v>0&&L.walls_between(p.x,p.y,m.x,m.y,p.floor))v*=.5;m.prox+=(v-m.prox)*.2}}
  sched_bo(){const a=this.D.light.again;
    if(!a){this.bo_done=true;return}
    this.bo_done=false;this.bo_n=(this.bo_n|0)+1;this.bo_at=this.play_time+a[0]+mulberry((this.seed||1)*31+this.bo_n*7919)()*(a[1]-a[0])}
  update_light(dt){if(this.hook("light",dt))return;
    if(this.mp&&!NET.host){this.ft-=dt;if(this.fstate==="normal")this.light=.92;else if(this.fstate==="burst"){this.ftick-=dt;if(this.ftick<=0){this.ftick=rnd(.03,.1);this.light=pick([.05,.95,.3,.9,.1,.7])}}else this.light=.03;return}
    const was=this.fstate;this.light_step(dt);if(this.mp&&this.fstate!==was)NET.event({type:"light",s:this.fstate,ft:+this.ft.toFixed(2)})}
  light_step(dt){const Lt=this.D.light;this.ft-=dt;if(!this.bo_done&&this.play_time>=this.bo_at){this.bo_done=true;this.fstate="long";this.ft=rnd(Lt.len[0],Lt.len[1]);this.light=.03;void 0}
    if(this.fstate==="normal"){this.light=.92;if(this.ft<=0){this.fstate=R()<Lt.blackP?"blackout":"burst";this.ft=this.fstate==="burst"?rnd(Lt.burst[0],Lt.burst[1]):rnd(Lt.black[0],Lt.black[1])}}
    else if(this.fstate==="burst"){this.ftick-=dt;if(this.ftick<=0){this.ftick=rnd(.03,.1);this.light=pick([.05,.95,.3,.9,.1,.7])}if(this.ft<=0){this.fstate="normal";this.ft=rnd(Lt.gap[0],Lt.gap[1])}}
    else{this.light=.03;if(this.ft<=0){if(this.fstate==="long"){this.fstate="burst";this.ft=rnd(Lt.back[0],Lt.back[1]);void 0;this.sched_bo()}else{this.fstate="normal";this.ft=rnd(Lt.gap[0],Lt.gap[1])}}}}
  kill(m,noJs){if(DBG.f(this,"god")||this.mode==="jumpscare"||this.mode==="spec"||this.mode==="win"||this.imm>0||this.mpm)return;if(this.hook("onPlayerHit",m)===false)return;this.killer=m?m.type:0;this.lives--;
    if(noJs){this.ui_stand=null;this.stopLoops();CH.final.stop();if(this.lives>0)this.respawn();else if(this.mp)this.die_mp();else{this.mode="over";this.grab(false)}return}
    this.mode="jumpscare";this.js_t=0;this.ui_stand=null;this.stopLoops();CH.final.stop();
    const sn=SND["scream_"+["","boiled","locust"][this.killer]]||(this.killer===3&&SND.m4_scream)||SND.scream;vib([400,80,400]);if(sn&&SET.monSnd)CH.scream.play(sn,0,1,1)}
  setStage(name){this.stage=name;this.actT=0;this.actLives=this.lives;this.stopLoops();stopSiren();CH.scream.stop();
    this.fade=1;this.interact=null;this.ui_stand=null;this.hold=0;this.msg="";this.msg_t=0;
    if(name==="maze")showHud(this);else if(name!=="final")hideHud();console.info("[WN] stage:",name)}
  act_restart(){console.info("[WN] act restart stub:",this.stage);this.new_game()}
  respawn(){if(this.stage==="lift"&&this.lift_respawn){this.lift_respawn();return}
    if(this.stage==="bunker"){this.bk_respawn();return}
    if(this.stage==="forest"){FOREST.respawn(this);return}
    if(this.fin||this.stage==="final"){this.fin_init();return}const L=this.level;this.reset_player(true);this.sane=Math.max(this.sane,.6);if(this.mp)this.imm=4;else this.monsters.forEach(m=>{const mf=pick([0,0,1]);m.reposition(L.far_cell(L.start,26,mf),mf)});
    this.mode="play";this.fade=1;void 0}
  cast(px,py,rdx,rdy){const g=this.level.floors[this.player.floor].grid;let mx=Math.floor(px),my=Math.floor(py);
    const ddx=rdx?Math.abs(1/rdx):1e30,ddy=rdy?Math.abs(1/rdy):1e30;let stx,sdx,sty,sdy,side=0,t;
    if(rdx<0){stx=-1;sdx=(px-mx)*ddx}else{stx=1;sdx=(mx+1-px)*ddx}if(rdy<0){sty=-1;sdy=(py-my)*ddy}else{sty=1;sdy=(my+1-py)*ddy}
    for(;;){if(sdx<sdy){sdx+=ddx;mx+=stx;side=0}else{sdy+=ddy;my+=sty;side=1}if(mx<0||my<0||mx>=SZ||my>=SZ)return[99,1,0,side,mx,my];t=g[my][mx];if(t&&t!==6&&t!==7)break}
    let dist,wx;if(side===0){dist=sdx-ddx;wx=py+rdy*dist}else{dist=sdy-ddy;wx=px+rdx*dist}return[dist,t,wx-Math.floor(wx),side,mx,my]}
  find_interact(){const p=this.player,L=this.level;if(p.hidden)return{k:"unhide"};if(p.trapped>0)return{k:"struggle"};
    {const r=this.hook("bkLook");if(r!==undefined)return r}let best=null;
    for(const[o,k]of[...L.floors[p.floor].stands.map(n=>[n,"stand"]),[L.stairs,"stairs"]]){const dx=o.x-p.x,dy=o.y-p.y,d=hyp(dx,dy);
      if(d<1.8){const ad=mod(Math.atan2(dy,dx)-p.angle+Math.PI,2*Math.PI)-Math.PI;if(Math.abs(ad)<.65&&(!best||d<best.d)&&L.los(p.x,p.y,o.x,o.y,p.floor))best={d,o,k}}}
    if(best)return{k:best.k,o:best.k==="stand"?best.o:null};
    if(this.mp)for(const r of NET.players.values())if(r.seen&&r.trapped&&r.m===0&&r.floor===p.floor&&hyp(r.x-p.x,r.y-p.y)<1.8)return{k:"free",o:r};
    if(this.drops.length){let bd=null;for(const d of this.drops)if(d.f===p.floor){const dd=hyp(d.x-p.x,d.y-p.y);if(dd<1.1&&(!bd||dd<bd.d))bd={d:dd,o:d}}if(bd)return{k:"drop",o:bd.o}}
    {const gd=L.floors[p.floor].grid;for(const[x,y]of L.doors[p.floor]){if(gd[y][x]!==6)continue;const dx=x+.5-p.x,dy=y+.5-p.y,d=hyp(dx,dy);
      if(d<1.7&&d>.8&&Math.abs(angD(Math.atan2(dy,dx),p.angle))<.6)return{k:"door",o:[x,y]}}}
    const[dist,t,,,mx,my]=this.cast(p.x,p.y,Math.cos(p.angle),Math.sin(p.angle));
    if(dist<1.6){if(t===2)return{k:"hide",o:[mx,my]};if(t===4)return{k:"gate"};if(t===5)return{k:"lift"};if(t===3)return{k:"door",o:[mx,my]};if(t===8)return{k:"panel",o:[mx,my]}}return null}
  spot_free(x,y,f){const L=this.level,r=.22;
    for(const ox of[-r,r])for(const oy of[-r,r])if(L.solid(x+ox,y+oy,f))return false;
    for(const n of L.floors[f].stands)if(hyp(x-n.x,y-n.y)<.6)return false;
    return hyp(x-L.stairs.x,y-L.stairs.y)>=.55}
  free_near(x,y,f,rad){let best=null,bd=1e9;
    for(let oy=-rad;oy<=rad;oy+=.25)for(let ox=-rad;ox<=rad;ox+=.25){const d=hyp(ox,oy);if(d>rad||d>=bd)continue;if(this.spot_free(x+ox,y+oy,f)){best=[x+ox,y+oy];bd=d}}
    return best}
  hide_spot(mx,my,dx,dy,f){const cx=mx+.5,cy=my+.5;
    for(const[a,b]of[[dx,dy],[-dx,-dy],[-dy,dx],[dy,-dx]])if(this.spot_free(cx+a,cy+b,f))return[cx+a,cy+b];
    return this.free_near(cx,cy,f,2)}
  leave_hide(){const p=this.player,t0=p.hide_tile;let e=null,cx=p.x,cy=p.y;
    if(t0){cx=t0[0]+.5;cy=t0[1]+.5;e=this.hide_spot(t0[0],t0[1],Math.round(Math.cos(p.hide_dir)),Math.round(Math.sin(p.hide_dir)),p.floor)}
    if(!e)e=p.hide_exit;
    p.hidden=false;p.x=e[0];p.y=e[1];p.cam=[e[0],e[1]];p.angle=hyp(e[0]-cx,e[1]-cy)>.01?Math.atan2(e[1]-cy,e[0]-cx):p.hide_dir;p.hide_cd=.4}
  do_interact(){const it=this.interact,p=this.player;if(!it)return;const k=it.k;
    if(this.hook("bkUse",it))return;
    if(k==="unhide"){if(p.hide_cd<=0)this.leave_hide()}
    else if(k==="hide"&&p.hide_cd<=0){const[mx,my]=it.o,cx=mx+.5,cy=my+.5,vx=p.x-cx,vy=p.y-cy;let dx,dy;
      if(Math.abs(vx)>Math.abs(vy)){dx=vx>0?1:-1;dy=0}else{dx=0;dy=vy>0?1:-1}
      if(this.level.solid(cx+dx,cy+dy,p.floor)){const alt=[[-dx,-dy],[-dy,dx],[dy,-dx]].find(([a,b])=>!this.level.solid(cx+a,cy+b,p.floor));if(alt){dx=alt[0];dy=alt[1]}}
      p.hidden=true;p.hide_tile=[mx,my];p.hide_dir=Math.atan2(dy,dx);p.hide_exit=[cx+dx,cy+dy];p.look_off=0;p.angle=p.hide_dir;p.x=cx;p.y=cy;
      p.cam=[cx+dx*.44,cy+dy*.44];p.hide_cd=.5;blip("hide",.5,0);if(this.mp&&!NET.host)NET.event({type:"hide",x:cx,y:cy,f:p.floor});this.monsters.forEach(m=>{
      if(m.state===CHASE&&m.seen&&hyp(m.x-cx,m.y-cy)<6.5){m.alert([cx,cy]);m.lurk=m.D.ai.lurk-.9}})}
    else if(k==="stand"){this.ui_stand=it.o;this.mode="drawers";this.grab(false)}
    else if(k==="gate"){this.questStage=Math.max(this.questStage|0,1);const L=this.level,lk=this.hook("exitLocked");
      if(lk)this.notify(t(lk),3);
      else if(this.gate_open)this.win();
      else if(this.siren_on)this.notify(t("n.gate.work",{s:Math.ceil(this.siren)}),2);
      else if(this.keys<KEYS)this.notify(t("n.gate.keys",{max:KEYS,n:this.keys}),3);
      else if(L.pon.size<3)this.notify(t("n.gate.power",{n:L.pon.size}),3);
      else{this.mode="keypad";this.pad="";this.pad_msg="";this.grab(false)}}
    else if(k==="lift")this.use_lift();
    else if(k==="door")this.door_toggle(it.o[0],it.o[1]);
    else if(k==="panel"){const key=p.floor+":"+it.o[0]+":"+it.o[1];
      if(this.level.pon.has(key))this.notify(t("n.panel.already"),2);
      else if((this.inv.lockpick|0)>0){this.spend("lockpick");this.hold=0;this.panel_on(p.floor,it.o[0],it.o[1])}
      else this.notify(t("n.panel.hold"),2)}
    else if(k==="struggle")p.trapped=Math.max(0,p.trapped-.6);
    else if(k==="free"){NET.event({type:"free",to:it.o.id});it.o.trapped=false;this.notify(t("n.free",{who:it.o.n}),2)}
    else if(k==="drop")this.pick_drop(it.o)
    else if(k==="stairs")this.use_stairs()}
  use_stairs(){const p=this.player,L=this.level;p.floor=1-p.floor;let[ex,ey,a]=L.stairs_exit[p.floor];if(!this.spot_free(ex,ey,p.floor)){const s=this.free_near(ex,ey,p.floor,2);if(s){ex=s[0];ey=s[1]}}p.hidden=false;p.x=ex;p.y=ey;p.angle=a;p.cam=[ex,ey];
    p.moving=p.sprinting=false;this.fade=1;this.interact=null;void 0}
  open(i){const n=this.ui_stand;if(!n||n.opened[i])return;if(!n.shown)n.shown=[false,false];
    if(!n.shown[i]){n.shown[i]=true;blip("drawer",.8,0);this.hook("onAct","drawer",n.x,n.y,this.player.floor);if(n.drawers[i][0]==="junk")this.pickDrawer(i);return}
    this.pickDrawer(i)}
  pickDrawer(i){const n=this.ui_stand;if(!n||n.opened[i])return;const k=n.drawers[i][0],bk=this.hook("takeBlock",k);if(bk){this.notify(t(bk),3);return}
    if(USE.includes(k)&&!this.inv[k]&&this.slots.length>=this.SL&&!this.CD.swap){this.notify(t("n.slots.full",{n:this.SL}),3);return}
    n.opened[i]=true;if(this.mp){const f=this.player.floor,si=this.level.floors[f].stands.indexOf(n);if(si>=0)NET.event({type:"open",f,s:si,i})}
    const r=this.dr()[i];this.take(k,null,true,n.drawers[i][1]);
    if(k!=="junk"){const j=this.slots.indexOf(k),to=j>=0?this.slotRect(j):rect(W-150,40,56,56);this.fly.push({k,x:r.x+r.w/2,y:r.y+r.h/2,tx:to.x+to.w/2,ty:to.y+to.h/2,t:0})}}
  dragStart(p){const n=this.ui_stand;if(this.mode!=="drawers"||!n)return;this.dr().forEach((r,i)=>{if(inR(r,p)&&n.shown&&n.shown[i]&&!n.opened[i]&&n.drawers[i][0]!=="junk")this.drag={i,sx:p[0],sy:p[1],x:p[0],y:p[1]}})}
  dragMove(p){if(this.drag){this.drag.x=p[0];this.drag.y=p[1]}}
  dragEnd(p){const d=this.drag;if(!d)return;this.drag=null;if(this.mode!=="drawers")return;if(hyp(p[0]-d.sx,p[1]-d.sy)<12||!inR(this.dr()[d.i],p))this.pickDrawer(d.i)}
  drawFly(){for(const a of this.fly){const q=Math.min(1,a.t/.45),e=q*q*(3-2*q);itemImg(a.k,a.x+(a.tx-a.x)*e,a.y+(a.ty-a.y)*e-Math.sin(q*Math.PI)*60,110-60*e)}}
  take(k,who,own,txt){if(own&&k!=="junk")blip("pickup",.8,0);if(own&&k&&k.indexOf("note.")===0){this.readNote(k);return}const L=this.level,sf=who?".o":".me",tp=(n,o)=>t("take."+n+sf,Object.assign({who:who},o));
    if(k==="key"&&this.stage==="bunker"){this.bk.skey=true;this.notify(t("bk.n.gotkey"),4);return}
    if(k==="key"){this.keys++;void 0}
    else if(k==="code"){this.has_code=true;void 0}
    else if(k==="codeA"||k==="codeB"){this[k==="codeA"?"ca":"cb"]=true;void 0}
    else if(k==="gear"||k==="fuel"){this.parts[k]++;void 0}
    else if(k==="torch"){if(own){this.cs.tor=true;void 0}}
    else if(ITEMS[k]&&own){this.dropped=null;this.give(k,k==="flash"?3:k==="lockpick"?2:1);void 0}}
  close(){this.mode="play";this.ui_stand=null;this.grab(true)}
  readNote(k){this.noteDoc=k;if(this.stage==="bunker"&&SND.b_page)blip("click",.8,0,"b_page");this.modePrev=this.mode;this.mode="note";if(k==="note.act")this.questStage=Math.max(this.questStage|0,2);this.grab(false)}
  closeNote(){this.mode=this.modePrev||"play";this.noteDoc=null;this.grab(this.mode==="play"||this.mode==="lift")}
  drawNote(){const d=this.noteDoc;ctx.fillStyle="rgba(0,0,0,.82)";ctx.fillRect(0,0,W,H);
    const pn=rect(W/2-280,H/2-292,560,584);box(pn,"#1a1a1a","#c8c8c8",3);
    T(t(d+".title"),F(24,1),W/2,pn.y+38,"#f0f0f0",1);
    const f=F(18),maxW=pn.w-64;let y=pn.y+82;
    t(d+".body",this.noteArgs).split("\n").forEach(par=>{wrapT(par,f,maxW,6).forEach(ln=>{if(y<pn.y+pn.h-54){T(ln,f,pn.x+32,y,"#e6e6e6");y+=22}})});
    const nc=t("note.close"),hint=nc&&nc!=="note.close"?nc:(TOUCH?"коснись — закрыть":"E / Esc — закрыть");
    T(hint,F(20),W/2,pn.y+pn.h-24,"#9a938e",1)}
  win(){if(this.mp){this.win_end();return}if(this.fin)return;this.fin_begin()}
  win_end(){this.mode="win";this.stopLoops();blip("win",1,0);this.grab(false);if(this.mp){this.mpm=2;NET.event({type:"win"})}}
  submit(){const L=this.level;
    if(this.stage==="bunker"){const b=this.bk,code=""+b.liv.d1+b.liv.d2+b.st.marks[0].v+b.st.marks[1].v;
      if(this.pad===code){b.labOpen=true;this.pad="";this.close();this.bk_enter_room("lab")}else{this.pad="";this.pad_msg="pad.wrong";this.shake=.6;blip("drawer",1,0,"b_keys")}return}
    if(this.pad===L.code){this.mode="play";this.pad="";this.grab(true);this.start_siren(true)}
    else{this.pad="";this.pad_msg="pad.wrong";this.shake=.6;const gc=L.gate_c;this.noise(gc[0],gc[1],0,99,true);
      if(++this.wrong>=3){this.wrong=0;this.noise(gc[0],gc[1],0,99);void 0}}}
  kp(c){if(c==="<")this.pad=this.pad.slice(0,-1);else if(c==="X")this.close();else if(this.pad.length<4){this.pad+=c;this.pad_msg="";if(this.stage==="bunker"&&SND.b_keys)blip("click",.8,0,"b_keys");if(this.pad.length===4)this.submit()}}
  blocked(x,y){if(DBG.f(this,"noclip"))return DBG.oob(x,y);const L=this.level,f=this.player.floor,r=.22;for(const ox of[-r,r])for(const oy of[-r,r])if(L.solid(x+ox,y+oy,f))return true;
    for(const n of L.floors[f].stands)if(hyp(x-n.x,y-n.y)<.55)return true;if(L.debris)for(const n of L.debris)if(n.block&&hyp(x-n.x,y-n.y)<.4)return true;return hyp(x-L.stairs.x,y-L.stairs.y)<.5}
  update_player(dt){const p=this.player,tc=TOUCH?this.touch:null;
    let turn=mouseTurn(dt)*.0024*SET.sens+((keys.has("ArrowRight")?1:0)-(keys.has("ArrowLeft")?1:0))*2*dt;mouseDX=0;if(tc)turn+=tc.pop()*.005*SET.sens;
    p.hide_cd=Math.max(0,p.hide_cd-dt);p.dash_cd=Math.max(0,p.dash_cd-dt);if(p.z>0||p.vz>0){p.vz-=7*dt;p.z+=p.vz*dt;if(p.z<=0){p.z=0;p.vz=0}}
    const bk=this.stage==="bunker";if(bk&&p.hidden){this.bk_move(dt,false)}
    if(p.hidden){p.look_off=cl(p.look_off+turn,-.45,.45);p.angle=p.hide_dir+p.look_off;p.sprinting=p.moving=false;p.stamina=Math.min(1,p.stamina+.25*dt);return}
    p.angle+=turn;if(this.mode!=="play"){p.moving=p.sprinting=false;return}
    if(p.trapped>0){p.moving=p.sprinting=false;p.cam=[p.x,p.y];return}
    const fx=Math.cos(p.angle),fy=Math.sin(p.angle),rx=-fy,ry=fx,k=c=>keys.has(c)?1:0;
    let mv=(k("KeyW")||k("ArrowUp"))-(k("KeyS")||k("ArrowDown")),st=k("KeyD")-k("KeyA");if(tc){mv-=tc.move[1];st+=tc.move[0]}
    const vx=fx*mv+rx*st,vy=fy*mv+ry*st,n=hyp(vx,vy);p.moving=n>0;
    const want=((SET.sprintTog?sprintLatch:(k("ShiftLeft")||k("ShiftRight")))||(tc&&tc.sprint))&&p.moving;if(tc&&p.exhausted)tc.sprint=false;if(p.exhausted)sprintLatch=false;if(p.exhausted&&p.stamina>.3)p.exhausted=false;
    p.sprinting=!!(want&&!p.exhausted&&p.stamina>0);if(bk)p.sprinting=this.bk_move(dt,!!want);
    if(p.sprinting){if(!(p.adr>0))p.stamina-=.26*(p.crouch?1.5:1)*dt;if(p.stamina<=0){p.stamina=0;p.exhausted=true}}else p.stamina=Math.min(1,p.stamina+.16*dt);
    if(p.dash_t>0){p.dash_t-=dt;const ds=9*dt,dx=fx*ds,dy=fy*ds;if(!this.blocked(p.x+dx,p.y))p.x+=dx;if(!this.blocked(p.x,p.y+dy))p.y+=dy;p.moving=true}
    else if(n>0){const sp=(p.crouch?2.3*(p.sprinting?.8:.5):p.sprinting?3.9:2.3)*(p.stim>0?1.2:1)*DBG.spd(this)*dt,dx=vx/n*sp,dy=vy/n*sp;if(!this.blocked(p.x+dx,p.y))p.x+=dx;if(!this.blocked(p.x,p.y+dy))p.y+=dy;p.bob_t+=dt*(p.sprinting?11:7)*(p.crouch?.75:1)}
    p.cam=[p.x,p.y]}
  update(dt){this.t+=dt;this.touch.bunker=this.stage==="bunker";this.touch.forest=this.stage==="forest";this.touch.frNight=this.stage==="forest"&&!!this.fr&&this.fr.phase==="night2";this.actT=(this.actT||0)+dt;if(this.mode!==this._tm){this.touch.reset();this._tm=this.mode}
    if(this.msg_t>0)this.msg_t-=dt;for(const a of this.fly)a.t+=dt;this.fly=this.fly.filter(a=>a.t<.45);this.shake=Math.max(0,this.shake-dt);if(this.mode==="pause"&&!this.mp)return;
    if(this.imm>0)this.imm-=dt;const m=this.mode;
    if(["play","drawers","keypad","spec","note"].includes(m)||(this.mp&&m==="pause")){this.play_time+=dt;this.fade=Math.max(0,this.fade-dt/1.4);m==="spec"?this.update_spec(dt):this.update_player(dt);this.update_light(dt);this.update_extra(dt);DBG.update(this,dt);
      if(!this.mp)this.monsters.forEach(mo=>mo.update(dt,this));this.update_prox();if(m==="play")this.interact=this.find_interact();this.update_audio()}
    else if(m==="final")this.update_final(dt);
    else if(m==="lift")this.update_lift(dt);
    else if(m==="jumpscare"){this.js_t+=dt;if(this.js_t>=JT){CH.scream.stop();if(this.lives>0)this.respawn();else if(this.mp)this.die_mp();else{this.mode="over";this.grab(false)}}}
    if(m!=="over"&&m!=="win"){this.hook("onUpdate",dt);if((m==="play"||m==="drawers"||m==="keypad"||(this.mp&&m==="pause"))&&this.hook("checkWin"))this.win()}
    if(this.speedrun)this.tick_timer();if(this.mp)this.mp_update(dt)}
  tick_timer(){const e=document.getElementById("wn-timer");if(e){const t=this.play_time;e.textContent=String(Math.floor(t/60)).padStart(2,"0")+":"+(t%60).toFixed(1).padStart(4,"0")}}
  pause(on){if(on){this.mode="pause";this.grab(false);if(ac&&!this.mp)ac.suspend()}else{this.mode=this.fin?"final":this.stage==="lift"?"lift":"play";this.grab(true);if(ac)ac.resume()}}
  mic_guard(){const inPipes=this.stage==="bunker"&&this.level&&this.level.pipes&&!this.exit&&this.mode!=="over"&&this.mode!=="win";
    if(!inPipes){if(MIC.on)MIC.stop();if(this.micbox){this.micbox.remove();this.micbox=null}}}
  act(a){if(a==="resume")this.pause(false);else if(a==="restart")this.new_game();else if(a==="menu")this.exit="menu"}
  key(e){const c=e.code,m=this.mode;if(c==="F11"){fs();return}
    if(m==="cine"){if(c==="KeyE"||c==="Space"||c==="Escape"||c==="Enter")this.stage==="forest"?FOREST.skip(this,c):CINE.skip(this);return}
    if(this.stage==="forest"&&m==="play"){if(c==="KeyC")this.player.crouch=!this.player.crouch;else if(c==="KeyG")FOREST.throw(this);if(!["KeyE","KeyF","Escape"].includes(c))return}
    if(this.stage==="bunker"&&m==="play"){if(c==="KeyC"){const p=this.player;if(!p.hidden)p.crouch=!p.crouch;return}if(!["KeyE","KeyF","Escape"].includes(c))return}
    if(m==="play"||m==="final"){if(c==="Space")this.jump();else if(c==="ShiftLeft"||c==="ShiftRight")this.dash();if(c==="KeyE")this.do_interact();else if(c==="KeyF")this.toggle_torch();else if(c==="KeyG")this.use("cracker");else if(c==="KeyQ")this.use_sel();else if(c==="KeyZ")this.cycle();else if(c==="KeyM")this.mark();else if(/^Digit[1-5]$/.test(c))this.selSlot(+c.slice(-1)-1);else if(/^Numpad[1-4]$/.test(c))this.say(+c.slice(-1)-1);else if(c==="Escape")this.pause(true)}
    else if(m==="pause"){if(c==="Escape")this.pause(false);else if(c==="KeyQ")this.exit="menu"}
    else if(m==="drawers"){if(c==="Escape"||c==="KeyE")this.close();else if(/^(Digit|Numpad)1$|ArrowUp/.test(c))this.open(0);else if(/^(Digit|Numpad)2$|ArrowDown/.test(c))this.open(1)}
    else if(m==="lift"){if(c==="Escape")this.pause(true);else if(c==="KeyE")this.lift_e();else if(c==="Space")this.lift_jump()}
    else if(m==="note"){if(c==="KeyE"||c==="Escape")this.closeNote()}
    else if(m==="keypad"){if(c==="Escape")this.close();else if(c==="Backspace")this.kp("<");else if(c==="Enter"||c==="NumpadEnter"){if(this.pad.length===4)this.submit()}else if(/^\d$/.test(e.key))this.kp(e.key)}
    else if(m==="spec"){if(c==="Escape")this.exit="menu";else if(c==="KeyE"||c==="Space"||c==="ArrowRight")this.specI++;else if(c==="ArrowLeft")this.specI--}
    else if(m==="over"){if(c==="Enter")this.new_game();else if(c==="Escape")this.exit="menu"}
    else if(m==="win"&&(c==="Enter"||c==="Escape"))this.exit="menu"}
  tap(p){const m=this.mode;
    if(m==="cine"){this.stage==="forest"?FOREST.skip(this,null,p):CINE.skip(this);return}
    if(m==="play"||m==="final"||m==="lift")lock();
    else if(m==="spec"){if(!this.spec){for(const[,a,r]of this.btns())if(inR(r,p))this.act(a)}else this.specI++}
    else if(m==="pause"||m==="over"||m==="win"){for(const[,a,r]of this.btns())if(inR(r,p))this.act(a)}
    else if(m==="drawers"){const r=this.dr();let hit=false;for(let i=0;i<2;i++)if(inR(r[i],p)){hit=true;const n=this.ui_stand;if(!(n.shown&&n.shown[i]))this.open(i)}
      if(!hit&&(inR(this.closeR(),p)||!inR(this.panel(),p)))this.close()}
    else if(m==="note")this.closeNote();
    else if(m==="keypad"){for(const[l,r]of this.padKeys()[1])if(inR(r,p)){this.kp(l);break}}}
  touchEv(kind,id,p){if(this.mode!=="play"&&this.mode!=="final"&&this.mode!=="lift")return;
    if(kind==="down"&&this.mode!=="lift")for(let i=0;i<this.SL;i++)if(this.slots[i]&&inR(this.slotRect(i),p)){if(this.slot===i)this.use_sel();else this.slot=i;return}
    this.touch.feed(kind,id,p);for(const a of this.touch.acts.splice(0)){
    if(a==="e"){if(this.mode==="lift")this.lift_e();else this.do_interact()}else if(a==="shoot")this.lift_shoot();else if(a==="jump")this.lift_jump();else if(a==="stop")this.lift_stop();else if(a==="panel"&&!this.lift_facing())this.notify(tfin("lift.n.face","ПОВЕРНИСЬ К ЩИТКУ"),2);else if(a==="f")this.toggle_torch();else if(a==="use")this.stage==="forest"?FOREST.throw(this):this.use_sel();else if(a==="next")this.cycle();else if(a==="say")this.say(this.sayI=((this.sayI|0)+1)%4);else if(a==="mark")this.mark();else if(a==="pause")this.pause(true);else if(a==="crouch"&&!this.player.hidden)this.player.crouch=!this.player.crouch}}
  mark(){const p=this.player;if(!this.D.marks||this.mode!=="play"||p.hidden||p.trapped>0)return;
    const near=this.marks.findIndex(m=>m.f===p.floor&&hyp(m.x-p.x,m.y-p.y)<1.2);
    if(near>=0){this.marks.splice(near,1);blip("mark",.5,0);void 0;return}
    if(this.marks.length>=MAXM)this.marks.shift();
    this.marks.push({x:p.x,y:p.y,f:p.floor,n:++this.markN});blip("mark",.7,0);void 0}
  jump(){const p=this.player,fn=this.mode==="final";if(!(fn||DBG.air(this))||!(fn||this.mode==="play")||p.hidden||p.z>0)return;p.vz=DBG.vz(this);p.z=.001}
  dash(){const p=this.player;if(!DBG.air(this)||this.mode!=="play"||p.hidden||p.z<=.02||p.dash_cd>0)return;p.dash_cd=2;p.dash_t=.3;blip("dash",.5,0);if(window.NET)NET.event({type:"dash"})}
  targets(){const p=this.player;if(!this.mp)return[p];const o=[];
    if(["play","drawers","keypad","pause"].includes(this.mode)&&this.imm<=0&&this.mpm===0)o.push({id:NET.id,x:p.x,y:p.y,floor:p.floor,hidden:p.hidden,torch:p.torch,sprinting:p.sprinting,angle:p.angle,shadow:p.shadow>0});
    NET.players.forEach(r=>{if(r.seen&&r.m===0&&!(r.imm>0))o.push({id:r.id,r,x:r.x,y:r.y,floor:r.floor,hidden:r.hidden,torch:r.torch,sprinting:r.sprinting,angle:r.angle,shadow:r.shadow})});return o}
  hit(m,p){if(p.r){p.r.imm=JT+4;NET.event({type:"kill",to:p.id,k:m.type})}else this.kill(m)}
  die_mp(){this.mpm=1;this.mode="spec";this.specI=0;this.spec=null;this.grab(false);const p=this.player;p.hidden=false;p.z=0;p.vz=0;
    NET.event({type:"death"});void 0}
  update_spec(dt){const p=this.player,a=[];NET.players.forEach(r=>{if(r.seen&&r.m===0)a.push(r)});a.sort((x,y)=>x.id<y.id?-1:1);
    if(!a.length){this.spec=null;return}this.specI=mod(this.specI,a.length);const r=this.spec=a[this.specI];
    p.x=r.x;p.y=r.y;p.angle=r.angle;p.floor=r.floor;p.torch=r.torch;p.hidden=!!r.hidden;p.cam=[r.x,r.y];p.moving=r.sprinting;p.sprinting=false;p.z=r.z||0}
  snd3d(kind,x,y,f,range,gain,alt){const p=this.player;if(f!==p.floor)return;const dx=x-p.x,dy=y-p.y,d=Math.max(.01,hyp(dx,dy));
    const v=Math.pow(Math.max(0,1-d/range),1.5)*gain*Math.pow(.35,this.level.walls_between(p.x,p.y,x,y,f));blip(kind,v,(-dx*Math.sin(p.angle)+dy*Math.cos(p.angle))/d,alt)}
  mirror_mon(dt){const a=NET.mon;if(!a)return;const k=Math.min(1,dt*10);
    this.monsters.forEach((m,i)=>{const s=a[i];if(!s)return;const x=+s[0],y=+s[1],f=s[2]|0;
      if(f!==m.floor||hyp(x-m.x,y-m.y)>5){m.x=x;m.y=y}else{m.x+=(x-m.x)*k;m.y+=(y-m.y)*k}m.floor=f;m.state=s[3]|0;m.freeze=s[4]|0;m.stun=s[5]|0})}
  host_ai(dt){this.monsters.forEach(m=>m.update(dt,this));
    if(this.D.sniff){this.sniff_t-=dt;if(this.sniff_t<=0){this.sniff_t=rnd(this.D.sniff[0],this.D.sniff[1]);const ts=this.targets();
      if(ts.length){const t=pick(ts),m=pick(this.monsters);m.sniff=10;m.sniffId=t.id;m.repath=0;m.goal=null}}}
    this.push_t-=dt;if(this.push_t<=0){this.push_t=.1;NET.pushMon(this.monsters.map(m=>[Math.round(m.x*100)/100,Math.round(m.y*100)/100,m.floor,m.state,m.freeze>0?1:0,m.stun>0?1:0]))}}
  mp_update(dt){const p=this.player,k=Math.min(1,dt*12);
    NET.players.forEach(r=>{if(!r.seen)return;const ox=r.x,oy=r.y;r.x+=(r.tx-r.x)*k;r.y+=(r.ty-r.y)*k;r.z+=(r.tz-r.z)*k;r.angle+=angD(r.ta,r.angle)*k;r.imm=Math.max(0,(r.imm||0)-dt);
      const dd=hyp(r.x-ox,r.y-oy);
      if(r.m===0&&!r.hidden&&r.floor===p.floor&&dd<1){r.sd=(r.sd||0)+dd;if(r.sd>(r.sprinting?1.25:.85)){r.sd=0;this.snd3d("step",r.x,r.y,r.floor,r.sprinting?11:7,r.sprinting?.5:.3)}}});
    if(NET.host)this.host_ai(dt);else this.mirror_mon(dt);
    
    if(NET.inGame){const a=mod(p.angle+Math.PI,2*Math.PI)-Math.PI;
      NET.pushState({x:+p.x.toFixed(2),y:+p.y.toFixed(2),a:+a.toFixed(2),f:p.floor,h:p.hidden?1:0,t:p.torch?1:0,s:p.sprinting?1:0,z:+(p.z||0).toFixed(2),m:this.mpm,q:p.shadow>0?1:0,w:p.trapped>0?1:0})}}
  net_ev(ev){const L=this.level,r=ev.from?NET.players.get(ev.from):null,who=ev.n||t("n.player");
    switch(ev.type){
    case"open":{const fl=L.floors[ev.f],n=fl&&fl.stands[ev.s];if(!n||n.opened[ev.i])break;n.opened[ev.i]=true;const k=n.drawers[ev.i][0];
      this.take(k,who,false,n.drawers[ev.i][1]);
      this.snd3d("open",n.x,n.y,ev.f,14,.5);break}
    case"dash":if(r)this.snd3d("dash",r.x,r.y,r.floor,16,.7);break;
    case"step":if(r)this.snd3d("step",r.x,r.y,r.floor,10,.4);break;
    case"death":if(r)r.m=1;void 0;playBuf(SND.scream,.12);break;
    case"win":if(r)r.m=2;void 0;break;
    case"kill":if(ev.to===NET.id)this.kill({type:ev.k|0});break;
    case"cracker":this.fx.push({x:ev.x,y:ev.y,f:ev.f,t:3,mine:false});break;
    case"wire":this.wires.push({x:ev.x,y:ev.y,f:ev.f,id:ev.id});break;
    case"wirehit":this.wires=this.wires.filter(w=>w.id!==ev.id);this.snd3d("open",ev.x,ev.y,ev.f,24,1);break;
    case"flash":if(NET.host)this.flash_apply(ev.x,ev.y,ev.a,ev.f);if(ev.f===this.player.floor)this.flash_t=Math.max(this.flash_t,.25);break;
    case"noise":if(NET.host)this.noise_local(ev.x,ev.y,ev.f,ev.r,ev.one);break;
    case"door":this.door_set(ev.f,ev.x,ev.y,ev.v,false);this.snd3d("open",ev.x+.5,ev.y+.5,ev.f,16,.6);break;
    case"bash":this.snd3d("step",ev.x+.5,ev.y+.5,ev.f,22,1.4);break;
    case"panel":{const key=ev.f+":"+ev.x+":"+ev.y;if(!L.pon.has(key)){L.pon.add(key);void 0;this.snd3d("open",ev.x+.5,ev.y+.5,ev.f,20,.8)}break}
    case"haz":{const h=L.floors[ev.f].haz[ev.i];if(h){if(h.t==="b")h.sprung=true;else h.cd=8;this.snd3d("open",h.x,h.y,ev.f,22,1)}break}
    case"siren":this.start_siren(false);break;
    case"lift":this.start_lift(false);break;
    case"fuse":this.fix_light(false);break;
    case"light":{const was=this.fstate;this.fstate=ev.s;this.ft=+ev.ft||0;if(ev.s==="long"){this.bo_done=true;this.light=.03}else if(was==="long")this.sched_bo();break}
    case"free":if(ev.to===NET.id){this.player.trapped=0;void 0}break;
    case"raid":void 0;break;
    case"short":this.strobe=this.D.dir.shortLen;void 0;break;
    case"say":if(r&&ev.i>=0&&ev.i<4){const p=this.player,dx=r.x-p.x,dy=r.y-p.y,rel=angD(Math.atan2(dy,dx),p.angle),same=r.floor===p.floor,
        ar=!same?"":Math.abs(rel)<.6?"↑":Math.abs(rel)>2.2?"↓":rel>0?"→":"←";
      this.notify(same?t("say.same",{who:who,ph:ph(ev.i),ar:ar,d:Math.round(hyp(dx,dy))}):t("say.other",{who:who,ph:ph(ev.i),f:r.floor+1}),4);blip("open",.4,cl(Math.sin(rel),-1,1))}break;
    case"bottle":this.fx.push({x:ev.x,y:ev.y,f:ev.f,t:.35,mine:false,kind:"bottle"});break;
    case"glow":this.glows.push({x:ev.x,y:ev.y,f:ev.f,t:150});break;
    case"wedge":L.wedge.add(ev.f+":"+ev.x+":"+ev.y);break;
    case"smoke":L.smokes.push({x:ev.x,y:ev.y,f:ev.f,t:10});break;
    case"hide":if(NET.host)this.monsters.forEach(m=>{if(m.floor===ev.f&&m.state===CHASE&&hyp(m.x-ev.x,m.y-ev.y)<6.5){m.alert([ev.x,ev.y]);m.lurk=m.D.ai.lurk-.9}});break;
    case"drop":if(ITEMS[ev.k]&&USE.includes(ev.k)&&!this.drops.some(d=>d.id===ev.id))this.drops.push({id:ev.id,x:+ev.x,y:+ev.y,f:ev.f|0,k:ev.k,c:ev.c|0});break;
    case"pick":this.drops=this.drops.filter(d=>d.id!==ev.id);break;
    default:this.hook("onEv",ev)}}
  avail(){return this.slots}
  cycle(){this.wheel(1)}
  wheel(d){if(this.slots.length)this.slot=mod(this.slot+d,this.slots.length)}
  selSlot(i){if(i<this.slots.length)this.slot=i}
  give(k,n){if(USE.includes(k)&&!this.inv[k]){if(this.slots.length>=this.SL&&this.CD.swap)this.drop_all();this.slots.push(k)}this.inv[k]=(this.inv[k]|0)+n}
  drop_all(){const p=this.player,nm=[];for(const k of this.slots){let x=p.x+Math.cos(p.angle)*.35,y=p.y+Math.sin(p.angle)*.35;if(this.level.solid(x,y,p.floor)){x=p.x;y=p.y}
      const d={id:(this.mp?NET.id:"s")+"_d"+(++this.did),x:+x.toFixed(2),y:+y.toFixed(2),f:p.floor,k,c:this.inv[k]|0};this.drops.push(d);
      if(this.mp)NET.event({type:"drop",id:d.id,x:d.x,y:d.y,f:d.f,k:d.k,c:d.c});nm.push(ITEMS[k].n);delete this.inv[k]}
    this.slots=[];this.slot=0;if(nm.length)this.dropped=nm.join(", ")}
  pick_drop(d){if(!this.drops.includes(d))return;this.drops=this.drops.filter(x=>x!==d);if(this.mp)NET.event({type:"pick",id:d.id});blip("pickup",.8,0);
    this.dropped=null;this.give(d.k,d.c);void 0}
  spend(k){const n=(this.inv[k]|0)-1;if(n>0)this.inv[k]=n;else{delete this.inv[k];const i=this.slots.indexOf(k);if(i>=0)this.slots.splice(i,1);this.slot=cl(this.slot,0,Math.max(0,this.slots.length-1))}}
  nearest_mon(){const p=this.player;let b=99;for(const m of this.monsters)if(m.floor===p.floor)b=Math.min(b,hyp(m.x-p.x,m.y-p.y));return b}
  paSay(k,s){if(this.pa_heard.has(k)){s.once=true;return}if(this.pa_cd>0||this.nearest_mon()<6)return;
    this.pa_cd=20;this.pa_heard.add(k);s.once=true;const n=k.replace(".","_");
    if(SND[n]){SND["sfx_"+n]=SND[n];this.snd3d(n,s.x,s.y,s.f,14,1.2)}
    this.paMsg=t(k);this.paT=4}
  paTick(dt){const p=this.player;this.pa_cd=Math.max(0,this.pa_cd-dt);this.paT=Math.max(0,this.paT-dt);if(this.mode==="spec")return;
    for(const s of(this.level.pa||[]))if(!s.once&&s.f===p.floor&&hyp(s.x-p.x,s.y-p.y)<2.5){void 0;if(this.pa_cd>0)break}}
  mirror_target(){const p=this.player,L=this.level,want=["key","gear","fuel"];let best=null;
    for(let fl=0;fl<2;fl++)for(const n of L.floors[fl].stands)for(let j=0;j<2;j++){if(n.opened[j]||!want.includes(n.drawers[j][0]))continue;
      const same=fl===p.floor,tx=same?n.x:L.stairs.x,ty=same?n.y:L.stairs.y,d=hyp(tx-p.x,ty-p.y)+(same?0:1000);
      if(!best||d<best.rank)best={x:tx,y:ty,d:d%1000,k:n.drawers[j][0],other:!same,rank:d}}
    return best}
  use_sel(){const a=this.slots;if(a.length)this.use(a[mod(this.slot,a.length)])}
  toggle_torch(){const p=this.player;if(p.hidden||p.shadow>0||this.fin)return;if(!p.torch&&p.charge<=0){this.notify(t("n.torch.dead"),2);return}
    if(!p.torch){const bk=this.hook("torchBlock");if(bk){this.notify(t(bk),2.5);return}}p.torch=!p.torch;this.hook("onAct","torch",p.x,p.y,p.floor)}
  use(k){const p=this.player,L=this.level,a=p.angle,f=p.floor;
    if(this.mode!=="play"||p.hidden||!((this.inv[k]|0)>0)||(p.trapped>0&&k!=="energy"))return;
    const land=m=>{let d=0;while(d<m&&!L.solid(p.x+Math.cos(a)*(d+.4),p.y+Math.sin(a)*(d+.4),f))d+=.3;return[p.x+Math.cos(a)*d,p.y+Math.sin(a)*d]},
      ev=(t,x,y)=>{if(this.mp)NET.event({type:t,x:+x.toFixed(2),y:+y.toFixed(2),f})};
    if(k==="cracker"){const[x,y]=land(6);this.fx.push({x,y,f,t:3,mine:true});ev("cracker",x,y);this.notify(t("use.cracker"),2)}
    else if(k==="adren"){p.adr=8;p.stamina=1;p.exhausted=false;this.notify(t("use.adren"),3)}
    else if(k==="stim"){p.stim=30;this.notify(t("use.stim"),3)}
    else if(k==="shadow"){p.shadow=15;p.torch=false;this.notify(t("use.shadow"),3)}
    else if(k==="flash"){this.flash_t=.45;if(this.mp)NET.event({type:"flash",x:+p.x.toFixed(2),y:+p.y.toFixed(2),a:+a.toFixed(2),f});if(!this.mp||NET.host)this.flash_apply(p.x,p.y,a,f);
      this.notify(t("use.flash",{n:this.inv.flash-1}),2)}
    else if(k==="wire"){const w={x:+p.x.toFixed(2),y:+p.y.toFixed(2),f,id:(this.mp?NET.id:"s")+"_"+(++this.wid)};this.wires.push(w);if(this.mp)NET.event({type:"wire",...w});this.notify(t("use.wire"),2)}
    else if(k==="bottle"){const[x,y]=land(7);this.fx.push({x,y,f,t:.35,mine:true,kind:"bottle"});ev("bottle",x,y);this.notify(t("use.bottle"),1.5)}
    else if(k==="glow"){this.glows.push({x:p.x,y:p.y,f,t:150});ev("glow",p.x,p.y);this.notify(t("use.glow"),3)}
    else if(k==="battery"){if(p.charge>=.99){this.notify(t("use.battery.full"),2);return}p.charge=Math.min(1,p.charge+.5);this.notify(t("use.battery",{p:Math.round(p.charge*100)}),2.5)}
    else if(k==="energy"){if(p.trapped>0){p.trapped=0;this.notify(t("use.energy.trap"),2.5)}
      else if(p.stamina>=.99){this.notify(t("use.energy.full"),2);return}
      else{p.stamina=Math.min(1,p.stamina+.5);if(p.stamina>.3)p.exhausted=false;this.notify(t("use.energy"),2.5)}}
    else if(k==="pills"){this.sane=Math.min(1,this.sane+.45);p.pills=8;this.notify(t("use.pills"),3)}
    else if(k==="wedge"){const[dist,t,,,mx,my]=this.cast(p.x,p.y,Math.cos(a),Math.sin(a));
      if(t!==3||dist>1.8){this.notify(t("use.wedge.no"),2.5);return}
      const key=f+":"+mx+":"+my;if(L.wedge.has(key)){this.notify(t("use.wedge.already"),2);return}
      L.wedge.add(key);if(this.mp)NET.event({type:"wedge",f,x:mx,y:my});blip("door_close",.6,0);this.notify(t("use.wedge"),3.5)}
    else if(k==="smoke"){const[x,y]=land(5);L.smokes.push({x,y,f,t:10});ev("smoke",x,y);this.notify(t("use.smoke"),3)}
    else if(k==="lockpick"){this.notify(t("use.lockpick"),2.5);return}
    else if(k==="detector"){p.det=10;this.det_c=0;this.notify(t("use.detector"),3.5)}
    else if(k==="mirror"){if(!this.mirror_target()){this.notify(t("use.mirror.none"),3);return}
      p.mirror=4;this.sane=Math.max(0,this.sane-.25);this.notify(t("use.mirror"),3)}
    this.spend(k)}
  flash_apply(x,y,a,f){let hit=0;this.monsters.forEach(m=>{if(m.floor!==f)return;const dx=m.x-x,dy=m.y-y,d=hyp(dx,dy);
      if(d<9&&Math.abs(angD(Math.atan2(dy,dx),a))<.6&&this.level.los(x,y,m.x,m.y,f)){m.stun=4;m.lurk=0;hit++}});if(hit&&this.mode==="play")void 0}
  noise(x,y,f,rad,one){if(this.mp&&!NET.host){NET.event({type:"noise",x:+x.toFixed(2),y:+y.toFixed(2),f,r:rad,one:one?1:0});return}this.noise_local(x,y,f,rad,one)}
  noise_local(x,y,f,rad,one){if(this.hook("noiseLocal",x,y,f,rad,one))return;let a=this.monsters.filter(m=>m.floor===f&&hyp(m.x-x,m.y-y)<=rad*this.D.ai.hear);if(one){a.sort((u,v)=>hyp(u.x-x,u.y-y)-hyp(v.x-x,v.y-y));a=a.slice(0,1)}a.forEach(m=>m.alert([x,y]))}
  rage_fx(m){this.snd3d("dash",m.x,m.y,m.floor,18,.9)}
  door_set(f,x,y,v,send){const g=this.level.floors[f].grid;if(g[y][x]!==3&&g[y][x]!==6&&g[y][x]!==7)return;g[y][x]=v;if(v!==3)this.level.wedge.delete(f+":"+x+":"+y);if(send&&this.mp)NET.event({type:"door",f,x,y,v})}
  door_toggle(x,y){const p=this.player,f=p.floor,v=this.level.floors[f].grid[y][x];
    if(v===3){this.door_set(f,x,y,6,true);blip("door_open",.7,0);this.hook("onAct","door",x+.5,y+.5,f)}
    else if(v===6){if(hyp(p.x-x-.5,p.y-y-.5)<.9||this.monsters.some(m=>m.floor===f&&hyp(m.x-x-.5,m.y-y-.5)<1)){this.notify(t("n.door.block"),2);return}this.door_set(f,x,y,3,true);blip("door_close",.9,0);this.hook("onAct","door",x+.5,y+.5,f)}}
  door_bash(m,nx){if(m.floor===this.player.floor&&hyp(m.x-this.player.x,m.y-this.player.y)<7)vib(70);this.snd3d("step",nx[0]+.5,nx[1]+.5,m.floor,22,1.4);if(this.mp)NET.event({type:"bash",x:nx[0],y:nx[1],f:m.floor})}
  door_break(f,nx){this.door_set(f,nx[0],nx[1],7,true);this.snd3d("boom",nx[0]+.5,nx[1]+.5,f,26,1.2)}
  panel_on(f,x,y){const L=this.level;L.pon.add(f+":"+x+":"+y);void 0;blip("open",1,0);
    this.noise(x+.5,y+.5,f,999,true);if(this.mp)NET.event({type:"panel",f,x,y})}
  start_siren(mine){if(this.siren_on||this.gate_open)return;this.siren_on=true;this.siren=Math.round(15*this.D.sirenMul);this.sirenT=0;this.sirenMine=mine;
    void 0;if(mine&&this.mp)NET.event({type:"siren"})}
  start_lift(mine){if(this.lift_on||this.lift_ready)return;this.lift_on=true;this.lift_t=15;this.lift_c=0;this.lift_mine=mine;void 0;if(mine&&this.mp)NET.event({type:"lift"})}
  fix_light(mine){this.fstate="burst";this.ft=rnd(this.D.light.back[0],this.D.light.back[1]);this.light=.9;this.sched_bo();void 0;if(mine&&this.mp)NET.event({type:"fuse"})}
  use_lift(){const L=this.level;
    if(this.fstate==="long"&&!this.CD.noFuse&&(this.inv.fuse|0)>0){this.inv.fuse--;this.fix_light(true);return}
    const lk=this.hook("exitLocked");if(lk){this.notify(t(lk),3);return}
    if(this.lift_ready){this.win();return}
    if(this.lift_on){this.notify(t("n.lift.run",{s:Math.ceil(this.lift_t)}),2);return}
    const g=this.parts.gear,fu=this.parts.fuel;if(g<2||fu<1){this.notify(t("n.lift.need",{g:g,f:fu}),4);return}
    if(this.mp)this.start_lift(true);else this.lift_begin()}
  say(i){if(!this.mp||this.mode!=="play"||this.say_t>0||!NET.inGame||i<0||i>3)return;this.say_t=2;NET.event({type:"say",i});this.notify(t("say.me",{ph:ph(i)}),2)}
  director(){if(R()<this.D.dir.raidP||this.CD.noShort)this.start_raid();
    else{this.strobe=this.D.dir.shortLen;void 0;if(this.mp)NET.event({type:"short"})}}
  start_raid(){const ts=this.targets(),cnt=[0,0];ts.forEach(t=>{if(t.floor>=0)cnt[t.floor]++});
    const f=cnt[0]===cnt[1]?pick([0,1]):cnt[1]>cnt[0]?1:0;this.raid={f,t:20,k:0};void 0;if(this.mp)NET.event({type:"raid",f})}
  update_extra(dt){if(this.stage==="bunker"||this.stage==="forest")return;const p=this.player,L=this.level,f=p.floor,host=!this.mp||NET.host,alive=this.mode!=="spec";void 0;
    if(alive){p.adr=Math.max(0,p.adr-dt);p.stim=Math.max(0,p.stim-dt);p.shadow=Math.max(0,p.shadow-dt);p.trapped=Math.max(0,p.trapped-dt)}
    if(alive){p.pills=Math.max(0,p.pills-dt);p.det=Math.max(0,p.det-dt);p.mirror=Math.max(0,p.mirror-dt);
      if(p.torch){p.charge=Math.max(0,p.charge-dt/(this.CD.torchSec||TORCH_SEC));if(p.charge<=0){p.torch=false;void 0}}
      if(p.det>0){this.det_c-=dt;if(this.det_c<=0){this.det_c=1.6;blip("click",.5,0);this.noise(p.x,p.y,f,8)}}}
    this.glows.forEach(g=>g.t-=dt);this.glows=this.glows.filter(g=>g.t>0);
    L.smokes.forEach(sm=>sm.t-=dt);L.smokes=L.smokes.filter(sm=>sm.t>0);
    this.flash_t=Math.max(0,this.flash_t-dt);this.strobe=Math.max(0,this.strobe-dt);this.say_t=Math.max(0,this.say_t-dt);
    if(this.strobe>0&&this.fstate!=="long")this.light=strobeL(this.t);
    for(const c of this.fx){c.t-=dt;if(c.t<=0){c.done=1;const b=c.kind==="bottle";
      this.snd3d(b?"step":"boom",c.x,c.y,c.f,b?12:28,b?.7:1.3);
      if(c.mine){if(b)this.noise(c.x,c.y,c.f,7,true);else this.noise(c.x,c.y,c.f,15)}}}
    this.fx=this.fx.filter(c=>!c.done);
    if(host){for(const w of this.wires)for(const m of this.monsters)if(!w.done&&m.floor===w.f&&hyp(m.x-w.x,m.y-w.y)<.6){w.done=1;m.slow=5;this.snd3d("open",w.x,w.y,w.f,24,1);
        if(this.mp)NET.event({type:"wirehit",id:w.id,x:w.x,y:w.y,f:w.f})}this.wires=this.wires.filter(w=>!w.done)}
    if(alive&&this.mode==="play"&&p.z<.2&&!DBG.f(this,"god"))L.floors[f].haz.forEach((h,i)=>{if(h.cd>0)h.cd-=dt;if(h.cd>0||h.sprung)return;const d=hyp(p.x-h.x,p.y-h.y);
      if(h.t==="g"&&p.sprinting&&d<.8){h.cd=8;blip("glass",1,0);this.noise(h.x,h.y,f,18);void 0;if(this.mp)NET.event({type:"haz",f,i})}
      else if(h.t==="b"&&d<.55){h.sprung=true;p.trapped=2.5;p.sprinting=false;blip("trap",1,0);this.noise(h.x,h.y,f,18);void 0;if(this.mp)NET.event({type:"haz",f,i})}});
    const il=this.interact,held=keys.has("KeyE")||(TOUCH&&Object.values(this.touch.bf).includes("e"));
    if(this.mode==="play"&&il&&il.k==="panel"&&!L.pon.has(f+":"+il.o[0]+":"+il.o[1])&&held){this.hold+=dt;if(this.hold>=3){this.hold=0;this.panel_on(f,il.o[0],il.o[1])}}else this.hold=Math.max(0,this.hold-dt*2);
    if(L.pon.size){this.hum_t-=dt;if(this.hum_t<=0){this.hum_t=2.6;for(const k of L.pon){const[pf,x,y]=k.split(":").map(Number);this.snd3d("step",x+.5,y+.5,pf,11,.7)}}}
    if(this.siren_on){this.siren-=dt;this.sirenT-=dt;if(this.sirenT<=0){this.sirenT=3;this.snd3d("siren",L.gate_c[0],L.gate_c[1],0,40,.5);if(this.sirenMine)this.noise(L.gate_c[0],L.gate_c[1],0,45)}
      if(this.siren<=0){this.siren_on=false;this.siren=0;this.gate_open=true;void 0}}
    if(this.lift_on){this.lift_t-=dt;this.lift_c-=dt;if(this.lift_c<=0){this.lift_c=2.4;this.snd3d("lift",L.lift[0],L.lift[1],0,40,.9);if(this.lift_mine)this.noise(L.lift[0],L.lift[1],0,40)}
      if(this.lift_t<=0){this.lift_on=false;this.lift_ready=true;void 0}}
    if(host){this.dir_t-=dt;if(this.dir_t<=0&&this.mode==="play"){this.dir_t=rnd(this.D.dir.gap[0],this.D.dir.gap[1]);this.director()}
      if(this.raid){const r=this.raid;r.t-=dt;r.k-=dt;if(r.k<=0){r.k=4;const ts=this.targets().filter(t=>t.floor===r.f);
        for(const m of this.monsters){if(m.floor!==r.f){if(m.state!==CHASE&&!m.cross)m.go_stairs(L)}else if(m.state!==CHASE&&ts.length){const t=pick(ts);m.alert([t.x+rnd(-3.5,3.5),t.y+rnd(-3.5,3.5)])}}}
        if(r.t<=0)this.raid=null}}
    if(alive)this.update_sane(dt)}
  update_sane(dt){const p=this.player,L=this.level,f=p.floor;this.sane_c-=dt;
    if(this.sane_c<=0){this.sane_c=.3;let lamp=L.in_safe(p.x,p.y,f);
      if(!lamp&&this.fstate!=="long")for(const[lx,ly]of L.floors[f].lamps)if(hyp(lx-p.x,ly-p.y)<4.5&&L.los(p.x,p.y,lx,ly,f)){lamp=true;break}
      if(!lamp)for(const g of this.glows)if(g.f===f&&hyp(g.x-p.x,g.y-p.y)<4&&L.los(p.x,p.y,g.x,g.y,f)){lamp=true;break}
      this.lit=lamp;this.fear=this.monsters.some(m=>m.floor===f&&!(m.stun>0)&&hyp(m.x-p.x,m.y-p.y)<7)}
    let d=this.lit?.05:p.torch?-.004:-.012;if(this.fear)d-=.025;this.sane=cl(this.sane+d*dt,0,1);
    if(this.sane<.5){this.step_t-=dt;if(this.step_t<=0){this.step_t=rnd(5,11)*(this.sane+.4);blip("step",.6,Math.random()<.5?-.8:.8)}}
    if(this.sane<.3&&!this.ghost){this.ghost_t-=dt;if(this.ghost_t<=0){this.ghost_t=rnd(10,18);this.spawn_ghost()}}
    if(this.ghost){const g=this.ghost;g.t-=dt;const d2=hyp(g.x-p.x,g.y-p.y);
      if(g.t<=0||g.f!==f||d2<3.5||(p.torch&&d2<12&&Math.abs(angD(Math.atan2(g.y-p.y,g.x-p.x),p.angle))<.35))this.ghost=null}}
  spawn_ghost(){const p=this.player,L=this.level;for(let k=0;k<8;k++){const a=p.angle+rnd(-.5,.5),d=rnd(5.5,8),x=p.x+Math.cos(a)*d,y=p.y+Math.sin(a)*d;
      if(!L.solid(x,y,p.floor)&&L.los(p.x,p.y,x,y,p.floor)){this.ghost={x,y,f:p.floor,t:2.2,type:0};return}}}
  wob(){const p=this.player;if(this.fin)return 0;return(this.sane<.5?Math.sin(this.t*1.9)*.035*(1-this.sane*2):0)+(p.stim>0?Math.sin(this.t*23)*.008:0)+(p.pills>0?Math.sin(this.t*3.1)*.03*Math.min(1,p.pills/2):0)}
  fin_begin(){this.stopLoops();CH.scream.stop();this.drops=[];this.wires=[];this.marks=[];this.glows=[];this.fx=[];this.ghost=null;this.raid=null;this.siren_on=false;this.lift_on=false;stopSiren();
    this.light=.95;this.fstate="normal";this.strobe=0;this.flash_t=0;this.sane=1;this.interact=null;this.ui_stand=null;this.touch.fin=true;
    if(TOUCH){const b=$el("btn-jump");if(b)b.style.display="block"}
    this.fin_init()}
  fin_init(){this.setStage("final");this.level=makeFinalLevel(this.D);this.reset_player();
    const music=!!(SND.final&&ac&&ac.state==="running");
    this.monsters=[0,1,2].map(ty=>{const m=new Monster([-99,-99],-1,ty,this.D);m.state=CHASE;m.grace=0;return m});
    this.fin={t:0,t0:music?ac.currentTime:0,music,obs:[],nextX:null,shake:0,broke:false,stag:0,push:0,beat:0,pulseT:0,sirT:0,bumped:null,R:FIN.R};
    if(music)CH.final.play(SND.final,0,1.6,1.6);
    this.imm=0;this.fade=1;this.msg="";this.msg_t=0;this.mode="final";this.grab(true)}
  fin_yaw(tm){const a=FIN.A,e=x=>x*x*(3-2*x);
    if(tm<a)return 0;if(tm<a+1)return Math.PI*e(tm-a);if(tm<a+2.2)return Math.PI;if(tm<a+3.6)return Math.PI*(1-e((tm-a-2.2)/1.4));return 0}
  fin_mult(tm){if(tm<FIN.C)return 1;if(tm<FIN.C+10)return 1-.55*(tm-FIN.C)/10;if(tm<FIN.D)return .45;
    if(tm<FIN.E)return .45+.35*(tm-FIN.D)/(FIN.E-FIN.D);if(tm<FIN.F)return .8+.2*(tm-FIN.E)/(FIN.F-FIN.E);return 1}
  fin_gap(tm){const g=FIN.gap;if(tm<=g[0][0])return g[0][1];
    for(let i=1;i<g.length;i++)if(tm<=g[i][0]){const a=g[i-1],b=g[i];return a[1]+(b[1]-a[1])*(tm-a[0])/(b[0]-a[0])}return g[g.length-1][1]}
  fin_look(){const Z=this.fin,tm=Z.t,sg=(a,b,x)=>cl((x-a)/(b-a),0,1);let red=0;
    if(tm<FIN.C)red=1;else if(tm<FIN.D)red=1-sg(FIN.C,FIN.D,tm);else if(tm<FIN.E){const s=Math.sin(tm*6.4);red=.9*(s>0?s*s:0)}else if(tm>=FIN.F)red=sg(FIN.F,FIN.F+1.5,tm);
    if(tm>=FIN.pulse[0]&&tm<FIN.pulse[1])red=Math.min(1,red+Z.beat*.12);
    return{g:red>.01?[1+.8*red,1-.7*red,1-.76*red]:null,w:null}}
  fin_hit(x,y){const Z=this.fin,p=this.player;if(this.blocked(x,y))return true;
    for(const o of Z.obs){if(o.gone)continue;
      if(o.k==="bin"){const d=hyp(x-o.x,y-o.y),rr=o.r+.22;
        if(d<rr){const nx=d?(o.x-x)/d:1,ny=d?(o.y-y)/d:0,bx=x+nx*rr,by=cl(y+ny*rr,19+o.r,22-o.r);
          if(hyp(x-bx,y-by)<rr-.03)return true;
          o.x=bx;o.y=by;Z.push=.2}
        continue}
      if(o.low&&p.z>.15)continue;
      if(Math.abs(x-o.x)<o.hx+.22&&Math.abs(y-o.y)<o.hy+.22){Z.bumped=o;return true}}
    return false}
  fin_bump(){const Z=this.fin;if(Z.bumped&&Z.stag<=.05){Z.stag=FIN.bump;Z.shake=.6;blip("step",1,0);vib(40)}}
  fin_shift(){const Z=this.fin,p=this.player,P=FIN.P;p.x-=P;p.cam=[p.x,p.y];for(const m of this.monsters)m.x-=P;for(const o of Z.obs)o.x-=P;if(Z.nextX!=null)Z.nextX-=P}
  fin_row(x){const Z=this.fin,ln=[19.5,20.5,21.5],kk=mod(Math.floor(x)-6,FIN.P),near=a=>a.some(v=>[-3,-2,-1,0,1,2].some(d=>mod(kk+d,FIN.P)===v)),dg=[near(FIN.openN),false,near(FIN.openS)];
    const kinds=Z.t>=FIN.F?["chair","chair","table","table","cot","cot","bin","dbl","cotw"]:["chair","chair","table","table","cot","bin","dbl"];
    for(let n=0;n<10;n++){const kind=pick(kinds),up=Math.random()<.5,bl=[false,false,false];let o=[];
      if(kind==="chair"){const i=ri(0,2);o=[{k:"chair",x,y:ln[i]+rnd(-.1,.1),hx:.25,hy:.25}];bl[i]=true}
      else if(kind==="bin"){const i=ri(0,2);o=[{k:"bin",x,y:ln[i],r:.27}];bl[i]=true}
      else if(kind==="table"||kind==="cot"){const y=up?19.95:21.05;o=[kind==="table"?{k:"table",x,y,hx:.35,hy:.85}:{k:"cot",x,y,hx:.22,hy:.85,low:true}];bl[up?0:2]=bl[1]=true}
      else if(kind==="cotw")o=[{k:"cotw",x,y:20.5,hx:.22,hy:1.5,low:true}];
      else{const f=ri(0,2);for(let i=0;i<3;i++)if(i!==f){o.push({k:"chair",x:x+rnd(-.3,.3),y:ln[i],hx:.25,hy:.25});bl[i]=true}}
      if([0,1,2].some(i=>!bl[i]&&!dg[i])){Z.obs.push(...o);return}}}
  fin_spawn(tm){const Z=this.fin,p=this.player,w=FIN.sp.find(s=>tm>=s.a&&tm<s.b);
    Z.obs=Z.obs.filter(o=>o.x>p.x-8);
    if(!w){Z.nextX=null;return}
    if(Z.nextX==null)Z.nextX=p.x+22;
    for(let g=0;g<4&&Z.nextX<p.x+22;g++){this.fin_row(Z.nextX);Z.nextX+=w.s0+(w.s1-w.s0)*(tm-w.a)/(w.b-w.a)+rnd(-1,1)}}
  update_final(dt){const Z=this.fin,p=this.player,L=this.level,tc=TOUCH?this.touch:null,k=c=>keys.has(c)?1:0,A=FIN.A,B=FIN.B;
    Z.t+=dt;if(Z.music&&ac.state==="running"){const a=ac.currentTime-Z.t0;Z.t+=(a-Z.t)*Math.min(1,dt*6)}
    const tm=Z.t;if(tm>=FIN.END){if(this.mp)this.win_end();else this.bunker_begin();return}
    this.fade=Math.max(0,this.fade-dt/1.4);Z.shake=Math.max(0,Z.shake-dt*1.6);Z.stag=Math.max(0,Z.stag-dt);Z.push=Math.max(0,Z.push-dt);Z.beat=Math.max(0,Z.beat-dt*3);
    Z.R=FIN.R+(FIN.Rcut-FIN.R)*cl(tm-(A-1),0,1)*cl(1-(tm-(B+1))/2,0,1);
    const cut=tm>=A&&tm<A+3.6,run=tm>=A+FIN.runAt,ramp=run?cl((tm-A-FIN.runAt)/.5,0,1):0,mult=this.fin_mult(tm);
    let turn=mouseTurn(dt)*.0024*SET.sens+(k("ArrowRight")-k("ArrowLeft"))*2*dt;mouseDX=0;if(tc)turn+=tc.pop()*.005*SET.sens;
    p.look_off=cut?p.look_off*Math.pow(.02,dt):cl(p.look_off+turn,-.7,.7);p.angle=this.fin_yaw(tm)+p.look_off;
    p.hide_cd=Math.max(0,p.hide_cd-dt);if(p.z>0||p.vz>0){p.vz-=7*dt;p.z+=p.vz*dt;if(p.z<=0){p.z=0;p.vz=0}}
    let mv=(k("KeyW")||k("ArrowUp"))-(k("KeyS")||k("ArrowDown")),st=k("KeyD")-k("KeyA");if(tc){mv-=tc.move[1];st+=tc.move[0]}
    let vx=0,vy=0;if(!run)vx=cut?0:cl(mv,-1,1)*FIN.walk;else vx=FIN.vp*mult*ramp*(Z.stag>0?.35:1)*(Z.push>0?.55:1);
    if(!cut)vy=cl(st,-1,1)*FIN.strafe*(.5+.5*mult);
    Z.bumped=null;const sx=vx*dt,sy=vy*dt;
    if(sx){const nx=p.x+sx;if(!this.fin_hit(nx,p.y))p.x=nx;else this.fin_bump()}
    if(sy){const ny=p.y+sy;if(!this.fin_hit(p.x,ny))p.y=ny;else this.fin_bump()}
    if(!run)p.x=cl(p.x,FIN.px0,FIN.px0+2.5);
    p.moving=Math.abs(vx)+Math.abs(vy)>.05;p.sprinting=false;p.bob_t+=p.moving?dt*(run?11*mult*ramp:7):0;p.cam=[p.x,p.y];
    if(run&&p.x>FIN.wrapAt)this.fin_shift();
    if(!Z.broke&&tm>=A+FIN.breakAt){Z.broke=true;L.floors[0].grid[20][3]=7;Z.shake=1.2;blip("boom",1,0);blip("door_close",1,0);
      this.monsters.forEach((m,i)=>{m.floor=0;m.x=FIN.door-1.3-i*.5;m.y=[20.5,19.7,21.3][i];m.state=CHASE;m.stun=0;m.freeze=0})}
    if(Z.broke){const vb=FIN.vp*mult;
      this.monsters.forEach((m,i)=>{
        if(tm<B)m.x+=FIN.burst*dt;
        else{const gap=p.x-m.x,gt=this.fin_gap(tm)+i*FIN.gapStep;m.x+=vb*cl(1+(gap-gt)*.12,.82,1.14)*dt}
        const ty=cl(p.y+[0,-.8,.8][i],19.5,21.5);m.y+=cl(ty-m.y,-1.4*dt,1.4*dt)});
      if(tm>=B-.3)for(const m of this.monsters)if(p.x-m.x<.9&&Math.abs(m.y-p.y)<.9){this.kill(m);return}}
    if(run&&!cut){const gd=L.floors[0].grid,ix=Math.floor(p.x);
      for(let q=ix-1;q<=ix+1;q++)if(Math.abs(p.x-q-.5)<.75&&((gd[18][q]===6&&p.y<19.85)||(gd[22][q]===6&&p.y>21.15))){this.kill(null);return}}
    this.fin_spawn(tm);
    if(tm>=FIN.pulse[0]&&tm<FIN.pulse[1]){Z.pulseT-=dt;if(Z.pulseT<=0){Z.pulseT=1.15-.35*(tm-FIN.pulse[0])/(FIN.pulse[1]-FIN.pulse[0]);Z.beat=1;heartbeat(.9)}}
    if(!Z.music){Z.sirT-=dt;if(Z.sirT<=0){Z.sirT=1.9;blip("siren",.9,0)}}
    this.update_prox();this.update_audio()}
  hud_final(){const Z=this.fin,tm=Z.t;
    for(let i=0;i<this.maxl;i++)heart(40+i*42,38,30,i<this.lives?"#ebebeb":"#373737");
    const cb=tm>=FIN.A-.5&&tm<FIN.B+.4?Math.min(1,(tm-FIN.A+.5)/.6,(FIN.B+.4-tm)/.5):0;if(cb>0){const bh=Math.floor(78*cb);ctx.fillStyle="#000";ctx.fillRect(0,0,W,bh);ctx.fillRect(0,H-bh,W,bh)}
    if(tm<FIN.A)T(tfin("fin.hint",TOUCH?"Стик — уклоняться · кнопка — прыжок":"A / D — уклоняться · Пробел — прыжок"),F(22),W/2,H-60,"#a0a0a0",1,cl(Math.min(tm/1.5,(FIN.A-tm)/1),0,1));
    ctx.fillStyle="#1e1e1e";ctx.fillRect(W/2-200,H-16,400,5);ctx.fillStyle="#bdbdbd";ctx.fillRect(W/2-200,H-16,400*cl(tm/FIN.END,0,1),5);
    const s=finSub(tm);if(s){const tx=tfin(s.k,s.d);
      if(s.big)T(tx,F(72,1),W/2,H-150,"#f5f5f5",1,s.al);
      else wrapT(tx,F(28),W-340,2).forEach((ln,i,a)=>T(ln,F(28),W/2,H-120-(a.length-1-i)*34,"#e6e6e6",1,s.al))}}
  lift_begin(){if(this.mp)return;this.route="lift";this.level=makeLiftLevel(this.D);this.reset_player();this.monsters=[];
    this.drops=[];this.wires=[];this.marks=[];this.glows=[];this.fx=[];this.ghost=null;this.raid=null;this.siren_on=false;this.lift_on=false;this.lift_ready=false;
    this.light=.9;this.fstate="normal";this.strobe=0;this.flash_t=0;this.sane=1;this.touch.lift=true;this.winTxt=null;
    this.setStage("lift");this.mode="lift";this.lift={floor:0,cracks:0,reload:0,power:LF.pmax,hand:0,th:null,gap:LF.first,jam:false,t:0,win:null,end:null,hold:0,jh:0,fall:0,hit:0,gun:false,anim:0};
    this.touch.gun=false;void 0}
  lift_facing(){return Math.abs(angD(this.player.angle,Math.PI))<LF.face}
  lift_door(){return Math.abs(angD(this.player.angle,-Math.PI/2))<LF.face}
  lift_gun(){const p=this.player,o=(this.level.items||[]).find(i=>i.k==="gun");if(!o)return null;const dx=o.x-p.x,dy=o.y-p.y;
    return hyp(dx,dy)<=1.3&&Math.abs(angD(Math.atan2(dy,dx),p.angle))<.8?o:null}
  lift_pick(){const S=this.lift,o=this.lift_gun();if(!o){this.notify(tfin("lift.n.needgun","НУЖНА ВИНТОВКА"),2);return}
    this.level.items=this.level.items.filter(i=>i!==o);S.gun=true;this.msg_t=0;blip("open",1,0);this.readNote("lift.note")}
  lift_e(){const S=this.lift;if(this.mode!=="lift"||!S||S.end!=null)return;
    if(S.floor>=LF.top){this.lift_stop();return}
    if(!S.gun){this.lift_pick();return}
    if((S.power<LF.pmax&&this.lift_facing())||(S.th&&S.th.k==="door"&&this.lift_door()))return;
    this.lift_shoot()}
  lift_shoot(){const S=this.lift;if(this.mode!=="lift"||!S||S.end!=null||S.fall>0||S.floor>=LF.top)return;
    if(!S.gun){this.lift_pick();return}
    if(S.th&&S.th.k==="door"&&this.lift_door())return;
    if(S.reload>0){this.notify(tfin("lift.n.reload","ПЕРЕЗАРЯДКА")+" "+Math.ceil(S.reload),1.5);blip("click",.4,0);return}
    S.reload=LF.reload;S.power=Math.max(0,S.power-LF.shotCost);blip("dash",1,0);blip("boom",.5,0);
    if(S.th&&S.th.k!=="door"){const k=S.th.k;this.lift_clear();void 0}
    else void 0}
  lift_stage(){const f=this.lift.floor;return LF.st[f<4?0:f<7?1:2]}
  lift_clear(){const S=this.lift,g=this.lift_stage().gap;S.th=null;S.hand=0;S.gap=rnd(g[0],g[1])}
  lift_threat(k){const S=this.lift,d=this.lift_stage()[k];S.th={k,t:d,max:d,p:0,s:0};if(k==="hand")S.hand=d*(LF.handWin/d)}
  lift_jump(){const S=this.lift,p=this.player;if(this.mode!=="lift"||!S||S.end!=null||S.fall>0||p.z>0)return;p.vz=2.2;p.z=.001;
    if(S.th&&S.th.k==="hand"&&S.floor<LF.top){this.lift_clear();this.lift_crack(false)}}
  lift_crack(strike){const S=this.lift;S.cracks++;S.hit=LF.hit;
    if(strike){S.floor=Math.max(0,S.floor-LF.back);blip("boom",.9,0);void 0}else blip("step",1,0);
    if(S.cracks>=3)this.lift_fall()}
  lift_fall(){const S=this.lift;S.cracks=0;S.floor=Math.max(0,S.floor-LF.drop);this.lift_clear();S.hold=0;S.hit=0;S.fall=LF.fall;
    blip("boom",1,0);void 0;this.kill(null,true)}
  update_lift(dt){const p=this.player,S=this.lift,tc=TOUCH?this.touch:null,bf=tc?Object.values(tc.bf):[],hE=keys.has("KeyE");if(tc)tc.gun=S.gun;
    let turn=mouseTurn(dt)*.0024*SET.sens+((keys.has("ArrowRight")?1:0)-(keys.has("ArrowLeft")?1:0))*2*dt;mouseDX=0;if(tc)turn+=tc.pop()*.005*SET.sens;
    p.angle+=turn;p.moving=p.sprinting=false;p.cam=[p.x,p.y];S.t+=dt;
    {const a0=S.anim;if(S.hit>0)S.anim-=dt*1.6;else if(S.power>0&&S.floor<LF.top)S.anim+=dt*.8;
      if(S.hit<=0&&Math.floor(S.anim)>Math.floor(a0))blip("step",.25,0);
      this.light=S.power<=0?.4:.95-(Math.random()<.03?.3*SET.strobe:0)-S.hit*.5}
    if(p.z>0||p.vz>0){p.vz-=7*dt;p.z+=p.vz*dt;if(p.z<=0){p.z=0;p.vz=0}}
    if(S.end!=null){S.end+=dt;this.fade=Math.min(1,S.end/LF.fade);if(S.end>=LF.fade+.4)this.lift_finish();return}
    const r0=S.reload;S.reload=Math.max(0,S.reload-dt);if(r0>0&&S.reload<=0)blip("click",.5,0);S.hit=Math.max(0,S.hit-dt);
    if(S.fall>0){S.fall-=dt;this.fade=1;return}
    {const fx=Math.cos(p.angle),fy=Math.sin(p.angle),k=c=>keys.has(c)?1:0;
      let mv=(k("KeyW")||k("ArrowUp"))-(k("KeyS")||k("ArrowDown")),st=k("KeyD")-k("KeyA");if(tc){mv-=tc.move[1];st+=tc.move[0]}
      const vx=fx*mv-fy*st,vy=fy*mv+fx*st,n=hyp(vx,vy);p.moving=n>0;
      if(n>0){const sp=1.2*dt,dx=vx/n*sp,dy=vy/n*sp;if(!this.blocked(p.x+dx,p.y))p.x+=dx;if(!this.blocked(p.x,p.y+dy))p.y+=dy;p.bob_t+=dt*6}
      p.cam=[p.x,p.y]}
    this.fade=Math.max(0,this.fade-dt/1.4);
    if(S.floor>=LF.top){S.hand=0;S.th=null;S.hold=0;
      if(S.jam){S.jh=(hE||bf.includes("stop"))?S.jh+dt:Math.max(0,S.jh-dt*2);if(S.jh>=LF.jam){S.jh=0;S.end=0}}
      else{if(S.win==null)S.win=LF.win;S.win-=dt;if(S.win<=0){S.win=null;S.jam=true;S.jh=0;void 0;this.kill(null,true)}}
      return}
    if(S.power>0){S.floor=Math.min(LF.top,S.floor+dt*LF.spd);S.power=Math.max(0,S.power-dt*LF.drain)}
    const hp=S.power<LF.pmax&&this.lift_facing()&&(hE||bf.includes("panel"));
    if(hp){S.hold+=dt;if(S.hold>=LF.hold){S.hold=0;S.power=Math.min(LF.pmax,S.power+LF.refill);blip("open",1,0);void 0}}else S.hold=Math.max(0,S.hold-dt*2);
    if(!S.gun)return;
    const X=S.th;
    if(!X){S.gap-=dt;if(S.gap<=0){const ty=this.lift_stage().types,n=S.last,pool=ty.length>1?ty.filter(k=>k!==n):ty;S.last=pool[Math.floor(Math.random()*pool.length)];this.lift_threat(S.last)}return}
    X.t-=dt;X.s-=dt;if(X.s<=0){X.s=X.k==="door"?.9:.7;blip(X.k==="under"?"trap":X.k==="door"?"door_close":"drawer",1,0)}
    if(X.k==="hand")S.hand=Math.max(.01,X.t/X.max*LF.handWin);
    if(X.k==="door"){const h=this.lift_door()&&S.power>0&&(hE||bf.includes("shoot")||bf.includes("panel"));
      if(h){X.p+=dt;S.power=Math.max(0,S.power-dt*LF.doorCost)}else X.p=Math.max(0,X.p-dt);
      if(X.p>=LF.doorHold){this.lift_clear();blip("door_close",1,0);void 0;return}}
    if(X.t<=0){const k=X.k;this.lift_clear();
      if(k==="under")this.lift_crack(true);
      else{void 0;this.kill(null,true)}}}
  lift_stop(){const S=this.lift;if(this.mode!=="lift"||!S||S.floor<LF.top||S.jam||S.end!=null||S.win==null)return;S.end=0;S.win=null}
  lift_finish(){this.bunker_begin()}
  bunker_begin(){if(this.mp)return;this.stopLoops();CH.final.stop();stopSiren();this.route="lift";this.fin=null;this.touch.fin=false;this.touch.lift=false;this.lift=null;
    this.level=makeBunkerLevel(this.D);this.reset_player();this.monsters=[];this.drops=[];this.wires=[];this.marks=[];this.glows=[];this.fx=[];
    this.ghost=null;this.raid=null;this.siren_on=false;this.lift_on=false;this.lift_ready=false;this.winTxt=null;this.strobe=0;this.flash_t=0;this.sane=1;this.light=1;this.fstate="normal";
    this.bk={step:0,has:false,power:false,knock:rnd(40,70),n:0,gap:0,door:null,wheel:false,pressure:false,open:0,creak:0,valves:[0,0,0],pumpT:0,work:0,near:99,skey:false,card:false,rooms:{},amb:6,mon:null};this.setStage("bunker");this.mode="play"}
  bk_enter_pipes(){const b=this.bk,p=this.player;b.hub=this.level;if(!b.pipes)b.pipes=makePipesLevel(this.D);this.level=b.pipes;this.reset_player(true);this.interact=null;this.hold=0;this.fade=1;this.msg_t=0;
    this.level.items=[];b.mon=null;micAsk(this)}
  bk_enter_room(id){const b=this.bk;b.hub=this.level;if(!b.rooms[id]){b.rooms[id]=makeRoom(id,this.D);
      if(id==="living"){const st=b.rooms[id].floors[0].stands.filter(o=>o.y<b.rooms[id].start[1]-3),o=pick(st);o.drawers[ri(0,1)]=["key",""];LIV.setup(b);b.rooms[id].gone=b.liv.gone}else if(id==="store")STORE.setup(b,b.rooms[id]);else if(id==="lab")LAB.setup(b)}
    this.level=b.rooms[id];this.reset_player(true);this.interact=null;this.hold=0;this.fade=1;this.msg_t=0;this.level.items=[];if(id==="living")LIV.enter(this);else if(id==="store")STORE.enter(this);else if(id==="lab")LAB.enter(this);blip("door_open",1,0,"b_door");}
  bk_leave_room(){const b=this.bk,id=this.level.kind;this.level=b.hub;this.reset_player(true);
    Object.assign(this.player,id==="store"?{x:15.6,y:23.5,angle:0}:id==="lab"?{x:34.6,y:18.5,angle:Math.PI}:{x:29.5,y:30.6,angle:-Math.PI/2});this.interact=null;this.hold=0;this.fade=1;blip("door_close",1,0,"b_door")}
  bk_leave_pipes(){const b=this.bk,p=this.player;MIC.stop();this.level=b.hub;this.reset_player(true);Object.assign(p,{x:21.5,y:30.6,angle:-Math.PI/2});this.interact=null;this.hold=0;this.fade=1;
    if(b.pressure){b.step=5;blip("door_close",1,0,"b_door");this.level.jerk=.6}}
  bk_respawn(){if(this.bk.fin){CINE.chase(this,true);return}this.reset_player(true);this.hold=0;this.interact=null;this.mode="play";this.fade=1;if(this.level.pipes){this.bk.work=0;MOB.spawn(this)}else if(this.level.kind==="living")LIV.enter(this);else if(this.level.kind==="lab")LAB.enter(this)}
  bk_move(dt,shift){const p=this.player;p.cr=cl((p.cr||0)+(p.crouch&&!p.hidden?1:-1)*dt/.15,0,1);
    const run=shift&&!this.bk.has&&!p.exhausted&&p.stamina>0&&p.moving&&!p.hidden;
    p.noise=p.hidden||!p.moving?0:p.crouch?(run?.3:.08):run?1:.55;return run}
  hud_bunker(){const p=this.player,b=this.bk;for(let i=0;i<this.maxl;i++)heart(40+i*42,38,30,i<this.lives?"#ebebeb":"#373737");
    ctx.fillStyle="#1e1e1e";ctx.fillRect(30,H-36,180,8);ctx.fillStyle=p.exhausted?"#787878":"#dcdcdc";ctx.fillRect(30,H-36,180*p.stamina,8);
    ctx.fillStyle="#1e1e1e";ctx.fillRect(30,H-14,180,4);ctx.fillStyle="#bbb";ctx.fillRect(30,H-14,180*p.charge,4);
    const P=this.level.pipes,K=this.level.kind,done=b.valves.filter(v=>v>=PIPE.need).length;
    const S=K==="store"?b.st:null,ms=S?S.marks.filter(m=>m.seen).length:0;
    const Q=K==="lab"?b.lab:null,Z=!P&&!K&&b.fin;
    const obj=[Z?(Z.open?t("bk.obj.run"):t("bk.obj.gate",{n:Math.ceil(Z.left)})):Q?t(Q.done?"bk.obj.leave":b.card?"bk.obj.term":"bk.obj.card"):S?(!S.built?(S.have.size<3?t("bk.obj.uv",{n:S.have.size}):t("bk.obj.bench")):ms<2?t("bk.obj.marks",{n:ms}):t(b.card?"bk.obj.leave":"bk.obj.card")):K==="living"?t(b.skey?"bk.obj.leave":"bk.obj.key"):P?(b.pressure?t("bk.obj.back"):done<3?t("bk.obj.valves",{n:done}):t("bk.obj.pump")):t(b.has?"bk.obj.insert":b.step>=6?"bk.obj.go":b.step===5?(b.card?(b.lab&&b.lab.done?"bk.obj.open":"bk.obj.lab"):b.skey?"bk.obj.store":"bk.obj.living"):"bk.obj"+b.step)];if(b.has)obj.push(t("bk.obj.carry"));if(S&&!b.card&&!(S.built&&ms===2))obj.push(t("bk.obj.card"));
    if(S&&this.uv){ctx.fillStyle="rgba(110,50,230,.14)";ctx.fillRect(0,0,W,H);ctx.save();ctx.shadowColor="#8a3cff";ctx.shadowBlur=28;for(const m of this.uv)T(m.text,F(m.size,1),m.x,m.y-m.size/2,"#e2c8ff",1,m.al);ctx.restore()}
    if(Q)obj.push(t("bk.obj.records",{n:Q.read.size}));
    if(K==="living")obj.push(t("bk.obj.diaries",{n:b.liv.read.size}));if(p.crouch)obj.push(t("bk.crouch"));
    obj.forEach((s,i)=>{ctx.font=F(22);const w=ctx.measureText(s).width;box(rect(W-30-w-7,66+i*38,w+14,32),"#000","#c8c8c8",1);T(s,F(22),W-30-w,69+i*38,"#f0f0f0")});
    if(P){const near=cl(1-(b.near-1)/5,0,1);if(near>0){const gr=ctx.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,H*.95);gr.addColorStop(0,"rgba(120,0,0,0)");gr.addColorStop(1,`rgba(150,0,0,${near*(.45+.25*Math.sin(this.t*(5+near*7)))})`);ctx.fillStyle=gr;ctx.fillRect(0,0,W,H)}
      const q=cl(b.work/PIPE.burst,0,1);T(t("bk.noise"),F(18),W/2,H-92,q>.7?"#ff6a5a":"#bdbdbd",1);ctx.fillStyle="#1e1e1e";ctx.fillRect(W/2-100,H-78,200,10);ctx.fillStyle=q>.7?"#ff4a38":"#d6d0cc";ctx.fillRect(W/2-100,H-78,200*q,10)}
    if(P&&MIC.on){const q=cl(MIC.level/Math.max(MIC.floor*5,.04),0,1),hot=MIC.power>0;T(t("bk.mic.bar"),F(18),W/2,H-134,hot?"#ff6a5a":"#bdbdbd",1);ctx.fillStyle="#1e1e1e";ctx.fillRect(W/2-100,H-120,200,10);ctx.fillStyle=hot?"#ff4a38":"#d6d0cc";ctx.fillRect(W/2-100,H-120,200*q,10)}
    if(this.hold>0){ctx.fillStyle="#1e1e1e";ctx.fillRect(W/2-100,H-160,200,8);ctx.fillStyle="#f0f0f0";ctx.fillRect(W/2-100,H-160,100*this.hold,8)}
    const it=this.interact;if(this.mode==="play"&&it)T(t(it.tip||"tip."+it.k),F(32,1),W/2,H-135,0,1);
    if(this.msg_t>0)T(this.msg,F(22),W/2,90,"#ebebeb",1,Math.min(1,this.msg_t));
    if(p.hidden)T(t("hud.hide"),F(22),W/2,H-165,"#a0a0a0",1);
    if(this.mode==="play"&&!TOUCH&&!locked)T(t("hud.click"),F(22),W/2,H-195,"#a0a0a0",1)}
  lift_respawn(){const S=this.lift;S.win=null;S.end=null;S.hold=0;S.jh=0;this.lift_clear();
    if(S.floor>=LF.top&&!S.jam)S.win=LF.win;this.mode="lift";this.fade=S.fall>0?1:.8;this.imm=2;void 0}
  hud_lift(){const S=this.lift,top=S.floor>=LF.top,bl=top&&Math.floor(this.t*4)%2===0,cx=W/2,pw=cl(S.power/LF.pmax,0,1),X=S.th,blink=Math.floor(this.t*8)%2===0,
      bar=(x,y,w,v,col)=>{ctx.fillStyle="#1e1e1e";ctx.fillRect(x,y,w,8);ctx.fillStyle=col;ctx.fillRect(x,y,w*cl(v,0,1),8)};
    if(S.power<=0&&!top){ctx.fillStyle=`rgba(150,0,0,${.12+.1*Math.max(0,Math.sin(this.t*4))})`;ctx.fillRect(0,0,W,H)}
    if(S.hit>0){ctx.fillStyle=`rgba(140,0,0,${.45*S.hit/LF.hit})`;ctx.fillRect(0,0,W,H)}
    for(let i=0;i<this.maxl;i++)heart(40+i*42,38,30,i<this.lives?"#ebebeb":"#373737");
    ctx.fillStyle="rgba(5,5,5,.82)";ctx.fillRect(20,70,260,252);ctx.fillStyle="#8b0f0f";ctx.fillRect(20,70,4,252);
    T(tfin("lift.floor","ЭТАЖ"),F(18),40,92,"#8f8884");T(String(Math.floor(S.floor)).padStart(2,"0"),F(64,1),40,138,top?(bl?"#ff4a38":"#b81f14"):"#d6d0cc");
    if(S.power>0&&!top)for(let i=0;i<3;i++){const q=(this.t*1.2+i/3)%1;T("▲",F(22,1),150,160-q*55,"#d6d0cc",1,1-q)}
    T(tfin("lift.cracks","ТРЕЩИНЫ"),F(18),40,188,"#8f8884");for(let i=0;i<3;i++){ctx.fillStyle=i<S.cracks?"#8b0f0f":"#262626";ctx.fillRect(184+i*26,178,20,20)}
    T(tfin("lift.power","ПИТАНИЕ"),F(18),40,222,"#8f8884");T(Math.round(pw*100)+"%",F(18),222,222,pw<.25?"#ff6a5a":"#d6d0cc");bar(40,236,220,pw,pw<.25?"#ff6a5a":"#d6d0cc");
    T(tfin("lift.ammo","ПАТРОН"),F(18),40,268,"#8f8884");bar(40,282,220,1-S.reload/LF.reload,S.reload>0?"#6a6a6a":"#d6d0cc");
    T(tfin("lift.gun","ВИНТОВКА")+": "+(S.gun?tfin("lift.gun.y","ЕСТЬ"):tfin("lift.gun.n","НЕТ")),F(18),40,308,S.gun?"#d6d0cc":"#ff9a8a");
    if(!TOUCH&&!S.gun&&this.lift_gun())T(tfin("lift.take","E — ПОДОБРАТЬ"),F(32,1),cx,H-135,"#f0f0f0",1);
    if(S.hold>0)bar(cx-100,H/2+60,200,S.hold/LF.hold,"#f0f0f0");
    if(X&&!top){T(X.k==="under"?tfin("lift.w.under","СКРЕЖЕТ ПОД ПОЛОМ"):X.k==="door"?tfin("lift.w.door","СТУК В ДВЕРЬ"):tfin("lift.w.hand","ШОРОХ В ТРЕЩИНЕ"),F(30,1),cx,H-150,blink?"#ff4a38":"#ffb0a5",1);
      bar(cx-120,H-122,240,X.t/X.max,"#8b0f0f");if(X.p>0)bar(cx-100,H/2+60,200,X.p/LF.doorHold,"#f0f0f0")}
    if(top&&S.end==null){
      if(S.jam){T(tfin("lift.jam","ДВЕРИ ЗАКЛИНИЛО — ДЕРЖИ")+(TOUCH?"":" E"),F(40,1),cx,H-150,bl?"#ff4a38":"#ffb0a5",1);bar(cx-100,H-120,200,S.jh/LF.jam,"#ffb0a5")}
      else if(S.win!=null)T(tfin("lift.stop","СТОП-КРАН")+(TOUCH?"":" — E")+"  "+Math.max(0,S.win).toFixed(1),F(40,1),cx,H-150,bl?"#ff4a38":"#ffb0a5",1)}
    if(this.msg_t>0)T(this.msg,F(22),cx,H-80,"#ebebeb",1,Math.min(1,this.msg_t));
    if(!TOUCH&&this.mode==="lift"&&!locked)T(t("hud.click"),F(22),cx,H-195,"#a0a0a0",1)}
  render_world(){const p=this.player,L=this.level,[cx0,cy0]=p.cam,zf=this.fin,sk=zf?zf.shake:0,LS=L.cabin?this.lift:null,mv=LS&&LS.power>0&&LS.floor<LF.top,jolt=LS?Math.max(LS.hit/LF.hit,LS.th&&LS.th.k==="under"?.22:0):0,cs=LS?(mv?.07:0)+jolt*.9:L.jerk>0?L.jerk*.7:sk,cx=cx0+(cs?(Math.random()-.5)*.06*cs:0),cy=cy0+(cs?(Math.random()-.5)*.06*cs:0),ang=p.angle+this.wob(),bob=p.moving&&!p.hidden?Math.trunc(Math.sin(p.bob_t)*2):0,hor=(RH>>1)+bob+(LS?Math.round((mv?Math.sin(this.t*21)*.8:0)+Math.sin(this.t*47)*jolt*7)-Math.round(RH*.12):0),bg=BGS[p.torch||zf?1:0];
    const R=zf?zf.R:L.far||(p.torch?11:7),fd=p.floor?.8:1,dx_=Math.cos(ang),dy_=Math.sin(ang),plx=-dy_*K,ply=dx_*K;zb.fill(99);const pz=(p.z||0)-.22*(p.cr||0),hg=L.hgt||1;this.labels=[];
    {const hb=(RH+8)>>1,kf=1+2*pz,kc=Math.max(.15,1-2*pz);
      for(let y=0;y<RH;y++){const dy=y-hor,bi=hb+(dy>0?Math.round(dy/kf):dy<0?Math.round(dy/kc):0),v=bg[cl(bi,0,RH+7)];ROWBG[y]=v;buf.fill(v,y*RW,(y+1)*RW)}}
    const lk=zf&&!SET.mono?this.fin_look():null,BA=L.bunker?bkArt():null,FA=L.forest?frArt():null,cc=!SET.mono&&(!!BA||!!FA||HASCOL||!!(lk&&lk.w));CCON=cc;if(BA)BA.EM.fill(0);if(cc){chR.fill(1);chG.fill(1);chB.fill(1)}
    let CR=1,CG=1,CB=1;
    const surf=(T,C,y0,y1,zh,sg)=>{for(let y=y0;y<y1;y++){const dy=(y-hor)*sg,bv=ROWBG[y];if(!(bv>=1))continue;const d=PROJ*zh/dy,
      rx0=cx+(dx_-plx)*d,ry0=cy+(dy_-ply)*d,sx=2*plx*d/RW,sy=2*ply*d/RW;
      for(let c=0;c<RW;c++){const fx=rx0+sx*c,fy=ry0+sy*c,ti=(((fy*.5*TS)|0)&(TS-1))*TS+(((fx*.5*TS)|0)&(TS-1)),j=y*RW+c;buf[j]=bv*T[ti]*(L.cabin?.65:1);
        if(C){chR[j]=C.r[ti]*CS;chG[j]=C.g[ti]*CS;chB[j]=C.b[ti]*CS}}}};
    const tex=(c,top,h,tu,key,gg,k)=>{const T=TEX[key],C=cc?TEXC[key]:null,a=Math.max(0,top),b=Math.min(RH,top+h);
      for(let y=a;y<b;y++){const ti=((((y-top)*TS/h)|0)&(TS-1))*TS+tu,j=y*RW+c;buf[j]=Math.min(255,gg*k*T[ti]);if(C){chR[j]=C.r[ti]*CS*CR;chG[j]=C.g[ti]*CS*CG;chB[j]=C.b[ti]*CS*CB}else if(cc){chR[j]=CR;chG[j]=CG;chB[j]=CB}}};
    const cab=!!L.cabin,kF=cab&&TEX.lfloor?"lfloor":"floor",kC=cab&&TEX.lceil?"lceil":"ceil";
    if(FA)FA.flats(this,{hor,cx,cy,dx_,dy_,plx,ply,pz,cc});else if(BA){const o={hor,cx,cy,dx_,dy_,plx,ply,cc,ROWBG};o.fmap=L.fmap;BA.flats(0,hor-1,hg-.5-pz,-1,false,o);BA.flats(hor+1,RH,.5+pz,1,true,o)}
    else{if(TEX[kC]&&SET.ceil)surf(TEX[kC],cc?TEXC[kC]:null,0,hor-1,hg-.5-pz,-1);
    if(TEX[kF])surf(TEX[kF],cc?TEXC[kF]:null,hor+1,RH,.5+pz,1)}
    if(LS)for(let y=Math.max(0,hor+1);y<RH;y++){const d=PROJ*(.5+pz)/(y-hor),rx=cx+(dx_-plx)*d,ry=cy+(dy_-ply)*d,sx=2*plx*d/RW,sy=2*ply*d/RW;
      for(let c=0;c<RW;c++){const u=((rx+sx*c-19)*64)|0,v=((ry+sy*c-19)*64)|0;if(u<0||v<0||u>127||v>127)continue;const m=CRACKM[v*128+u];if(m&&m<=LS.cracks+1)buf[y*RW+c]*=.12}}
    const vl=(c,top,h,v)=>{const a=Math.max(0,top),b=Math.min(RH,top+h);for(let y=a;y<b;y++){const j=y*RW+c;buf[j]=v;if(cc){chR[j]=CR;chG[j]=CG;chB[j]=CB}}};
    for(let c=0;c<RW;c++){const cm=2*c/RW-1,[perp,t,wx,side,mx,my]=this.cast(cx,cy,dx_+plx*cm,dy_+ply*cm);zb[c]=perp;const f=1-perp/R;if(f<=0)continue;
      const g=255*Math.pow(f,1.25)*(side?.78:1)*fd*(L.cabin?.5:1),h=Math.floor(PROJ*hg/Math.max(perp,.05)),top=hor-Math.floor(PROJ*(hg-.5)/Math.max(perp,.05))+(pz?Math.floor(pz*PROJ/Math.max(perp,.05)):0),gg=g*VAR[((zf?mx%FIN.P:mx)*31+my*17+Math.floor(wx*12))&255];
      if(FA){FA.column(this,c,{t,wx,side,mx,my,rdx:dx_+plx*cm,rdy:dy_+ply*cm,h,top,cc,perp});continue}
      if(BA){BA.column(this,c,{t,wx,side,mx,my,rdx:dx_+plx*cm,rdy:dy_+ply*cm,h,top,gg,cc,perp,f});continue}
      const eg=t===1&&EGG.on&&L.easter&&L.easter.f===p.floor&&mx===L.easter.mx&&my===L.easter.my;
      const tk=cab?(t===1?"lwall":t===3?"ldoor":t===8?"lpanel":TK[t]):(t===1?"wall":TK[t]);if(lk&&lk.w&&t===1){CR=lk.w[0];CG=lk.w[1];CB=lk.w[2]}else{CR=CG=CB=1}
      if(LS&&t===3){const du=cl((cx+(dx_+plx*cm)*perp-19)/2,0,.999),op=LS.jam?LS.jh/LF.jam:LS.end!=null?Math.min(1,LS.end/LF.fade):0,gap=op*.36;
        if(Math.abs(du-.5)<gap)vl(c,top,h,Math.min(255,gg*.08+op*120));
        else{const su=du<.5?du+gap:du-gap;tex(c,top,h,(su*TS)|0,"ldoor",gg,2);
          const Q=LS.th&&LS.th.k==="door"?1-LS.th.t/LS.th.max:LS.floor>=LF.top?1:-1;
          if(su>.3&&su<.7){const wt=top+Math.floor(h*.16),wb=top+Math.floor(h*.56),edge=su<.315||su>.685||Math.abs(su-.5)<.008;
            vl(c,wt-2,2,gg*1.3);vl(c,wb,2,gg*1.3);
            for(let y=Math.max(0,wt);y<Math.min(RH,wb);y++){const q=(((y-top)/h*2.2-LS.anim)%1+1)%1,cable=Math.abs(su-.38)<.008||Math.abs(su-.62)<.008,j=y*RW+c;
              buf[j]=Math.min(255,edge?gg*1.2:q<.1?gg*1.5:q<.16?gg*.6:cable?gg*.55:gg*.07);if(cc){chR[j]=chG[j]=chB[j]=1}
              if(Q>=0){const z=.65+.45*Q,fx=(du-.5)/(.09*z),fy=((y-top)/h-.34)/(.1*z),head=fx*fx+fy*fy<1;
                if(head||(fy>.8&&Math.abs(du-.5)<.14*z))buf[j]=head?(Math.hypot(Math.abs(fx)-.42,fy+.15)<.24||(Math.abs(fx)<.45&&fy>.35&&fy<.7)?0:Math.min(255,gg*1.25)):gg*.16}}}}}
      else if(tk&&TEX[tk]){tex(c,top,h,((wx*TS)|0)&(TS-1),tk,gg,t===1?1:2);
        if(t===3&&L.wedge.has(p.floor+":"+mx+":"+my))vl(c,top+Math.floor(h*.62),Math.max(1,Math.floor(h*.07)),Math.min(255,gg*1.4))}
      else if(t===1){vl(c,top,h,Math.min(255,gg));const bh=Math.max(1,Math.floor(h/11)),c2=gg*.42;vl(c,top+h-bh,bh,c2);vl(c,top,Math.max(1,Math.floor(h/28)),c2)}
      else if(t===2){let v=Math.min(255,gg*1.18*(Math.floor(wx*36)&1?.86:1));if(wx>.485&&wx<.515)v=gg*.1;else if(wx<.05||wx>.95)v=gg*.5;vl(c,top,h,v);const c2=gg*.3;
        vl(c,top,Math.max(1,Math.floor(h/14)),c2);const b=Math.max(1,Math.floor(h/10));vl(c,top+h-b,b,c2);
        if((wx>.4&&wx<.44)||(wx>.56&&wx<.6))vl(c,top+Math.floor(h*.46),Math.max(1,Math.floor(h*.12)),Math.min(255,gg*1.7))}
      else if(t===4){vl(c,top,h,(wx*8)%1<.22?Math.min(255,gg):gg*.07);const cr=Math.min(255,gg*.9),b=Math.max(1,Math.floor(h/16));vl(c,top+Math.floor(h*.12),b,cr);vl(c,top+Math.floor(h*.8),b,cr)}
      else if(t===5){let v=Math.min(255,gg*1.1);if(wx>.49&&wx<.51)v=gg*.15;vl(c,top,h,v);if(wx>.45&&wx<.55)vl(c,top+Math.floor(h*.04),Math.max(1,Math.floor(h/22)),255)}
      else if(t===3){let v=Math.min(255,gg*.8*((Math.floor(wx*7)&1)?.82:1));if(wx<.06||wx>.94)v=gg*.35;vl(c,top,h,v);const bb=Math.max(1,Math.floor(h/12));
        vl(c,top+Math.floor(h*.3),bb,gg*.25);vl(c,top+Math.floor(h*.7),bb,gg*.25);if(wx>.78&&wx<.86)vl(c,top+Math.floor(h*.48),Math.max(1,Math.floor(h*.08)),Math.min(255,gg*1.6));
        if(L.wedge.has(p.floor+":"+mx+":"+my))vl(c,top+Math.floor(h*.62),Math.max(1,Math.floor(h*.07)),Math.min(255,gg*1.4))}
      else if(t===8){const on=L.pon.has(p.floor+":"+mx+":"+my);vl(c,top,h,Math.min(255,gg*.9));
        if(wx>.18&&wx<.82){vl(c,top+Math.floor(h*.22),Math.floor(h*.5),gg*.35);if(wx>.46&&wx<.54)vl(c,top+Math.floor(h*(on?.26:.4)),Math.floor(h*.16),Math.min(255,gg*1.7));
          if(on&&Math.floor(this.t*6+wx*5)%3===0)vl(c,top+Math.floor(h*.3),Math.max(1,Math.floor(h*.06)),255)}}
      {const rdx=dx_+plx*cm,rdy=dy_+ply*cm,nx=side===0?mx-(rdx<0?-1:1):mx,ny=side===1?my-(rdy<0?-1:1):my;
        if(L.cable&&t===1&&L.cable.has(nx+":"+ny)&&p.floor===0)vl(c,top+Math.floor(h*.57),Math.max(1,Math.floor(h*.05)),Math.min(255,gg*1.45))}
      if(eg){const rdx=dx_+plx*cm,rdy=dy_+ply*cm,ncx=side===0?mx-(rdx<0?-1:1):mx,ncy=side===1?my-(rdy<0?-1:1):my;
        if(ncx===L.easter.cx&&ncy===L.easter.cy)eggCol(c,top,h,wx,(side===0&&rdx<0)||(side===1&&rdy>0),gg)}}
    CR=CG=CB=1;const eyes=[],light=this.light;
    if(BA)BA.fixtures(this,{cx,cy,dx_,dy_,hor,pz,hg,zb,cc});else for(const[lx,ly]of L.floors[p.floor].lamps){const sx=lx-cx,sy=ly-cy,d=sx*dx_+sy*dy_;if(d<.3||d>14)continue;const lat=-sx*dy_+sy*dx_,scx=RW/2*(1+lat/(d*K)),
      wl=Math.max(2,Math.floor(PROJ*(L.cabin?.22:.55)/d)),hl=Math.max(1,Math.floor(PROJ*.14/d)),ys=hor-Math.floor(PROJ*(hg-.5-pz)/d),v=Math.min(255,(L.cabin?170:255)*light*Math.min(1,1.4-d/12));if(v<=4)continue;
      const x0=Math.floor(scx-wl/2);for(let c=Math.max(0,x0);c<Math.min(RW,x0+wl);c++)if(d<zb[c])vl(c,ys,hl,v)}
    const items=L.floors[p.floor].stands.map(n=>[(n.x-cx)*dx_+(n.y-cy)*dy_,"stand",n]);const st=L.stairs;items.push([(st.x-cx)*dx_+(st.y-cy)*dy_,"stairs",st]);
    for(const m of this.monsters)if(m.floor===p.floor)items.push([(m.x-cx)*dx_+(m.y-cy)*dy_,"mon",m]);
    {const FL=L.floors[p.floor];
      for(const[x,y]of L.doors[p.floor])if(FL.grid[y][x]===6)items.push([(x+.5-cx)*dx_+(y+.5-cy)*dy_,"door",{x:x+.5,y:y+.5}]);
      for(const h of FL.haz)items.push([(h.x-cx)*dx_+(h.y-cy)*dy_,h.t==="b"?"trap":"glass",h]);
      if(L.crack&&!L.cabin)items.push([(L.crack.x-cx)*dx_+(L.crack.y-cy)*dy_,"crack",L.crack]);
      for(const o of L.items||[])items.push([(o.x-cx)*dx_+(o.y-cy)*dy_,o.k,o]);
      if(L.cabin&&this.lift&&this.lift.hand>0)items.push([(L.crack.x-cx)*dx_+(L.crack.y-cy)*dy_-.02,"hand",{x:L.crack.x,y:L.crack.y,z:Math.min(1,.25+2*(1-this.lift.hand/LF.handWin))}]);
      for(const w of this.wires)if(w.f===p.floor)items.push([(w.x-cx)*dx_+(w.y-cy)*dy_,"wire",w]);for(const d of this.drops)if(d.f===p.floor)items.push([(d.x-cx)*dx_+(d.y-cy)*dy_,"drop",d]);for(const mk of this.marks)if(mk.f===p.floor)items.push([(mk.x-cx)*dx_+(mk.y-cy)*dy_,"mark",mk]);
      if(zf)for(const o of zf.obs)if(!o.gone)items.push([(o.x-cx)*dx_+(o.y-cy)*dy_,o.k,o]);
      const gh=this.ghost;if(gh&&gh.f===p.floor)items.push([(gh.x-cx)*dx_+(gh.y-cy)*dy_,"ghost",gh])}
    if(this.mp)NET.players.forEach(r=>{if(r.seen&&r.m===0&&!r.hidden&&r.floor===p.floor&&r!==this.spec)items.push([(r.x-cx)*dx_+(r.y-cy)*dy_,"ply",r])});items.sort((a,b)=>b[0]-a[0]);
    const mks=[];
    for(const[d,k,o]of items){if(d<.2||(d>(L.vis||16)&&k!=="mark")||(k==="trap"&&d>3.4))continue;if(k==="mark"&&p.hidden)continue;const lat=-(o.x-cx)*dy_+(o.y-cy)*dx_,scx=RW/2*(1+lat/(d*K));
      const[wu,hu,sp]=DECAL[k]||(k==="stand"?[.5,.36,SPR_STAND]:k==="stairs"?[.62,.92,SPR_STAIRS[p.floor]]:k==="ply"?[.4,.84,SKINS[o.k]||SPR_PLY]:[SPR_MONS[o.type].wu,SPR_MONS[o.type].hu,SPR_MONS[o.type]]);
      let sw=Math.floor(PROJ*wu/d),sh=Math.floor(PROJ*hu/d);if(k==="mark"){sw=Math.max(sw,6);sh=Math.max(sh,12)}
      if(sw<1||sh<1||sh>900)continue;
      const fy0=hor+Math.floor(PROJ*(.5+pz)/d),bot=k==="hand"?Math.min(RH,fy0)+Math.floor(sh*(1-o.z)):hor+Math.floor(PROJ*(.5+pz-(o.z||0))/d),yc=k==="hand"?Math.min(RH,fy0):RH,top=bot-sh,x0=Math.floor(scx-sw/2),c0=Math.max(0,x0),c1=Math.min(RW,x0+sw);if(c0>=c1)continue;
      if((k==="mon"||k==="ghost"||k==="fr_black")&&sp.ey&&!(o.freeze>0)&&!(o.stun>0)&&scx>=0&&scx<RW&&d<zb[Math.floor(scx)])eyes.push([scx,top+sh*sp.ey,sw,sh,d]);
      let br=k==="mon"||k==="ghost"?1:Math.floor(255*Math.pow(Math.max(0,1-d/R),1.25)*.9)/255;if(k==="trap")br*=.5;if(k==="mark"){if(scx>=0&&scx<RW)this.labels.push([scx*W/RW,Math.max(22,top*H/RH-12),"#"+o.n,Math.min(d,6)]);mks.push([sp,x0,c0,c1,top,sw,sh]);continue}
      if(L.forest){const fire=this.fr.lit&&L.woods?Math.max(0,1-hyp(o.x-FR.FIRE[0],o.y-FR.FIRE[1])/4):0;br=k.startsWith("fr_m_")?cl(1.15-d/18,.3,.9):k.startsWith("fr_fire")&&this.fr.lit||k==="fr_spark"||k==="fr_black"?1:L.corr?cl(1.15-d/13,.1,1):L.tent||L.house?(L.night?.55:L.amb):Math.min(1,Math.max(L.amb*cl(1.15-d/22,.15,1),p.torch?Math.max(0,1-d/10):0)+fire*.6)}
      if(L.dark>0)br*=.2;if((L.debris&&!L.forest)||L.cine)br=Math.min(1,br*1.6+.15);if(!L.cine&&k==="locust")br*=p.torch?1:.55;else if(!L.cine&&L.kind==="lab"&&k!=="lure1")br*=p.torch?1:.5;if(!L.cine&&L.kind==="store")br*=k==="wraith"?.8:p.torch?1:.35;if(o.n&&(k==="bed"||k==="bedd")&&d<7&&scx>=0&&scx<RW&&d<zb[Math.floor(scx)])this.labels.push([scx*W/RW,Math.max(22,top*H/RH-40),"№ "+o.n,d]);
      if(k==="ply"){if(o.torch)br=Math.max(br,.75*Math.max(0,1-d/12));br=Math.min(1,br+.1);if(scx>=0&&scx<RW&&d<zb[Math.floor(scx)]&&d<13)this.labels.push([scx*W/RW,top*H/RH-14,o.n,d])}
      for(let c=c0;c<c1;c++){if(d>=zb[c])continue;const u=Math.floor((c-x0)*sp.w/sw);
        for(let y=Math.max(0,top);y<Math.min(yc,top+sh);y++){const i=Math.floor((y-top)*sp.h/sh)*sp.w+u,a=sp.al[i];if(!a)continue;const v=sp.gy[i]*br,j=y*RW+c;buf[j]=a===255?v:buf[j]*(1-a/255)+v*a/255;if(cc)pcol(j,a,sp,i)}}}
    if(p.hidden){buf.fill(0,0,Math.floor(RH*.3)*RW);buf.fill(0,Math.floor(RH*.7)*RW);for(let x=0;x<RW;x+=7)for(let y=0;y<RH;y++){buf[y*RW+x]=0;if(x+1<RW)buf[y*RW+x+1]=0}}
    let dm=1-Math.floor(Math.max(0,1-light)*225)/255*(1-light>.02?1:0);if(this.fstate==="long")dm=p.torch?.5:.14;
    if(!this.hook("shade",{buf,zb,hor,cx,cy,dx_,dy_,plx,ply,pz}))for(let i=0;i<buf.length;i++)buf[i]*=dm*VIG[i];
    for(const[sp,x0,c0,c1,top,sw,sh]of mks)for(let c=c0;c<c1;c++){const u=Math.floor((c-x0)*sp.w/sw);
      for(let y=Math.max(0,top);y<Math.min(RH,top+sh);y++){const i=Math.floor((y-top)*sp.h/sh)*sp.w+u,a=sp.al[i];if(!a)continue;const v=sp.gy[i]*.95,j=y*RW+c;buf[j]=a===255?v:buf[j]*(1-a/255)+v*a/255;if(cc)pcol(j,a,sp,i)}}
    for(const[scx,ey,sw,sh,d]of eyes){const rr=Math.max(1,Math.floor(sh*.011)),v=Math.max(150,255-d*7|0);
      for(const s of[-1,1]){const ex=Math.floor(scx+s*sw*.1),ee=Math.floor(ey);for(let yy=-rr;yy<=rr;yy++)for(let xx=-rr;xx<=rr;xx++)
        if(xx*xx+yy*yy<=rr*rr&&ex+xx>=0&&ex+xx<RW&&ee+yy>=0&&ee+yy<RH){const j=(ee+yy)*RW+ex+xx;buf[j]=v;if(cc)chR[j]=chG[j]=chB[j]=1}}}
    for(const s of L.smokes){if(s.f!==p.floor)continue;const sx=s.x-cx,sy=s.y-cy,dd=hyp(sx,sy),fade=Math.max(0,Math.min(1,s.t/1.5,(10-s.t)/.8+.15)),sm=50*Math.max(.3,dm);
      if(dd<1.7){const a=(.6*(1-dd/1.7)+.15)*fade;for(let i=0;i<buf.length;i++){buf[i]=buf[i]*(1-a)+sm*a;if(cc){chR[i]+=(1-chR[i])*a;chG[i]+=(1-chG[i])*a;chB[i]+=(1-chB[i])*a}}continue}
      const d=sx*dx_+sy*dy_;if(d<.3)continue;const lat=-sx*dy_+sy*dx_,scx=RW/2*(1+lat/(d*K)),rx=PROJ*1.7/d,ry=PROJ*.75/d,cyy=hor+Math.floor(PROJ*pz/d);
      const x0=Math.max(0,Math.floor(scx-rx)),x1=Math.min(RW-1,Math.ceil(scx+rx)),y0=Math.max(0,Math.floor(cyy-ry)),y1=Math.min(RH-1,Math.ceil(cyy+ry));
      for(let c=x0;c<=x1;c++){if(d-1.5>zb[c])continue;for(let y=y0;y<=y1;y++){const q=hyp((c-scx)/rx,(y-cyy)/ry);if(q>=1)continue;const a=.8*fade*Math.min(1,(1-q)*1.8),j=y*RW+c;buf[j]=buf[j]*(1-a)+sm*a;if(cc){chR[j]+=(1-chR[j])*a;chG[j]+=(1-chG[j])*a;chB[j]+=(1-chB[j])*a}}}}
    for(const g of this.glows){if(g.f!==p.floor)continue;const sx=g.x-cx,sy=g.y-cy,d=sx*dx_+sy*dy_;if(d<.25||d>40)continue;
      const lat=-sx*dy_+sy*dx_,scx=RW/2*(1+lat/(d*K)),sy0=hor+Math.floor(PROJ*(.5+pz-.04)/d),fl=.85+.15*Math.sin(this.t*9+g.x*7),
        rad=cl(PROJ*1.5/d,3,RH*.55)*fl,core=Math.max(1,Math.floor(PROJ*.05/d)),fa=Math.min(1,g.t/3);
      const x0=Math.max(0,Math.floor(scx-rad)),x1=Math.min(RW-1,Math.ceil(scx+rad)),y0=Math.max(0,Math.floor(sy0-rad)),y1=Math.min(RH-1,Math.ceil(sy0+rad));
      for(let c=x0;c<=x1;c++){if(d-.4>zb[c])continue;for(let y=y0;y<=y1;y++){const q=hyp(c-scx,(y-sy0)*1.2)/rad;if(q>=1)continue;
        buf[y*RW+c]+=((1-q)*(1-q)*150+(q*rad<=core?150:0))*fa}}}
    const gi=ri(0,7),g1=GRAIN[gi],m0=this.monsters[0],near=m0&&m0.floor===p.floor?hyp(m0.x-p.x,m0.y-p.y):99;if(SET.noiseFx)for(let i=0;i<buf.length;i++)buf[i]+=g1[i]*SET.grain;
    if(SET.noiseFx&&(near<7||this.sane<.4)){const g2=GRAIN[(gi+3)%8];for(let i=0;i<buf.length;i++)buf[i]+=g2[i]*SET.grain}
    const gdr=lk&&lk.g;
    if(cc||gdr){const k0=gdr?gdr[0]:1,k1=gdr?gdr[1]:1,k2=gdr?gdr[2]:1;for(let i=0;i<buf.length;i++){const v=LUT[buf[i]],r=v*(cc?chR[i]:1)*k0,g=v*(cc?chG[i]:1)*k1,b=v*(cc?chB[i]:1)*k2;u32[i]=0xFF000000|((b>255?255:b)<<16)|((g>255?255:g)<<8)|(r>255?255:r)}}
    else for(let i=0;i<buf.length;i++){const v=LUT[buf[i]];u32[i]=0xFF000000|(v<<16)|(v<<8)|v}
    wctx.putImageData(wimg,0,0)}
  btns(){let s,y0;if(this.mode==="pause"){s=[[t("btn.resume"),"resume"],[t("btn.menu"),"menu"]];y0=H/2+120}else if(this.mode==="over"){s=[[t("btn.restart"),"restart"],[t("btn.menu"),"menu"]];y0=H/2+150}
    else{s=[[t("btn.menu"),"menu"]];y0=H/2+200}return s.map(([l,a],i)=>[l,a,rc(W/2,y0+i*80,380,64)])}
  btn(l,r){box(r,"#161616","#d2d2d2",2);T(l,F(32,1),r.x+r.w/2,r.y+r.h/2,0,1)}
  panel(){return rect(W/2-230,H/2-260,460,520)}
  dr(){const px=W/2-230,py=H/2-260;return[rect(px+30,py+90,400,180),rect(px+30,py+290,400,180)]}
  closeR(){const p=this.panel();return rect(p.x+p.w-56,p.y+14,44,40)}
  padKeys(){const pn=rc(W/2,H/2,520,610),x0=pn.x+pn.w/2-Math.floor((3*130+28)/2),y0=pn.y+225,ks=[];
    [..."123456789<0X"].forEach((l,i)=>ks.push([l,rect(x0+(i%3)*144,y0+Math.floor(i/3)*80,130,66)]));return[pn,ks]}
  slotRect(i){const SW=56,x0=Math.floor((W-(this.SL*SW+(this.SL-1)*8))/2);return rect(x0+i*(SW+8),H-84,SW,SW)}
  hudItems(){const p=this.player,av=this.slots,sel=av.length?mod(this.slot,av.length):-1;
    for(let i=0;i<this.SL;i++){const r=this.slotRect(i),k=av[i],on=i===sel;
      box(r,on?"#2c2c2c":"#121212",on?"#ffffff":"#5a5a5a",on?3:2);T(""+(i+1),F(14),r.x+5,r.y+3,on?"#fff":"#777");
      if(k){icon(k,r.x+r.w/2,r.y+r.h/2-2,r.w*.58);const n=this.inv[k]|0;if(n>1)T("x"+n,F(14),r.x+r.w-24,r.y+r.h-16,"#ddd")}}
    if(sel>=0){const k=av[sel];T(ITEMS[k].n+" — "+ITEMS[k].d,F(15),W/2,H-96,"#e6e6e6",1);
      if(!TOUCH)T(t("hud.itemkeys"),F(13),W/2,H-20,"#777",1)}
    if(p.det>0){const d=this.nearest_mon();T(t("hud.detector",{d:d<99?d.toFixed(1)+" "+t("lang.m"):"—",s:Math.ceil(p.det)}),F(26,1),W/2,130,d<6?"#ff6a5a":"#e6e6e6",1)}
    if(p.mirror>0){const t=this.mirror_target();if(t){const rel=angD(Math.atan2(t.y-p.y,t.x-p.x),p.angle),al=Math.min(1,p.mirror);
      ctx.save();ctx.translate(W/2,H/2-120);ctx.rotate(rel);ctx.globalAlpha=al;ctx.fillStyle="#f0f0f0";ctx.strokeStyle="#000";ctx.lineWidth=4;
      ctx.beginPath();ctx.moveTo(0,-46);ctx.lineTo(30,26);ctx.lineTo(0,10);ctx.lineTo(-30,26);ctx.closePath();ctx.stroke();ctx.fill();ctx.restore();
      T(window.t(t.other?"mir.other":"mir.near",{n:window.t(t.k==="key"?"item.key":t.k==="gear"?"part.gear.n":"part.fuel.n"),d:Math.round(t.d)}),F(20),W/2,H/2-60,"#e6e6e6",1,al)}}}
  hud(){const p=this.player,L=this.level;for(let i=0;i<this.maxl;i++)heart(40+i*42,38,30,i<this.lives?"#ebebeb":"#373737");T(t("hud.floor",{n:p.floor+1}),F(22),30,66,"#c8c8c8");
    ctx.fillStyle="#1e1e1e";ctx.fillRect(30,H-36,180,8);ctx.fillStyle=p.exhausted?"#787878":"#dcdcdc";ctx.fillRect(30,H-36,180*p.stamina,8);
    const it=[],qs=this.questStage|0;
    if(this.noObj){}
    else{if(qs>=1){it.push(t("hud.keys",{n:this.keys,max:KEYS}));
        if(this.has_code)it.push(t("hud.code",{c:L.code}));it.push(t("hud.panels",{n:L.pon.size}))}
      if(qs>=2){it.push(t("hud.gears",{n:this.parts.gear}));it.push(t("hud.fuel",{n:this.parts.fuel}))}}
    if(qs>=1&&(this.siren_on||this.gate_open))it.push(this.siren_on?t("hud.gate.t",{s:Math.ceil(this.siren)}):t("hud.gate.open"));else if(qs>=2){if(this.lift_on)it.push(t("hud.lift.t",{s:Math.ceil(this.lift_t)}));else if(this.lift_ready)it.push(t("hud.lift.ready"))}
    it.forEach((s,i)=>{ctx.font=F(22);const w=ctx.measureText(s).width,r=rect(W-30-w-7,24+i*30-3,w+14,32);box(r,"#000","#c8c8c8",1);T(s,F(22),W-30-w,24+i*30,"#f0f0f0")});
    if(p.torch)T(t("hud.torch"),F(22),30,H-66,"#c8c8c8");if(this.D.marks&&!TOUCH&&this.mode!=="spec")T(t("hud.mark",{n:this.marks.length,max:MAXM}),F(18),30,H-124,"#9a9a9a");
    {const av=this.avail();let iy=96;
      if((this.inv.fuse|0)>0){T(t("hud.fuse",{n:this.inv.fuse}),F(18),30,iy,"#c8c8c8");iy+=22}
      if(this.mode!=="spec")this.hudItems();
      
      ctx.fillStyle="#1e1e1e";ctx.fillRect(30,H-24,180,5);ctx.fillStyle=this.sane<.3?"#888":"#bbb";ctx.fillRect(30,H-24,180*this.sane,5);
      ctx.fillStyle="#1e1e1e";ctx.fillRect(30,H-14,180,4);ctx.fillStyle=p.charge<.2?"#888":"#dcdcdc";ctx.fillRect(30,H-14,180*p.charge,4);T(Math.round(p.charge*100)+"%",F(12),216,H-20,"#9a9a9a");
      const ef=[];if(p.adr>0)ef.push(t("hud.adr",{s:Math.ceil(p.adr)}));if(p.stim>0)ef.push(t("hud.stim",{s:Math.ceil(p.stim)}));if(p.shadow>0)ef.push(t("hud.shadow",{s:Math.ceil(p.shadow)}));
      ef.forEach((s,i)=>T(s,F(18),W-150,H-40-i*22,"#c8c8c8",1));
      if(this.hold>0){ctx.fillStyle="#1e1e1e";ctx.fillRect(W/2-100,H-160,200,8);ctx.fillStyle="#f0f0f0";ctx.fillRect(W/2-100,H-160,200*this.hold/3,8)}}
    if(this.mode==="play"&&this.interact){let tip=t("tip."+({stairs:p.floor?"stairs.down":"stairs.up",panel:(this.inv.lockpick|0)>0?"panel.pick":"panel.hold"}[this.interact.k]||this.interact.k));
      if(this.interact.k==="door"){const[dx,dy]=this.interact.o;tip=t(L.floors[p.floor].grid[dy][dx]===6?"tip.door.close":"tip.door.open")}
      if(this.interact.k==="drop")tip=t("tip.drop",{n:ITEMS[this.interact.o.k].n});
      if(this.interact.k==="panel"&&L.pon.has(p.floor+":"+this.interact.o[0]+":"+this.interact.o[1]))tip=t("tip.panel.on");
      T(tip,F(32,1),W/2,H-135,0,1)}
    if(this.msg_t>0)T(this.msg,F(22),W/2,90,"#ebebeb",1,Math.min(1,this.msg_t));
    if(this.paT>0&&this.paMsg){const a=Math.min(1,this.paT);T(this.paMsg,F(22),W/2,50,"#ebebeb",1,a)}
    if(this.mode==="spec"&&this.spec)T(t("hud.spec",{n:this.spec.n}),F(22),W/2,H-40,"#a0a0a0",1);
    if(DBG.air(this)&&this.mode!=="spec"){ctx.fillStyle="#1e1e1e";ctx.fillRect(30,H-52,180,6);ctx.fillStyle=p.dash_cd>0?"#787878":"#f0f0f0";ctx.fillRect(30,H-52,180*(1-p.dash_cd/2),6);T(t("hud.dash.hint"),F(16),30,H-92,"#c8c8c8")}
    if(p.hidden&&this.mode!=="spec")T(t("hud.hide"),F(22),W/2,H-165,"#a0a0a0",1);
    if(this.mode==="play"&&!TOUCH&&!locked)T(t("hud.click"),F(22),W/2,H-195,"#a0a0a0",1)}
  draw(){const m=this.mode;
    if(m==="jumpscare"){this.draw_js();return}
    if(m==="spec"&&!this.spec){ctx.fillStyle="#000";ctx.fillRect(0,0,W,H);T(t("spec.none"),F(72,1),W/2,H/2-100,"#fff",1);this.btns().forEach(([l,,r])=>this.btn(l,r));return}
    if(m==="over"||m==="win"){ctx.fillStyle="#000";ctx.fillRect(0,0,W,H);
      if(m==="over"){T(t("over.title"),F(120,1),W/2,H/2-100,"#fff",1);if(!TOUCH){T(t("over.restart"),F(32,1),W/2,H/2+40,"#bebebe",1);T(t("over.menu"),F(32,1),W/2,H/2+88,"#bebebe",1)}}
      else{const mi=Math.floor(this.play_time/60),s=Math.floor(this.play_time%60);T(this.winTxt||t(this.CD.winKey||"win.title"),F(this.winTxt?54:120,1),W/2,H/2-100,"#f0f0f0",1);
        T(t("win.time",{t:String(mi).padStart(2,"0")+":"+String(s).padStart(2,"0")}),F(32,1),W/2,H/2+40,"#bebebe",1);T(t("win.lives",{n:this.lives}),F(32,1),W/2,H/2+88,"#bebebe",1);
        if(!TOUCH)T(t("win.menu"),F(32,1),W/2,H/2+136,"#bebebe",1)}
      this.btns().forEach(([l,,r])=>this.btn(l,r));return}
    this.render_world();ctx.imageSmoothingEnabled=false;ctx.drawImage(world,0,0,W,H);ctx.imageSmoothingEnabled=true;if(m==="cine"){this.stage==="forest"?FOREST.draw(this):CINE.draw(this);return}this.draw_labels();this.draw_prox();
    if(this.flash_t>0&&this.stage!=="forest"){ctx.fillStyle=`rgba(255,255,255,${Math.min(1,this.flash_t*3)})`;ctx.fillRect(0,0,W,H)}
    if(this.siren_on||this.lift_on||(this.fin&&m==="final"&&!this.fin.music)){ctx.fillStyle=`rgba(200,0,0,${.1+.12*Math.max(0,Math.sin(this.t*7))})`;ctx.fillRect(0,0,W,H)}
    if(this.fade>0){ctx.fillStyle=`rgba(0,0,0,${Math.min(1,this.fade)})`;ctx.fillRect(0,0,W,H)}
    m==="final"?this.hud_final():this.stage==="lift"?this.hud_lift():this.stage==="bunker"?this.hud_bunker():this.stage==="forest"?FOREST.hud(this):this.hud();this.hook("onDraw");DBG.draw(this);if(TOUCH&&(m==="play"||m==="final"||m==="lift"))this.touch.draw(!!this.interact||(m==="lift"&&this.lift.floor>=LF.top));
    if(m==="drawers")this.draw_drawers();else if(m==="keypad")this.draw_keypad();else if(m==="note")this.drawNote();
    else if(m==="pause"){ctx.fillStyle="rgba(0,0,0,.78)";ctx.fillRect(0,0,W,H);T(t("pause.title"),F(120,1),W/2,H/2-70,0,1);
      if(!TOUCH)T(t("pause.hint"),F(32,1),W/2,H/2+50,"#bebebe",1);this.btns().forEach(([l,,r])=>this.btn(l,r))}this.drawFly()}
  draw_labels(){if(this.stage==="bunker"){for(const[x,y,n,d]of this.labels||[]){const a=cl(1.2-d/13,.25,1);ctx.font=F(22);const w=ctx.measureText(n).width+22;ctx.globalAlpha=a;
      box(rect(x-w/2,y-18,w,34),"#14130f",this.bk.power?"#b08a22":"#5a564a",2);ctx.globalAlpha=1;T(n,F(22),x,y,this.bk.power?"#f0e6c0":"#9a968a",1,a)}return}
    for(const[x,y,n,d]of this.labels||[])T(n,F(22),x,y,"#e6e6e6",1,cl(1.2-d/13,.25,1))}
  draw_prox(){if(!SET.noiseFx)return;for(const m of this.monsters){if(m.type===0||m.prox<.02)continue;const nz=m.type===1?noiseR:noiseB,col=m.type===1?"200,0,0":"215,190,140";
    ctx.save();ctx.globalCompositeOperation="lighter";ctx.imageSmoothingEnabled=false;ctx.globalAlpha=Math.min(1,m.prox*1.1);ctx.drawImage(nz[ri(0,5)],0,0,W,H);
    const gd=ctx.createRadialGradient(W/2,H/2,H*.25,W/2,H/2,H*.9);gd.addColorStop(0,`rgba(${col},0)`);gd.addColorStop(1,`rgba(${col},${.55*m.prox})`);ctx.globalAlpha=1;ctx.fillStyle=gd;ctx.fillRect(0,0,W,H);ctx.restore()}}
  draw_drawers(){ctx.fillStyle="rgba(0,0,0,.75)";ctx.fillRect(0,0,W,H);const pn=this.panel();box(pn,"#262626","#c8c8c8",3);T(t("drw.title"),F(32,1),W/2,pn.y+44,0,1);
    const cr=this.closeR();box(cr,"#3c3c3c","#d2d2d2",2);T("X",F(22),cr.x+cr.w/2,cr.y+cr.h/2,0,1);const n=this.ui_stand;
    this.dr().forEach((r,i)=>{const sh=n.shown&&n.shown[i],gone=n.opened[i],cx=r.x+r.w/2,cy=r.y+r.h/2,[k,txt]=n.drawers[i];box(r,sh||gone?"#161616":"#5c5c5c","#d2d2d2",2);
      if(!sh&&!gone){circ(cx,cy,10,"#ebebeb");T(""+(i+1),F(22),r.x+14,r.y+10,"#141414");return}
      if(gone&&k!=="junk")return;const d=this.drag&&this.drag.i===i?this.drag:null,x=d?d.x:cx,y=d?d.y:cy;itemImg(k,x,y,150);
      if(k==="code"||k==="codeA"||k==="codeB")T(k==="code"?this.level.code:txt,F(28,1),x,y+6,"#f0f0f0",1)});
    T(t(TOUCH?"drw.touch":"drw.pc"),F(22),W/2,pn.y+505,"#bebebe",1)}
  draw_keypad(){ctx.fillStyle="rgba(0,0,0,.78)";ctx.fillRect(0,0,W,H);const ox=this.shake>0?Math.floor(Math.sin(this.t*60)*8):0;ctx.save();ctx.translate(ox,0);
    const[pn,ks]=this.padKeys();box(pn,"#1e1e1e","#d2d2d2",3);T(t(this.stage==="bunker"?"kp.lab":"kp.title"),F(this.stage==="bunker"?26:32,1),pn.x+pn.w/2,pn.y+42,0,1);
    for(let i=0;i<4;i++){const b=rc(pn.x+pn.w/2+(i-1.5)*100,pn.y+125,80,90);box(b,"#0a0a0a","#e6e6e6",2);if(i<this.pad.length)T(this.pad[i],F(72,1),b.x+b.w/2,b.y+b.h/2,0,1)}
    if(this.pad_msg)T(t(this.pad_msg),F(this.stage==="bunker"?20:32,1),pn.x+pn.w/2,pn.y+196,"#fff",1);
    for(const[l,r]of ks){box(r,"#161616","#c8c8c8",2);T(l==="<"?"<-":l==="X"?t("kp.exit"):l,F(32,1),r.x+r.w/2,r.y+r.h/2,0,1)}
    if(!TOUCH)T(t("kp.hint"),F(22),pn.x+pn.w/2,pn.y+pn.h-24,"#aaa",1);ctx.restore()}
  draw_js(){ctx.fillStyle="#000";ctx.fillRect(0,0,W,H);const t=this.js_t,JJ=JUMPS[this.killer]||JUMPS[0];
    if(t<JG){const e=1-Math.pow(1-t/JG,3),s=.05+.95*e,w=Math.max(2,W*s),h=Math.max(2,H*s);ctx.drawImage(JJ,(W-w)/2,(H-h)/2,w,h)}else ctx.drawImage(JJ,ri(-9,9),ri(-9,9));
    const a=pick([0,0,0,30,60,110]);if(a){ctx.fillStyle=`rgba(0,0,0,${a/255})`;ctx.fillRect(0,0,W,H)}
    if(t>=JG&&this.stage!=="forest"){const al=Math.min(1,(t-JG)/.5);ctx.fillStyle=`rgba(0,0,0,${al*.62})`;ctx.fillRect(0,H-160,W,150);
      T(this.lives>0?window.t("js.lives",{n:this.lives}):window.t("js.nolives"),F(72,1),W/2,H-118,"#f5f5f5",1,al);
      const ML=this.maxl;for(let i=0;i<ML;i++)heart(W/2+(i-(ML-1)/2)*60,H-55,40,i<this.lives?"#f0f0f0":"#3c3c3c")}
    if(t>JT-.5){ctx.fillStyle=`rgba(0,0,0,${Math.min(1,(t-(JT-.5))/.5)})`;ctx.fillRect(0,0,W,H)}}
}

const noise=[],noiseR=[],noiseB=[];let scene="load",game=null,sel=0,flick=1,howR=null,mrects=[],loreT=0,menuT=0,menuDt=0,ctlT=0,selY=360,fadeIn=1;
const KEY_LINES=Array.from({length:9},(_,i)=>"ctl.k"+i);
const TOUCH_LINES=["ctl.t0","ctl.t1","ctl.t2","ctl.k3","ctl.k4","ctl.t5","ctl.t6"];
const GOAL=["","ctl.g1","ctl.g2","ctl.g3","ctl.g4","ctl.g5"];
function addNoise(i){if(!SET.noiseFx)return;ctx.globalCompositeOperation="lighter";ctx.imageSmoothingEnabled=false;ctx.drawImage(noise[i],0,0,W,H);ctx.imageSmoothingEnabled=true;ctx.globalCompositeOperation="source-over"}
const DUST=Array.from({length:90},()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.8+.5,vx:Math.random()*16-8,vy:-(Math.random()*12+3),a:Math.random()*.35+.08,p:Math.random()*6}));
let EYE=null,eyeT=2.5;const TITLE="WORST NIGHTMARE";
const fadeOv=()=>{if(fadeIn>0){ctx.fillStyle=`rgba(0,0,0,${Math.min(1,fadeIn)})`;ctx.fillRect(0,0,W,H)}};
const MN_TITLE=[..."WORST NIGHTMARE"],MN_NUM=["01","02","03"],MN_KEYS=["menu.play","menu.mp","menu.settings"];
const MN_VER="1.0";
const MN_X=56,MN_Y=250,MN_IW=480,MN_IH=72,MN_BY=223,MN_BH=274,MN_LW=160,MN_LH=36,MN_PX=984;
const MN_INK="#d6d0cc",MN_DIM="#6f6a67",MN_LINE="#2c2927",MN_BLOOD="#8b0f0f",MN_BG="#050505";
const MN_GRAY=Array.from({length:96},(_,i)=>`rgb(${i+2},${i+1},${i})`);
let MN=null,mnMX=0;
addEventListener("pointermove",e=>{mnMX=cl(e.clientX/innerWidth*2-1,-1,1)},{passive:true});
if(document.fonts)document.fonts.ready.then(()=>{MN=null});
const mnCan=(w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;return c};
const mnEase=(from,dur)=>{const k=cl((menuT-from)/dur,0,1);return 1-(1-k)*(1-k)*(1-k)};
const mnStr=(k,d)=>{const s=t(k);return s&&s!==k?s:d};

function mnBuild(){const m={lang:null,prevT:0,sel:-1,selAt:.55,drift:0,par:0,glAt:2+Math.random()*2,gl:0,glI:0,glX:0,eyeAt:5,eyeEnd:0,eye:{x:0,y:0},
    r:MN_KEYS.map((k,i)=>rect(MN_X,MN_Y+i*MN_IH,MN_IW,MN_IH)),
    fNum:F(16),fSm:F(16),fMid:F(22,1),labels:[],fonts:[],sizes:[],str:null,cur:0,glyphs:[],low:mnCan(MN_LW,MN_LH),bg:mnCan(W,H),scan:mnCan(W,H),tick:null};
  let g=m.bg.getContext("2d");g.fillStyle=MN_BG;g.fillRect(0,0,W,H);
  for(let i=0;i<9000;i++){g.fillStyle=Math.random()<.5?"rgba(214,208,204,.045)":"rgba(0,0,0,.5)";g.fillRect(Math.random()*W,Math.random()*H,Math.random()*3+1,Math.random()*2+1)}
  g.fillStyle="rgba(214,208,204,.05)";for(let x=320;x<W;x+=320)g.fillRect(x,0,1,H);g.fillRect(0,110,W,1);g.fillRect(0,590,W,1);
  g.fillStyle="#000";for(let x=300;x<W;x+=320)for(const y of[130,570]){g.beginPath();g.arc(x,y,5,0,7);g.fill()}
  g=m.scan.getContext("2d");g.fillStyle="rgba(0,0,0,.24)";for(let y=0;y<H;y+=3)g.fillRect(0,y,W,1);
  const tf=F(68,1);ctx.font=tf;let x=MN_X;
  for(const ch of MN_TITLE){const w=ctx.measureText(ch).width,c=mnCan(Math.ceil(w)+8,96),q=c.getContext("2d");q.font=tf;q.textBaseline="middle";q.fillStyle=MN_INK;q.fillText(ch,4,50);
    q.globalCompositeOperation="destination-out";q.fillRect(0,38,c.width,4);
    q.globalCompositeOperation="source-atop";q.fillStyle="rgba(5,5,5,.55)";for(let i=0;i<70;i++)q.fillRect(Math.random()*c.width,Math.random()*96,Math.random()*3+1,2);
    m.glyphs.push({c,x:x-4});x+=w+3}
  const lg=m.low.getContext("2d");m.lg=lg;
  m.far=lg.createRadialGradient(MN_LW*.56,MN_LH/2,0,MN_LW*.56,MN_LH/2,20);m.far.addColorStop(0,"rgba(0,0,0,.94)");m.far.addColorStop(.3,"rgba(0,0,0,.6)");m.far.addColorStop(1,"rgba(0,0,0,0)");
  m.side=ctx.createLinearGradient(0,0,W,0);for(const[p,a]of[[0,.9],[.27,.74],[.46,.08],[.7,0],[.84,.45],[1,.85]])m.side.addColorStop(p,`rgba(5,5,5,${a})`);
  m.edge=ctx.createLinearGradient(0,MN_BY,0,MN_BY+MN_BH);for(const[p,a]of[[0,.9],[.16,0],[.84,0],[1,.9]])m.edge.addColorStop(p,`rgba(0,0,0,${a})`);
  m.fill=ctx.createLinearGradient(MN_X,0,MN_X+MN_IW,0);m.fill.addColorStop(0,MN_BLOOD);m.fill.addColorStop(.65,"#5c0a0a");m.fill.addColorStop(1,"rgba(60,6,6,0)");
  return m}

function mnText(m){m.lang=getLang();
  MN_KEYS.forEach((k,i)=>{const s=t(k).toUpperCase();let z=34;ctx.font=F(z,1);while(z>18&&ctx.measureText(s).width>MN_IW-100){z--;ctx.font=F(z,1)}m.labels[i]=s;m.fonts[i]=F(z,1);m.sizes[i]=z});
  m.str={head:mnStr("menu.state","СОСТОЯНИЕ"),sec:mnStr("menu.sector","СЕКТОР"),secV:"−4",ver:mnStr("menu.version","ВЕРСИЯ"),obj:mnStr("menu.object","ОБЪЕКТ"),objV:"12",wait:"> "+mnStr("menu.wait","ОЖИДАНИЕ")};
  ctx.font=m.fSm;m.cur=ctx.measureText(m.str.wait).width;
  const s=mnStr("menu.ticker","ОБЪЕКТ 12 · СЕКТОР −4 · ПРОТОКОЛ АДАПТАЦИИ")+" · ",f=F(20);ctx.font=f;
  const c=mnCan(Math.ceil(ctx.measureText(s).width),40),q=c.getContext("2d");q.font=f;q.textBaseline="middle";q.fillStyle="#8d8783";q.fillText(s,0,21);m.tick=c}

function mnCorridor(m){const g=m.lg,run=menuT*.55,base=Math.floor(run),ph=run-base,cy=MN_LH*.5+Math.sin(menuT*1.1)*.5,par=m.par*1.5;
  g.fillStyle="#000";g.fillRect(0,0,MN_LW,MN_LH);
  for(let k=0;k<16;k++){const z=Math.max(.2,(k+1-ph)*.7),z2=(k+2-ph)*.7,n=base+k,
      cx=MN_LW*.56+par*(z-2)/(z+2),cx2=MN_LW*.56+par*(z2-2)/(z2+2),hw=58/z,hh=22/z,hw2=58/z2,hh2=22/z2,v=Math.max(2,94*Math.exp(-z*.2))|0;
    g.fillStyle=MN_GRAY[n&1?v:(v*.82)|0];g.fillRect(cx-hw,cy-hh,hw*2,hh*2);
    g.fillStyle=MN_GRAY[(v*.45)|0];g.beginPath();g.moveTo(cx-hw,cy-hh);g.lineTo(cx+hw,cy-hh);g.lineTo(cx2+hw2,cy-hh2);g.lineTo(cx2-hw2,cy-hh2);g.fill();
    g.fillStyle=MN_GRAY[(v*.65)|0];g.beginPath();g.moveTo(cx-hw,cy+hh);g.lineTo(cx+hw,cy+hh);g.lineTo(cx2+hw2,cy+hh2);g.lineTo(cx2-hw2,cy+hh2);g.fill();
    if(n%4===1||n%4===3){const d=n%4===1?-1:1,ax=cx+d*(hw*.8+hw2*.2),bx=cx2+d*(hw*.2+hw2*.8),ah=hh*.8+hh2*.2,bh=hh*.2+hh2*.8;
      g.fillStyle=MN_GRAY[(v*.18)|0];g.beginPath();g.moveTo(ax,cy-ah*.45);g.lineTo(bx,cy-bh*.45);g.lineTo(bx,cy+bh);g.lineTo(ax,cy+ah);g.fill()}
    if(n%3===0){const on=Math.sin(menuT*17+n*5)>-.93?1:.25;g.fillStyle=MN_GRAY[Math.min(95,v*1.7*on)|0];g.fillRect(cx-hw*.16,cy-hh*.97,hw*.32,Math.max(1,hh*.1))}
    g.fillStyle=MN_GRAY[(v*.3)|0];g.fillRect(cx-hw,cy-hh,1,hh*2);g.fillRect(cx+hw-1,cy-hh,1,hh*2)}
  g.fillStyle=m.far;g.fillRect(0,0,MN_LW,MN_LH)}

function mnWindow(m){
  mnCorridor(m);
  ctx.globalAlpha=mnEase(0,1.2)*(Math.sin(menuT*23)*Math.sin(menuT*3.7)>.9?.7:1);ctx.imageSmoothingEnabled=true;ctx.drawImage(m.low,0,MN_BY,W,MN_BH);ctx.globalAlpha=1;
  ctx.fillStyle=m.edge;ctx.fillRect(0,MN_BY,W,MN_BH);ctx.fillStyle=m.side;ctx.fillRect(0,MN_BY,W,MN_BH);
  ctx.fillStyle="#000";ctx.fillRect(0,MN_BY-8,W,8);ctx.fillRect(0,MN_BY+MN_BH,W,8);
  ctx.fillStyle="#34302e";ctx.fillRect(0,MN_BY-9,W,1);ctx.fillRect(0,MN_BY+MN_BH+8,W,1);
  for(let x=20;x<W;x+=124){circ(x,MN_BY-4,2,"#3a3634");circ(x,MN_BY+MN_BH+4,2,"#3a3634")}}

function mnHead(m){
  if(menuT>=m.glAt){m.glAt=menuT+3+Math.random()*3;m.gl=2;m.glI=Math.random()*MN_TITLE.length|0;m.glX=(Math.random()<.5?-1:1)*(Math.random()<.5?2:3)}
  for(let i=0;i<m.glyphs.length;i++){const q=m.glyphs[i],e=mnEase(i*.03,.18);if(e<=0)continue;
    const hit=m.gl>0&&(i===m.glI||i===m.glI+1),y=104-(1-e)*14;
    if(hit){ctx.globalAlpha=.55;ctx.fillStyle=MN_BLOOD;ctx.fillRect(q.x,y+54,q.c.width,3)}
    ctx.globalAlpha=e;ctx.drawImage(q.c,q.x+(hit?m.glX:0),y)}
  if(m.gl>0)m.gl--;
  ctx.globalAlpha=mnEase(.6,.4);ctx.fillStyle=MN_BLOOD;ctx.fillRect(MN_X,200,96,4);ctx.globalAlpha=1;
  howR=rect(24,20,60,60);const hx=howR.x+30,hy=howR.y+30;ctx.globalAlpha=mnEase(.5,.4);circ(hx,hy,28,"#0a0909",MN_BLOOD,3);ctx.globalAlpha=1;
  T("?",F(32,1),hx,hy,MN_INK,1,mnEase(.5,.4))}

function mnItems(m){mrects.length=m.r.length;
  for(let i=0;i<m.r.length;i++){const r=m.r[i],e=mnEase(.35+i*.06,.3),on=i===sel,ox=(e-1)*60,cy=r.y+r.h/2;mrects[i]=r;
    ctx.globalAlpha=e;ctx.fillStyle=MN_LINE;ctx.fillRect(r.x+ox,r.y,r.w,1);if(i===m.r.length-1)ctx.fillRect(r.x+ox,r.y+r.h,r.w,1);
    let dx=ox;
    if(on){const k=cl((menuT-m.selAt)/.12,0,1);dx+=2*k;
      ctx.fillStyle=m.fill;ctx.fillRect(r.x+ox,r.y+5,r.w*k,r.h-9);
      ctx.fillStyle="#f2eeeb";ctx.fillRect(r.x+ox-14,r.y+5,4,r.h-9);ctx.fillRect(r.x+ox-14,r.y+5,14,3);ctx.fillRect(r.x+ox-14,r.y+r.h-7,14,3)}
    ctx.globalAlpha=1;T(MN_NUM[i],m.fNum,r.x+dx+30,cy,on?MN_INK:MN_DIM,1,e);T(m.labels[i],m.fonts[i],r.x+dx+68,cy-m.sizes[i]/2,on?"#f2eeeb":"#8a8480",0,e)}}

function mnPanel(m){const a=mnEase(.7,.5),s=m.str,x=MN_PX+20;if(a<=0)return;
  ctx.globalAlpha=a*.86;ctx.fillStyle=MN_BG;ctx.fillRect(MN_PX,MN_Y,240,288);ctx.globalAlpha=a;
  ctx.fillStyle=MN_LINE;ctx.fillRect(MN_PX,MN_Y,240,1);ctx.fillRect(MN_PX,MN_Y+287,240,1);ctx.fillRect(MN_PX,MN_Y+52,240,1);ctx.fillRect(MN_PX,MN_Y+228,240,1);
  ctx.fillStyle=MN_BLOOD;ctx.fillRect(MN_PX,MN_Y,4,52);ctx.globalAlpha=1;
  T(s.head,m.fMid,x,MN_Y+16,MN_INK,0,a);
  T(s.obj,m.fSm,x,MN_Y+76,MN_DIM,0,a);T(s.objV,m.fMid,x+156,MN_Y+72,MN_INK,0,a);
  T(s.sec,m.fSm,x,MN_Y+126,MN_DIM,0,a);T(s.secV,m.fMid,x+156,MN_Y+122,MN_INK,0,a);
  T(s.ver,m.fSm,x,MN_Y+176,MN_DIM,0,a);T(MN_VER,m.fMid,x+156,MN_Y+172,MN_INK,0,a);
  T(s.wait,m.fSm,x,MN_Y+248,MN_INK,0,a);
  if(menuT%1<.55){ctx.globalAlpha=a;ctx.fillStyle=MN_INK;ctx.fillRect(x+m.cur+8,MN_Y+247,10,18);ctx.globalAlpha=1}}

function mnTicker(m){const c=m.tick,y=H-56;ctx.fillStyle="#000";ctx.fillRect(0,y,W,40);ctx.fillStyle=MN_LINE;ctx.fillRect(0,y,W,1);ctx.fillRect(0,y+39,W,1);
  ctx.globalAlpha=mnEase(.8,.6);for(let x=-((menuT*42)%c.width);x<W;x+=c.width)ctx.drawImage(c,x,y);ctx.globalAlpha=1}

function drawMenu(){if(!MN)MN=mnBuild();const m=MN;if(m.lang!==getLang())mnText(m);
  if(menuT<m.prevT){m.prevT=0;m.sel=-1;m.selAt=.55;m.glAt=2;m.gl=0;m.eyeAt=5;EYE=null}
  const dt=cl(menuT-m.prevT,0,.05);m.prevT=menuT;
  if(sel!==m.sel){if(m.sel>=0)m.selAt=menuT;m.sel=sel}
  m.par+=(cl(mnMX+Math.sin(menuT*.23)*.25,-1,1)-m.par)*Math.min(1,dt*4);
  ctx.drawImage(m.bg,0,0);mnWindow(m);
  const boost=1+6*cl(1-(menuT-m.selAt)/.6,0,1)*(menuT>=m.selAt?1:0),da=mnEase(.2,1);ctx.fillStyle=MN_INK;
  for(let i=0;i<DUST.length;i++){const d=DUST[i];d.x+=d.vx*dt*boost;d.y+=d.vy*dt*boost;if(d.y<-5){d.y=H+5;d.x=Math.random()*W}if(d.x<-5)d.x=W+5;else if(d.x>W+5)d.x=-5;
    ctx.globalAlpha=d.a*(.5+.5*Math.sin(menuT*1.5+d.p))*da;ctx.fillRect(d.x,d.y,d.r,d.r)}
  ctx.globalAlpha=1;
  mnHead(m);mnItems(m);mnPanel(m);mnTicker(m);
  ctx.globalAlpha=.18;addNoise((menuT*24|0)%6);ctx.globalAlpha=1;
  ctx.drawImage(m.scan,0,0);fadeOv()}
function uiBg(title,tag){if(!MN)MN=mnBuild();ctx.drawImage(MN.bg,0,0);
  ctx.globalAlpha=.1;addNoise((menuT*24|0)%6);ctx.globalAlpha=1;
  const tc=TOUCH,y=tc?28:40,fz=tc?40:48;T(title,F(fz,1),MN_X,y,MN_INK,0);ctx.fillStyle=MN_BLOOD;ctx.fillRect(MN_X,y+fz+14,96,4);
  if(tag){ctx.font=F(18,1);const w=ctx.measureText(tag).width+28,r=rect(MN_X+120,y+fz+1,w,30);box(r,"#1c0b0b",MN_BLOOD,2);T(tag,F(18,1),r.x+w/2,r.y+15,"#f2eeeb",1)}}
function uiBtn(r,label,on){box(r,on?"#1c1312":"#0a0909",on?MN_INK:MN_LINE,2);ctx.fillStyle=MN_BLOOD;ctx.fillRect(r.x,r.y,5,r.h);T(label,F(26,1),r.x+r.w/2,r.y+r.h/2,MN_INK,1)}
function uiCard(c,b,on,im,i){ctx.fillStyle="#0c0c0c";ctx.fillRect(c.x,c.y,c.w,c.h);
  if(im.ok){const iw=im.im.width,ih=im.im.height,q=Math.min(iw,ih);ctx.drawImage(im.im,(iw-q)/2,(ih-q)/2,q,q,c.x,c.y,c.w,c.h)}
  else T(""+(i+1),F(c.h*.5,1),c.x+c.w/2,c.y+c.h/2,"#262626",1);
  if(!on){ctx.fillStyle="rgba(5,5,5,.6)";ctx.fillRect(c.x,c.y,c.w,c.h)}
  ctx.lineWidth=on?3:1;ctx.strokeStyle=on?MN_BLOOD:MN_LINE;ctx.strokeRect(c.x+.5,c.y+.5,c.w-1,c.h-1);
  T("0"+(i+1),F(16),c.x+8,c.y+8,on?"#f2eeeb":MN_DIM,0);
  ctx.fillStyle=on?MN_BLOOD:"#0a0909";ctx.fillRect(b.x,b.y,b.w,b.h);ctx.fillStyle=MN_LINE;ctx.fillRect(b.x,b.y,b.w,1);ctx.fillRect(b.x,b.y+b.h-1,b.w,1);
  if(on){ctx.fillStyle="#f2eeeb";ctx.fillRect(b.x-8,b.y,3,b.h);ctx.fillRect(b.x-8,b.y,9,3);ctx.fillRect(b.x-8,b.y+b.h-3,9,3)}}
function uiName(s,b,col){let z=26;ctx.font=F(z,1);while(z>11&&ctx.measureText(s).width>b.w-14){z--;ctx.font=F(z,1)}T(s,F(z,1),b.x+b.w/2,b.y+b.h/2,col,1)}
function drawControls(){uiBg(t("menu.how"));let y=TOUCH?104:128;const lx=TOUCH?MN_X:340,maxW=W-lx-MN_X-20,fz=TOUCH?22:20,lh=fz+6;
  const sec=(head,list,off)=>{T(t(head),F(22,1),lx,y,"#c23a3a",0);y+=32;
    list.forEach((s,i)=>{const e=cl((ctlT-(off+i)*.05)/.3,0,1);for(const ln of wrapT(t(s).replace(/\s{3,}/g,"\u00a0\u00a0·\u00a0\u00a0"),F(fz),maxW,3)){T(ln,F(fz),lx+20+(1-e)*-40,y,MN_INK,0,e);y+=lh}});y+=10};
  const keysL=TOUCH?TOUCH_LINES:KEY_LINES.concat("how.keys");sec("menu.controls",keysL,0);sec("how.goal",GOAL.slice(1),keysL.length);
  T(t(TOUCH?"ctl.back.touch":"ctl.back.pc"),F(22),W/2,H-24,MN_DIM,1);ctx.drawImage(MN.scan,0,0);fadeOv()}
const LORE=["lore.0","lore.1","lore.2","lore.3","lore.4","","lore.6"];
function drawLore(){ctx.fillStyle="#020202";ctx.fillRect(0,0,W,H);addNoise(ri(0,5));
  LORE.forEach((s,i)=>{const a=cl((loreT-i*1.6)/1.2,0,1);if(a>0)T(t(s),F(34),W/2,190+i*56,i===6?"#f0f0f0":"#cfcfcf",1,a)});
  if(loreT>LORE.length*1.6)T(t(TOUCH?"lore.hint.touch":"lore.hint.pc"),F(26),W/2,H-50,"#787878",1,.5+.5*Math.sin(loreT*3));fadeOv()}
let DIFFCB=null,DSEL=1,DSPEED=false,diffT=0,PICK={diff:"normal",speed:false,cond:"normal"};
const DIFF_IMG=DIFFS.map(d=>{const o={im:new Image(),ok:false};o.im.onload=()=>{o.ok=true};o.im.src="diff_"+d+".png";return o});
function openDiff(cb){DIFFCB=cb;diffT=0;fadeIn=.5;scene="diff"}
const soloDiffCb=()=>({pick:afterDiff,back:()=>{scene="menu";fadeIn=.5}});
function afterDiff(d,s){PICK={diff:d,speed:s,cond:"normal"};
  openConditions({mp:false,pick:id=>{PICK.cond=id;toLore()},back:()=>openDiff(soloDiffCb())})}
function toLore(){fadeIn=.9;CH.lamp.stop();scene="lore";loreT=0}
function diffPick(){const cb=DIFFCB;if(!cb)return;DIFFCB=null;blip("click",.7,0);cb.pick(DIFFS[DSEL],DSPEED)}
function diffBack(){const cb=DIFFCB;if(!cb)return;DIFFCB=null;blip("click",.4,0);if(cb.back)cb.back()}
function diffLay(){const cs=240,gap=32,x0=Math.floor((W-(4*cs+3*gap))/2),cards=[],btns=[];
  for(let i=0;i<4;i++){const x=x0+i*(cs+gap);cards.push(rect(x,160,cs,cs));btns.push(rect(x,412,cs,60))}
  return{cards,btns,speed:rect(W/2-200,510,400,60),back:rect(W/2-140,598,280,60)}}
function drawDiff(){const L=diffLay(),tc=TOUCH;uiBg(t("diff.title"));
  for(let i=0;i<4;i++){const c=L.cards[i],b=L.btns[i],on=i===DSEL;uiCard(c,b,on,DIFF_IMG[i],i);
    uiName(t("diff."+DIFFS[i]),b,i===3&&!on?"#c04a40":on?"#fff":"#8a8480")}
  const r=L.speed,px=r.x+r.w-92,py=r.y+r.h/2;box(r,"#0a0909",DSPEED?MN_BLOOD:MN_LINE,2);
  T(t("diff.speed"),F(26,1),r.x+20,py-13,DSPEED?"#f2eeeb":"#8a8480");T(t(DSPEED?"diff.on":"diff.off"),F(20),px-44,py,DSPEED?MN_INK:MN_DIM,1);
  box(rect(px,py-13,64,26),DSPEED?MN_BLOOD:"#141212",MN_DIM,2);circ(px+(DSPEED?50:14),py,10,DSPEED?"#f2eeeb":MN_DIM);
  uiBtn(L.back,t("diff.back"));
  if(!tc)T(t("diff.hint.pc"),F(18),W/2,H-26,MN_DIM,1);
  ctx.drawImage(MN.scan,0,0);fadeOv()}
function diffKey(c){const n=/^(?:Digit|Numpad)([1-4])$/.exec(c);
  if(c==="Escape"||c==="Backspace")diffBack();
  else if(n){DSEL=+n[1]-1;blip("click",.3,0)}
  else if(c==="ArrowLeft"||c==="ArrowUp"||c==="KeyA"){DSEL=(DSEL+3)%4;blip("click",.3,0)}
  else if(c==="ArrowRight"||c==="ArrowDown"||c==="KeyD"){DSEL=(DSEL+1)%4;blip("click",.3,0)}
  else if(c==="Tab"){DSPEED=!DSPEED;blip("click",.3,0)}
  else if(c==="Enter"||c==="NumpadEnter"||c==="Space")diffPick()}
function diffClick(p){const L=diffLay();
  if(inR(L.back,p)){diffBack();return}
  if(inR(L.speed,p)){DSPEED=!DSPEED;blip("click",.4,0);return}
  for(let i=0;i<4;i++)if(inR(L.cards[i],p)||inR(L.btns[i],p)){DSEL=i;diffPick();return}}
function diffHover(p){const L=diffLay();for(let i=0;i<4;i++)if((inR(L.cards[i],p)||inR(L.btns[i],p))&&DSEL!==i){DSEL=i;blip("click",.3,0)}}

let CONDCB=null,CSEL=0,CLIST=[],CPREV="normal",condT=0,CONDMP=false;
const COND_IMG={};
const condImg=id=>COND_IMG[id]||(COND_IMG[id]=(()=>{const o={im:new Image(),ok:false};o.im.onload=()=>{o.ok=true};o.im.src="cond_"+id+".png";return o})());
function openConditions(o){CONDMP=!!o.mp;CLIST=condList(!!o.mp);if(CLIST.length<2){o.pick(CLIST.length?CLIST[0].id:"normal");return}
  CONDCB=o;const i=CLIST.findIndex(m=>m.id===CPREV);CSEL=i>=0?i:0;condT=0;fadeIn=.5;scene="cond"}
function condPick(){const cb=CONDCB;if(!cb)return;CONDCB=null;CPREV=CLIST[CSEL].id;blip("click",.7,0);cb.pick(CPREV)}
function condBack(){const cb=CONDCB;if(!cb)return;CONDCB=null;blip("click",.4,0);if(cb.back)cb.back()}
function wrapT(s,font,maxW,maxL){ctx.font=font;const out=[];let line="";
  for(const w of String(s).split(/\s+/)){const tr=line?line+" "+w:w;if(line&&ctx.measureText(tr).width>maxW){out.push(line);line=w}else line=tr}
  if(line)out.push(line);if(out.length>maxL){out.length=maxL;out[maxL-1]=out[maxL-1].replace(/.{0,2}$/,"…")}return out}
function condLay(){const n=CLIST.length,gap=24,cs=Math.min(180,Math.floor((W-2*MN_X-(n-1)*gap)/n)),x0=Math.floor((W-(n*cs+(n-1)*gap))/2),cards=[],btns=[];
  for(let i=0;i<n;i++){const x=x0+i*(cs+gap);cards.push(rect(x,160,cs,cs));btns.push(rect(x,160+cs+12,cs,52))}
  return{cards,btns,cs,gap,back:rect(W/2-140,598,280,60)}}
function drawCond(){const L=condLay(),tc=TOUCH;uiBg(t("cond.title"),t("cond.lab"));
  CLIST.forEach((m,i)=>{const c=L.cards[i],b=L.btns[i],on=i===CSEL;uiCard(c,b,on,condImg(m.id),i);
    uiName(t(m.nameKey),b,on?"#fff":"#8a8480");
    const fs=tc?18:16,lh=fs+4;if(!CONDMP)wrapT(t(m.descKey),F(fs),c.w+L.gap-6,Math.floor((582-b.y-b.h-10)/lh)).forEach((ln,j)=>T(ln,F(fs),c.x+c.w/2,b.y+b.h+10+lh/2+j*lh,on?MN_INK:MN_DIM,1))});
  uiBtn(L.back,t("diff.back"));
  if(!tc)T(t("cond.hint.pc"),F(18),W/2,H-26,MN_DIM,1);
  ctx.drawImage(MN.scan,0,0);fadeOv()}
function condKey(c){const n=CLIST.length,d=/^(?:Digit|Numpad)([1-9])$/.exec(c);
  if(c==="Escape"||c==="Backspace")condBack();
  else if(d&&+d[1]<=n){CSEL=+d[1]-1;blip("click",.3,0)}
  else if(c==="ArrowLeft"||c==="ArrowUp"||c==="KeyA"){CSEL=(CSEL+n-1)%n;blip("click",.3,0)}
  else if(c==="ArrowRight"||c==="ArrowDown"||c==="KeyD"){CSEL=(CSEL+1)%n;blip("click",.3,0)}
  else if(c==="Enter"||c==="NumpadEnter"||c==="Space")condPick()}
function condClick(p){const L=condLay();
  if(inR(L.back,p)){condBack();return}
  for(let i=0;i<CLIST.length;i++)if(inR(L.cards[i],p)||inR(L.btns[i],p)){CSEL=i;condPick();return}}
function condHover(p){const L=condLay();for(let i=0;i<CLIST.length;i++)if((inR(L.cards[i],p)||inR(L.btns[i],p))&&CSEL!==i){CSEL=i;blip("click",.3,0)}}

function startGame(){game=new Game({diff:PICK.diff,speed:PICK.speed,cond:PICK.cond});scene="game";showHud(game)}
const MENU_ACTS=["play","mp","settings"];
function menuAct(a){blip("click",.7,0);if(a==="mp"){if(window.UI&&window.NET)UI.open("mp");else WN.toast(t("net.unavailable"))}else if(a==="settings")openSet();else if(a==="controls"){scene="controls";ctlT=0;fadeIn=.6}else if(a==="play"){openDiff(soloDiffCb())}}
function menuKey(c){if(c==="KeyH"||c==="Slash"||c==="F1")menuAct("controls");else if(c==="ArrowUp"||c==="KeyW"){sel=(sel+2)%3;blip("click",.3,0)}else if(c==="ArrowDown"||c==="KeyS"){sel=(sel+1)%3;blip("click",.3,0)}else if(c==="Enter"||c==="Space")menuAct(MENU_ACTS[sel])}

const posOf=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]};
addEventListener("keydown",e=>{if(window.UIOPEN)return;unlock();if(["Space","Tab","Backspace","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","F1","F11"].includes(e.code))e.preventDefault();
  if(DBG.key(e,scene==="game"?game:null))return;if(e.repeat)return;const code=tr(e.code);keys.add(code);if(scene==="game"&&game.mode==="play"&&SET.sprintTog&&(code==="ShiftLeft"||code==="ShiftRight"))sprintLatch=!sprintLatch;
  if(scene==="menu")menuKey(e.code);else if(scene==="diff")diffKey(e.code);else if(scene==="cond")condKey(e.code);else if(scene==="controls")scene="menu";else if(scene==="lore"){if(loreT>.8)startGame()}else if(scene==="game")game.key({code,key:e.key})});
addEventListener("keyup",e=>keys.delete(tr(e.code)));addEventListener("blur",()=>keys.clear());
addEventListener("contextmenu",e=>e.preventDefault());
document.addEventListener("touchmove",e=>{if(e.target.closest&&e.target.closest("#set"))return;e.preventDefault()},{passive:false});
document.addEventListener("mousemove",e=>{if(document.pointerLockElement===cv)mouseDX+=e.movementX});
document.addEventListener("pointerlockchange",()=>{const was=locked;locked=document.pointerLockElement===cv;if(was&&!locked&&scene==="game"&&game.live&&!DBG.picking(game)&&!DBG.selecting(game))game.pause(true)});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&scene==="game"&&game.live)game.pause(true)});
cv.addEventListener("pointerdown",e=>{if(window.UIOPEN)return;unlock();e.preventDefault();
  if(e.pointerType==="touch"){TOUCH=true;try{cv.setPointerCapture(e.pointerId)}catch(_){}}else if(e.button!==0)return;
  const p=posOf(e);
  if(scene==="game"&&DBG.click(game,p))return;
  if(scene==="menu"){if(howR&&inR(howR,p))menuAct("controls");else mrects.forEach((r,i)=>{if(inR(r,p)){sel=i;menuAct(MENU_ACTS[i])}})}
  else if(scene==="controls")scene="menu";
  else if(scene==="diff")diffClick(p);
  else if(scene==="cond")condClick(p);
  else if(scene==="lore"){if(loreT>.8)startGame()}
  else if(scene==="game"){const wasPlay=game.mode==="play"||game.mode==="final"||game.mode==="lift";game.tap(p);game.dragStart(p);if(e.pointerType==="touch"&&wasPlay)game.touchEv("down",e.pointerId,p)}});
cv.addEventListener("pointermove",e=>{const p=posOf(e);if(scene==="game"&&game)game.dragMove(p);
  if(e.pointerType==="touch"){if(scene==="game")game.touchEv("move",e.pointerId,p)}else if(scene==="menu")mrects.forEach((r,i)=>{if(inR(r,p)&&sel!==i){sel=i;blip("click",.3,0)}});else if(scene==="diff")diffHover(p);else if(scene==="cond")condHover(p)});
const up=e=>{if(scene==="game"&&game)game.dragEnd(posOf(e));if(e.pointerType==="touch"&&scene==="game")game.touchEv("up",e.pointerId,posOf(e))};
cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);
cv.addEventListener("wheel",e=>{if(scene==="game"&&game&&game.mode==="play"&&!window.UIOPEN){e.preventDefault();game.wheel(e.deltaY>0?1:-1)}},{passive:false});
const rot=document.getElementById("rot");
function resize(){const s=Math.min(innerWidth/W,innerHeight/H);cv.style.width=W*s+"px";cv.style.height=H*s+"px";
  const portrait=TOUCH&&innerHeight>innerWidth;rot.style.display=portrait?"flex":"none";if(portrait&&scene==="game"&&game.live)game.pause(true)}
addEventListener("resize",resize);resize();

const DBG=(()=>{
  const SECRET=["Digit1","Digit9","Digit8","Digit4","Digit0","Digit6","Digit2","Digit7"],GAP=2000;
  const SPEED_K=2.5,JUMP_VZ=3.2,BASE_VZ=2.2;
  const CELL=5,MW=SZ*CELL,MX=W-30-MW,MY=176;
  const FLAGS=[["noclip","NOCLIP"],["map","MAP"],["god","GOD"],["air","AIR"],["speed","SPD"],["jump","JMP"],["hint","HINT"],["sel","ACT"]];
  const TILE={0:"#1a1a1a",1:"#8c8c8c",2:"#3d7ac4",3:"#d9902b",4:"#3cb371",5:"#46a0ff",6:"#7d5a22",7:"#4a3a2a",8:"#b84a4a"};
  const MON_COL=["#ff3b3b","#ffa040","#c35cff"];
  let armed=location.search.includes("wndev"),seq=0,seqT=0,mx=-1,my=-1;

  const state=()=>({on:false,noclip:false,map:false,god:false,air:false,speed:false,jump:false,hint:false,sel:false,selI:0,pick:false});
  const ok=g=>!!g&&!g.mp&&!TOUCH;
  const f=(g,k)=>ok(g)&&!!g.dbg&&g.dbg.on&&!!g.dbg[k];
  const cellAt=p=>{const cx=Math.floor((p[0]-MX)/CELL),cy=Math.floor((p[1]-MY)/CELL);return cx>=0&&cy>=0&&cx<SZ&&cy<SZ?[cx,cy]:null};
  const free=(g,c)=>{const L=g.level,fl=g.player.floor,x=c[0]+.5,y=c[1]+.5;
    return!L.solid(x,y,fl)&&!L.floors[fl].stands.some(n=>hyp(n.x-x,n.y-y)<.8)&&hyp(L.stairs.x-x,L.stairs.y-y)>=.8};
  const tp=(g,c)=>{const p=g.player;p.x=c[0]+.5;p.y=c[1]+.5;p.cam=[p.x,p.y];p.hidden=false;p.trapped=0;p.dash_t=0;
    g.interact=null;g.notify("DBG: телепорт в ("+c[0]+", "+c[1]+")",1.5)};
  const endPick=(g,relock)=>{g.dbg.pick=false;if(relock&&g.mode==="play")lock()};

  function track(code){
    const now=performance.now();if(now-seqT>GAP)seq=0;seqT=now;
    if(code===SECRET[seq])seq++;else seq=code===SECRET[0]?1:0;
    if(seq===SECRET.length){seq=0;armed=true;console.info("[DBG] режим разработчика разблокирован — F1 (только ПК, одиночная игра)")}}

  function f8(g){const d=g.dbg;
    if(!d.map){g.notify("DBG: телепорт работает только с включённой миникартой (F3)",2.5);return}
    if(g.mode!=="play")return;
    if(!d.pick){d.pick=true;unlockMouse();g.notify("DBG: выбери клетку — клик по карте или F8 · Esc — отмена",3.5);return}
    const c=cellAt([mx,my]);
    if(!c)endPick(g,true);
    else if(free(g,c)){tp(g,c);endPick(g,true)}
    else g.notify("DBG: клетка занята",1.2)}

  function actJump(g,i){if(!ok(g))return;const d=g.dbg;d.sel=false;d.pick=false;
    if(i===0){g.new_game();g.notify("DBG: акт 1 — лабиринт",1.5)}
    else if(i===1){g.fin=null;g.touch.fin=false;CH.final.stop();g.lift_begin();g.grab(true);g.notify("DBG: акт 2 — лифт",1.5)}
    else if(i===2){g.touch.lift=false;g.fin_begin();g.notify("DBG: финал — коридор",1.5)}
    else if(i===3){g.bunker_begin();g.grab(true);g.notify("DBG: акт 3 — бункер",1.5)}
    else{FOREST.begin(g);if(i===5){g.fr.cine=null;FOREST.day2(g);FOREST.toFar(g)}if(i===6){g.fr.cine=null;FOREST.road(g,0)}if(i===7){g.fr.cine=null;FOREST.park(g)}g.grab(true)}}
  function actMenu(g){const d=g.dbg,items=["ЛАБИРИНТ","ЛИФТ","ФИНАЛ","БУНКЕР","ЛЕС","ЛЕС: ДЕНЬ 2","ЛЕС: ГОРА","ЛЕС: ПАРКОВКА"],x=W/2-230,y=H/2-160;
    ctx.fillStyle="rgba(0,0,0,.86)";ctx.fillRect(0,0,W,H);
    ctx.strokeStyle="#d2d2d2";ctx.lineWidth=2;ctx.strokeRect(x,y,460,498);
    T("ВЫБОР АКТА",F(26,1),W/2,y+34,"#f0f0f0",1);
    items.forEach((s,i)=>{const on=i===d.selI,off=false;T((i+1)+"  "+s,F(24,1),W/2,y+86+i*48,on?"#ffd23c":off?"#55504d":"#c8c8c8",1)});
    T("↑↓ — выбор · 1–8 — прыгнуть · Esc — закрыть",F(16),W/2,y+474,"#8a8a8a",1)}

  const HK={key:["КЛЮЧ","#ffd23c"],code:["КОД","#6cff7a"],codeA:["КОД 1/2","#6cff7a"],codeB:["КОД 2/2","#6cff7a"],gear:["ШЕСТЕРНЯ","#46a0ff"],fuel:["ТОПЛИВО","#ff9a3c"],
    panel:["РУБИЛЬНИК","#c35cff"],gate:["ВОРОТА","#ffffff"],lift:["ЛИФТ","#ffffff"]};
  function hints(g){
    const L=g.level,p=g.player,fl=p.floor,out=[];
    const add=(k,x,y,f)=>{if(f===fl)out.push([k,x,y,""]);else out.push([k,L.stairs.x,L.stairs.y,"→ этаж "+(f+1)])};
    if(!g.noObj){
      for(let f=0;f<2;f++){for(const n of L.floors[f].stands)n.drawers.forEach((d,i)=>{if(!n.opened[i]&&HK[d[0]])add(d[0],n.x,n.y,f)});
        if(L.sc===0){const gr=L.floors[f].grid;for(let y=0;y<SZ;y++)for(let x=0;x<SZ;x++)if(gr[y][x]===8&&!L.pon.has(f+":"+x+":"+y))add("panel",x+.5,y+.5,f)}}
      if(L.sc===1)add("lift",L.lift[0],L.lift[1],0);else add("gate",L.gate_c[0],L.gate_c[1],0)}
    const cx=W/2,cy=H/2,rx=W*.3,ry=H*.3;
    out.forEach(([k,x,y,note],i)=>{const dx=x-p.x,dy=y-p.y,d=hyp(dx,dy),rel=Math.atan2(dy,dx)-p.angle,[nm,col]=HK[k],rr=1-(i%3)*.12,
        px=cx+Math.sin(rel)*rx*rr,py=cy-Math.cos(rel)*ry*rr;
      ctx.save();ctx.translate(px,py);ctx.rotate(rel);ctx.globalAlpha=.9;ctx.fillStyle=col;ctx.strokeStyle="#000";ctx.lineWidth=3;
      ctx.beginPath();ctx.moveTo(0,-15);ctx.lineTo(10,9);ctx.lineTo(0,3);ctx.lineTo(-10,9);ctx.closePath();ctx.stroke();ctx.fill();ctx.restore();
      T(nm+" "+Math.round(d)+"м"+(note?" "+note:""),F(13,1),px,py+24,col,1)})}

  const bar=d=>{const parts=[["DEV","#ffd23c"],...FLAGS.map(([k,n])=>[n,d[k]?"#6cff7a":"#5c5c5c"])];
    ctx.font=F(14,1);let w=10;parts.forEach(p=>w+=ctx.measureText(p[0]).width+10);
    ctx.fillStyle="rgba(0,0,0,.72)";ctx.fillRect(4,2,w,18);
    let x=10;parts.forEach(([s,c])=>{T(s,F(14,1),x,4,c);x+=ctx.measureText(s).width+10})};

  function minimap(g,d){const L=g.level,p=g.player,fl=p.floor,grid=L.floors[fl].grid;
    ctx.save();ctx.fillStyle="rgba(0,0,0,.75)";ctx.fillRect(MX-4,MY-20,MW+8,MW+24);
    for(let y=0;y<SZ;y++)for(let x=0;x<SZ;x++){const v=grid[y][x];ctx.fillStyle=TILE[v]||"#777";ctx.fillRect(MX+x*CELL,MY+y*CELL,CELL,CELL)}
    for(const n of L.floors[fl].stands){ctx.fillStyle=n.opened[0]&&n.opened[1]?"#5c5c5c":"#ffd23c";ctx.fillRect(MX+n.x*CELL-2,MY+n.y*CELL-2,4,4)}
    ctx.fillStyle="#ff4fd8";ctx.fillRect(MX+L.stairs.x*CELL-3,MY+L.stairs.y*CELL-3,6,6);
    let other=0;
    for(const m of g.monsters){if(m.floor!==fl){other++;continue}circ(MX+m.x*CELL,MY+m.y*CELL,3.5,MON_COL[m.type]||"#f33")}
    const px=MX+p.x*CELL,py=MY+p.y*CELL;
    ctx.strokeStyle="#fff";ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+Math.cos(p.angle)*8,py+Math.sin(p.angle)*8);ctx.stroke();
    circ(px,py,3,"#fff");
    if(d.pick){const c=cellAt([mx,my]);if(c){ctx.lineWidth=2;ctx.strokeStyle=free(g,c)?"#6cff7a":"#ff4040";ctx.strokeRect(MX+c[0]*CELL-1,MY+c[1]*CELL-1,CELL+2,CELL+2)}}
    ctx.restore();
    T("ЭТАЖ "+(fl+1)+(other?"  · монстров на др. этаже: "+other:""),F(12),MX,MY-16,"#c8c8c8");
    if(d.pick)T("клик / F8 — телепорт · Esc — отмена",F(12),MX,MY+MW+3,"#6cff7a")}

  cv.addEventListener("pointermove",e=>{[mx,my]=posOf(e)});

  return{
    state,f,
    spd:g=>f(g,"speed")?SPEED_K:1,
    air:g=>g.speedrun||f(g,"air"),
    vz:g=>f(g,"jump")?JUMP_VZ:BASE_VZ,
    oob:(x,y)=>x<.3||y<.3||x>SZ-.3||y>SZ-.3,
    picking:g=>ok(g)&&g.dbg.pick,
    selecting:g=>ok(g)&&!!g.dbg&&!!g.dbg.sel,
    key(e,g){
      if(TOUCH||(g&&g.mp))return false;
      if(!armed){if(!e.repeat)track(e.code);return false}
      if(!g)return false;
      const d=g.dbg,c=e.code;
      if(c==="F1"){e.preventDefault();if(e.repeat)return true;
        if(d.on){if(d.pick)endPick(g,true);g.dbg=state()}else d.on=true;return true}
      if(!d.on)return false;
      if(d.pick&&c==="Escape"){endPick(g,true);return true}
      if(d.sel){if(c==="Escape"||c==="KeyX"){d.sel=false;if(g&&["play","lift","final"].includes(g.mode))lock();return true}
        if(/^Digit[1-8]$/.test(c)){actJump(g,+c.slice(-1)-1);return true}
        if(c==="ArrowUp"||c==="KeyW"){d.selI=(d.selI+7)%8;return true}
        if(c==="ArrowDown"||c==="KeyS"){d.selI=(d.selI+1)%8;return true}
        if(c==="Enter"||c==="Space"){actJump(g,d.selI);return true}
        return true}
      if(!/^F([2-9]|10)$/.test(c))return false;
      e.preventDefault();if(e.repeat)return true;
      switch(c){
        case"F2":d.noclip=!d.noclip;break;
        case"F3":d.map=!d.map;if(!d.map&&d.pick)endPick(g,true);break;
        case"F4":d.god=!d.god;break;
        case"F5":d.air=!d.air;break;
        case"F6":d.speed=!d.speed;break;
        case"F7":d.jump=!d.jump;break;
        case"F8":f8(g);break
        case"F9":d.sel=!d.sel;d.selI=0;if(d.sel){d.hint=false;unlockMouse()}else if(g&&["play","lift","final"].includes(g.mode))lock();break
        case"F10":d.hint=!d.hint;break}
      return true},
    click(g,p){
      if(!ok(g)||!g.dbg.on)return false;
      if(g.dbg.sel){const x=W/2-230,y=H/2-160;for(let i=0;i<6;i++)if(inR(rect(x,y+66+i*48,460,40),p)){actJump(g,i);return true}return true}
      if(!g.dbg.pick)return false;
      const c=cellAt(p);
      if(!c){g.dbg.pick=false;return false}
      if(!free(g,c)){g.notify("DBG: клетка занята",1.2);return true}
      tp(g,c);endPick(g,true);return true},
    update(g,dt){
      if(!ok(g)){if(g.dbg&&g.dbg.on)g.dbg=state();return}
      const d=g.dbg;if(!d.on)return;const p=g.player;
      if(d.pick&&g.mode!=="play")d.pick=false;
      if(d.god){g.sane=1;p.trapped=0}
      if(d.speed){p.stamina=1;p.exhausted=false}},
    draw(g){if(!ok(g)||!g.dbg.on)return;if(g.dbg.hint&&g.mode==="play"&&!g.fin)hints(g);if(g.dbg.sel)actMenu(g);bar(g.dbg);if(g.dbg.map&&g.mode!=="spec")minimap(g,g.dbg)}
  }})();

function init(){for(let i=0;i<6;i++){const c=document.createElement("canvas");c.width=W/4;c.height=H/4;const g=c.getContext("2d"),d=g.createImageData(W/4,H/4),u=new Uint32Array(d.data.buffer);
    for(let k=0;k<u.length;k++){const v=Math.random()*64|0;u[k]=0xFF000000|(v<<16)|(v<<8)|v}g.putImageData(d,0,0);noise.push(c)}
  for(const[arr,fn]of[[noiseR,v=>[v*2.4,v*.1,v*.1]],[noiseB,v=>[v*3,v*2.5,v*1.8]]])for(let i=0;i<6;i++){const c=document.createElement("canvas");c.width=W/4;c.height=H/4;
    const g=c.getContext("2d"),d=g.createImageData(W/4,H/4),u=new Uint32Array(d.data.buffer);
    for(let k=0;k<u.length;k++){const[r,gg,b]=fn(Math.random()*64|0);u[k]=0xFF000000|(Math.min(255,b)<<16)|(Math.min(255,gg)<<8)|Math.min(255,r)}g.putImageData(d,0,0);arr.push(c)}
  scene="menu"}
let last=0;
function frame(now){requestAnimationFrame(frame);if(now-last<FPSMIN())return;const raw=(now-last)/1000,dt=Math.min(raw,.05);last=now;fpsTick(raw);fadeIn=Math.max(0,fadeIn-dt*2);
  if(scene==="load"){ctx.fillStyle="#000";ctx.fillRect(0,0,W,H);T(t("loading"),F(32),W/2,H/2,"#888",1);return}
  if(scene==="menu"||scene==="controls"||scene==="diff"||scene==="cond"){if(ac&&ac.state==="running"){if(SND.menu_music)loopSnd(CH.music,"menu_music",.7,.7);else if(scene==="menu"&&SND.lamp&&!CH.lamp.busy())CH.lamp.play(SND.lamp,1,.25,.25)}}else CH.music.stop();
  if(scene==="menu"){menuT+=dt;menuDt=dt;drawMenu()}
  else if(scene==="diff"){diffT+=dt;drawDiff()}
  else if(scene==="cond"){condT+=dt;drawCond()}
  else if(scene==="lore"){loreT+=dt;drawLore()}
  else if(scene==="controls"){ctlT+=dt;drawControls()}
  else{game.update(dt);game.mic_guard();if(game.exit){const wasMp=game.mp;game.stopLoops();CH.scream.stop();CH.final.stop();if(ac)ac.resume();unlockMouse();game=null;scene="menu";menuT=0;fadeIn=1;hideHud();if(wasMp&&window.NET)NET.leave()}else game.draw()}}
requestAnimationFrame(frame);
["jumpscare.png","jumpscare_boiled.png","jumpscare_locust.png","jumpscare_4.png"].forEach((f,t)=>{const im=new Image();JIMG[t]=im;im.onload=()=>buildJump(t,true);im.onerror=()=>buildJump(t,false);im.src=f});
const fl=Promise.all([document.fonts.load("26px MonoFont","Аб"),document.fonts.load("26px MonoFontBold","Аб")]).catch(()=>{});
Promise.race([fl,new Promise(r=>setTimeout(r,4000))]).then(()=>{for(let t=0;t<3;t++)if(!JUMPS[t])buildJump(t,false);init()});

const $el=id=>document.getElementById(id);let toastT=null,wired=false;
function showHud(g){const sp=!!(g&&g.speedrun),t=$el("wn-timer");if(t){t.style.display=sp?"block":"none";t.textContent="00:00.0"}
  for(const id of["btn-jump","btn-dash"]){const b=$el(id);if(b)b.style.display=sp&&TOUCH?"block":"none"}}
function hideHud(){for(const id of["wn-timer","btn-jump","btn-dash"]){const b=$el(id);if(b)b.style.display="none"}}
function dropGame(){MIC.stop();const mb=document.getElementById("wn-mic");if(mb)mb.remove();if(game){game.stopLoops();CH.scream.stop();CH.final.stop();unlockMouse();game=null}if(ac)ac.resume();hideHud();if(scene!=="load"){scene="menu";menuT=0;fadeIn=1}}
function wireButtons(){if(wired)return;wired=true;
  for(const[id,fn]of[["btn-jump","jump"],["btn-dash","dash"]]){const b=$el(id);
    if(b)b.addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();unlock();if(game)game[fn]()})}}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",wireButtons);else wireButtons();
window.WN={
  start(o){o=o||{};wireButtons();if(window.UI)UI.close();CH.lamp.stop();unlock();if(game)game.stopLoops();
    game=new Game({mp:true,seed:o.seed,diff:o.diff,speed:o.speed,cond:o.cond});scene="game";showHud(game);resize()},
  pickDiff(o){if(window.UI)UI.close();unlock();const dcb={pick:(d,s)=>openConditions({mp:true,pick:id=>o.pick(d,s,id),back:()=>openDiff(dcb)}),back:o.back};openDiff(dcb)},
  conds(){return condList(true)},
  event(ev){if(ev&&game&&game.mp)game.net_ev(ev)},
  backToLobby(){dropGame();if(window.UI)UI.open("lobby")},
  toMenu(){if(window.UI)UI.close();dropGame()},
  toast(msg){const e=$el("wn-toast");if(e){e.textContent=msg;e.style.display="block";clearTimeout(toastT);toastT=setTimeout(()=>{e.style.display="none"},3500)}else if(game)game.notify(msg,3.5)},
  lost(msg){WN.toast(msg);WN.toMenu()},
  scene(n){dropGame()},
  releaseKeys(){keys.clear();mouseDX=0;if(game)game.touch.reset()}
};

let fpsT=0,fpsC=0,fovApplied=SET.fov,setPrev=false,bindingEl=null;
function fpsTick(raw){if(!SET.showFps)return;fpsT+=raw;fpsC++;if(fpsT>=.5){const e=$el("wn-fps");if(e)e.textContent=Math.round(fpsC/fpsT)+" FPS";fpsT=0;fpsC=0}}
function updReload(){const b=$el("set-reload");if(b)b.style.display=SET.qual!==Q0?"block":"none"}
function applyAll(){
  if(ac){master.gain.value=SET.vol;sfxB.gain.value=SET.sfx;musB.gain.value=SET.mus}
  if(fovApplied!==SET.fov||!BGS){fovApplied=SET.fov;K=Math.tan(Math.PI*SET.fov/360);PROJ=RW/2/K;BGS=mkBGS()}
  const g=1/SET.bright;for(let i=0;i<256;i++)LUT[i]=255*Math.pow(i/255,g);
  const st=document.documentElement.style;st.setProperty("--hud-a",SET.btnA);st.setProperty("--hud-s",SET.btnS);
  const f=$el("wn-fps");if(f)f.style.display=SET.showFps?"block":"none";
  buildKeys();updReload()}
function commit(){applyAll();saveSet()}
const pc=v=>Math.round(v*100)+"%";
const SET_UI=[
  ["set.h.general",[
    ["L"],
    ["r","sens","set.sens",.2,3,.05,v=>v.toFixed(2)+"x"],
    ["r","vol","set.vol",0,1,.05,pc],
    ["r","sfx","set.sfx",0,1,.05,pc],
    ["r","mus","set.mus",0,1,.05,pc],
    ["s","qual","set.qual",[[0,"set.qual.0"],[1,"set.qual.1"],[2,"set.qual.2"]]],
    ["r","bright","set.bright",.6,2.2,.05,v=>v.toFixed(2)],
    ["r","fov","set.fov",60,90,1,v=>v+"°"],
    ["r","grain","set.grain",0,1.5,.05,pc],
    ["r","strobe","set.strobe",0,1,.05,pc],
    ["c","mono","set.mono"],
    ["c","ceil","set.ceil"],
    ["c","chat","set.chat"],
    ["c","noiseFx","set.noiseFx"],
    ["c","monSnd","set.monSnd"],
    ["c","hum","set.hum"]]],
  ["set.h.touch",[
    ["c","sprintHold","set.sprintHold"],
    ["r","btnS","set.btnS",.7,1.3,.05,pc],
    ["r","btnA","set.btnA",.3,1,.05,pc],
    ["c","joyFixed","set.joyFixed"],
    ["c","haptic","set.haptic"]]],
  ["set.h.pc",[
    ["c","invX","set.invX"],
    ["r","smooth","set.smooth",0,.9,.05,pc],
    ["c","sprintTog","set.sprintTog"],
    ["s","fps","set.fps",[[30,"30"],[60,"60"],[83,"set.fps.norm"],[0,"set.fps.off"]]],
    ["c","showFps","set.showFps"],
    ["k"]]]];
const KLAB={use:"kb.use",torch:"kb.torch",cracker:"kb.cracker",item:"kb.item",cycle:"kb.cycle",mark:"kb.mark",sprint:"kb.sprint"};
const KN={ShiftLeft:"Shift",ShiftRight:"key.shiftr",ControlLeft:"Ctrl",ControlRight:"key.ctrlr",AltLeft:"Alt",AltRight:"key.altr",CapsLock:"Caps Lock"};
const kname=c=>t(KN[c]||c.replace(/^(Key|Digit)/,""));
const RESV=/^(Escape|Space|Enter|NumpadEnter|Tab|Backspace|F\d+|KeyW|KeyA|KeyS|KeyD|Arrow\w+|Digit[1-5]|Numpad[1-4]|Meta\w*|ContextMenu)$/;
const SET_FB={"set.mono":"Чёрно-белый стиль","set.ceil":"Текстура потолка","set.chat":"Чат"};
const tf=k=>{let s;try{s=t(k)}catch(e){}return s&&s!==k?s:(SET_FB[k]||k)};
function mk(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function setBind(a,code){const cur=SET.keys[a]||DEFK[a];
  for(const o in DEFK)if(o!==a&&(SET.keys[o]||DEFK[o])===code)SET.keys[o]=cur;
  SET.keys[a]=code;for(const o in DEFK)if(SET.keys[o]===DEFK[o])delete SET.keys[o];commit()}
function keyRow(a){const row=mk("div","set-row set-chk"),b=mk("button","kbtn",kname(SET.keys[a]||DEFK[a]));b.type="button";
  b.onclick=()=>{if(bindingEl)return;bindingEl=b;b.textContent=t("key.press");
    const fin=()=>{removeEventListener("keydown",h,true);bindingEl=null;buildSet()};
    const h=e=>{e.preventDefault();e.stopPropagation();if(e.code==="Escape"){fin();return}
      if(RESV.test(e.code)){WN.toast(t("key.busy"));return}setBind(a,e.code);fin()};
    addEventListener("keydown",h,true)};
  row.append(mk("span","set-l",t(KLAB[a])),b);return row}
function langRow(){const row=mk("div","set-row"),lb=mk("span","set-l",t("lang.label")),sl=document.createElement("select");
  for(const l of LANG_LIST){const o=document.createElement("option");o.value=l;o.textContent=LANG_NAMES[l];sl.appendChild(o)}
  sl.value=getLang();sl.addEventListener("change",()=>setLang(sl.value));row.append(lb,sl);return row}
function buildSet(){const box=$el("set-body");if(!box)return;box.textContent="";
  for(const[title,rows]of SET_UI){box.appendChild(mk("div","set-h",t(title)));
    for(const r of rows){const ty=r[0];if(ty==="k"){for(const a in DEFK)box.appendChild(keyRow(a));continue}
      if(ty==="L"){box.appendChild(langRow());continue}
      const k=r[1],row=mk("div","set-row"),lb=mk("span","set-l",tf(r[2]));
      if(ty==="r"){const val=mk("span","set-v",r[6](SET[k])),inp=document.createElement("input");inp.type="range";inp.min=r[3];inp.max=r[4];inp.step=r[5];inp.value=SET[k];
        inp.addEventListener("input",()=>{SET[k]=+inp.value;val.textContent=r[6](SET[k]);commit()});row.append(lb,val,inp)}
      else if(ty==="c"){const inp=document.createElement("input");inp.type="checkbox";inp.checked=k==="chat"?!!(window.NET&&NET.chat&&NET.chat.enabled()):!!SET[k];
        inp.addEventListener("change",()=>{if(k==="chat"){if(window.NET&&NET.setChat)NET.setChat(inp.checked);return}SET[k]=inp.checked;commit()});row.classList.add("set-chk");row.append(lb,inp)}
      else{const sl=document.createElement("select");for(const[v,n]of r[3]){const o=document.createElement("option");o.value=v;o.textContent=t(n);sl.appendChild(o)}
        sl.value=String(SET[k]);sl.addEventListener("change",()=>{SET[k]=+sl.value;commit()});row.append(lb,sl)}
      box.appendChild(row)}}
  updReload()}
function openSet(){const s=$el("set");if(!s||s.style.display==="flex")return;
  if(scene==="game"&&game&&game.live)game.pause(true);
  setPrev=!!window.UIOPEN;window.UIOPEN=true;keys.clear();mouseDX=0;if(game&&game.touch)game.touch.reset();
  buildSet();s.style.display="flex"}
function closeSet(){const s=$el("set");if(!s)return;s.style.display="none";window.UIOPEN=setPrev;keys.clear()}
function wireSettings(){
  const gear=$el("btn-set");if(gear){gear.addEventListener("mousedown",e=>e.preventDefault());gear.addEventListener("pointerdown",e=>e.stopPropagation());
    gear.addEventListener("click",e=>{e.stopPropagation();openSet();gear.blur()})}
  $el("set-close").onclick=closeSet;
  $el("set-reload").onclick=()=>location.reload();
  $el("set-reset").onclick=()=>{Object.assign(SET,SET_DEF,{keys:{}});commit();buildSet()};
  addEventListener("keydown",e=>{if(e.code==="Escape"&&!bindingEl&&$el("set").style.display==="flex")closeSet()});
  applyAll()}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",wireSettings);else wireSettings();
addEventListener("langchange",()=>{buildSet()});

(()=>{const sel=document.getElementById("mp-skin"),cv=document.getElementById("skin-prev");if(!sel||!cv)return;
  const draw=()=>{const sp=SKINS[+sel.value]||SPR_PLY,g=cv.getContext("2d");cv.width=sp.w;cv.height=sp.h;const im=g.createImageData(sp.w,sp.h);
    for(let i=0;i<sp.w*sp.h;i++){im.data[i*4]=im.data[i*4+1]=im.data[i*4+2]=sp.gy[i];im.data[i*4+3]=sp.al[i]}g.putImageData(im,0,0)};
  try{sel.value=String(+localStorage.getItem("wn_skin")||0)}catch(e){}
  sel.addEventListener("change",()=>{try{localStorage.setItem("wn_skin",sel.value)}catch(e){}draw()});draw()})();
