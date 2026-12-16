// Use the embedded legacy runtime for inference, check all new @ts-check code.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {execFileSync}=require('node:child_process');
const root=path.join(__dirname,'..');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'exodus-'));
try{
  const file=path.join(dir,'game.js');
  const source=fs.readFileSync(path.join(root,'index.html'),'utf8').split('<script>')[1].split('</script>')[0];
  fs.writeFileSync(file,source);
  const files=fs.readdirSync(root).filter(n=>n.endsWith('.js'));
  for(const f of [...files,file])execFileSync(process.execPath,['--check',f],{cwd:root,stdio:'inherit'});
  execFileSync(process.env.TSC||'tsc',['--allowJs','--noEmit','--target','es2022','--skipLibCheck',file,...files],{cwd:root,stdio:'inherit'});
  console.log('Checked inline script syntax and '+files.length+' JS modules');
}finally{fs.unlinkSync(path.join(dir,'game.js'));fs.rmdirSync(dir)}
