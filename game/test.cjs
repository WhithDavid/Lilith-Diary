const {chromium}=require('playwright'),assert=require('node:assert/strict')
const path=require('node:path'),url=require('node:url'),fs=require('node:fs')
;(async()=>{
 const args=process.argv.slice(2)
 const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
 try{
 const desktop={width:1360,height:820},phone={width:390,height:844}
 const p=await b.newPage({viewport:desktop})
 let errors=[]
 p.setDefaultTimeout(9600)
 p.on('console',m=>console.log(m.text().slice(0,380)))
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,350),e.stack.slice(0,380))})
 p.on('request',r=>{if(/^https?:/.test(r.url()))throw Error('Network '+r.url().slice(0,80))})
 await p.goto(url.pathToFileURL(path.resolve('../Lilith-Diary.html')).href,{timeout:45000})
 const wait=ms=>p.waitForTimeout(ms)
 fs.mkdirSync('checks',{recursive:true})
 const shot=async name=>{await p.screenshot({path:(['preview','mobile','tea','prank','ward'].includes(name)?'':'checks/')+name+'.png'});console.log('screen',name)}
 const click=s=>p.locator(s).first().click()
 const d=(name,i)=>click((name==='exit'?'#inside ':'')+'[data-do="'+name+'"]'+(i===undefined?'':'[data-i="'+i+'"]'))
 const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('lilith.mischief.v1')))
 const ready=async()=>{await p.waitForSelector('#boot',{state:'hidden',timeout:16000})}
 await ready().catch(async e=>{await shot('error');throw e})
 if(args.includes('visual')){
 await wait(600);await shot('preview')
 await p.setViewportSize(phone);await wait(850);await shot('mobile')
 await d('wardrobe');await d('tab',1);await d('try',2);await wait(800);await shot('mobileward');await d('close')
 await d('tea');await wait(780);await shot('mobiletea')
 await click('.tea-observe');await click('.tea-ask');await wait(550);await shot('mobileclue')
 await p.setViewportSize(desktop);await wait(850);await shot('tea');await click('.exit')
 await d('prank');await wait(600);await shot('intro')
 await p.setViewportSize(phone);await wait(800);await shot('mobileprank');await click('.exit')
 await p.setViewportSize(desktop);await d('wardrobe');await d('try',1);await wait(880);await shot('ward');await d('close')
 }
 if(args.includes('all')){
 await d('audio');await d('income');await d('claim');await d('income')
 assert.ok(await p.locator('[data-do=claim]').isDisabled());await d('close')
 const box=await p.locator('#doll').boundingBox()
 const poke=async (u,v)=>{await p.mouse.click(box.x+box.width*u,box.y+box.height*v);await wait(460)}
 await poke(.58,.34);await poke(.58,.34);await poke(.58,.34);assert.equal((await save()).grudge,3)
 await poke(.48,.18);assert.equal((await save()).grudge,0)
 await d('gift');await d('send',0);await d('chat');await d('diary');await d('read',2);await shot('page');await d('close')
 await d('wardrobe');await d('try',1);await d('buy'); await d('close')
 assert.equal((await save()).coins,12)
 await d('tea')
 await wait(650)
 for(let i=1;i<=5;i++){
  await click('.tea-observe');await click('.tea-ask')
  const [o,a,c]=await p.evaluate(()=>['.tea-observe','.tea-quote','.tea-ask'].map(s=>document.querySelector(s).textContent))
  const f=s=>['月亮','爱心','星星'].findIndex(t=>s.includes(t))
  const r=i<3?f(a):i===4?f(a)+f(c)-f(o):i===5&&o.includes('点')?f(a.includes('不')?c:a):3-f(a)-f(c)
  await click('[data-teacup="'+r+'"]');assert.ok(await p.locator('[data-teacup="'+r+'"].tea-found').count())
  await click('.tea-next')
 }
 console.log(await save());assert.equal((await save()).teaBest,5);await wait(440);await shot('result')
 await click('#inside [data-do=tea]');await click('.exit')
 await d('prank');await click('.prank-go');await click('.exit');await d('prank')
 await require('./prank-test.cjs')(p,shot)
 console.log('after trials',await save())
 await d('exit')
 await d('wardrobe');await d('tab',1);await d('try',2);await d('buy');await wait(660);await shot('ears')
 await d('tab',2);await d('try',1);await d('buy');await d('close')
 await d('help');const [download]=await Promise.all([p.waitForEvent('download'),d('export')]);const file=await download.path()
 const saved=await save()
 await d('close');await p.reload({timeout:30000});await ready();assert.deepEqual(await save(),saved)
 await wait(620);await shot('restored')
 await d('chat');await d('help');await p.setInputFiles('#readSave',file);await d('restore')
 assert.deepEqual(await save(),saved);assert.deepEqual(saved.wear,[1,2,1]);assert.equal(saved.prank,1)
 console.log('Checks passed')
 }
 if(args.includes('extra')){
 const mobile=async(width,height)=>{await p.setViewportSize({width,height});await wait(720)}
 await mobile(320,568)
 await d('income');await wait(350);await shot('daily');await d('stay');await d('income');assert.ok(await p.locator('[data-do=claim]').isDisabled());await d('close');assert.equal((await save()).hearts,6)
 await d('chat');await wait(450);await shot('tiny')
 await d('tea');await wait(680);await shot('tinytea')
 await mobile(812,375);await shot('widetea')
 await click('.tea-observe');await click('.tea-ask');await wait(420)
 for(let i=0;i<3;i++){
   const txt=await p.locator('.tea-quote').textContent()
   const f=s=>['月亮','爱心','星星'].findIndex(t=>s.includes(t))
   const n=(f(txt)+(i<2?1:0))%3
   await click('[data-teacup="'+n+'"]');assert.ok(await p.locator('[data-teacup="'+n+'"].tea-wrong').count())
   await click('.tea-next')
 }
 assert.equal((await save()).coins,40)
 await d('close');await wait(710);await shot('wide')
 await d('prank');await wait(670);await shot('wideprank')
 await click('.exit')
 await mobile(834,958);await shot('tablet')
 await d('help')
 const file=await save();file.hearts=100;file.coins=998;file.tea=file.prank=1;file.teaBest=file.prankBest=5;file.touches=file.gifts=1
 await p.setInputFiles('#readSave',{name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(file))})
 await d('restore');await d('wardrobe');await d('tab',1);await d('try',1);await d('buy')
 await d('tab',0);await d('try',4);await d('buy')
 await d('tab',2);await d('try',3);await d('buy')
 await d('close');await wait(870);await shot('tabletunlock')
 await d('diary');await wait(440);await shot('diary');assert.equal(await p.locator('#inside [data-do=read]:enabled').count(),9)
 await d('read',8);await d('close')
 await mobile(1440,860);await wait(310);await shot('crown')
 await d('help');await p.setInputFiles('#readSave',{name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{"invalid":true}')})
 await p.waitForFunction(()=>document.querySelector('#toast').textContent.includes('无法识别'));await d('close')
 await p.reload({timeout:30000});await ready()
 assert.deepEqual((await save()).wear,[4,1,3]);console.log('Compact layouts, losses, final chapter, accessories & invalid saves passed')
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(err=>{console.error(String(err).slice(0,700),err.stack?.slice(-400));process.exitCode=1})
