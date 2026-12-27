import * as T from 'three';
import {hash} from './tokyo-field.js?v=191';
import {glazingDepth} from './recessed-glazing.js?v=197';

// Each facade slot corresponds to a run of two, three or four window bays.
// One vertical repeat covers thirty-two storeys.
const TILE=256,LEVEL=32;
const facadeStyles=[
  {base:'#e4ddce',joint:'#bfb4a0',trim:'#f2eadd',glass:'#657373',bays:4,arch:true},
  {base:'#b69988',joint:'#836d62',trim:'#d2c2ac',glass:'#5a6162',bays:3,brick:true},
  {base:'#abb4b4',joint:'#727e82',trim:'#bac1bf',glass:'#7d929c',bays:3,office:true},
  {base:'#ded6c9',joint:'#b4a79d',trim:'#eee5d7',glass:'#6d7777',bays:3,balcony:true},
  {base:'#879ba6',joint:'#626f76',trim:'#a5afaf',glass:'#8da9b1',bays:4,office:true},
  {base:'#ccc5b8',joint:'#a9a296',trim:'#dfd7c4',glass:'#647473',bays:3},
  {base:'#d9d6c8',joint:'#a9a89f',trim:'#ede9df',glass:'#798d8f',bays:3,balcony:true},
  {base:'#cfcbc0',joint:'#92918a',trim:'#dcd8cb',glass:'#687d86',bays:4}
];
const paris=['CAFÉ','FLEURS','PÂTISSERIE','LIBRAIRIE','MODE','BISTROT','HÔTEL','THÉ'];
const signs={
  tainan:['府城','古早味','擔仔麵','老茶行','豆花','布莊','棺材板','虱目魚粥'],
  kaohsiung:['港都','海產粥','旗津','冰品','鹽埕茶室','帆船','船舶五金','書店'],
  chongqing:['山城','老火锅','小面','茶馆','江景','码头','老街','磁器铺'],
  miami:['OCEAN','CAFÉ','SURF','SOUTH','HELADOS','BEACH','FLORIDA','HOTEL'],
  london:['BAKERY','THE PUB','BOOKS','TEA ROOM','COFFEE','RECORDS','GALLERY','FISH & CHIPS'],
  capetown:['KOFFIE','MARKET','BAKERY','VARS VIS','CRAFTS','ROOIBOS','CAFÉ','SURF'],
  lasvegas:['NEON','DINER','TICKETS','LOUNGE','GRILL','SHOWS','HOTEL','ARCADE'],
  macau:['葡式餅家','茶餐廳','手信','PASTELARIA','咖啡室','茶樓','LIVRARIA','花店'],
  etoile:paris,pyramid:paris,
  colosseum:['CAFFÈ','FORNO','TRATTORIA','GELATO','ROMA','LIBRI','VINO','PASTA'],
  forbidden:['茶楼','京华','文房','老字号','书局','糕点','瓷器','茶庄'],
  newyork:['PIZZA','DELI','BAGELS','COFFEE','NEWS','DINER','BOOKS','MARKET'],
  detroit:['GARAGE','RECORDS','DETROIT','DINER','PARTS','CYCLES','BAKERY','MOTORS'],
  shanghai:['上海糕团','弄堂茶馆','南京东路','老字号','海派书局','咖啡','便民商店','花店'],
  nanjing:['长江路书店','金陵茶社','老城南','鸭血粉丝','钟山茶铺','社区商店','金陵糕团','修表']
};

function context(w,h){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  return canvas.getContext('2d');
}
function texture(ctx,repeat=false){
  const map=new T.CanvasTexture(ctx.canvas);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  if(repeat)map.wrapT=T.RepeatWrapping;
  return map;
}
function glazedShape(ctx,x,y,w,h,arched){
  ctx.beginPath();
  if(arched){
    const r=w*.5;
    ctx.moveTo(x,y+h);ctx.lineTo(x,y+r);
    ctx.arc(x+r,y+r,r,Math.PI,0);ctx.lineTo(x+w,y+h);ctx.closePath();
  }else ctx.rect(x,y,w,h);
}
function drawStorefront(ctx,depth,n,labels,brick){
  const base=n*TILE;
  ctx.save();ctx.translate(base,0);
  ctx.fillStyle=brick?'#99887b':'#b4aca0';ctx.fillRect(0,0,TILE,TILE);
  ctx.fillStyle='#66665e';ctx.fillRect(0,217,TILE,39);
  for(let k=0;k<6;k++){
    ctx.fillStyle=k%2?'#a8a398':'#9c988e';
    ctx.fillRect(k*45,0,2,TILE);
  }
  for(let unit=0;unit<2;unit++){
    const x=unit*128+6,w=116;
    const signY=36+unit*3;
    ctx.fillStyle='#414641';ctx.fillRect(x,114,w,109);
    depth.fillStyle='#505050';depth.fillRect(base+x,114,w,109);
    depth.fillStyle='#f0f0f0';depth.fillRect(base+x+7,121,w-14,94);
    ctx.fillStyle='#b5b0a2';ctx.fillRect(x-2,114,4,109);ctx.fillRect(x+w-2,114,4,109);
    ctx.fillStyle='#706d63';ctx.fillRect(x+2,218,w-3,5);
    const panes=ctx.createLinearGradient(x,113,x+w,221);
    panes.addColorStop(0,'#8b9d9c');panes.addColorStop(.4,'#495a5e');panes.addColorStop(1,'#322e29');
    ctx.fillStyle=panes;ctx.fillRect(x+7,121,w-14,94);
    for(let i=0;i<6;i++){
      const a=x+17+16*i;
      ctx.fillStyle='#b2a6826b';ctx.fillRect(a,177+i%3*5,8,14);
      ctx.fillStyle='#303b38';ctx.fillRect(a-6,119,2,101);
    }
    ctx.fillStyle='#bfc7b6a4';ctx.fillRect(x+7,126,w-14,3);
    ctx.fillStyle=['#764940','#626952','#414d53','#99754f','#666d58','#74625b','#50656a','#625359'][(n+unit)%8];
    ctx.fillRect(x,signY,w,47);
    ctx.strokeStyle='#ddd0a3';ctx.lineWidth=1.3;ctx.strokeRect(x+2,signY+2,w-4,43);
    ctx.fillStyle='#e8e1cf';ctx.font='600 22px "Noto Sans CJK SC",sans-serif';ctx.textAlign='center';
    ctx.fillText(labels[(n+unit*3)%8],x+w*.5,signY+31,w-9);
    // Awnings, recessed glazing, and a door handle at street height.
    ctx.fillStyle='#2c3636a1';ctx.fillRect(x,106,w,12);
    ctx.fillStyle=unit%2?'#c0af8e':'#8a9780';ctx.fillRect(x,94,w,13);
    for(let i=0;i<10;i+=2){ctx.fillStyle='#adae93a9';ctx.fillRect(x+i*11.6,94,11.6,13)}
    ctx.fillStyle='#e4d3ad';ctx.fillRect(x+w*.67,179,2,13);
  }
  ctx.restore();
}

// Timber screens and painted beams occupy one complete storey on the
// smaller palace courtyards. Recesses also drive the parallax glass shader.
function palacePanel(walls,depth,offset){
  const h=walls.canvas.height;
  walls.fillStyle='#9f3827';walls.fillRect(0,0,TILE,h);
  depth.fillStyle='#000';depth.fillRect(offset,0,TILE,h);
  for(let y=0;y<h;y+=LEVEL){
    for(const [start,width,tone] of [[0,4,'#234942'],[4,1,'#d59f52'],[5,2,'#2b4a5e'],[28,4,'#c7b999']]){
      walls.fillStyle=tone;walls.fillRect(0,y+start,TILE,width);
    }
    for(let x=0;x<TILE;x+=64){
      walls.fillStyle='#60201e';walls.fillRect(x+5,y+7,54,21);
      walls.fillStyle='#c0974e';walls.fillRect(x+8,y+8,48,10);
      walls.fillStyle='#362a29';walls.fillRect(x+9,y+9,46,8);
      depth.fillStyle='#aaa';depth.fillRect(offset+x+9,y+9,46,8);
      walls.fillStyle='#b65d38';
      for(let k=12;k<56;k+=4)walls.fillRect(x+k,y+9,1,8);
      for(let k=0;k<4;k++)walls.fillRect(x+9+12*k,y+19,10,7);
      walls.fillStyle='#ffdb85';walls.fillRect(x+29,y+1,6,1.5);
    }
  }
}
export function paintCityFacades(course){
  const walls=context(TILE*8,LEVEL*32),shops=context(TILE*8,TILE);
  const recess=glazingDepth(TILE*8,LEVEL*32,true),shopRecess=glazingDepth(TILE*8,TILE);
  const glow=context(TILE*8,LEVEL*32);
  glow.fillStyle='#000';glow.fillRect(0,0,glow.canvas.width,glow.canvas.height);
  for(const [style,preset] of facadeStyles.entries()){
    const offset=style*TILE;
    const panel=TILE/preset.bays;
    walls.save();walls.translate(offset,0);
    walls.fillStyle=preset.base;walls.fillRect(0,0,TILE,walls.canvas.height);
    if(preset.brick||preset.arch){
      const stride=preset.arch?8:4,brick=preset.arch?22:9;
      for(let row=0;row<walls.canvas.height;row+=stride){
        walls.fillStyle=preset.joint;walls.fillRect(0,row,TILE,.65);
        for(let b=-1;b<=TILE/brick;b++){
          const x=b*brick+(row/stride%2)*brick*.5,s=hash(row*1847+b*521,style*2397);
          walls.fillRect(x,row,.7,stride);
          walls.fillStyle=s>.5?'#eee0cc2c':'#483e3224';walls.fillRect(x+.8,row+.55,brick-.9,stride-.7);
          walls.fillStyle=preset.joint;
        }
      }
    }
    for(let floor=0;floor<32;floor++){
      const y=floor*LEVEL;
      const stained=hash(37*style+4,18647+floor*9781);
      walls.fillStyle=preset.office?'#69797f':'#776d582e';walls.fillRect(0,y,TILE,preset.office?3.5:1.1);
      if(floor%4===0&&!preset.office&&!preset.brick){
        walls.fillStyle=preset.trim;walls.fillRect(0,y+1,TILE,1.4);
      }
      for(let bay=0;bay<preset.bays;bay++){
        const seed=hash(6127+floor*782+bay*1397,style*27037+bay*4213);
        const w=panel*(preset.office?.72:preset.arch?.46:style===6?.67:.57);
        const x=bay*panel+(panel-w)/2,r=y+(preset.office?5.6:5.3),h=preset.office?20.8:21.5;
        const arched=preset.arch&&(floor%4!==2);
        if(preset.arch||preset.brick){
          glazedShape(walls,x-2.4,r-1.8,w+4.8,h+3.2,arched);
          walls.fillStyle=preset.trim;walls.fill();
          if(arched){
            const cx=x+w*.5;
            walls.fillStyle='#b29d83';
            walls.fillRect(cx-1.45,r-2.85,2.9,3.6);
          }
        }
        glazedShape(walls,x-.85,r-.62,w+1.7,h+1.18,arched);
        walls.fillStyle=preset.office?preset.trim:'#554f4790';walls.fill();
        glazedShape(recess.ctx,offset+x,r,w,h,arched);
        recess.ctx.fillStyle='#686868';recess.ctx.fill();
        glazedShape(recess.ctx,offset+x+1.7,r+1.7,w-3.4,h-3.4,arched);
        recess.ctx.fillStyle='#ededed';recess.ctx.fill();
        glazedShape(walls,x,r,w,h,arched);
        const frame=walls.createLinearGradient(x,r,x+w*.55,r+h);
        frame.addColorStop(0,seed>.7?'#a0b0b2':preset.glass);
        frame.addColorStop(.58,preset.office?'#506575':'#485454');
        frame.addColorStop(1,seed<.3?'#777268':'#323b3b');
        walls.fillStyle=frame;walls.fill();
        walls.save();walls.clip();
        if(seed<.42){
          walls.fillStyle=seed<.21?'#cec5b1a3':'#b2c4b765';
          walls.fillRect(x,r+2,w*(.33+.75*seed),h-3);
          if(seed<.25){
            walls.fillStyle='#4b535675';
            for(let i=4;i<h;i+=2)walls.fillRect(x,r+i,w,1);
          }
        }else if(preset.office){
          walls.fillStyle='#cad8d526';
          const d=w*(.18+.31*seed);
          walls.beginPath();walls.moveTo(x+d,r);walls.lineTo(x+d+w*.17,r);
          walls.lineTo(x+w*.11,r+h);walls.lineTo(x,r+h);walls.fill();
        }
        walls.fillStyle=preset.arch?'#645e52':'#313f41';
        walls.fillRect(x+w*.49,r,.95,h);
        walls.fillRect(x,r+h*.49,w,.74);
        if(style===7)walls.fillRect(x+w*.74,r,.79,h);
        walls.restore();
        walls.fillStyle='#242b2b69';walls.fillRect(x+1,r+h*.20,w-2,1.25);
        if(!preset.office){
          walls.fillStyle='#4d483e43';walls.fillRect(x-2,r+h+.35,w+4,1.6);
          walls.fillStyle=preset.trim;walls.fillRect(x-2,r+h-.7,w+4,1.0);
        }
        if(preset.balcony&&seed>.29){
          const a=bay*panel+4,w0=panel-8,b=r+h-6;
          walls.fillStyle='#433e3794';walls.fillRect(a,b+6,w0,2.9);
          walls.fillStyle='#a39e90';walls.fillRect(a,b-2,w0,8.3);
          walls.fillStyle='#d4cbbc';walls.fillRect(a,b-2,w0,1.25);
          recess.ctx.fillStyle='#000';recess.ctx.fillRect(offset+a,b-2,w0,8.3);
          if(seed>.65){
            walls.fillStyle='#d9d1bf';walls.fillRect(a+w0-8,b-8,7.3,4.8);
            walls.fillStyle='#757a73';walls.fillRect(a+w0-7,b-7,4.8,3.2);
          }
        }
        if(seed>.88||preset.office&&stained>.82){
          glow.fillStyle=seed>.91?'#ffd8a0':'#96a6a3';
          glazedShape(glow,offset+x+.75,r+.7,w-1.5,h-1.5,arched);glow.fill();
          glow.fillStyle='#281a17';glow.fillRect(offset+x+w*.49,r,.97,h);
        }
      }
    }
    // Meter-scale colour flecks so the masonry has variation between bays.
    for(let n=0;n<2200;n++){
      const x=hash(n*921,style*379+3)*TILE,y=hash(n*493+3,style*891+153)*1024;
      walls.fillStyle=n%2?'#1c252219':'#fff7d229';walls.fillRect(x,y,1.1,1.0);
    }
    if(course.id==='forbidden'&&style===7)palacePanel(walls,recess.ctx,offset);
    walls.restore();
    drawStorefront(shops,shopRecess.ctx,style,signs[course.id],preset.brick);
  }
  return {tex:texture(walls,true),emission:texture(glow,true),shops:texture(shops),depth:recess.map,shopDepth:shopRecess.map};
}
