/* 第2段階の仕事の、はじめての説明 */
Object.assign(TUT,{snow_front:'玄関前に雪が積もっています。玄関脇の除雪スコップを持ち、雪に向けて左クリックを長押しすると道が空きます',fire:'ロビーの暖炉の薪が減りました。玄関脇の薪棚から薪を持ってきて、暖炉にくべましょう',bfuel:'ボイラーの石炭が減りました。地下のボイラー室で、奥の石炭箱から焚き口へくべましょう',boil:'ボイラーが故障しました。放っておくと、客室と温泉が冷えていきます。Q で直し方を確認できます',rent:'スキー用品のお客様です。注文を聞いたら、板→ブーツ→小物の順に持てば、一度にまとめて渡せます',sp_out:'露天風呂の湯加減が乱れました。横の計器の針が緑の範囲に入るよう、赤（給湯）か青（冷水）のバルブを回しましょう',spad:'温泉が汚れてきました。更衣室のブラシ・モップ・網を、汚れに向けて左クリックを長押しします',skret:'返却された用品は、ブーツを乾燥機へ、板は必要ならワックスを塗って、ラックへ戻します'});
{const f=tutTick;tutTick=function(L_){f(L_);if(T<2)return;for(const t of L_)if(/^rent/.test(t.k))tut('rent');else if(/^sp_/.test(t.k))tut('sp_out')}}
Object.assign(window.__test,{skiTrip,spaTrip,lounge,bathe,chairUp,skiRun,snowAdd,boilErr,SNA,R2,spaQ,drawFac});
