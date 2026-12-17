const {chromium}=require("playwright"),assert=require('node:assert/strict')
process.chdir(__dirname)
require('fs').mkdirSync('checks',{recursive:true})
const url=require('url').pathToFileURL(require('path').resolve('../Lilith-Diary.html')).href
;(async()=>{
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
try{
const p=await b.newPage({viewport:{width:1440,height:860}})
let errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack.slice(0,600))})
p.on('console',m=>{if(m.type()==='error') {console.log(m.text().slice(0,900));errors.push(m.text().slice(0,300))}})
p.on('request',r=>{if(r.url().startsWith('http'))errors.push('external')})
p.setDefaultTimeout(7000)
const ready=async()=>{await p.goto(url,{timeout:35000});await p.waitForSelector('#boot',{state:'hidden',timeout:12000})}
const wait=ms=>p.waitForTimeout(ms),snap=async(name,t=500)=>{await wait(t);await p.screenshot({path:'checks/'+name+'.png'});console.log(name)},size=async(width,height)=>{await p.setViewportSize({width,height});await wait(650)}
const click=s=>p.locator(s).first().click(),d=(id,i)=>click('[data-do="'+id+'"]'+(i!=null?'[data-i="'+i+'"]':'')),exit=()=>click('.exit'),go=()=>click('.prank-go'),next=()=>click('.prank-next')
const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('lilith.mischief.v1')))
const run=process.argv[2]
await ready()

if(run==='visual'){
 await snap('v3-home',960)
 await d('tale');await snap('v3-episode',780)
 await d('answer',0);await d('close')
 await d('wardrobe');await snap('v3-6',1030)
 for(let i=7;i<=12;i++){await d('try',i);await snap('v3-'+i,820)}
 await size(390,844);await snap('v3-phonefit')
 await d('try',8);await snap('v3-witch')
 await d('close');await snap('v3-mobile',850)
 await d('bond');await snap('v3-grow');await d('close')
 await d('diary');await snap('v3-pages');await d('close')
 await size(812,375);await snap('v3-wide')
 await size(320,568);await snap('v3-small')
}
if(run==='story'){
 await d('tale');await d('answer',1);await d('continue')
 assert.equal((await state()).path,'1')
 assert.equal(await p.locator('[data-do="answer"]').count(),0)
 await d('close');await d('wardrobe');await d('try',12)
 assert.equal(await p.isDisabled('[data-do="buy"]'),true)
 await d('close');await d('help')
 const restore=async data=>{
  await p.setInputFiles('#readSave',{name:'old.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
  await d('restore')
 }
 await restore({version:1,coins:120,hearts:65,tea:1,revenge:1,plays:8,wear:[1,0,0],own:['0-1'],read:[0],endlessBest:12})
 const reload=async()=>{await p.reload({timeout:35000});await p.waitForSelector('#boot',{state:'hidden',timeout:18000})}
 await reload()
 const old=await state()
 assert.equal(old.endlessBest,12);assert.equal(old.rapport,28);assert.equal(old.nights,1);assert.equal(old.wear[0],1)
 await d('audio');await d('help')
 for(const k of ['bgm','effects','voice'])await click('[data-key="'+k+'"]')
 await d('sample');await wait(420);await d('close')
 console.log('voice test',await p.evaluate(async()=>{
   const ac=new AudioContext();let secs=0
   for(const [id,b64] of Object.entries(window.dubbing)){
    const buf=await ac.decodeAudioData(Uint8Array.from(atob(b64),c=>c.charCodeAt(0)).buffer)
    if(!buf.getChannelData(0).some(v=>Math.abs(v)>.03))throw Error(id+' silent')
    secs+=buf.duration
   }
   await ac.close();return [Object.keys(window.dubbing).length,secs]
 }))
 await d('tale')
 for(const [j,path] of ['0000','1111','0101','0000'].entries()){
   if(j)await d('againStory')
   for(let i=0;i<4;i++){
    await d('answer',Number(path[i]))
    if(i===1&&!j){await reload();await d('tale')}else await d('continue')
   }
   const s=await state();console.log(s.path,s.finals,s.coins,s.hearts,s.rapport)
   assert.equal(s.path,path);assert.equal(s.stitched,15);assert.equal(s.finals,[1,3,7,7][j]);assert.equal(s.coins,120+Math.min(3,j+1)*20)
   assert.equal(s.hearts,77);assert.equal(s.rapport,44)
   if(j===2)await snap('v3-ending',800)
 }
 await d('angel');await d('buy');assert.equal((await state()).wear[0],12)
 await d('try',9);await d('buy');await d('try',12);await d('buy');await d('try',9);await d('buy')
 await d('close');await d('diary');await d('read',15);await reload()
 const s=await state()
 assert.equal(s.wear[0],9);assert.equal(s.coins,155);assert.equal(s.voice,1);assert.equal(s.bgm,0);assert.equal(s.effects,0)
 assert.ok(s.read.includes(15));assert.equal(s.finals,7);assert.equal(s.endlessBest,12)
 await p.evaluate(()=>localStorage.setItem('lilith.mischief.v1','bad'))
 await reload();await d('chat')
 assert.equal(await p.evaluate(()=>localStorage.getItem('lilith.mischief.v1')),'bad')
 await d('help');await restore(s);assert.deepEqual(await state(),s)
}
if(run==='growth'){
 const hit=async(v)=>{const r=await p.locator('#doll').boundingBox();await p.mouse.click(r.x+r.width*.5,r.y+r.height*v);await wait(430)}
 for(let i=0;i<4;i++)await hit(.36)
 let s=await state()
 assert.equal(s.imp,1);assert.equal(s.mood,17);assert.equal(s.tricks,70);assert.equal(s.invite,1)
 await hit(.18)
 s=await state();assert.equal(s.grudge,0);assert.equal(s.mood,23);assert.equal(s.tricks,65)
 await d('wardrobe');await d('try',7);await d('buy');await d('close')
 await d('income');await d('stay')
 s=await state();assert.equal(s.rapport,4);assert.equal(s.wear[0],7)
 await d('tale');await d('answer',0);await d('continue')
 await click('#inside [data-do="tea"]');await d('playtea',0)
 for(let j=0;j<3;j++){
   await p.evaluate(()=>{
     const line=document.querySelector('.testimony').textContent
     Array.from(document.querySelectorAll('.tea-cup')).find(b=>line.includes(b.textContent.trim())===/没糖|不在/.test(line)).click()
   })
   await click('.tea-next')
 }
 await click('#inside [data-do="tale"]')
 await d('answer',1);await d('continue');await d('answer',1);await d('continue')
 assert.equal((await state()).path,'011')
 assert.equal(await p.locator('#inside [data-do="revenge"]').count(),1)
 await d('close')
 console.log('feelings, daily reward, invitation, gate and loss to chapter 3 passed')
 const src=require('fs').readFileSync('prank.js','utf8')
 await p.addScriptTag({content:src.replace('const deck=boss?[11,12,13]:draw()','const deck=[13]')})
 const collisions=await p.evaluate(()=>{
   const out=[]
   document.body.dataset.mode='revenge'
   let time=0,cb,seed=544
   Object.defineProperty(performance,'now',{configurable:true,value:()=>time})
   window.requestAnimationFrame=f=>{cb=f;return 1}
   Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
   const stop=window.startPrank({root:document.querySelector('#activity'),boss:true,shield:true,say:()=>{},sound:id=>{if(['magic','miss'].includes(id))out.push(id)},finish:()=>{}})
   document.querySelector('.prank-go').click()
   for(let i=0;i<380;i++){time+=40;cb(time)}
   stop();return out
 })
 console.log(collisions);assert.equal(collisions[0],'magic');assert.equal(collisions.filter(x=>x==='magic').length,1);assert.ok(collisions.includes('miss'))
}
assert.deepEqual(errors,[]);console.log('OK')
} finally{await b.close()}
})().catch(e=>{console.error(String(e).slice(0,700),e.stack.slice(-360));process.exitCode=1})
