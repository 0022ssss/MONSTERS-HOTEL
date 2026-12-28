/* ============================================================
   12a — 天候と自由視点(階ごとの断面)
   ============================================================ */
let cutF=null;const trim_=root.getObjectByName('Exterior_Trim'),tw_=root.getObjectByName('Resort_Sign');
function setCut(n){cutF=n;const c=n!==null;if(window.__BM)window.__BM.visible=!c;g_roof.visible=!c;trim_.visible=!c;tw_.visible=!c;g_f4.visible=!c||n>=4;g_f3.visible=!c||n>=3;g_f2.visible=!c||n>=2;g_f1.visible=!c||n>=1;g_spa.visible=g_lodge.visible=g_pass.visible=!c||n>=1;g_st.visible=true;for(const m of g_ext.children)if(/^Porch|^Tower|^Belfry/.test(m.name))m.visible=!c;for(const l of LIFTS)l.g.visible=true;shadowDirty=true}
/* 日差しの影の範囲を、見ている場所に合わせて動かす */
const sunC_=new THREE.Vector3(1,0,-3);function sunFollow(p){const g=12,X=clamp(Math.round(p.x/g)*g,-60,72),Z_=clamp(Math.round(p.z/g)*g,-160,48),y=Math.max(0,hgt(X,Z_));if(X===sunC_.x&&Z_===sunC_.z)return;sunC_.set(X,0,Z_);const d=sun.position.clone().sub(sun.target.position);sun.target.position.set(X,y,Z_);sun.position.copy(sun.target.position).add(d);sun.target.updateMatrixWorld();shadowDirty=true}
/* その日の天気。吹雪・濃い霧の日は出来事に合わせる。友達の画面でも同じ天気になる */
const wxKey=()=>{const h=S.h;if(S.evt?.('storm')&&h>16.5&&h<32.5)return'blizzard';if(S.evt?.('fog')&&h>17.5)return'heavy';const d=S.day%5,n=h>20.5&&h<29.5;if(n&&d===3)return'aurora';if(n&&d===1)return'clear';return['light','sunny','light','cloudy','heavy'][d]};
let wxT=0;function wxTick(dt){if((wxT-=dt)>0)return;wxT=1;const k=wxKey();if(WXS.key!==k)setWeather(k)}
