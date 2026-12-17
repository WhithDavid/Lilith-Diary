const fs=require("fs"),read=f=>fs.readFileSync('src/'+f,'utf8')
fs.writeFileSync('Lilith.html',read('viewer.html').replace('/*THREE*/',()=>read('three.min.js')).replace('/*ASSET*/',()=>fs.readFileSync('Lilith.glb').toString('base64')).replace('/*COPY*/',()=>read('LICENSE-three.txt')))
for(const ext of ['html','glb'])for(const tag of ['Camellia-II'])fs.copyFileSync('Lilith.'+ext,'Lilith-'+tag+'.'+ext)
