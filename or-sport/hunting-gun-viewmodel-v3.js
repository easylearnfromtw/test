// Port of the original GUN first-person visual pipeline; no world or combat rules imported.
const VS=`#version 300 es
precision highp float;layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec3 c;layout(location=3)in vec3 uv;uniform vec3 eye,right,up,forward;uniform vec2 lens;uniform float time,wind;uniform vec4 modelPlace;uniform vec2 modelYaw,modelBank;uniform vec3 modelStretch;uniform mat3 modelBasis;uniform float modelBasisOn;out vec3 P,N,C,T;out float D;void main(){vec3 p0=p*modelStretch;vec3 p1=vec3(modelYaw.x*p0.x+modelYaw.y*p0.z,p0.y,modelYaw.x*p0.z-modelYaw.y*p0.x);vec3 worldP=vec3(modelBank.x*p1.x-modelBank.y*p1.y,modelBank.y*p1.x+modelBank.x*p1.y,p1.z)*modelPlace.w+modelPlace.xyz;if(modelBasisOn>.5)worldP=(modelBasis*p0)*modelPlace.w+modelPlace.xyz;if(uv.z==6.||uv.z==14.){float a=clamp((p.y-.2)/5.,0.,1.);worldP.x+=sin(p.x*.47+p.z*.33+time*1.8)*a*a*wind*.32;worldP.z+=cos(p.z*.31+time*1.25)*a*wind*.16;}vec3 q=worldP-eye;float z=dot(q,forward);gl_Position=vec4(dot(q,right)*lens.x,dot(q,up)*lens.y,z*1.0002-.16,z);P=worldP;vec3 n0=n/modelStretch;vec3 n1=vec3(modelYaw.x*n0.x+modelYaw.y*n0.z,n0.y,modelYaw.x*n0.z-modelYaw.y*n0.x);N=vec3(modelBank.x*n1.x-modelBank.y*n1.y,modelBank.y*n1.x+modelBank.x*n1.y,n1.z);if(modelBasisOn>.5)N=modelBasis*n0;C=c;T=uv;D=z;}`;
const FS=`#version 300 es
precision highp float;in vec3 P,N,C,T;in float D;uniform vec3 eye;uniform float time,viewModel,flash,wetness,daylight,wind;uniform sampler2D atlas,shadowTex,microTex,assetTex,sceneryTex;uniform float shadowOn,shadowStep,artProfile,environmentOn,detailLevel;out vec4 outColor;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}const vec3 SUN=vec3(-0.504484,0.807175,0.322870);
// KhronosGroup/ToneMapping PBR_Neutral/pbrNeutral.glsl (Apache-2.0).
// Original source and license: third_party/khronos-tone-mapping/.
// Input color is non-negative and resides in the Linear Rec. 709 color space.
// Output color is also Linear Rec. 709, but in the [0, 1] range.

vec3 PBRNeutralToneMapping( vec3 color ) {
  const float startCompression = 0.8 - 0.04;
  const float desaturation = 0.15;

  float x = min(color.r, min(color.g, color.b));
  float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
  color -= offset;

  float peak = max(color.r, max(color.g, color.b));
  if (peak < startCompression) return color;

  const float d = 1. - startCompression;
  float newPeak = 1. - d * d / (peak + d - startCompression);
  color *= newPeak / peak;

  float g = 1. - 1. / (desaturation * (peak - newPeak) + 1.);
  return mix(color, newPeak * vec3(1, 1, 1), g);
}
vec3 outputGrade(vec3 c){vec3 linearColor=pow(max(c,vec3(0.)),vec3(2.2));vec3 mapped=PBRNeutralToneMapping(linearColor*1.13);return mix(clamp(c,0.,1.),pow(max(mapped,vec3(0.)),vec3(1./2.2)),.78);}
vec3 shadowCoords(vec3 p){vec3 u=normalize(cross(vec3(0.,1.,0.),SUN));vec3 v=cross(SUN,u);return vec3(dot(p,u),dot(p,v),-dot(p,SUN))/vec3(350.,350.,350.)*.5+.5;}
vec3 environmentRadiance(vec3 r,float rough){float up=max(r.y,0.),down=max(-r.y,0.);vec3 horizon=mix(vec3(.59,.66,.64),vec3(.31,.39,.43),wetness*.72);vec3 zenith=mix(vec3(.18,.38,.57),vec3(.31,.40,.47),wetness*.70);vec3 ground=vec3(.19,.22,.19)*(1.-wetness*.22);vec3 sky=mix(horizon,zenith,smoothstep(0.,.86,up));float cityBand=(1.-smoothstep(.04,.27,abs(r.y)))*(.5+.5*sin(atan(r.z,r.x)*17.+sin(atan(r.z,r.x)*8.)));sky=mix(sky,vec3(.24,.32,.33),cityBand*.40*(1.-rough));vec3 c=mix(sky,ground,smoothstep(0.,.65,down));float sun=pow(max(dot(r,SUN),0.),mix(200.,4.,rough));return (c+vec3(1.,.72,.40)*sun*(1.-wetness*.70)*.65)*mix(.45,1.,daylight);}
float directVisibility(vec3 p,vec3 normal){if(shadowOn<.5||viewModel>.5)return 1.;vec3 q=shadowCoords(p);if(any(lessThan(q,vec3(.002)))||any(greaterThan(q,vec3(.998))))return 1.;float bias=.0008+.0012*(1.-max(0.,dot(normal,SUN)));float d=q.z-bias;if(detailLevel>1.5)return step(d,texture(shadowTex,q.xy).r);if(detailLevel<.5){float sum=0.;for(int j=-1;j<=1;j++){for(int i=-1;i<=1;i++){float w=float(2-abs(i))*float(2-abs(j));sum+=w*step(d,texture(shadowTex,q.xy+vec2(float(i),float(j))*shadowStep).r);}}return sum/16.;}float sh=0.;sh+=step(d,texture(shadowTex,q.xy+vec2(-.5,-.5)*shadowStep).r);sh+=step(d,texture(shadowTex,q.xy+vec2(.5,-.5)*shadowStep).r);sh+=step(d,texture(shadowTex,q.xy+vec2(-.5,.5)*shadowStep).r);sh+=step(d,texture(shadowTex,q.xy+vec2(.5,.5)*shadowStep).r);return sh*.25;}
void main(){
 if(viewModel>.5&&abs(T.z-24.)<.1){
  vec3 sn=normalize(N),sv=normalize(eye-P),sk=normalize(vec3(-.55,.83,-.46));
  float wr=clamp((dot(sn,sk)+.36)/1.36,0.,1.),rim=pow(1.-clamp(dot(sn,sv),0.,1.),3.);
  float skinNoise=(noise(P.xy*290.+P.z*173.)-.5)*.045;vec3 sc=C*(vec3(.64,.56,.52)+vec3(.48,.52,.55)*wr+skinNoise);
  sc+=vec3(.15,.085,.046)*rim+.09*pow(max(0.,dot(sn,normalize(sk+sv))),22.);
  sc*=max(.61,daylight);sc+=vec3(1.,.51,.17)*flash*(.18+.62*max(0.,sn.z));
  outColor=vec4(pow(max(sc,vec3(0.)),vec3(.9)),1.);return;
 }
vec3 n=normalize(N),col=C;float m=floor(T.z+.5);vec2 wall=vec2(abs(n.x)>.5?P.z:P.x,P.y);vec2 baseUV=abs(n.y)>.5?P.xz:wall;float fineFade=1.-smoothstep(.025,.19,length(fwidth(baseUV)));float grit=mix(.5,noise(baseUV*9.),fineFade);col*=.83+.25*grit;float low=noise((abs(n.y)>.5?P.xz:wall)*.35);col*=.88+.19*low;vec3 Vw=normalize(eye-P);vec2 surfUV=abs(n.y)>.65?P.xz:wall;vec4 grainMap=texture(microTex,surfUV*.38);float microFade=1.-smoothstep(.015,.11,length(fwidth(surfUV)));float micro=(grainMap.r-.5)*microFade;if(m==2.||m==8.||m==9.||m==15.){vec3 tangent=normalize(abs(n.y)>.85?vec3(1.,0.,0.):cross(vec3(0.,1.,0.),n));vec3 bitangent=normalize(cross(n,tangent));vec2 bump=vec2(grainMap.r-.5,grainMap.g-.5);n=normalize(n+(tangent*bump.x+bitangent*bump.y)*(m==2.?.18:.08)*microFade);}float skyF=pow(1.-clamp(abs(dot(n,Vw)),0.,1.),4.);
if(m==1.){vec2 g=wall/vec2(2.8,3.1),f=fract(g);float window=step(.20,f.x)*step(f.x,.82)*step(.29,f.y)*step(f.y,.83);float frame=step(.05,abs(f.x-.51));vec3 glass=mix(vec3(.035,.075,.083),vec3(.37,.43,.39),noise(floor(g)+12.));glass*=.65+.35*f.y;float lit=step(.89,hash(floor(g)+floor(P.xz*.1)));glass=mix(glass,vec3(.80,.55,.29),lit*.75);float recess=smoothstep(.19,.25,f.x)*(1.-smoothstep(.77,.83,f.x))*smoothstep(.28,.35,f.y)*(1.-smoothstep(.78,.84,f.y));glass=mix(glass,vec3(.41,.55,.56),skyF*.40);float mullion=1.-smoothstep(.013,.025,abs(f.x-.51));glass=mix(glass,vec3(.12,.15,.14),mullion*.8);float sill=step(.27,f.y)*step(f.y,.32)*step(.17,f.x)*step(f.x,.85);col=mix(col,glass,window*recess);col=mix(col,col*.48,sill*.7);float streak=noise(vec2(wall.x*2.9,wall.y*.095));float damp=(1.-smoothstep(.15,2.7,P.y))*(.40+.60*noise(wall*.9));float stain=smoothstep(.42,.76,noise(vec2(wall.x*.62,wall.y*.12)));col*=.82+.18*streak;col=mix(col,col*vec3(.66,.75,.69),damp*.55+stain*.10);col*=.74+.26*step(.035,f.y);}
if(m==2.){float crackNoise=noise(P.xz*.7)-.48;float aa=max(.002,fwidth(crackNoise));float cracks=(1.-smoothstep(.006,.028+aa,abs(crackNoise)))*(1.-smoothstep(.025,.18,aa));float roadPatch=noise(P.xz*.15);float crossRoad=abs(mod(P.x+40.,80.)-40.);float crossRoadZ=abs(mod(P.z+40.,80.)-40.);float lane= min(abs(crossRoad-3.7),abs(crossRoadZ-3.7));float tracks=(1.-smoothstep(.22,.86,lane))*.14;float edge=min(abs(crossRoad-6.8),abs(crossRoadZ-6.8));float dust=(1.-smoothstep(.12,1.05,edge))*(.3+.7*noise(P.xz*.73));float aggregate=mix(.5,noise(P.xz*38.),1.-smoothstep(.012,.055,length(fwidth(P.xz))));col*=1.-.17*cracks-.15*roadPatch-tracks;col=mix(col,vec3(.31,.30,.25),dust*.22);col*=1.+(aggregate-.5)*.30*microFade;float puddle=smoothstep(.62-wetness*.28,.74-wetness*.18,noise(P.xz*.14))*wetness;vec3 V=normalize(eye-P);float fr=pow(1.-clamp(dot(V,n),0.,1.),4.);col*=1.-wetness*.23;vec3 reflected=mix(vec3(.24,.32,.35),vec3(.54,.61,.60),daylight);col=mix(col,reflected,puddle*(.12+fr*.68));}
if(m==24. && viewModel>.5){
 vec3 L=normalize(vec3(-.6,.86,-.31));
 float rim=pow(1.-abs(dot(n,Vw)),3.);
 float cuff=-T.x;
 float grain=noise(T.xy*vec2(1100.,220.));
 float fold=smoothstep(.78,.99,noise(vec2(cuff*620.,T.y*38.)));
 col=C*(.90+.045*grain-.065*fold)*vec3(1.,.96,.98)+vec3(.09,.057,.033)*rim;
 vec3 knit=vec3(.16,.21,.215)*(.83+.25*grain+.065*sin(cuff*3300.));
 if(cuff>.072 && cuff<.075)knit=vec3(.65,.47,.26);
 if(cuff>.059 && cuff<.07)knit*=.55;
 col=mix(col,knit,smoothstep(.058,.06,cuff));
 col+=vec3(.11,.073,.048)*pow(max(0.,dot(n,normalize(L+Vw))),16.);
}
if(m==21.||m==22.){vec4 sampleColor=texture(sceneryTex,T.xy);if(m==22.&&sampleColor.a<.42)discard;col*=sampleColor.rgb;}if(m==3.){vec4 a=texture(atlas,T.xy);col=a.rgb*1.15;}if(m==6.){float leaves=noise(P.xz*11.+P.y*.7);col*=.64+.60*leaves;col=mix(col,vec3(.39,.50,.24),smoothstep(.62,.91,leaves)*.25);}if(m==7.){col=mix(col,vec3(.48,.60,.61),skyF*.52);float stripe=pow(max(0.,dot(reflect(-Vw,n),normalize(vec3(-.5,.8,.32)))),32.);col+=stripe*.35*daylight;}if(m==8.){vec2 tile=fract(wall*vec2(2.0,1.5));float grout=1.-smoothstep(.018,.049,min(min(tile.x,1.-tile.x),min(tile.y,1.-tile.y)));col*=1.-grout*.36;col*=.81+.24*noise(wall*2.);}if(m==9.){col*=.84+.32*grainMap.r;float brush=texture(microTex,surfUV*vec2(.8,8.)).g;col=mix(col,col*(.82+.36*brush),microFade*.6);}if(m==10.){vec2 cloth=surfUV*92.;float weave=sin(cloth.x)*sin(cloth.y);col*=1.+(.085*weave+micro*.27)*microFade;}if(m==11.){col*=.88+.24*grainMap.g;float tire=abs(sin(surfUV.x*63.+sin(surfUV.y*35.)));col*=1.-.14*smoothstep(.73,.98,tire)*microFade;}if(m==12.){float reflectSky=pow(1.-clamp(abs(dot(n,Vw)),0.,1.),3.);col=mix(col,vec3(.46,.61,.66),reflectSky*.79);col+=vec3(.16,.21,.23)*pow(max(0.,reflect(-Vw,n).y),3.);}if(m==19.){vec2 auv=vec2(clamp(T.x,.002,.998)*.5,clamp(T.y,.002,.998));float ao=texture(assetTex,auv).r;vec2 wuv=vec2(.5+.5*fract(surfUV.x*.52),fract(surfUV.y*.52));vec3 masonry=texture(assetTex,wuv).rgb;col*=mix(vec3(.47),masonry,.72)*(.52+.48*ao);}if(m==20.){col=mix(col,vec3(.22,.36,.39),.38);}if(m==16.){float soil=noise(P.xz*4.);col=mix(col,vec3(.29,.34,.22),smoothstep(.25,.72,soil)*.36);col*=.79+.35*noise(P.xz*.41);}if(m==13.){col*=.75+.38*grainMap.r;float vein=sin(T.x*34.+T.y*8.);col*=1.+.08*vein;}if(m==14.){vec2 lc=T.xy*vec2(3.,3.);vec2 cell=floor(lc),leaf=fract(lc)-.5;float ang=(hash(cell+vec2(7.,11.))-.5)*2.;leaf=mat2(cos(ang),-sin(ang),sin(ang),cos(ang))*leaf;float shape=abs(leaf.x)*2.7+pow(abs(leaf.y)*2.05,1.65);if(shape>.97)discard;float vein=1.-smoothstep(.015,.05,abs(leaf.x));col*=.80+.35*hash(cell)+.10*vein;col=mix(col,vec3(.39,.48,.20),.14*max(0.,leaf.y+.5));}if(m==15.){float bark=noise(vec2(surfUV.x*22.,surfUV.y*1.3));float grooves=1.-smoothstep(.02,.09,abs(bark-.47));col*=.69+.30*bark-.18*grooves;}if(m!=3.&&m!=5.&&m!=4.)col*=1.+micro*(m==2.?.42:.16);
if(m==4.){float a=P.x*.65+P.z*.31-time*1.35,b=P.x*.28-P.z*1.2-time*.8;vec3 wn=normalize(vec3(-.075*cos(a)-.025*cos(b),1.,-.04*cos(a)+.085*cos(b)));vec3 V=normalize(eye-P);float fr=.02+.98*pow(1.-clamp(dot(V,wn),0.,1.),5.);vec3 refl=reflect(-V,wn);float glint=pow(max(0.,dot(refl,normalize(vec3(-.5,.8,.32)))),70.);float ripple=sin(P.x*5.+P.z*4.+time*4.)*wetness*.008;float depth=clamp((-207.-P.x)/18.,0.,1.);vec3 bed=mix(vec3(.16,.27,.20),vec3(.028,.13,.15),depth);float caustic=pow(max(0.,sin(P.x*1.6+sin(P.z*.92+time*.7))*sin(P.z*1.8+sin(P.x*.8-time*.6))),4.)*.08*(1.-depth);float bank=(1.-smoothstep(.05,1.25,-207.-P.x))*noise(P.xz*3.+time*.25);col=mix(bed+caustic,vec3(.42,.54,.56),fr)+glint*vec3(.6,.48,.32)*daylight+ripple+bank*.06;n=wn;}
if(viewModel>.5&&m==9.)col=mix(col,C,.72);
float visibility=directVisibility(P,n);float light=.30+.29*clamp(n.y*.5+.5,0.,1.)+.51*max(0.,dot(n,SUN))*visibility;if(artProfile>.5&&artProfile<1.5)light=.40+.25*clamp(n.y*.5+.5,0.,1.)+.37*max(0.,dot(n,SUN))*visibility;if(m==14.)light+=.14*max(0.,-dot(n,SUN));if(m==13.)light+=.07;if(m==6.)light+=.10*max(0.,-dot(n,normalize(vec3(-.5,.8,.32))));if(viewModel==0.&&m!=4.&&m!=5.&&m!=3.)light*=.72+.28*smoothstep(0.,2.5,P.y);if(m==3.)light=.78+.38*visibility;if(m==5.)light=1.25;if(m==4.)light=.80+.20*visibility; if(viewModel>0.)light=.62+.48*max(0.,dot(n,normalize(vec3(-.5,.8,-.4))));col*=light*(viewModel>0.?max(.62,daylight):daylight);if(environmentOn>.5&&m!=3.&&m!=5.){vec3 skyFill=environmentRadiance(n,.82);float ao=viewModel>.5?1.:mix(.66,1.,smoothstep(.05,2.4,P.y));col+=C*skyFill*.23*ao;float rough=m==12.||m==20.?.17:m==7.?.28:m==9.?.36:m==4.?.23:m==2.?mix(.86,.40,wetness):.88;float reflectivity=m==12.||m==20.?.55:m==7.?.42:m==9.?.32:m==4.?.30:m==2.?wetness*.20:.035;vec3 R=reflect(-Vw,n);float fres=pow(1.-clamp(abs(dot(n,Vw)),0.,1.),5.);vec3 reflected=environmentRadiance(R,rough);col=mix(col,col*.80+reflected,reflectivity*(.38+.62*fres));}// Independent bounded GGX-style microfacet approximation (Filament BRDF reference).
if(m==7.||m==9.||m==12.||m==20.||(m==2.&&wetness>.05)){vec3 L=viewModel>.5?normalize(vec3(-.4,.9,-.3)):SUN;vec3 H=normalize(L+Vw+vec3(.00001));float nl=max(dot(n,L),0.),nv=max(dot(n,Vw),.01),nh=max(dot(n,H),0.),vh=max(dot(Vw,H),0.);float rough=m==9.?.44:m==12.||m==20.?.24:m==2.?mix(.88,.35,wetness):.32;float a=rough*rough,a2=a*a,den=nh*nh*(a2-1.)+1.;float dist=a2/max(3.14159265*den*den,.0001);float k=(rough+1.)*(rough+1.)*.125;float geom=(nl/(nl*(1.-k)+k))*(nv/(nv*(1.-k)+k));vec3 f0=m==9.?mix(vec3(.06),C,.50):vec3(.04);vec3 fres=f0+(1.-f0)*pow(1.-vh,5.);vec3 spec=dist*geom*fres/max(4.*nv*nl,.015);float strength=m==2.?wetness*.48:.58;col+=min(spec*nl,vec3(1.6))*vec3(1.,.86,.68)*visibility*daylight*strength;}if(m==25. && viewModel>.5){
 // Broad reflected sky and a narrow strip highlight across bevels.
 vec3 r=reflect(-Vw,n);
 float edge=pow(1.-abs(dot(n,Vw)),3.);
 float strip=pow(max(0.,1.-abs(r.y-.43)),16.);
 float brushing=noise(T.xy*vec2(95.,530.));
 float ceramic=smoothstep(.64,.8,C.b);
 float bounce=.54+.23*n.y+.16*max(0.,dot(n,normalize(vec3(-.6,.6,-.3))));
 vec3 reflection=vec3(.76,.86,1.)*(.11*max(0.,r.y)+.42*strip+.16*edge);
 col=(C*(bounce+.045*brushing)+reflection*(1.-.53*ceramic))*max(.66,daylight);
}
if(viewModel>.5 && m>=26. && m<=30.){
 vec3 R=reflect(-Vw,n);
 float f=pow(1.-clamp(abs(dot(n,Vw)),0.,1.),3.);
 float key=max(dot(n,normalize(vec3(-.49,.74,-.65))),0.);
 float fill=clamp(.55+.45*n.y,.0,1.);
 float softbox=smoothstep(.68,.98,dot(R,normalize(vec3(-.5,.6,-.8))));
 float glint=pow(max(0.,1.-abs(R.x+.43)),30.);
 float micro=noise(T.xy*1300.);
 bool china=m==26.||m==30.;
 float metal=m==27.?1.:china?.34:.38;
 vec3 surface=china?vec3(.97,1.,1.085)*C:C;
 if(m==30. && abs(T.x)>.052 && abs(T.x)<.076 && T.y>-.039 && T.y<-.005){
  vec2 uv=vec2((abs(T.x)-.052)/.024,(-T.y-.005)/.034);
  uv.x=T.x<0.?1.-uv.x:uv.x;
  vec2 label=vec2((T.x<0.?0.:.5)+uv.x*.5,(209.+uv.y*150.)/512.);
  surface*=texture(sceneryTex,label).rgb;
 }
 col=surface*(.43+.26*fill+.47*key+.035*micro);
 col+=vec3(.84,.94,1.)*metal*(glint*.55+softbox*.36+f*.38);
 col+=vec3(.91,.64,.36)*metal*.19*max(0.,-R.y);
 col*=max(.74,daylight);
 if(m==29.){
  vec2 uv=vec2(.5+T.x/.128,(.01-T.y)/.256);
  bool dial=length(T.xy-vec2(0.,-.043))<.036;
  vec2 panel=abs(T.xy-vec2(0.,-.207));
  if(dial||(panel.x<.051&&panel.y<.023))
    col=texture(sceneryTex,uv).rgb+vec3(.03,.07,.09)*(f+softbox);
 }
}
if(m==5.&&viewModel==0.)col+=C*(1.-daylight)*.5;col+=flash*vec3(.25,.13,.04)/(1.+D*.04);float lowMist=(1.-smoothstep(0.,18.,max(P.y,0.)))*wetness*.0018;float fog=1.-exp(-max(D,0.)*(.0034+wetness*.0032+lowMist));if(viewModel>0.)fog=0.;vec3 fogCol=mix(vec3(.20,.26,.29),vec3(.46,.52,.49),daylight);col=mix(col,fogCol,fog);col=pow(max(col,0.),vec3(.88));float luminance=dot(col,vec3(.2126,.7152,.0722));col=mix(col,vec3(luminance),artProfile>1.5?.23:artProfile>.5?.025:.065);if(artProfile>1.5)col*=vec3(.91,1.01,1.09);else if(artProfile>.5)col=col*.92+.065;else col*=mix(vec3(.94,1.02,1.05),vec3(1.06,1.01,.91),smoothstep(.30,.75,luminance));outColor=vec4(outputGrade(col),1.);}`;
const closeFS=`#version 300 es
precision highp float;
in vec3 P,N,C,T;
uniform vec3 eye;
uniform float daylight,flash,wetness;
out vec4 outColor;
void main(){
 vec3 n=normalize(N),v=normalize(eye-P),r=reflect(-v,n);
 float m=floor(T.z+.5);
 vec3 key=normalize(vec3(-.55,.83,-.46));
 float diffuse=max(0.,dot(n,key));
 float grazing=1.-clamp(dot(n,v),0.,1.);
 float rim=grazing*grazing*grazing;
 vec2 uv=T.xy*vec2(710.,m==24.?110.:1420.);
 float coverage=1.-smoothstep(.6,2.5,length(fwidth(uv)));
 float grain=(fract(52.982*fract(dot(floor(uv),vec2(.06711,.005838))))-.5)*coverage;
 vec3 c;
 if(m==24.){
   float wrist=-T.x;
   float wrap=clamp((dot(n,key)+.36)/1.36,0.,1.);
   vec3 skin=C*(vec3(.64,.56,.52)+vec3(.48,.52,.55)*wrap+.065*grain);
   skin+=vec3(.15,.085,.046)*rim+.09*pow(max(0.,dot(n,normalize(key+v))),22.);
   vec3 band=vec3(.12,.175,.19)*(.68+.35*diffuse+.16*grain+.08*sin(wrist*3300.));
   if(wrist>.071&&wrist<.075)band=vec3(.76,.5,.22);
   if(wrist>.059&&wrist<.07)band*=.51;
   c=skin;
 }else{
   float metal=m==27.?1.:m==31.?.09:m==26.?.26:.49;
   float top=smoothstep(.12,.52,r.y);
   float line=1.-smoothstep(.014,.11,abs(r.y-.39));
   float edge=smoothstep(.84,.995,dot(r,normalize(vec3(-.68,.35,-.72))));
   vec3 sky=mix(vec3(.13,.075,.043),vec3(.34,.49,.62),top);
   c=C*(.48+.17*n.y+.52*diffuse+.065*grain);
   c+=metal*(sky*(.36+.56*rim)+vec3(.82,.94,1.)*(.32*line+.64*edge+.24*rim));
   c+=vec3(.12,.16,.19)*wetness*rim;
 }
 c*=max(.61,daylight);
 c+=vec3(1.,.51,.17)*flash*(.18+.62*max(0.,n.z));
 if(m==5.)c=C*1.27;
 outColor=vec4(pow(max(c,vec3(0.)),vec3(.9)),1.);
}`;

export function createGunViewmodel(parent){
 const canvas=document.createElement('canvas');canvas.id='huntGunView';canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none';parent.append(canvas);
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:false,depth:true});if(!gl){canvas.remove();throw Error('GUN viewmodel WebGL2 unavailable')}
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,hypot=Math.hypot,color=h=>[parseInt(h.slice(0,2),16)/255,parseInt(h.slice(2,4),16)/255,parseInt(h.slice(4,6),16)/255],mix=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
 const cc='cc0-starter/',sceneRoot='../GUN/assets/',mobile=matchMedia('(any-pointer:coarse)').matches;
 const files={sidearm:{url:'author-authorized-converted/visual-props-preview.glb',onlyNode:'Cube.011'},blade:{url:'author-authorized/karambit_game.glb'},halo:{url:'viewmodel/iris-halo.glb'},lily:{url:'viewmodel/iris-lily.glb'},handGrip:{url:'viewmodel/hands-fitted.glb',onlyNode:'HandGrip'},handOpen:{url:'viewmodel/hands-fitted.glb',onlyNode:'HandOpen'}};
 const assets={},models=new Map(),queue=[];let elapsed=0,lastFire=-10,ammo=12,flash=0,karambitMesh=null;
 function sceneryIdentity(){return [1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]}
function sceneryMultiply(a,b){let out=Array(16).fill(0);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)out[c*4+r]+=a[k*4+r]*b[c*4+k];return out}
function sceneryMatrix(n){
 if(n.matrix)return n.matrix;
 const [x,y,z,w]=n.rotation||[0,0,0,1], [a,b,c]=n.scale||[1,1,1], [tx,ty,tz]=n.translation||[0,0,0];
 return [(1-2*(y*y+z*z))*a,2*(x*y+w*z)*a,2*(x*z-w*y)*a,0,
 2*(x*y-w*z)*b,(1-2*(x*x+z*z))*b,2*(y*z+w*x)*b,0,
 2*(x*z+w*y)*c,2*(y*z-w*x)*c,(1-2*(x*x+y*y))*c,0,tx,ty,tz,1];
}
function sceneryGLB(raw){
 const v=new DataView(raw);
 if(raw.byteLength<28||v.getUint32(0,true)!==0x46546c67||v.getUint32(4,true)!==2||v.getUint32(8,true)!==raw.byteLength)throw Error('GLB header');
 const l=v.getUint32(12,true),at=20+l;
 if(v.getUint32(16,true)!==0x4e4f534a||at+8>raw.byteLength||v.getUint32(at+4,true)!==0x004e4942)throw Error('GLB chunks');
 const g=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,20,l)));
 const bin=at+8,len=v.getUint32(at,true);if(bin+len>raw.byteLength)throw Error('GLB binary length');
 return {g,bin,len,v,raw};
}
function sceneryAccessor(doc,i,size){
 const a=doc.g.accessors?.[i],b=doc.g.bufferViews?.[a?.bufferView];
 const ct=a?.componentType,n=ct===5126||ct===5125?4:ct===5123||ct===5122?2:ct===5121||ct===5120?1:0;
 if(!b||b.buffer!==0||a.sparse||!n||a.count<1||a.count>1300000)throw Error('GLB accessor');
 const start=(b.byteOffset||0)+(a.byteOffset||0),stride=b.byteStride||n*size;
 if(start<0||stride<n*size||start+(a.count-1)*stride+size*n>Math.min(doc.len,(b.byteOffset||0)+b.byteLength))throw Error('GLB accessor bounds');
 function get(row,j=0){
   const p=doc.bin+start+row*stride+j*n,v=doc.v;
   if(ct===5126)return v.getFloat32(p,true);
   const x=ct===5125?v.getUint32(p,true):ct===5123?v.getUint16(p,true):ct===5122?v.getInt16(p,true):ct===5121?v.getUint8(p):v.getInt8(p);
   return !a.normalized?x:ct===5123?x/65535:ct===5122?Math.max(-1,x/32767):ct===5121?x/255:Math.max(-1,x/127);
 }
 return {get,count:a.count};
}
function scenerySkipNode(url,name=''){
 if(url.includes('neck-mech-static'))return /^(Plane|Text|Mouse_OVER|ASpeed)/i.test(name);
 if(url.includes('transport-shuttle'))return /^(Plane$|All_Legs_Bone$|Bone_for_Legss$|Shuttle_All_Mover$|Door_Bone_Open$)/i.test(name);
 if(url.includes('five-wheeler'))return name==='Plane';
 if(url.includes('mclaren'))return name==='Cylinder';
 if(url.includes('first-person-hand'))return name==='Cube.005';
 return false;
}
function sceneryCPU(doc,plant=false,url='',onlyNode=null){
 const halo=url==='viewmodel/iris-halo.glb';
 const arm=/^viewmodel\/iris-(aegis|servo|talon)\.glb$/.test(url);
 const g=doc.g,parts=[],low=[Infinity,Infinity,Infinity],high=[-Infinity,-Infinity,-Infinity];
 let vertices=0,triangles=0;
 function visit(id,parent,depth){
  const node=g.nodes?.[id];if(!node||depth>32)throw Error('GLB hierarchy');
  const m=sceneryMultiply(parent,sceneryMatrix(node));
  for(const item of (onlyNode&&node.name!==onlyNode)||scenerySkipNode(url,node.name)?[]:g.meshes?.[node.mesh]?.primitives||[]){
   if(item.mode!==undefined&&item.mode!==4)continue;
   const mat=g.materials?.[item.material]||{},pal=mat.pbrMetallicRoughness||{},bc=onlyNode==='Cube.011'?[.27,.32,.35,1]:(pal.baseColorFactor||[.59,.65,.60,1]);
   const tx=pal.baseColorTexture, f=tx?.extensions?.KHR_texture_transform;
   const attrs=item.attributes,p=sceneryAccessor(doc,attrs.POSITION,3);
   // Blender's weighted normal modifier can prepend a white COLOR_0.
   const contactId=attrs.COLOR_1??attrs.COLOR_0;
   const contact=(halo||arm)&&contactId!==undefined?sceneryAccessor(doc,contactId,4):null;
   const handAO=url.endsWith('hands-fitted.glb')&&attrs.COLOR_0!==undefined?sceneryAccessor(doc,attrs.COLOR_0,4):null;
   const uvRef=attrs['TEXCOORD_'+(f?.texCoord??tx?.texCoord??0)];
   const uv=uvRef===undefined?null:sceneryAccessor(doc,uvRef,2);
   const normal=attrs.NORMAL===undefined?null:sceneryAccessor(doc,attrs.NORMAL,3);
   const idx=item.indices===undefined?null:sceneryAccessor(doc,item.indices,1);
   const num=idx?.count||p.count;
   if(num%3||num>2100000||vertices+p.count>520000||triangles+num/3>570000)throw Error('GLB mesh budget');
   vertices+=p.count;triangles+=num/3;
   const a=new Float32Array(p.count*12),ix=new Uint32Array(num), map=g.textures?.[tx?.index]?.source??null;
   const cut=mat.alphaMode==='MASK'||plant, mode=map===null?23:cut?22:21;
   const off=f?.offset||[0,0],s=f?.scale||[1,1],fcos=Math.cos(f?.rotation||0),fsin=Math.sin(f?.rotation||0);
   // Inverse transpose cofactors preserve normals under source-node unequal scales.
   const l0=[m[0],m[1],m[2]],l1=[m[4],m[5],m[6]],l2=[m[8],m[9],m[10]];
   const cross=(x,y)=>[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]];
   const c0=cross(l1,l2),c1=cross(l2,l0),c2=cross(l0,l1);
   const sign=(l0[0]*c0[0]+l0[1]*c0[1]+l0[2]*c0[2])<0?-1:1;
   for(let i=0;i<p.count;i++){
    const x=p.get(i,0),y=p.get(i,1),z=p.get(i,2), k=i*12;
    const nx=normal?.get(i,0)||0,ny=normal?normal.get(i,1):1,nz=normal?.get(i,2)||0;
    for(let j=0;j<3;j++){
     const point=m[j]*x+m[j+4]*y+m[j+8]*z+m[j+12];if(!Number.isFinite(point))throw Error('GLB coordinates');
     a[k+j]=point;low[j]=Math.min(low[j],point);high[j]=Math.max(high[j],point);
     a[k+j+3]=sign*(c0[j]*nx+c1[j]*ny+c2[j]*nz);a[k+j+6]=Math.min(1,Math.max(.025,bc[j]*(handAO?handAO.get(i,j):1)));
    }
    let ux=uv?uv.get(i,0)*s[0]:0,uy=uv?uv.get(i,1)*s[1]:0;
    a[k+9]=off[0]+fcos*ux-fsin*uy;a[k+10]=off[1]+fsin*ux+fcos*uy;a[k+11]=mode;
    if(handAO){
     // Wrist distance and UV stay attached to the hand during animation.
     a[k+9]=x;a[k+10]=uy;a[k+11]=24;
     // The nail follows the curved dorsal surface of the distal thumb.
     if(onlyNode==='HandGrip'&&x<-.010&&x>-.032&&z>.036){
      const u=(z-.051+.16*(-y-.026))/.0061,v=(y+.025)/.0072;
      const nail=Math.max(0,Math.min(1,(1.2-u**4-v**4)*2.4));
      const tip=Math.max(0,Math.min(1,(-v-.6)*3));
      for(let j=0;j<3;j++)a[k+6+j]=lerp(a[k+6+j],[.91,.60+.18*tip,.55+.14*tip][j],nail);
     }
    }
    if(onlyNode==='Cube.011')a[k+11]=9;
    if(url.startsWith('viewmodel/iris-')){
     a[k+11]=mat.name==='ice'?5:mat.name==='rubber'?10:25;
     a[k+9]=z+x;a[k+10]=y;
     if(arm||halo){
      const ao=contact?.get(i,0)??1;
      for(let j=0;j<3;j++)a[k+6+j]*=ao;
      a[k+11]=mat.name==='porcelain'?(url.endsWith('aegis.glb')?30:26):mat.name==='silver'?27:mat.name==='ice'?5:
        mat.name==='rubber'&&onlyNode===null&&url.endsWith('aegis.glb')?29:28;
      a[k+9]=x;
      if(halo){
       a[k+9]=x+z;
       a[k+11]=mat.name==='rubber'?31:mat.name==='gold'?27:a[k+11];
      }
     }
    }
   }
   for(let i=0;i<num;i++){const j=idx?idx.get(i):i;if(!Number.isInteger(j)||j<0||j>=p.count)throw Error('GLB index');ix[i]=j}
   parts.push({a,ix,map});
  }
  for(const child of node.children||[])visit(child,m,depth+1);
 }
 for(const id of g.scenes?.[g.scene??0]?.nodes||[])visit(id,sceneryIdentity(),0);
 if(!parts.length||high.some((n,i)=>!Number.isFinite(n)||n-low[i]<.000001))throw Error('GLB empty bounds');
 // IRIS accessories are authored about the hand socket, not the bounding centre.
 const origin=url.startsWith('viewmodel/iris-')?[0,0,0]:[(low[0]+high[0])*.5,low[1],(low[2]+high[2])*.5];
 for(const p of parts)for(let i=0;i<p.a.length;i+=12)for(let j=0;j<3;j++)p.a[i+j]-=origin[j];
 // Arm finishes are per-vertex. One indexed submission per rigid link.
 if(arm||halo){
  const a=new Float32Array(vertices*12),ix=new Uint32Array(triangles*3);
  let v=0,q=0;
  for(const part of parts){
   a.set(part.a,v*12);
   for(const index of part.ix)ix[q++]=index+v;
   v+=part.a.length/12;
  }
  parts.splice(0,parts.length,{a,ix,map:null});
 }
 let handJoin=null;
 if(url.endsWith('hands-fitted.glb')){
  // Measure the actual open rear edge of this particular baked pose in mesh coordinates.
  const edge=low[0]-origin[0],samples=[];
  for(const p of parts)for(let i=0;i<p.a.length;i+=12)if(p.a[i]<edge+.004)samples.push(Array.from(p.a.subarray(i,i+9)));
  if(samples.length){
   const lo=[1,2].map(j=>Math.min(...samples.map(v=>v[j]))),hi=[1,2].map(j=>Math.max(...samples.map(v=>v[j]))),center=[(lo[0]+hi[0])*.5,(lo[1]+hi[1])*.5];
   const unique=new Map();
   for(const v of samples){const k=v.slice(0,3).map(q=>Math.round(q*1e6)).join(',');if(!unique.has(k))unique.set(k,v);}
   const ring=[...unique.values()].sort((a,b)=>Math.atan2(a[2]-center[1],a[1]-center[0])-Math.atan2(b[2]-center[1],b[1]-center[0]));
   handJoin={edge,center,radii:[(hi[0]-lo[0])*.5,(hi[1]-lo[1])*.5],skin:[6,7,8].map(j=>samples.reduce((n,v)=>n+v[j],0)/samples.length),ring};
  }
 }
 return {parts,size:high.map((n,i)=>n-low[i]),triangles,handJoin};
}

 const bareHandColor=[.79,.55,.43];

// All human hand poses share their actual GLB coordinate system and one uniform physical scale.
// Rear edge data measured from both source meshes, used before their GPU upload is ready.
const humanHandBounds={
 grip:{size:[.19523805,.08060633,.11240758],edge:-.09761903,center:[.05662,-.00934],radii:[.01939,.02873],skin:[.79,.55,.43]},
 open:{size:[.25519811,.04417155,.13639943],edge:-.12759906,center:[.01939,-.01182],radii:[.01939,.02866],skin:[.79,.55,.43]}
};
const handDot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const handCross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const handNorm=(v,f=[0,0,1])=>{const n=Math.hypot(...v);return n>1e-7?v.map(k=>k/n):f.slice();};
function handFrame(turn,bank,side,reverse){
 const ca=Math.cos(turn),sa=Math.sin(turn),cb=Math.cos(bank),sb=Math.sin(bank);
 const sy=reverse?-1:1,sz=(side<0?-1:1)*sy;
 const rot=(x,y,z)=>{const q=ca*x+sa*z*sz;return [q*cb-y*sy*sb,q*sb+y*sy*cb,ca*z*sz-sa*x];};
 return {rot,flip:[1,sy,sz]};
}

// A viewmodel-only orthonormal palm frame. The wrist points back toward its own arm,
// while the prop's visual axis remains constant. No Euler flip during the animation.
function propHandFrame(axis,grip,anchor,side,reverse){
 const z=handNorm(axis).map(v=>v*(reverse?-1:1));
 const away=grip.map((v,i)=>v-anchor[i]),d=handDot(away,z);
 const fallback=handNorm(handCross(Math.abs(z[1])>.85?[1,0,0]:[0,1,0],z));
 const x=handNorm(away.map((v,i)=>v-z[i]*d),fallback);
 const y=handNorm(handCross(z,x)),mirror=side<0?-1:1;
 return {basis:[...x,...y,...z],flip:[1,1,mirror],rot:(a,b,c)=>x.map((v,i)=>v*a+y[i]*b+z[i]*c*mirror)};
}

// Two rigid skeletal links in viewmodel space. Only the wrist and elbow can articulate.
// A hidden shoulder proxy may translate if a legacy authored grip is outside the reach envelope;
// the visible forearm and upper arm never stretch to accommodate it.
function solveHumanArm(wrist,side,anchor,profile='normal'){
 const add=(a,b,s=1)=>a.map((v,i)=>v+b[i]*s);
 const sub=(a,b)=>a.map((v,i)=>v-b[i]);
 const upper=.315,fore=.285,limMax=upper+fore-.009,limMin=Math.sqrt(upper*upper+fore*fore+2*upper*fore*Math.cos(145*Math.PI/180));
 let shoulder=profile==='sidearm'?[side*.24,-.48,.035]:[side*.25,-.43,.27];
 if(anchor)shoulder[1]+=Math.min(0,anchor[1]+.64)*.65;
 let delta=sub(wrist,shoulder),d=Math.hypot(...delta),dir=handNorm(delta,[0,0,1]);
 const reach=clamp(d,limMin,limMax);
 if(Math.abs(reach-d)>1e-7)shoulder=add(wrist,dir,-reach);
 d=reach;
 const along=(upper*upper-fore*fore+d*d)/(2*d);
 const height=Math.sqrt(Math.max(0,upper*upper-along*along));
 const pole=profile==='sidearm'?[side*.40,-.92,-.18]:[side*.85,-.85,-.24],perp=handNorm(add(pole,dir,-handDot(pole,dir)),handNorm(handCross(dir,[0,1,0]),[side,0,0]));
 const elbow=add(add(shoulder,dir,along),perp,height);
 return {wrist,elbow,shoulder,fore,upper};
}
function humanHandPose(side,x,y,z,opts,model){
 const {open=false,bank=0,turn=0,size=1,socket=false,reverse=false,reach=[side*.13,-.26,-.39],anchor=null,axis=null}=opts;
 const b=humanHandBounds[open?'open':'grip'],scale=size*(open?.91:1.05),join=model?.handJoin||b;
 const localSocket=socket&&!open?[.062,.037,0]:[0,.046,0];
 let frame=axis&&anchor?propHandFrame(axis,[x,y,z],anchor,side,reverse):handFrame(-Math.PI/2+turn,bank,side,reverse);
 // Refit the cosmetic palm to the elbow direction, rather than aiming it at an arbitrary screen anchor.
 if(axis&&anchor)for(let i=0;i<3;i++){
  const local=[join.edge+.00035-localSocket[0],join.center[0]-localSocket[1],join.center[1]-localSocket[2]];
  const w=frame.rot(...local).map((v,j)=>v*scale+[x,y,z][j]);
  const arm=solveHumanArm(w,side,anchor);frame=propHandFrame(axis,[x,y,z],arm.elbow,side,reverse);
 }
 if(opts.wristNeutral&&!axis){for(let i=0;i<(opts.armProfile==='sidearm'?12:4);i++){const local=[join.edge+.00035-localSocket[0],join.center[0]-localSocket[1],join.center[1]-localSocket[2]],w=frame.rot(...local).map((v,j)=>v*scale+[x,y,z][j]),arm=solveHumanArm(w,side,anchor,opts.armProfile),xx=handNorm(w.map((v,j)=>v-arm.elbow[j])),zz0=frame.rot(0,0,1).map(v=>v*(side<0?-1:1)),zz=handNorm(zz0.map((v,j)=>v-xx[j]*handDot(zz0,xx)),handNorm(handCross(xx,[0,1,0]),[0,0,1])),yy=handNorm(handCross(zz,xx)),mirror=side<0?-1:1;frame={basis:[...xx,...yy,...zz],flip:[1,1,mirror],rot:(a,b,c)=>xx.map((v,j)=>v*a+yy[j]*b+zz[j]*c*mirror)};}}
 const offset=frame.rot(...localSocket).map(v=>v*scale);
 const p={x:x-offset[0],y:y-offset[1],z:z-offset[2],width:b.size[0]*scale,height:b.size[1]*scale,depth:b.size[2]*scale,turn:-Math.PI/2+turn,bank,handFlip:frame.flip,basis:frame.basis};
 const at=(a,b,c)=>frame.rot(a,b,c).map((v,i)=>v*scale+[p.x,p.y,p.z][i]);
 return {p,at,frame,join,scale,reach,anchor,armProfile:opts.armProfile};
}

function drawConnectedForearm(h,side){
 const {at,frame,join,scale,anchor,armProfile}=h,skin=join.skin||bareHandColor;
 const wrist=at(join.edge+.00035,join.center[0],join.center[1]),arm=solveHumanArm(wrist,side,anchor,armProfile);
 const {elbow,shoulder}=arm,sub=(a,b)=>a.map((v,i)=>v-b[i]),mix3=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 const fore=handNorm(sub(elbow,wrist)),upper=handNorm(sub(shoulder,elbow)),bisector=handNorm(fore.map((v,i)=>v+upper[i]),fore);
 const ry=join.radii[0]*scale,rz=join.radii[1]*scale;
 const wristAxis=handNorm(frame.rot(-1,0,0));
 // Bone centerlines remain straight. The very short wrist collar transitions only the cross section.
 const rows=[
  [wrist,wristAxis,ry,rz,0],
  [mix3(wrist,elbow,.055),fore,ry*1.03,rz*1.01,.03],
  [mix3(wrist,elbow,.24),fore,ry*1.18,rz*1.12,.12],
  [mix3(wrist,elbow,.52),fore,ry*1.55,rz*1.29,.26],
  [mix3(wrist,elbow,.78),fore,ry*1.62,rz*1.30,.39],
  [mix3(wrist,elbow,.94),fore,ry*1.42,rz*1.18,.47],
  [elbow,bisector,ry*1.36,rz*1.16,.5],
  [mix3(elbow,shoulder,.075),upper,ry*1.40,rz*1.19,.54],
  [mix3(elbow,shoulder,.25),upper,ry*1.65,rz*1.37,.63],
  [mix3(elbow,shoulder,.55),upper,ry*1.82,rz*1.49,.77],
  [shoulder,upper,ry*1.83,rz*1.50,1]
 ];
 // The shoulder-to-torso continuation is visual body geometry, not a stretching bone.
 // Its terminal ring is wholly behind the first-person near plane.
 if(armProfile==='sidearm'){
  const hidden=[shoulder[0]+side*.025,Math.min(shoulder[1]-.12,-.62),-.20];
  const dir=handNorm(sub(hidden,shoulder),upper);
  rows.push([mix3(shoulder,hidden,.40),dir,ry*1.85,rz*1.52,1],[hidden,dir,ry*1.85,rz*1.52,1]);
 }
 let up=handNorm(frame.rot(0,1,0)),previous=null;
 const seam=join.ring?.length>=16?join.ring:null;
 // Use the source perimeter exactly. The initial local angular frame must match the transported one.
 const seamAxis=handNorm(frame.rot(-1,0,0)),seamUp=up,seamAcross=handNorm(handCross(seamAxis,seamUp));
 const samples=seam?seam.map(v=>{
  const pt=at(v[0],v[1],v[2]),rel=pt.map((q,i)=>q-wrist[i]);
  const u=handDot(rel,seamUp)/ry,w=handDot(rel,seamAcross)/rz,a=Math.atan2(w,u);
  const radial=handNorm(seamUp.map((q,i)=>q*u/ry+seamAcross[i]*w/rz));
  let normal=handNorm(frame.rot(v[3],v[4],v[5]),radial);
  if(handDot(normal,radial)<.45)normal=radial;
  return {a,pt,normal,col:v.slice(6,9),factor:Math.hypot(u,w)};
 }).sort((a,b)=>a.a-b.a):Array.from({length:28},(_,k)=>({a:k*2*Math.PI/28,factor:1}));
 const n=samples.length;
 for(const [center,axis,h,w,t] of rows){
  up=handNorm(up.map((v,i)=>v-axis[i]*handDot(up,axis)),handNorm(handCross(axis,Math.abs(axis[1])<.85?[0,1,0]:[1,0,0])));
  const across=handNorm(handCross(axis,up));
  const ring=Array.from({length:n},(_,k)=>{
   const sample=samples[k],a=sample.a,c=Math.cos(a),s=Math.sin(a);
   if(seam&&t===0)return {pt:sample.pt,normal:sample.normal,col:sample.col,u:a*.02,v:t};
   // Mild tendon contour along the forearm, and a defined elbow rather than a smooth tube.
   const tendon=1+.025*Math.cos(2*a+.35)*Math.sin(Math.PI*clamp(t*2,0,1));
   const normal=handNorm(up.map((v,i)=>v*c/h+across[i]*s/w));
   const blend=clamp(t/.12,0,1),shape=lerp(sample.factor,1,blend);
   const pt=center.map((v,i)=>v+(up[i]*h*c+across[i]*w*s)*tendon*shape);
   const tone=1+.025*Math.cos(a-1.1)*Math.sin(t*Math.PI);
   return {pt,normal,col:skin.map((v,i)=>lerp(sample.col?.[i]??v,v*tone,blend)),u:a*.02,v:t};
  });
  if(previous)for(let k=0;k<n;k++){
   const l=(k+1)%n;
   const tri=(a,b,c)=>{if(handDot(handCross(b.pt.map((v,i)=>v-a.pt[i]),c.pt.map((v,i)=>v-a.pt[i])),a.normal)<0)[b,c]=[c,b];for(const v of [a,b,c])V(v.pt,v.normal,v.col,v.u,v.v,24);};
   tri(previous[k],previous[l],ring[l]);tri(previous[k],ring[l],ring[k]);
  }
  previous=ring;
 }
}
function drawHandCompatibility(h,open){
 const {at,scale}=h,origin={x:0,z:0,a:0};
 const segment=(a,b,r,s)=>jointSegment(origin,at(...a),at(...b),r*scale,s*scale,bareHandColor,24);
 // Lightweight anatomical silhouette during loading / Canvas fallback.
 segment([-.10,.052,0],[-.022,.051,0],.029,.037);
 for(let f=0;f<4;f++){
  const z=-.035+f*.022,root=[-.017,.052,z],middle=[.025,.045,z],tip=open?[.062,.035,z]:[.019,.014,z];
  segment(root,middle,.0105,.009);segment(middle,tip,.009,.0075);
  const p=at(...tip);ellipsoid(origin,...p,.008*scale,.008*scale,.008*scale,bareHandColor,24,7,4);
 }
 segment([-.041,.049,.034],[-.008,.029,.053],.017,.013);
 segment([-.008,.029,.053],[.020,.023,.042],.013,.010);
}

 let stream=new Float32Array(65536),cursor=0;
 function V(p,n,c,u,v,m){if(cursor+12>stream.length){const a=new Float32Array(stream.length*2);a.set(stream);stream=a}stream.set([...p,...n,...c,u,v,m],cursor);cursor+=12}
 function quad(a,b,c,d,n,col,m=0,uv=[0,0,1,1]){let [u,v,U,W]=uv;V(a,n,col,u,v,m);V(b,n,col,U,v,m);V(c,n,col,U,W,m);V(a,n,col,u,v,m);V(c,n,col,U,W,m);V(d,n,col,u,W,m)}
function box(x,y,z,w,h,d,col,m=0,ang=0){let a=w/2,b=h/2,e=d/2,s=Math.sin(ang),c=Math.cos(ang),p=(X,Y,Z)=>[x+X*c+Z*s,y+Y,z-X*s+Z*c],n=(X,Y,Z)=>[X*c+Z*s,Y,-X*s+Z*c];quad(p(-a,-b,e),p(a,-b,e),p(a,b,e),p(-a,b,e),n(0,0,1),col,m);quad(p(a,-b,-e),p(-a,-b,-e),p(-a,b,-e),p(a,b,-e),n(0,0,-1),col,m);quad(p(a,-b,e),p(a,-b,-e),p(a,b,-e),p(a,b,e),n(1,0,0),col,m);quad(p(-a,-b,-e),p(-a,-b,e),p(-a,b,e),p(-a,b,-e),n(-1,0,0),col,m);quad(p(-a,b,e),p(a,b,e),p(a,b,-e),p(-a,b,-e),[0,1,0],col,m===1||m===3||m===8?0:m);quad(p(-a,-b,-e),p(a,-b,-e),p(a,-b,e),p(-a,-b,e),[0,-1,0],col,0)}
function tube(x,y,z,r1,r2,h,col,axis='y',sides=10,angle=0){let transform=(X,Y,Z)=>{let a,b,c;if(axis==='x'){a=Y;b=X;c=Z}else if(axis==='z'){a=X;b=Z;c=Y}else{a=X;b=Y;c=Z}return [x+a*Math.cos(angle)+c*Math.sin(angle),y+b,z-a*Math.sin(angle)+c*Math.cos(angle)]};for(let i=0;i<sides;i++){let a=i*2*Math.PI/sides,b=(i+1)*2*Math.PI/sides,na=(a+b)/2;let p=transform(r1*Math.cos(a),-h/2,r1*Math.sin(a)),q=transform(r1*Math.cos(b),-h/2,r1*Math.sin(b)),r=transform(r2*Math.cos(b),h/2,r2*Math.sin(b)),s=transform(r2*Math.cos(a),h/2,r2*Math.sin(a));let n=axis==='y'?[Math.cos(na+angle),0,Math.sin(na-angle)]:axis==='x'?[0,Math.cos(na),Math.sin(na)]:[Math.cos(na),Math.sin(na),0];quad(p,q,r,s,n,col);let bot=transform(0,-h/2,0),top=transform(0,h/2,0);V(bot,[0,-1,0],col,0,0,0);V(q,[0,-1,0],col,0,0,0);V(p,[0,-1,0],col,0,0,0);V(top,[0,1,0],col,0,0,0);V(s,[0,1,0],col,0,0,0);V(r,[0,1,0],col,0,0,0)}}
function sculpt(o,x,y,z,w,h,d,col,m=0,bevel=.20){
const c=Math.cos(o.a),s=Math.sin(o.a),transform=(X,Y,Z)=>[o.x+(x+X)*c+(z+Z)*s,y+Y,o.z-(x+X)*s+(z+Z)*c];let r=Math.min(w,d)*bevel;
const ring=(W,D,Y)=>[[-W/2+r,-D/2], [W/2-r,-D/2],[W/2,-D/2+r],[W/2,D/2-r],[W/2-r,D/2],[-W/2+r,D/2],[-W/2,D/2-r],[-W/2,-D/2+r]].map(([X,Z])=>transform(X,Y,Z));
let lo=ring(w*.96,d*.96,-h/2),mid=ring(w,d,-h*.15),hi=ring(w*.90,d*.88,h/2),top=transform(0,h/2,0),bot=transform(0,-h/2,0);
function surface(A,B,C,D){let u=B.map((v,i)=>v-A[i]),v=D.map((q,i)=>q-A[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;n=n.map(q=>q/l);quad(A,B,C,D,n,col,m)}
for(let i=0;i<8;i++){let j=(i+1)%8;surface(lo[i],mid[i],mid[j],lo[j]);surface(mid[i],hi[i],hi[j],mid[j]);V(top,[0,1,0],col,0,0,m);V(hi[j],[0,1,0],col,0,0,m);V(hi[i],[0,1,0],col,0,0,m);V(bot,[0,-1,0],col,0,0,m);V(lo[i],[0,-1,0],col,0,0,m);V(lo[j],[0,-1,0],col,0,0,m);}}
function meshTri(a,b,c,na,nb,nc,col,m){V(a,na,col,0,0,m);V(b,nb,col,1,0,m);V(c,nc,col,.5,1,m)}
function ellipsoid(o,x,y,z,rx,ry,rz,col,m=0,n=10,bands=6){const c=Math.cos(o.a),s=Math.sin(o.a);let rings=[];for(let i=0;i<=bands;i++){let phi=-Math.PI/2+Math.PI*i/bands,row=[];for(let j=0;j<=n;j++){let th=j*2*Math.PI/n,dx=Math.cos(phi)*Math.cos(th),dy=Math.sin(phi),dz=Math.cos(phi)*Math.sin(th),xx=x+rx*dx,zz=z+rz*dz,nn=[dx/rx,dy/ry,dz/rz],len=hypot(...nn)||1;nn=nn.map(q=>q/len);row.push([[o.x+xx*c+zz*s,y+ry*dy,o.z-xx*s+zz*c],[nn[0]*c+nn[2]*s,nn[1],-nn[0]*s+nn[2]*c]])}rings.push(row)}for(let i=0;i<bands;i++)for(let j=0;j<n;j++){let A=rings[i][j],B=rings[i][j+1],C=rings[i+1][j+1],D=rings[i+1][j];if(i>0)meshTri(A[0],B[0],C[0],A[1],B[1],C[1],col,m);if(i<bands-1)meshTri(A[0],C[0],D[0],A[1],C[1],D[1],col,m)}}
function jointSegment(o,A,B,ra,rb,col,m=0){let d=B.map((v,i)=>v-A[i]),len=hypot(...d)||1;d=d.map(v=>v/len);let ax=Math.abs(d[1])>.9?[1,0,0]:[0,1,0],u=[d[1]*ax[2]-d[2]*ax[1],d[2]*ax[0]-d[0]*ax[2],d[0]*ax[1]-d[1]*ax[0]],l=hypot(...u)||1;u=u.map(v=>v/l);let v=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]],c=Math.cos(o.a),s=Math.sin(o.a),R=p=>[p[0]*c+p[2]*s,p[1],-p[0]*s+p[2]*c],T=p=>{let q=R(p);return[o.x+q[0],q[1],o.z+q[2]]},N=t=>u.map((p,i)=>p*Math.cos(t)+v[i]*Math.sin(t)),P=(p,r,t)=>T(p.map((q,i)=>q+r*N(t)[i]));for(let j=0;j<8;j++){let a=j*Math.PI/4,b=(j+1)*Math.PI/4,na=R(N(a)),nb=R(N(b)),p=P(A,ra,a),q=P(A,ra,b),r=P(B,rb,b),t=P(B,rb,a);meshTri(p,q,r,na,nb,nb,col,m);meshTri(p,r,t,na,nb,na,col,m)}}

 function drawKarambit(run,motion,sleeve,hand){let t=clamp((elapsed-lastFire)/.38,0,1),swing=elapsed-lastFire>=0&&t<1?Math.sin(Math.PI*t):0,rot=.18+swing*.85*(1)+(0)*.55,cs=Math.cos(rot),sn=Math.sin(rot),bob=motion?Math.sin(elapsed*7)*.008:0,x=.34-.15*swing+.12*run,y=-.29+.08*swing-.72*run+bob,z=.68+.12*swing;let v={x:0,z:0,a:0};const bank=rot-.05;
 if(!drawPlayerHand(1,x,y,z,{bank:bank-Math.PI/2,turn:0,size:1.33,socket:true,wristNeutral:true,reach:[.21,-.24,-.32]})){sculpt(v,x+.04,y-.15,z-.16,.20,.23,.32,sleeve,10,.24);sculpt(v,x,y-.04,z-.05,.14,.15,.17,hand,10,.26);}// Rotate the mesh about the hand socket, keeping its origin off the wrist.
if(!karambitMesh&&stageFirstPersonMesh('blade',{x:x+.060*Math.cos(bank)-.235*Math.sin(bank),y:y+.060*Math.sin(bank)+.235*Math.cos(bank),z:z+.014,width:.27,height:.365,depth:.11,turn:-.24,bank:Math.PI+bank})){
 stageFirstPersonMesh('lily',{x,y,z,bank,socketSpace:true});
 const at=t=>[x-t*Math.sin(bank),y+t*Math.cos(bank),z];
 jointSegment(v,at(-.088),at(.088),.028,.031,color('1f282c'),10);
 for(let j=0;j<12;j++){
  const h=(j-6)*.014;
  jointSegment(v,at(h),at(h+.005),.031,.03,color(j===0||j===11?'9b7047':'364244'),10);
 }
 return;
}
if(karambitMesh){for(let i=0;i<karambitMesh.length;i+=12){let a=karambitMesh;V([x+cs*a[i]-sn*a[i+1],y+sn*a[i]+cs*a[i+1],z+a[i+2]],[cs*a[i+3]-sn*a[i+4],sn*a[i+3]+cs*a[i+4],a[i+5]],[a[i+6],a[i+7],a[i+8]],a[i+9],a[i+10],a[i+11]===17?9:10)}}else{let steel=color('7b898a'),grip=color('293334');for(let j=0;j<12;j++){let a=j*Math.PI/6,b=(j+1)*Math.PI/6;let A=[x+.055*Math.cos(a),y+.035+.055*Math.sin(a),z+.02],B=[x+.055*Math.cos(b),y+.035+.055*Math.sin(b),z+.02];jointSegment(v,A,B,.010,.010,grip,9);}sculpt(v,x+.03,y-.09,z+.025,.09,.20,.047,grip,10,.2);for(let j=0;j<8;j++){let a=j*.26,b=(j+1)*.26;let A=[x+.12-.12*Math.cos(a),y-.16-.12*Math.sin(a),z+.027],B=[x+.12-.12*Math.cos(b),y-.16-.12*Math.sin(b),z+.027];jointSegment(v,A,B,.029*(1-j/9),.029*(1-(j+1)/9),steel,9);}}}

 function cellPose(load){
 const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
 const hold=ease(load/.26)*ease((1-load)/.25);
 const travel=ease((load-.26)/.24)*ease((.75-load)/.25);
 return {hold,drop:.095*travel};
}
function drawPowerCell(o,x,y,z,drop){
 const floor=y-.11-drop;
 sculpt(o,x,floor+.057,z-.13,.044,.114,.069,color('283342'),9,.15);
 for(const side of [-1,1]){
  box(x+side*.022,floor+.054,z-.13,.003,.075,.045,color('a26428'),9);
  for(let j=0;j<5;j++)box(x+side*.024,floor+.023+.015*j,z-.13,.003,.008,.027,color('8bf2e2'),5);
 }
 sculpt(o,x,floor,z-.13,.064,.014,.104,color('202534'),9,.16);
 box(x,floor,z-.183,.029,.004,.003,color('72eedc'),5);
}
function inspectSidearm(x,y,z,t){
 // Orbit just the foreground camera around the handle. World aim stays fixed.
 const yaw=t*1.04,c=Math.cos(yaw),s=Math.sin(yaw);
 const px=lerp(x,.015,t),py=lerp(y,-.105,t),pz=lerp(z,.51,t);
 setCam(x-c*px-s*pz,y-py,z+s*px-c*pz,yaw,0,1);
}


 function stageFirstPersonMesh(which,pose){const m=models.get(which);if(!m)return false;queue.push({which,pose,model:m});return true}
 function drawPlayerHand(side,x,y,z,opts={}){const which=opts.open?'handOpen':'handGrip',model=models.get(which),h=humanHandPose(side,x,y,z,opts,model);if(!stageFirstPersonMesh(which,h.p))drawHandCompatibility(h,!!opts.open);drawConnectedForearm(h,side);return true}
 function program(fs){const p=gl.createProgram();for(const [type,source] of [[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,fs]]){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(p,s);gl.deleteShader(s)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const U={};for(const key of ['eye','right','up','forward','lens','time','viewModel','flash','wetness','daylight','wind','atlas','shadowTex','shadowOn','shadowStep','microTex','artProfile','assetTex','environmentOn','detailLevel','modelPlace','modelYaw','modelBank','modelStretch','modelBasis','modelBasisOn','sceneryTex'])U[key]=gl.getUniformLocation(p,key);return {p,U}}
 const normal=program(FS),close=program(closeFS);let active=normal;function use(pr){active=pr;gl.useProgram(pr.p);const u=pr.U;gl.uniform1i(u.atlas,0);gl.uniform1i(u.shadowTex,1);gl.uniform1i(u.microTex,2);gl.uniform1i(u.assetTex,3);gl.uniform1i(u.sceneryTex,4);gl.uniform1f(u.viewModel,1);gl.uniform1f(u.daylight,1);gl.uniform1f(u.wetness,0);gl.uniform1f(u.wind,0);gl.uniform1f(u.shadowOn,0);gl.uniform1f(u.shadowStep,1);gl.uniform1f(u.artProfile,0);gl.uniform1f(u.environmentOn,1);gl.uniform1f(u.detailLevel,0);gl.uniform1f(u.time,elapsed);gl.uniform1f(u.flash,flash*7);bindCamera();transform({})}
 function tex(data){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(data));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);return t}
 for(let i=0;i<5;i++){gl.activeTexture(gl.TEXTURE0+i);tex([255,255,255,255])}
 gl.activeTexture(gl.TEXTURE4);const white=tex([255,255,255,255]);
 function createMicroTexture(){let size=1024,data=new Uint8Array(size*size*4),v=39127;for(let y=0;y<size;y++)for(let x=0;x<size;x++){v=(Math.imul(v,1664525)+1013904223)>>>0;let i=(y*size+x)*4,q=(v>>>24),band=128+42*Math.sin(x*.071+y*.015)+28*Math.sin(y*.39);data[i]=q;data[i+1]=Math.max(0,Math.min(255,band));data[i+2]=128;data[i+3]=255;}gl.activeTexture(gl.TEXTURE2);let t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,size,size,0,gl.RGBA,gl.UNSIGNED_BYTE,data);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);let aniso=gl.getExtension('EXT_texture_filter_anisotropic');if(aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)||1));gl.activeTexture(gl.TEXTURE0);}

 createMicroTexture();
 async function sceneryImage(doc,id,source){
 const d=doc.g.images?.[id];if(!d)return null;
 let blob;const b=doc.g.bufferViews?.[d.bufferView];
 if(b&&b.buffer===0&&(b.byteOffset||0)+b.byteLength<=doc.len)blob=new Blob([new Uint8Array(doc.raw,doc.bin+(b.byteOffset||0),b.byteLength)],{type:d.mimeType||'image/png'});
 else if(source===cc+'fire_hydrant/fire_hydrant_4k.gltf'&&/^textures\/fire_hydrant(?:_aged)?_(?:diff|nor_gl|arm)_4k\.jpg$/.test(d.uri||'')){
  const r=await fetch(sceneRoot+cc+'fire_hydrant/'+d.uri);if(r.ok)blob=await r.blob();
 }
 else if(d.uri==='Textures/colormap.png'&&source.startsWith(cc)){
  const r=await fetch(sceneRoot+cc+d.uri);if(r.ok)blob=await r.blob();
 }
 if(!blob)return null;
 if(typeof createImageBitmap==='function')try{return await createImageBitmap(blob,{colorSpaceConversion:'none'})}catch{}
 const url=URL.createObjectURL(blob);
 try{return await new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=reject;image.src=url})}
 finally{URL.revokeObjectURL(url)}
}

 function buffer(a,ix){const vao=gl.createVertexArray(),vbo=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,a,ix?gl.STATIC_DRAW:gl.DYNAMIC_DRAW);for(let i=0;i<4;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,48,i*12)}let ibo=null;if(ix){ibo=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW)}return {vao,vbo,ibo,count:ix?ix.length:a.length/12}}
 const dynamic=buffer(new Float32Array(0),null),rawCache=new Map();
 async function load(which,it){assets[which]='loading';try{if(!rawCache.has(it.url))rawCache.set(it.url,fetch(sceneRoot+it.url).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.arrayBuffer()}).then(sceneryGLB));const doc=await rawCache.get(it.url),m=sceneryCPU(doc,false,it.url,it.onlyNode),maps=new Map();for(const id of new Set(m.parts.map(p=>p.map).filter(x=>x!==null))){const im=await sceneryImage(doc,id,it.url);if(!im)continue;gl.activeTexture(gl.TEXTURE4);const t=tex([255,255,255,255]);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);maps.set(id,t);im.close?.()}m.gpu=m.parts.map(p=>({...buffer(p.a,p.ix),texture:maps.get(p.map)||white}));m.parts=null;models.set(which,m);assets[which]={triangles:m.triangles,size:m.size}}catch(e){assets[which]='ERROR: '+e.message;console.warn('GUN original asset',which,e)}}
 const ready=Promise.all(Object.entries(files).map(([k,v])=>load(k,v)));
 let cam={x:0,y:0,z:0,yaw:0,pitch:0};
 function setCam(x,y,z,yaw,pitch){cam={x,y,z,yaw,pitch}}
 function bindCamera(){const {x,y,z,yaw,pitch}=cam,s=Math.sin(yaw),c=Math.cos(yaw),p=Math.sin(pitch),q=Math.cos(pitch),u=active.U;let f=1/Math.tan((mobile?68:72)*Math.PI/360);if(canvas.width<canvas.height)f*=canvas.width/canvas.height;gl.uniform3f(u.eye,x,y,z);gl.uniform3f(u.right,c,0,-s);gl.uniform3f(u.up,-s*p,q,-c*p);gl.uniform3f(u.forward,s*q,p,c*q);gl.uniform2f(u.lens,f*canvas.height/canvas.width,f)}
 function transform(p,m){const u=active.U,s=p.socketSpace?1:m?Math.min(p.width/m.size[0],p.height/m.size[1],p.depth/m.size[2]):1;gl.uniform4f(u.modelPlace,p.x||0,p.y||0,p.z||0,Number.isFinite(s)&&s>0?s:1);gl.uniform2f(u.modelYaw,Math.cos(p.turn||0),Math.sin(p.turn||0));gl.uniform2f(u.modelBank,Math.cos(p.bank||0),Math.sin(p.bank||0));gl.uniform3f(u.modelStretch,...(p.handFlip||[1,1,1]));gl.uniform1f(u.modelBasisOn,p.basis?1:0);if(p.basis)gl.uniformMatrix3fv(u.modelBasis,false,p.basis)}
 function draw(state){const w=parent.clientWidth||innerWidth,h=parent.clientHeight||innerHeight,dpr=Math.min(devicePixelRatio||1,2,Math.sqrt(3000000/(w*h)));if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);if(state.hidden)return;gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);elapsed=state.clock;lastFire=elapsed-state.attackAge;ammo=state.ammo;flash=state.attackAge<.09?.09-state.attackAge:0;cursor=0;queue.length=0;setCam(0,0,0,0,0);
 const motion=true,pace=state.move,run=0,sway=Math.sin(elapsed*7)*.014*pace,kick=Math.max(0,.14-(elapsed-lastFire))*.7,focus=state.focus,load=state.reloadAge?clamp(1-state.reloadAge/1.05,0,1):0,lower=state.reloadAge?Math.sin(load*Math.PI)*.115:0,breathe=Math.sin(elapsed*1.6)*.003;
 let x=lerp(.345,0,focus)+kick*(1-focus)*.18+sway*(1-focus),y=lerp(-.322,-.207,focus)+kick*.27+sway*(1-focus)-lower+breathe*(1-focus),z=lerp(.81,.65,focus)-kick;let gun=color('353d3e'),steel=color('596260'),grip=color('252c2d'),hand=bareHandColor,sleeve=color('586760'),dark=color('20292b'),metal=color('576566');
 if(state.weapon==='gun'){const v={x:0,z:0,a:0};const inspect=0;
const exchange=motion?Math.sin(load*Math.PI)**2:0;
const cell=cellPose(motion?load:0);
if(inspect>.001||exchange>.001)inspectSidearm(x,y-.114*exchange,z,inspect+.74*exchange);
const glbSidearm=stageFirstPersonMesh('sidearm',{
 x,y:y-.095,z:z+.026,width:.46,height:.26,depth:.10,turn:-Math.PI/2
 });if(!glbSidearm){sculpt(v,x,y,z,.20,.21,.54,gun,9,.13);sculpt(v,x,y+.095,z+.03,.215,.11,.62,steel,9,.15);sculpt(v,x,y-.02,z-.22,.22,.15,.16,gun,9,.14);for(let i=0;i<9;i++){let zz=z-.19+i*.045;box(x+.109,y+.105,zz,.008,.055,.014,color('293234'),9);box(x-.109,y+.105,zz,.008,.055,.014,color('293234'),9);}box(x+.113,y+.035,z+.04,.009,.022,.18,color('76817e'),9);box(x,y+.13,z+.32,.12,.10,.12,grip);box(x,y+.17,z-.18,.16,.065,.09,grip);box(x,y+.17,z+.29,.06,.06,.05,steel);box(x,y+.207,z+.29,.015,.012,.014,color('e5c59a'),5);box(x,y-.06,z+.17,.14,.07,.32,grip);tube(x,y+.04,z+.33,.049,.049,.08,dark,'z',10);box(x+.115,y+.092,z-.06,.025,.035,.13,metal);box(x,y-.18,z-.16,.13,.27,.17,grip);}if(glbSidearm&&stageFirstPersonMesh('halo',{x,y,z,socketSpace:true})){
  drawPowerCell(v,x,y,z,cell.drop);
  // The rear dial is readable in hip, inspection and aim poses.
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6,lit=i<ammo;
   const lamp=lit?(ammo<=3?'ff5c26':'65ffff'):'182b32';
   tube(x+.025*Math.sin(a),y+.091+.025*Math.cos(a),z-.235,.003,.003,.004,color(lamp),'z',8);
  }
 }else if(glbSidearm){
  // Bevelled rear plate, light-catching edges and an inset amber sight.
  sculpt(v,x,y+.103,z-.162,.065,.068,.016,color('1d2529'),9,.16);
  for(const k of [-1,1]){
   box(x+k*.023,y+.145,z-.159,.018,.027,.026,color('151c20'),9);
   box(x+k*.023,y+.149,z-.173,.006,.005,.003,color('b9dec7'),5);
   for(let i=0;i<8;i++)box(x+k*.023,y+.113,z-.133+i*.009,.006,.046,.004,color('17232b'),9);
  }
  box(x,y+.163,z+.196,.01,.018,.02,color('d19148'),5);
 }
 if(!drawPlayerHand(1,x-.009,y-.031,z-.126,{bank:-1.49,turn:-.10,size:1.5,socket:true,wristNeutral:true,armProfile:'sidearm',reach:[.21,-.22,-.34]})){box(x,y-.11,z-.25,.21,.19,.23,hand);sculpt(v,x+.09,y-.25,z-.38,.24,.25,.39,sleeve,10,.22);box(x+.09,y-.16,z-.27,.20,.025,.055,color('3e4b47'),10);}if(!drawPlayerHand(-1,x-.024-.012*cell.hold,y-.04-.079*cell.hold-cell.drop-.64*inspect,z-.14-.015*cell.hold,{bank:1.34,turn:.12,size:1.48,socket:true,wristNeutral:true,armProfile:'sidearm',reach:[-.25,-.22,-.34]})){sculpt(v,x-.15,y-.17,z-.04,.23,.17,.27,hand,10,.24);for(let j=0;j<4;j++)sculpt(v,x-.12+j*.037,y-.12,z+.08,.034,.063,.12,mix(bareHandColor,[.48,.37,.28],.20),10,.22);sculpt(v,x-.24,y-.30,z-.24,.23,.23,.36,sleeve,10,.22);}if(!glbSidearm)for(let i=0;i<6;i++)box(x+.11,y+.11,z-.21+i*.035,.012,.075,.012,grip);if(flash>.01&&run<.15){let f=clamp(flash/.09,0,1),z0=z+.39;for(let j=0;j<5;j++){let a=j*2*Math.PI/5,rr=.07*f,xx=x+Math.cos(a)*rr,yy=y+.1+Math.sin(a)*rr;let c=color(j%2?'f7d59c':'e9ab60');V([x,y+.1,z0+.04],[0,0,1],c,0,0,5);V([xx,yy,z0+.09],[0,0,1],c,1,0,5);V([x+Math.cos(a+.7)*rr*.32,y+.1+Math.sin(a+.7)*rr*.32,z0+.26*f],[0,0,1],c,.5,1,5);}}}else drawKarambit(run,motion,sleeve,hand);
 use(normal);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,white);gl.bindVertexArray(dynamic.vao);gl.bindBuffer(gl.ARRAY_BUFFER,dynamic.vbo);gl.bufferData(gl.ARRAY_BUFFER,stream.subarray(0,cursor),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,cursor/12);
 for(const q of queue){const pr=q.which==='halo'?close:normal;if(active!==pr)use(pr);transform(q.pose,q.model);gl.activeTexture(gl.TEXTURE4);for(const b of q.model.gpu){gl.bindTexture(gl.TEXTURE_2D,b.texture);gl.bindVertexArray(b.vao);gl.drawElements(gl.TRIANGLES,b.count,gl.UNSIGNED_INT,0)}}
 }
 return {canvas,assets,ready,draw};
}
