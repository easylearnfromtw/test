// @ts-check
// Original folklore variants, built from articulated local-space surfaces.
// Y is absolute, X/Z are local to the creature's facing direction.
'use strict';
class Apparitions {
  constructor(){
    this.ink=color('191822');this.clay=color('943c32');this.bone=color('d1ba95');
    this.gold=color('cea058');this.mint=color('91bab5');this.iris=color('ffc650');
    this.glow=color('fc6221');this.stone=color('515960');this.silk=color('502336');
  }
  shroud(o,bands,cloth,n=16){
    const c=Math.cos(o.a),s=Math.sin(o.a);
    const point=(i,j)=>{
      const [y,w,d,offset]=bands[i];
      const a=j*Math.PI*2/n;
      const fold=1+.061*Math.cos(a*8+elapsed*1.6+o.phase);
      const u=Math.sin(a)*w*fold,v=Math.cos(a)*d*fold+offset;
      return [o.x+u*c+v*s,y+(i===0?.075*Math.sin(j*7.1+elapsed*2):0),o.z-u*s+v*c];
    };
    for(let i=0;i<bands.length-1;i++)for(let j=0;j<n;j++){
      const a=(j+.5)*Math.PI*2/n+o.a;
      quad(point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j),[Math.sin(a),.17,Math.cos(a)],cloth,33);
    }
  }
  // Short rig helpers share a distance-based tessellation setting.
  rig(o,d){
    const fine=d<16&&renderTier!==2;
    const seg=(a,b,r,t,c,m=0)=>jointSegment(o,a,b,r,t,c,m);
    const egg=(x,y,z,u,v,w,c,m=0)=>ellipsoid(o,x,y,z,u,v,w,c,m,fine?12:7,fine?7:4);
    const part=(x,y,z,u,v,w,c,m=0)=>worldPart(o,x,y,z,u,v,w,c,m);
    const cap=(x,y,z,u,v,h,c,m=0)=>{
      const cs=Math.cos(o.a),sn=Math.sin(o.a);
      tube(o.x+x*cs+z*sn,y,o.z-x*sn+z*cs,u,v,h,c,'y',fine?16:9);
    };
    const light=(x,y,z,r)=>{
      const sway=Math.sin(2.3*elapsed+x*5.7)*r*.57;
      seg([x,y+r*3,z],[x+sway,y+r,z],.013,.014,this.gold);
      x+=sway;
      egg(x,y,z,r,1.33*r,r,this.glow,5);
      for(const side of [-1,1]){
        cap(x,y+side*1.11*r,z,.87*r,.87*r,r*.3,this.ink);
        part(x+side*r*.62,y,z+r*.71,.015,2.41*r,.018,this.ink);
      }
      seg([x,y-r,z],[x+sway,y-r*3.25,z],.025,.049,this.clay);
    };
    return {fine,seg,egg,part,cap,light};
  }
  wanderer(e,d){
    const {fine,seg,egg,part,cap,light}=this.rig(e,d);
    const charm=e.type==='jiangshi',shrine=e.type==='shrine',rabbit=e.type==='lantern';
    const hop=Math.max(0,Math.sin(e.gait*1.34));
    const y=(rabbit?2.21:1.88)+hop*(charm?.32:.061);
    const cloth=charm?color('212739'):rabbit?color('3c3030'):shrine?this.silk:this.clay;
    const skin=charm?this.mint:this.bone;
    const head=shrine?.45:.08;
    this.shroud(e,[[y-1.56,.45,.39,-.08],[y-.94,.343,.28,0],[y-.62,.265,.21,0],
      [y-.31,.396,.216,0],[y-.19,.24,.18,0]],cloth,fine?24:12);
    for(const s of [-1,1]){
      const kick=Math.sin(e.gait)*s*(charm?.02:.15);
      const foot=[s*.136,y-1.76+Math.abs(kick),kick];
      seg([s*.153,y-1.42,0],foot,.1,.062,this.ink);
      egg(...foot,.106,.065,.17,this.ink);
      if(rabbit)seg(foot,[s*.19,.04,kick+.14],.044,.012,this.gold);
      if(fine){
        for(let i=0;i<3;i++){
          const t=i*.125;
          seg([s*(.09+t),y-.93,.251],[s*(.07+t*1.3),y-1.48,.31],.018,.013,i===1?this.clay:this.gold);
        }
        seg([s*.278,y-.672,.014],[0,y-.82,.31],.045,.048,this.gold,9);
      }
      const elbow=[s*.46,y-.56,charm?.48:.087];
      const hand=[s*.44,y-(charm?.41:rabbit?.45:.88),charm?.93:.36+kick];
      seg([s*.29,y-.31,0],elbow,.172,.149,cloth);
      seg(elbow,hand,.143,.215,cloth);
      seg(hand,[hand[0],hand[1]-.017,hand[2]+.052],.218,.216,this.gold,9);
      egg(hand[0],hand[1],hand[2]+.09,.072,.079,.116,skin);
      if(fine)for(let k=-1;k<=1;k++)
        seg([hand[0]+k*.04,hand[1],hand[2]+.14],[hand[0]+k*.045,hand[1]-.085,hand[2]+.227],.023,.009,skin);
      egg(s*.07,y+.024,head+.18,.034,.025,.024,this.iris,5);
      if(fine)for(let k=0;k<12;k++){
        const t=k/12;
        egg(s*(.21-.2*t),y-.21-.56*t,.208+.077*Math.sin(t*2),.025,.024,.026,this.gold,9);
      }
    }
    egg(0,y,head,.175,.243,.186,skin);
    if(fine){
      egg(0,y-.035,head+.172,.035,.058,.041,skin);
      part(0,y-.114,head+.156,.12,.016,.03,this.ink);
      for(const s of [-1,1]){
        seg([s*.032,y+.077,head+.17],[s*.134,y+.096,head+.13],.025,.011,this.ink);
        for(let k=0;k<4;k++)seg([s*(.101+k*.021),y+.12,.04],[s*(.19+k*.013),y-.38,.09+k*.028],.043,.003,this.ink);
      }
    }
    cap(0,y-.226,0,.22,.19,.09,this.gold);
    if(charm){
      cap(0,y+.17,head,.23,.34,.149,this.ink);
      cap(0,y+.261,head,.34,.06,.118,this.clay);
      cap(0,y+.215,head,.35,.35,.027,this.gold);
      egg(0,y+.351,head,.057,.062,.057,this.gold,9);
      part(0,y-.064,.29,.11,.49,.018,this.iris);
      for(let i=-3;i<4;i++)part(0,y-.06+.056*i,.301,i%2?.066:.026,.021,.006,this.clay);
      part(0,y-.414,.242,.25,.25,.01,this.gold);
      part(0,y-.414,.25,.214,.214,.01,this.ink);
      egg(0,y-.42,.269,.072,.062,.022,this.mint);
    }else if(shrine){
      seg([0,y-.54,0],[0,y,.46],.198,.117,this.bone);
      part(0,y+.11,-.14,.95,.91,.51,this.ink);
      part(0,y+.12,.13,.58,.68,.044,this.clay);
      cap(0,y+.65,-.15,.86,.12,.28,this.clay);
      cap(0,y+.86,-.15,.061,.011,.24,this.gold);
      for(const s of [-1,1]){
        part(.413*s,y+.1,.15,.052,.86,.068,this.gold);
        light(s*.64,y+.09,-.04,.149);
        seg([s*.33,y+.41,-.1],[s*.93,y+.71,-.16],.078,.01,this.ink);
      }
      seg([-.58,.04,.43],[-.59,y+.3,.43],.038,.052,this.gold);
      egg(-.59,y+.29,.43,.133,.17,.135,this.ink);
      part(0,y-.36,.639,.191,.43,.033,this.gold);
    }else if(rabbit){
      for(const s of [-1,1]){
        seg([s*.074,y+.13,.153],[s*.152,y+.66,.083],.065,.046,this.bone);
        seg([s*.074,y+.17,.22],[s*.152,y+.64,.14],.033,.019,this.clay);
        for(let j=0;j<4;j++)egg(s*(.23+j*.041),y-.31-j*.08,-.049,.16,.2,.157,this.bone);
      }
      seg([-.946,y+.38,-.02],[.89,y-.59,.46],.035,.029,this.gold);
      for(let k=0;k<3;k++)light(-.926+.173*k,y-.07-.39*k,.12,.14);
      light(.82,y-1.06,.46,.153);
    }else{
      cap(0,y+.251,.04,.616,.096,.313,cloth);
      cap(0,y+.12,.04,.625,.622,.034,this.gold);
      egg(0,y-.32,-.49,.56,.83,.49,this.silk);
      for(let k=0;k<7;k++){
        const a=k*1.047;
        const x=.51*Math.sin(a),v=y+.13+.48*Math.cos(a);
        egg(x,v,-.352,.154,.193,.183,k%2?this.bone:this.stone);
        for(const s of [-1,1])egg(x+s*.059,v+.04,-.19,.035,.04,.04,this.ink);
      }
      for(const s of [-1,1])cap(.434*s,y-1.24,.36,.099,.136,.203,this.gold);
    }
  }
  lizard(e,d){
    const {seg,egg}=this.rig(e,d),green=color('57743b'),s=sNum(e.gait);
    egg(0,1.19,0,.34,.47,.239,green);
    egg(0,1.25,.139,.277,.356,.143,this.bone);
    egg(0,1.824,.074,.231,.189,.287,green);
    egg(0,1.782,.267,.191,.1,.24,green);
    egg(0,1.705,.27,.185,.071,.222,this.bone);
    seg([0,1.55,0],[0,1.76,.074],.152,.15,green);
    for(const k of [-1,1]){
      egg(k*.176,1.84,.226,.046,.047,.052,this.iris,5);
      const elbow=[k*.49,1.09,s*k*.227],knee=[k*.21,.53,-s*k*.26];
      seg([k*.24,1.5,0],elbow,.147,.094,green);
      seg(elbow,[k*.37,.81,.1+s*k*.29],.126,.069,green);
      seg([k*.12,.93,0],knee,.181,.11,green);
      seg(knee,[k*.21,.097,0],.109,.067,green);
      egg(k*.215,.084,.097,.106,.069,.162,green);
    }
    let p=[0,1,0];
    for(let j=1;j<=12;j++){
      const t=j/12,q=[.5*Math.sin(4*t+elapsed*2)*t,.93-.75*Math.sin(t*2),-t*2.07];
      seg(p,q,.162*(1-t)+.02,.162*(1-t)+.01,green);p=q;
    }
    function sNum(t){return Math.sin(t)}
  }
  giant(o,kind){
    const {seg,egg}=this.rig(o,42),y=14.1+Math.sin(elapsed*.77)*.26,cables=kind==='wire';
    const hue=cables?this.ink:kind==='horse'?color('273938'):this.stone;
    egg(0,y,0,3.4,4.3,2.6,hue,31);
    egg(0,y+3.41,1.57,1.94,2.5,2.57,hue,31);
    egg(0,y+2.78,3.61,1.27,1.97,.812,this.ink);
    for(const k of [-1,1]){
      egg(k*.882,y+4.36,3.74,.43,.18,.32,this.glow,5);
      const elbow=[k*6.43,y+(cables?-4:2.1),1.45];
      const palm=[k*6.8,cables?3.51:12.33,4.26];
      seg([k*1.54,y+2.3,0],elbow,1.96,.92,hue,31);
      seg(elbow,palm,1.23,.62,hue,31);
      for(let j=0;j<4;j++)seg(palm,[k*(6.54+j*.33),palm[1]-2+Math.sin(elapsed+j)*.43,5.04],.195,.034,this.bone);
      const knee=[k*3.75,7.2,Math.sin(elapsed*.67)*1.1*k];
      seg([k*1.8,12.5,0],knee,2.2,1.19,hue,31);
      seg(knee,[k*4.5,.13,-1.2],1.43,.61,hue,31);
      if(kind==='devourer'){
        for(let j=0;j<5;j++){
          seg([k*(.1+j*.23),y+4.1,4],[k*(.03+j*.203),y+3.24,4.56],.2,.008,this.bone);
          seg([k*(.14+j*.23),y+1.55,4.05],[k*(.08+j*.19),y+2.44,4.51],.2,.011,this.bone);
          seg([k*1.2,y+4,0],[k*(j+1),y+8-j*.81,-.57],.62,.039,hue,31);
        }
      }else for(let j=0;j<12;j++){
        let p=[k*(.9+j*.47),y+3.2-j*.13,2.69];
        for(let n=1;n<=6;n++){
          const v=n/6,q=[k*(.9+j*.47+Math.sin(5*v+elapsed+j)*v*1.4),p[1]-1.37-(j%5)*.35,2.66+Math.cos(7*v+elapsed+j)*v];
          seg(p,q,.152*(1-v)+.03,.142*(1-v)+.02,this.ink);p=q;
        }
      }
    }
    if(kind==='horse'){
      egg(0,y+1.57,4.39,1.41,1.81,1.43,hue,31);
      for(const k of [-1,1])egg(k*.55,y+1.3,5.61,.23,.3,.18,this.ink);
    }
  }
  river(o){
    const {egg,seg}=this.rig(o,22),y=-1.66+Math.sin(elapsed*.62)*.34;
    const pearl=color('c0bcc7');
    egg(0,y,0,3.68,4.62,3.52,this.bone);
    egg(0,y+2.12,-.51,4.19,3.46,4.18,pearl);
    egg(0,y+1.42,3.51,.37,.61,.46,this.bone);
    for(const k of [-1,1]){
      egg(k*1.27,y+1.95,3.04,.79,.196,.34,this.ink);
      egg(k*1.29,y+1.91,3.33,.204,.13,.12,this.mint,5);
      for(let j=0;j<18;j++){
        let p=[k*(.12+j*.192),y+4.9,1.41];
        for(let n=1;n<=7;n++){
          const t=n/7,q=[k*(.12+j*.192+Math.sin(t*3.46)*1.47+t*j*.181+t*t*(1.86+Math.cos(j*6.1+elapsed*.37))),
            y+4.9-t*5.83,1.41+Math.sin(t*2.37)*2.77+t*Math.sin(elapsed+j)*.57];
          seg(p,q,.592-t*.48,.548-t*.47,pearl,9);p=q;
        }
      }
    }
  }
  grin(b){
    const {part,egg}=this.rig(b,7);
    const y=2.04+.116*Math.sin(elapsed*1.3),z=-b.d*.5+.55;
    part(0,y,z,1.88,2.68,.42,this.ink);
    egg(0,y,z+.21,.76,1.04,.49,this.bone);
    egg(0,y-.22,z+.62,.58,.342,.16,this.ink);
    for(let i=-4;i<=4;i++)for(const s of [-1,1])
      egg(i*.116,y-.29+i*i*.01+s*.088,z+.782-i*i*.006,.063,.109,.059,this.bone);
    for(const k of [-1,1])egg(k*.29,y+.34,z+.666,.123,.089,.038,this.ink);
    for(let j=0;j<5;j++){
      part(-.92,-.1+j*.27,z+1.23-j*.15,1.13,.28,.73,metal);
      part(-.92,.05+j*.27,z+1.23-j*.15,1.14,.04,.75,this.bone);
    }
  }
}
