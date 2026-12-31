let KHOI_CANH=0; // dựng cảnh kiểu Thế giới khối: tán cây, mây, nệm thành khối vuông, đồ tròn thành khối cạnh
// PHÒNG DỰNG BẰNG CODE: các khối trong không gian thật, đèn bàn chiếu và đổ bóng thật.
const PV=`#version 300 es
in vec3 a,n,c;in vec2 u;in float m;uniform vec3 CAM;uniform mat3 CR;uniform float F,HOR,T;uniform vec2 R;out vec3 P,N,K;out vec2 U_;flat out float M;
void main(){vec3 w=a;if(m>7.5&&m<8.5){float g=sin(T*1.6+a.x*1.1+a.z*.8)+.5*sin(T*3.7+a.x*3.+a.y*2.);w.x+=g*u.x;w.y-=abs(g)*u.x*.2;}P=w;N=n;K=c;U_=u;M=m;vec3 q=(w-CAM)*CR;float z=q.z;gl_Position=vec4(2.*F*q.x/R.x,2.*F*q.y/R.y+z*(1.-2.*HOR/R.y),(z*30.05-3.)/29.95,z);}`;
const PF=`#version 300 es
precision highp float;precision highp int;layout(location=0) out vec4 oC;layout(location=1) out vec4 oN;in vec3 P,N,K;in vec2 U_;flat in float M;
uniform vec3 CAM,LP,CW;uniform float LS,NEO,CS;uniform vec3 B0[44],B1[44];uniform int NB;uniform vec4 S[64];uniform int NS;uniform sampler2D AT;uniform float T,NG,FK,KB;uniform vec3 SD,SUN,AMB,FOG,TROI;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float che(vec3 o,vec3 d,float L){vec3 id=1./d;for(int i=0;i<NB;i++){vec3 a=(B0[i]-o)*id,b=(B1[i]-o)*id,mn=min(a,b),mx=max(a,b);float n=max(max(mn.x,mn.y),mn.z),f=min(min(mx.x,mx.y),mx.z);if(n<f&&f>.0&&n<L&&n>-.0001)return 0.;}
 for(int i=0;i<NS;i++){vec3 q=o-S[i].xyz;float b=dot(q,d),c=dot(q,q)-S[i].w*S[i].w,h=b*b-c;if(h>0.&&-b>0.&&-b<L)return 0.;}return 1.;}
void main(){vec3 n=normalize(N),V=normalize(CAM-P);if(dot(n,V)<0.)n=-n;vec3 al=K;vec2 q=abs(n.y)>.6?P.xz:abs(n.x)>.6?P.zy:P.xy;
 float br=KB>.5?.5:vn(q*vec2(5.,16.)+3.)*.6+vn(q*vec2(17.,43.))*.4;
 if(M>.2&&M<.4){vec2 c=q/.36,i=floor(c),f=abs(fract(c)-.5);vec3 a2=max(max(al.x,al.y),al.z)-min(min(al.x,al.y),al.z)<.30&&NG>.01?al*.88:vec3(.74,.33,.24);al=mix(al,a2,mod(i.x+i.y,2.)*.8);al*=.94+.1*br;al*=1.-.45*smoothstep(.478,.488,max(f.x,f.y));}
 else if(M>.4&&M<.6){vec2 c=q/vec2(.2,.1),i=floor(c);c.x+=mod(i.y,2.)*.5;i=floor(c);vec2 f=abs(fract(c)-.5)*vec2(.2,.1);al*=.94+.1*h2(i);al*=1.-.32*max(step(.0955,f.x),step(.0455,f.y));}
 else if(M<1.5&&M>.9){al*=.93+.14*floor(br*4.)/3.;}
 else if(M<2.5&&M>1.5){float w=.23,i=floor(P.x/w),v=h2(vec2(i,floor((P.z+h2(vec2(i,3.))*2.)/1.3)));al*=.78+.34*v;al*=KB>.5?1.:.93+.13*step(.5,vn(vec2(P.x*40.,P.z*3.+i*7.)));float e=abs(fract(P.x/w)-.5);al*=1.-.55*smoothstep(.475,.49,e);float zz=abs(fract((P.z+h2(vec2(i,3.))*2.)/1.3)-.5);al*=1.-.5*smoothstep(.492,.496,zz);}
 else if(M<3.5&&M>2.5){al*=.9+.2*step(.52,vn(vec2(q.x*4.,q.y*46.)));}
 else if(M<4.5&&M>3.5){float s=step(.5,fract(U_.x*7.)),t=step(.5,fract(U_.y*7.));al=mix(al,vec3(.94,.90,.84),(s+t)*.28);al*=.95+.1*br;}
 else if(M<5.5&&M>4.5){vec4 t=texture(AT,U_);al=t.rgb;}
 else if(M>9.5&&M<10.5){vec2 c=U_*vec2(5.5,4.);float i=floor(c.y);c.x+=mod(i,2.)*.5;vec2 f=fract(c);al*=.86+.26*h2(floor(c));al*=1.-.5*smoothstep(.80,.97,f.y+.35*pow(abs(f.x-.5)*2.,2.)-.12);al*=1.-.28*smoothstep(.40,.5,abs(f.x-.5));}
 else if(M>10.5&&M<11.5){float k=vn(vec2(U_.x*26.,U_.y*3.));al*=.72+.5*k;al*=1.-.35*smoothstep(.86,.98,fract(U_.y*2.2+.12*vn(vec2(U_.x*5.,1.))));}
 else if(M>11.5&&M<12.5){vec2 c=q/vec2(.46,.27);float i=floor(c.y);c.x+=h2(vec2(i,2.))*.8;vec2 f=abs(fract(c)-.5);al*=.80+.32*h2(floor(c));al*=.93+.14*br;al*=1.-.42*max(smoothstep(.46,.485,f.x),smoothstep(.44,.475,f.y));}
 else if(M>12.5&&M<13.5){al*=.80+.34*floor((vn(q*2.1)*.6+vn(q*7.)*.4)*5.)/4.;}
 if(KB>.5){
  if(M>.9&&M<1.5&&abs(n.y)>.6){vec2 f=fract(q/.6);al=K*(1.-.22*max(1.-smoothstep(.01,.025,f.x),1.-smoothstep(.01,.025,f.y)));}
  else if(M>.9&&M<1.5){vec2 c=q/vec2(.8,.4);float i=floor(c.y);c.x+=mod(i,2.)*.5;vec2 f=fract(c);al=K*(.95+.07*h2(floor(c)));al*=1.-.30*max(1.-smoothstep(.015,.035,f.x),1.-smoothstep(.03,.06,f.y));al*=1.+.07*smoothstep(.86,.96,f.y);}
  else if((M>2.5&&M<3.5||M>12.5&&M<13.5)&&n.y>.6){vec2 c=floor(P.xz/1.),f=fract(P.xz/1.);al=K*(.95+.08*h2(c))*(1.+.04*mod(c.x+c.y,2.));al*=1.-.14*max(1.-smoothstep(.0,.02,f.x),1.-smoothstep(.0,.02,f.y));}
  else if(M>2.5&&M<3.5||M>12.5&&M<13.5)al=K*(.96+.06*h2(floor(q*3.)));
  else if(M>10.5&&M<11.5){al=K*(.9+.14*step(.5,fract(U_.y*6.)));}
 }
 else if(M>8.5&&M<9.5){vec3 v=normalize(P-CAM);float fr=pow(1.-abs(v.y),1.6);float w=vn(vec2(P.x*1.3+T*.18,P.z*5.-T*.35))*.6+vn(vec2(P.x*3.4-T*.25,P.z*14.+T*.2))*.4;vec3 c=mix(K,TROI,fr*.52);c=mix(c,c*1.22+.03,step(.56,w)*.7);c=mix(c,mix(TROI,vec3(1.),.65),step(.76,w)*.8);c*=1.-.20*step(w,.24);vec3 l=normalize(LP-P);float dl=distance(LP,P);c+=vec3(.9,.5,.2)*LS*NG*step(.5,w)*.5/(1.+dl*dl);c=mix(c,FOG,clamp((distance(CAM,P)-7.)/30.,0.,1.)*FK);oC=vec4(c,1.);oN=vec4(.5,1.,.5,distance(CAM,P));return;}
 else if(M>6.5&&M<7.5){vec4 t=texture(AT,U_);oC=vec4(t.rgb*K,1.);oN=vec4(n*.5+.5,distance(CAM,P));return;}
 else if(M>5.5&&M<6.5){oC=vec4(K,1.);oN=vec4(n*.5+.5,distance(CAM,P));return;}
 vec3 l=LP-P;float d=length(l);l/=d;float nl=dot(n,l),sh=nl>.01?che(P+n*.012,l,d-.10):0.;float e=max(nl,0.)*1.55/(.45+d*d*.55)*sh*LS+ (br-.5)*.035;
 float b1=smoothstep(.045,.075,e),b2=smoothstep(.27,.32,e),b3=smoothstep(.78,.86,e);
 vec3 amb=mix(vec3(.235,.235,.47),vec3(.32,.33,.58),clamp(n.y*.5+.5,0.,1.));amb*=.82+.25*smoothstep(3.2,.2,P.y);amb=mix(amb,vec3(1.)*(NG>.95?.88+.16*n.y:.97+.06*n.y),NG)*AMB;
 vec3 c=al*(amb+vec3(.30,.17,.07)*b1+vec3(.36,.25,.10)*b2+vec3(.22,.20,.12)*b3);
 // ánh cửa sổ hắt vào
 vec3 w=CW-P;float wd=length(w);float we=max(dot(n,w/wd),0.)/(.5+wd*wd*.5);c+=al*mix(vec3(.09,.22,.36),vec3(.24,.10,.27),NEO)*CS*smoothstep(.12,.17,we)*(n.y<-.5?.25:abs(n.x)>.6?.55:1.);

 if(dot(SUN,SUN)>.001){bool la=M>7.5&&M<8.5;float k=dot(n,SD);if(la)k=k*.75+.25;float bg=k>.05?che(P+n*.015+(vec3(vn(P.xz*3.),0.,vn(P.zx*3.+5.))-.5)*.28*NG,SD,40.):0.;c+=al*SUN*(smoothstep(.12,.19,k)*.78+smoothstep(.70,.78,k)*.30)*bg;}
 c=mix(c,FOG,clamp((distance(CAM,P)-7.)/30.,0.,1.)*FK);
 oC=vec4(c,1.);oN=vec4((M>7.5&&M<8.5)?vec3(.5):n*.5+.5,distance(CAM,P));}`;
const PE=`#version 300 es
precision highp float;uniform sampler2D C,N,ND,NP;uniform vec2 R;uniform float W,OC;out vec4 o;
void main(){ivec2 p=ivec2(gl_FragCoord.xy);vec4 c=texelFetch(C,p,0),n=texelFetch(N,p,0);if(OC>.5&&(c.a<.01||mod(texelFetch(ND,p,0).w,20.)<n.w-.012||texelFetch(NP,p,0).w<n.w-.05))discard;float e=0.;vec3 b=n.xyz*2.-1.;bool mem_=dot(b,b)<.05;vec4 s=c;float k=1.;
 for(int i=0;i<8;i++){float a=float(i)*.7854+.3;vec2 q=gl_FragCoord.xy+vec2(cos(a),sin(a))*W;vec4 m=texture(N,q/R),cc=texture(C,q/R);vec3 mb=m.xyz*2.-1.;if(mem_)e+=step(.5+n.w*.09,m.w-n.w)*.7;else e+=max(step(.05+n.w*.012,m.w-n.w)*.9,dot(mb,mb)<.05?0.:step(dot(mb,b),.6)*.6);if(i%2==0){s+=texture(C,(gl_FragCoord.xy+vec2(cos(a),sin(a))*.6)/R);k+=1.;}}
 s/=k;e=smoothstep(.8,3.2,e);vec3 col=mix(s.rgb/max(s.a,.001),vec3(.07,.045,.13),e*.72);o=vec4(col*s.a,s.a);}`;
class Luoi{constructor(){this.v=[];this.b=[];this.s=[];}
 d(p,n,c,u,m){this.v.push(...p,...n,...c,...u,m);}
 tu(p,n,c,m,u=[[0,1],[1,1],[1,0],[0,0]]){for(const i of[0,1,2,0,2,3])this.d(p[i],n,c,u[i],m);}
 hop(x0,y0,z0,x1,y1,z1,c,m=0,o={}){const C=mau(c),U=o.u;const f=(p,n,mm=m,u)=>this.tu(p,n,C,mm,u);
  f([[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]],[0,0,-1],U?5:m,U&&[[U[0],U[3]],[U[2],U[3]],[U[2],U[1]],[U[0],U[1]]]);f([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],[0,0,1]);f([[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],[-1,0,0]);f([[x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0]],[1,0,0]);f([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],[0,1,0]);f([[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],[0,-1,0]);if(o.b)this.b.push([[x0,y0,z0],[x1,y1,z1]]);}
 tien(x,y,z,P,c,m=0,o={}){const n=KHOI_CANH?Math.min(o.n||28,8):o.n||28,Cs=Array.isArray(c)?c.map(mau):P.map(()=>mau(c));for(let j=0;j<P.length-1;j++){const[r0,y0]=P[j],[r1,y1]=P[j+1],L=Math.hypot(r1-r0,y1-y0)||1,nr=(y1-y0)/L,ny=-(r1-r0)/L;for(let i=0;i<n;i++){const A=i/n*6.2832,B=(i+1)/n*6.2832,q=(a,r,Y)=>[x+Math.cos(a)*r,y+Y,z+Math.sin(a)*r],nn=a=>[Math.cos(a)*nr,ny,Math.sin(a)*nr],U=o.u,w=a=>U?[tr(U[0],U[2],((a/6.2832*2+(o.lech||0))%1+1)%1),0]:[0,0];const V=[[A,r0,y0],[B,r0,y0],[B,r1,y1],[A,r1,y1]];for(const k of[0,1,2,0,2,3]){const[a,r,Y]=V[k];const uv=U?[tr(U[0],U[2],i/n*2%1+(a===B?2/n:0)),tr(U[3],U[1],(Y-P[0][1])/(P[P.length-1][1]-P[0][1]))]:[0,0];this.d(q(a,r,Y),nn(a),Cs[j],uv,U&&j===o.vong?5:m);}}}}
 mem(x,y,z,a,b,c,co,m=0,e=.35,f){if(KHOI_CANH&&!f){const k=.88;return this.hop(x-a*k,y-b*k,z-c*k,x+a*k,y+b*k,z+c*k,co,m);}const N1=26,N2=14,s=(v,k)=>Math.sign(v)*Math.pow(Math.abs(v),k),q=(i,j)=>{const A=i/N1*6.2832,B=(j/N2-.5)*3.1416;const p=[x+a*s(Math.cos(A),e)*s(Math.cos(B),e),y+b*s(Math.sin(B),e*1.5),z+c*s(Math.sin(A),e)*s(Math.cos(B),e)];return f?f(p):p;};const C=mau(co);for(let i=0;i<N1;i++)for(let j=0;j<N2;j++){const V=[q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1)],nn=k=>{const p=V[k],d=[(p[0]-x)/a,(p[1]-y)/b,(p[2]-z)/c].map((v,i)=>s(v,2.2)/[a,b,c][i]),L=Math.hypot(...d)||1;return d.map(v=>v/L);};for(const k of[0,1,2,0,2,3])this.d(V[k],nn(k),C,[(V[k][0]-x)*.9,(V[k][2]-z)*.9],m);}}
 vai(x0,x1,y0,y1,z,bien,tan,c,m=0){const n=60,C=mau(c),X=i=>tr(x0,x1,i/n),Z=(i,y)=>z+Math.sin(i/n*6.2832*tan)*bien*(1-.35*y)+Math.sin(i/n*13)*bien*.2;for(let i=0;i<n;i++)for(let j=0;j<6;j++){const a=j/6,b=(j+1)/6,p=(i,q)=>[X(i),tr(y0,y1,q),Z(i,q)],V=[p(i,a),p(i+1,a),p(i+1,b),p(i,b)],dz=(Z(i+1,a)-Z(i,a))/(X(1)-X(0)),L=Math.hypot(dz,1);for(const k of[0,1,2,0,2,3])this.d(V[k],[dz/L,0,-1/L],C,[0,0],m);}}
}
const mau=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
class Phong{constructor(N,L,atlas,LP){const g=this.g=N.g;this.N=N;const w=N.c.width,h=N.c.height;this.LP=LP;this.p=this.mk(PV,PF,['a','n','c','u','m']);this.e=N.mk(VS,PE);this.L=L;
  this.tC=N.tx(g.RGBA8,g.RGBA,g.UNSIGNED_BYTE);this.tN=N.tx(g.RGBA16F,g.RGBA,g.HALF_FLOAT);this.fb=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,this.fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,this.tC,0);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT1,g.TEXTURE_2D,this.tN,0);const d=g.createRenderbuffer();g.bindRenderbuffer(g.RENDERBUFFER,d);g.renderbufferStorage(g.RENDERBUFFER,g.DEPTH_COMPONENT24,w,h);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,d);g.drawBuffers([g.COLOR_ATTACHMENT0,g.COLOR_ATTACHMENT1]);
  this.tA=g.createTexture();N.anh(this.tA,atlas);this.vao=g.createVertexArray();g.bindVertexArray(this.vao);const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array(L.v),g.STATIC_DRAW);[[0,3,0],[1,3,12],[2,3,24],[3,2,36],[4,1,44]].forEach(q=>{g.enableVertexAttribArray(q[0]);g.vertexAttribPointer(q[0],q[1],g.FLOAT,false,48,q[2]);});g.bindVertexArray(null);}
 mk(v,f,at){const g=this.g,p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(x));g.attachShader(p,x);}at.forEach((n,i)=>g.bindAttribLocation(p,i,n));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));return p;}
 ve(cam,S=[],o={}){const g=this.g,w=this.N.c.width,h=this.N.c.height,U=n=>g.getUniformLocation(this.p,n);g.useProgram(this.p);g.bindFramebuffer(g.FRAMEBUFFER,this.fb);g.viewport(0,0,w,h);g.disable(g.SCISSOR_TEST);g.enable(g.DEPTH_TEST);g.clearBufferfv(g.COLOR,0,[0,0,0,0]);g.clearBufferfv(g.COLOR,1,[.5,.5,.5,60]);g.clearBufferfv(g.DEPTH,0,[1]);
  g.uniform3f(U('CAM'),cam.x,cam.y,cam.z);g.uniformMatrix3fv(U('CR'),false,camM(cam));g.uniform1f(U('F'),cam.f);g.uniform1f(U('HOR'),cam.hor);g.uniform2f(U('R'),w,h);g.uniform3fv(U('LP'),this.LP);g.uniform1f(U('LS'),o.den??1);g.uniform1f(U('NEO'),o.neo||0);g.uniform3fv(U('CW'),o.cw||[0,1.85,4.1]);g.uniform1f(U('CS'),o.cs??1);g.uniform1f(U('T'),o.t||0);g.uniform1f(U('NG'),o.ngoai?1:0);g.uniform1f(U('FK'),o.suong||0);g.uniform1f(U('KB'),o.khoi?1:0);for(const[k,v]of[['SD',o.huong||[-.5,.7,-.5]],['SUN',o.nang||[0,0,0]],['AMB',o.amb||[1,1,1]],['FOG',o.mauSuong||[.8,.75,.8]],['TROI',o.mauTroi||[.6,.7,.9]]])g.uniform3fv(U(k),v);S=S.concat(this.L.s).slice(0,64);const B=this.L.b.slice(0,44);g.uniform1i(U('NB'),B.length);g.uniform3fv(U('B0'),B.flatMap(b=>b[0]));g.uniform3fv(U('B1'),B.flatMap(b=>b[1]));g.uniform1i(U('NS'),S.length);if(S.length)g.uniform4fv(U('S'),S.flat());g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,this.tA);g.uniform1i(U('AT'),0);
  g.bindVertexArray(this.vao);g.drawArrays(g.TRIANGLES,0,this.L.v.length/12);g.bindVertexArray(null);g.disable(g.DEPTH_TEST);
  g.useProgram(this.e);g.bindFramebuffer(g.FRAMEBUFFER,null);const V=n=>g.getUniformLocation(this.e,n);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,this.tC);g.uniform1i(V('C'),0);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,this.tN);g.uniform1i(V('N'),1);g.uniform2f(V('R'),w,h);g.uniform1f(V('W'),o.vien||2.2);g.uniform1f(V('OC'),0);for(const[k,i]of[['ND',2],['NP',3]]){g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,this.N.tN0);g.uniform1i(V(k),i);}g.drawArrays(g.TRIANGLES,0,3);g.finish();return this.N.c;}}
// bóng người đổ lên đồ vật: xấp xỉ bằng các quả cầu theo khung xương
function cauNguoi(d){const c=Math.cos(d.yaw),s=Math.sin(d.yaw),k=d.sc||1,W=j=>[(j[0]*c+j[2]*s)*k+d.vt[0],j[1]*k+d.vt[1],(-j[0]*s+j[2]*c)*k+d.vt[2]],m=(a,b)=>a.map((x,i)=>(x+b[i])/2),J=d.J;return[[W(J[2]),.27],[W(J[1]),.17],[W(m(J[0],J[1])),.17],[W(J[0]),.16],[W(m(J[0],m(J[1],J[2]))),.12],[W(J[4]),.07],[W(m(J[4],J[5])),.055],[W(J[5]),.06],[W(J[7]),.07],[W(m(J[7],J[8])),.055],[W(J[10]),.10],[W(m(J[10],J[11])),.09],[W(J[13]),.10],[W(m(J[13],J[14])),.09],[W(J[11]),.08],[W(J[14]),.08]].map(q=>[...q[0],q[1]]);}
