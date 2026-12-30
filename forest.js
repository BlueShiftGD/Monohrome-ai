const FR={WOOD:5,LEAF:3,TRASH:3,PIT:[9.5,31.5],FIRE:[19.5,13.5],TENT:[15.5,12.5],DOOR:[20.5,21.5]};
const TOUCH_SUB=250;
const FR_SND=["f_collapse","f_wind","f_night","f_step","f_page","f_eat","f_stomach","f_wood","f_fire","f_crash","f_black_near","f_pole"];
const frRng=mulberry(77);

function frSprite(w,h,fn){const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d",{willReadFrequently:true});fn(g,w,h);
  const d=g.getImageData(0,0,w,h).data,gy=new Uint8Array(w*h),al=new Uint8Array(w*h);for(let i=0;i<w*h;i++){gy[i]=.299*d[i*4]+.587*d[i*4+1]+.114*d[i*4+2];al[i]=d[i*4+3]}
  const sp={w,h,gy,al},cc=chromaOf(d,w*h,true);if(cc){sp.cc=cc;HASCOL=true}return sp}
const frDot=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const frBox=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const frLine=(g,x1,y1,x2,y2,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()};

let FRA=null;
function frArt(){if(FRA)return FRA;CINE.art();
  const leaves=(g,cx,cy,rx,ry,n,cols)=>{for(let i=0;i<n;i++){const a=frRng()*7,q=Math.sqrt(frRng());frDot(g,cx+Math.cos(a)*rx*q,cy+Math.sin(a)*ry*q,3+frRng()*7,cols[(frRng()*cols.length)|0])}};
  const pine=frSprite(120,300,g=>{frBox(g,53,200,14,100,"#4a3426");for(let i=0;i<6;i++){const y=20+i*36,w=22+i*8;g.fillStyle=i%2?"#1f3a22":"#27462a";g.beginPath();g.moveTo(60,y-24);g.lineTo(60+w,y+46);g.lineTo(60-w,y+46);g.fill()}leaves(g,60,140,36,110,70,["#1b321e","#2e5031"])});
  const oak=frSprite(160,260,g=>{frBox(g,70,130,20,130,"#4d3828");frLine(g,80,170,40,110,"#4d3828",9);frLine(g,80,160,122,100,"#4d3828",9);leaves(g,80,85,70,75,260,["#2c4a26","#3a5c2e","#22381f"])});
  const apple=frSprite(160,240,g=>{frBox(g,70,120,20,120,"#5a4230");leaves(g,80,90,70,72,240,["#3c6030","#4b7438","#2f4c28"]);for(let i=0;i<10;i++)frDot(g,30+frRng()*100,50+frRng()*90,6,"#c0392b")});
  const bush=full=>frSprite(100,70,g=>{leaves(g,50,42,44,24,110,["#2f5228","#3d6631","#26421f"]);if(full)for(let i=0;i<14;i++)frDot(g,16+frRng()*68,22+frRng()*34,4,"#c4314b")});
  const applefall=frSprite(40,30,g=>{frDot(g,14,19,10,"#c0392b");frDot(g,28,21,8,"#d35400");frBox(g,13,6,3,6,"#4a3426")});
  const branches=frSprite(100,40,g=>{for(let i=0;i<9;i++){const x=10+frRng()*50,y=14+frRng()*22;frLine(g,x,y,x+20+frRng()*30,y+frRng()*14-7,i%2?"#8a6a48":"#6b4f36",4)}});
  const pile=frSprite(90,34,g=>leaves(g,45,24,40,9,90,["#a8862c","#8a6a24","#b5651d","#6f7d2a"]));
  const tent=frSprite(220,140,g=>{g.fillStyle="#6b6f4a";g.beginPath();g.moveTo(110,4);g.lineTo(216,138);g.lineTo(4,138);g.fill();g.fillStyle="#585c3c";g.beginPath();g.moveTo(110,4);g.lineTo(216,138);g.lineTo(150,138);g.fill();
    g.fillStyle="#14140e";g.beginPath();g.moveTo(110,42);g.lineTo(148,138);g.lineTo(72,138);g.fill();g.fillStyle="#7c8058";g.beginPath();g.moveTo(110,42);g.lineTo(96,138);g.lineTo(72,138);g.fill();frLine(g,110,4,110,42,"#3c3f28",3)});
  const firepit=(lit,k)=>frSprite(90,90,g=>{for(let i=0;i<9;i++)frDot(g,10+i*9,80+(i%2)*4,6,"#777");frLine(g,18,80,70,66,"#5b4030",7);frLine(g,72,80,22,66,"#4a3326",7);
    if(lit)for(const[c,s]of[["#c0461a",1],["#f08a1e",.68],["#ffe07a",.36]]){g.fillStyle=c;g.beginPath();g.moveTo(45-26*s,74);g.quadraticCurveTo(45-18*s,48,45+(k?7:-7)*s,74-70*s);g.quadraticCurveTo(45+22*s,52,45+26*s,74);g.fill()}});
  const pit=frSprite(120,40,g=>{g.fillStyle="#4a3828";g.beginPath();g.ellipse(60,26,56,13,0,0,7);g.fill();g.fillStyle="#110c08";g.beginPath();g.ellipse(52,26,36,8,0,0,7);g.fill();frLine(g,100,2,92,26,"#9a7a50",4);frBox(g,86,24,14,12,"#8d8d8d")});
  const cans=frSprite(60,40,g=>{for(const[x,c]of[[6,"#8c8c8c"],[24,"#7a6f5a"],[40,"#999"]]){frBox(g,x,14,14,24,c);frBox(g,x,20,14,8,"#8f3a2a");frBox(g,x,14,14,3,"#ccc")}frDot(g,31,12,4,"#5d7a2a")});
  const diary=frSprite(60,40,g=>{frBox(g,6,8,48,28,"#6a3b28");frBox(g,10,11,40,22,"#d8ccab");frLine(g,30,11,30,33,"#8a7a5a",2);for(let y=15;y<32;y+=5){frLine(g,13,y,27,y,"#6f6450",1);frLine(g,33,y,47,y,"#6f6450",1)}});
  const bag=frSprite(160,44,g=>{g.fillStyle="#35507a";g.beginPath();g.roundRect(6,8,148,32,14);g.fill();frBox(g,108,8,4,32,"#27395a");frDot(g,134,24,14,"#8a8f99")});
  const sack=frSprite(60,70,g=>{g.fillStyle="#8a7452";g.beginPath();g.moveTo(14,14);g.quadraticCurveTo(-4,66,30,68);g.quadraticCurveTo(64,66,46,14);g.fill();frBox(g,18,8,24,8,"#5c4a30")});
  const lamp=frSprite(30,60,g=>{frBox(g,8,20,14,26,"#c9b46a");frBox(g,6,14,18,8,"#555");frBox(g,6,46,18,8,"#555");frLine(g,15,0,15,14,"#444",2)});
  const pipe=frSprite(200,44,g=>{frBox(g,0,12,200,20,"#4d4943");frBox(g,0,15,200,4,"#7d776d");for(const x of[10,96,182])frBox(g,x,8,10,28,"#2f2c28")});
  const rubble=frSprite(140,80,g=>{for(let i=0;i<34;i++){const x=10+frRng()*120,y=44+frRng()*32,s=5+frRng()*10;g.fillStyle=["#46413a","#302d29","#575149"][i%3];g.beginPath();g.moveTo(x-s,y+s*.5);g.lineTo(x,y-s);g.lineTo(x+s,y+s*.4);g.fill()}frLine(g,10,70,120,20,"#3d3933",7)});
  const pylon=a=>frSprite(320,320,g=>{g.translate(160,312);g.rotate(a);g.strokeStyle="#9aa0a6";g.lineWidth=5;g.beginPath();g.moveTo(-34,0);g.lineTo(-9,-290);g.lineTo(9,-290);g.lineTo(34,0);g.stroke();
    g.lineWidth=2.5;for(let i=0;i<8;i++){const y=-i*36,w=34-i*3.1;g.beginPath();g.moveTo(-w,y);g.lineTo(w-3.1,y-36);g.moveTo(w,y);g.lineTo(-w+3.1,y-36);g.stroke()}frBox(g,-60,-270,120,6,"#9aa0a6");frBox(g,-44,-232,88,5,"#9aa0a6");for(const x of[-56,56])frDot(g,x,-260,5,"#cfd6dd")});
  const spark=frSprite(100,100,g=>{for(let i=0;i<14;i++){const a=frRng()*7;frLine(g,50,50,50+Math.cos(a)*(20+frRng()*30),50+Math.sin(a)*(20+frRng()*30),i%2?"#cfe8ff":"#fff",3)}frDot(g,50,50,10,"#fff")});
  const D=(k,wu,hu,sp)=>{DECAL[k]=[wu,hu,sp]};
  D("fr_pine",1,2.5,pine);D("fr_oak",1.35,2.2,oak);D("fr_apple",1.35,2,apple);D("fr_bush",.8,.56,bush(true));D("fr_bush0",.8,.56,bush(false));D("fr_applefall",.3,.22,applefall);D("fr_branch",.8,.3,branches);D("fr_leaf",.75,.28,pile);
  D("fr_tent",2,1.27,tent);D("fr_fire0",.8,.8,firepit(false));D("fr_fire1",.8,.8,firepit(true,0));D("fr_fire2",.8,.8,firepit(true,1));D("fr_pit",1.3,.42,pit);D("fr_cans",.4,.27,cans);D("fr_diary",.34,.22,diary);D("fr_bag",1.2,.33,bag);D("fr_sack",.34,.4,sack);D("fr_lamp",.14,.28,lamp);
  D("fr_pipe",1.2,.24,pipe);D("fr_rubble",.9,.5,rubble);D("fr_pyl0",3.2,3.2,pylon(0));D("fr_pyl1",3.2,3.2,pylon(-.45));D("fr_pyl2",3.2,3.2,pylon(-.95));D("fr_pyl3",3.2,3.2,pylon(-1.42));D("fr_spark",.9,.9,spark);
  DECAL.fr_black=[SPR_MON.wu*1.15,SPR_MON.hu*1.15,SPR_MON];

  const ground=new Uint8Array(65536),gkind=new Uint8Array(65536);
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){const i=y*256+x,n=Math.sin(x*.049+Math.sin(y*.098)*2)+Math.sin(y*.074+Math.sin(x*.025)*3);gkind[i]=n>.75?1:0;ground[i]=(gkind[i]?82:70)+frRng()*46+(frRng()<.025?50:0)}
  const trees=new Uint8Array(128*256),ta=new Uint8Array(128*256);
  {const s=frSprite(128,256,g=>{for(let i=0;i<9;i++){const x=i*16+frRng()*8,t=frRng()*50,w=16+frRng()*12;g.fillStyle=["#1a2e1c","#213a24","#142416"][i%3];for(let k=0;k<6;k++){const y=t+k*26;g.beginPath();g.moveTo(x,y);g.lineTo(x+w+k*3,y+52);g.lineTo(x-w-k*3,y+52);g.fill()}}
      frBox(g,0,170,128,86,"#101c10");for(let i=0;i<8;i++)frBox(g,i*17+frRng()*6,150,4+frRng()*5,106,i%2?"#2c2118":"#3a2c20");for(let i=0;i<160;i++)frDot(g,frRng()*128,200+frRng()*56,2+frRng()*5,i%2?"#1c331a":"#273f20")});
    for(let i=0;i<trees.length;i++){trees[i]=s.gy[i];ta[i]=s.al[i]}}
  const mount=a=>{const d=Math.abs(angD(a,-Math.PI/2));return d<1.25?(1-d/1.25)*.62+Math.sin(a*11)*.028+Math.sin(a*29)*.014:0};
  const ridge=a=>.075+Math.sin(a*23)*.018+Math.sin(a*61)*.016+Math.sin(a*7)*.02;

  const tint=(j,cc,r,g,b)=>{if(cc){chR[j]=r;chG[j]=g;chB[j]=b}};
  const flats=(gm,o)=>{const{hor,cx,cy,dx_,dy_,plx,ply,pz,cc}=o,L=gm.level,p=gm.player;
    if(L.tent||L.corr){const amb=L.amb;for(let y=0;y<RH;y++){const dy=y-hor,d=dy?PROJ*(dy>0?.5+pz:.5-pz)/Math.abs(dy):99;
        for(let c=0;c<RW;c++){const cm=2*c/RW-1,wx=cx+(dx_+plx*cm)*d,wy=cy+(dy_+ply*cm)*d,j=y*RW+c;let v=0;
          if(d<20){const f=Math.max(0,1-d/14);
            if(L.corr){v=(dy>0?((Math.floor(wx*4)+Math.floor(wy*4))&1?84:66):40)*f*amb;if(wx>30)v+=Math.max(0,(wx-30)*26)*f;tint(j,cc,.95,.97,1.05)}
            else{v=(dy>0?70+ground[((wy*96)&255)*256+((wx*96)&255)]*.3:96)*(amb*(.55+.45*f));tint(j,cc,1.08,1,.78)}}
          buf[j]=Math.min(255,v)}}return}
    const night=L.night,amb=L.amb,fire=gm.fr.lit?FR.FIRE:null,flick=.9+.1*Math.sin(gm.t*13),skyB=night?14:L.dusk>.5?86:150;
    for(let c=0;c<RW;c++){const cm=2*c/RW-1,rx=dx_+plx*cm,ry=dy_+ply*cm,a=Math.atan2(ry,rx),mh=mount(a)*RH,th=ridge(a)*RH;
      for(let y=0;y<Math.min(RH,hor+1);y++){const j=y*RW+c,up=hor-y;
        if(up<th){buf[j]=night?5:26;tint(j,cc,.8,1.1,.85)}else if(up<mh){buf[j]=(night?11:L.dusk>.5?52:82)+((c*7+y*13)%9);tint(j,cc,.95,.98,1.08)}
        else{let v=skyB+(y/RH)*(night?8:70);if(night&&((((a*260)|0)*131+((y*1)|0)*977)%1511)===0)v=170;buf[j]=Math.min(255,v);if(night)tint(j,cc,.7,.85,1.5);else if(L.dusk>.5)tint(j,cc,1.35,.95,.75);else tint(j,cc,.88,.98,1.16)}}
      for(let y=Math.max(0,hor+1);y<RH;y++){const d=PROJ*(.5+pz)/(y-hor),wx=cx+rx*d,wy=cy+ry*d,ti=((wy*96)&255)*256+((wx*96)&255),j=y*RW+c;
        let l=amb*cl(1.15-d/22,.15,1),warm=0;
        if(p.torch){const sy=(y-hor)/(RH*.62),k=1-(cm*cm*.81+sy*sy*.5);if(k>0)l=Math.max(l,Math.max(0,1-d/10)*Math.min(1,k*1.8))}
        if(fire){const q=1-((wx-fire[0])*(wx-fire[0])+(wy-fire[1])*(wy-fire[1]))/16;if(q>0){warm=q*flick*(night||L.dusk>.4?1:.4);l+=warm*.7}}
        buf[j]=Math.min(255,ground[ti]*l);
        if(warm>.05)tint(j,cc,1+warm*.55,1,1-warm*.4);else if(gkind[ti])tint(j,cc,1.12,1,.72);else tint(j,cc,.84,1.1,.7)}}};

  const column=(gm,c,o)=>{const{t,wx,side,mx,my,rdx,rdy,h,top,cc,perp}=o,L=gm.level,p=gm.player,a=Math.max(0,top),z=Math.min(RH,top+h);
    const torch=p.torch?Math.max(0,1-perp/10)*Math.max(0,1-Math.pow((2*c/RW-1)*.9,2)):0,l=Math.max(L.amb*cl(1.15-perp/22,.15,1),torch)*(side?.82:1);
    if(L.tent){const flap=t===3,ang=Math.atan2(rdy,rdx),sh=gm.fr.shadow;let u=-1,lift=0;
      if(sh&&!flap){const d=angD(ang,sh.a);u=d/sh.w+.5;lift=sh.bob}
      for(let y=a;y<z;y++){const v=(y-top)/h,j=y*RW+c;let q=(flap?70:128)+Math.sin((wx+mx+my)*26)*7+Math.sin((v*9+wx*3))*5-v*30;
        if(flap&&Math.abs(wx-.5)<.02+v*.12)q=12;if(Math.abs(wx-.5)>.485)q*=.55;if(v<.04||v>.96)q*=.5;
        q*=l+(L.night?.12:0);
        if(u>=0&&u<1){const vv=v*1.05-.06+lift;if(vv>=0&&vv<1&&SPR_MON.al[((vv*SPR_MON.h)|0)*SPR_MON.w+((u*SPR_MON.w)|0)]>80)q*=.22}
        buf[j]=Math.min(255,q);tint(j,cc,.98,1.04,.76)}return}
    if(L.corr){const light=t===9;for(let y=a;y<z;y++){const v=(y-top)/h,j=y*RW+c,along=(side?mx:my)+wx;let q;
        if(light){q=255;tint(j,cc,1.03,1,.94)}
        else{q=(58+((Math.floor(v*3)+Math.floor(along*2))&1)*12);if((along*2)%1<.06||(v*3)%1<.04)q=26;else if(((along*2)%1<.14||(along*2)%1>.92)&&(v*3)%1<.14)q=130;if(v>.16&&v<.22)q=v<.18?126:70;
          q*=cl(1.1-perp/13,0,1)*L.amb*(side?.8:1);const gl=cl((mx+wx-26)/9,0,1);q+=gl*gl*190*(side?.8:1);tint(j,cc,1,.95,.9)}
        buf[j]=Math.min(255,q)}return}
    if(t===4){const hatch=mx===20&&my===7;for(let y=a;y<z;y++){const v=(y-top)/h,j=y*RW+c,along=mx+wx;let q=92+Math.sin(along*7+Math.sin(v*13)*2)*16+Math.sin(v*31+along*3)*10-v*18;
        if(hatch&&v>.62&&Math.abs(wx-.5)<.36){q=Math.abs(wx-.5)>.3||v<.66?120:34;if(v>.66&&((wx*9+v*7)%1)<.3)q=64}
        buf[j]=Math.min(255,q*l);tint(j,cc,1.02,.98,.94)}return}
    const tu=(((wx+mx*.37+my*.61)*128)|0)&127;
    for(let y=a;y<z;y++){const i=(((y-top)*256/h)|0)*128+tu;if(!ta[i])continue;const j=y*RW+c;buf[j]=Math.min(255,trees[i]*l*1.7);tint(j,cc,.86,1.1,.82)}};
  return FRA={flats,column}}

function frLevel(kind,D){const S=SZ,g=Array.from({length:S},()=>Array(S).fill(1)),Lf=Object.create(Level.prototype),open=(x0,y0,x1,y1)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)g[y][x]=0};
  let start,angle,hgt=1;
  if(kind==="corr"){open(2,19,34,21);for(let y=19;y<=21;y++)g[y][35]=9;start=[6,20.5];angle=0;hgt=1.15}
  else if(kind==="tent"){open(18,18,22,21);g[22][20]=3;start=[20.5,21.4];angle=-Math.PI/2;hgt=1.15}
  else{open(6,8,34,34);for(let x=6;x<=34;x++)g[7][x]=4;start=[20.5,9.5];angle=Math.PI/2;hgt=2.4}
  Object.assign(Lf,{forest:true,[kind]:true,D:D||DIFF.hard,CD:{},mp:false,size:S,gate_floor:0,wedge:new Set(),smokes:[],start,start_angle:angle,gate_c:[-99,-99],hgt,far:30,vis:24,jerk:0,amb:1,night:false,dusk:0,
    stairs:{x:-60,y:-60},stairs_exit:[[-60,-60,0],[-60,-60,0]],lift:[-99,-99],pon:new Set(),easter:null,code:"0000",sc:0,cells:[],cable:new Set(),items:[],debris:[],
    floors:[{grid:g,stands:[],lamps:[],haz:[]},{grid:g.map(r=>r.slice()),stands:[],lamps:[],haz:[]}],doors:[[],[]]});
  return Lf}
function frWoods(D){const L=frLevel("woods",D),r=mulberry(4127),add=(k,x,y,more)=>{const o={k,x,y,...more};L.items.push(o);return o},block=o=>{L.debris.push({x:o.x,y:o.y,block:true});return o};
  block(add("fr_tent",...FR.TENT,{id:"tent"}));add("fr_fire0",...FR.FIRE,{id:"fire"});L.debris.push({x:FR.FIRE[0],y:FR.FIRE[1],block:true});add("fr_pit",...FR.PIT,{id:"pit"});
  block(add("fr_apple",28.5,26.5));for(const[x,y]of[[27.7,25.6],[29.4,25.9]])add("fr_applefall",x,y,{id:"apple"});
  for(const[x,y]of[[10.5,18.5],[30.5,13.5],[23.5,30.5],[13.5,27.5]])add("fr_bush",x,y,{id:"berry"});
  for(const[x,y]of[[12.5,15.5],[23.5,18.5],[9.5,23.5],[27.5,17.5],[18.5,24.5],[32.5,30.5],[16.5,31.5]])add("fr_branch",x,y,{id:"wood"});
  for(const[x,y]of[[24.5,11.5],[11.5,12.5],[31.5,21.5],[21.5,28.5]])add("fr_leaf",x,y,{id:"leaf"});
  const keep=L.items.map(o=>[o.x,o.y]).concat([[20.5,9.5]]),trees=[];
  for(let n=0;n<2600&&trees.length<120;n++){const x=6.6+r()*27.8,y=8.6+r()*25.8;
    if(hyp(x-18,y-12.5)<6||keep.some(([a,b])=>hyp(x-a,y-b)<1.9)||trees.some(([a,b])=>hyp(x-a,y-b)<1.75))continue;trees.push([x,y]);block(add(r()<.6?"fr_pine":"fr_oak",x,y))}
  return L}
function frTent(D){const L=frLevel("tent",D),add=(k,x,y,id,more)=>L.items.push({k,x,y,id,...more});
  add("fr_bag",19,18.45,"bag");add("fr_diary",21.3,18.45,"diary");add("fr_cans",22.5,19.6,"food");add("fr_lamp",22.5,18.5,"lamp",{z:.45});
  add("fr_sack",18.45,19.4,"sack",{i:0});add("fr_sack",18.45,20.8,"sack",{i:1});add("fr_sack",22.55,20.9,"sack",{i:2});
  return L}

const FOREST={
  loops:{},
  sfx(n,v,pan){if(!ac||ac.state!=="running"||!SND[n]||!(v>.01))return null;return playPan(SND[n],Math.min(1.5,v),pan||0)},
  loop(n,v){let o=this.loops[n];if(!o){if(!(v>.01)||!ac||ac.state!=="running"||!SND[n])return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=SND[n];s.loop=true;g.gain.value=0;s.connect(g);g.connect(sfxB);s.start();o=this.loops[n]={s,g}}
    o.g.gain.setTargetAtTime(v,ac.currentTime,.3)},
  quiet(){for(const k in this.loops){try{this.loops[k].s.stop();this.loops[k].g.disconnect()}catch(e){}delete this.loops[k]}},
  say(g,...keys){const q=g.fr.lines;for(const k of keys)q.push({k,t:Math.max(2.6,t(k).length*.065)})},
  held(g){return PIPES.held(g)},

  begin(g){frArt();g.stopLoops();CH.final.stop();stopSiren();this.quiet();g.fin=null;g.lift=null;g.touch.fin=false;g.touch.lift=false;
    g.monsters=[];g.drops=[];g.wires=[];g.marks=[];g.glows=[];g.fx=[];g.ghost=null;g.raid=null;g.siren_on=false;g.lift_on=false;g.lift_ready=false;g.winTxt=null;g.strobe=0;g.flash_t=0;g.sane=1;g.light=1;g.fstate="normal";g.inv={};g.slots=[];
    g.fr={phase:"intro",hunger:.2,wood:0,leaf:0,lit:false,ate:false,time:0,lines:[],page:0,read:false,knife:false,elec:false,trash:0,carry:false,shadow:null,black:null,cine:null,step:0,end:0,white:0,
      woods:frWoods(g.D),tent:frTent(g.D),corr:null,knifeAt:1+(Math.random()*2|0)};
    g.setStage("forest");this.intro(g)},
  enter(g,L,x,y,a){g.level=L;g.reset_player(true);Object.assign(g.player,{x,y,angle:a,cam:[x,y]});g.interact=null;g.hold=0;g.fade=1},
  toTent(g){const f=g.fr;this.enter(g,f.tent,20.5,21,-Math.PI/2);g.mode="play"},
  toWoods(g,x,y,a){this.enter(g,g.fr.woods,x,y,a);g.mode="play"},

  intro(g){const f=g.fr,L=f.corr=frLevel("corr",g.D);this.enter(g,L,6,20.5,0);g.mode="cine";g.player.torch=false;
    f.cine={id:"intro",t:0,fell:false,mons:[{k:"boil",x:3.2,y:19.8},{k:"m4",x:2.4,y:20.6},{k:"locust",x:3,y:21.3}],junk:[]}},
  morning(g){const f=g.fr,L=f.woods;f.lines=[];f.phase="morning";f.time=0;L.night=false;L.amb=1;L.dusk=0;f.lit=false;f.shadow=null;f.tent.night=false;
    L.items=L.items.filter(o=>!["fr_black","fr_spark"].includes(o.k)&&o.id!=="pyl");const P=L.items.find(o=>o.id==="pylfall");if(P)P.k="fr_pyl3";
    if(f.ate){for(const[x,y]of[[17.5,14.8],[14.5,14.5],[21.5,11.2]])L.items.push({k:"fr_cans",x,y,id:"trash"});this.say(g,"fr.l.morning.ate")}
    else this.say(g,"fr.l.morning.clean");
    this.toTent(g)},
  night(g){const f=g.fr;f.lines=[];f.phase="night";f.lit=false;f.woods.night=true;f.woods.amb=.2;f.woods.dusk=1;f.tent.night=true;f.shadow={a:-1.2,w:.55,bob:0,dir:.55,t:0};
    const fire=f.woods.items.find(o=>o.id==="fire");fire.k="fr_fire0";this.toTent(g);g.player.angle=-Math.PI/2;this.sfx("f_crash",1);g.level.jerk=1;vib([200,80,200]);this.say(g,"fr.l.night1","fr.l.night2","fr.l.night3")},
  pylon(g){const f=g.fr,L=f.woods;f.shadow=null;this.enter(g,L,16.2,13.9,0);const p=g.player;p.angle=Math.atan2(2.4,4.2);p.torch=true;p.charge=1;g.mode="cine";f.lines=[];
    const black={k:"fr_black",x:20.4,y:16.3},pyl={k:"fr_pyl0",x:21.3,y:16.9,id:"pylfall"};L.items.push(pyl,black);f.cine={id:"pylon",t:0,black,pyl,hit:false}},

  update(g,dt){const f=g.fr,c=f.cine,L=g.level,p=g.player;c.t+=dt;g.fade=Math.max(0,g.fade-dt*1.5);L.jerk=Math.max(0,L.jerk-dt);p.cam=[p.x,p.y];
    if(c.id==="intro"){const T0=c.t,turn=(a,b)=>cl((T0-a)/.35,0,1)*cl((b-T0)/.35,0,1);L.amb=.75+(Math.sin(T0*19)>.6?.25:0);
      const look=Math.max(turn(2,3.4),turn(5,8.6));p.angle=look*Math.PI;
      const run=T0<5?2.7:T0<8.8?0:T0<13?3.4:0;p.x=Math.min(34,p.x+run*dt);
      if(run){const was=f.step;f.step+=dt*run;p.bob_t+=dt*11;if(Math.floor(was/1.2)!==Math.floor(f.step/1.2))this.sfx("f_step",.7)}
      for(const m of c.mons){const lim=c.fell?15.9:p.x-2.6;m.x=Math.min(lim,m.x+(c.fell?1.8:2.75)*dt)}
      if(!c.fell&&T0>5.6){c.fell=true;this.sfx("f_collapse",1.2);vib([300,100,300,100,200]);
        for(let i=0;i<13;i++)c.junk.push({k:["fr_pipe","fr_pipe","fr_rubble","fr_rubble","bed","wr_box","wr_stand"][i%7],x:16.6+(i%4)*.35+Math.random()*.2,y:19.25+(i%5)*.62,z:.8+i*.09,vz:0,low:(i%3)*.14})}
      let falling=false;for(const o of c.junk){if(o.z>o.low){o.vz-=4.5*dt;o.z=Math.max(o.low,o.z+o.vz*dt);if(o.z>o.low)falling=true}}
      if(falling&&c.fell)L.jerk=.5;
      f.white=cl((T0-11.2)/1.6,0,1);
      L.items=c.mons.map(m=>({k:m.k==="m4"?"m4_"+(Math.floor(T0*8)%4):m.k,x:m.x,y:m.y})).concat(c.junk);
      if(T0>13.4)this.wake(g)}
    else if(c.id==="pylon"){const T0=c.t,B=c.black,P=c.pyl;
      this.loop("f_night",.6);
      if(T0>1.2&&!c.creak){c.creak=true;this.sfx("f_pole",1.2)}
      if(T0>1.2)P.k="fr_pyl"+Math.min(3,Math.floor((T0-1.2)/.32));
      if(T0>2.2&&!c.hit){c.hit=true;g.flash_t=.5;L.jerk=1.3;vib([400,100,400]);this.say(g,"fr.l.pylon1");c.spk=[0,1,2].map(()=>{const o={k:"fr_spark",x:B.x,y:B.y,z:.2,id:"pyl"};L.items.push(o);return o})}
      if(c.hit&&T0<4.4){for(const s of c.spk){s.x=B.x+(Math.random()-.5)*.8;s.y=B.y+(Math.random()-.5)*.8;s.z=Math.random()*.7}B.x=20.4+(Math.random()-.5)*.16;if(Math.random()<dt*7)g.flash_t=.16}
      if(T0>=4.4){if(c.spk){L.items=L.items.filter(o=>o.id!=="pyl");c.spk=null;this.say(g,"fr.l.pylon2")}B.x+=3.6*dt;B.y+=4.2*dt}
      g.flash_t=Math.max(0,g.flash_t-dt);
      if(T0>8.2){f.elec=true;f.cine=null;this.morning(g)}}},
  wake(g){const f=g.fr;f.cine=null;f.white=1.2;f.phase="day";f.step=0;this.toWoods(g,20.5,9.5,Math.PI/2);g.fade=0;g.grab(true);this.say(g,"fr.l.wake1","fr.l.wake2")},
  skip(g){const c=g.fr.cine;if(!c||c.t<.6)return;if(c.id==="intro"){g.fr.lines=[];this.wake(g)}else{g.fr.elec=true;g.fr.cine=null;this.morning(g)}},

  light(g){g.light=1;g.fstate="normal";return true},
  onUpdate(g,dt){const f=g.fr,p=g.player;if(!f)return;
    if(f.lines.length&&g.mode!=="note"){f.lines[0].t-=dt;if(f.lines[0].t<=0)f.lines.shift()}
    f.white=Math.max(0,f.white-(g.mode==="play"?dt*.6:0));
    if(g.mode==="cine"){if(f.cine)this.update(g,dt);return}
    if(g.mode!=="play")return;
    const L=g.level,W=f.woods,out=L===W;L.jerk=Math.max(0,L.jerk-dt);
    if(f.page){const n=f.page;f.page=n<3?n+1:0;g.readNote("fr.diary"+n);this.sfx("f_page",1);if(n===3){f.read=true;this.say(g,"fr.l.diary")}return}
    if(f.phase==="day"){f.time+=dt;f.hunger=Math.max(.05,f.hunger-dt*.0004);W.dusk=cl((f.time-150)/120,0,1);W.amb=1-.45*W.dusk;if(f.lit)W.amb=Math.max(.45,W.amb-.1)}
    f.tent.amb=f.tent.night?.34:1-.3*W.dusk;
    if(p.moving&&!p.hidden){f.step+=dt*(p.sprinting?1.7:1);if(f.step>.46){f.step=0;this.sfx("f_step",p.sprinting?.8:.5)}}
    if(p.torch){p.charge=Math.max(0,p.charge-dt/600);if(p.charge<=0)p.torch=false}
    const night=f.phase==="night";
    this.loop("f_wind",night?0:out?.55:.25);this.loop("f_night",night?(out?.7:.55):0);
    this.loop("f_fire",f.lit?(out?cl(1-hyp(p.x-FR.FIRE[0],p.y-FR.FIRE[1])/9,0,1):0):0);
    if(f.lit){const o=W.items.find(o=>o.id==="fire");o.k=Math.floor(g.t*7)%2?"fr_fire1":"fr_fire2"}
    if(f.stomach>0){f.stomach-=dt;if(f.stomach<=0){this.sfx("f_stomach",1);this.say(g,"fr.l.stomach")}}
    if(night&&f.shadow){const s=f.shadow;s.t+=dt;s.a+=s.dir*dt*(Math.sin(s.t*.9)>-.6?1:0);s.bob=Math.abs(Math.sin(s.t*3.2))*.035;if(s.a>.9)s.dir=-Math.abs(s.dir);if(s.a<-4)s.dir=Math.abs(s.dir);s.w=.5+Math.sin(s.t*.37)*.12;
      s.snd=(s.snd||1.5)-dt;if(s.snd<=0){s.snd=6+Math.random()*3;this.sfx("f_black_near",.9,Math.sin(s.a-p.angle))}}
    if(f.end>0){f.end-=dt;if(f.end<=0){this.quiet();g.winTxt=t("fr.tbc");g.win_end()}return}
    const it=g.interact,A=it&&it.o;
    if(it&&it.hold&&this.held(g)){g.hold+=dt*2/it.hold;if(g.hold>=2){g.hold=0;this.done(g,it.k,A)}}else g.hold=0},

  list(g){const f=g.fr,out=g.level===f.woods,day=f.phase==="day",night=f.phase==="night",mor=f.phase==="morning",res=[];
    const add=(o,k,hold,r)=>res.push({o,k,hold,r:r||1.5,tip:k});
    for(const o of g.level.items){const id=o.id;if(!id)continue;
      if(out){if(id==="tent")add(o,"fr.tip.tent",0,2.1);
        else if(id==="fire"&&day&&!f.lit)add(o,"fr.tip.fire",2);
        else if(id==="wood"&&day)add(o,"fr.tip.wood",.7);else if(id==="leaf"&&day)add(o,"fr.tip.leaf",.7);
        else if(id==="berry"&&o.k==="fr_bush"&&day)add(o,"fr.tip.berry",1);else if(id==="apple"&&day)add(o,"fr.tip.apple",.6);
        else if(id==="trash"&&mor)add(o,"fr.tip.trash",.6);else if(id==="pit"&&mor&&(f.carry||(f.ate&&f.trash>=FR.TRASH)))add(o,"fr.tip.pit",2.5,1.9)}
      else{if(id==="diary"&&!night)add(o,"fr.tip.diary",0);else if(id==="food"&&day)add(o,"fr.tip.spoiled",1.2);else if(id==="food"&&mor&&!f.ate&&!f.carry)add(o,"fr.tip.take",1);
        else if(id==="bag"&&day)add(o,"fr.tip.sleep",1.2);else if(id==="sack"&&night&&!o.done)add(o,"fr.tip.search",1.4)}}
    return res},
  bkLook(g){const p=g.player;let best=null,bd=9;
    for(const it of this.list(g)){const dx=it.o.x-p.x,dy=it.o.y-p.y,d=hyp(dx,dy);if(d>it.r)continue;const a=Math.abs(angD(Math.atan2(dy,dx),p.angle));if(a>.85&&d>.6)continue;if(d+a<bd){bd=d+a;best=it}}
    if(best)return best;
    if(g.level.tent){const[dist,v]=g.cast(p.x,p.y,Math.cos(p.angle),Math.sin(p.angle));if(v===3&&dist<1.3&&g.fr.phase!=="night")return{k:"fr.tip.out",tip:"fr.tip.out"}}
    return null},
  bkUse(g,it){const f=g.fr;
    if(it.hold)return true;
    if(it.k==="fr.tip.tent")this.toTent(g);
    else if(it.k==="fr.tip.out")this.toWoods(g,FR.TENT[0],FR.TENT[1]+1.4,Math.PI/2);
    else if(it.k==="fr.tip.diary")f.page=1;
    return true},
  done(g,k,o){const f=g.fr,W=f.woods,drop=()=>{g.level.items=g.level.items.filter(x=>x!==o);g.interact=null};
    const eat=(n,line)=>{f.hunger=Math.min(1,f.hunger+n);this.sfx("f_eat",1);this.say(g,line)};
    if(k==="fr.tip.wood"){f.wood++;this.sfx("f_wood",1);drop()}
    else if(k==="fr.tip.leaf"){f.leaf++;this.sfx("f_wood",.6);drop()}
    else if(k==="fr.tip.berry"){o.k="fr_bush0";g.interact=null;eat(.1,"fr.l.berry")}
    else if(k==="fr.tip.apple"){drop();eat(.15,"fr.l.apple")}
    else if(k==="fr.tip.spoiled"){drop();f.ate=true;f.stomach=14;eat(.65,"fr.l.spoiled")}
    else if(k==="fr.tip.fire"){if(f.wood<FR.WOOD||f.leaf<FR.LEAF){this.say(g,"fr.l.nowood");g.interact=null}else{f.lit=true;this.sfx("f_wood",1);this.say(g,"fr.l.fire")}}
    else if(k==="fr.tip.sleep"){if(!f.lit)this.say(g,"fr.l.nofire");else if(f.hunger<.5)this.say(g,"fr.l.hungry");else this.night(g);g.interact=null}
    else if(k==="fr.tip.search"){o.done=true;g.interact=null;const n=f.tent.items.filter(x=>x.done).length;this.sfx("f_wood",.7);
      if(n>f.knifeAt){f.knife=true;this.say(g,"fr.l.knife");this.pylon(g)}else this.say(g,"fr.l.empty")}
    else if(k==="fr.tip.trash"){f.trash++;this.sfx("f_wood",.6);drop()}
    else if(k==="fr.tip.take"){drop();f.carry=true;this.say(g,"fr.l.take")}
    else if(k==="fr.tip.pit"){f.carry=false;f.phase="done";g.interact=null;this.sfx("f_wood",1);this.say(g,"fr.l.done1","fr.l.done2");f.end=8}},
  checkWin(){return false},
  onPlayerHit(){return false},

  objectives(g){const f=g.fr,o=[];
    if(f.phase==="day"){if(f.hunger<.5)o.push(t("fr.obj.eat"));if(!f.lit){if(f.wood<FR.WOOD)o.push(t("fr.obj.wood",{n:f.wood}));if(f.leaf<FR.LEAF)o.push(t("fr.obj.leaf",{n:f.leaf}));if(f.wood>=FR.WOOD&&f.leaf>=FR.LEAF)o.push(t("fr.obj.fire"))}
      if(f.lit&&f.hunger>=.5)o.push(t("fr.obj.sleep"));if(!f.read)o.push(t("fr.obj.tent"))}
    else if(f.phase==="night")o.push(t("fr.obj.knife"));
    else if(f.phase==="morning")o.push(f.ate?(f.trash<FR.TRASH?t("fr.obj.trash",{n:f.trash}):t("fr.obj.bury")):t(f.carry?"fr.obj.throw":"fr.obj.take"));
    return o},
  subtitle(g,y){const l=g.fr.lines[0];if(!l)return;const rows=wrapT(t(l.k),F(24),900,3),a=Math.min(1,l.t*2);
    rows.forEach((s,i)=>{ctx.font=F(24);const w=ctx.measureText(s).width+24,ry=y-(rows.length-1-i)*34;ctx.globalAlpha=a*.7;box(rect(W/2-w/2,ry-16,w,32),"#000");ctx.globalAlpha=1;T(s,F(24),W/2,ry,"#f0ece6",1,a)})},
  hud(g){const f=g.fr,p=g.player;if(!f)return;
    const bar=(y,h,v,col,label)=>{ctx.fillStyle="#000";ctx.fillRect(28,y-2,184,h+4);ctx.fillStyle="#2a2a2a";ctx.fillRect(30,y,180,h);ctx.fillStyle=col;ctx.fillRect(30,y,180*v,h);if(label)T(label,F(18),30,y-24,"#ddd")};
    bar(44,12,f.hunger,f.hunger<.5?"#c4483a":"#c9a24a",t("fr.hunger"));
    if(!TOUCH){bar(H-36,8,p.stamina,p.exhausted?"#787878":"#dcdcdc");bar(H-16,4,p.charge,"#bbb")}
    this.objectives(g).forEach((s,i)=>{ctx.font=F(20);const w=ctx.measureText(s).width,x=TOUCH?30:W-30-w,y=(TOUCH?78:66)+i*36;box(rect(x-7,y,w+14,30),"rgba(0,0,0,.72)","#8a8480",1);T(s,F(20),x,y+4,"#f0f0f0")});
    if(f.phase==="morning"&&g.level===f.woods&&(f.carry||(f.ate&&f.trash>=FR.TRASH))){const dx=FR.PIT[0]-p.x,dy=FR.PIT[1]-p.y,rel=Math.atan2(dy,dx)-p.angle;ctx.save();ctx.translate(W/2,96);ctx.rotate(rel);ctx.fillStyle="#f0e2b0";ctx.strokeStyle="#000";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,-22);ctx.lineTo(14,14);ctx.lineTo(0,5);ctx.lineTo(-14,14);ctx.closePath();ctx.stroke();ctx.fill();ctx.restore();
      T(t("fr.pit",{n:Math.round(hyp(dx,dy))}),F(18),W/2,128,"#f0e2b0",1)}
    if(g.hold>0){ctx.fillStyle="#1e1e1e";ctx.fillRect(W/2-100,H-106,200,8);ctx.fillStyle="#f0f0f0";ctx.fillRect(W/2-100,H-106,100*g.hold,8)}
    const it=g.interact;if(g.mode==="play"&&it)T(t(it.tip),F(28,1),W/2,H-80,0,1);
    this.subtitle(g,TOUCH?TOUCH_SUB:H-138);
    if(f.white>0){ctx.fillStyle=`rgba(255,250,235,${Math.min(1,f.white)})`;ctx.fillRect(0,0,W,H)}
    if(g.mode==="play"&&!TOUCH&&!locked)T(t("hud.click"),F(22),W/2,H-220,"#d0d0d0",1)},
  draw(g){const f=g.fr,h=Math.round(H*.1);
    if(f.white>0){ctx.fillStyle=`rgba(255,250,235,${Math.min(1,f.white)})`;ctx.fillRect(0,0,W,H)}
    if(g.flash_t>0){ctx.fillStyle=`rgba(210,230,255,${Math.min(1,g.flash_t*2)})`;ctx.fillRect(0,0,W,H)}
    if(g.fade>0){ctx.fillStyle=`rgba(0,0,0,${Math.min(1,g.fade)})`;ctx.fillRect(0,0,W,H)}
    ctx.fillStyle="#000";ctx.fillRect(0,0,W,h);ctx.fillRect(0,H-h,W,h);this.subtitle(g,H-h-30);
    T(t(TOUCH?"bk.cine.tap":"bk.cine.skip"),F(18),W/2,H-h/2-9,"#999",1)}};
