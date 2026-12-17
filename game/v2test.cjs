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
 await snap('v2-home',730)
 await d('tea');await snap('v2-menu');await d('playtea',4);await wait(900);await click('.tea-ask');await snap('v2-tea');await click('.tea-observe');await snap('v2-zoom',740)
 await size(390,844);await snap('v2-mobtea');await exit();await snap('v2-mobhome',1050)
 await d('revenge');await d('blood');await snap('v2-intro',1850);await go();await snap('v2-mirror',320)
 await exit();await size(1440,860);await d('revenge');await d('blood');await snap('v2-night',1850);await go();await snap('v2-court',430)
 await exit();await d('wardrobe');await d('tab',0);await d('try',5);await snap('v2-dress',940)
 await d('close');await d('sky');await d('setsky',1);await snap('v2-sun',850)
 await d('prank');await d('five');await snap('v2-prank',850);await go();await wait(320);await exit()
 await size(320,568);await snap('v2-tiny');await d('tea');await d('playtea',3);await click('.tea-observe');await click('.tea-ask');await snap('v2-tinytea',1100)
 await size(812,375);await snap('v2-widetea');await exit();await snap('v2-wide',900)
}
if(run==='play'){
 const legacy={version:1,coins:90,hearts:19,wear:[1,0,1],read:[1],own:['0-1','2-1'],tea:1}
 await d('help')
 await p.setInputFiles('#readSave',{name:'v1.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(legacy))})
 await d('restore')
 assert.deepEqual((await state()).wear,legacy.wear)
 await d('audio')
 const v=await p.locator('#doll').boundingBox()
 for(let i=0;i<3;i++){await p.mouse.click(v.x+v.width*.58,v.y+v.height*.34);await wait(490)}
 assert.equal((await state()).invite,1)
 await p.mouse.click(v.x+v.width*.5,v.y+v.height*.2)
 await d('tea');await d('playtea',3);await wait(650)
 for(let r=0;r<5;r++){
  await p.evaluate(()=>{
   const $=s=>document.querySelector(s)
   $('.tea-dispute').click();$('.tea-ask').click();$('.tea-observe').click()
   const yes=$('.tea-rule').textContent.slice(0,2)
   const q=Array.from(document.querySelectorAll('.testimony')).map(b=>[b.textContent,b.querySelector('b').textContent===yes])
   const winners=Array.from(document.querySelectorAll('.tea-cup')).filter(b=>q.every(([line,truth])=>(line.includes(b.textContent.trim())!==/没糖|不在/.test(line))===truth))
   if(winners.length!==1)throw Error(JSON.stringify(q))
   $('.tea-probe').click();winners[0].click();winners[0].click()
   if(!winners[0].classList.contains('tea-found'))throw Error('clue incorrect')
  })
  await click('.tea-next')
 }
 assert.equal((await state()).teaBest,5);await click('#inside [data-do=exit]')
 await d('revenge');await d('blood');await wait(950)
 await go()
 const mirrors=()=>p.locator('.mirror img').evaluateAll(all=>all.map(el=>el.src.length+el.src.slice(290,350)))
 const orig=await mirrors()
 await p.waitForSelector('.mirror:enabled')
 const after=await mirrors()
 const change=orig.findIndex((x,i)=>x!==after[i])
 assert.ok(change>=0)
 await p.locator('.mirror').nth(change).click()
 assert.equal(await p.locator('.prank-panel').getAttribute('data-step'),'win')
 await next();await go();await snap('v2-contract',350)
 for(let i=0;i<4;i++){
  const val=await p.locator('.prank-rule').textContent()
  let pos='←↑↓→'.indexOf(val.match(/[←↑↓→]/)[0])
  await p.locator('.dirkeys button').nth(val.includes('反向')?3-pos:pos).click()
  await wait(230)
 }
 await next()
 await p.evaluate(()=>{
  // Observe the actual sprites painted on each frame and steer via the arrow keys.
  const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage
  let bats=[]
  proto.drawImage=function(im,x,y,w,h,...rest){
   const result=draw.call(this,im,x,y,w,h,...rest)
   if(!this.canvas.classList.contains('shower'))return result
   if(im.src===window.items.bat)bats.push([x,y])
   if(im.src===window.items.heart){
    const col=this.canvas.clientWidth/9
    const lane=x=>Math.floor((x+w/2)/col)
    const danger=bats.filter(p=>Math.abs(p[1]-y)<h*.96).map(p=>lane(p[0]));bats=[]
    const here=lane(x)
    if(danger.includes(here)){
     const goal=Array.from({length:9},(_,i)=>i).filter(i=>!danger.includes(i)).sort((a,b)=>Math.abs(a-here)-Math.abs(b-here))[0]
     queueMicrotask(()=>{for(let k=0;k<Math.abs(goal-here);k++)document.dispatchEvent(new KeyboardEvent('keydown',{key:goal<here?'ArrowLeft':'ArrowRight'}))})
    }
   }
   return result
  }
 })
 await go();await snap('v2-dodge',2600)
 await p.waitForSelector('.prank-next',{timeout:20000})
 console.log('Moon',await p.locator('.prank-rule').textContent())
 await next();await snap('v2-clear',480);assert.equal((await state()).revenge,1)
 await d('close');await d('sky');await d('setsky',7);await d('wardrobe');await d('tab',0);await d('try',5);await d('buy')
 await d('tab',1);await d('try',2);await d('buy');await d('close')
 await ready();await snap('v2-blood',1050)
 assert.deepEqual((await state()).wear,[5,2,1])
 await d('diary');await d('read',9);await d('close')
 await d('prank');await d('endless');await go();await wait(320);await exit()
 await wait(500);assert.equal((await state()).revenge,1)
 console.log('Import, victory, prizes, replay state passed')
}
if(run==='rounds'){
 const qs=p.locator('#activity')
 const source=require('fs').readFileSync('prank.js','utf8')
 await p.addScriptTag({content:source.replace("const deck=boss?[11,12,13]:draw()","const deck=window.sequence||draw()")})
 await p.evaluate(()=>{
  const request=window.requestAnimationFrame
  let time=1000,frame=0,callbacks=new Map()
  Object.defineProperty(performance,'now',{configurable:true,value:()=>time})
  window.requestAnimationFrame=f=>{if(f.name==='render')return request.call(window,f);callbacks.set(++frame,f);return frame}
  const cancel=window.cancelAnimationFrame
  window.cancelAnimationFrame=id=>callbacks.delete(id)||cancel.call(window,id)
  window.step=delta=>{time+=delta;const next=[...callbacks.values()];callbacks.clear();next.forEach(f=>f(time))}
  const body=document.body
  body.dataset.mode='prank'
  document.querySelector('#heading').textContent='恶作剧挑战'
  window.playRound=(s,endless=false)=>{
    window.dispose?.()
    window.sequence=s
    window.result=null
    window.dispose=window.startPrank({root:document.querySelector('#activity'),endless,say:t=>document.querySelector('#speech').textContent=t,sound:()=>{},photos:()=>['heart','cup','crown','dress'].map(k=>window.items[k]),finish:r=>window.result=r})
  }
 })
 for(const i of [0,1,2,3,4,5,6,7,8,9,10,14,15,16,17]){
  await p.evaluate(i=>{playRound([i]);document.querySelector('.prank-go').click()},i)
  if([5,15,16,17].includes(i))await snap('v2-sample'+i,340)
  let outcome=await p.evaluate(i=>{
   const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s))
   const cards=()=>all('.prank-card'),kind=el=>el.querySelector('use')?.getAttribute('href')
   const tap=s=>$(s).click()
   if(i===0){step(3600);tap('.prank-ring')}
   if(i===1){
    const pos=cards().findIndex(b=>kind(b)==='#prank-icon-heart')
    for(let j=0;j<56;j++)step(100)
    const x=cards()[pos].style.left;step(100)
    cards().find(el=>el.style.left===x).click()
   }
   if(i===2)for(let j=0;j<2;j++){step(220);cards().find(b=>kind(b)===kind($('.prank-rule'))).click()}
   if(i===3){
    const seq=[]
    for(let j=0;j<3;j++){step(j?925:420);seq.push($('.prank-lit'));step(0)}
    step(1200);seq.forEach(b=>b.click())
   }
   if(i===4){step(3300);cards().find(b=>kind(b)==='#prank-icon-both').click()}
   if(i===5){for(let j=0;j<110&&$('.sweet');j++){step(100);if($('.prank-rule').textContent.includes('转身'))tap('.sweet')}}
   if(i===6){const photos=all('.mirror img');photos.find(img=>photos.filter(z=>z.src===img.src).length===1).click()}
   if(i===7){const before=all('.mirror img');step(3400);all('.mirror img').find((z,j)=>z.src!==before[j].src).click()}
   if(i===8)for(let j=0;j<3;j++){step(250);all('.dirkeys button')[3-'←↑↓→'.indexOf($('.arrow').textContent)].click()}
   if(i===9){for(let j=0;j<3;j++){step(j?1420:0);cards().find(b=>kind(b)==='#prank-icon-bat').click()}}
   if(i===10){for(let j=0;j<102;j++){step(100);if($('.prank-next'))break}}
   if(i===14)for(let j=0;j<3;j++){step(j?1480:0);tap('.chase img')}
   if(i===15){for(let j=0;j<5;j++){step(j?1710:855);tap('.prank-beat')}step(900)}
   if(i===16)for(let j=0;j<2;j++){step(380);all('.peep img').find(z=>z.src===window.items.heart).click()}
   if(i===17)for(let j=0;j<3;j++){step(290);cards().find(z=>kind(z)==='#prank-icon-star').click()}
   return [$('.prank-title').textContent,$('.prank-panel').dataset.step,$('.prank-rule').textContent]
  },i)
  console.log(i,outcome[0],outcome[1])
  assert.ok(i===10?['win','loss'].includes(outcome[1]):outcome[1]==='win',outcome.join(' '))
 }
 const stats=await p.evaluate(()=>{
  const tap=s=>document.querySelector(s).click()
  playRound([0,1,3,5,4])
  for(let i=0;i<5;i++){tap('.prank-go');step(40000);tap('.prank-next')}
  const losses=result
  playRound([0,1,2,3,4],true)
  for(let i=0;i<2;i++){tap('.prank-go');step(40000);tap('.prank-next')}
  const endless=result
  playRound([0,1,2,3,4],true)
  tap('.prank-go');step(3600);tap('.prank-ring');tap('.prank-bank')
  const claim=result
  dispose();step(1e5)
  return [losses,endless,claim]
 })
 assert.deepEqual(stats.map(r=>[r.score,r.total]),[[0,5],[0,2],[1,1]])
 console.log('timed losses and endless rewards OK')
}
if(run==='save'){
 await d('income');await d('stay');await d('gift');await d('send',0)
 await d('sky');await d('setsky',5);await wait(1050)
 await d('tea');await d('playtea',0)
 for(let j=0;j<3;j++){
  await p.evaluate(()=>{
    const line=document.querySelector('.testimony').textContent
    const wrong=Array.from(document.querySelectorAll('.tea-cup')).find(b=>line.includes(b.textContent.trim())===/没糖|不在/.test(line))
    wrong.click()
  })
  await click('.tea-next')
 }
 await d('retry');await exit()
 await d('prank');await d('five');await go();await wait(350);await exit()
 await d('prank');await d('endless');await go();await p.waitForSelector('.prank-next',{timeout:14500})
 await click('.prank-bank');await click('#inside [data-do=exit]')
 const old=await state()
 assert.equal(old.plays,2)
 assert.equal(old.cakes,1)
 assert.equal(old.sky,5)
 await d('help')
 const [file]=await Promise.all([p.waitForEvent('download'),d('export')])
 await d('close');await d('chat')
 await d('help');await p.setInputFiles('#readSave',await file.path());await d('restore')
 assert.deepEqual(await state(),old)
 await ready();assert.deepEqual(await state(),old)
 console.log('Loss, exit, retry, bank, import, export & reload OK')
}
assert.deepEqual(errors,[]);console.log('OK')
} finally{await b.close()}
})().catch(e=>{console.error(String(e).slice(0,700),e.stack.slice(-360));process.exitCode=1})
