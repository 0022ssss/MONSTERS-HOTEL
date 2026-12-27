/* ---------- 空(時刻で変化) ---------- */
const skyU={top:{value:new THREE.Color()},hor:{value:new THREE.Color()},gnd:{value:new THREE.Color()},sunC:{value:new THREE.Color()},sd:{value:new THREE.Vector3(0,1,0)},md:{value:new THREE.Vector3(.5,.6,.4).normalize()},night:{value:0},t:{value:0}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(230,32,20),new THREE.ShaderMaterial({name:'FX_Sky',uniforms:skyU,side:THREE.BackSide,depthWrite:false,fog:false,
 vertexShader:'varying vec3 d;void main(){d=normalize(position);vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
 fragmentShader:`varying vec3 d;uniform vec3 top,hor,gnd,sunC,sd,md;uniform float night,t;
 float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=h3(vec3(i,1.)),b=h3(vec3(i+vec2(1,0),1.)),c=h3(vec3(i+vec2(0,1),1.)),e=h3(vec3(i+vec2(1,1),1.));return mix(mix(a,b,f.x),mix(c,e,f.x),f.y);}
 void main(){vec3 v=normalize(d);float y=v.y;vec3 c=mix(hor,top,pow(clamp(y*1.35,0.,1.),.55));c=mix(c,gnd,smoothstep(0.,-.12,y));
 float s=max(dot(v,sd),0.);c+=sunC*(pow(s,900.)*6.+pow(s,18.)*.32+pow(s,4.)*.12);
 if(y>.02){vec2 q=v.xz/(y+.18)*1.6+vec2(t*.004,0.);float cl=n2(q)*.55+n2(q*2.3)*.28+n2(q*5.1)*.17;cl=smoothstep(.5,.85,cl)*smoothstep(.02,.25,y);c=mix(c,mix(hor*1.15+sunC*.1,vec3(.03,.035,.05),night),cl*.55);
  float m=dot(v,md);c+=night*vec3(.9,.92,.8)*smoothstep(.99955,.9997,m)*(1.-.3*n2(v.xy*90.))+night*vec3(.25,.3,.35)*pow(max(m,0.),160.)*.35;
  vec3 g=floor(v*190.);float st=h3(g);if(st>.9965){vec3 f=fract(v*190.)-.5;c+=night*(1.-cl)*smoothstep(.35,.0,length(f))*vec3(.8,.85,1.)*(.35+.65*fract(st*913.));}}
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}));sky.name='Sky';sky.frustumCulled=false;sky.renderOrder=-10;
/* 時刻キー: [時, 天頂, 地平, 光色, 光強度, 半球光(空), 強度, 霧色, 霧濃度, 夜度, 昼度] */
const KEYS=[
 [0 ,0x0b1322,0x1b2838,0x7f9ad0,.34,0x33466a,.30,0x0c141d,.0165,1,0],
 [4.6,0x0a1020,0x1b2634,0x7f9ad0,.30,0x3a4a6a,.32,0x131c27,.0185,1,0],
 [6.0,0x4a6286,0xe0a27a,0xffb27a,1.3,0x9ab0c8,.8,0xb59a8a,.011,.35,.35],
 [8.0,0x5a92bc,0xd9dcc8,0xffe2b8,3.0,0xc6d6dc,2.0,0xc4cfc8,.0055,0,.9],
 [12.5,0x4a8abf,0xcfdcd4,0xfff0d4,3.6,0xccdce2,2.2,0xc2d0cc,.0045,0,1],
 [15.8,0x5a90b4,0xe6dcbc,0xffe0ae,3.4,0xcfd6d2,2.0,0xcfccb8,.005,0,.95],
 [17.3,0x56749a,0xf0b074,0xffb468,2.7,0xbcb6bc,1.35,0xd0a884,.007,.12,.6],
 [18.3,0x3a4a6c,0xc98a62,0xffa468,1.1,0x8d90a8,.7,0x7d6c6a,.0095,.55,.22],
 [19.2,0x131d36,0x3f4a62,0x8a98c0,.4,0x46567a,.42,0x262e40,.0125,.9,.04],
 [20.5,0x0d1628,0x1e2c40,0x7f9ad0,.36,0x35486c,.31,0x0e1620,.0155,1,0],
 [24,0x0b1322,0x1b2838,0x7f9ad0,.34,0x33466a,.30,0x0c141d,.0165,1,0]];
const E={hour:18.75,night:.6,day:.2};window.__env=E;
const _ca=new THREE.Color(),_cb=new THREE.Color();
const mixHex=(o,a,b,t)=>o.copy(_ca.set(a)).lerp(_cb.set(b),t);
