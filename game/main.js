(async () => {
'use strict';
const $=s=>document.querySelector(s), mode=()=>document.body.dataset.mode,
      img=(key,cls='')=>`<img class="${cls}" src="${window.items[key]}" alt="">`,
      money=(v,k='coin')=>`<span class="balance">${img(k)} ${v}</span>`,
      btn=(doit,name,other=false,disabled=false)=>`<button class="${other?'linebtn':'pill'}" data-do="${doit}" ${disabled?'disabled':''}>${name}</button>`,
      pick=arr=>arr[Math.floor(Math.random()*arr.length)],
      canvas=$('#doll'),veil=$('#veil'),inside=$('#inside'),music=window.musicBox();
document.querySelectorAll('[data-img]').forEach(i=>i.src=window.items[i.dataset.img]);
let actor;
try{actor=await window.makeLilith(canvas,window.lilithData); window.lilithData=null}
catch(err){$('#boot small').textContent='3D 房间加载失败，请启用浏览器硬件加速，使用新版 Chrome 或 Edge 重新打开。';console.error(err);return}
$('#dust').innerHTML=Array.from({length:40},(_,i)=>`<i class="${i<8?'pet':''}" style="left:${Math.random()*100}%;animation-delay:-${Math.random()*22}s;animation-duration:${10+Math.random()*12}s;width:${(i<8?7:1)+Math.random()*3}px"></i>`).join('');
$('#actor').insertAdjacentHTML('beforebegin','<div id="garland"></div>');
let sound=false,panel='',noticeTimer,cleanup,roundId=0,finished=false,staged=null,tab=0,preview=0,backFocus,last=Date.now(),previousGift='';
function toast(t){const el=$('#toast');el.hidden=false;el.textContent=t;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el.hidden=true,2550)}
function burst(k,n,x=innerWidth*.56,y=innerHeight*.42){
 const el=document.createElement('b');
 el.innerHTML=img(k)+' +'+n;
 el.style.left=Math.min(innerWidth-88,x)+'px';el.style.top=Math.max(95,y-18)+'px';
 $('#float').append(el);setTimeout(()=>el.remove(),1600);
}
const shop=[
 [['黑莓奶霜',0,'#42273e'],['红丝绒',25,'#ac2447'],['蓝蝶梦',50,'#5390c8'],['紫水晶',75,'#ab75ce'],['蜂蜜月光',100,'#ffcd72']],
 [['原装发带',0,'#372433'],['夜之王冠',0,'#f0c575'],['小猫耳',35,'#915371'],['星月发夹',55,'#c3b3fc']],
 [['玫瑰暮色',0,'#a04466'],['紫藤星夜',40,'#724999'],['绯红心愿',65,'#b44b42'],['蓝月之约',85,'#5969a7']]
];
const key='lilith.mischief.v1',today=()=>{const d=new Date();return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')};
const fresh=()=>({version:1,coins:30,hearts:0,tea:0,prank:0,teaBest:0,prankBest:0,plays:0,gifts:0,grudge:0,touches:0,chats:0,day:'',dailyPath:0,read:[],own:[],wear:[0,0,0]});
function parse(json){
 const p=JSON.parse(json),o=fresh();
 if(!p||p.version!==1||!Number.isSafeInteger(p.hearts)||!Number.isSafeInteger(p.coins)||!['wear','own','read'].every(k=>Array.isArray(p[k])))throw Error('格式不符');
 for(const k of Object.keys(o))if(k!=='version'&&typeof o[k]==='number'&&Number.isSafeInteger(p[k]))o[k]=Math.max(0,Math.min(k.endsWith('Best')?5:999999,p[k]));
 o.day=typeof p.day==='string'&&/^\d{4}-\d\d?-\d\d?$/.test(p.day)?p.day:'';
 o.read=[...new Set(p.read.filter(v=>Number.isInteger(v)&&v>=0&&v<10))];
 shop.forEach((group,i)=>group.forEach((_,j)=>{
   const id=i+'-'+j;
   if(j&&p.own.includes(id)&&id!=='1-1')o.own.push(id);
   if(p.wear[i]===j&&(o.own.includes(id)||(id==='1-1'&&o.hearts>=60)))o.wear[i]=j;
 }));
 return o;
}
let state=fresh(),storageOK=true;
try{const raw=localStorage.getItem(key);if(raw)state=parse(raw)}catch{storageOK=false}
const levels=[[0,'初次见面'],[5,'茶会常客'],[15,'捣蛋搭档'],[30,'秘密好友'],[60,'月夜共犯'],[100,'唯一的挚友']];
const level=()=>levels.reduce((a,t,i)=>state.hearts>=t[0]?i:a,0);
const stories=[
 ['空白的第一页',()=>true,'','今天，窗边的椅子自己动了一下。\n我说，坐吧，来都来了。\n其实那把椅子是我拉开的。我从下午就开始等了。'],
 ['缎带松了',()=>state.touches>0,'和莉莉丝触碰互动一次','她们都说，人偶的头发不会乱。\n真奇怪，今天被碰到的那一小缕一直翘着。\n先不梳了。明天也许还会有人替我整理。'],
 ['礼物盒里的回音',()=>state.gifts>0,'送她一份礼物','缎带，包装纸，小小的蝴蝶结，我一样都没扔。\n我把今天的笑声也藏进了盒子。下次房间太安静的时候，打开听听。'],
 ['第六颗糖',()=>state.tea>0,'赢得一次午夜茶会','今天输掉了茶会。\n碟子里还有一颗糖，是我偷偷多放的。要是有人问，就说那是给赢家的。\n要是没人问，就留到下一次见面。'],
 ['没响的铃',()=>state.prank>0,'通过一次恶作剧挑战','所有机关都被识破了，连假装认输也没用。\n最后一幕结束时，我手里还攥着一只小铃铛。可是看见那个人笑，我就忘了摇。'],
 ['两张请柬',()=>state.hearts>=15,'好感达到 15','写坏了两张请柬。\n第一张太郑重，第二张太像命令。想了很久，还是把门留了一道缝。\n反正，那个人已经知道路了。'],
 ['默契的证据',()=>state.tea>0&&state.prank>0&&state.hearts>=30,'好感达到 30 并赢过两种游戏','今天我们换了座位。我坐在客人的椅子上，假装第一次来这里。\n原来从那边看，镜子里能照见我藏糖的手。\n……坏蛋，一直都知道呀。'],
 ['月夜加冕',()=>state.hearts>=60,'好感达到 60','把小王冠擦得亮亮的，宣布一条新规矩。\n从今晚开始，午夜茶会永远为我的共犯留一席。\n印章嘛，就用一颗草莓糖。'],
 ['明天见',()=>state.hearts>=100,'好感达到 100','我终于知道，为什么每次散场时都舍不得吹熄蜡烛。\n昨晚，那个人回头说了句「明天见」。\n今晚，蜡烛可以安心睡觉啦。']
];
function sync(){
 $('#gold').textContent=state.coins;$('#gold').parentElement.classList.toggle('daily',state.day!==today());$('#hearts').textContent=state.hearts;
 $('#unread').hidden=!stories.some((s,i)=>s[1]()&&!state.read.includes(i));
 try{localStorage.setItem(key,JSON.stringify(state));storageOK=true}catch{storageOK=false}
}
function earn(c,h){
 const old=level();state.coins+=c;state.hearts+=h;sync();
 if(level()>old)toast('好感提升 · '+levels[level()][1]+(old<4&&level()>=4?'　已解锁夜之王冠':''));
}
function dress(t=state.wear){
 actor.style(t[0]);actor.accessory(t[1]);$('#stage').dataset.decor=t[2];
 $('#garland').innerHTML=t[2]?[7,13,20,26,74,80,87,93].map((x,i)=>`<i style="--x:${x}%;--len:${[16,22,13,19,17,12,21,15][i]}%;animation-delay:-${i*.82}s"><b>${['','✧','♡','☾'][t[2]]}</b></i>`).join(''):'';
}
function speak(text,face=0,motion='nod',look=0){last=Date.now();$(mode()==='home'?'#words':'#speech').textContent=text;actor.react(face,motion,look)}
function open(id,title,html){
 if(veil.hidden)backFocus=document.activeElement;
 panel=id;veil.hidden=false;$('#panelTitle').textContent=title;
 const shopOpen=id==='wardrobe';
 veil.classList.toggle('shop',shopOpen);document.body.classList.toggle('shopping',shopOpen);
 for(const el of $('#stage').children)if(el!==veil&&el.id!=='toast')el.inert=true;
 actor.pause(!shopOpen);inside.innerHTML=html;inside.scrollTop=0;
 if(!veil.contains(document.activeElement))$('.close').focus({preventScroll:true});
}
function close(){
 if(veil.hidden)return;
 if(panel==='wardrobe')dress();
 panel='';veil.hidden=true;document.body.classList.remove('shopping');
 for(const el of $('#stage').children)el.inert=false;
 actor.pause(false);last=Date.now();inside.innerHTML='';
 if(backFocus?.isConnected)backFocus.focus({preventScroll:true});
 if(finished)home();
}
const owned=(i,j)=>!j||(i===1&&j===1?state.hearts>=60:state.own.includes(i+'-'+j));
function wardrobe(){
 const [name,cost]=shop[tab][preview],have=owned(tab,preview),wearing=state.wear[tab]===preview,lock=tab===1&&preview===1&&!have;
 const display=state.wear.slice();display[tab]=preview;dress(display);actor.react(1,'lean');
 open('wardrobe','莉莉丝的衣橱',`<div class="tabs">${['裙装','头饰','房间'].map((t,i)=>`<button class="${tab===i?'selected':''}" data-do="tab" data-i="${i}">${t}</button>`).join('')}</div>
 <div class="grid">${shop[tab].map(([label,price,color],i)=>`<button class="choice ${i===preview?'active':''}" data-do="try" data-i="${i}"><i style="--color:${color}"></i><b>${label}</b><small>${state.wear[tab]===i?'使用中':owned(tab,i)?'已拥有':!price?'好感 60':price+' 金币'}</small></button>`).join('')}</div>
 <div class="flex">${money(state.coins)}${btn('buy',wearing?'使用中':have?'使用'+name:lock?'好感 60 解锁':state.coins<cost?'还差 '+(cost-state.coins)+' 金币':'花 '+cost+' 金币使用',false,wearing||lock||!have&&state.coins<cost)}</div>`);
}
const gifts=[
 ['cake','草莓小蛋糕',8,3,'草莓给你一半。就一半哦！'],
 ['heart','粉晶心坠',15,6,'像不像我的眼睛？亮晶晶的。'],
 ['gift','神秘礼盒',25,11,'是我偷偷许过的愿望！你怎么知道的？']
];
function gift(){open('gift','挑一份礼物',`<div class="center">${money(state.coins)}</div>${gifts.map(([k,n,c,h],i)=>`<button class="row" data-do="send" data-i="${i}" ${state.coins<c?'disabled':''}>${img(k)}<span><b>${n}</b><small>好感 +${h}</small></span><em>${c} 金币</em></button>`).join('')}<p class="small center">轻点即可送出。参加茶会和挑战可以获得金币。</p>`)}
function diary(){open('diary','秘密日记',`<div class="center">已收集 ${stories.filter(s=>s[1]()).length} / ${stories.length} 页</div>`+stories.map(([name,yes,how],i)=>`<button class="row" data-do="read" data-i="${i}" ${yes()?'':'disabled'}><strong>0${i+1}</strong><span><b>${name}</b>${yes()?'':'<small>'+how+'</small>'}</span><em>${yes()?state.read.includes(i)?'重读 ›':'新篇 ›':'未解锁'}</em></button>`).join(''))}
function bond(){
 const lv=level(),next=levels[lv+1],mood=state.grudge>=3?'闹别扭':state.grudge?'有点警惕':previousGift?'心满意足':lv>=4?'很依赖你':lv>=2?'心情很好':'好奇';
 open('bond','好感与成长',`<div class="center">${img(lv>=4?'crown':'heart','symbol')}<strong>Lv. ${lv+1}　${levels[lv][1]}</strong> · ${mood}<progress aria-label="等级进度" value="${next?state.hearts-levels[lv][0]:1}" max="${next?next[0]-levels[lv][0]:1}"></progress>
 <p>好感 ${state.hearts}　${next?'距「'+next[1]+'」还差 '+(next[0]-state.hearts):'已到最高等级'}</p></div>
 <div class="row">${img('cup')}<span><b>午夜茶会</b><small>获胜 ${state.tea} 次</small></span><em>最佳 ${state.teaBest} / 5</em></div>
 <div class="row">${img('bat')}<span><b>恶作剧挑战</b><small>过关 ${state.prank} 次</small></span><em>最佳 ${state.prankBest} / 5</em></div>
 <p class="small">陪伴、送礼或一起玩游戏会增加好感。好感达到 60 解锁夜之王冠，达到 100 解锁最终日记。</p><div class="center">${btn('diary','翻开日记')}</div>`)
}
const events=[
 ['枕下的糖纸','枕边多了一只用糖纸折的星星。莉莉丝捧着一把糖纸，装作不经意地问你今晚有没有空。','收下星星','陪她折一罐','嘘，星星是给你的。','还差最后一颗。我们一起折，好吗？'],
 ['迷路的蝙蝠','一只小蝙蝠缠住了窗帘上的缎带。你替它解开了结，它却轻轻咬住了你的衣角。','送它回花园','一起搭个窝','明晚，它会带朋友来吗？','给它取个名字吧。叫小黑糖怎么样？'],
 ['多出来的茶杯','窗台上多出一只空杯。杯底压着一张古怪的藏宝图，画上的两只蝴蝶结有些眼熟。','去找宝藏','请她喝杯茶','藏宝图是我画的。画得不错吧？','你居然选了我呀。那……再坐一会儿。'],
 ['会响的抽屉','拉开抽屉，音乐盒响了起来。跳舞的小人偶捧着一袋金币，莉莉丝也跟着转了一圈。','收下金币','邀请她跳舞','藏宝贝的地方又被你发现了。','这支舞可不许教给别人。']
];
const daily=()=>events[Math.floor(Date.now()/86400000-new Date().getTimezoneOffset()/1440)%events.length];
function income(){
 const e=daily(),claimed=state.day===today();
 open('income','今日小插曲',`<div class="center">${img('gift','symbol')}<strong>${e[0]}</strong><p>${e[1]}</p>
 <div class="dayOption">${btn('claim',claimed?'已选 · '+e[state.dailyPath?3:2]:e[2],false,claimed)}<div class="rewards">${money(claimed&&state.dailyPath?'+5':'+15')}${money(claimed&&state.dailyPath?'+6':'+2','heart')}</div></div>
 ${claimed?'':`<div class="dayOption">${btn('stay',e[3],true)}<div class="rewards">${money('+5')}${money('+6','heart')}</div></div>`}
 <p class="small">金币余额　${state.coins}　·　${claimed?'明天再来吧':'每天只能选一次'}</p></div>`);
}
function help(){
 open('help','游戏手册',`<h3>在房间里</h3><p>点头顶、脸颊、发带或双马尾，左右拖动可以转身。点下方对话框聊天。别一直戳她，她可会记仇。试试摸摸头或送份礼物哄哄她。</p>
 <h3>两张邀请函</h3><p>午夜茶会共五局，观察和追问都免费，猜错三次就散场。恶作剧挑战有五幕，赢三幕即过关。每幕先读提示再开始，切换标签页会暂停计时。</p>
 <p>结算获得金币和好感，中途退出不结算。点爱心看成长，点金币选择每日事件的结局。衣橱可以试穿，日记中能查看解锁条件。</p>
 <h3>本地存档</h3><p class="small">${storageOK?'进度自动保存在当前浏览器。换设备、移动游戏文件或清理浏览器前请先导出存档。':'浏览器限制了本地保存，请在关闭前导出存档。'}</p>
 <div class="flex">${btn('export','导出存档',true)}${btn('import','导入存档',true)}</div>`)
}
$('#readSave').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 try{
  if(f.size>50000)throw Error('过大');
  staged=parse(await f.text());
  if(panel!=='help')return;
  open('restore','导入存档',`<div class="center"><p>文件中有 ${staged.coins} 金币、${staged.hearts} 好感。\n导入将覆盖当前进度。</p><div class="flex">${btn('help','取消',true)}${btn('restore','确认导入')}</div></div>`);
 }catch{toast('无法识别这份存档，请选择游戏导出的 JSON 文件。')}
};
let patTime=0,idleStep=0;
const banter=[
 ['想听个秘密吗？我的左边发带里藏着一颗糖。',2,'lean'],
 ['骗你的。你真的去找了呀？',6,'jump'],
 ['看到那三只茶杯了吗？猜猜哪一只最甜。',0,'lean'],
 ['就算我闭上一只眼睛，也能看出你在打什么主意。',2,'nod'],
 ['别动，有只蝙蝠停在你的肩上。',4,'shake'],
 ['扑哧。好啦，是它自己飞走的。',6,'jump']
];
function interact(zone,x,y){
 if(panel||mode()!=='home'||Date.now()-patTime<360)return;
 patTime=Date.now();let h=1,reaction;
 if(zone==='chat'){
  reaction=state.grudge>=3?['现在才想起跟我说话？先摸摸头。',5,'shake']:
      previousGift?['那份'+previousGift+'，我会记在日记里的。',2,'lean']:
      state.chats%7===6?[level()>=3?'你来的时候，整个房间都亮了一点。':'你再靠近一点，我就告诉你下个机关在哪。',1,'lean']:banter[state.chats%7];
  previousGift='';state.chats++;if(state.grudge>=3)h=0;
 }else{
  state.touches++;
  if(zone==='pat'){
   reaction=state.grudge?['好啦好啦，原谅你一次。',2,'pat']:pick([['再摸一下……就一下。',2,'pat'],['头发乱了，你得负责替我梳好。',1,'pat'],['嗯？手怎么停了？',0,'pat']]);
   state.grudge=0;
  }else if(zone==='face'||zone==='hair'){
   state.grudge=Math.min(4,state.grudge+1);
   if(state.grudge>=3){reaction=['哼！这笔账我记下了。快摸摸头哄我。',5,'shake'];h=0}
   else reaction=zone==='face'?[state.grudge===1?'唔！脸颊又不是草莓布丁。':'再戳一下，我就要戳回去咯。',4,'poke']:['喂，双马尾可不是门铃呀！',3,'hair'];
  }else if(zone==='bow')reaction=['发带下面？只有一颗藏不住的心。',2,'lean'];
  else reaction=['要邀请我跳支舞吗？',1,'jump'];
 }
 speak(...reaction);music.play(h?'pat':'miss');earn(0,h);if(h)burst('heart',h,x,y);
}
let drag=null;
canvas.onpointerdown=e=>{
 if(mode()!=='home'||panel||e.button!==0||drag)return;
 const r=canvas.getBoundingClientRect();
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,u:(e.clientX-r.left)/r.width,v:(e.clientY-r.top)/r.height,w:r.width,moved:false};
 canvas.setPointerCapture(e.pointerId);
};
document.addEventListener('pointermove',e=>{
 if(mode()!=='home'||panel)return;
 if(drag&&e.pointerId===drag.id){
  const dx=e.clientX-drag.x;
  if(Math.hypot(dx,e.clientY-drag.y)>8)drag.moved=true;
  if(drag.moved)actor.orbit(dx/drag.w*8);
 }else if(!drag)actor.look((e.clientX/innerWidth-.5)*2,(e.clientY/innerHeight-.34)*2);
});
function endDrag(e){
 if(!drag||e.pointerId!==drag.id)return;
 const {u,v,moved}=drag,d=Math.abs(u-.5);drag=null;actor.orbit(0);actor.look();
 if(moved||e.type!=='pointerup'||v<.015||v>.98||d>.34||v<.065&&d>.24||v>.72&&d>.22||v>.83&&d>.12)return;
 const zone=v<.23&&d>.165?'bow':d>.178&&v<.68?'hair':v<.275?'pat':v<.445?'face':'dress';
 interact(zone,e.clientX,e.clientY);
}
canvas.onpointerup=canvas.onlostpointercapture=canvas.onpointercancel=endDrag;
canvas.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();interact('pat')}};
setInterval(()=>{
 if(document.hidden||panel||drag||mode()!=='home')return;
 $('#gold').parentElement.classList.toggle('daily',state.day!==today());
 if(Date.now()-last<22000)return;
 const lines=['烛火晃了一下。你是不是偷偷靠近了？','蛋糕要是少了一口，可别看我。','等你好久了。陪我玩一局吧？','日记里有一页，写的是今天的你。'];
 speak(state.grudge>=3?'我还在生气。真的，才没有偷看你。':lines[idleStep++%lines.length],3,'idle',.55);
},3000);
function stop(){roundId++;finished=false;cleanup?.();cleanup=null;$('#activity').replaceChildren();$('#speech').textContent=''}
function home(){
 const wasDone=finished;stop();close();document.body.dataset.mode='home';
 speak(wasDone?'这场胜负，我已经偷偷记下了。':'下次再来。可别忘了我们的约定。',2,'lean');
}
function start(id){
 stop();close();$('#toast').hidden=true;$('#float').replaceChildren();actor.look();actor.orbit(0);
 const seq=roundId,tea=id==='tea';
 document.body.dataset.mode=id;$('#heading').textContent=tea?'午夜茶会':'恶作剧挑战';
 cleanup=(tea?window.startTea:window.startPrank)({
  root:$('#activity'),say:speak,sound:s=>music.play(s),
  finish:r=>{
   if(seq!==roundId||finished)return;
   finished=true;state.plays++;if(r.won)state[id]++;
   state[id+'Best']=Math.max(r.score,state[id+'Best']);earn(r.coins,r.heart);music.play(r.won?'win':'book');
   open('result',r.title,`<div class="center">${img(tea?'cup':'bat','symbol')}<div class="number">${r.score} / ${r.total}</div>
   <p>${r.text}</p><div class="award">${money('+'+r.coins)}${money('+'+r.heart,'heart')}</div>
   <div class="flex">${btn('exit','回到房间',true)}${btn(id,'再来一次')}</div></div>`);
  }
 });
}
document.addEventListener('click',e=>{
 if(e.target===veil){close();return}
 const b=e.target.closest('button[data-do]');if(!b||b.disabled)return;
 last=Date.now();
 const action=b.dataset.do,i=Number(b.dataset.i);
 if(!['audio','chat'].includes(action))music.play(action==='diary'?'book':'tap');
 switch(action){
  case 'close':close();break;
  case 'audio':
   sound=music.set(!sound);$('#audio use').setAttribute('href',sound?'#i-sound':'#i-mute');b.setAttribute('aria-label',sound?'关闭声音':'开启声音');break;
  case 'chat':interact('chat');break;
  case 'help':help();break;
  case 'export':{
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(state)],{type:'application/json'}));a.download='Lilith-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);break;
  }
  case 'import':$('#readSave').click();break;
  case 'restore':if(staged){state=staged;staged=null;previousGift='';sync();dress();close();speak('欢迎回来。那一页我替你折好了。',2,'lean');toast('存档已导入')}break;
  case 'bond':bond();break;
  case 'diary':diary();break;
  case 'read':{
   const [name,yes,,txt]=stories[i];if(!yes())break;
   if(!state.read.includes(i))state.read.push(i);sync();music.play('book');
   open('page',name,`<article class="story">${txt.replaceAll('\n','<br>')}<small>—— 莉莉丝　♡</small></article><div class="center" style="margin-top:18px">${btn('diary','返回目录',true)}</div>`);break;
  }
  case 'income':income();break;
  case 'stay':case 'claim':{
   if(state.day===today())break;
   const stay=action==='stay',coins=stay?5:15,h=stay?6:2;
   state.day=today();state.dailyPath=stay?1:0;if(stay)state.grudge=0;close();earn(coins,h);music.play('magic');burst('coin',coins);burst('heart',h,innerWidth*.56,innerHeight*.42+44);
   speak(daily()[stay?5:4],stay?6:2,'jump');break;
  }
  case 'wardrobe':tab=0;preview=state.wear[tab];wardrobe();break;
  case 'tab':tab=i;preview=state.wear[tab];wardrobe();break;
  case 'try':preview=i;wardrobe();break;
  case 'buy':{
   const cost=shop[tab][preview][1];
   if(!owned(tab,preview)){if(!cost||state.coins<cost)break;state.coins-=cost;state.own.push(tab+'-'+preview)}
   state.wear[tab]=preview;sync();wardrobe();music.play('magic');toast('已使用「'+shop[tab][preview][0]+'」');break;
  }
  case 'gift':gift();break;
  case 'send':{
   const [,name,c,h,line]=gifts[i];if(state.coins<c)break;
   state.gifts++;state.grudge=0;previousGift=name;close();earn(-c,h);music.play('magic');burst('heart',h);speak(line,6,'jump');break;
  }
  case 'tea':case 'prank':start(action);break;
  case 'exit':home();break;
 }
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(panel)close();else if(mode()!=='home')home()}
});
dress();sync();
speak(state.grudge>=3?'哼，上次戳我脸的事，我可没忘。':state.hearts>0?'你回来啦。今天也要做我的共犯吗？':'终于等到你了。今晚，想先玩点什么？',0,'lean');
requestAnimationFrame(()=>requestAnimationFrame(()=>{
 $('#boot').style.opacity=0;
 setTimeout(()=>{$('#boot').hidden=true;if(!storageOK)toast('本地保存不可用，请从游戏手册导出进度')},480);
}));
})();
