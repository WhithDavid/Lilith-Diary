// Offline assembly. Run with Node in this folder. Only sharp is required to prepare the local art.
const fs=require('fs'), sharp=require('sharp')
process.chdir(__dirname)
const read=f=>fs.readFileSync(f,'utf-8').replace(/^\uFEFF/,'')
const paths=['cup','bat','heart','dress','gift','book','coin','crown','cake']
const rects=[[5,36,406,364],[406,40,440,353],[849,49,391,352],[15,408,385,416],[410,420,421,402],[850,417,380,410],[12,847,374,391],[396,837,452,388],[863,834,367,400]]
async function pack(){
 const images={}
 for(const [i,name] of paths.entries()){
   const [left,top,width,height]=rects[i]
   const b=await sharp('icons.png').extract({left,top,width,height}).resize(272,272,{fit:'contain',background:'#00000000'}).webp({quality:95}).toBuffer()
   images[name]='data:image/webp;base64,'+b.toString('base64')
 }
 const voice={}
 const script=JSON.parse(read('lines.json'))
 for(const name of Object.keys(script)){
   const wav=fs.readFileSync('voices/'+name+'.wav')
   if(wav.length<300||wav.toString('ascii',8,12)!=='WAVE')throw Error('Bad voice file '+name)
   voice[name]=wav.toString('base64')
 }
 const model=require('node:zlib').gzipSync(fs.readFileSync('../Lilith-Camellia-II.glb'),{level:7}).toString('base64')
 const scripts=['../src/three.min.js','atelier.js','model.js','chapters.js','tea.js','prank.js','audio.js','main.js']
 const code=scripts.map(f=>'<script>\n'+read(f).replace(/<\/script/gi,'<\\/script')+'\n</script>').join('\n')
 let page=read('scene.html')
 .replace('/*STYLES*/',()=>['scene.css','panels.css','tea.css','prank.css','moon.css','chapters.css'].map(read).join('\n'))
 .replace('blood.webp',()=>'data:image/webp;base64,'+fs.readFileSync(fs.existsSync('blood.webp')?'blood.webp':'room.webp').toString('base64'))
 .replace('room.webp',()=>'data:image/webp;base64,'+fs.readFileSync('room.webp').toString('base64'))
 .replace('<!--LICENSE-->',()=>'<!--'+read('../src/LICENSE-three.txt')+'-->')
 .replace('<!--CODE-->',()=>'<script>window.dubbing='+JSON.stringify(voice)+';window.items='+JSON.stringify(images)+';window.lilithData="'+model+'";</script>'+code)
 fs.writeFileSync('../Lilith-Diary.html',page)
 console.log('Built',page.length)
}
pack()
