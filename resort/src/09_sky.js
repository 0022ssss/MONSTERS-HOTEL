/* ---------- 空:雪山の時刻・雲・星・オーロラ ---------- */
const skyU={top:{value:new THREE.Color()},hor:{value:new THREE.Color()},gnd:{value:new THREE.Color()},sunC:{value:new THREE.Color()},sd:{value:new THREE.Vector3(0,1,0)},md:{value:new THREE.Vector3(-.42,.5,-.74).normalize()},night:{value:0},t:{value:0},cloud:{value:0},aur:{value:0}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(230,32,20),new THREE.ShaderMaterial({name:'FX_Sky',uniforms:skyU,side:THREE.BackSide,depthWrite:false,fog:false,
 vertexShader:'varying vec3 d;void main(){d=normalize(position);vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
 fragmentShader:`varying vec3 d;uniform vec3 top,hor,gnd,sunC,sd,md;uniform float night,t,cloud,aur;
 float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=h3(vec3(i,1.)),b=h3(vec3(i+vec2(1,0),1.)),c=h3(vec3(i+vec2(0,1),1.)),e=h3(vec3(i+vec2(1,1),1.));return mix(mix(a,b,f.x),mix(c,e,f.x),f.y);}
 vec3 aurora(vec3 v){vec3 r=vec3(0.);if(v.y<.03)return r;for(int i=0;i<14;i++){float h=.55+float(i)*.075,k=h/(v.y+.12);vec2 q=v.xz*k;q+=.35*vec2(n2(q*.9+t*.03),n2(q*.9-t*.025+7.));float a=abs(sin(q.y*1.25+1.7*n2(vec2(q.x*.55-t*.02,3.))+t*.02)),band=smoothstep(.16,.0,a)*(.35+.65*n2(vec2(q.x*7.+t*.25,h*1.5)));vec3 c=mix(vec3(.08,.95,.5),vec3(.55,.2,.85),smoothstep(.15,.95,float(i)/14.));r+=c*band*.17*(1.-float(i)/16.);}return r*smoothstep(.04,.22,v.y)*smoothstep(1.1,.45,v.y+max(v.z,0.)*.5);}
 void main(){vec3 v=normalize(d);float y=v.y;vec3 c=mix(hor,top,pow(clamp(y*1.45,0.,1.),.6));c=mix(c,gnd,smoothstep(0.,-.1,y));
 float s=max(dot(v,sd),0.);vec3 sg=sunC*(1.-cloud*.93);c+=sg*(pow(s,900.)*6.+pow(s,18.)*.32+pow(s,4.)*.12);
 vec3 grey=mix(mix(hor,vec3(dot(hor,vec3(.333))),.55)*.92,vec3(.035,.045,.066),night);c=mix(c,grey,cloud*smoothstep(-.06,.08,y)*.86);
 if(y>.02){vec2 q=v.xz/(y+.18)*1.6+vec2(t*.006,0.);float n=n2(q)*.55+n2(q*2.3)*.28+n2(q*5.1)*.17,cl=smoothstep(mix(.52,.1,cloud),mix(.86,.75,cloud),n)*smoothstep(.02,.25,y);c=mix(c,mix(hor*1.1+sg*.1,vec3(.03,.038,.056),night)*mix(1.,.82+.3*n,cloud),cl*.6);
  float m=dot(v,md),cs=(1.-cl)*(1.-cloud);c+=cs*(night*vec3(.95,.96,.86)*smoothstep(.99955,.9997,m)*(1.-.3*n2(v.xy*90.))+night*vec3(.22,.27,.34)*pow(max(m,0.),160.)*.35);
  for(int k=0;k<2;k++){float S=k==0?150.:230.;vec3 g=floor(v*S);float st=h3(g+float(k)*9.);if(st>(k==0?.9972:.9945)){vec3 f=fract(v*S)-.5;c+=night*cs*smoothstep(.36,.0,length(f))*(k==0?vec3(1.,.97,.9):vec3(.6,.7,1.)*.55)*(.35+.65*fract(st*913.))*(.8+.2*sin(t*2.+st*4000.));}}
  if(aur>.01)c+=aurora(v)*aur*night*(1.-cloud*.8);}
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}));sky.name='Sky';sky.frustumCulled=false;sky.renderOrder=-10;
/* 時刻キー: [時, 天頂, 地平, 光色, 光強度, 半球光(空), 強度, 霧色, 霧濃度, 夜度, 昼度] */
const KEYS=[
 [0 ,0x081226,0x1b2f4c,0x9ab4ea,.85,0x3c5a92,.5,0x162740,.0040,1,0],
 [4.6,0x0b1830,0x2a3c5a,0x9ab4ea,.55,0x44597e,.42,0x22334c,.0044,1,0],
 [5.8,0x3a5588,0xe898a0,0xffa890,.9,0x9aa8d0,.8,0xc09cb0,.0040,.45,.3],
 [6.6,0x5a86bc,0xf6bcae,0xffc0a0,2.0,0xb6c4e4,1.2,0xe2c0c0,.0030,.08,.6],
 [8.2,0x4a90d4,0xe2ecf4,0xffeccc,3.0,0xc4d8f0,1.55,0xdce6f0,.0020,0,.92],
 [12.5,0x2f7ccc,0xc8e0f2,0xfff6e6,3.5,0xc6daf2,1.7,0xcfe0ee,.0017,0,1],
 [15.0,0x4488cc,0xe2e6e8,0xffecc8,3.0,0xc2d0e4,1.5,0xd8dee4,.0020,0,.94],
 [16.4,0x4c70b0,0xffc48c,0xffb264,2.6,0xb4b4d4,1.15,0xe4b8a0,.0027,.12,.6],
 [17.3,0x36467e,0xff8c60,0xff8c5c,1.4,0x8a88bc,.75,0xb27e86,.0034,.5,.25],
 [18.3,0x16244a,0x545a86,0x9aaedc,.6,0x4c6094,.5,0x3a4668,.0040,.88,.05],
 [20,0x09142e,0x20355a,0x9ab4ea,.85,0x3c5a92,.5,0x182a46,.0040,1,0],
 [24,0x081226,0x1b2f4c,0x9ab4ea,.85,0x3c5a92,.5,0x162740,.0040,1,0]];
const E={hour:17.4,night:.6,day:.2};window.__env=E;
const _ca=new THREE.Color(),_cb=new THREE.Color();
const mixHex=(o,a,b,t)=>o.copy(_ca.set(a)).lerp(_cb.set(b),t);
/* ---------- 天候 ----------
   cloud=雲 snow=降雪量 wind=風 fog=霧の濃さの倍率 sun=日差しの残り aur=オーロラ */
const WEATHER={sunny:{n:'晴れ',cloud:.05,snow:0,wind:.6,fog:1,sun:1,aur:0},cloudy:{n:'曇り',cloud:.85,snow:0,wind:1,fog:1.7,sun:.3,aur:0},light:{n:'小雪',cloud:.7,snow:.3,wind:.9,fog:2.4,sun:.4,aur:0},heavy:{n:'大雪',cloud:.95,snow:.8,wind:2.2,fog:5,sun:.2,aur:0},blizzard:{n:'吹雪',cloud:1,snow:1,wind:9,fog:14,sun:.12,aur:0},clear:{n:'快晴の夜空',cloud:0,snow:0,wind:.4,fog:.8,sun:1.15,aur:0,night:21.5},aurora:{n:'オーロラの夜',cloud:0,snow:0,wind:.3,fog:.75,sun:.9,aur:1,night:23}};
const WXS={key:'light',cloud:.7,snow:.3,wind:.9,fog:2.4,sun:.4,aur:0};
