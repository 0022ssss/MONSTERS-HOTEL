/* ---------- 空(時刻で変化)。海側(北)から日が昇り、海側へ沈む ---------- */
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
 [0 ,0x0a1428,0x1c3044,0x86a2d8,.40,0x36507a,.36,0x142230,.0105,1,0],
 [3.0,0x0a1322,0x26343f,0x86a2d8,.36,0x3c5068,.36,0x24313a,.0200,1,0],
 [4.7,0x101c30,0x34424e,0x8aa0cc,.34,0x46586e,.38,0x34424a,.0180,1,0],
 [5.9,0x4c6a92,0xf0a884,0xffb488,1.35,0xa2b8d0,.9,0xd0ae9c,.0060,.35,.38],
 [7.6,0x5f9ccc,0xf0e0c0,0xffe0b4,3.0,0xccdce4,2.0,0xdadccc,.0030,0,.9],
 [12.5,0x3f8fd0,0xcfe6ea,0xfff4dc,3.8,0xd2e4ec,2.3,0xcfe2e4,.0022,0,1],
 [15.8,0x4f94c8,0xe6e4cc,0xffe6ba,3.4,0xd2dcdc,2.0,0xdad8c4,.0026,0,.95],
 [17.3,0x5a7cb0,0xffb878,0xffb060,2.9,0xc6bcc4,1.4,0xe6b48c,.0040,.12,.62],
 [18.3,0x44507e,0xff8a5c,0xff8e58,1.35,0x9a90b0,.78,0xb07a72,.0055,.5,.25],
 [19.2,0x182648,0x5a5a7a,0x8e9ecc,.42,0x4a5c86,.46,0x343c56,.0075,.88,.05],
 [20.5,0x0b1630,0x20344e,0x86a2d8,.42,0x38507c,.36,0x14202e,.0080,1,0],
 [24,0x0a1428,0x1c3044,0x86a2d8,.40,0x36507a,.36,0x142230,.0105,1,0]];
const E={hour:18.75,night:.6,day:.2};window.__env=E;
const _ca=new THREE.Color(),_cb=new THREE.Color();
const mixHex=(o,a,b,t)=>o.copy(_ca.set(a)).lerp(_cb.set(b),t);
