/* 別の建物から歩いてきたとき:ここまで全部そろってから始める */
if(window.__arrive){const A=window.__arrive;delete window.__arrive;arrive(A).finally(()=>window.__arrived=1)}
