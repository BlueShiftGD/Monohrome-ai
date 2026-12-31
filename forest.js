const RD={c:[30.5,21,11.5],every:[2.2,1.9,1.6],n:[1,2,3],warn:[1.7,1.55,1.45],R:.85,
  w:x=>Math.sin(x*.4)*1.5,y:(i,x)=>RD.c[i]+RD.w(x),leg:y=>y<16?2:y<25.5?1:0,cp:[[7.5,0],[32.5,Math.PI],[7.5,0]],
  views:[["n",20.5,15.2],["e",26.8,21.5],["s",24,26.8],["w",14.2,21.5]]};
const FR={HOUSE:[27.5,31.3],FOOD:3,BUSHES:[[11,13],[16,19],[24,15],[29,21],[13,27],[22,24],[31,27],[18,30],[24.5,29],[9,20],[32,12],[20,11.5]],WOOD:5,LEAF:3,TRASH:3,PIT:[9.5,31.5],FIRE:[19.5,13.5],TENT:[15.5,12.5],DOOR:[20.5,21.5]};
const TOUCH_SUB=250;
const FR_SND=["f_eye","f_engine","f_crowbar","f_trunk","f_stone","f_rumble","f_rock","f_rockhit","f_collapse","f_wind","f_night","f_step","f_page","f_eat","f_stomach","f_wood","f_fire","f_crash","f_black_near","f_pole","f_fence","f_zap","f_climb","f_closet","f_bottle","f_bush","f_spotted","f_m_boiled","f_m_locust","f_m_scp"];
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
  const boulder=frSprite(100,90,g=>{g.fillStyle="#7b756c";g.beginPath();g.moveTo(8,62);g.lineTo(20,20);g.lineTo(54,6);g.lineTo(88,24);g.lineTo(94,66);g.lineTo(62,88);g.lineTo(26,84);g.fill();g.fillStyle="#57524b";g.beginPath();g.moveTo(54,6);g.lineTo(88,24);g.lineTo(94,66);g.lineTo(62,88);g.lineTo(52,48);g.fill();frLine(g,24,30,52,48,"#3c3833",3);frLine(g,52,48,40,76,"#3c3833",2)});
  const post=frSprite(60,120,g=>{frBox(g,27,40,6,80,"#6d7278");frBox(g,8,18,44,26,"#c9b46a");frDot(g,19,31,8,"#222");frDot(g,41,31,8,"#222")});
  const wheel=(g,x,y,r)=>{frDot(g,x,y,r,"#101012");frDot(g,x,y,r*.45,"#77787c")};
  const cab=frSprite(150,170,g=>{frBox(g,8,12,134,128,"#c9c3b4");frBox(g,18,24,114,50,"#22303c");frLine(g,75,24,75,74,"#c9c3b4",5);frBox(g,20,26,30,10,"#5d7588");frBox(g,14,86,122,4,"#8f897c");frBox(g,108,96,18,7,"#555");frBox(g,4,130,142,16,"#4a4c52");frDot(g,24,118,9,"#e8d28a");frDot(g,126,118,9,"#e8d28a");wheel(g,30,150,19);wheel(g,120,150,19)});
  const iso=open=>frSprite(260,190,g=>{frBox(g,4,6,252,140,"#8a4a32");for(let x=14;x<250;x+=18)frBox(g,x,12,7,128,"#73392a");frBox(g,2,146,256,14,"#3a3c42");for(const x of[40,78,216])wheel(g,x,168,21);
    if(open){frBox(g,62,16,136,126,"#120b08");frBox(g,120,96,34,42,"#8a6a44");frBox(g,154,84,40,54,"#7a5c3a");frBox(g,128,64,30,32,"#946f48");frBox(g,154,84,40,4,"#4a3522");frDot(g,166,81,4,"#d9c36a");frBox(g,168,80,10,3,"#d9c36a");
      frDot(g,86,78,12,"#b3a78e");frDot(g,82,77,3,"#120c08");frDot(g,91,77,3,"#120c08");g.fillStyle="#44505c";g.beginPath();g.moveTo(70,92);g.lineTo(102,90);g.lineTo(116,138);g.lineTo(64,138);g.fill();frLine(g,72,100,66,136,"#44505c",8);frBox(g,104,130,26,10,"#2a2f36");frBox(g,40,16,22,126,"#9a5a40");frBox(g,198,16,22,126,"#9a5a40")}
    else{frBox(g,62,16,136,126,"#80432e");frLine(g,130,16,130,142,"#3e1f16",4);for(const x of[108,152]){frLine(g,x,24,x,134,"#b8b4ac",4);frBox(g,x-7,84,14,16,"#555")}}});
  const car=(body,open)=>frSprite(170,110,g=>{g.fillStyle=body;g.beginPath();g.moveTo(34,46);g.lineTo(52,10);g.lineTo(118,10);g.lineTo(136,46);g.fill();g.fillStyle="#22303c";g.beginPath();g.moveTo(46,44);g.lineTo(58,17);g.lineTo(112,17);g.lineTo(124,44);g.fill();
    frBox(g,8,44,154,46,body);frBox(g,8,66,154,5,"rgba(0,0,0,.3)");for(const x of[14,134])frBox(g,x,52,22,11,"#b8342a");frBox(g,66,74,38,12,"#d8d4c8");wheel(g,32,92,17);wheel(g,138,92,17);
    if(open){frBox(g,42,46,86,26,"#0e0a08");frBox(g,42,4,86,14,body);frLine(g,46,18,42,48,"#666",3);frLine(g,124,18,128,48,"#666",3);if(open==="bag"){g.fillStyle="#17171b";g.beginPath();g.ellipse(85,62,40,13,0,0,7);g.fill();frLine(g,60,58,110,66,"#3a3a42",2);frLine(g,96,50,124,70,"#9a3a2a",4)}else{frBox(g,70,52,30,18,"#d8ccab");frDot(g,80,60,4,"#6a4a3a");frDot(g,90,60,4,"#6a4a3a");frDot(g,85,65,3,"#6a4a3a")}}});
  const stone=up=>frSprite(70,40,g=>{if(up){frDot(g,36,34,6,"#d9c36a");frBox(g,40,32,18,4,"#d9c36a")}g.fillStyle="#77736a";g.beginPath();if(up){g.moveTo(2,38);g.lineTo(8,8);g.lineTo(24,2);g.lineTo(30,30)}else{g.moveTo(4,38);g.lineTo(14,16);g.lineTo(40,8);g.lineTo(62,20);g.lineTo(66,38)}g.fill()});
  const D=(k,wu,hu,sp)=>{DECAL[k]=[wu,hu,sp]};
  D("fr_cab",1.6,1.8,cab);D("fr_iso",2.7,1.97,iso(false));D("fr_iso1",2.7,1.97,iso(true));D("fr_car1",1.7,1.1,car("#3a5570"));D("fr_car1o",1.7,1.1,car("#3a5570","photo"));D("fr_car2",1.7,1.1,car("#7a2f30"));D("fr_car2o",1.7,1.1,car("#7a2f30","bag"));D("fr_stone",.6,.34,stone(false));D("fr_stone1",.6,.34,stone(true));
  D("fr_pine",1,2.5,pine);D("fr_oak",1.35,2.2,oak);D("fr_apple",1.35,2,apple);D("fr_bush",.8,.56,bush(true));D("fr_bush0",.8,.56,bush(false));D("fr_applefall",.3,.22,applefall);D("fr_branch",.8,.3,branches);D("fr_leaf",.75,.28,pile);
  D("fr_tent",2,1.27,tent);D("fr_fire0",.8,.8,firepit(false));D("fr_fire1",.8,.8,firepit(true,0));D("fr_fire2",.8,.8,firepit(true,1));D("fr_pit",1.3,.42,pit);D("fr_cans",.4,.27,cans);D("fr_diary",.34,.22,diary);D("fr_bag",1.2,.33,bag);D("fr_sack",.34,.4,sack);D("fr_lamp",.14,.28,lamp);
  D("fr_pipe",1.2,.24,pipe);D("fr_rubble",.9,.5,rubble);D("fr_pyl0",3.2,3.2,pylon(0));D("fr_pyl1",3.2,3.2,pylon(-.45));D("fr_pyl2",3.2,3.2,pylon(-.95));D("fr_pyl3",3.2,3.2,pylon(-1.42));D("fr_spark",.9,.9,spark);
  DECAL.fr_black=[SPR_MON.wu*1.15,SPR_MON.hu*1.15,SPR_MON];
  const house=frSprite(260,330,g=>{frBox(g,112,120,36,210,"#4a3426");frLine(g,130,190,60,120,"#4a3426",16);frLine(g,130,180,205,110,"#4a3426",16);leaves(g,130,70,122,66,300,["#1f3a22","#2c4a26","#22381f"]);
    frBox(g,56,96,148,100,"#7a5a3a");for(let y=104;y<196;y+=13)frBox(g,56,y,148,2,"#4f3822");g.fillStyle="#3f2c1c";g.beginPath();g.moveTo(42,100);g.lineTo(130,56);g.lineTo(218,100);g.fill();frBox(g,108,130,44,66,"#1c120a");frBox(g,68,126,26,26,"#c9b46a");frBox(g,80,126,2,26,"#3f2c1c");frBox(g,46,196,168,10,"#54391f");
    frLine(g,104,206,104,330,"#8a6a44",5);frLine(g,156,206,156,330,"#8a6a44",5);for(let y=218;y<330;y+=17)frLine(g,104,y,156,y,"#8a6a44",5)});
  const rock=frSprite(150,110,g=>{g.fillStyle="#66625c";g.beginPath();g.moveTo(6,108);g.lineTo(24,44);g.lineTo(66,8);g.lineTo(112,30);g.lineTo(146,108);g.fill();g.fillStyle="#4b4843";g.beginPath();g.moveTo(66,8);g.lineTo(112,30);g.lineTo(146,108);g.lineTo(86,108);g.fill()});
  const thicket=frSprite(170,120,g=>{leaves(g,85,68,76,48,330,["#1c331a","#2a4522","#16260f"]);for(let i=0;i<14;i++)frLine(g,20+frRng()*130,118,20+frRng()*130,20+frRng()*60,"#3a2c1c",3)});
  const trail=frSprite(90,16,g=>{for(let i=0;i<9;i++){g.fillStyle=i%2?"#9a8560":"#806c4a";g.beginPath();g.ellipse(8+i*9+frRng()*4,8+frRng()*4,7,4,0,0,7);g.fill()}});
  const bottle=frSprite(24,60,g=>{frBox(g,5,22,14,36,"#3f7a4a");frBox(g,9,6,6,18,"#3f7a4a");frBox(g,9,3,6,5,"#b8a060");frBox(g,7,26,3,28,"#8fc99a")});
  const rifle=frSprite(130,36,g=>{frLine(g,40,16,126,10,"#55585c",6);frLine(g,40,21,100,18,"#3f4246",5);g.fillStyle="#6b4527";g.beginPath();g.moveTo(2,34);g.lineTo(10,14);g.lineTo(46,12);g.lineTo(52,22);g.fill()});
  const closet=open=>frSprite(110,190,g=>{frBox(g,6,6,98,184,"#5b4128");frBox(g,12,12,86,172,"#18110a");
    if(open){frBox(g,100,12,10,172,"#6e5033");frDot(g,54,62,17,"#b9b09a");frDot(g,48,60,4,"#120c08");frDot(g,61,60,4,"#120c08");frBox(g,46,70,17,4,"#3a2a1e");g.fillStyle="#3c4650";g.beginPath();g.moveTo(32,82);g.lineTo(76,82);g.lineTo(86,160);g.lineTo(24,160);g.fill();frLine(g,34,92,18,140,"#3c4650",10);frDot(g,18,146,6,"#b9b09a");frBox(g,36,160,14,22,"#2a2f36");frBox(g,60,160,14,22,"#2a2f36")}
    else{frBox(g,14,14,40,168,"#6e5033");frBox(g,56,14,40,168,"#684a30");frDot(g,49,100,4,"#c9b46a");frDot(g,61,100,4,"#c9b46a")}});
  const table=frSprite(120,80,g=>{frBox(g,4,30,112,10,"#7a5a3a");frBox(g,12,40,8,40,"#54391f");frBox(g,100,40,8,40,"#54391f");frBox(g,68,12,20,18,"#d8d2c4");frBox(g,88,16,7,9,"#d8d2c4");frBox(g,70,13,16,4,"#3a2618")});
  const paper=frSprite(40,50,g=>{frBox(g,4,4,32,42,"#ded6c0");for(let y=12;y<42;y+=6)frBox(g,9,y,22,2,"#6f6450");frDot(g,28,38,5,"#9a2a1e")});
  D("fr_house",3.1,3.9,house);D("fr_rock",1.5,1.1,rock);D("fr_boulder",.8,.72,boulder);D("fr_post",.4,.8,post);D("fr_sbag",1.1,.3,bag);D("fr_thicket",1.9,1.3,thicket);D("fr_trail",.9,.12,trail);D("fr_bottle",.12,.3,bottle);D("fr_rifle",.9,.25,rifle);D("fr_closet",.55,.95,closet(false));D("fr_closet1",.55,.95,closet(true));D("fr_table",.7,.47,table);D("fr_doc",.2,.25,paper);
  D("fr_m_boil",.66,1.22,SPR_BOILED);D("fr_m_locust",.44,1.25,SPR_LOCUST);for(let i=0;i<4;i++)DECAL["fr_m_scp"+i]=DECAL["m4_"+i];

  const ground=new Uint8Array(65536),gkind=new Uint8Array(65536);
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){const i=y*256+x,n=Math.sin(x*.049+Math.sin(y*.098)*2)+Math.sin(y*.074+Math.sin(x*.025)*3);gkind[i]=n>.75?1:0;ground[i]=(gkind[i]?82:70)+frRng()*46+(frRng()<.025?50:0)}
  const trees=new Uint8Array(128*256),ta=new Uint8Array(128*256);
  {const s=frSprite(128,256,g=>{for(let i=0;i<9;i++){const x=i*16+frRng()*8,t=frRng()*50,w=16+frRng()*12;g.fillStyle=["#1a2e1c","#213a24","#142416"][i%3];for(let k=0;k<6;k++){const y=t+k*26;g.beginPath();g.moveTo(x,y);g.lineTo(x+w+k*3,y+52);g.lineTo(x-w-k*3,y+52);g.fill()}}
      frBox(g,0,170,128,86,"#101c10");for(let i=0;i<8;i++)frBox(g,i*17+frRng()*6,150,4+frRng()*5,106,i%2?"#2c2118":"#3a2c20");for(let i=0;i<160;i++)frDot(g,frRng()*128,200+frRng()*56,2+frRng()*5,i%2?"#1c331a":"#273f20")});
    for(let i=0;i<trees.length;i++){trees[i]=s.gy[i];ta[i]=s.al[i]}}
  const mount=a=>{const d=Math.abs(angD(a,-Math.PI/2));return d<1.25?(1-d/1.25)*.62+Math.sin(a*11)*.028+Math.sin(a*29)*.014:0};
  const ridge=a=>.075+Math.sin(a*23)*.018+Math.sin(a*61)*.016+Math.sin(a*7)*.02;

  const tint=(j,cc,r,g,b)=>{if(cc){chR[j]=r;chG[j]=g;chB[j]=b}};
  let HZ=0;
  const flats=(gm,o)=>{const{hor,cx,cy,dx_,dy_,plx,ply,pz,cc}=o,L=gm.level,p=gm.player;HZ=hor;
    if(L.road||L.peak||L.park){const dusk=L.dusk,amb=L.amb,rocks=L.rocks||[];
      for(let c=0;c<RW;c++){const cm=2*c/RW-1,rx=dx_+plx*cm,ry=dy_+ply*cm,a=Math.atan2(ry,rx),far=(.07+Math.sin(a*5)*.03+Math.sin(a*13)*.02+Math.abs(Math.sin(a*31))*.012)*RH,north=Math.abs(angD(a,-Math.PI/2)),
          bi=Math.floor((a+7)*38),city=L.peak&&north<.8?(.03+((bi*bi*7)%11)*.009)*RH*(1-north*.6):0;
        for(let y=0;y<Math.min(RH,hor+1);y++){const j=y*RW+c,up=hor-y;
          if(up<city){const lit=dusk>.2&&up>1&&((bi*31+(y>>1)*17+(c>>1)*7)%9)===0;buf[j]=lit?225:34;tint(j,cc,lit?1.3:.85,lit?1.05:.9,lit?.6:1.15)}
          else if(up<far){const snow=up>far*.72&&far>.085*RH;buf[j]=snow?(dusk>.5?170:205):(dusk>.5?60:104)+((c*5+y*11)%7);tint(j,cc,dusk>.5?1.15:.9,.98,dusk>.5?.95:1.14)}
          else{const k=y/RH,cl_=Math.sin(a*4+y*.09)+Math.sin(a*11-y*.17)*.6+Math.sin(y*.31+a*2)*.4;
            if(dusk>.5){buf[j]=Math.min(255,70+k*230+(cl_>1.1?30:0));tint(j,cc,1.35,.82,.8)}else{const w=cl_>1;buf[j]=Math.min(255,w?225:128+k*130);tint(j,cc,w?1:.68,w?1:.92,w?1.02:1.3)}}}
        for(let y=Math.max(0,hor+1);y<RH;y++){const d=PROJ*(.5+pz)/(y-hor),wx=cx+rx*d,wy=cy+ry*d,j=y*RW+c,ti=((wy*96)&255)*256+((wx*96)&255);
          const l=amb*cl(1.15-d/34,.35,1);let v,r=.96,g_=.98,b=1.04;
          if(L.road){const i=RD.leg(wy),off=wy-RD.y(i,wx),ao=Math.abs(off),link=(wx>31&&wy>RD.y(1,wx)+2.2&&wy<RD.y(0,wx)-2.2)||(wx<10&&wy>RD.y(2,wx)+2.2&&wy<RD.y(1,wx)-2.2);
            v=52+ground[ti]*.34;if(!link){if(ao>1.72&&ao<1.9){v=215;r=g_=b=1}else if(ao<.07&&(wx*.8%1)<.55){v=205}else if(ao>1.98){v=ground[ti]*1.1;if(off<0){r=.9;g_=1.08;b=.7}else v+=30}}}
          else if(L.park&&wx>11.5&&wx<30&&wy>12.5&&wy<24){v=58+ground[ti]*.3;if(wy<18.6&&((wx+1.2)*.3846%1)<.045)v=212;else if(Math.abs(wy-18.6)<.06)v=212}
          else{v=ground[ti]*1.15;if(gkind[ti]){r=1.08;g_=1;b=.78}else{r=.9;g_=1.08;b=.74}}
          v*=l;for(const k of rocks){if(k.t>=k.warn)continue;const q=hyp(wx-k.x,wy-k.y);if(q<RD.R){const edge=q>RD.R-.13;v=edge?190:v*(.75-.35*k.t/k.warn);r=1.7;g_=.6;b=.5}}
          buf[j]=Math.min(255,v);tint(j,cc,r,g_,b)}}return}
    if(L.tent||L.corr||L.house){const amb=L.amb;for(let y=0;y<RH;y++){const dy=y-hor,d=dy?PROJ*(dy>0?.5+pz:.5-pz)/Math.abs(dy):99;
        for(let c=0;c<RW;c++){const cm=2*c/RW-1,wx=cx+(dx_+plx*cm)*d,wy=cy+(dy_+ply*cm)*d,j=y*RW+c;let v=0;
          if(d<20){const f=Math.max(0,1-d/14);
            if(L.corr){v=(dy>0?((Math.floor(wx*4)+Math.floor(wy*4))&1?84:66):40)*f*amb;if(wx>30)v+=Math.max(0,(wx-30)*26)*f;tint(j,cc,.95,.97,1.05)}
            else if(L.house){v=(dy>0?(Math.floor(wx*5)&1?92:76):48)*(amb*(.55+.45*f));tint(j,cc,1.18,.96,.7)}
            else{v=(dy>0?70+ground[((wy*96)&255)*256+((wx*96)&255)]*.3:96)*(amb*(.55+.45*f));tint(j,cc,1.08,1,.78)}}
          buf[j]=Math.min(255,v)}}return}
    const night=L.night,amb=L.amb,fire=gm.fr.lit&&L.woods?FR.FIRE:null,flick=.9+.1*Math.sin(gm.t*13),skyB=night?14:L.dusk>.5?86:150;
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
    if(L.house){const flap=t===3,win=my===17&&mx===20&&wx>.15&&wx<.85;for(let y=a;y<z;y++){const v=(y-top)/h,j=y*RW+c;
        if(win&&v>.22&&v<.58){const bar=Math.abs(wx-.5)<.03||Math.abs(v-.4)<.015;buf[j]=bar?40*l:L.night?22:L.dusk>.4?80:170;if(bar)tint(j,cc,1.1,.95,.75);else tint(j,cc,.85,.98,1.2);continue}
        const along=(side?mx:my)+wx;let q=104+Math.sin(along*31+Math.sin(v*9)*2)*8;if((v*8)%1<.07)q=40;if(flap){q=Math.abs(wx-.5)<.34&&v>.12?58:104;if(Math.abs(wx-.72)<.04&&Math.abs(v-.55)<.04)q=190}
        buf[j]=Math.min(255,q*(l+(L.night?.12:0)));tint(j,cc,1.2,.95,.68)}return}
    if(L.road||L.peak){const day=L.dusk>.5?.62:1;
      if(t===5){const hz=HZ,rail=top+h*(1-.62/L.hgt),curb=top+h*(1-.09/L.hgt),along=(side?mx:my)+wx;
        for(let y=Math.max(a,Math.min(z,hz+1));y<z;y++){const j=y*RW+c,q=(y-hz)/RH,n=ground[((y*3)&255)*256+((along*40)&255)];
          buf[j]=Math.min(255,(96-q*150+(n-90)*.35*Math.min(1,q*9))*day);if(q<.025)tint(j,cc,.85,1,1.2);else tint(j,cc,.8,1.08,.8)}
        for(let y=Math.max(a,Math.ceil(rail));y<z;y++){const j=y*RW+c;let q=0;
          if(y>=curb)q=132;else if((along*1.6)%1<.09)q=74;else if(y-rail<Math.max(1,h*.028))q=188;else if(Math.abs(y-(rail+curb)/2)<Math.max(.6,h*.008))q=130;
          if(!q)continue;buf[j]=Math.min(255,q*day*cl(1.2-perp/30,.45,1));tint(j,cc,.96,.99,1.05)}return}
      const along=(side?mx:my)+wx,jag=ground[(((mx*7+my*3)&255))*256+((along*22)&255)],up=h*(.3+.45*Math.abs(Math.sin(along*.7+mx*.3))+(jag-90)/900),y0=Math.max(0,Math.floor(top-up)),fog=cl(1.12-perp/34,.45,1)*(side?.8:1)*day;
      for(let y=y0;y<z;y++){const v=(y-top)/h,j=y*RW+c,n=ground[(((v*70)|0)&255)*256+((along*55)&255)],vv=v*4.3+Math.sin(along*2.7)*.55+(n-90)*.004,row=Math.floor(vv),u=along*1.9+Math.sin(v*8+mx)*.3+row*.47,fu=u-Math.floor(u),fv=vv-row,hs=(Math.floor(u)*73+row*151)&255;
        let q=56+n*.4+(hs*29)%46+(fu+fv<.5?22:fu-fv>.55?-18:0)-v*14,r=1.08,g_=1,b=.88;if(fu<.05||fv<.06)q*=.55;
        const moss=Math.sin(along*2.1+v*9+Math.sin(v*4+along))+Math.sin(along*.9-v*5);if(moss>1.25||(y-y0<h*.05&&jag>100)){q=46+n*.45;r=.78;g_=1.16;b=.56}
        buf[j]=Math.min(255,q*fog);tint(j,cc,r,g_,b)}return}
    if(t===5){const gate=mx>=19&&mx<=21,H0=top+h*.25,spark=((gm.t*9|0)*37+mx*11)%23===0;
      for(let y=Math.max(a,Math.ceil(H0));y<z;y++){const v=(y-top-h*.25)/(h*.75),j=y*RW+c;let q=0,br=1;
        if(gate){if(wx*5%1<.3||v<.06||v>.95||Math.abs(v-.5)<.04)q=120;if((mx===19&&wx<.1)||(mx===21&&wx>.9)){q=150;br=1.1}}
        else{if(wx<.07){q=140}else if((v*11)%1<.13)q=170;else if(((wx*6+v*9)%1)<.08)q=80}
        if(!q)continue;if(spark&&Math.abs(v-((mx*.37)%1))<.04){buf[j]=255;tint(j,cc,.7,.9,1.5);continue}
        buf[j]=Math.min(255,q*br*Math.max(l,.2));tint(j,cc,.92,.96,1.1)}return}
    if(t===4){const hatch=mx===20&&my===7;for(let y=a;y<z;y++){const v=(y-top)/h,j=y*RW+c,along=mx+wx;let q=92+Math.sin(along*7+Math.sin(v*13)*2)*16+Math.sin(v*31+along*3)*10-v*18;
        if(hatch&&v>.62&&Math.abs(wx-.5)<.36){q=Math.abs(wx-.5)>.3||v<.66?120:34;if(v>.66&&((wx*9+v*7)%1)<.3)q=64}
        buf[j]=Math.min(255,q*l);tint(j,cc,1.02,.98,.94)}return}
    const tu=(((wx+mx*.37+my*.61)*128)|0)&127;
    for(let y=a;y<z;y++){const i=(((y-top)*256/h)|0)*128+tu;if(!ta[i])continue;const j=y*RW+c;buf[j]=Math.min(255,trees[i]*l*1.7);tint(j,cc,.86,1.1,.82)}};
  return FRA={flats,column}}

function frLevel(kind,D){const S=SZ,g=Array.from({length:S},()=>Array(S).fill(1)),Lf=Object.create(Level.prototype),open=(x0,y0,x1,y1)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)g[y][x]=0};
  let start,angle,hgt=1;
  if(kind==="corr"){open(2,19,34,21);for(let y=19;y<=21;y++)g[y][35]=9;start=[6,20.5];angle=0;hgt=1.15}
  else if(kind==="tent"||kind==="house"){open(18,18,22,21);g[22][20]=3;start=[20.5,21.4];angle=-Math.PI/2;hgt=1.15}
  else if(kind==="far"){open(6,8,34,34);for(let x=6;x<=34;x++)g[35][x]=5;start=[20.5,9.5];angle=Math.PI/2;hgt=2.4}
  else if(kind==="road"){for(let y=4;y<=36;y++)for(let x=6;x<=34;x++){const cy=y+.5,w=RD.w(x+.5);
      if(RD.c.some(c=>Math.abs(cy-c-w)<=2.2)||(x>=31&&cy>RD.c[1]+w&&cy<RD.c[0]+w)||(x<=9&&cy>RD.c[2]+w&&cy<RD.c[1]+w))g[y][x]=0}
    for(let y=37;y>0;y--)for(let x=1;x<S-1;x++)if(g[y][x]===1&&g[y-1][x]===0)g[y][x]=5;start=[7.5,RD.y(0,7.5)];angle=0;hgt=2.4}
  else if(kind==="park"){open(8,10,33,31);start=[20.5,28.5];angle=-Math.PI/2;hgt=2.4}
  else if(kind==="peak"){open(13,14,27,27);for(let y=13;y<=28;y++)for(let x=12;x<=28;x++)if(g[y][x]===1)g[y][x]=5;start=[20.5,26.5];angle=-Math.PI/2;hgt=2.4}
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
  const keep=L.items.map(o=>[o.x,o.y]).concat([[20.5,9.5],[12.5,9.5],[32.8,20.5],[30.5,13.5],[20.5,33.3],[20.5,31.4],[20.5,29.5],[20.5,27.6]]),trees=[];
  for(let n=0;n<2600&&trees.length<120;n++){const x=6.6+r()*27.8,y=8.6+r()*25.8;
    if(hyp(x-18,y-12.5)<6||keep.some(([a,b])=>hyp(x-a,y-b)<1.9)||trees.some(([a,b])=>hyp(x-a,y-b)<1.75))continue;trees.push([x,y]);block(add(r()<.6?"fr_pine":"fr_oak",x,y))}
  return L}
function frTent(D){const L=frLevel("tent",D),add=(k,x,y,id,more)=>L.items.push({k,x,y,id,...more});
  add("fr_bag",19,18.45,"bag");add("fr_diary",21.3,18.45,"diary");add("fr_cans",22.5,19.6,"food");add("fr_lamp",22.5,18.5,"lamp",{z:.45});
  add("fr_sack",18.45,19.4,"sack",{i:0});add("fr_sack",18.45,20.8,"sack",{i:1});add("fr_sack",22.55,20.9,"sack",{i:2});
  return L}

function frFar(D){const L=frLevel("far",D),r=mulberry(9001),add=(k,x,y,id,more)=>{const o={k,x,y,id,...more};L.items.push(o);return o},block=o=>{L.debris.push({x:o.x,y:o.y,block:true});return o};
  block(add("fr_house",...FR.HOUSE,"house"));for(const[x,y]of FR.BUSHES)add("fr_bush",x,y,"food",{bush:true});
  for(const y of[10.5,13,16,19,22,25,28,31])add("fr_trail",20.3+(y%3)*.12,y);
  for(const[x,y]of[[15,11],[27,24],[12,31]])add("fr_bottle",x,y,"glass");
  const keep=L.items.map(o=>[o.x,o.y]).concat([[20.5,9.5],[20.5,34],[FR.HOUSE[0],FR.HOUSE[1]+1.6]]),trees=[];
  for(let n=0;n<2600&&trees.length<95;n++){const x=6.6+r()*27.8,y=8.6+r()*25;
    if(Math.abs(x-20.5)<1.6||hyp(x-FR.HOUSE[0],y-FR.HOUSE[1])<3.2||keep.some(([a,b])=>hyp(x-a,y-b)<1.8)||trees.some(([a,b])=>hyp(x-a,y-b)<2))continue;trees.push([x,y]);block(add(r()<.6?"fr_pine":"fr_oak",x,y))}
  return L}
function frHouse(D){const L=frLevel("house",D),add=(k,x,y,id,more)=>L.items.push({k,x,y,id,...more});
  add("fr_bag",19,18.45,"bed");add("fr_table",21.2,18.5,"coffee");add("fr_doc",21,18.45,"doc1",{z:.4});add("fr_doc",18.4,20.4,"doc2",{z:.2});add("fr_closet",22.55,19.6,"closet");add("fr_rifle",18.4,19,"rifle",{z:.3});add("fr_bottle",22.5,21.4,"glass");add("fr_bottle",22.5,21,"glass");
  return L}

function frRoad(D){const L=frLevel("road",D),r=mulberry(515),add=(k,x,y,id,more)=>{const o={k,x,y,id,...more};L.items.push(o);return o};
  L.rocks=[];L.far=30;
  for(let i=0;i<3;i++)for(let x=11;x<30;x+=3.7){const bx=x+r()*1.5,up=r()<.65;add(r()<.5?"fr_pine":"fr_bush",bx,RD.y(i,bx)+(up?-2:1.98))}
  for(let i=1;i<3;i++)add("fr_post",RD.cp[i][0],RD.y(i,RD.cp[i][0])+1.9);
  return L}
function frPeak(D){const L=frLevel("peak",D),add=(k,x,y,id,more)=>{const o={k,x,y,id,...more};L.items.push(o);return o};L.dusk=1;L.amb=.8;
  for(const[s,x,y]of RD.views)add("fr_post",x,y,"view_"+s);
  for(const[x,y]of[[15,15.5],[25.5,16],[15.5,25.5]]){add("fr_pine",x,y);L.debris.push({x,y,block:true})}
  for(const[x,y]of[[25.8,25.6],[14,18.5]]){add("fr_rock",x,y);L.debris.push({x,y,block:true})}
  return L}
const PK={cab:[14.2,15],iso:[16.7,15],car1:[22,15],car2:[26.5,15],stones:[[10.5,13],[30.5,12],[31,22],[11,21],[18,11.5],[28.5,28],[12.5,28],[24.5,11]]};
function frPark(D){const L=frLevel("park",D),r=mulberry(818),add=(k,x,y,id,more)=>{const o={k,x,y,id,...more};L.items.push(o);return o},block=(x,y)=>L.debris.push({x,y,block:true});
  add("fr_cab",...PK.cab,"cab");add("fr_iso",...PK.iso,"iso");add("fr_car1",...PK.car1,"car1");add("fr_car2",...PK.car2,"car2");
  for(const x of[14,14.5,15.8,16.4,17,17.6,21.6,22.4,26.1,26.9])block(x,15);
  PK.stones.forEach(([x,y],i)=>add("fr_stone",x,y,"stone",{i}));
  for(let n=0,c=0;n<900&&c<34;n++){const x=8.6+r()*23.8,y=10.6+r()*20;if((x>11&&x<30.5&&y>11&&y<29.5)||L.items.some(o=>hyp(o.x-x,o.y-y)<2))continue;c++;add(r()<.6?"fr_pine":"fr_oak",x,y);block(x,y)}
  return L}
function frSil(sp,col){const c=document.createElement("canvas");c.width=sp.w;c.height=sp.h;const g=c.getContext("2d"),im=g.createImageData(sp.w,sp.h),n=parseInt(col.slice(1),16);
  for(let i=0;i<sp.w*sp.h;i++){const k=.35+sp.gy[i]/200;im.data[i*4]=Math.min(255,(n>>16)*k);im.data[i*4+1]=Math.min(255,((n>>8)&255)*k);im.data[i*4+2]=Math.min(255,(n&255)*k);im.data[i*4+3]=sp.al[i]}g.putImageData(im,0,0);return c}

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
  day2(g){const f=g.fr,L=f.woods;f.phase="search";f.tries=0;f.path=false;f.time=0;f.cine=null;f.white=0;L.night=false;L.amb=1;L.dusk=0;
    const add=(k,x,y,id)=>L.items.push({k,x,y,id});add("fr_rock",12.5,8.7,"try_rock");add("fr_thicket",33.2,20.5,"try_thicket");add("fr_pine",30.5,13.5,"try_tree")},
  openPath(g){const f=g.fr;f.path=true;for(const y of[27.6,29.3,31,32.7])f.woods.items.push({k:"fr_trail",x:20.4,y});f.woods.items.push({k:"fr_trail",x:20.5,y:33.6,id:"path"});this.say(g,"fr.l.path")},
  toFar(g){const f=g.fr;if(!f.far){f.far=frFar(g.D);f.house=frHouse(g.D)}f.phase="house";f.lines=[];f.bottles=f.bottles|0;f.docs=0;f.gate=false;f.food=0;f.got={};f.mons=[];
    this.enter(g,f.far,20.5,9.6,Math.PI/2);g.mode="play";this.say(g,"fr.l.far")},
  toHouse(g){const f=g.fr;this.sfx("f_climb",1);this.enter(g,f.house,20.5,21,-Math.PI/2);g.mode="play";f.house.night=f.far.night;f.house.dusk=f.far.dusk;f.house.amb=f.far.night?.3:.85;
    if(f.phase==="night2"){f.phase="sleep";f.mons=[];this.say(g,"fr.l.safe")}},
  leaveHouse(g){const[x,y]=FR.HOUSE;this.enter(g,g.fr.far,x,y+1.3,Math.PI/2);g.player.angle=-Math.PI*.75;g.mode="play"},
  night2(g,again){const f=g.fr,L=f.far;f.phase="night2";f.lines=[];L.night=true;L.amb=.22;L.dusk=1;f.nt=0;f.cramp=null;f.doom=false;f.throw=null;f.bottles=Math.max(f.bottles,2);
    if(again){this.enter(g,L,20.5,11.5,Math.PI/2);g.mode="play"}else{f.start={x:g.player.x,y:g.player.y}}
    g.player.torch=false;g.player.crouch=false;f.d0=hyp(g.player.x-FR.HOUSE[0],g.player.y-FR.HOUSE[1]);
    const mon=(k,type,x,y,wp)=>({k,type,x,y,wp,i:0,dir:Math.random()*6,sus:0,chase:false,lost:0,goal:null,wait:0,step:0,side:1});
    f.mons=[mon("boil",1,16,21,[[16,21],[27,19],[24,26],[13,23]]),mon("locust",2,29,24,[[29,24],[31,14],[22,17],[25,28]]),mon("scp",3,17,29,[[17,29],[11,17],[23,21],[27,28]])];
    this.draw_mons(g);this.say(g,"fr.l.n2a","fr.l.n2b")},
  draw_mons(g){const f=g.fr,L=f.far,an=Math.floor(g.t*7)%4;L.items=L.items.filter(o=>!o.mon);for(const m of f.mons)L.items.push({k:m.k==="scp"?"fr_m_scp"+an:"fr_m_"+m.k,x:m.x,y:m.y,mon:true});
    if(f.throw)L.items.push({k:"fr_bottle",x:f.throw.x,y:f.throw.y,z:Math.sin(Math.PI*Math.min(1,f.throw.t/.8))*.7,mon:true})},
  inBush(g){const p=g.player;return g.level===g.fr.far&&p.crouch&&FR.BUSHES.some(([x,y])=>hyp(p.x-x,p.y-y)<.8)},
  clear(L,x0,y0,x1,y1){const dx=x1-x0,dy=y1-y0,l2=dx*dx+dy*dy;if(!l2)return true;for(const o of L.debris){const t=((o.x-x0)*dx+(o.y-y0)*dy)/l2;if(t<=.02||t>=.98)continue;if(hyp(x0+dx*t-o.x,y0+dy*t-o.y)<.3)return false}return true},
  throw(g){const f=g.fr,p=g.player;if(!f||f.phase!=="night2"||g.mode!=="play"||f.throw||f.cramp||!(f.bottles>0))return;f.bottles--;const x=cl(p.x+Math.cos(p.angle)*8,6.6,34.4),y=cl(p.y+Math.sin(p.angle)*8,8.6,34.4);f.throw={t:0,x0:p.x,y0:p.y,x:p.x,y:p.y,tx:x,ty:y}},
  move(L,m,tx,ty,st){const base=Math.atan2(ty-m.y,tx-m.x);for(const o of[0,.7,1.3,2]){for(const s of o?[m.side,-m.side]:[1]){const a=base+o*s,nx=m.x+Math.cos(a)*st,ny=m.y+Math.sin(a)*st;
        if(nx<6.4||ny<8.4||nx>34.6||ny>34.6||L.debris.some(d=>hyp(d.x-nx,d.y-ny)<.5&&hyp(d.x-nx,d.y-ny)<hyp(d.x-m.x,d.y-m.y)))continue;m.x=nx;m.y=ny;m.dir=a;if(o)m.side=s;return true}}return false},
  step(g,m){const p=g.player,dx=m.x-p.x,dy=m.y-p.y,d=Math.max(.01,hyp(dx,dy)),v=Math.pow(Math.max(0,1-d/17),1.3)*(m.chase?1.2:.8),pan=(-dx*Math.sin(p.angle)+dy*Math.cos(p.angle))/d;
    const own={boil:["f_m_boiled","b_step"],locust:["f_m_locust","b_locust_step"],scp:["f_m_scp","m4_step"]}[m.k],n=SND[own[0]]?own[0]:own[1];if(n==="m4_step")m4Play(n,v,pan);else this.sfx(n,v,pan)},
  sense(g,m){const p=g.player,L=g.fr.far,dx=p.x-m.x,dy=p.y-m.y,d=hyp(dx,dy);
    if(d<1)return 3;
    if(m.k==="scp"){const r=!p.moving?0:p.sprinting?13:p.crouch?1.7:6.5;return d<r?1.5:0}
    if(this.inBush(g))return 0;
    const lit=p.torch,view=m.k==="boil"?(p.crouch?4.5:9)+(lit?4:0):lit?15:p.crouch?2.8:5.5,cone=m.k==="locust"&&lit?7:1.1;
    if(d>view||Math.abs(angD(Math.atan2(dy,dx),m.dir))>cone||!this.clear(L,m.x,m.y,p.x,p.y))return 0;
    return(1.25-d/view)*1.7},
  night_tick(g,dt){const f=g.fr,p=g.player,L=f.far;f.nt+=dt;
    if(f.throw){const b=f.throw;b.t+=dt;const q=Math.min(1,b.t/.8);b.x=b.x0+(b.tx-b.x0)*q;b.y=b.y0+(b.ty-b.y0)*q;
      if(q>=1){f.throw=null;this.sfx("f_bottle",1.2);for(const m of f.mons)if(hyp(m.x-b.x,m.y-b.y)<17){m.chase=false;m.sus=0;m.goal=[b.x,b.y];m.wait=0;m.busy=8}}}
    if(f.ate&&!f.cramp&&(hyp(p.x-FR.HOUSE[0],p.y-FR.HOUSE[1])<f.d0*.6||f.nt>30)){f.cramp=[p.x,p.y];f.doom=true;this.sfx("f_stomach",1.3);vib([300,100,500]);f.lines=[];this.say(g,"fr.l.cramp")}
    if(f.cramp){[p.x,p.y]=f.cramp;p.cam=[p.x,p.y];p.moving=p.sprinting=false;p.crouch=true}
    let hunt=false;
    for(const m of f.mons){m.busy=Math.max(0,(m.busy||0)-dt);const d=hyp(p.x-m.x,p.y-m.y);let speed=.9;
      if(f.cramp){m.chase=true;m.goal=[p.x,p.y];speed=f.lines.length?1.4:3.6}
      else{const q=f.nt<5||(m.busy>0&&d>2.2)?0:this.sense(g,m);
        if(q){m.sus=Math.min(1,m.sus+q*dt);m.seen=[p.x,p.y]}else m.sus=Math.max(0,m.sus-.35*dt);
        if(!m.chase&&m.sus>=1){m.chase=true;this.sfx("f_spotted",1);vib([100,60,100])}
        if(m.chase){m.lost=q?0:m.lost+dt;m.goal=m.seen.slice();if(q)m.sus=1;speed=m.k==="locust"?3:2.75;if(m.lost>4.5){m.chase=false;m.sus=.3;m.goal=null}}
        else if(m.sus>.35&&m.seen){m.goal=m.seen.slice();speed=1.15}
        else if(m.busy>0)speed=1.7}
      if(m.chase)hunt=true;
      if(m.wait>0&&!m.chase)m.wait-=dt;
      else{const w=m.goal||m.wp[m.i];
        if(hyp(w[0]-m.x,w[1]-m.y)<.5){if(m.goal){if(!m.chase&&m.busy<=0)m.goal=null}else{m.i=(m.i+1)%m.wp.length;m.wait=1+Math.random()*1.5}}
        else{const st=speed*dt;if(this.move(L,m,w[0],w[1],st)){m.step-=st;if(m.step<=0){m.step=.85;this.step(g,m)}}else if(!m.goal)m.i=(m.i+1)%m.wp.length}}
      if(d<.75){g.kill({type:m.type});return}}
    f.hunt=hunt;this.draw_mons(g)},
  respawn(g){const f=g.fr;if(!f){this.begin(g);return}if(f.phase==="park"||f.phase==="drive"){g.lives=g.maxl;this.park(g);return}if(f.phase==="road"||f.phase==="peak"||f.phase==="day4"){g.lives=g.maxl;this.road(g,f.phase==="road"?f.cp:2);return}if(f.doom){this.quiet();g.mode="cine";g.fade=0;f.lines=[];f.cine={id:"ending",t:0};return}
    if(f.far&&(f.phase==="night2"||f.phase==="sleep")){g.lives=g.maxl;this.night2(g,true);return}this.begin(g)},
  enter(g,L,x,y,a){g.level=L;g.reset_player(true);Object.assign(g.player,{x,y,angle:a,cam:[x,y]});g.interact=null;g.hold=0;g.fade=1},
  road(g,cp){const f=g.fr;this.quiet();if(!f.road){f.road=frRoad(g.D);f.cp=0}if(cp!=null)f.cp=cp;f.phase="road";f.hunger=1;f.end=0;f.cine=null;f.white=0;f.lines=[];f.spawn=3;f.road.rocks=[];f.road.items=f.road.items.filter(o=>!o.rk);
    this.cp_go(g);g.mode="play";this.say(g,"fr.l.road1","fr.l.road2")},
  cp_go(g){const f=g.fr,[x,a]=RD.cp[f.cp];this.enter(g,f.road,x,RD.y(f.cp,x),a);f.spawn=2.5},
  toPeak(g){const f=g.fr;f.phase="peak";f.seen={};f.lines=[];f.peak=frPeak(g.D);this.enter(g,f.peak,20.5,26.5,-Math.PI/2);g.mode="play";this.say(g,"fr.l.peak1","fr.l.peak2")},
  rock(g,x,y,warn){const L=g.level;if(g.blocked(x,y))return;const k={x,y,t:0,warn,o:{k:"fr_boulder",x,y,z:2.1,rk:true}};L.rocks.push(k);L.items.push(k.o)},
  mt_tick(g,dt){const f=g.fr,p=g.player,L=g.level;L.jerk=Math.max(0,L.jerk-dt);p.cr=cl((p.cr||0)+(p.crouch?1:-1)*dt/.15,0,1);f.red=Math.max(0,(f.red||0)-dt);
    this.loop("f_wind",.4);this.loop("f_night",0);
    if(p.moving){f.step+=dt*(p.sprinting?1.7:1);if(f.step>.46){f.step=0;this.sfx("f_step",p.sprinting?.8:.5)}}
    if(p.torch){p.charge=Math.max(0,p.charge-dt/600);if(p.charge<=0)p.torch=false}
    if(f.end>0){f.end-=dt;if(f.end<=0){if(f.phase==="day4"){this.park(g);return}this.quiet();g.winTxt=t("fr.tbc");g.win_end()}return}
    const it=g.interact,A=it&&it.o;
    if(it&&it.hold&&this.held(g)){g.hold+=dt*2/it.hold;if(g.hold>=2){g.hold=0;this.done(g,it.k,A)}}else g.hold=0;
    if(L.park){if(f.phase==="park")this.park_tick(g,dt);return}
    if(!L.road)return;
    const leg=RD.leg(p.y),dir=leg===1?-1:1;
    if(leg>f.cp){f.cp=leg;f.lines=[];this.say(g,"fr.l.cp",leg===1?"fr.l.road3":"fr.l.road4")}
    L.dusk=cl((f.cp+(leg===2?cl((p.x-7)/26,0,1):0))/3,0,1);L.amb=1-.18*L.dusk;
    if(leg===2&&p.x>=32.3){this.toPeak(g);return}
    f.spawn-=dt;const[sx]=RD.cp[f.cp],safe=hyp(p.x-sx,p.y-RD.y(f.cp,sx))<3.2;
    if(f.spawn<=0&&!safe){f.spawn=RD.every[leg]*(.8+Math.random()*.4);const warn=RD.warn[leg],v=p.moving?(p.sprinting?3.9:p.crouch?1.15:2.3):0,lead=v*warn*(.2+Math.random()*.8);
      this.rock(g,p.x+Math.cos(p.angle)*lead,p.y+Math.sin(p.angle)*lead,warn);
      for(let i=1;i<RD.n[leg];i++){const x=cl(p.x+dir*(1.5+Math.random()*6),7,33.5);this.rock(g,x,RD.y(leg,x)+(Math.random()*2-1)*1.9,warn+i*.18)}
      this.sfx("f_rumble",1)}
    for(const k of L.rocks){const was=k.t<k.warn;k.t+=dt;const q=Math.min(1,k.t/k.warn);k.o.z=2.1*(1-q*q);
      if(was&&k.t>=k.warn){const d=hyp(p.x-k.x,p.y-k.y);this.sfx("f_rock",cl(1.3-d/12,.2,1.3));L.jerk=Math.max(L.jerk,d<4?.3:.12);
        if(d<RD.R){this.sfx("f_rockhit",1.2);vib([250,80,250]);f.red=1.2;L.rocks=[];L.items=L.items.filter(o=>!o.rk);f.lines=[];this.say(g,"fr.l.rockhit");this.cp_go(g);return}}
      if(k.t>k.warn+1.4){k.dead=true;L.items=L.items.filter(o=>o!==k.o)}}
    L.rocks=L.rocks.filter(k=>!k.dead)},
  view(g,side){const f=g.fr;f.seen[side]=true;g.mode="cine";g.fade=0;f.cine={id:"view",side,t:0};this.sfx("f_page",.8);
    f.lines=[];this.say(g,"fr.l.view."+side);
    if(Object.keys(f.seen).length>=4&&!f.peak.items.some(o=>o.id==="sbag"))f.peak.items.push({k:"fr_sbag",x:20.5,y:20.5,id:"sbag"})},
  list3(g){const f=g.fr,res=[];for(const o of g.level.items){const id=o.id;if(!id)continue;
      if(id.startsWith("view_"))res.push({o,k:"fr.tip.view",tip:"fr.tip.view",hold:0,r:1.7});else if(id==="sbag"&&f.phase==="peak")res.push({o,k:"fr.tip.sbag",tip:"fr.tip.sbag",hold:1.2,r:1.7})}
    return res},
  drawView(g,side){if(!this.sil)this.sil={scp:frSil(DECAL.m4_0[2],"#3a3236"),boil:frSil(SPR_BOILED,"#8a3440"),locust:frSil(SPR_LOCUST,"#3c3a30"),black:frSil(SPR_MON,"#14121a")};
    const R=mulberry("nesw".indexOf(side)+77),box_=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)},HZ_=H*.42;
    const sky=ctx.createLinearGradient(0,0,0,HZ_);sky.addColorStop(0,"#2a2350");sky.addColorStop(.6,"#a4505a");sky.addColorStop(1,"#f0a35a");box_(0,0,W,HZ_,sky);
    const ridge=(y,amp,col,k)=>{ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(0,H);for(let x=0;x<=W+40;x+=40)ctx.lineTo(x,y-Math.abs(Math.sin(x*k+side.charCodeAt(0)))*amp-R()*12);ctx.lineTo(W,H);ctx.fill()};
    ridge(HZ_,90,"#4a3a5a",.006);
    if(side==="n"){for(let x=W*.12;x<W*.88;x+=16+R()*16){const h=30+R()*R()*170,w=14+R()*22;box_(x,HZ_+40-h,w,h+10,"#241f38");for(let y=HZ_+46-h;y<HZ_+40;y+=10)for(let i=3;i<w-4;i+=7)if(R()<.3)box_(x+i,y,3,4,"#ffd98a")}}
    ridge(HZ_+66,34,"#22302a",.011);box_(0,HZ_+66,W,H,"#1b261d");
    for(let i=0;i<420;i++){const y=HZ_+60+R()*(H-HZ_-60),x=R()*W,k=(y-HZ_)/(H-HZ_),s=6+k*30;if(side==="w"&&x>W*.28&&x<W*.74&&y>H*.55&&y<H*.86)continue;ctx.fillStyle=i%2?"#14211a":"#213528";ctx.beginPath();ctx.moveTo(x,y-s*1.6);ctx.lineTo(x+s*.6,y);ctx.lineTo(x-s*.6,y);ctx.fill()}
    const sway=Math.sin(g.t*1.4),mon=(k,x,y,h0)=>{const c=this.sil[k],h=h0*1.7,gl=ctx.createRadialGradient(x,y-h/2,4,x,y-h/2,h*.75);gl.addColorStop(0,"rgba(235,190,160,.38)");gl.addColorStop(1,"rgba(235,190,160,0)");box_(x-h,y-h*1.3,h*2,h*1.6,gl);ctx.drawImage(c,x-h*c.width/c.height/2,y-h,h*c.width/c.height,h)};
    if(side==="w"){box_(W*.3,H*.6,W*.42,H*.22,"#3d3f45");for(let x=W*.34;x<W*.7;x+=W*.085)box_(x,H*.61,3,H*.2,"#9a9a92");
      const car=(x,y,w,c)=>{box_(x,y,w,w*.34,c);box_(x+w*.22,y-w*.2,w*.5,w*.22,c);box_(x+w*.27,y-w*.16,w*.18,w*.14,"#9fb4c8");box_(x+w*.49,y-w*.16,w*.18,w*.14,"#9fb4c8");for(const k of[.2,.78])circ(x+w*k,y+w*.34,w*.1,"#0c0c0e","#555",2)};
      box_(W*.36,H*.6,W*.13,H*.1,"#8a4a32");box_(W*.49,H*.63,W*.045,H*.07,"#c9c3b4");box_(W*.497,H*.64,W*.025,H*.025,"#9fb4c8");for(const x of[.375,.42,.51])circ(W*x,H*.705,13,"#0c0c0e","#555",2);
      car(W*.55,H*.65,W*.065,"#7a2f30");car(W*.63,H*.65,W*.065,"#3a5570");mon("black",W*.75+sway*14,H*.82,H*.11)}
    if(side==="n")mon("scp",W*.62+sway*30,H*.82,H*.17);
    if(side==="e")mon("boil",W*.55+sway*60,H*.8,H*.2);
    if(side==="s")mon("locust",W*.45+sway*45,H*.8,H*.21);
    T(t("fr.view."+side),F(30,1),W/2,H*.17,"#f6ecd8",1)},
  park(g){const f=g.fr;this.quiet();if(!f.park){f.park=frPark(g.D);f.pk={key:Math.random()*8|0,amb:0,noise:0,done:false}}
    const P=f.pk;f.phase="park";f.cine=null;f.white=0;f.end=0;f.lines=[];f.hunger=1;P.mons=[];P.chase=0;P.noise=0;f.park.items=f.park.items.filter(o=>!o.mon);
    this.enter(g,f.park,20.5,28.5,-Math.PI/2);g.mode="play";this.say(g,P.done?"fr.l.park.again":"fr.l.park")},
  mon(k,x,y,sp){return{k,x,y,sp,side:1,dir:0,step:0}},
  park_tick(g,dt){const f=g.fr,P=f.pk,p=g.player,L=g.level;
    if(!P.done&&!P.chase&&p.y<23){P.chase=22;P.mons=[this.mon("black",20.5,11,2.5)];f.lines=[];this.say(g,"fr.l.black1");this.sfx("f_spotted",1.2);this.sfx("f_black_near",1.2);vib([200,80,200])}
    for(const m of P.mons){const d=hyp(p.x-m.x,p.y-m.y);let tx=p.x,ty=p.y,sp=m.sp;
      if(P.leave>0){tx=m.k==="black"?9:32;ty=11;sp=1.6}
      else if(P.noise>0&&d>4.5){const a=g.t*.7+m.sp*9;tx=PK.car1[0]+Math.cos(a)*2.6;ty=PK.car1[1]+1.2+Math.sin(a)*1.8}
      if(hyp(tx-m.x,ty-m.y)>.3){const st=sp*dt;if(this.move(L,m,tx,ty,st)){m.step-=st;if(m.step<=0){m.step=.9;if(m.k!=="black")this.step(g,m);else this.sfx("f_step",cl(1-d/14,0,1))}}}
      if(d<.75&&!(P.leave>0)&&!DBG.f(g,"god")){this.sfx("f_spotted",1.2);vib([300,100,300]);this.park(g);f.red=1.2;f.lines=[];this.say(g,"fr.l.grab");return}}
    if(P.chase>0){P.chase-=dt;if(P.chase<=0){P.chase=0;P.done=true;P.leave=6;f.lines=[];this.say(g,"fr.l.black2","fr.l.black3")}}
    if(P.noise>0){this.loop("f_engine",cl(1.2-hyp(p.x-PK.car1[0],p.y-PK.car1[1])/20,.2,1));P.noise-=dt;if(P.noise<=0){P.noise=0;P.leave=6;this.loop("f_engine",0);f.lines=[];this.say(g,"fr.l.stall")}}
    if(P.leave>0){P.leave-=dt;if(P.leave<=0){P.leave=0;P.mons=[]}}
    const an=Math.floor(g.t*7)%4;L.items=L.items.filter(o=>!o.mon);for(const m of P.mons)L.items.push({k:m.k==="black"?"fr_black":"fr_m_"+m.k,x:m.x,y:m.y,mon:true})},
  park_list(g){const f=g.fr,P=f.pk,res=[],add=(o,k,hold,r,tip)=>res.push({o,k,hold,r:r||2,tip:tip||k});if(P.chase>0||P.noise>0)return res;
    for(const o of g.level.items){const id=o.id;if(!id)continue;
      if(id==="stone"&&!o.done)add(o,"fr.tip.stone",1,1.4);
      else if(id==="car2"){if(!P.crow)add(o,P.tkey?"fr.tip.unlock":"fr.tip.car",P.tkey?1:0)}
      else if(id==="car1"){if(P.crow){if(!P.secret)add(o,"fr.tip.pry2",0)}else if(!P.hacked)add(o,"fr.tip.hack",2.5);else add(o,"fr.tip.car",0)}
      else if(id==="iso"){if(!P.iso){if(P.crow)add(o,"fr.tip.pry",0,2.2);else add(o,"fr.tip.car",0,2.2)}else if(!P.look)add(o,"fr.tip.iso",0,2.2);else if(!P.dkey)add(o,"fr.tip.boxkey",.8,2.2)}
      else if(id==="cab")add(o,P.dkey?"fr.tip.drive":"fr.tip.cab",P.dkey?1:0)}
    return res},
  park_obj(g){const P=g.fr.pk;return t(P.chase>0?"fr.obj.run":P.noise>0?"fr.obj.hide":P.dkey?"fr.obj.drive":P.look?"fr.obj.boxkey":P.iso?"fr.obj.iso":P.crow?"fr.obj.pry":P.tkey?"fr.obj.trunk":P.need?"fr.obj.keys2":"fr.obj.cars")},
  park_use(g,k,o){const f=g.fr,P=f.pk,say=(...a)=>{f.lines=[];this.say(g,...a)};g.interact=null;
    if(k==="fr.tip.car"){P.need=true;say("fr.l.locked","fr.l.locked2")}
    else if(k==="fr.tip.cab"){P.need=true;say("fr.l.cab")}
    else if(k==="fr.tip.stone"){o.done=true;this.sfx("f_stone",1);if(o.i===P.key){o.k="fr_stone1";P.tkey=true;say("fr.l.stonekey")}else say("fr.l.stonenone")}
    else if(k==="fr.tip.hack"){P.hacked=true;P.need=true;P.noise=24;P.leave=0;P.mons=[this.mon("boil",10,29,2.55),this.mon("locust",31,28,2.65),this.mon("black",10,11,2.5)];this.sfx("f_engine",1);say("fr.l.hack1","fr.l.hack2")}
    else if(k==="fr.tip.unlock"){o.k="fr_car2o";P.crow=true;this.sfx("f_trunk",1.1);say("fr.l.bag","fr.l.crow")}
    else if(k==="fr.tip.pry")this.pry(g,"iso")
    else if(k==="fr.tip.pry2"){if(TOUCH)this.captcha(g);else this.pry(g,"car1")}
    else if(k==="fr.tip.iso"){P.look=true;say("fr.l.iso1","fr.l.iso2")}
    else if(k==="fr.tip.boxkey"){P.dkey=true;this.sfx("f_page",1);say("fr.l.boxkey")}
    else if(k==="fr.tip.drive"){f.phase="drive";f.end=9;g.fade=1.4;this.sfx("f_engine",1);say("fr.l.drive1","fr.l.drive2")}},
  modal(g,c){g.mode="cine";g.fade=0;g.interact=null;g.hold=0;g.touch.reset();keys.clear();g.fr.lines=[];g.fr.cine=c},
  pry(g,target){const hard=target==="car1";this.modal(g,{id:"pry",t:0,target,n:0,need:hard?100:30,decay:hard?1.5:0,hit:0})},
  captcha(g){this.modal(g,{id:"captcha",t:0,round:0,need:7,bad:0});this.cap_new(g.fr.cine)},
  cap_new(c){const kinds=["locust","black","boil","stand","bottle","rock","tree"],target=kinds[Math.random()*kinds.length|0],n=2+(Math.random()*3|0),other=kinds.filter(k=>k!==target),
      cells=Array.from({length:9},(_,i)=>i<n?target:other[Math.random()*other.length|0]);
    for(let i=8;i>0;i--){const j=Math.random()*(i+1)|0;[cells[i],cells[j]]=[cells[j],cells[i]]}Object.assign(c,{target,cells,sel:Array(9).fill(false)})},
  capR(){const s=124,x=W/2-(s*3+16)/2;return{cell:i=>rect(x+(i%3)*(s+8),176+Math.floor(i/3)*(s+8),s,s),ok:rect(W/2-110,576,220,48),quit:rect(x+s*3+30,96,120,44),x,s}},
  quitR(){return rect(W/2-90,H-130,180,48)},
  opened(g,target){const f=g.fr,P=f.pk;f.cine=null;g.mode="play";g.fade=0;this.sfx("f_trunk",1.2);vib([100,60,200]);
    const o=f.park.items.find(o=>o.id===target);
    if(target==="iso"){o.k="fr_iso1";P.iso=true;f.lines=[];this.say(g,"fr.l.isoopen")}
    else{o.k="fr_car1o";P.secret=true;this.modal(g,{id:"eye",t:0,n:0})}},
  modal_tap(g,key,p){const f=g.fr,c=f.cine,back=()=>{f.cine=null;g.mode="play"};
    if(c.id==="eye"){if(c.t<.8)return;if(++c.n>=5){this.quiet();back();this.say(g,"fr.l.photo","fr.l.photo2");g.pause(true)}return}
    if(c.t<.4)return;
    if(c.id==="pry"){if(key){if(key==="KeyE"||key==="Escape")back();return}if(p&&inR(this.quitR(),p))return back();
      c.n++;c.hit=.12;this.sfx("f_crowbar",.7);if(c.n>=c.need)this.opened(g,c.target);return}
    if(key==="Escape")return back();if(!p)return;const R=this.capR();
    if(inR(R.quit,p))return back();
    for(let i=0;i<9;i++)if(inR(R.cell(i),p)){c.sel[i]=!c.sel[i];return}
    if(inR(R.ok,p)){if(c.cells.every((k,i)=>(k===c.target)===c.sel[i])){c.bad=0;if(++c.round>=c.need){this.opened(g,"car1");return}}else c.bad=1.6;this.cap_new(c)}},
  tiles(){if(this.tl)return this.tl;const mk=fn=>{const c=document.createElement("canvas");c.width=c.height=124;const x=c.getContext("2d");x.fillStyle="#b9b4a8";x.fillRect(0,0,124,124);x.fillStyle="#8c877c";x.fillRect(0,96,124,28);fn(x);return c},
      fit=(x,im)=>{const k=Math.min(108/im.width,112/im.height);x.drawImage(im,62-im.width*k/2,118-im.height*k,im.width*k,im.height*k)},sil=(sp,col)=>mk(x=>fit(x,frSil(sp,col)));
    return this.tl={locust:sil(SPR_LOCUST,"#4a4636"),black:sil(SPR_MON,"#1c1a22"),boil:sil(SPR_BOILED,"#b84652"),bottle:sil(DECAL.fr_bottle[2],"#4a8a5a"),rock:sil(DECAL.fr_boulder[2],"#8a8378"),tree:sil(DECAL.fr_pine[2],"#2e5a34"),
      stand:mk(x=>{x.fillStyle="#7a5a3a";x.fillRect(28,48,68,62);x.fillStyle="#54391f";x.fillRect(22,40,80,10);x.fillRect(32,110,9,10);x.fillRect(83,110,9,10);for(const y of[58,84]){x.fillStyle="#8a6a46";x.fillRect(34,y,56,20);x.fillStyle="#d9c36a";x.fillRect(56,y+8,12,4)}})}},
  drawModal(g,c){const quit=(r,s)=>{box(r,"#242428","#8a8480",2);T(s,F(20),r.x+r.w/2,r.y+r.h/2,"#eee",1)};
    if(c.id==="eye"){const a=cl(c.t/.5,0,1),bl=(c.t%4.3)>4.1?.12:1,cx=W-40,cy=H*.44;ctx.globalAlpha=a;ctx.fillStyle="#fff";ctx.fillRect(0,0,W,H);ctx.save();
      const eye=()=>{ctx.beginPath();ctx.moveTo(cx-300,cy);ctx.quadraticCurveTo(cx-40,cy-190*bl,cx+190,cy);ctx.quadraticCurveTo(cx-40,cy+160*bl,cx-300,cy)};
      eye();ctx.fillStyle="#e9e4df";ctx.fill();ctx.clip();ctx.strokeStyle="#b8605a";ctx.lineWidth=2;for(let i=0;i<9;i++){ctx.beginPath();ctx.moveTo(cx-290,cy+(i-4)*9);ctx.quadraticCurveTo(cx-200,cy+(i-4)*30,cx-130,cy+(i-4)*16);ctx.stroke()}
      const ix=cx-70+Math.sin(c.t*.8)*9,iy=cy+Math.sin(c.t*1.3)*5;circ(ix,iy,96,"#4a2c1c","#1a0e08",6);for(let i=0;i<36;i++){ctx.strokeStyle=i%2?"#6a4428":"#33190e";ctx.beginPath();ctx.moveTo(ix+Math.cos(i*.175)*44,iy+Math.sin(i*.175)*44);ctx.lineTo(ix+Math.cos(i*.175)*90,iy+Math.sin(i*.175)*90);ctx.stroke()}
      circ(ix,iy,44+Math.sin(c.t*2.1)*4,"#050303");circ(ix-24,iy-28,13,"#fff");ctx.restore();eye();ctx.strokeStyle="#241410";ctx.lineWidth=9;ctx.stroke();
      for(let i=0;i<14;i++){const q=i/13,x=(1-q)*(1-q)*(cx-300)+2*q*(1-q)*(cx-40)+q*q*(cx+190),y=(1-q)*(1-q)*cy+2*q*(1-q)*(cy-190*bl)+q*q*cy;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-22,y-38);ctx.stroke()}
      for(let i=0;i<5;i++)circ(W/2-60+i*30,H-60,6,i<c.n?"#333":"#ddd");ctx.globalAlpha=1;return}
    ctx.fillStyle="rgba(0,0,0,.84)";ctx.fillRect(0,0,W,H);
    if(c.id==="pry"){const sh=c.hit>0?(Math.random()-.5)*16:0;T(t(TOUCH?"fr.pry.tap":"fr.pry.click"),F(44,1),W/2+sh,170,"#f0e2b0",1);
      ctx.save();ctx.translate(W/2+sh,330);ctx.rotate(c.hit>0?-.28:-.08);ctx.fillStyle="#9aa0a6";ctx.fillRect(-190,-11,350,22);ctx.strokeStyle="#9aa0a6";ctx.lineWidth=22;ctx.beginPath();ctx.arc(160,-34,34,-.4,Math.PI/2);ctx.stroke();ctx.fillStyle="#b03a30";ctx.fillRect(-190,-13,90,26);ctx.restore();
      ctx.fillStyle="#2a2a2a";ctx.fillRect(W/2-250,450,500,30);ctx.fillStyle="#c9a24a";ctx.fillRect(W/2-250,450,500*cl(c.n/c.need,0,1),30);T(Math.floor(c.n)+" / "+c.need,F(28,1),W/2,520,"#fff",1);
      quit(this.quitR(),t("fr.quit"));if(!TOUCH)T(t("fr.quit.key"),F(18),W/2,H-50,"#999",1);return}
    const R=this.capR(),im=this.tiles();T(t("fr.cap.title"),F(34,1),W/2,62,"#f0f0f0",1);T(t("fr.cap.task",{x:t("fr.cap."+c.target)}),F(24),W/2,108,"#f0e2b0",1);T(t("fr.cap.n",{n:c.round+1,m:c.need}),F(20),W/2,144,c.bad>0?"#ff6a5a":"#aaa",1);
    for(let i=0;i<9;i++){const r=R.cell(i);ctx.drawImage(im[c.cells[i]],r.x,r.y,r.w,r.h);if(c.sel[i]){ctx.fillStyle="rgba(60,120,255,.34)";ctx.fillRect(r.x,r.y,r.w,r.h);ctx.strokeStyle="#4a86ff";ctx.lineWidth=6;ctx.strokeRect(r.x+3,r.y+3,r.w-6,r.h-6)}}
    quit(R.ok,t("fr.cap.ok"));quit(R.quit,t("fr.quit"));if(c.bad>0)T(t("fr.cap.bad"),F(22),W/2,650,"#ff6a5a",1)},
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

  update(g,dt){const f=g.fr,c=f.cine,L=g.level,p=g.player;c.t+=dt;if(c.id==="ending"||c.id==="view")return;if(c.id==="pry"){c.hit-=dt;c.n=Math.max(0,c.n-c.decay*dt);return}if(c.id==="captcha"){c.bad-=dt;return}if(c.id==="eye"){this.loop("f_eye",.9);return}g.fade=Math.max(0,g.fade-dt*1.5);L.jerk=Math.max(0,L.jerk-dt);p.cam=[p.x,p.y];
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
  skip(g,key,p){const c=g.fr.cine;if(!c)return;if(c.id==="pry"||c.id==="captcha"||c.id==="eye")return this.modal_tap(g,key,p);if(c.t<.6)return;if(c.id==="ending"){if(c.t<1.5)return;if(key==="Escape")g.exit="menu";else this.begin(g);return}if(c.id==="view"){g.fr.cine=null;g.mode="play";return}if(c.id==="intro"){g.fr.lines=[];this.wake(g)}else{g.fr.elec=true;g.fr.cine=null;this.morning(g)}},

  light(g){g.light=1;g.fstate="normal";return true},
  onUpdate(g,dt){const f=g.fr,p=g.player;if(!f)return;
    if(f.phase==="house"&&f.got.doc1&&f.got.doc2&&f.got.closet&&g.mode==="play"){f.phase="gather";this.say(g,"fr.l.evening")}
    if(f.lines.length&&g.mode!=="note"){f.lines[0].t-=dt;if(f.lines[0].t<=0)f.lines.shift()}
    f.white=Math.max(0,f.white-(g.mode==="play"?dt*.6:0));
    if(g.mode==="play"&&f.cine)g.mode="cine";
    if(g.mode==="cine"){if(f.cine)this.update(g,dt);return}
    if(g.mode!=="play")return;
    if(g.level.road||g.level.peak||g.level.park){this.mt_tick(g,dt);return}
    const far=f.far&&(g.level===f.far||g.level===f.house),L=g.level,W=far?f.far:f.woods,out=L===W;L.jerk=Math.max(0,L.jerk-dt);p.cr=cl((p.cr||0)+(p.crouch?1:-1)*dt/.15,0,1);
    if(f.page){const n=f.page;f.page=n<3?n+1:0;g.readNote("fr.diary"+n);this.sfx("f_page",1);if(n===3){f.read=true;this.say(g,"fr.l.diary")}return}
    if(f.phase==="day"){f.time+=dt;f.hunger=Math.max(.05,f.hunger-dt*.0004);W.dusk=cl((f.time-150)/120,0,1);W.amb=1-.45*W.dusk;if(f.lit)W.amb=Math.max(.45,W.amb-.1)}
    f.tent.amb=f.tent.night?.34:1-.3*f.woods.dusk;
    if(f.phase==="gather")f.far.dusk=Math.min(.75,f.far.dusk+dt*.05),f.far.amb=Math.max(.55,f.far.amb-dt*.03);
    if(L===f.far){const b=this.inBush(g);if(b&&!f.bush)this.sfx("f_bush",.8);f.bush=b}
    this.loop("f_fence",L===f.far?cl(1-(35-p.y)/9,0,1):0);
    if(p.moving&&!p.hidden){f.step+=dt*(p.sprinting?1.7:1);if(f.step>.46){f.step=0;this.sfx("f_step",p.sprinting?.8:.5)}}
    if(p.torch){p.charge=Math.max(0,p.charge-dt/600);if(p.charge<=0)p.torch=false}
    const night=f.phase==="night"||f.phase==="night2"||f.phase==="sleep";
    this.loop("f_wind",night?0:out?.55:.25);this.loop("f_night",night?(out?.7:.55):0);
    this.loop("f_fire",f.lit&&!far?(out?cl(1-hyp(p.x-FR.FIRE[0],p.y-FR.FIRE[1])/9,0,1):0):0);
    if(f.lit){const o=f.woods.items.find(o=>o.id==="fire");o.k=Math.floor(g.t*7)%2?"fr_fire1":"fr_fire2"}
    if(f.stomach>0){f.stomach-=dt;if(f.stomach<=0){this.sfx("f_stomach",1);this.say(g,"fr.l.stomach")}}
    if(f.phase==="night2"){this.night_tick(g,dt);if(g.mode!=="play")return}
    if(f.phase==="night"&&f.shadow){const s=f.shadow;s.t+=dt;s.a+=s.dir*dt*(Math.sin(s.t*.9)>-.6?1:0);s.bob=Math.abs(Math.sin(s.t*3.2))*.035;if(s.a>.9)s.dir=-Math.abs(s.dir);if(s.a<-4)s.dir=Math.abs(s.dir);s.w=.5+Math.sin(s.t*.37)*.12;
      s.snd=(s.snd||1.5)-dt;if(s.snd<=0){s.snd=6+Math.random()*3;this.sfx("f_black_near",.9,Math.sin(s.a-p.angle))}}
    if(f.end>0){f.end-=dt;if(f.end<=0)this.road(g,0);return}
    const it=g.interact,A=it&&it.o;
    if(it&&it.hold&&this.held(g)){g.hold+=dt*2/it.hold;if(g.hold>=2){g.hold=0;this.done(g,it.k,A)}}else g.hold=0},

  list(g){const f=g.fr,out=g.level===f.woods,day=f.phase==="day",night=f.phase==="night",mor=f.phase==="morning",res=[];
    if(g.level.park)return this.park_list(g);if(g.level.road||g.level.peak)return this.list3(g);
    if(g.level===f.far||g.level===f.house)return this.list2(g);
    if(f.phase==="search"){for(const o of g.level.items){const id=o.id;if(!id)continue;
        if(out){if(id==="tent")res.push({o,k:"fr.tip.tent",tip:"fr.tip.tent",hold:0,r:2.1});else if(id.startsWith("try_"))res.push({o,k:"fr.tip.try",tip:"fr.tip.try",hold:1.2,r:2});else if(id==="path")res.push({o,k:"fr.tip.path",tip:"fr.tip.path",hold:0,r:1.8})}
        else if(id==="diary")res.push({o,k:"fr.tip.diary",tip:"fr.tip.diary",hold:0,r:1.5})}return res}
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
  list2(g){const f=g.fr,res=[],add=(o,k,hold,r)=>res.push({o,k,hold,r:r||1.5,tip:k});
    for(const o of g.level.items){const id=o.id;if(!id)continue;
      if(id==="house")add(o,"fr.tip.climb",f.phase==="night2"?.5:0,2.4);
      else if(id==="food"&&f.phase==="gather"&&o.k==="fr_bush")add(o,"fr.tip.gather",1);
      else if(id==="glass")add(o,"fr.tip.glass",.4);
      else if(id==="bed"&&f.phase==="sleep")add(o,"fr.tip.sleep",1.2);
      else if(id==="closet"&&!f.got.closet)add(o,"fr.tip.closet",1);
      else if(id==="coffee")add(o,"fr.tip.coffee",0);else if(id==="rifle")add(o,"fr.tip.rifle",0);
      else if(id==="doc1"||id==="doc2")add(o,"fr.tip.doc",0)}
    return res},
  bkLook(g){const p=g.player;let best=null,bd=9;
    for(const it of this.list(g)){const dx=it.o.x-p.x,dy=it.o.y-p.y,d=hyp(dx,dy);if(d>it.r)continue;const a=Math.abs(angD(Math.atan2(dy,dx),p.angle));if(a>.85&&d>.6)continue;if(d+a<bd){bd=d+a;best=it}}
    if(best)return best;
    if(g.level.tent||g.level.house){const[dist,v]=g.cast(p.x,p.y,Math.cos(p.angle),Math.sin(p.angle));if(v===3&&dist<1.3&&g.fr.phase!=="night"&&g.fr.phase!=="sleep")return{k:"fr.tip.out",tip:"fr.tip.out"}}
    if(g.level===g.fr.far&&g.fr.phase!=="night2"){const[dist,v,,,mx]=g.cast(p.x,p.y,Math.cos(p.angle),Math.sin(p.angle));if(v===5&&dist<1.7){const k=mx>=19&&mx<=21?"fr.tip.gate":"fr.tip.fence";return{k,tip:k}}}
    return null},
  bkUse(g,it){const f=g.fr;
    if(it.hold)return true;
    if(g.level.park)this.park_use(g,it.k,it.o);
    else if(it.k==="fr.tip.view")this.view(g,it.o.id.slice(5));
    else if(it.k==="fr.tip.tent")this.toTent(g);
    else if(it.k==="fr.tip.out"){if(g.level===f.house)this.leaveHouse(g);else this.toWoods(g,FR.TENT[0],FR.TENT[1]+1.4,Math.PI/2)}
    else if(it.k==="fr.tip.path")this.toFar(g);
    else if(it.k==="fr.tip.climb")this.toHouse(g);
    else if(it.k==="fr.tip.gate"){f.gate=true;this.sfx("f_zap",1);this.say(g,"fr.l.gate")}
    else if(it.k==="fr.tip.fence"){this.sfx("f_zap",1);this.say(g,"fr.l.fence")}
    else if(it.k==="fr.tip.coffee")this.say(g,"fr.l.coffee");
    else if(it.k==="fr.tip.rifle")this.say(g,"fr.l.rifle");
    else if(it.k==="fr.tip.doc"){const id=it.o.id;g.readNote("fr."+id);this.sfx("f_page",1);f.got[id]=true}
    else if(it.k==="fr.tip.diary")f.page=1;
    return true},
  done(g,k,o){const f=g.fr,W=f.woods,drop=()=>{g.level.items=g.level.items.filter(x=>x!==o);g.interact=null};
    if(g.level.park)return this.park_use(g,k,o);
    if(k==="fr.tip.sbag"){g.interact=null;f.phase="day4";f.peak.dusk=0;f.peak.amb=1;f.peak.items=f.peak.items.filter(x=>x!==o);g.fade=2.2;f.lines=[];this.say(g,"fr.l.day4a","fr.l.day4b");f.end=10;return}
    const eat=(n,line)=>{f.hunger=Math.min(1,f.hunger+n);this.sfx("f_eat",1);this.say(g,line)};
    if(k==="fr.tip.wood"){f.wood++;this.sfx("f_wood",1);drop()}
    else if(k==="fr.tip.leaf"){f.leaf++;this.sfx("f_wood",.6);drop()}
    else if(k==="fr.tip.berry"){o.k="fr_bush0";g.interact=null;eat(.1,"fr.l.berry")}
    else if(k==="fr.tip.apple"){drop();eat(.15,"fr.l.apple")}
    else if(k==="fr.tip.spoiled"){drop();f.ate=true;f.stomach=14;eat(.65,"fr.l.spoiled")}
    else if(k==="fr.tip.fire"){if(f.wood<FR.WOOD||f.leaf<FR.LEAF){this.say(g,"fr.l.nowood");g.interact=null}else{f.lit=true;this.sfx("f_wood",1);this.say(g,"fr.l.fire")}}
    else if(k==="fr.tip.sleep"&&f.phase!=="sleep"){if(!f.lit)this.say(g,"fr.l.nofire");else if(f.hunger<.5)this.say(g,"fr.l.hungry");else this.night(g);g.interact=null}
    else if(k==="fr.tip.search"){o.done=true;g.interact=null;const n=f.tent.items.filter(x=>x.done).length;this.sfx("f_wood",.7);
      if(n>f.knifeAt){f.knife=true;this.say(g,"fr.l.knife");this.pylon(g)}else this.say(g,"fr.l.empty")}
    else if(k==="fr.tip.trash"){f.trash++;this.sfx("f_wood",.6);drop()}
    else if(k==="fr.tip.take"){drop();f.carry=true;this.say(g,"fr.l.take")}
    else if(k==="fr.tip.pit"){f.carry=false;g.interact=null;this.sfx("f_wood",1);this.say(g,"fr.l.done1","fr.l.done2");this.day2(g)}
    else if(k==="fr.tip.try"){const id=o.id;delete o.id;g.interact=null;f.tries++;this.sfx("f_bush",.8);this.say(g,"fr.l."+id);if(f.tries===2&&!f.path)this.openPath(g)}
    else if(k==="fr.tip.climb")this.caught(g);
    else if(k==="fr.tip.glass"){f.bottles=(f.bottles|0)+1;this.sfx("f_wood",.6);drop()}
    else if(k==="fr.tip.closet"){o.k="fr_closet1";f.got.closet=true;g.interact=null;this.sfx("f_closet",1.2);g.flash_t=0;g.level.jerk=.5;vib([200]);this.say(g,"fr.l.corpse")}
    else if(k==="fr.tip.gather"){o.k="fr_bush0";g.interact=null;f.food++;this.sfx("f_eat",.8);f.hunger=Math.min(1,f.hunger+.05);if(f.food>=FR.FOOD)this.night2(g)}
    else if(k==="fr.tip.sleep"){f.phase="done";g.interact=null;f.house.night=false;f.house.amb=1;f.house.dusk=0;f.far.night=false;f.far.amb=1;f.far.dusk=0;g.fade=1.6;f.lines=[];this.say(g,"fr.l.day3a","fr.l.day3b");f.end=8}},
  caught(g){const f=g.fr,m=f.mons.find(m=>m.chase);if(m){f.lines=[];g.kill({type:m.type})}else this.toHouse(g)},
  checkWin(){return false},
  onPlayerHit(g){g.lives=Math.max(g.lives,2)},

  objectives(g){const f=g.fr,o=[];
    if(f.phase==="day"){if(f.hunger<.5)o.push(t("fr.obj.eat"));if(!f.lit){if(f.wood<FR.WOOD)o.push(t("fr.obj.wood",{n:f.wood}));if(f.leaf<FR.LEAF)o.push(t("fr.obj.leaf",{n:f.leaf}));if(f.wood>=FR.WOOD&&f.leaf>=FR.LEAF)o.push(t("fr.obj.fire"))}
      if(f.lit&&f.hunger>=.5)o.push(t("fr.obj.sleep"));if(!f.read)o.push(t("fr.obj.tent"))}
    else if(f.phase==="night")o.push(t("fr.obj.knife"));
    else if(f.phase==="search")o.push(f.path?t("fr.obj.path"):t("fr.obj.exit",{n:f.tries}));
    else if(f.phase==="house"){if(g.level===f.house)o.push(t("fr.obj.docs",{n:(f.got.doc1?1:0)+(f.got.doc2?1:0)}),...f.got.closet?[]:[t("fr.obj.closet")]);else o.push(t(f.gate?"fr.obj.around":"fr.obj.south"))}
    else if(f.phase==="gather")o.push(t("fr.obj.gather",{n:f.food}));
    else if(f.phase==="night2"){o.push(t("fr.obj.home"),t("fr.obj.glass",{n:f.bottles}));if(!TOUCH)o.push(t("fr.obj.keys"))}
    else if(f.phase==="sleep")o.push(t("fr.obj.sleep"));
    else if(f.phase==="park")o.push(this.park_obj(g));
    else if(f.phase==="road")o.push(t("fr.obj.top"),t("fr.obj.cp",{n:f.cp+1}));
    else if(f.phase==="peak"){const n=Object.keys(f.seen).length;o.push(n<4?t("fr.obj.look",{n}):t("fr.obj.sbag"))}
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
    if(f.phase==="night2"){let top=0;for(const m of f.mons){const v=m.chase?1:m.sus;top=Math.max(top,v);if(v<.05)continue;const rel=Math.atan2(m.y-p.y,m.x-p.x)-p.angle,x=W/2+Math.sin(rel)*210,y=H/2-Math.cos(rel)*170;
        circ(x,y,17,"rgba(0,0,0,.6)",m.chase?"#ff3a2a":"#e8c34a",3);ctx.fillStyle=m.chase?"#ff3a2a":"#e8c34a";ctx.fillRect(x-4,y+11-22*v,8,22*v)}
      if(f.hunt){const gr=ctx.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,H*.95);gr.addColorStop(0,"rgba(120,0,0,0)");gr.addColorStop(1,`rgba(160,0,0,${.45+.2*Math.sin(g.t*8)})`);ctx.fillStyle=gr;ctx.fillRect(0,0,W,H)}
      const s=f.hunt?"fr.st.seen":f.bush?"fr.st.hidden":top>.05?"fr.st.near":null;if(s)T(t(s),F(26,1),W/2,TOUCH?140:44,f.hunt?"#ff6a5a":f.bush?"#9fe09a":"#f0d070",1);
      if(f.cramp){ctx.fillStyle=`rgba(90,0,0,${.25+.15*Math.sin(g.t*5)})`;ctx.fillRect(0,0,W,H)}}
    if(f.phase==="road"&&g.level.rocks){if(f.red>0){ctx.fillStyle=`rgba(140,0,0,${Math.min(.75,f.red*.7)})`;ctx.fillRect(0,0,W,H)}
      const live=g.level.rocks.filter(k=>k.t<k.warn);if(live.length){const hot=live.some(k=>hyp(p.x-k.x,p.y-k.y)<RD.R+.1);T(t(hot?"fr.st.move":"fr.st.rocks"),F(hot?34:26,1),W/2,TOUCH?140:44,hot?"#ff5a4a":"#f0d070",1)}}
    if(f.phase==="park"){const P=f.pk;if(f.red>0){ctx.fillStyle=`rgba(140,0,0,${Math.min(.75,f.red*.7)})`;ctx.fillRect(0,0,W,H)}
      if(P.chase>0||P.noise>0){T(t(P.chase>0?"fr.st.run":"fr.st.noise"),F(34,1),W/2,TOUCH?140:44,"#ff5a4a",1);for(const m of P.mons){const rel=Math.atan2(m.y-p.y,m.x-p.x)-p.angle;circ(W/2+Math.sin(rel)*210,H/2-Math.cos(rel)*170,11,"rgba(0,0,0,.6)","#ff3a2a",3)}}}
    if(g.hold>0){ctx.fillStyle="#1e1e1e";ctx.fillRect(W/2-100,H-106,200,8);ctx.fillStyle="#f0f0f0";ctx.fillRect(W/2-100,H-106,100*g.hold,8)}
    const it=g.interact;if(g.mode==="play"&&it)T(t(it.tip),F(28,1),W/2,H-80,0,1);
    this.subtitle(g,TOUCH?TOUCH_SUB:H-138);
    if(f.white>0){ctx.fillStyle=`rgba(255,250,235,${Math.min(1,f.white)})`;ctx.fillRect(0,0,W,H)}
    if(g.mode==="play"&&!TOUCH&&!locked)T(t("hud.click"),F(22),W/2,H-220,"#d0d0d0",1)},
  draw(g){const f=g.fr,h=Math.round(H*.1),c=f.cine;
    if(c&&c.id==="ending"){const a=cl(c.t/1.2,0,1);ctx.fillStyle="#000";ctx.fillRect(0,0,W,H);T(t("fr.end1.title"),F(72,1),W/2,H/2-90,"#f0ece6",1,a);T(t("fr.end1.sub"),F(26,1),W/2,H/2-20,"#b03a30",1,a);T(t("fr.end1.text"),F(24),W/2,H/2+36,"#bdb8b2",1,a);
      if(c.t>1.5)T(t(TOUCH?"fr.end1.tap":"fr.end1.keys"),F(22),W/2,H-90,"#8a8480",1);return}
    if(c&&(c.id==="pry"||c.id==="captcha"||c.id==="eye")){this.drawModal(g,c);return}
    if(c&&c.id==="view"){this.drawView(g,c.side);ctx.fillStyle="#000";ctx.fillRect(0,0,W,h);ctx.fillRect(0,H-h,W,h);this.subtitle(g,H-h-30);T(t(TOUCH?"bk.cine.tap":"bk.cine.skip"),F(18),W/2,H-h/2-9,"#999",1);return}
    if(f.white>0){ctx.fillStyle=`rgba(255,250,235,${Math.min(1,f.white)})`;ctx.fillRect(0,0,W,H)}
    if(g.flash_t>0){ctx.fillStyle=`rgba(210,230,255,${Math.min(1,g.flash_t*2)})`;ctx.fillRect(0,0,W,H)}
    if(g.fade>0){ctx.fillStyle=`rgba(0,0,0,${Math.min(1,g.fade)})`;ctx.fillRect(0,0,W,H)}
    ctx.fillStyle="#000";ctx.fillRect(0,0,W,h);ctx.fillRect(0,H-h,W,h);this.subtitle(g,H-h-30);
    T(t(TOUCH?"bk.cine.tap":"bk.cine.skip"),F(18),W/2,H-h/2-9,"#999",1)}};
