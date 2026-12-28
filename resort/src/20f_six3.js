/* 第3段階の、はじめての説明 */
Object.assign(TUT,{gh_frost:'部屋が凍っています。地下のボイラー室か、1階の防災センターにある携帯ヒーターを取り、熱風で溶かしましょう。残った黒い核は、火のついた暖炉へ',gh_snowm:'雪だるまが動いています。携帯ヒーターの熱風で溶かし、残った黒い核を暖炉に投げ込みましょう。両腕を上げたら突進の合図です',gh_mirr:'浴室の鏡に誰かがいます。携帯ヒーターで鏡を温めて追い出し、溶かしましょう。残った黒い核は暖炉へ',
 gh_bellb:'客の荷物を盗んで回る霊です。封印装置を左クリックで置いて作動させ、荷物預かり室の古いバッジを、そのそばに置いて誘い込みましょう',gh_howl:'目の見えない怪物が、音に集まってきます。走らず歩いて。封印装置を置き、そのそばで携帯ラジオを鳴らして離れましょう',gh_chef:'料理長の霊です。鍋が焦げやすくなっています。床の古いレシピを読み、その料理を封印装置のそばに供えましょう',core:'黒い核は、約90秒で元の姿に戻ります。拾って、火のついた暖炉かボイラーの焚き口へ投げ込みましょう',frz:'凍った部屋は、携帯ヒーターで温めると元に戻ります'});
{const f=tutTick;tutTick=function(L_){f(L_);if(T<2)return;for(const g of Object.values(S.ghosts))if(g.st==='core'&&!tutSeen.core){tutT=0;tut('core')}}}
Object.assign(window.__test,{baitOK,placeTool,roleSet,catOf,drawRole,drawDex,dexPic,ghostTick:1,burnCore,collapse,S,get chef(){return S.chef},noise:()=>NOISE,itemsOf,putDown,take,heldOf,mkOmen:omen,SIXK});
