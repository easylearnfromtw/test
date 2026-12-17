// Draw each packed GLB in an isolated viewport with the actual game shader.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:960,height:630}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   const raf=requestAnimationFrame.bind(window);
   window.requestAnimationFrame=f=>f.name==='frame'?0:raf(f);
  });
  await page.goto(process.env.EXODUS_ORIGIN||'http://127.0.0.1:3000');
  const report=await page.evaluate(async()=>{
   const assets=(await (await fetch('./assets/taipei/models.json')).json()).assets.slice(4).filter(m=>m.file!=='brass_pan_01.glb'); // pan uses grip-browser
   const props=[];
   for(const {file} of assets){
    const url='taipei/'+file;
    sceneryInflight++;await sceneryLoad({url});
    const m=sceneryModels.get(url);
    if(!m?.gpu||!m.textures.size)throw new Error(file+' did not load');
    props.push({file,url,size:m.size,triangles:m.triangles});
   }
   for(const element of document.body.children)if(element!==canvas)element.style.display='none';
   canvas.width=960;canvas.height=630;gl.useProgram(pr);
   gl.clearColor(.12,.16,.19,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.enable(gl.DEPTH_TEST);
   setCam(0,.52,0,0,-.18,1);
   gl.uniform2f(U.lens,camera.f*2/canvas.height*210/320,camera.f*2/canvas.height);
   props.forEach((prop,i)=>{
    const left=i%3*320,bottom=(2-Math.floor(i/3))*210;
    gl.viewport(left,bottom,320,210);
    const h=prop.size[1]/Math.max(...prop.size);
    if(!sceneryDrawModel({url:prop.url,x:0,y:.23-.5*h,z:1.45,turn:.55,width:1,height:1,depth:1}))throw new Error(prop.file);
    const px=new Uint8Array(320*210*4);
    gl.readPixels(left,bottom,320,210,gl.RGBA,gl.UNSIGNED_BYTE,px);
    let pixels=0;
    for(let j=0;j<px.length;j+=4)if(Math.abs(px[j]-31)+Math.abs(px[j+1]-41)+Math.abs(px[j+2]-48)>8)pixels++;
    prop.pixels=pixels;
   });
   return {props,error:gl.getError()};
  });
  console.log(report.props.map(p=>[p.file,p.pixels]));
  assert.equal(report.error,0);assert.deepEqual(errors,[]);
  for(const p of report.props)assert(p.pixels>350,p.file);
  if(process.env.SHOTS){
   fs.writeFileSync(process.env.SHOTS+'/props.json',JSON.stringify(report.props));
   await page.screenshot({path:process.env.SHOTS+'/props.png'});
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
