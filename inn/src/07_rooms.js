/* ============================================================
   07 ROOMS — 客室 101-104 / 201-204
   共通の間取り(反転あり)に、広さ・寝具・色・家具で個性を付ける。
   ローカル座標: X 0..6.75(反転時は折り返し) / Z はワールドそのまま
   ============================================================ */
const RS={ /* t: single/double/twin */
 101:{t:'single',name:'シングル',wall:0xe2d2a4,low:0x7a5a3c,carpet:0x6f3f34,cover:0x8a3a30,cover2:0xe4cf98,curtain:0x9a4636,wood:0x8a5f3c,lamp:0x3f6b5e,seat:0x8a3a30,towel:0xf0e6d0,bath:0xe9dcc0,theme:'canoe'},
 102:{t:'double',name:'ダブル',wall:0xd3d5bc,low:0x5a6f5c,carpet:0x4f5f50,cover:0x3f5f4a,cover2:0xd9c99a,curtain:0x55704e,wood:0x74492e,lamp:0xb0713a,seat:0x4f6a4a,towel:0xd8e0c4,bath:0xc4d4c6,theme:'forest'},
 103:{t:'twin',name:'ツイン',wall:0xe6cfa2,low:0x9a6a3e,carpet:0x76572f,cover:0xb7853a,cover2:0x5d3a24,curtain:0xb98a45,wood:0xa8713f,lamp:0x4f6a7a,seat:0xb7853a,towel:0xe9d3a0,bath:0xe8d8b4,theme:'harvest'},
 104:{t:'double',name:'ダブル',wall:0xc9d0cc,low:0x4c6470,carpet:0x47586a,cover:0x3f5a74,cover2:0xd8d4c0,curtain:0x4a6880,wood:0x8a5f3c,lamp:0xc9b27a,seat:0x3f5a74,towel:0xc7dadb,bath:0xc2d2d6,theme:'lake'},
 201:{t:'single',name:'シングル（書斎つき）',wall:0xd9c6a6,low:0x5a3a2a,carpet:0x5c3030,cover:0x5a3040,cover2:0xd8bd8a,curtain:0x6a3040,wood:0x5e3a24,lamp:0x5a3040,seat:0x6a3040,towel:0xe6d4c0,bath:0xe0cfc0,theme:'study'},
 202:{t:'twin',name:'ツイン',wall:0xdcd9c0,low:0x7d8b6b,carpet:0x667052,cover:0x6b7a52,cover2:0xefe2c0,curtain:0x7d8b5b,wood:0xb5905f,lamp:0xa8523c,seat:0x6b7a52,towel:0xf0e6d0,bath:0xd2dcc4,theme:'meadow'},
 203:{t:'double',name:'ダブル',wall:0xe5c9a8,low:0x8a4a34,carpet:0x7a4030,cover:0xa8522f,cover2:0xf0d6a0,curtain:0xa85a34,wood:0x74492e,lamp:0x5c6b48,seat:0xa8522f,towel:0xf0d8c0,bath:0xecd4bc,theme:'sunset'},
 204:{t:'double',name:'ダブル（角部屋・上級）',wall:0xd6c79c,low:0x3f4f40,carpet:0x6a2424,cover:0x6e2422,cover2:0xd8b667,curtain:0x6e2422,wood:0x4e2f1b,lamp:0xb08d4c,seat:0x2f4f44,towel:0xf6efe0,bath:0xd8d4c4,theme:'deluxe',lux:1}};
function guestRoom(r){const S=RS[r.no],id=r.k,F=r.F,W=RW,mir=r.m,ox=r.x;inZone(id);r.type=S.t;
 const X=x=>mir?W-x:x,wx=x=>ox+X(x),Rg=(a,b)=>mir?[W-b,W-a]:[a,b],p_=(o,x,y,z,ry=0)=>P(o,wx(x),y,z,mir?-ry:ry),ps=(o,x,y,z,ry=0)=>PS(o,wx(x),y,z,mir?-ry:ry);
 const T=S.wood,inW={m:r.no%2?'damask':'plaster',c:S.wall,low:{m:'wood',c:S.low,h:FY+.95},trim:{base:T,crown:0xefe6d0,rail:true}},baW={m:'plaster',c:0xebe6d6,low:{m:'tile',c:S.bath,h:FY+1.5},trim:{crown:0xefe6d0}};
 const b=new B(),zC=-10.775,zN=-17,win=[{a0:roomWinX(r)-1.1,a1:roomWinX(r)+1.1,y0:FY+.75,y1:FY+2.2}],dr=[{a0:roomDoorX(r)-.48,a1:roomDoorX(r)+.48,y0:FY,y1:FY+2.1}];
 /* 四方の面。端の部屋は外壁(厚み.2)、隣室境は厚み.15 */
 const wl=ox<=-15.9?.2:.075,wr=ox+W>=15.9?.2:.075,xl=ox+wl,xr=ox+W-wr;
 const bA=Rg(0,2.6),bx0=ox+Math.max(bA[0],wl),bx1=ox+Math.min(bA[1],W-wr);
 face(b,'x',xl,xr,zN,FY,CEIL,win,inW,1);
 const cA=Rg(2.72,W);face(b,'x',ox+Math.max(cA[0],wl),ox+Math.min(cA[1],W-wr),zC,FY,CEIL,dr,inW,-1);face(b,'x',bx0,bx1,zC,FY,CEIL,[],baW,-1);
 const side=(x,s,isB)=>{const sw=r.no===201&&s>0?[{a0:-15.75,a1:-14.45,y0:FY+.75,y1:FY+2.2}]:[];if(isB){face(b,'z',zN,-13.32,x,FY,CEIL,sw,inW,s);face(b,'z',-13.2,zC,x,FY,CEIL,[],baW,s)}else face(b,'z',zN,zC,x,FY,CEIL,sw,inW,s)};
 side(xl,1,!mir);side(xr,-1,mir);
 if(!mir||ox>-15.9){}/* 隣室との境の当たり */
 if(ox>-15.9&&ox!==2.5)addCol(ox-.075,ox+.075,F.y0,F.y1,-17.2,-10.7,'party');
 /* 浴室の壁 */
 const q0=ox+Math.min(X(2.6),X(2.72)),q1=ox+Math.max(X(2.6),X(2.72)),bd=[{a0:-12.86,a1:-12.02,y0:FY,y1:FY+2.05}];
 wall(b,'z',-13.32,zC,q0,q1,FY,CEIL,bd,mir?baW:inW,mir?inW:baW,{rev:{m:'wood',c:T}});
 wall(b,'x',bx0,bx1,-13.32,-13.2,FY,CEIL,[],baW,inW);
 floorQ(b,S.lux?'parquet':'carpet',S.lux?0x8a5630:S.carpet,xl-.05,xr+.05,zN,zC);floorQ(b,'tile',S.bath,bx0,bx1,-13.2,zC,FY+.006);cq(b,PAL.ceil,xl,xr,zN,zC);
 for(const z of[-14.55,-16.1])b.box('wood',T,[xr-xl,.12,.13],[(xl+xr)/2,CEIL-.06,z],{ch:.01,wear:.2});b.box('wood',T,[xr-xl,.12,.13],[(xl+xr)/2,CEIL-.06,-13.26],{ch:.01,wear:.2});
 Z.shell.add(b.build(id+'_Walls'));Z.shell.add(shadeAO(id+'_CornerShade',[[xl,xr,zN,-13.32],[bx0,bx1,-13.2,zC,.3]]));
 const cir=F.n===1?'rooms1':'rooms2',full=[[ox,F.fy-.2,-17.1],[ox+W,CEIL+.1,-10.72]],bb=[[Math.min(wx(0),wx(2.62)),F.fy-.2,-13.24],[Math.max(wx(0),wx(2.62)),CEIL+.1,-10.72]];
 /* 光が浴室へ漏れないよう、寝室は2つの箱(奥と入口側)に分けず奥側を基準にする */
 const bed_=[[ox,F.fy-.2,-17.1],[ox+W,CEIL+.1,-13.3]],ent=[[Math.min(wx(2.66),wx(W)),F.fy-.2,-17.1],[Math.max(wx(2.66),wx(W)),CEIL+.1,-10.72]];
 zones[id].hero=id+'_Ceiling';zones[id+'_Bath'].hero=id+'_Bath';
 r.lit=true;
 const lampFix=S.lux?chandelier(id+'_CeilingLamp',.34,.32,6):ceilLamp(id+'_CeilingLamp',.2);p_(lampFix,3.6,CEIL,-15.25);
 const Lc=light(id+'_Ceiling',{circuit:cir,color:0xffd2a0,intensity:6.4,radius:7.5,bounce:.075,box:bed_,auto:()=>r.lit&&isDusk(),pos:v3([wx(3.6),CEIL-(S.lux?.62:.24),-15.25]),glow:lampFix.userData.glow,halo:.25,obj:lampFix});
 const el=ceilLamp(id+'_EntryLamp',.13);p_(el,3.9,CEIL,-12.1);light(id+'_Entry',{circuit:cir,color:0xffcf9c,intensity:3.2,radius:4.6,bounce:.06,box:ent,auto:()=>lightById[id+'_Ceiling'].wants(),pos:v3([wx(3.9),CEIL-.22,-12.1]),glow:el.userData.glow,halo:.2});
 p_(wallSwitch(id+'_Switch',[id+'_Ceiling'],'客室'),4.15,FY+1.15,zC-.003,PI);
 /* ---- 寝具 ---- */
 const bxC=W-(mir?wl:wr)-1.1,BX=r=>r;let nz_;
 if(S.t==='twin'){p_(slot(bed(id+'_A',1.05,{frame:T,cover:S.cover,cover2:S.cover2,pillows:1}),'bed',[1.15,1.1,2.1]),bxC,FY,-14.1,-PI/2);p_(slot(bed(id+'_B',1.05,{frame:T,cover:S.cover,cover2:S.cover2,pillows:1}),'bed',[1.15,1.1,2.1]),bxC,FY,-16.2,-PI/2);nz_=[-15.15]}
 else{const w=S.t==='single'?1.1:S.lux?1.75:1.55,zc=r.no===201?-13.86:S.t==='single'?-14.5:-15.1;p_(slot(bed(id,w,{frame:T,cover:S.cover,cover2:S.cover2,pillows:S.t==='single'?1:2}),'bed',[w+.1,1.1,2.1]),bxC,FY,zc,-PI/2);nz_=S.t==='single'?[-15.4]:[zc+w/2+.31,zc-w/2-.31]}
 nz_.forEach((z,k)=>{const L=id+'_Lamp_'+(k+1),nx=W-(mir?wl:wr)-.21;p_(nightstand(id+'_Nightstand_'+(k+1),T),nx,FY,z,-PI/2);const t=slot(tableLamp(id+'_StandLight_'+(k+1),S.lamp,L),'lamp',[.3,.5,.3]);p_(t,nx,FY+.555,z);light(L,{circuit:cir,color:0xffbe80,intensity:2.5,radius:4.2,bounce:.05,box:bed_,auto:()=>isDusk()&&r.lit&&(k===0||S.t==='double'),pos:v3([wx(nx-.13),FY+.98,z]),glow:t.userData.glow,halo:.5,obj:t})});
 const nx=W-(mir?wl:wr);{const f=phone(id+'_Phone');p_(f,nx-.27,FY+.555,nz_[0]-.13,-PI/2);f.scale.setScalar(.8);p_(item(book(id+'_Book',.13,.03,.19,[0x40584a,0x7a3a2c,0x3a4660,0x6a5a2c][r.no%4]),'本'),nx-.32,FY+.555,nz_.at(-1)+(nz_.length>1?-.1:.13),.4)}
 p_(outlet(id+'_Outlet_1'),nx-.002,FY+.32,nz_[0]+(S.t==='single'?-.5:0),-PI/2);
 p_(S.lux?bigPainting(id+'_Picture',1.3,.75,0):picture(id+'_Picture',.8,.56,r.no,T),nx-.004,FY+1.72,r.no===201?-13.86:S.t==='single'?-14.5:-15.1,-PI/2);
 /* ---- 反対側:ドレッサー・テレビ・冷蔵庫・机 ---- */
 const lx=mir?wr:wl;p_(slot(dresser(id+'_Dresser',T,1.2),'dresser',[1.2,.75,.47]),lx+.25,FY,-14.85,PI/2);const tv=tvSet(id+'_TV',id+'_TVLight');p_(slot(furn(tv,'小型テレビ',{move:false}),'tv',[.6,.8,.5]),lx+.27,FY+.735,-14.75,PI/2+.05);p_(remote(id+'_Remote'),lx+.36,FY+.735,-15.25,1.2);
 light(id+'_TVLight',{circuit:cir,color:0x9fb6e8,intensity:1.7,radius:4,bounce:.05,box:bed_,on:r.no===103,pos:v3([wx(.8),FY+1.0,-14.75]),glow:tv.userData.glow,gain:()=>.8+.2*Math.sin(performance.now()*.004+r.no)});
 p_(miniFridge(id+'_MiniFridge'),lx+.26,FY,-13.68,PI/2);{const q=new B();q.box('metal',0xb5b0a4,[.34,.012,.24],[0,.006,0],{ch:.004});p_(q.build(id+'_WaterTray',{cast:false}),lx+.26,FY+.86,-13.68,PI/2);p_(glassCup(id+'_Glass_1'),lx+.2,FY+.872,-13.6);p_(glassCup(id+'_Glass_2'),lx+.32,FY+.872,-13.62);p_(bottle(id+'_Water',0x9fc2c4,.24,.034,'水差し'),lx+.24,FY+.872,-13.77)}
 const dw=S.theme==='study'?1.5:1.15;p_(slot(desk(id+'_Desk',T,dw),'desk',[dw,.78,.55]),lx+dw/2+.1,FY,-16.69,0);p_(chair(id+'_Chair_Desk',T,S.seat),lx+dw/2-.08,FY,-16.12,PI+.15);
 {const L=id+'_DeskLamp',t=slot(tableLamp(id+'_DeskStand',S.lamp,L),'lamp',[.3,.5,.3]);p_(t,lx+.3,FY+.768,-16.78);light(L,{circuit:cir,color:0xffc588,intensity:1.8,radius:3.4,bounce:.04,box:bed_,auto:()=>isDusk()&&r.lit&&r.no%2===1,pos:v3([wx(lx+.4),FY+1.2,-16.6]),glow:t.userData.glow,halo:.4});
  const q=new B();q.box('matte',0xf3ead2,[.21,.004,.29],[0,.002,0],{ch:0}).box('matte',0x5a3322,[.12,.0045,.012],[0,.002,-.1],{ch:0}).rod('satin',0x24211d,[.13,.008,-.05],[.14,.008,.09],.005,6);p_(item(q.build(id+'_Stationery'),'便せんとペン'),lx+.72,FY+.768,-16.62,.12)}
 /* ---- 窓辺 ---- */
 const tx=S.t==='twin'?3.35:3.55;if(S.lux){p_(leatherSofa(id+'_Armchair_1',.95,0x3f4f40),2.72,FY,-16.42,.3);p_(leatherSofa(id+'_Armchair_2',.95,0x3f4f40),4.2,FY,-16.48,-.2);p_(sideTable(id+'_Table',.28,T,.6),3.46,FY,-16.3)}else{p_(roundTable(id+'_Table',.34,T),tx,FY,-16.4);p_(armchair(id+'_Armchair',S.seat,.74),tx-.95,FY,-16.35,.75)}
 {const t=S.lux?FY+.615:FY+.735;p_(item(((k)=>{k.lathe('gloss',0x8c5a3a,[[0,0],[.05,0],[.06,.008],[.055,.02],[.045,.012],[0,.01]],[0,0,0],14);return k.build(id+'_Ashtray')})(new B()),'灰皿'),(S.lux?3.6:tx)+.1,t,-16.35);p_(magazine(id+'_Magazine',S.cover),(S.lux?3.6:tx)-.08,t,-16.45,.5)}
 {const q=new B(),rc=S.cover2,rx=3.3,rw=S.lux?2.7:2.0,rd=S.lux?2.0:1.5;q.box('runner',S.cover,[rw,.012,rd],[0,.006,0],{ch:.003,j:0}).box('fabric',rc,[rw,.0125,.06],[0,.0065,rd/2-.09],{ch:0}).box('fabric',rc,[rw,.0125,.06],[0,.0065,-rd/2+.09],{ch:0});for(const e of[-1,1])for(let k=0;k<Math.round(rd/.05);k++)q.box('fabric',0xe6dcc0,[.05,.004,.012],[e*(rw/2+.022),.003,-rd/2+.02+k*.05],{ch:0});p_(q.build(id+'_Rug',{cast:false}),2.5,FY,-14.8,0)}
 /* ---- 入口まわり ---- */
 p_(slot(wardrobe(id+'_Closet',T,1.34),'closet',[1.4,2.1,.6]),W-(mir?wl:wr)-.72,FY,-11.09,PI);{const c=wx(W-(mir?wl:wr)-.72);addCol(c-.7,c+.7,F.y0,FY+2.1,-11.4,-10.8,'closet')}
 p_(luggageRack(id+'_LuggageRack',T),W-(mir?wl:wr)-.38,FY,-12.35,-PI/2);p_(trashCan(id+'_TrashCan',[0x6d6a5c,0x4f6a6a,0x7a5a3a,0x5a4a4a][r.no%4]),lx+dw+.32,FY,-16.75);
 {const h=new B();h.box('wood',T,[.62,.09,.025],[0,0,.0125],{ch:.008});for(let k=0;k<4;k++)h.pipe('metal',0xb08d4c,[[-.22+k*.147,0,.025],[-.22+k*.147,-.02,.07],[-.22+k*.147,.03,.09]],.006,6);p_(h.build(id+'_CoatRack',{cast:false}),2.722,FY+1.68,-11.4,PI/2)}
 p_(outlet(id+'_Outlet_2'),2.722,FY+.32,-11.5,PI/2);p_(outlet(id+'_Outlet_3'),lx+.002,FY+.32,-15.7,PI/2);
 p_(slot(acIndoor(id+'_AC'),'ac',[.86,.27,.2]),1.35,CEIL-.3,-13.322,PI);
 {const t=textPlane(id+'_HouseRules',.2,.27,(q,w,h)=>{q.fillStyle='#f3ead2';q.fillRect(0,0,w,h);q.fillStyle='#5a3322';q.font=`700 ${w*.12}px Georgia,serif`;q.textAlign='center';q.fillText('ROOM '+r.no,w/2,h*.13);q.fillRect(w*.12,h*.17,w*.76,2);q.font=`${w*.07}px sans-serif`;q.textAlign='left';['チェックアウト 10:00','朝食 7:00 – 9:30','フロントは「9」','非常口は廊下の両端','','夜、壁の中の音には','返事をしないで','ください'].forEach((l,k)=>q.fillText(l,w*.12,h*(.26+k*.085)))});p_(t,2.722,FY+1.45,-11.9,PI/2);t.position.x=wx(2.722);act(t,'宿泊案内を読む',()=>window.__read&&window.__read('ROOM '+r.no+'　'+S.name,'チェックアウトは10時、朝食は7時から9時30分まで。\nフロントは内線「9」。非常口は廊下の両端です。\n\n夜、壁の中の音には返事をしないでください。'));t.userData.small=true}
 /* ---- 部屋ごとの個性 ---- */
 const TH={canoe(){const q=new B();for(const s of[-1,1]){q.rod('wood',WOOD.light,[-.55*s,-.32,.02],[.55*s,.32,.02],.013,8);q.box('wood',0xa8523c,[.3,.12,.014],[.56*s,.325,.02],{r:[0,0,s*.527],ch:.02,wear:.4})}p_(q.build(id+'_Paddles',{cast:false}),lx+.004,FY+1.75,-16.0,PI/2)},
  forest(){p_(potPlant(id+'_Plant',0x7a4a38,1.05),4.95,FY,-16.7);p_(picture(id+'_Picture_2',.4,.3,1,T),2.0,FY+1.62,-13.324,PI)},
  harvest(){const q=new B();q.lathe('gloss',0xb7853a,[[0,0],[.06,0],[.09,.08],[.05,.2],[.065,.24],[.05,.24],[0,.05]],[0,0,0],14);for(let k=0;k<9;k++){const a=k*.9;q.rod('foliage',0xc9a04a,[0,.2,0],[Math.sin(a)*.12,.5+k*.012,Math.cos(a)*.12],.003,4).sph('foliage',0xd8b060,.017,[Math.sin(a)*.12,.52+k*.012,Math.cos(a)*.12],[1,2.2,1],6,5)}p_(item(q.build(id+'_DriedFlowers'),'ドライフラワー'),lx+.28,FY+.735,-15.3)},
  lake(){const q=new B();q.box('wood',WOOD.dark,[.34,.03,.12],[0,.015,0],{ch:.008}).prism('wood',0xa8713f,[[-.16,.06],[.18,.06],[.13,.01],[-.12,.01]],.07,[0,.04,0],{bevel:.01}).rod('wood',WOOD.light,[0,.08,0],[0,.42,0],.005,6).quad('fabric',0xf4eeda,[.01,.12,0],[.15,.13,.01],[.012,.4,0],[.01,.4,0]).quad('fabric',0xf4eeda,[-.01,.12,0],[-.01,.38,0],[-.012,.38,0],[-.12,.13,-.01]);p_(item(q.build(id+'_ModelBoat'),'帆船の模型'),lx+.28,FY+.735,-15.3,PI/2)},
  study(){p_(bookcase(id+'_Bookcase',1.0,2.0,T),5.3,FY,-16.8,0);const q=new B();q.box('satin',0x33363c,[.34,.1,.3],[0,.05,0],{ch:.025}).box('satin',0x33363c,[.34,.08,.12],[0,.12,-.08],{ch:.02}).cyl('satin',0x1c1a18,.025,.025,.42,[0,.17,-.08],{seg:12,r:[0,0,PI/2]}).box('matte',0xf6efdc,[.21,.2,.003],[0,.26,-.09],{r:[-.2],ch:0});for(let a=0;a<3;a++)for(let k=0;k<9;k++)q.cyl('satin',0xe8dcc0,.009,.009,.012,[-.12+k*.03,.107-a*.012,.02+a*.034],{seg:8});p_(item(q.build(id+'_Typewriter'),'タイプライター'),lx+.95,FY+.768,-16.66,0)},
  meadow(){p_(potPlant(id+'_Plant',0x9a5a3c,.8),lx+1.5,FY,-16.78);const q=new B();q.lathe('gloss',0xe8e2d2,[[0,0],[.035,0],[.05,.06],[.03,.13],[.035,.15],[0,.04]],[0,0,0],12);for(let k=0;k<6;k++){const a=k*1.05;q.rod('foliage',0x5a7a42,[0,.12,0],[Math.sin(a)*.07,.3,Math.cos(a)*.07],.003,4).sph('foliage',[0xf0c84a,0xf6efe0,0xc9583a][k%3],.024,[Math.sin(a)*.07,.31,Math.cos(a)*.07],[1,.6,1],7,5)}p_(item(q.build(id+'_Vase'),'花瓶'),tx+.1,FY+.735,-16.52)},
  sunset(){const q=new B();q.box('wood',0x4a2c18,[.36,.22,.15],[0,.11,0],{ch:.03,wear:.3}).box('fabric',0xb99a6a,[.18,.17,.004],[-.06,.11,.077],{ch:0}).cyl('gloss',0xe8d8a8,.038,.038,.006,[.105,.14,.078],{seg:16,r:[PI/2]});for(const e of[-1,1])q.cyl('metal',0xb08d4c,.013,.013,.015,[.105+e*.032,.055,.082],{seg:8,r:[PI/2]});p_(item(q.build(id+'_Radio'),'木製ラジオ'),lx+.26,FY+.735,-15.32,PI/2);p_(picture(id+'_Picture_2',.36,.28,0,T),2.0,FY+1.6,-13.324,PI)},
  deluxe(){const L=id+'_FloorLight';p_(floorLamp(id+'_FloorLamp',L),5.1,FY,-16.72);light(L,{circuit:cir,color:0xffbe80,intensity:3,radius:4.6,bounce:.05,box:bed_,auto:()=>isDusk()&&r.lit,pos:v3([wx(5.0),FY+1.52,-16.6]),glow:root.getObjectByName(id+'_FloorLamp').userData.glow,halo:.5});const q=new B();q.lathe('metal',0xc9c4b6,[[0,0],[.08,0],[.1,.1],[.11,.18],[.1,.18],[.09,.1],[0,.02]],[0,0,0],16).cyl('gloss',0x2f5a3a,.035,.035,.2,[.01,.16,0],{seg:12,r:[0,0,.25]}).cyl('metal',0xd8b667,.016,.022,.1,[-.028,.3,0],{seg:10,r:[0,0,.25]});p_(item(q.build(id+'_Champagne'),'シャンパンクーラー'),lx+.28,FY+.735,-15.28)}};TH[S.theme]();
 /* ---- 浴室 ---- */
 const bw=mir?wr:wl;ps(doorUnit(id+'_BathDoor',{w:.84,h:2.05,t:.12,c:0xd8ccb0,left:mir,inward:true,frame:T,label:'浴室の扉'}),2.66,FY,-12.44,PI/2);
 p_(slot(bathtub(id+'_Bath',2.1),'bath',[.74,.55,2.1]),bw+.39,FY,-12.05);
 {const q=new B();q.pipe('metal',0xc2bdb0,[[0,.62,0],[0,1.95,0],[0,2.02,.06],[0,1.98,.18]],.011,8).cyl('metal',0xc2bdb0,.05,.022,.05,[0,1.95,.2],{seg:14,r:[.5]}).box('metal',0xc2bdb0,[.22,.05,.05],[0,.72,.03],{ch:.012}).pipe('metal',0xc2bdb0,[[0,.68,.02],[0,.66,.12],[0,.6,.14]],.016,8);for(const e of[-1,1])q.cyl('metal',0xd4cfc2,.022,.026,.04,[e*.13,.72,.045],{seg:8,r:[0,0,PI/2]});const o=q.build(id+'_Shower',{cast:false});p_(o,bw+.39,FY,-13.19);const wm=new THREE.Mesh(new THREE.CylinderGeometry(.05,.16,1.75,10,1,true),WATER);wm.position.set(0,1.05,.24);wm.visible=false;wm.name=id+'_ShowerWater';wm.castShadow=false;o.add(wm);act(o,()=>wm.visible?'シャワーを止める':'シャワーを出す',()=>{wm.visible=!wm.visible;sfx(wm.visible?'water':'switch',o)});
  const rd=new B();rd.rod('metal',0xc2bdb0,[0,0,-1.2],[0,0,1.2],.011);p_(rd.build(id+'_ShowerRod',{cast:false}),bw+.81,FY+1.98,-11.99);const cv=cloth(id+'_ShowerCurtain',S.towel,2.3,1.72,11,.035);cv.scale.x=.3;p_(cv,bw+.81,FY+1.96,-10.82,PI/2);cv.rotation.y=PI/2;let op_=true;act(cv,()=>op_?'シャワーカーテンを閉める':'シャワーカーテンを開ける',()=>{op_=!op_;const a=cv.scale.x;sfx('cloth',cv);tween(.6,k=>{cv.scale.x=lerp(a,op_?.3:1,sstep(0,1,k));shadowDirty=true})})}
 p_(toilet(id+'_Toilet'),1.3,FY,-12.87);p_(slot(vanity(id+'_Vanity',T),'vanity',[.76,.85,.5]),1.7,FY,-11.03,PI);p_(mirror(id+'_Mirror',.62,.66),1.7,FY+1.45,zC-.003,PI);
 {const q=new B();q.box('metal',0xa98a4a,[.5,.06,.05],[0,0,.025],{ch:.01});for(const e of[-1,0,1])q.cyl('metal',0xa98a4a,.03,.02,.03,[e*.17,-.03,.06],{seg:10});const o=q.build(id+'_VanityLight',{cast:false});p_(o,1.7,FY+1.97,zC-.003,PI);const mm=emi(id+'_Vanity',0xffe2b8);mm.userData.dark=.13;for(const e of[-1,0,1]){const u=new THREE.Mesh(new THREE.SphereGeometry(.042,10,8),mm);u.position.set(e*.17,-.075,.06);u.name=id+'_VanityBulb_'+(e+2);o.add(u)}
  light(id+'_Bath',{circuit:cir,color:0xffe0bc,intensity:4.6,radius:4.5,bounce:.1,box:bb,auto:()=>r.no===204&&isDusk(),pos:v3([wx(1.7),FY+1.92,-11.2]),glow:[mm],halo:.3,obj:o});ps(wallSwitch(id+'_BathSwitch',[id+'_Bath'],'浴室'),2.723,FY+1.15,-13.08,PI/2)}
 p_(towelRail(id+'_TowelRail',.62),2.12,FY+1.25,-13.198);p_(towel(id+'_Towel_1',S.towel,.3),1.98,FY+1.25,-13.12);p_(towel(id+'_Towel_2',S.towel,.24,.4),2.3,FY+1.25,-13.12);
 {const r_=new B();r_.cyl('fabric',0xf7f3ea,.05,.05,.1,[0,0,0],{seg:14,r:[0,0,PI/2]}).box('fabric',0xf7f3ea,[.1,.09,.002],[0,-.05,.05],{ch:0}).rod('metal',0xc2bdb0,[-.08,0,0],[.08,0,0],.006).rod('metal',0xc2bdb0,[-.08,0,0],[-.08,0,-.06],.006).rod('metal',0xc2bdb0,[.08,0,0],[.08,0,-.06],.006);p_(item(r_.build(id+'_ToiletPaper'),'トイレットペーパー'),1.78,FY+.72,-13.13);const q=new B();q.box('fabric',S.cover2,[.62,.018,.42],[0,.009,0],{ch:.006});p_(item(q.build(id+'_BathMat'),'バスマット'),1.25,FY+.006,-11.9,PI/2);
  p_(bottle(id+'_Shampoo',0x7a9a8a,.17,.026,'シャンプー'),bw+.12,FY+.5,-11.1);p_(bottle(id+'_Rinse',0xd9b98a,.17,.026,'リンス'),bw+.2,FY+.5,-11.1);p_(bottle(id+'_HandSoap',0xd9b98a,.13,.03,'ハンドソープ'),1.42,FY+.82,-10.94);{const s=new B();s.lathe('gloss',CER,[[0,0],[.05,0],[.06,.012],[.05,.008],[0,.006]],[0,0,0],14).box('satin',0xf0d8c0,[.07,.024,.045],[0,.02,0],{ch:.01});p_(item(s.build(id+'_Soap'),'石鹸'),1.96,FY+.82,-11.0)}p_(glassCup(id+'_ToothGlass'),2.0,FY+.82,-10.88);p_(foldedTowel(id+'_HandTowel',S.towel),1.42,FY+.812,-11.14,.3).scale.setScalar(.55)}
 {const q=new B();q.box('satin',0xd8d0ba,[.22,.02,.22],[0,-.01,0],{ch:.005});for(let k=0;k<6;k++)q.box('matte',0x4a453a,[.17,.004,.012],[0,-.021,-.07+k*.028],{ch:0});p_(q.build(id+'_VentFan',{cast:false}),1.5,CEIL,-12.2)}
 /* ---- 窓と昼の光 ---- */
 const wu=windowUnit(id+'_Window',{w:2.2,h:1.45});at(wu,roomWinX(r),FY+.75,-17.1,PI);Z.shell.add(wu);const cu=curtains(id+'_Curtain',2.36,1.76,S.curtain,.32);at(cu,roomWinX(r),FY+2.36,-16.88,PI);Z.shell.add(cu);
 if(r.no===201){const u=windowUnit(id+'_Window_Side',{w:1.3,h:1.45});at(u,-15.9,FY+.75,-15.1,-PI/2);Z.shell.add(u);const c2=curtains(id+'_Curtain_Side',1.44,1.76,S.curtain,.32);at(c2,-15.68,FY+2.36,-15.1,-PI/2);Z.shell.add(c2)}
 light(id+'_WindowDay',{color:0xffffff,sky:true,intensity:6,radius:9,bounce:.08,box:ent,virtual:true,pos:v3([roomWinX(r),FY+1.6,-16.75]),gain:()=>E.day*(.34+.66*cu.userData.k())});
 light(id+'_WindowSpill',{color:0xffbe84,intensity:3,radius:6,bounce:.03,virtual:true,pos:v3([roomWinX(r),FY+1.3,-17.45]),gain:()=>clamp(Lc.level*.8+lightById[id+'_Lamp_1'].level*.35)*(.35+.65*cu.userData.k())});
 r.box=full}
const WATER=patch(new THREE.MeshStandardMaterial({name:'M_ShowerWater',color:0xcfe6ea,transparent:true,opacity:.22,side:THREE.DoubleSide,depthWrite:false}));
