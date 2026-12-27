/* ============================================================
   20b UI — ランク3の画面表示(一覧・案内文・宿泊台帳・海霧・レバー)
   ============================================================ */
Object.assign(TUT,{start:'営業準備の時間です。最初のお客様は15時ごろに到着します。今のうちに、受付・厨房・清掃用具室・プール・2階と3階のリネン庫を見ておきましょう。迷ったら Q（案内）、暇なときは T（早送り）',
 meal:'厨房で作り、皿に盛って、ご注文のお客様へ運びます。部屋へ届けるときは、手渡しても、部屋のテーブルに置いてもかまいません',
 buf:'明日の朝食の準備です。焼いた料理を厨房の大皿に載せ（1枚に3種類まで）、レストランのビュッフェ台へ運びます。1回で8人前。長く置くと冷めるので、作りすぎると無駄になります',
 pool:'プールの仕事です。落ち葉は、更衣室の横のすくい網を持ち、水面へ向けて左クリック。使用済みタオルは回収箱へ、新しいタオルは棚へ',
 rs:'ルームサービスです。厨房で作った物を持って部屋へ。お客様に渡すか、部屋のテーブルに置けば完了です',
 lever:'エレベーターに誰かが閉じ込められています。1階東の設備管理室で、昇降機の制御盤のレバーを引きましょう。自分が閉じ込められたら、かごの中の非常ボタンを E の長押しで4回',
 resc:'お客様が溺れています！ プールの柱の救命浮き輪を取り、お客様のほうを向いて E で投げましょう',
 crate:'西の搬入口に食材の箱が届いています。厨房の冷蔵庫まで運ぶと、仕入れ費が浮きます。夜までに運ばないと傷みます',
 mim:'宿泊客の中に、人ではないものが紛れているかもしれません。濡れた靴、動かない笑顔、傾いた首、鏡、まばたき、足音、宿泊台帳。2つ以上おかしければ、設備管理室の「退魔札」を当てましょう',
 gh_drown:'水の霊です。水中にいる間は手が出せません。水面から出たところに、除霊装置か除霊ライトを当てましょう。両腕を上げたら、水辺から離れて',
 gh_lift:'黒い案内人です。扉が開いて出てきたら、除霊ライトで足を止め、除霊装置で吸い込みましょう。エレベーターの中には入らないで',
 gh_mimic:'ミミックが正体を現しました。素早く腕を伸ばしてきます。除霊ライトでひるませてから、除霊装置を当てましょう'});
{const f=tutTick;tutTick=function(L_){f(L_);if(T<2)return;for(const t of L_){const k=t.k;if(k.startsWith('buf_'))tut('buf');else if(/^(utow|ptow|leaf|filt)$/.test(k))tut('pool');else if(k.startsWith('resc'))tut('resc');else if(/^rs/.test(k)||/^req/.test(k)&&/ローブ|アメニティ/.test(t.txt))tut('rs')}if(S.day>2&&S.h>20&&S.h<21.5&&!tutSeen.mim)tut('mim')}}

/* ---------- 宿泊台帳 ---------- */
ledgerText=function(){const fl=[0,1].map(f=>`【${f+2}階】\n`+RN.filter(i=>Math.floor(i/4)===f).map(i=>{const r=S.rooms[i],g=guestIn(i);return `${RNO(i)}　`+(g?`${g.name}　${TY[g.ty]?.n||''}・${PERS[g.per].n}`:r.st==='dirty'?'（清掃待ち）':'空室')}).join('\n')).join('\n');
 return[`宿泊台帳　DAY ${S.day}`,fl+`\n\n本日の予約名簿\n${(S.resv||[]).join('、')||'（なし）'}\n\n名簿にない名前の客と、同じ顔の人物には気をつけること。`]};

/* ---------- 一覧(Tab) ---------- */
const LFTX=()=>LF.err==='故障'?'故障中（修理工具で直す）':LF.lock===1?'非常停止中（制御盤のレバー）':LF.err?`表示が「${LF.err}」……様子がおかしい`:!S.power?'停電で停止':LF.st==='move'?`${LF.dir>0?'上昇':'下降'}中`:`${LF.f}階で待機`;
const faceOf=g=>{const v=(g.sat?.serve??4)-(g.fear||0)/40;return v>4.3?'とても満足':v>3.5?'満足':v>2.6?'ふつう':'不満'};
{const f=drawTab;drawTab=function(L_){f(L_);[...$('tabR').children].forEach((e,i)=>{const g=guestIn(i);if(!g)return;const s=el('span','',TY[g.ty]?.n+(UP('rpc')>2?`・${faceOf(g)}`:''));s.style.opacity=.8;e.append(s)});
 {const e=el('div','bar'),b=el('i');b.style.width=(S.rate.pool-1)/4*100+'%';const q=el('span','tr');q.append(b);e.append(el('span','','プール'),q,el('b','',S.rate.pool.toFixed(1)));$('tabS').append(e)}
 const s=S.stock,P=S.pool,L=[S.power?'電気：正常':'電気：停電中','エレベーター：'+LFTX(),`プール：${poolOpen()?'営業中':'閉場'}　水の汚れ ${Math.round(P.dirt*100)}%・落ち葉 ${P.leaf.length}・タオル ${s.ptow}・ろ過装置 ${Math.round(P.filt*100)}%`,`洗濯機：${S.wsh.map(w=>w.done?'完了':w.t>0?'洗濯中':'空き').join('・')}　洗い待ちシーツ ${S.lin.s}`];
 const sh=(n,a)=>`${n}　タオル ${s[a[0]]}・シーツ ${s[a[1]]}・枕 ${s[a[2]]}`;L.push(sh('1階の棚',['towel','sheet','pillow']),sh('2階の棚',['towel2','sheet2','pillow2']),sh('3階の棚',['towel3','sheet3','pillow3']));
 const bf=BMENU().filter(k=>bufN(k));L.push(bf.length?'ビュッフェ：'+bf.map(k=>`${DISH[k].n} ${bufN(k)}`).join('・'):'ビュッフェ：空',`厨房　卵 ${s.egg}・ベーコン ${s.bacon}・ソーセージ ${s.saus}・生地 ${s.batter}・パン ${s.bread}・肉 ${s.patty}・ポテト ${s.potato}・野菜 ${s.veg}・果物 ${s.fruit}・ジュース ${s.juice}・水 ${s.water}`);
 if(UP('rpc')&&isHost()){const n=PLAN.ev.filter(e=>e.arr&&e.h>S.h).map(e=>e.h).sort((a,b)=>a-b).slice(0,3);if(n.length)L.push('次の到着：'+n.map(h=>`${String(Math.floor(h%24)).padStart(2,'0')}:${String(Math.floor(h*60%60/5)*5).padStart(2,'0')}ごろ`).join('、'))}
 $('tabE').textContent=L.join('\n')}}

/* ---------- 海霧 ---------- */
let fogK=0;{const f=setHour;setHour=function(h){f(h);const on=started&&S.evt('fog')&&(S.h>17.5||S.h<15);fogK+=((on?1:0)-fogK)*.01;if(fogK>.004){scene.fog.density=lerp(scene.fog.density,.05,fogK*(zone?.25:1));for(const m of mist)m.visible=true}}}

/* ---------- 制御盤のレバー ---------- */
let levT=0;{const f=fxPlay;fxPlay=function(n,p,a){if(n==='!lev'){levT=1.1;return}return f(n,p,a)}}
WFX.push(dt=>{const o=levT>0||S.lvU?N('Machine_LiftPanel_Lever'):null;if(!o)return;levT=Math.max(0,levT-dt);o.userData.r0??=o.rotation.x;o.rotation.x=o.userData.r0+1.5*Math.sin(Math.min(1,levT/1.1)*PI)});
