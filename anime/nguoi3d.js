// NHÂN VẬT KHỐI: dựng bằng công thức (SDF), tô mảng sáng tối, viền mực. Không có file model, không có ảnh.
const VS=`#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0,1);}`;
const FS1=`#version 300 es
precision highp float;precision highp int;
layout(location=0) out vec4 oC;layout(location=1) out vec4 oN;
uniform vec2 R;uniform float F,HOR;uniform mat3 CR;uniform vec3 CAM,L,VT;uniform mat3 YAW,TM,HM;uniform vec3 J[17];uniform sampler2D FACE,SHIRT;uniform float HC,BP,SC,BL,AP,NL,TD;uniform int KT;uniform vec3 PA[16],PS[16];uniform vec3 MS,MB,RIM,RD;uniform sampler2D RN;uniform float CO,VY,GH,RA,KV,BMU;uniform sampler2D PR;uniform vec3 BW,HL;uniform float KH;uniform int TK;uniform int PK;uniform int VK;
// J: 0 hong 1 nguc 2 dau 3 vaiT 4 khuyuT 5 tayT 6 vaiP 7 khuyuP 8 tayP 9 hongT 10 goiT 11 coT 12 hongP 13 goiP 14 coP 15 huongbanT 16 huongbanP
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float el(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float rc(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 ba=b-a;float l2=dot(ba,ba),rr=r1-r2,a2=l2-rr*rr,il2=1./l2;vec3 pa=p-a;float y=dot(pa,ba),z=y-l2;vec3 q=pa*l2-ba*y;float x2=dot(q,q),y2=y*y*l2,z2=z*z*l2,k=sign(rr)*rr*rr*x2;if(sign(z)*a2*z2>k)return sqrt(x2+z2)*il2-r2;if(sign(y)*a2*y2<k)return sqrt(x2+y2)*il2-r1;return (sqrt(x2*a2*il2)+y*rr)*il2-r1;}
float cc(vec3 p,vec3 a,vec3 b,float ra,float rb){float rba=rb-ra,baba=dot(b-a,b-a),papa=dot(p-a,p-a),paba=dot(p-a,b-a)/baba,x=sqrt(max(0.,papa-paba*paba*baba)),cax=max(0.,x-((paba<.5)?ra:rb)),cay=abs(paba-.5)-.5,k=rba*rba+baba,f=clamp((rba*(x-ra)+paba*baba)/k,0.,1.),cbx=x-ra-f*rba,cby=paba-f,s=(cbx<0.&&cay<0.)?-1.:1.;return s*sqrt(min(cax*cax+cay*cay*baba,cbx*cbx+cby*cby*baba));}
float bx(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
vec2 u(vec2 a,float d,float m){return d<a.x?vec2(d,m):a;}
float shoe(vec3 p,vec3 a,vec3 f){vec3 r=normalize(cross(vec3(0,1,0),f)),n=cross(f,r);vec3 q=p-a;q=vec3(dot(q,r),dot(q,n),dot(q,f));float d=el(q-vec3(0,-.035,.075),vec3(.075,.062,.15));d=sm(d,length(q-vec3(0,-.005,-.01))-.07,.05);return max(d,-(q.y+.075));}
float sole(vec3 p,vec3 a,vec3 f){vec3 r=normalize(cross(vec3(0,1,0),f)),n=cross(f,r);vec3 q=p-a;q=vec3(dot(q,r),dot(q,n),dot(q,f));vec2 e=q.xz-vec2(0,.065);float d=(length(e/vec2(.082,.155))-1.)*.08;return max(d,abs(q.y+.073)-.016);}
float tay(vec3 p,vec3 a,vec3 d,float sd){vec3 q=p-a-d*.07;float B=length(q)-.13;if(B>.06)return B;vec3 X=vec3(1,0,0)*TM,l=normalize(cross(d,X)),n=normalize(cross(l,d))*sd;
 float r=rc(p,a+d*.02,a+d*.055,.040,.046);for(int i=0;i<4;i++){float k=float(i)-1.5;vec3 b=a+d*.06+l*k*.025;float L=.055-.007*abs(k-.4);vec3 m=b+d*L,e=m+d*.03-n*.028;r=min(r,min(rc(p,b,m,.0195,.018),rc(p,m,e,.018,.015)));}
 vec3 t0=a+d*.02+l*.035;r=sm(r,rc(p,t0,t0+l*.028+d*.05-n*.012,.021,.017),.012);return r;}
// Boong: softer palm with separated, gently tapered fingers.
float tayBoong(vec3 p,vec3 a,vec3 d,float sd){
 vec3 q=p-a-d*.065;float bound=length(q)-.13;if(bound>.07)return bound;
 vec3 X=vec3(1,0,0)*TM,l=normalize(cross(d,X)),n=normalize(cross(l,d))*sd;
 float palm=rc(p,a+d*.012,a+d*.041,.035,.037);
 for(int i=0;i<4;i++){
  float k=float(i)-1.5;float side=k*.027;
  vec3 b=a+d*.043+l*side;
  float length_=.071-.009*abs(k-.2);
  vec3 mid=b+d*(length_*.65)-n*.006;
  vec3 tip=b+d*length_-n*.015;
  palm=min(palm,rc(p,b,mid,.012,.0115));
  palm=min(palm,rc(p,mid,tip,.0115,.009));
 }
 vec3 t=a+d*.025+l*.034;
 palm=sm(palm,rc(p,t,t+l*.030+d*.052-n*.008,.016,.011),.009);
 return palm;
}
// Rounded sneakers with an independent sole, compatible with the existing foot rig.
float giayBoong(vec3 p,vec3 a,vec3 f){
 vec3 r=normalize(cross(vec3(0,1,0),f)),n=cross(f,r);vec3 q=p-a;q=vec3(dot(q,r),dot(q,n),dot(q,f));
 float upper=el(q-vec3(0,-.025,.060),vec3(.076,.065,.142));
 float heel=el(q-vec3(0,-.005,-.037),vec3(.069,.065,.069));
 upper=sm(upper,heel,.025);
 return max(upper,-q.y-.063);
}
float deBoong(vec3 p,vec3 a,vec3 f){
 vec3 r=normalize(cross(vec3(0,1,0),f)),n=cross(f,r);vec3 q=p-a;q=vec3(dot(q,r),dot(q,n),dot(q,f));
 float outline=el(q-vec3(0,-.067,.060),vec3(.079,.020,.147));
 return outline;
}
vec2 camDo(vec3 p,vec2 r){vec3 dP=normalize(J[8]-J[7]);
 float ps=HC<.5?9.:bx(YAW*vec3(0)+TM*(p-(J[8]+dP*.10))-vec3(-.01,.05,.03),vec3(.075,.10,.014),.008);if(HC>4.5){vec3 e=J[8]+dP*.06;r=u(r,rc(p,e+vec3(0,.10,-.03),e+vec3(.0,-.22,.05),.011,.011),10.);}else if(HC>3.5){vec3 q=p-BW-vec3(0,.065,0);float w=length(q-vec3(0,.095,0))-.165;w=max(w,q.y-.075);w=max(w,-(length(q-vec3(0,.10,0))-.150));w=min(w,cc(q,vec3(0,-.085,0),vec3(0,-.05,0),.07,.075));r=u(r,w,13.);float c=max(length(q-vec3(0,.095,0))-.153,q.y-.045);c=min(c,el(q-vec3(.03,.05,-.02),vec3(.055,.018,.04)));r=u(r,c,10.);}else if(HC<1.5)r=u(r,ps,9.);else{vec3 q=TM*(p-(J[8]+dP*.085));q=HC<2.5?q-vec3(-.028,.035,.0):q-vec3(0,.045,.02);if(HC<2.5){q.yz=mat2(.94,.34,-.34,.94)*q.yz;}else q.yz=mat2(.8,.6,-.6,.8)*q.yz;r=u(r,bx(q,HC<2.5?vec3(.014,.125,.062):vec3(.062,.012,.125),.01),10.);}
 return r;}
vec2 ghe(vec3 p,vec2 r){
 if(GH>.5){vec3 q=p-vec3(J[0].x,0.,J[0].z-.02);float g=max(length(q.xz)-.19,abs(q.y-.27)-.035)-.01;g=min(g,max(length(q.xz)-.055,abs(q.y-.12)-.12));g=min(g,max(length(q.xz)-.15,abs(q.y-.012)-.012));r=u(r,g,10.);}
 return r;}
vec2 mapKhoi(vec3 p);
vec2 map(vec3 p){
 if(KH>.5)return mapKhoi(p);
 vec2 r=vec2(9.,0.);
 vec3 h=HM*(p-J[2]);if(KT==8)h/=.94;float hb=length(h-vec3(0,.05,0))-(NL>.5||KT==3?.76:KT==8?.65:KT==4||RA>.01?.58:.46);
 if(hb>.12)r=vec2(hb,1.);else{
  float d=el(h-vec3(0,.05,-.015),vec3(.262,.272,.272));d=sm(d,el(h-vec3(0,-.10,.05),vec3(.172,.168,.195)),.12);
  d=sm(d,el(h-vec3(0,-.035,.262),vec3(.024,.04,.034)),.035);
  float e=el(vec3(abs(h.x)-.262,h.y+.02,h.z+.0),vec3(.036,.066,.046));d=sm(d,e,.015);if(KT==7)d=length(h-vec3(0,.05,0))-.30;
  if(KT==8){
   d=sm(el(h-vec3(0,.065,-.018),vec3(.225,.261,.220)),el(h-vec3(0,-.113,.025),vec3(.166,.160,.182)),.093);
   d=sm(d,rc(h,vec3(0,.010,.190),vec3(.007,-.058,.237),.016,.020),.026);
   d=sm(d,el(vec3(abs(h.x)-.224,h.y+.023,h.z+.005),vec3(.043,.060,.035)),.018);
  }r=u(r,d,1.);
  float t=9.;vec3 h0=h;h-=HL*(.12+1.5*max(h.y,0.)+.9*max(-h.z,0.));if(KT==0){
  // toc
  t=el(h-vec3(0,.095,-.035),vec3(.292,.285,.296));float cut=h.y-.135-.05*smoothstep(.0,.25,abs(h.x))*-1.;cut=max(-(h.y-.14+.42*h.x*h.x*4.*.0),0.);
  float face=max(h.z-(-.02+smoothstep(-.1,.18,h.y)*.06),-(h.y-.15));t=max(t,min(h.z+.05-.0,1.)<0.?-h.y-.2+.2*smoothstep(.0,-.25,h.z)*-1.:.13-h.y);
  // chom toc: mai truoc va dinh dau
  float s=rc(h,vec3(-.16,.27,.16),vec3(-.235,.10,.225),.085,.006);
  s=min(s,rc(h,vec3(-.09,.29,.18),vec3(-.13,.085,.292),.085,.005));
  s=min(s,rc(h,vec3(.0,.3,.18),vec3(-.035,.10,.31),.085,.005));
  s=min(s,rc(h,vec3(.09,.29,.18),vec3(.07,.075,.302),.085,.005));
  s=min(s,rc(h,vec3(.16,.27,.15),vec3(.175,.09,.262),.085,.005));
  s=min(s,rc(h,vec3(.22,.2,.06),vec3(.275,.02,.12),.075,.005));
  s=min(s,rc(h,vec3(-.22,.2,.06),vec3(-.28,.02,.12),.075,.005));
  s=min(s,rc(h,vec3(-.05,.3,.0),vec3(-.16,.445,.05),.1,.005));
  s=min(s,rc(h,vec3(.05,.31,.0),vec3(.03,.48,.03),.1,.005));
  s=min(s,rc(h,vec3(.1,.28,-.02),vec3(.225,.41,.02),.1,.005));
  s=min(s,rc(h,vec3(-.16,.22,-.08),vec3(-.33,.33,-.08),.1,.005));
  s=min(s,rc(h,vec3(.16,.22,-.1),vec3(.345,.27,-.12),.1,.005));
  s=min(s,rc(h,vec3(0.,.2,-.17),vec3(.03,.33,-.37),.12,.005));
  s=min(s,rc(h,vec3(-.1,.05,-.2),vec3(-.15,-.03,-.36),.12,.005));
  s=min(s,rc(h,vec3(.1,.05,-.2),vec3(.17,.0,-.36),.12,.005));
  s=min(s,rc(h,vec3(0.,-.05,-.2),vec3(.0,-.2,-.26),.1,.005));
  t=sm(t,s,.03);}
  else if(KT==1){t=el(h-vec3(0,.075,-.035),vec3(.288,.292,.29));t=max(t,-el(h-vec3(0,-.13,.27),vec3(.222,.33,.24)));t=max(t,-h.y-.17);
   vec3 g=vec3(abs(h.x),h.yz);t=sm(t,rc(g,vec3(.02,.29,.13),vec3(.235,.06,.175),.06,.03),.04);t=sm(t,rc(g,vec3(.235,.06,.185),vec3(.25,-.12,.10),.03,.008),.03);t=sm(t,length((h-vec3(0,-.03,-.32))*vec3(1.,1.1,1.1))-.115,.03);}
  else if(KT==3){t=el(h-vec3(0,.075,-.035),vec3(.290,.294,.292));t=max(t,-el(h-vec3(0,-.15,.28),vec3(.226,.31,.245)));t=max(t,-h.y-.20);t=sm(t,el(h-vec3(0,-.23,-.150),vec3(.258,.42,.135)),.06);vec3 g=vec3(abs(h.x),h.yz);t=sm(t,rc(g,vec3(.232,.12,.13),vec3(.268,-.36,.06),.062,.02),.03);
   float s=rc(h,vec3(-.15,.28,.16),vec3(-.205,.075,.235),.08,.006);s=min(s,rc(h,vec3(-.06,.30,.18),vec3(-.105,.075,.292),.08,.005));s=min(s,rc(h,vec3(.04,.30,.18),vec3(.02,.085,.310),.08,.005));s=min(s,rc(h,vec3(.13,.28,.16),vec3(.145,.07,.275),.08,.006));t=sm(t,s,.03);}
  else if(KT==4){t=el(h-vec3(0,.07,-.03),vec3(.284,.288,.288));t=max(t,-el(h-vec3(0,-.14,.28),vec3(.235,.335,.25)));t=max(t,-h.y-.15);t=sm(t,length((h-vec3(0,.385,-.06))*vec3(1.,.85,1.))-.082,.02);r=u(r,max(abs(h.y-.330)-.020,length(h.xz-vec2(0,-.06))-.088),12.);}
  else if(KT==5){t=el(h-vec3(0,.068,-.028),vec3(.280,.284,.288));t=max(t,-el(h-vec3(0,-.12,.28),vec3(.246,.292,.255)));t=max(t,-h.y-.13);t=sm(t,rc(h,vec3(-.17,.255,.15),vec3(.10,.275,.20),.085,.075),.03);t=sm(t,rc(h,vec3(.08,.285,.19),vec3(.245,.13,.17),.07,.018),.02);}
  else if(KT==8){
   // Boong A: fitted hair shell, swept fringe and tapered sideburns.
   t=el(h-vec3(0,.081,-.032),vec3(.250,.269,.246));
   t=max(t,-el(h-vec3(0,-.095,.235),vec3(.209,.286,.233)));
   t=max(t,-h.y-.075);t=max(t,h.y-.295);
   // Three simple tapered locks following the forehead, tucked inside the cap.
   float f=rc(h,vec3(.070,.181,.195),vec3(-.079,.080,.233),.052,.005);
   f=min(f,rc(h,vec3(-.032,.187,.192),vec3(-.173,.101,.187),.047,.005));
   f=min(f,rc(h,vec3(.154,.176,.144),vec3(.202,.086,.166),.040,.005));
   vec3 a=vec3(abs(h.x),h.yz);
   f=min(f,rc(a,vec3(.209,.109,.064),vec3(.221,-.003,.058),.026,.006));
   t=sm(t,f,.022);if(BMU>.5)t=max(t,h.y-.148);
  }
  else if(KT==7){t=9.;} // Boong original: round clean silhouette
  else if(KT==6){t=el(h-vec3(0,.05,-.03),vec3(.285,.284,.292));t=max(t,-el(h-vec3(0,-.02,.24),vec3(.25,.34,.24)));t=max(t,max(-h.y-.16,h.y-.085-.25*max(-h.z,0.)));}
  else{t=el(h-vec3(0,.065,-.025),vec3(.276,.279,.286));t=max(t,-el(h-vec3(0,-.12,.27),vec3(.255,.30,.27)));t=max(t,-h.y-.13);}
  if(KV>.5){float bd=max(el(h-vec3(0,.06,-.02),vec3(.300,.314,.310)),abs(h.y-.15-.12*h.z)-.045);if(KT==2){bd=min(bd,rc(h,vec3(.0,.10,-.32),vec3(.10,.01,-.36),.03,.018));bd=min(bd,rc(h,vec3(.0,.10,-.32),vec3(-.08,-.02,-.36),.03,.016));}r=u(r,bd,12.);}
  if(RA>.01){vec3 g=vec3(abs(h.x),h.yz);float b=rc(h,vec3(0,-.225,.205),vec3(0,-.23-RA,.23),.062,.008);b=sm(b,rc(g,vec3(.075,-.195,.215),vec3(.05,-.22-RA*.6,.225),.034,.006),.03);r=u(r,b,5.);}
  h=h0;
  if(KT==8&&BMU>.5){
   float hat=max(el(h-vec3(0,.142,-.026),vec3(.278,.228,.277)),.143-h.y);
   float brim=el(h-vec3(0,.149,.259),vec3(.204,.020,.155));
   brim=max(brim,.128-h.y);r=u(r,min(hat,brim),12.);

  }
  if(NL>.5){vec3 g=h-vec3(0,.135,-.03);g.yz=mat2(.985,.17,-.17,.985)*g.yz;float c=cc(g,vec3(0),vec3(0,.36,0),.50,.008);c=max(c,-cc(g-vec3(0,-.035,0),vec3(0,-.02,0),vec3(0,.36,0),.505,.0));r=u(r,c*.8,12.);}
  r=u(r,t,5.);
 }
 if(KT==8)r.x*=.94;
 vec3 b=TM*(p-J[0]);float bb=length(b-vec3(0,.28,-.05))-.44;
 if(bb>.15)r=u(r,bb,2.);else{
  vec3 q=b*vec3(.80,1.,1.12);float d=rc(q,vec3(0,.1,0),vec3(0,.40,0),.142,.145);
  d=sm(d,rc(b,vec3(-.13,.47,-.005),vec3(.13,.47,-.005),.07,.07),.09);
  float hem=cc(b*vec3(.84,1.,1.1),vec3(0,-.115,0),vec3(0,.2,0),.180,.140)-.008;d=sm(d,hem,.05);if(BL>.01)d=sm(d,el(b-vec3(0,.14,.055),vec3(.19,.20,.155)*(1.+BL)),.08);d*=.86;r=u(r,d,2.);if(AP>.5){float a=max(d-.013,max(max(abs(b.x)-.135-.09*smoothstep(.34,.22,b.y),b.y-.40),.03-b.z));float kz=max(max((TM*(J[10]-J[0])).z,(TM*(J[13]-J[0])).z)-.03,0.)*clamp(-b.y/.29,0.,1.);a=min(a,.85*bx(b-vec3(0,-.17,.165+BL*.12+kz),vec3(.185,.16,.012),.01));r=u(r,a,11.);}
  r=u(r,rc(b,vec3(0,.47,.0),vec3(0,.6,.015),.066,.062),1.);
  float co=abs(length((b-vec3(0,.535,.005)).xz*vec2(1.,1.1))-.085)-.012;co=max(co,abs(b.y-.535-.25*b.z*-1.)-.022);r=u(r,co*.8,8.);
  if(KT==8&&TD>.5){vec3 hood=b-vec3(0,.505,-.105);float hoodOutside=el(hood,vec3(.142,.142,.115));float hoodInside=el(hood-vec3(0,.039,.035),vec3(.112,.112,.100));float hoodLip=max(hoodOutside,-hoodInside);hoodLip=max(hoodLip,-hood.y-.040);r=u(r,hoodLip,2.);}
  float bp=BP<.5?9.:bx(b-vec3(0,.27,-.245),vec3(.165,.22,.095),.06);if(BP>.5)bp=min(bp,bx(b-vec3(0,.18,-.35),vec3(.115,.09,.04),.03));r=u(r,bp,6.);
 }
 float ba=min(length(p-J[4]),length(p-J[7]))-.42;if(HC>3.5)ba=min(ba,length(p-BW-vec3(0,.05,0))-.24);if(ba>.10){if(ba<r.x)r=vec2(ba,1.);}else{
 // tay ao, tay
 vec3 eT=mix(J[3],J[4],.78),eP=mix(J[6],J[7],.78);
 float sl=min(cc(p,J[3],eT,.074,.094),cc(p,J[6],eP,.074,.094))-.01;sl=min(sl,min(length(p-J[3])-.088,length(p-J[6])-.088));r.x=r.x;
 if(TD>.5){sl=min(min(cc(p,J[3],J[4],.078,.070),cc(p,J[4],mix(J[4],J[5],.93),.070,.080)),min(cc(p,J[6],J[7],.078,.070),cc(p,J[7],mix(J[7],J[8],.93),.070,.080)))-.008;sl=min(sl,min(min(length(p-J[3])-.088,length(p-J[6])-.088),min(length(p-J[4])-.079,length(p-J[7])-.079)));}
 if(r.y==2.)r.x=sm(r.x,sl,.006+.05*smoothstep(.30,.43,b.y));else r=u(r,sl,2.);
 float ar=min(rc(p,J[3],J[4],.055,.052),rc(p,J[4],J[5],.054,.040));ar=min(ar,min(rc(p,J[6],J[7],.055,.052),rc(p,J[7],J[8],.054,.040)));
 vec3 dT=normalize(J[5]-J[4]),dP=normalize(J[8]-J[7]);
 ar=min(ar,KT==8?min(tayBoong(p,J[5],dT,-1.),tayBoong(p,J[8],dP,1.)):min(tay(p,J[5],dT,-1.),tay(p,J[8],dP,1.)));
 r=u(r,ar,1.);
 r=camDo(p,r);
 }
 float bq=p.y-J[0].y-.16;if(bq>.10){if(bq<r.x)r=vec2(bq,3.);}else{
 // quan
 float lg=min(cc(p,J[9],J[10],.092,.09),cc(p,J[10],mix(J[10],J[11],.93),.092,.088))-.008;lg=min(lg,min(cc(p,J[12],J[13],.092,.09),cc(p,J[13],mix(J[13],J[14],.93),.092,.088))-.008);
 lg=min(lg,min(length(p-J[10])-.099,length(p-J[13])-.099));
 // Relaxed fit: wider thighs and knees, tapered cuffs. Existing foot rig stays in place.
 if(KT==8&&TD>.5&&VY<.01){
  vec3 lateral=normalize(J[12]-J[9]);
  vec3 lt=J[9],rt=J[12];
  vec3 lk=J[10]-lateral*.026,rk=J[13]+lateral*.026;
  vec3 la=mix(J[10],J[11],.93)-lateral*.012,ra=mix(J[13],J[14],.93)+lateral*.012;
  float l=sm(cc(p,lt,lk,.092,.112),cc(p,lk,la,.112,.083),.035);l=sm(l,length(p-lk)-.115,.035);
  float rgt=sm(cc(p,rt,rk,.092,.112),cc(p,rk,ra,.112,.083),.035);rgt=sm(rgt,length(p-rk)-.115,.035);
  lg=min(l,rgt)-.008;
 }

 if(VY>.01)lg=max(lg,p.y-VY-.02);else lg=sm(lg,el(b-vec3(0,-.02,0),vec3(.15,.10,.115)),.05);r=u(r,lg,3.);
 r=u(r,min(rc(p,J[10],J[11],.05,.045),rc(p,J[13],J[14],.05,.045)),7.);
 r=u(r,KT==8?min(giayBoong(p,J[11],J[15]),giayBoong(p,J[14],J[16])):min(shoe(p,J[11],J[15]),shoe(p,J[14],J[16])),4.);r=u(r,KT==8?min(deBoong(p,J[11],J[15]),deBoong(p,J[14],J[16])):min(sole(p,J[11],J[15]),sole(p,J[14],J[16])),7.);
 if(VY>.01){vec3 m=mix(J[11],J[14],.5);float w=.232+.40*abs(J[11].z-J[14].z)+.45*max(abs(J[11].x-J[14].x)-.21,0.);r=u(r,.82*(cc(p,J[0]+vec3(0,.05,-.005),vec3(mix(J[0].x,m.x,.8),VY,mix(J[0].z,m.z,.8)),.196,w)-.01),2.);}
 r=ghe(p,r);
 }
 return r;}
// KHỐI ĐỒ CHƠI: đầu, thân, tay chân là hộp bo góc. TK: kiểu tóc khối.
float sb(vec3 p,vec3 a,vec3 b,vec2 r,float rr,float ea,float eb,vec3 X){vec3 d=b-a;float L=max(length(d),1e-4);d/=L;vec3 R=abs(dot(d,X))>.85?vec3(0,0,1)*TM:X;vec3 z=normalize(cross(R,d)),x=cross(d,z),q=p-a;return bx(vec3(dot(q,x),dot(q,d)-(L+eb-ea)*.5,dot(q,z)),vec3(r.x,(L+ea+eb)*.5,r.y),rr);}
float cpT(vec3 p,vec3 a,vec3 b,float ra,float rb){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(ra,rb,h);}
float elK(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/max(k1,1e-4);}
// big toy head: the whole head (hair, hats, glasses) is built in a space scaled by HS, chin kept on the neck
const float HS=1.24,HY=-.0258;
vec3 hK(vec3 p){return (HM*(p-J[2])-vec3(0,HY,0))/HS;}
// Sculpted 3D hair for Boong's rounded-cube head: smooth fitted cap, real 3D tapered bangs (never sliced flat), attached braids/buns, face kept clear
float tocMem(vec3 h,int k){
 // smooth rounded-cube cap matching the Boong head silhouette (no helmet lip)
 float cap=bx(h-vec3(0,.032,-.010),vec3(.238,.224,.232),.095);
 float cut=k==15||k==20?-.28:k==16||k==18?-.11:-.06;
 // cut only the base cap off the face so 3D bangs can drape cleanly across the forehead
 float back=max(cap,max(h.z-.02,cut-h.y));
 float side=max(cap,max(.172-abs(h.x),max(-.06-h.y,h.z-.13)));
 float top=max(cap,.125-h.y);
 float t=sm(top,min(back,side),.025);
 vec3 ah=vec3(abs(h.x),h.yz);
 // soft tapered sideburns hugging both sides of the head
 t=sm(t,cpT(ah,vec3(.210,.11,.08),vec3(.212,-.03,.11),.032,.012),.020);
 if(k==13){
  // swept side-parted 3D bangs + gentle volume on top
  t=sm(t,elK(h-vec3(.02,.185,.02),vec3(.225,.085,.210)),.04);
  t=sm(t,cpT(h,vec3(-.06,.21,.15),vec3(.19,.105,.220),.044,.012),.025);
  t=sm(t,cpT(h,vec3(-.02,.20,.16),vec3(.11,.095,.225),.040,.010),.022);
  t=sm(t,cpT(h,vec3(-.10,.20,.14),vec3(-.20,.105,.208),.038,.012),.022);
  t=sm(t,cpT(h,vec3(.08,.20,.14),vec3(.21,.115,.198),.034,.010),.020);
 }else if(k==14){
  // energetic swept-up 3D locks + neat bangs
  for(int i=0;i<5;i++){float a=float(i)*.75-1.5;vec3 d=normalize(vec3(sin(a)*.85,1.05,.25+cos(a)*.4));t=sm(t,cpT(h,vec3(0,.16,0)+d*.10,vec3(0,.16,0)+d*.26,.052,.010),.030);}
  t=sm(t,cpT(h,vec3(-.05,.20,.15),vec3(-.14,.10,.218),.036,.010),.020);
  t=sm(t,cpT(h,vec3(.04,.20,.15),vec3(.14,.10,.218),.036,.010),.020);
 }else if(k==15){
  // long straight 3D hair draping smoothly down the back and sides
  t=sm(t,elK(h-vec3(0,-.12,-.11),vec3(.245,.30,.12)),.045);
  t=sm(t,cpT(ah,vec3(.215,.10,.06),vec3(.230,-.28,.09),.048,.024),.030);
  t=sm(t,cpT(h,vec3(-.02,.21,.15),vec3(-.17,.10,.215),.038,.010),.022);
  t=sm(t,cpT(h,vec3(.02,.21,.15),vec3(.17,.10,.215),.038,.010),.022);
 }else if(k==16){
  // flowing high ponytail + soft parted bangs
  t=sm(t,cpT(h,vec3(0,.16,-.19),vec3(0,.02,-.28),.058,.044),.030);
  t=sm(t,cpT(h,vec3(0,.02,-.28),vec3(0,-.20,-.24),.044,.018),.028);
  t=sm(t,cpT(h,vec3(-.04,.21,.15),vec3(.14,.10,.220),.040,.010),.022);
  t=sm(t,cpT(h,vec3(-.08,.20,.15),vec3(-.17,.105,.212),.034,.010),.020);
 }else if(k==17||k==23){
  // tidy curly puffs hugging the head (compact & light)
  float rr=k==17?.072:.056,R0=k==17?.248:.232;
  t=sm(t,elK(h-vec3(0,.12,-.01),vec3(R0,k==17?.19:.165,R0)),.035);
  for(int i=0;i<7;i++){float a=float(i)*.8976+.2;vec2 cs=vec2(sin(a),cos(a));t=sm(t,length(h-vec3(cs.x*R0*.92,.14,cs.y*R0*.92-.01))-rr,.025);}
  for(int i=0;i<4;i++){float a=float(i)*1.5708+.4;vec2 cs=vec2(sin(a),cos(a));t=sm(t,length(h-vec3(cs.x*R0*.52,k==17?.25:.225,cs.y*R0*.52-.01))-rr,.025);}
 }else if(k==18){
  // neat round top bun + soft framing bangs
  t=sm(t,elK(h-vec3(0,.285,-.045),vec3(.105,.088,.105)),.035);
  t=sm(t,cpT(h,vec3(-.04,.21,.15),vec3(.17,.105,.216),.040,.012),.022);
  t=sm(t,cpT(h,vec3(-.08,.20,.15),vec3(-.18,.11,.210),.036,.012),.022);
 }else if(k==20){
  // cute twin pigtails seamlessly attached to the sides + soft 3D fringe
  t=sm(t,cpT(ah,vec3(.215,.11,-.02),vec3(.265,-.04,-.03),.054,.042),.035);
  t=sm(t,cpT(ah,vec3(.265,-.04,-.03),vec3(.250,-.19,-.01),.042,.020),.030);
  t=sm(t,cpT(h,vec3(-.12,.20,.14),vec3(-.15,.10,.214),.034,.010),.020);
  t=sm(t,cpT(h,vec3(-.03,.21,.15),vec3(-.04,.095,.222),.036,.010),.020);
  t=sm(t,cpT(h,vec3(.05,.21,.15),vec3(.07,.098,.220),.036,.010),.020);
  t=sm(t,cpT(h,vec3(.13,.20,.14),vec3(.16,.105,.212),.034,.010),.020);
 }else if(k==21){
  // sleek swept-back volume
  t=sm(t,elK(h-vec3(0,.165,-.02),vec3(.232,.115,.225)),.04);
  t=sm(t,cpT(h,vec3(-.06,.21,.15),vec3(.12,.14,.210),.042,.018),.025);
 }else if(k==22){
  // clean center-parted curtain bangs
  t=sm(t,cpT(h,vec3(-.02,.21,.15),vec3(-.19,.10,.212),.044,.012),.024);
  t=sm(t,cpT(h,vec3(.02,.21,.15),vec3(.19,.10,.212),.044,.012),.024);
  t=max(t,-cpT(h,vec3(0,.30,.20),vec3(0,.26,-.08),.012,.012));
 }else if(k==19||k==24){
  // tousled / mohawk-styled 3D locks
  for(int i=0;i<5;i++){float f=float(i)/4.;vec3 b=vec3(0,.20,.14-f*.30);t=sm(t,cpT(h,b,b+vec3(0,.13-.03*f,-.04),.055,.012),.028);}
  t=sm(t,cpT(h,vec3(-.05,.20,.15),vec3(-.13,.10,.218),.036,.010),.020);
  t=sm(t,cpT(h,vec3(.05,.20,.15),vec3(.13,.10,.218),.036,.010),.020);
 }
 // safety cut well below the bangs so hair never intrudes on the eyes or face
 t=max(t,-max(.155-h.z,h.y-.078));
 return t;}
vec2 mapKhoi(vec3 p){
 vec2 r=vec2(9.,0.);
 vec3 h=hK(p);float hb=length(h)-.62;
 if(hb>.10)r=vec2(hb,1.);else{
  r=u(r,bx(h,vec3(.215,.205,.20),.042),1.);
  float sh=bx(h-vec3(0,.012,-.008),vec3(.232,.222,.218),.05),top=.095-h.y,back=max(h.z+.10,-.06-h.y),side=max(.168-abs(h.x),-.13-h.y),t=9.;
  vec3 a=vec3(abs(h.x),h.yz);
  if(TK==1||TK==2||TK==6||TK==7)t=max(sh,min(top,back));
  if(TK==2){float s=rc(h,vec3(-.13,.17,.08),vec3(-.25,.33,.13),.075,.012);s=min(s,rc(h,vec3(0,.19,.10),vec3(.02,.41,.17),.08,.012));s=min(s,rc(h,vec3(.13,.17,.08),vec3(.26,.32,.11),.075,.012));s=min(s,rc(h,vec3(-.09,.19,-.08),vec3(-.17,.38,-.19),.08,.012));s=min(s,rc(h,vec3(.09,.19,-.08),vec3(.18,.37,-.18),.08,.012));s=min(s,rc(h,vec3(0,.15,-.16),vec3(0,.25,-.37),.08,.012));t=sm(t,s,.025);}
  if(TK==3||TK==4)t=max(sh,min(min(.10-h.y,back),side));
  if(TK==5){t=max(sh,min(min(.088-h.y,back),max(.168-abs(h.x),.0-h.y)));t=max(t,-bx(h-vec3(0,.25,.1),vec3(.006,.03,.16),.002));}
  if(TK==10){t=max(sh,min(min(.07-h.y,back),max(.168-abs(h.x),-.11-h.y)));t=min(t,bx(h-vec3(0,.15,.212),vec3(.226,.05,.032),.02));}
  if(TK==11){t=max(sh,min(min(.095-h.y,back),max(.168-abs(h.x),.0-h.y)));t=min(t,bx(h-vec3(0,.02,-.30),vec3(.065,.16,.06),.05));r=u(r,bx(h-vec3(0,.16,-.245),vec3(.072,.03,.04),.015),12.);}
  if(TK==12){t=max(sh,min(min(.10-h.y,back),max(.168-abs(h.x),.0-h.y)));for(int i=0;i<3;i++)for(int j=0;j<3;j++){vec3 c=vec3(-.16+.16*float(i),.25+.025*float((i+j)%2),-.15+.15*float(j));t=sm(t,bx(h-c,vec3(.075),.045),.03);}for(int i=0;i<3;i++)t=sm(t,bx(h-vec3(-.15+.15*float(i),.17,.19),vec3(.07,.055,.05),.04),.03);}
  if(TK==3)t=min(t,bx(h-vec3(0,-.16,-.165),vec3(.236,.26,.075),.04));
  if(TK==4){t=min(t,bx(a-vec3(.245,-.07,-.03),vec3(.062,.125,.062),.035));r=u(r,bx(a-vec3(.238,.05,-.03),vec3(.04,.028,.07),.012),12.);}
  if(TK==5)t=min(t,bx(h-vec3(0,.265,-.07),vec3(.10,.085,.10),.04));
  if(TK==6){r=u(r,bx(h-vec3(0,.175,-.005),vec3(.24,.078,.23),.045),12.);r=u(r,bx(h-vec3(0,.113,.275),vec3(.205,.014,.11),.01),12.);}
  if(TK==7)t=min(t,bx(h-vec3(-.01,.205,.01),vec3(.236,.07,.226),.05));
  if(TK==9){t=max(sh,min(min(.105-h.y,back),max(.168-abs(h.x),.0-h.y)));t=max(t,-bx(h-vec3(-.075,.25,.0),vec3(.007,.03,.26),.003));t=min(t,bx(h-vec3(.0875,.218,.005),vec3(.1525,.052,.222),.04));t=min(t,bx(vec3(h.x-.07,h.y-.16+.18*(h.x-.07),h.z-.212),vec3(.165,.04,.032),.025));}
  if(TK==8)t=max(max(sh-.012,h.z-.03),max(max(-.08-h.y,h.y-.05),min(.18-abs(h.x),h.z+.10)));
  if(TK>=13)t=tocMem(h,TK);
  if((PK&1564)!=0)t=max(t,h.y-.165);
  if((PK&2048)!=0)t=max(t,-bx(h-vec3(0,.125,-.004),vec3(.34,.034,.34),.0));
  r=u(r,t,5.);
  if(PK>0){vec3 ah=vec3(abs(h.x),h.yz);
   if((PK&3)!=0){vec3 g=ah-vec3(.075,-.006,.222);float fr=max(bx(g,vec3(.062,.046,.009),.012),-bx(g,vec3(.046,.031,.03),.006));fr=min(fr,bx(h-vec3(0,.012,.222),vec3(.02,.007,.006),.003));fr=min(fr,bx(ah-vec3(.222,0.,.11),vec3(.008,.008,.11),.003));r=u(r,fr,15.);if((PK&2)!=0)r=u(r,bx(g,vec3(.05,.035,.004),.004),10.);}
   if((PK&4)!=0){r=u(r,bx(h-vec3(0,.215,-.005),vec3(.248,.075,.238),.05),14.);r=u(r,bx(h-vec3(0,.152,.31),vec3(.215,.013,.115),.01),14.);r=u(r,bx(h-vec3(0,.288,-.005),vec3(.03,.012,.03),.01),15.);}
   if((PK&8)!=0){r=u(r,bx(h-vec3(0,.215,-.005),vec3(.25,.095,.24),.07),14.);r=u(r,bx(h-vec3(0,.135,-.005),vec3(.258,.035,.248),.02),15.);r=u(r,length(h-vec3(0,.335,-.005))-.065,7.);}
   if((PK&16)!=0){r=u(r,bx(h-vec3(0,.29,-.005),vec3(.20,.095,.19),.05),14.);r=u(r,bx(h-vec3(0,.2,-.005),vec3(.30,.013,.285),.02),14.);r=u(r,bx(h-vec3(0,.225,-.005),vec3(.205,.022,.195),.02),15.);}
   if((PK&512)!=0){vec3 q=h-vec3(0,.13,-.005);float co=cc(q,vec3(0),vec3(0,.30,0),.46,.012);co=max(co,-cc(q,vec3(0,-.025,0),vec3(0,.272,0),.44,.004));r=u(r,co,14.);}
   if((PK&1024)!=0){float hm=max(elK(h-vec3(0,.10,-.01),vec3(.30,.315,.31)),.095-h.y);r=u(r,hm,14.);r=u(r,max(bx(h-vec3(0,.30,-.01),vec3(.045,.12,.33),.01),elK(h-vec3(0,.10,-.01),vec3(.312,.327,.322))),15.);r=u(r,bx(h-vec3(0,.105,.30),vec3(.19,.012,.07),.01),15.);}
   if((PK&2048)!=0){r=u(r,bx(h-vec3(0,.125,-.004),vec3(.238,.032,.228),.03),14.);r=u(r,bx(h-vec3(.07,.10,-.24),vec3(.028,.06,.02),.014),14.);}
   if((PK&32)!=0){r=u(r,bx(ah-vec3(.248,0.,-.01),vec3(.035,.072,.072),.03),14.);r=u(r,bx(ah-vec3(.242,.205,-.01),vec3(.014,.175,.024),.01),15.);r=u(r,bx(h-vec3(0,.38,-.01),vec3(.242,.016,.024),.012),15.);}
  }
 }
 r.x*=HS;
 // toy-block proportions: broad square torso, chunky limbs, crisp edges (small details stay as they are)
 vec3 b=TM*(p-J[0]);float w=.19+BL*.35,dz=.12+BL*.55;
 float bb=length(b-vec3(0,.25,0))-.62;
 if(bb>.12)r=u(r,bb,2.);else{
  r=u(r,bx(b-vec3(0,.255,BL*.15),vec3(w,.285,dz),.02),2.);
  r=u(r,bx(b-vec3(0,.585,0),vec3(.072,.06,.068),.02),1.);
  r=u(r,bx(b-vec3(0,.536,0),vec3(.115,.016,.09),.01),8.);
  r=u(r,bx(b-vec3(0,-.045,BL*.08),vec3(.19,.075,.12+BL*.2),.02),3.);
  if((VK&16)!=0){vec3 cq=vec3(abs(b.x),b.yz)-vec3(.058,.512,dz+BL*.15+.006);cq.xy=mat2(.8,-.6,.6,.8)*cq.xy;r=u(r,bx(cq,vec3(.056,.03,.012),.008),8.);}
  if(AP>.5){float zf=dz+BL*.15,ap=bx(b-vec3(0,.355,zf+.004),vec3(.105,.105,.016),.012);ap=min(ap,bx(b-vec3(0,.04,max(zf,.10+BL*.28)+.004),vec3(.152,.20,.016),.03));ap=min(ap,bx(b-vec3(0,.235,BL*.15),vec3(w+.012,.022,dz+.012),.008));vec3 ba=vec3(abs(b.x),b.yz);ap=min(ap,bx(ba-vec3(.082,.50,zf-.004),vec3(.016,.05,.016),.006));ap=min(ap,bx(b-vec3(0,.235,-dz-BL*.15+.15*BL-.026),vec3(.045,.028,.014),.012));ap=min(ap,bx(ba-vec3(.028,.17,-dz-.024),vec3(.013,.055,.008),.005));r=u(r,ap,11.);}
  if(BP>.5||(PK&64)!=0){float mb=(PK&64)!=0?14.:6.;vec3 bb=b-vec3(0,.29,-dz-.075);r=u(r,bx(bb,vec3(.135,.175,.07),.035),mb);r=u(r,bx(bb-vec3(0,-.07,-.075),vec3(.10,.07,.025),.02),mb);vec3 ba=vec3(abs(b.x),b.yz);r=u(r,bx(ba-vec3(.085,.33,BL*.15),vec3(.022,.205,dz+.012),.008),15.);}
  if((PK&128)!=0){r=u(r,bx(b-vec3(0,.525,BL*.1),vec3(w+.008,.035,dz+.02),.03),14.);r=u(r,bx(b-vec3(.075,.39,dz+BL*.15+.025),vec3(.038,.11,.014),.012),14.);}
  if((PK&256)!=0){vec2 q=mat2(.85,.52,-.52,.85)*(b.xy-vec2(0,.29));r=u(r,bx(vec3(q.x,q.y,b.z-BL*.15),vec3(.02,.34,dz+.012),.008),15.);r=u(r,bx(b-vec3(.10,.0,max(dz+BL*.15,.10+BL*.28)+.035),vec3(.075,.06,.032),.02),14.);}
  if(VY>.01){float y1=VY-J[0].y,hh=max(.02,(.07-y1)*.5);r=u(r,bx(b-vec3(0,.07-hh,0),vec3(.225,hh,.145),.03),2.);}
 }
 float ba=min(length(p-J[4]),length(p-J[7]))-.48;if(HC>3.5)ba=min(ba,length(p-BW-vec3(0,.05,0))-.24);
 if(ba>.10){if(ba<r.x)r=vec2(ba,1.);}else{
  vec3 X=vec3(1,0,0)*TM,oT=J[3],oP=J[6],eT=J[4],eP=J[7],hT=J[5],hP=J[8];
  // ensure arms clear the broad torso even in default portrait rigs
  float sp=abs(dot(oP-oT,X));if(sp<.52){float ex=(.52-sp)*.5;oT-=X*ex;eT-=X*ex;hT-=X*ex;oP+=X*ex;eP+=X*ex;hP+=X*ex;}
  vec3 dT=normalize(hT-eT),dP=normalize(hP-eP);
  r=u(r,min(sb(p,oT,eT,vec2(.072),.016,.070,.028,X),sb(p,oP,eP,vec2(.072),.016,.070,.028,X)),2.);
  r=u(r,min(sb(p,eT,hT,vec2(.068),.016,.02,0.,X),sb(p,eP,hP,vec2(.068),.016,.02,0.,X)),TD>.5?2.:1.);
  // signature small rounded toy hands at the end of each arm
  r=u(r,min(length(p-(hT+dT*.064))-.060,length(p-(hP+dP*.064))-.060),1.);
  r=camDo(p,r);
 }
 float bq=p.y-J[0].y-.16;if(bq>.10){if(bq<r.x)r=vec2(bq,3.);}else{
  vec3 X=vec3(1,0,0)*TM;float lm=VY>.01?1.:3.;
  r=u(r,min(sb(p,J[9],J[10],vec2(.088,.09),.012,.05,.03,X),sb(p,J[12],J[13],vec2(.088,.09),.012,.05,.03,X)),VY>.01?1.:3.);
  r=u(r,min(sb(p,J[10],J[11],vec2(.084,.086),.012,.02,.0,X),sb(p,J[13],J[14],vec2(.084,.086),.012,.02,.0,X)),lm);
  vec3 dn=vec3(0,-.072,0),U=vec3(0,1,0);
  r=u(r,min(sb(p,J[11]-J[15]*.085+dn,J[11]+J[15]*.15+dn,vec2(.054,.088),.014,0.,0.,U),sb(p,J[14]-J[16]*.085+dn,J[14]+J[16]*.15+dn,vec2(.054,.088),.014,0.,0.,U)),4.);
  r=ghe(p,r);
 }
 return r;}
vec3 nor(vec3 p,float E){vec2 e=vec2(E,-E);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
float lnK(float d,float w){return 1.-smoothstep(w*.45,w,abs(d));}
float segT(vec3 p,vec3 a,vec3 b){vec3 e=b-a;return clamp(dot(p-a,e)/dot(e,e),0.,1.);}
float segD(vec3 p,vec3 a,vec3 b){return length(p-a-(b-a)*segT(p,a,b));}
// cloth detail for blocky toy bodies: folds, hems, seams, belt, shoe soles, apron stitching
vec3 vanK(vec3 col,vec3 p,vec3 n,int mi,vec3 bp,float li,vec3 a,vec3 sh){
 vec3 nb=TM*n,dk=mix(sh*.72,vec3(.11,.07,.15),.35);float fr=smoothstep(.35,.6,abs(nb.z)),w=.15+BL*.35,dz=.10+BL*.55,ax=abs(bp.x);
 float lum=dot(a,vec3(.3,.59,.11));
 if(mi==2){
  if(bx(bp-vec3(0,.255,BL*.15),vec3(w,.285,dz),.035)<.006){
   col*=1.-.13*smoothstep(w-.07,w,ax)*fr;
   col=mix(col,dk,lnK(bp.y-.022,.010)*.85);if(bp.y<.022)col*=.88;
   float f1=bp.y-.40-.9*(ax-w),f2=bp.y-.30-.75*(ax-w),mk=smoothstep(.05,.10,ax)*smoothstep(w+.01,w-.02,ax)*fr;
   col=mix(col,dk,max(lnK(f1,.011),lnK(f2,.010)*.8)*mk*.6);
   col=mix(col,dk,max(lnK(bp.y-.06-.4*(ax-w),.008),lnK(bp.y-.10-.5*(ax-w),.008)*.7)*smoothstep(w-.06,w-.02,ax)*fr*.5);
   int vp=VK&15;if(vp>0&&abs(nb.y)<.6){float cu=abs(nb.x)>.6?bp.z:bp.x;vec3 c2=mix(PS[8]*MB,PA[8]*MS,mix(.55,1.,li));
    if(vp==1)col=mix(col,c2,step(.5,fract(bp.y*8.5+.25))*.92);
    else if(vp==2){float fx=fract(cu*7.+.3),fy=fract(bp.y*7.);col=mix(col,dk,(step(.62,fx)+step(.62,fy))*.3);col=mix(col,c2,max(lnK(fx-.5,.05),lnK(fy-.5,.05))*.6);}
    else if(vp==3){vec2 q=vec2(cu*9.,bp.y*9.);q.x+=.5*step(.5,fract(q.y*.5));col=mix(col,c2,smoothstep(.25,.2,length(fract(q)-.5)));}
    else if(vp==4)col=mix(col,c2,lnK(fract(cu*14.)-.5,.07)*.55);
    else if(vp==5)col=mix(col,c2,step(abs(fract(bp.y*6.+cu*6.)-.5),.17)*.88);}
   col=mix(col,mix(a,vec3(1),.25),smoothstep(.6,.9,nb.y)*li*.35);
  }else{
   bool L=segD(p,J[3],J[4])<segD(p,J[6],J[7]);vec3 A=L?J[3]:J[6],B=L?J[4]:J[7],Cc=L?J[5]:J[8];float t=segT(p,A,B),d0=segD(p,A,B),d1=segD(p,B,Cc);
   if(d1<d0-.01){float t2=segT(p,B,Cc);col=mix(col,dk,lnK(t2-.80,.05)*.8);if(t2>.8)col*=.88;col=mix(col,dk,max(lnK(t2-.10,.04),lnK(t2-.18,.04))*.4);}
   else{int vp=VK&15;vec3 c2=mix(PS[8]*MB,PA[8]*MS,mix(.55,1.,li));if(vp==1)col=mix(col,c2,step(.5,fract(t*4.5+.25))*step(t,.78)*.92);if(vp==2)col=mix(col,dk,step(.6,fract(t*3.5))*.3);col=mix(col,dk,lnK(t-.14,.05)*.5);if(TD<.5){col=mix(col,dk,lnK(t-.80,.05)*.85);if(t>.8)col*=.88;}else col=mix(col,dk,max(lnK(t-.86,.04),lnK(t-.93,.04))*.4);}
  }
 }
 if(mi==3){
  if(bx(bp-vec3(0,-.045,BL*.08),vec3(.15,.075,.10+BL*.2),.03)<.006){
   if(bp.y>-.066){col=mix(a,vec3(.13,.09,.08),.84)*mix(.58,1.,li);col=mix(col,vec3(.04,.02,.04),lnK(bp.y+.066,.009));
    if(nb.z>.5&&ax<.038){bool h=ax<.018&&bp.y>-.052&&bp.y<-.034;col=h?col:vec3(1.,.84,.36)*mix(.68,1.08,li);col=mix(col,vec3(.24,.14,.05),lnK(max(ax-.038,abs(bp.y+.043)-.022),.007));}
    col=mix(col,dk*.7,lnK(ax-.095,.012)*fr);}
   else{col=mix(col,dk,lnK(bp.x,.008)*step(-.115,bp.y)*step(.4,nb.z)*.8);col=mix(col,dk,lnK(bp.y+.066+1.1*(ax-.085),.010)*step(.085,ax)*fr*.75);}
  }else{
   bool L=segD(p,J[9],J[11])<segD(p,J[12],J[14]);vec3 A=L?J[9]:J[12],K=L?J[10]:J[13],F=L?J[11]:J[14];
   if(segD(p,K,F)<segD(p,A,K)){float t=segT(p,K,F);col=mix(col,dk,lnK(t-.84,.04)*.85);if(t>.84)col*=.86;col=mix(col,dk,max(lnK(t-.07,.035),lnK(t-.15,.035))*.35);}
   else{float t=segT(p,A,K);col=mix(col,dk,lnK(t-.90,.035)*.35);col*=1.-.08*smoothstep(.0,.3,t)*smoothstep(1.,.7,t)*(1.-li);}
  }
 }
 if(mi==4){
  bool L=length(p-J[11])<length(p-J[14]);vec3 an=(L?J[11]:J[14])+vec3(0,-.072,0),ff=L?J[15]:J[16],rr=normalize(cross(vec3(0,1,0),ff)),q=p-an;float zz=dot(q,ff),xx=dot(q,rr),y=q.y;
  vec3 so=lum<.45?vec3(.93,.91,.86):vec3(.30,.26,.34);
  if(y<-.022){col=so*mix(.62,1.,li);}col=mix(col,dk*.8,lnK(y+.022,.009));
  col=mix(col,dk,lnK(zz-.10,.010)*step(-.02,y)*.7);
  float top=smoothstep(.3,.6,n.y)*step(abs(xx),.034)*step(.03,zz)*step(zz,.095),lace=0.;
  for(int j=0;j<3;j++){float z0=.042+float(j)*.022;lace=max(lace,max(lnK(zz-z0-xx*.55,.007),lnK(zz-z0+xx*.55,.007)));}
  col=mix(col,lum<.45?vec3(.92,.90,.86):vec3(.22,.20,.28),lace*top*.9);
 }
 if(mi==5){
  // clean soft top-to-bottom hair shading with a subtle animated-style sheen halo (no harsh dark stripes or dots)
  vec3 hh=hK(p);
  float topGrad=smoothstep(-.05,.26,hh.y);
  col=mix(col*.88,col*1.06,topGrad);
  float halo=exp(-pow((hh.y-.18-.05*hh.z)/.055,2.))*smoothstep(.25,.85,n.y+.35*n.z);
  col=mix(col,mix(a,vec3(1.),.38),halo*li*.32);
 }
 if(mi==11&&bp.y<.62){
  float sk=bp.y<.213?1.:0.,bi=bp.y>.257?1.:0.;float e=sk>.5?min(.152-ax,bp.y+.16):min(.105-ax,.46-bp.y);
  float along=sk>.5?(abs(.152-ax)<abs(bp.y+.16)?bp.y:bp.x):(abs(.105-ax)<abs(.46-bp.y)?bp.y:bp.x);
  float fz=step(.35,nb.z);col=mix(col,dk,lnK(e-.016,.006)*step(.5,fract(along*38.))*(sk+bi)*fz*.85);
  if(sk>.5&&fz>.5){col=mix(col,dk,lnK(max(ax-.075,abs(bp.y-.04)-.055),.009)*step(bp.y,.095)*.85);col=mix(col,dk,lnK(bp.x,.008)*step(-.015,bp.y)*step(bp.y,.095)*.6);
   col=mix(col,sh,lnK(ax-.115,.03)*smoothstep(-.02,-.15,bp.y)*.55);}
  if(bp.y>.213&&bp.y<.257)col*=.9;
  col=mix(col,dk,smoothstep(.0,.03,-bp.y-.12)*.12);
 }
 return col;}
void main(){vec2 f=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);
#ifdef PRE
 f=vec2(gl_FragCoord.x*8.,R.y-gl_FragCoord.y*8.);
#endif
 vec3 rd=normalize(vec3((f.x-R.x*.5)/F,-(f.y-HOR)/F,1.));vec3 ro=YAW*(CAM-VT)/SC;rd=YAW*(CR*rd);
 vec3 c=mix(J[0],J[2],.35);float B=dot(ro-c,rd),D=B*B-dot(ro-c,ro-c)+1.35*1.35;
#ifdef PRE
 // lượt dò thô: mỗi ô 8x8 điểm chỉ đi một tia mập, để lượt sau khỏi đi lại từ đầu
 oC=vec4(-1.);oN=vec4(0);float cr=6.2/F;D+=.15;if(D<0.)return;float t=max(.05,-B-sqrt(D)),t1=-B+sqrt(D);
 for(int i=0;i<60;i++){float d=map(ro+rd*t).x*.92,k=t*cr;if(d<k){oC=vec4(max((t-k)*.997-.004,.05));return;}t+=max(d-k*.7,k*.3);if(t>t1)return;}oC=vec4(t);}
#else
 oC=vec4(0);oN=vec4(0,0,0,9.);float t=texelFetch(PR,ivec2(gl_FragCoord.xy)/8,0).r;if(t<0.||D<0.)discard;
 float t1=-B+sqrt(D);vec2 h=vec2(1,0);float eps=.0007*length(ro-c)*.6;int i=0;for(;i<64;i++){h=map(ro+rd*t);if(h.x<eps||t>t1)break;t+=h.x*.92;}
 if(t>t1||h.x>.02)discard;
 if(CO>.5&&texelFetch(RN,ivec2(gl_FragCoord.xy),0).w<t*SC-.005)discard;
 vec3 p=ro+rd*t,n=nor(p,h.y>4.5&&h.y<5.5?.006:.0012);float m=h.y;vec3 l=normalize(YAW*L);
 vec3 a=vec3(1);vec3 sh;
 int mi=int(m+.5);a=PA[mi];sh=PS[mi];
 a*=MS;sh*=MB;float nl=dot(n,l);
 vec3 hp=HM*(p-J[2]);if(KT==8)hp/=.94;
 if(m<1.5&&length(hp)<.42){vec3 fn=normalize(mix(n,HM_T(),0.));}
 // bong do tren nguoi
 float so=1.;float s=.03;bool mk_=KH>.5&&m<1.5&&hK(p).z>.15&&hK(p).y>-.24;if(nl>.02&&!mk_&&!(m>1.5&&m<2.5&&(TM*(p-J[0])).y<.40))for(int k=0;k<14;k++){float d=map(p+n*.012+l*s).x;so=min(so,9.*d/s);if(d<.002)break;s+=clamp(d,.02,.09);if(s>.9)break;}
 float w=min(fwidth(nl),.05)+.012;float li=smoothstep(.10-w,.10+w,nl)*((m>1.5&&m<2.5&&(TM*(p-J[0])).y<.40)?1.:smoothstep(.25,.45,so));
 vec4 ink=vec4(0);
 if(KH>.5){vec3 hq=hK(p);if(m<1.5&&hq.z>.15&&bx(hq,vec3(.215,.205,.20),.032)<.006)ink=texture(FACE,vec2(hq.x/.44+.5,.5-hq.y/.44));}
 else if(m<1.5&&length(hp)<.42&&hp.z>.02){vec2 uv=vec2(hp.x/.53+.5,.5-(hp.y+.022)/.53);ink=texture(FACE,uv);li=max(li*.999,smoothstep(.2,.24,ink.a)*.0);}
 vec3 bp=TM*(p-J[0]);if(m>1.5&&m<2.5){vec2 uv=vec2(bp.x/.7*.5+.25+(n.z<0.?.5:0.),1.-(bp.y+.1)/.72);if(KH>.5?abs((TM*n).z)>.5&&abs(bp.x)<.205+BL*.35:abs(bp.x)<.21)ink=texture(SHIRT,uv);}
 if(KT==8&&m<1.5&&length(hp)<.43)li=mix(.23,1.,li);
 vec3 col=mix(sh,a,li);if(KH>.5)col=vanK(col,p,n,mi,bp,li,a,sh);
 if(KT==8&&m<1.5&&length(hp)<.43){
  float er=length(vec3((abs(hp.x)-.244)/.031,(hp.y+.023)/.043,(hp.z-.020)/.047));
  col=mix(col,sh*.95,(1.-smoothstep(.52,.95,er))*.55);
 }
 if(m<1.5)col=mix(col,vec3(1.,.90,.76)*MS,smoothstep(.80-w,.80+w,nl)*li*(KT==8?.18:.55));
 if(m>12.5){vec3 q=p-BW-vec3(0,.065,0);float k=step(abs(q.y-.035),.012)*step(.14,length(q.xz));ink=vec4(vec3(.82,.16,.14)*k,k);}
 if(m>9.5&&m<10.5&&HC>3.5&&HC<4.5){vec3 q=p-BW+vec3(0,0,.075);float k=sin(q.x*150.+sin(q.z*60.)*2.)*.5+.5;a=mix(vec3(.93,.55,.16),vec3(1.,.86,.50),step(.45,k));if(length(q.xz-vec2(.03,.055))<.05)a=vec3(.50,.22,.14);if(length(q.xz-vec2(-.055,.07))<.028)a=vec3(.36,.66,.25);col=a*mix(MB*.8,MS,li);}
 if(KT==8&&BMU>.5&&m>11.5&&m<12.5&&hp.z>.115&&hp.y>.17){
  float mark=length((hp.xy-vec2(0,.250))/vec2(.047,.044));
  col=mix(col,vec3(.97,.95,.91)*mix(vec3(.76,.75,.82),MS,li),1.-smoothstep(.94,1.03,mark));
 }
 if(m>11.5&&m<12.5&&NL>.5){float k=fract(length(hp.xz)*24.);col*=1.-.22*step(.72,k);col*=.94+.1*step(.5,fract(atan(hp.x,hp.z)*13.));}
 if(KT==8&&m>4.5&&m<5.5&&hp.z>.10){
  float streak=exp(-pow((hp.y-.132-.10*hp.x)/.024,2.));
  col=mix(col,vec3(.28,.28,.32),.28*streak*li);
 }
 if(KT==8&&m>3.5&&m<4.5){
  bool left=length(p-J[11])<length(p-J[14]);vec3 aa=left?J[11]:J[14],ff=left?J[15]:J[16];
  vec3 rr=normalize(cross(vec3(0,1,0),ff));vec3 qq=p-aa;float zz=dot(qq,ff),xx=dot(qq,rr);
  // Draw crossed cords and eyelets in the shoe-local x/z plane.
  float clipX=1.-smoothstep(.032,.040,abs(xx));
  float lace=0.,eyelet=0.;
  for(int j=0;j<3;j++){
   float z0=.125+float(j)*.025;
   float diag1=abs(zz-(z0+xx*.30));
   float diag2=abs(zz-(z0-xx*.30));
   lace=max(lace,(1.-smoothstep(.002,.005,min(diag1,diag2)))*clipX);
   vec2 q1=vec2(abs(xx)-.037,(zz-z0)*.9);
   eyelet=max(eyelet,1.-smoothstep(.003,.007,length(q1)));
  }
  float knot=1.-smoothstep(.004,.007,length(vec2(xx,zz-.122)));
  float visible=smoothstep(.12,.48,n.y);
  col=mix(col,vec3(.20,.29,.39),eyelet*visible*.9);
  col=mix(col,vec3(.28,.38,.49),max(lace,knot)*visible*.92);
 }
 if(m>4.5&&m<5.5&&KT!=2&&KT!=8&&KH<.5){float g=dot(normalize(l-rd),n);float st=sin(atan(hp.x,hp.z+.2)*46.)*.5+.5;col=mix(col,vec3(.50,.36,.38)*MS,smoothstep(.35,.65,1.-abs(hp.y-.235-.03*st)/.05-.25+.0*g)*smoothstep(.1,.5,st)*li*.9);}
 if(m>5.5&&m<6.5){float z=smoothstep(.006,.003,abs(bp.y-.36))*step(n.z,-.1);col=mix(col,vec3(.12,.06,.06),z);}
 if(m>8.5){vec2 q=(TM*(p-(J[8]+dPv())))\u002exy;}
 if(m>8.5&&m<9.5){vec3 q=TM*(p-(J[8]+normalize(J[8]-J[7])*.10))-vec3(-.01,.05,.03);float k=abs(length(q.xy-vec2(0,-.005))-.026)-.006;k=min(k,max(abs(q.y-.058)-.006,abs(q.x)-.045));k=min(k,max(abs(q.y+.06)-.005,abs(q.x)-.03));ink=vec4(vec3(1.,.82,.35),1.)*smoothstep(.003,-.001,k);}
 // vien sang nguoc troi chieu
 float rim=1.-max(0.,dot(n,-rd));float side=dot(n,normalize(YAW*RD));col=mix(col,RIM,smoothstep(.62,.68,rim)*smoothstep(.35,.45,side)*.85);
 // blocky: back light opposite the key light (crisp toon band) plus a soft fresnel lift, so toys separate from the set
 if(KH>.5){vec3 lb=normalize(YAW*vec3(-L.x,.3,-L.z));float bk=smoothstep(-.15,.35,dot(n,lb));col+=RIM*(smoothstep(.54,.63,rim)*bk*.52+pow(rim,2.6)*(.14+.16*bk));}
 col=mix(col,ink.rgb/max(ink.a,.001)*mix(vec3(.74,.70,.86)*mix(MB,vec3(1),.35),mix(MS,vec3(1),.4),li),ink.a);
 oC=vec4(col,1.);oN=vec4(n*.5+.5,t*SC+m*20.);}
#endif`.replace(/ if\(m<1\.5&&length\(hp\)<\.42\)\{vec3 fn[^\n]*\n/,'').replace(/ if\(m>8\.5\)\{vec2 q[^\n]*\n/,'');
const FS2=`#version 300 es
precision highp float;uniform sampler2D C,N,PR;uniform vec2 R;uniform float W,SIL;out vec4 o;
void main(){vec2 p=gl_FragCoord.xy;ivec2 g=ivec2(p)/8;if(texelFetch(PR,g,0).r<0.&&texelFetch(PR,g+ivec2(1,0),0).r<0.&&texelFetch(PR,g-ivec2(1,0),0).r<0.&&texelFetch(PR,g+ivec2(0,1),0).r<0.&&texelFetch(PR,g-ivec2(0,1),0).r<0.)discard;vec4 c=texelFetch(C,ivec2(p),0),n=texelFetch(N,ivec2(p),0);float e=0.,outl=0.,al=0.;
 for(int r=1;r<=2;r++)for(int i=0;i<10;i++){float a=float(i)*.62832+float(r)*.31,rr=W*(r==1?.42:.92);vec2 q=p+vec2(cos(a),sin(a))*rr;vec4 m=texture(N,q/R);float ca=texture(C,q/R).a;outl+=ca;
  if(c.a>.5&&ca>.5&&r<3){float ma=floor(m.w/20.),mb=floor(n.w/20.);float dm=step(.5,abs(ma-mb)),dz=step(.075,mod(m.w,20.)-mod(n.w,20.));vec3 a1=m.xyz*2.-1.,b1=n.xyz*2.-1.;float dn=step(dot(a1,b1),.35);if(mb>8.5)dm*=1.,dz=0.,dn=0.;e+=max(max(dm,dz),dn*.8);}}
 e=smoothstep(2.4,8.,e);float O=smoothstep(.6,5.,outl);vec3 ink=vec3(.075,.045,.085);
 vec3 col=mix(ink,c.rgb,c.a*(1.-e));float A=max(c.a,O);
 if(SIL>.5){float k=c.a*(1.-e*.9);col=mix(vec3(.05,.0,.02),vec3(1.,.985,.95),k);}
 o=vec4(col*A,A);}`;
// BẢNG VAI: thêm người mới chỉ cần thêm một dòng. Mỗi màu: [chỗ sáng, chỗ tối]
const VAI={
 nam:{toc:0,da:['#fac299','#b87075'],ao:['#f5f2e6','#9499cc'],quan:['#33549e','#1a245c'],giay:['#ed4033','#851a38'],toc_:['#281d24','#110d18'],co:['#296bdb','#1a3385']},
 me:{toc:1,taydai:1,non:1,da:['#efb489','#a9656a'],ao:['#9a4f9e','#4f2a6e'],quan:['#2c2a3c','#14121f'],giay:['#d98a4a','#7a4030'],toc_:['#2f262b','#15101a'],co:['#7d3d84','#43225c'],khan:['#f3dda0','#b08a6a']},
 chu_quan:{toc:2,bung:.16,tapde:1,da:['#eeb088','#aa6266'],ao:['#eef0ee','#9096c0'],quan:['#4a4a5c','#23233a'],giay:['#3a3a48','#1a1a28'],toc_:['#3a3338','#1a161f'],co:['#d8dcdc','#8a90b8'],khan:['#d63a30','#7d1a38'],tap:['#c23a34','#6e1a3a']}};
VAI.nam_lam={...VAI.nam,tapde:1,tap:['#2f5f7a','#1a2a52']}; // chàng trai lúc làm thêm, đeo tạp dề
const _h=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
function mauVai(k,hc,tat){const L=[k.da,k.da,k.ao,k.quan,tat?['#f2f2f2','#9999c7']:k.giay,k.toc_,['#ff9e1a','#b84d2e'],['#f7f7f7','#9e9ecc'],k.co,['#0d6b45','#083838'],['#333645','#171729'],k.tap||k.da,k.khan||k.da,['#fbf6ec','#a09ac6'],k.pkA||['#e8453a','#8a2030'],k.pkB||['#2a2630','#0e0c12']];return[L.flatMap(q=>_h(q[0])),L.flatMap(q=>_h(q[1]))];}
class Nguoi3D{
 constructor(w,h){const c=this.c=document.createElement('canvas');c.width=w;c.height=h;const g=this.g=c.getContext('webgl2',{premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:false});g.getExtension('EXT_color_buffer_float');g.getExtension('EXT_color_buffer_half_float');
  const mk=(v,f)=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(x));g.attachShader(p,x);}g.bindAttribLocation(p,0,'a');g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));return p;};
  this.p1=mk(VS,FS1);this.p0=mk(VS,FS1.replace('#version 300 es','#version 300 es\n#define PRE'));this.p2=mk(VS,FS2);const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
  const tx=(i,f,ty)=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,i,w,h,0,f,ty,null);for(const k of[g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,k,g.NEAREST);for(const k of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,k,g.CLAMP_TO_EDGE);return t;};
  this.tC=tx(g.RGBA8,g.RGBA,g.UNSIGNED_BYTE);this.tN=tx(g.RGBA16F,g.RGBA,g.HALF_FLOAT);this.tP=tx(g.R16F,g.RED,g.HALF_FLOAT);this.fbP=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,this.fbP);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,this.tP,0);this.fb=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,this.fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,this.tC,0);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT1,g.TEXTURE_2D,this.tN,0);g.drawBuffers([g.COLOR_ATTACHMENT0,g.COLOR_ATTACHMENT1]);
  this.tN0=tx(g.RGBA16F,g.RGBA,g.HALF_FLOAT);this.mk=mk;this.tx=tx;this.tF=g.createTexture();this.tS=g.createTexture();}
 anh(t,cv){const g=this.g;g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,cv);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);}
 // cam {x,y,z,f,hor}; d: dáng từ dang(); box [x,y,w,h] vùng cần vẽ
 ve(cam,d,face,o={}){const g=this.g,w=this.c.width,h=this.c.height;this.anh(this.tF,face);
  let b=[1e9,1e9,-1e9,-1e9];const y=d.yaw,cy=Math.cos(y),sy=Math.sin(y);d.J.slice(0,15).forEach((j,i)=>{const q=d.sc||1,Q_=camQ(cam,[(j[0]*cy+j[2]*sy)*q+d.vt[0],j[1]*q+d.vt[1],(-j[0]*sy+j[2]*cy)*q+d.vt[2]]),X=Q_[0],Z=Q_[2],Y=Q_[1]+cam.y,s=cam.f/Math.max(.2,Z),r=(i===2?(o.vai&&o.vai.khoi?.86:.70):i<2?.46:.34)*s*q,px=w/2+X*s,py=cam.hor-(Y-cam.y)*s;b=[Math.min(b[0],px-r),Math.min(b[1],py-r),Math.max(b[2],px+r),Math.max(b[3],py+r)];});
  const x0=Math.max(0,Math.floor(b[0])),y0=Math.max(0,Math.floor(b[1])),x1=Math.min(w,Math.ceil(b[2])),y1=Math.min(h,Math.ceil(b[3]));
  const gui=P=>{const U=n=>g.getUniformLocation(P,n);g.useProgram(P);g.uniform3fv(U('BW'),d.bat);g.uniform3fv(U('HL'),d.toc);g.activeTexture(g.TEXTURE3);g.bindTexture(g.TEXTURE_2D,P===this.p0?this.tN0:this.tP);g.uniform1i(U('PR'),3);
  
  g.uniform2f(U('R'),w,h);g.uniform1f(U('F'),cam.f);g.uniform1f(U('HOR'),cam.hor);g.uniformMatrix3fv(U('CR'),false,camM(cam));g.uniform3f(U('CAM'),cam.x,cam.y,cam.z);g.uniform3fv(U('VT'),d.vt);g.uniform3fv(U('L'),o.L||[-.55,.62,-.56]);
  g.uniformMatrix3fv(U('YAW'),false,d.YAW);g.uniformMatrix3fv(U('TM'),false,d.TM);g.uniformMatrix3fv(U('HM'),false,d.HM);g.uniform3fv(U('J'),d.J.flat());
  g.uniform1f(U('HC'),+d.hc||0);g.uniform1f(U('BP'),o.khongBaLo?0:1);g.uniform3fv(U('MS'),o.MS||[1,1,1]);g.uniform3fv(U('MB'),o.MB||[1,1,1]);g.uniform3fv(U('RIM'),o.RIM||[1,.72,.52]);g.uniform3fv(U('RD'),o.RD||[.85,.35,.45]);g.uniform1f(U('CO'),o.phong?1:0);{const k=o.vai||VAI.nam;g.uniform1f(U('SC'),d.sc||1);g.uniform1f(U('BL'),k.bung||0);g.uniform1f(U('AP'),k.tapde?1:0);g.uniform1f(U('NL'),(o.non??k.non)?1:0);g.uniform1f(U('TD'),k.taydai?1:0);g.uniform1i(U('KT'),k.toc);g.uniform1f(U('KH'),k.khoi?1:0);g.uniform1i(U('TK'),k.tocK||0);g.uniform1i(U('PK'),k.khoi?k.pk||0:0);g.uniform1i(U('VK'),k.khoi?k.vanK||0:0);g.uniform1f(U('BMU'),k.toc===8&&k.mu?.id==='luoi_trai'&&!(o.non??k.non)?1:0);g.uniform1f(U('VY'),d.gh?0:(k.vay||0));g.uniform1f(U('GH'),d.gh?1:0);g.uniform1f(U('RA'),k.rau||0);g.uniform1f(U('KV'),k.bang||k.toc===2?1:0);const M=mauVai(k,+d.hc||0,o.tat);g.uniform3fv(U('PA'),M[0]);g.uniform3fv(U('PS'),M[1]);}g.activeTexture(g.TEXTURE2);g.bindTexture(g.TEXTURE_2D,o.phong||this.tN0);g.uniform1i(U('RN'),2);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,this.tF);g.uniform1i(U('FACE'),0);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,this.tS);g.uniform1i(U('SHIRT'),1);
  };
  gui(this.p0);g.bindFramebuffer(g.FRAMEBUFFER,this.fbP);g.viewport(0,0,Math.ceil(w/8),Math.ceil(h/8));g.disable(g.SCISSOR_TEST);g.clearBufferfv(g.COLOR,0,[-1,0,0,0]);const X0=Math.floor(x0/8),Y0=Math.floor((h-y1)/8);g.enable(g.SCISSOR_TEST);g.scissor(X0,Y0,Math.max(0,Math.ceil(x1/8)-X0),Math.max(0,Math.ceil((h-y0)/8)-Y0));g.drawArrays(g.TRIANGLES,0,3);
  gui(this.p1);g.bindFramebuffer(g.FRAMEBUFFER,this.fb);g.viewport(0,0,w,h);g.disable(g.SCISSOR_TEST);g.clearBufferfv(g.COLOR,0,[0,0,0,0]);g.clearBufferfv(g.COLOR,1,[.5,.5,.5,9]);g.enable(g.SCISSOR_TEST);g.scissor(x0,h-y1,Math.max(0,x1-x0),Math.max(0,y1-y0));g.drawArrays(g.TRIANGLES,0,3);
  g.useProgram(this.p2);g.bindFramebuffer(g.FRAMEBUFFER,null);g.disable(g.SCISSOR_TEST);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.enable(g.SCISSOR_TEST);const V=n=>g.getUniformLocation(this.p2,n);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,this.tC);g.uniform1i(V('C'),0);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,this.tN);g.uniform1i(V('N'),1);g.activeTexture(g.TEXTURE2);g.bindTexture(g.TEXTURE_2D,this.tP);g.uniform1i(V('PR'),2);g.uniform2f(V('R'),w,h);g.uniform1f(V('W'),o.vien||5);g.uniform1f(V('SIL'),o.bong?1:0);g.drawArrays(g.TRIANGLES,0,3);g.finish();return this.c;}
}
// ma trận (cột trước, như GLSL) đổi từ thế giới vào khung xương
const nh=(A,B)=>{const r=Array(9).fill(0);for(let c=0;c<3;c++)for(let i=0;i<3;i++)for(let k=0;k<3;k++)r[c*3+i]+=A[k*3+i]*B[c*3+k];return r;},cv=A=>[A[0],A[3],A[6],A[1],A[4],A[7],A[2],A[5],A[8]],nv=(A,v)=>[0,1,2].map(i=>A[i]*v[0]+A[3+i]*v[1]+A[6+i]*v[2]);
const qx=a=>{const c=Math.cos(a),s=Math.sin(a);return[1,0,0,0,c,s,0,-s,c];},qy=a=>{const c=Math.cos(a),s=Math.sin(a);return[c,0,-s,0,1,0,s,0,c];},qz=a=>{const c=Math.cos(a),s=Math.sin(a);return[c,s,0,-s,c,0,0,0,1];};
const cong=(a,b)=>a.map((x,i)=>x+b[i]);
// p: yaw, x,y,z ; hong(y) ; than[cúi,xoay,nghiêng] ; dau[gật,quay,nghiêng] ; tayT/P [nâng trước, dang, gập, xoay vào] ; chanT/P [đưa trước, dang, gập gối, mũi chân]
// p thêm: hx,hz (dồn hông), khung[xoay,nghiêng] (xương chậu), vaiT/vaiP [nhô lên, đưa ra trước], botT/botP [x,y,z,gập bàn chân] (chân bám điểm), toc[x,z], bat (vị trí bát, toạ độ thế giới)
// ikT/ikP: [x,y,z, hướng khuỷu x,y,z] tính từ hông theo thân; thêm phần tử thứ 7 = 1 thì x,y,z là toạ độ thế giới
function dang(p){const hip=[p.hx||0,p.hong??.70,p.hz||0],sc=p.sc||1,vt=[p.x||0,p.y||0,p.z||0],cy=Math.cos(p.yaw),sy=Math.sin(p.yaw),vao=v=>{const X=(v[0]-vt[0])/sc,Y=(v[1]-vt[1])/sc,Z=(v[2]-vt[2])/sc;return[X*cy-Z*sy,Y,X*sy+Z*cy];};
 const Rb=nh(qy(p.than[1]),nh(qz(p.than[2]),qx(p.than[0]))),J=Array(17);J[0]=hip;J[1]=cong(hip,nv(Rb,[0,.36,0]));
 const hR=nh(Rb,nh(qy(p.dau[1]),nh(qx(p.dau[0]),qz(p.dau[2]))));const co_=cong(hip,nv(Rb,[0,.56,.0]));J[2]=cong(co_,nv(hR,[0,.30,.02]));
 const hai=(V,T,P,a,b)=>{const D=T.map((x,k)=>x-V[k]),d=Math.hypot(...D)||1e-6,L=a+b,m=L*.93,dd=d<m?d:m+(L-m-.001)*(1-Math.exp(-(d-m)/(L-m))),U=D.map(x=>x/d),h=(a*a-b*b+dd*dd)/(2*dd),r=Math.sqrt(Math.max(0,a*a-h*h)),k=P[0]*U[0]+P[1]*U[1]+P[2]*U[2],Q=P.map((x,j)=>x-U[j]*k),q=Math.hypot(...Q)||1;return[V.map((x,j)=>x+U[j]*h+Q[j]/q*r),V.map((x,j)=>x+U[j]*dd)];};
 const tay=(s,a,q,vv,i)=>{let v=cong(hip,nv(Rb,[(p.vx||.205)*s,.455+(vv?vv[0]:0),(vv?vv[1]:0)]));if(q){const T=q[6]?vao(q.slice(0,3)):cong(hip,nv(Rb,q.slice(0,3))),D=T.map((x,k)=>x-v[k]),d=Math.hypot(...D),e=.045*mem((d-.30)/.25);v=v.map((x,k)=>x+D[k]/d*e);[J[i+1],J[i+2]]=hai(v,T,nv(Rb,q.slice(3,6)),.25,.225);}else{const Q=nh(Rb,nh(qz(s*a[1]),nh(qx(-a[0]),qy(s*(a[3]||0)))));J[i+1]=cong(v,nv(Q,[0,-.25,0]));J[i+2]=cong(J[i+1],nv(nh(Q,qx(-a[2])),[0,-.225,0]));}J[i]=v;};tay(-1,p.tayT||[0,.1,.2],p.ikT,p.vaiT,3);tay(1,p.tayP||[0,.1,.2],p.ikP,p.vaiP,6);
 const K=nh(qy(p.khung?p.khung[0]:0),qz(p.khung?p.khung[1]:0));
 const chan=(s,a,b,i,f)=>{const v=cong(hip,nv(K,[(p.cx||.088)*s,-.03,0]));J[i]=v;if(b){[J[i+1],J[i+2]]=hai(v,b.slice(0,3),[s*.12,0,1],.30,.28);J[f]=nv(nh(qy(s*.13),qx(b[3]||0)),[0,0,1]);}else{const Q=nh(qz(s*a[1]),qx(-a[0]));J[i+1]=cong(v,nv(Q,[0,-.30,0]));const Q2=nh(Q,qx(a[2]));J[i+2]=cong(J[i+1],nv(Q2,[0,-.28,0]));J[f]=nv(nh(Q2,nh(qy(s*.15),qx(a[3]||0))),[0,0,1]);}};chan(-1,p.chanT||[0,.03,0],p.botT,9,15);chan(1,p.chanP||[0,.03,0],p.botP,12,16);
 const t=p.toc||[0,0];return{gh:p.gh,sc,hc:p.hc,J,yaw:p.yaw,vt,toc:[t[0],0,t[1]],bat:p.bat?vao(p.bat):J[5].map((x,k)=>(x+J[8][k])/2+(k===2?.075:0)),YAW:cv(qy(p.yaw)),TM:cv(Rb),HM:cv(hR)};}
