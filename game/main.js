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
const {sets,chapters,finales}=window.lilithChapters
const clamp=(x,top=100)=>Math.max(0,Math.min(x,top))
const shop=[
 [['黑莓奶霜',0,'#42273e'],['红丝绒',25,'#ac2447'],['蓝蝶梦',50,'#5390c8'],['紫水晶',75,'#ab75ce'],['蜂蜜月光',100,'#ffcd72'],['血月礼装',0,'#9e102b'],...sets.map(([label,unlock,,, ,colour])=>[label,typeof unlock==='number'?unlock:0,colour])],
 [['原装发带',0,'#372433'],['夜之王冠',0,'#f0c575'],['小猫耳',35,'#915371'],['星月发夹',55,'#c3b3fc']],
 [['玫瑰暮色',0,'#a04466'],['紫藤星夜',40,'#724999'],['绯红心愿',65,'#b44b42'],['蓝月之约',85,'#5969a7']]
];
function tickFeelings(delta,fun,team=0){
 const before=state.tricks
 state.mood=clamp(state.mood+delta);state.tricks=clamp(state.tricks+fun);state.rapport=clamp(state.rapport+team)
 if(before<70&&state.tricks>=70){state.invite=1;toast('恶作剧值达到 70，莉莉丝寄来了战书')}
}
const endingIndex=()=>[0,1,2,3].reduce((n,i)=>n+Number(state.path[i]||0),0)
const finale=()=>[0,0,2,1,1][endingIndex()]
function milestone(){
 const n=state.path.length
 if(n===1&&!state.plays)return ['和她玩完任意一场游戏，胜负不限','tea','去茶会']
 if(n===2&&state.rapport<12)return ['默契达到 12 即可继续（当前 '+state.rapport+'）。一起玩游戏或选择每日陪伴都能增加默契。','prank','一起玩']
 if(n===3&&!state.nights)return ['完成一次复仇夜，胜负不限。记得查看战果。','revenge','接受战书']
 return null
}
function chapterScene(reply=false){
 const n=state.path.length-(reply?1:0)
 if(n===4)return showEnding(finale(),true)
 const [name,scene,question,labels,answers]=chapters[n]
 const partial=milestone()
 if(!reply&&partial){
   open('gate','下一章 · '+name,`<div class="center">${img(n===3?'heart':'book','symbol')}<p>${partial[0]}</p><div class="flex">${btn('diary','查看回忆',true)}${btn(partial[1],partial[2])}</div></div>`)
   return
 }
 const choice=Number(state.path[n])
 const note=n===0?'':[
  '',state.path[0]==='0'?'两个名字并排写在钟面上。':'她偷偷用袖口里的剪刀剪断了钟摆的线。',
  state.path[1]==='0'?'发条钥匙系在她的手腕上。':'时针上的蝴蝶结还没解开。',
  state.path[2]==='0'?'她按着心口的星星。':'口袋里的糖纸沙沙作响。'
 ][n]
 const dialogue=reply?answers[choice]:question
 open('episode',name,`<div class="novel"><span class="stamp">第十三针　/　第 ${n+1} 章　·　${n+1} / 4</span>
 <p class="setting">${reply?'你选择了「'+labels[choice]+'」。'+(n===0?'她把女仆裙的钥匙交到了你手里。':'她把这一刻绣在了裙摆上。'):note+scene}</p>
 <p class="line3">「${dialogue}」</p>
 <div class="flex">${reply?btn('continue',n===3?'揭开结局':milestone()?'查看下一章条件':'翻到下一章'):labels.map((label,i)=>`<button class="letterpick" data-do="answer" data-i="${i}">${label}</button>`).join('')}</div></div>`)
 actor.react(reply?(choice?7:8):[9,10,15,4][n],reply?(choice?'giggle':'tilt'):'lean')
 music.speak(reply?'reply'+n+choice:'ask'+n)
}
function answer(i){
 const n=state.path.length
 if(panel!=='episode'||n>=4||milestone()||![0,1].includes(i))return
 state.path+=i
 const firstChapter=!(state.stitched&(1<<n))
 state.stitched|=1<<n
 let coins=0
 if(n===3){const flag=1<<finale();if(!(state.finals&flag))coins=20;state.finals|=flag}
 if(firstChapter)tickFeelings(i?3:7,i?10:-4,4)
 earn(coins,firstChapter?3:0)
 if(coins)toast('新结局 · 金币 +20')
 chapterScene(true)
}
function showEnding(i,latest=false){
 if(!(state.finals&(1<<i)))return
 const [name,story,spoken]=finales[i]
 open('episode',name,`<div class="novel"><span class="stamp">第十三针　·　结局 ${i+1} / 3</span><p class="setting">${story}${latest?'　白色天使套装已开放。':''}</p>
 <p class="line3">「${spoken}」</p><div class="flex">${btn('diary','结局集',true)}${latest?btn('againStory','重新选择',true):''}${btn('angel','试穿天使')}</div></div>`)
 actor.react([8,7,14][i],'twirl');music.speak('end'+i)
}
function journal(){
 return `<div class="journalTitle"><b>第十三针 · 结局集</b><span>${finales.filter((_,i)=>state.finals&(1<<i)).length} / 3</span></div>
 <button class="row" data-do="tale">${img('book')}<span><b>${state.path.length===4?'重看结局':'继续故事'}</b><small>${state.path.length} / 4 章　·　${state.path.length===4?'可重新选择，保留已得奖励':chapters[state.path.length][0]}</small></span><em>›</em></button>
 <div class="endGrid">${finales.map(([name],i)=>`<button data-do="ending" data-i="${i}" ${state.finals&(1<<i)?'':'disabled'}>${state.finals&(1<<i)?name:['温柔更多','调皮更多','两者相等'][i]}</button>`).join('')}</div>`
}
function updateMark(){
 const next=state.path.length
 $('#chapterMark').textContent=next===4?'结局 · '+finales[finale()][0]:milestone()?'查看解锁条件':(next+1)+' / 4　'+chapters[next][0]
 $('#thread').classList.toggle('waiting',!!milestone())
}
const outfitsUnlock=[
 s=>!!(s.stitched&1),s=>!!s.imp,s=>!!s.tea,null,null,s=>!!s.revenge,s=>!!s.finals
]
function isOwned(s,i,j){
 if(j===0)return true
 if(i===0&&j===5)return !!s.revenge
 if(i===1&&j===1)return s.hearts>=60
 if(i===0&&j>=6&&outfitsUnlock[j-6])return outfitsUnlock[j-6](s)
 return s.own.includes(i+'-'+j)
}
function unlockHint(i,j){
 if(i===1)return '好感 60'
 return j===5?'复仇夜全胜':sets[j-6][1]
}
function channels(){
 return `<h3>声音设置</h3><p class="small">右上角喇叭控制总开关。打开试听会同时开启总开关。</p>
 <div class="mix">${[['voice','语音'],['bgm','音乐'],['effects','音效']].map(([k,name])=>`<button data-do="mix" data-key="${k}" aria-pressed="${!!state[k]}">${name} · ${state[k]?'开':'关'}</button>`).join('')}</div><div class="center">${btn('sample','试听莉莉丝',true)}</div>`
}
function master(on){
 sound=music.set(on);$('#audio use').setAttribute('href',sound?'#i-sound':'#i-mute')
 $('#audio').setAttribute('aria-label',sound?'关闭声音':'开启声音')
}

const key='lilith.mischief.v1',today=()=>{const d=new Date();return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')};
const fresh=()=>({version:1,mood:65,tricks:10,rapport:0,nights:0,path:'',stitched:0,finals:0,imp:0,voice:1,bgm:1,effects:1,memory:0,cakes:0,sky:4,revenge:0,revengeBest:0,clear0:0,clear1:0,clear2:0,clear3:0,clear4:0,invite:0,run:0,combo:0,endlessBest:0,coins:30,hearts:0,tea:0,prank:0,teaBest:0,prankBest:0,plays:0,gifts:0,grudge:0,touches:0,chats:0,day:'',dailyPath:0,read:[],own:[],wear:[0,0,0]});
function parse(json){
 const p=JSON.parse(json),o=fresh();
 if(!p||p.version!==1||!Number.isSafeInteger(p.hearts)||!Number.isSafeInteger(p.coins)||!['wear','own','read'].every(k=>Array.isArray(p[k])))throw Error('格式不符');
 const caps={teaBest:5,prankBest:5,revengeBest:3,voice:1,bgm:1,effects:1,tricks:100,mood:100,rapport:100,stitched:15,finals:7,imp:1,invite:1,grudge:4,memory:6}
 for(const k of Object.keys(o))if(k!=='version'&&typeof o[k]==='number'&&Number.isSafeInteger(p[k]))o[k]=clamp(p[k],caps[k]??999999)
 if(!Number.isInteger(p.rapport))o.rapport=Math.min(100,o.plays*3+(o.tea+o.prank+o.revenge)*2)
 if(!Number.isInteger(p.tricks))o.tricks=Math.min(100,10+o.grudge*15+o.run*10)
 if(!Number.isInteger(p.mood))o.mood=Math.max(15,65-o.grudge*12)
 o.path=typeof p.path==='string'&&/^[01]{0,4}$/.test(p.path)?p.path:''
 if(o.path.length===4)o.finals|=1<<([0,0,2,1,1][Array.from(o.path,Number).reduce((a,b)=>a+b,0)])
 o.stitched|=(1<<o.path.length)-1
 if(o.tricks>=35)o.imp=1
 if(!o.nights&&(o.revenge>0||o.revengeBest>0||o.memory===6))o.nights=Math.max(1,o.revenge)
 o.sky=Math.min(o.sky,o.revenge?7:6)
 o.day=typeof p.day==='string'&&/^\d{4}-\d\d?-\d\d?$/.test(p.day)?p.day:'';
 o.read=[...new Set(p.read.filter(v=>Number.isInteger(v)&&v>=0&&v<16))];
 shop.forEach((group,i)=>group.forEach((_,j)=>{
   const id=i+'-'+j;
   if(j&&shop[i][j][1]>0&&p.own.includes(id))o.own.push(id);
   if(p.wear[i]===j&&isOwned(o,i,j))o.wear[i]=j;
 }));
 return o;
}
let state=fresh(),storageOK=true,saveBlocked=false;
try{const raw=localStorage.getItem(key);if(raw)state=parse(raw)}catch{storageOK=false;saveBlocked=true}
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
 ['明天见',()=>state.hearts>=100,'好感达到 100','我终于知道，为什么每次散场时都舍不得吹熄蜡烛。\n昨晚，那个人回头说了句「明天见」。\n今晚，蜡烛可以安心睡觉啦。'],
 ['绯月的秘密',()=>state.revenge>0,'复仇夜三幕全胜','那晚我把所有的机关都用上了。\n镜子、契约，还有藏在裙摆里的那群小蝙蝠。\n最后一只飞回来的时候，我把金链扣在了裙子上。\n其实早在写下战书的那一天，我就把奖品做好了。'],
 ['最后一口草莓',()=>state.cakes>=3,'送她三次草莓蛋糕','今天我留了一颗最大、最红的草莓。\n他一定以为我舍不得吃。\n我把它悄悄推到了对面的小碟子里。'],
 ['小恶魔的账本',()=>state.imp,'恶作剧值达到 35','角和尾巴都准备好了，今天轮到我来吓唬你了。\n可是你一笑，我居然也跟着笑了。'],
 ['共犯暗号',()=>state.rapport>=20,'默契达到 20','从今以后，碰两下左耳的心形坠子，就是我在说，小心下一阵蝙蝠。\n这是只告诉你一个人的暗号。'],
 ['收针',()=>state.finals>0,'完成《第十三针》任一结局','其实那把剪刀早就不锋利了。\n藏在绣线里的四个小结，是我们一起作的四次选择。'],
 ['第二次落幕',()=>state.nights>=2,'完成两次复仇夜','第二次写战书时，我在信封背面加了一行小字。无论谁赢，都要留下来吃完蛋糕。'],
 ['藏在镜子背后',()=>state.finals===7,'收集全部三个结局','镜子后面贴着三张纸。\n一张画了长明的灯，一张画了两顶王冠，还有一张，只画了我和你。\n我把最后一张翻过来。你也在背面，画了一模一样的我们。']
];
function sync(){
 if(state.tricks>=35)state.imp=1
 updateMark();music.settings(state)
 $('.ruby').classList.toggle('invited',!!state.invite);
 $('#gold').textContent=state.coins;$('#gold').parentElement.classList.toggle('daily',state.day!==today());$('#hearts').textContent=state.hearts;
 $('#unread').hidden=!stories.some((s,i)=>s[1]()&&!state.read.includes(i));
 if(saveBlocked)return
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
 const shopOpen=id==='wardrobe',novel=id==='episode';document.body.classList.toggle('narrating',novel);veil.classList.toggle('reading',novel);
 veil.classList.toggle('shop',shopOpen);document.body.classList.toggle('shopping',shopOpen);
 for(const el of $('#stage').children)if(el!==veil&&el.id!=='toast')el.inert=true;
 actor.pause(!shopOpen&&!novel);inside.innerHTML=html;inside.scrollTop=0;
 if(!veil.contains(document.activeElement))$('.close').focus({preventScroll:true});
}
function close(){
 if(veil.hidden)return;
 if(panel==='wardrobe')dress();
 if(panel==='episode'||panel==='wardrobe')music.hush();document.body.classList.remove('narrating');veil.classList.remove('reading');
 panel='';veil.hidden=true;document.body.classList.remove('shopping');
 for(const el of $('#stage').children)el.inert=false;
 actor.pause(false);last=Date.now();inside.innerHTML='';
 if(backFocus?.isConnected)backFocus.focus({preventScroll:true});
 if(finished)home();
}
const owned=(i,j)=>isOwned(state,i,j)
function wardrobe(){
 const group=tab===3?0:tab,[name,cost]=shop[group][preview],have=owned(group,preview),wearing=state.wear[group]===preview,lock=!cost&&!have
 const display=state.wear.slice();display[group]=preview;dress(display)
 const set=display[0]>=6?sets[display[0]-6]:null
 const integrated=!!set
 actor.react(set?set[3]:1,set?set[4]:'lean')
 const list=shop[group].map(([label,price,color],i)=>{
  if(group===0&&(tab===3?i<6:i>=6))return ''
  const desc=state.wear[group]===i?'使用中':owned(group,i)?'已拥有':price?price+' 金币':unlockHint(group,i)
  return `<button class="choice ${i===preview?'active':''}" data-do="try" data-i="${i}"><i style="--color:${color}"></i><b>${label}</b><small>${desc}</small></button>`
 }).join('')
 const action=wearing?'使用中':have?'穿戴 · '+name:lock?unlockHint(group,preview)+'解锁':state.coins<cost?'还差 '+(cost-state.coins)+' 金币':'花 '+cost+' 金币使用'
 open('wardrobe','莉莉丝的衣橱',`<div class="tabs">${[3,0,1,2].map(i=>`<button class="${tab===i?'selected':''}" data-do="tab" data-i="${i}">${['经典','头饰','房间','新套装'][i]}</button>`).join('')}</div>
 <div class="grid">${list}</div><div class="fitting"><div class="flex">${money(state.coins)}${btn('buy',action,false,wearing||lock||!have&&state.coins<cost)}</div>
 ${tab===3?`<div class="wearNote">「${set[2]}」</div>`:tab===1&&integrated?'<div class="wearNote">独立头饰随经典装显示。搭配新装时保留原有选择。</div>':''}</div>`)
 if(tab===3)music.speak('wear'+preview)
}
const gifts=[
 ['cake','草莓小蛋糕',8,3,'草莓给你一半。就一半哦！'],
 ['heart','粉晶心坠',15,6,'像不像我的眼睛？亮晶晶的。'],
 ['gift','神秘礼盒',25,11,'是我偷偷许过的愿望！你怎么知道的？']
];
function gift(){open('gift','挑一份礼物',`<div class="center">${money(state.coins)}</div>${gifts.map(([k,n,c,h],i)=>`<button class="row" data-do="send" data-i="${i}" ${state.coins<c?'disabled':''}>${img(k)}<span><b>${n}</b><small>好感 +${h}</small></span><em>${c} 金币</em></button>`).join('')}<p class="small center">轻点即可送出。参加茶会和挑战可以获得金币。</p>`)}
function diary(){open('diary','秘密日记',journal()+`<div class="center">已收集 ${stories.filter(s=>s[1]()).length} / ${stories.length} 页</div>`+stories.map(([name,yes,how],i)=>`<button class="row" data-do="read" data-i="${i}" ${yes()?'':'disabled'}><strong>${String(i+1).padStart(2,'0')}</strong><span><b>${name}</b>${yes()?'':'<small>'+how+'</small>'}</span><em>${yes()?state.read.includes(i)?'重读 ›':'新篇 ›':'未解锁'}</em></button>`).join(''))}
function bond(){
 const feel=state.mood>=80?'心花怒放':state.mood>=55?'心情不错':state.mood>=30?'有点低落':'需要安慰'
 const stats=[['心情',state.mood,feel],['恶作剧',state.tricks,state.tricks>=70?'已经按捺不住':state.imp?'小恶魔已解锁':'35 解锁小恶魔'],['默契',state.rapport,state.rapport>=20?'血月多一次护盾':'20 解锁血月护盾']]
 const lv=level(),next=levels[lv+1],mood=state.grudge>=3?'闹别扭':state.grudge?'有点警惕':previousGift?'心满意足':lv>=4?'很依赖你':lv>=2?'心情很好':'好奇';
 open('bond','好感与成长',`<div class="center">${img(lv>=4?'crown':'heart','symbol')}<strong>Lv. ${lv+1}　${levels[lv][1]}</strong> · ${mood}<progress aria-label="等级进度" value="${next?state.hearts-levels[lv][0]:1}" max="${next?next[0]-levels[lv][0]:1}"></progress>
 <p>好感 ${state.hearts}　${next?'距「'+next[1]+'」还差 '+(next[0]-state.hearts):'已到最高等级'}</p></div>
 <div class="growth">${stats.map(([name,v,desc])=>`<div><b>${name}　${v}</b><small>${desc}</small><progress max="100" value="${v}"></progress></div>`).join('')}</div>
 <div class="row">${img('cup')}<span><b>午夜茶会</b><small>获胜 ${state.tea} 次</small></span><em>最佳 ${state.teaBest} / 5</em></div>
 <div class="row">${img('bat')}<span><b>恶作剧挑战</b><small>过关 ${state.prank} 次</small></span><em>最佳 ${state.prankBest} / 5</em></div>
 <p class="small">摸头和送礼能改善心情。戳脸与拉头发会积累恶作剧值，达到 70 触发战书。游戏、剧情和每日陪伴能培养默契。好感达到 60 解锁夜之王冠，达到 100 解锁《明天见》。</p><div class="center">${btn('diary','翻开日记')}</div>`)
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
 open('help','游戏手册',`${channels()}<h3>第十三针</h3><p>点房间里的书签进入四章故事。每章的选择都会保存。可在日记中查看三个结局和隐藏篇章。点爱心查看心情、恶作剧值和默契。</p><h3>在房间里</h3><p>点头顶、脸颊、发带或双马尾，左右拖动可以转身。点下方对话框聊天。别一直戳她，她可会记仇。试试摸摸头或送份礼物哄哄她。</p>
 <h3>三张邀请函</h3><p>午夜茶会共五局，观察和追问都免费，猜错三次就散场。恶作剧挑战有五幕，赢三幕即过关。无尽模式失误两次结束。复仇夜有三幕，全部获胜解锁绯月夜景、礼装和隐藏日记。切换标签页会暂停计时。</p>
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
 patTime=Date.now();let h=1,reaction;const annoyed=state.grudge>0;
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
   if(state.grudge===3){state.invite=1;toast('莉莉丝送来了一封复仇夜战书')}
   if(state.grudge>=3){reaction=['哼！这笔账我记下了。快摸摸头哄我。',5,'shake'];h=0}
   else reaction=zone==='face'?[state.grudge===1?'唔！脸颊又不是草莓布丁。':'再戳一下，我就要戳回去咯。',4,'poke']:['喂，双马尾可不是门铃呀！',3,'hair'];
  }else if(zone==='bow')reaction=['发带下面？只有一颗藏不住的心。',2,'lean'];
  else reaction=['要邀请我跳支舞吗？',1,'jump'];
 }
 repeatCount=repeatZone===zone?repeatCount+1:1;repeatZone=zone
 if(repeatCount>3&&repeatCount%4!==0)h=0
 if(zone==='face'&&state.grudge>=3)reaction=['敢再捏我的脸？今晚，来复仇夜找我。',12,'stamp']
 if(zone==='bow')reaction[1]=15
 const gown=sets[state.wear[0]-6]
 if(zone==='dress')reaction=gown?[gown[2],gown[3],gown[4]]:['要邀请我跳支舞吗？',8,'twirl']
 if(zone==='face'||zone==='hair')tickFeelings(-12,15)
 else if(zone==='pat')tickFeelings(6,-5)
 else if(h)tickFeelings(2,zone==='bow'?3:0)
 if(zone==='chat'&&state.grudge<3){
   if(state.mood<34)reaction=['今天不太想捣蛋。能陪我坐一会儿吗？',13,'tilt']
   else if(state.chats%3===0&&state.path.length)reaction=[state.path[0]==='1'?'袖口里那把小剪刀，还记得吗？':'请柬上有两个名字。一个是我的，一个是……',8,'peek']
   else if(state.tricks>=70&&state.chats%2===0)reaction=['小心哦，今晚的机关是特地为你准备的。',12,'giggle']
   else if(state.mood>=80&&state.chats%2===0)reaction=['再靠近一点，今天的好心情分你一半。',14,'jump']
 }
 music.speak(zone==='dress'&&gown?'wear'+state.wear[0]:state.grudge>=3?(zone==='chat'?'hmm':state.grudge===3?'invite':'angry'):({pat:annoyed?'sorry':'pat',hair:'hair',face:state.grudge===1?'face':'oops',dress:'chuckle',bow:'blush',chat:state.mood<34?'yawn':'chuckle'})[zone])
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
 }else if(!drag){
   actor.look((e.clientX/innerWidth-.5)*2,(e.clientY/innerHeight-.34)*2);
   if(state.grudge>=3&&Date.now()-lastDodge>4800){
    const r=canvas.getBoundingClientRect(),u=(e.clientX-r.left)/r.width-.5,v=(e.clientY-r.top)/r.height
    if(Math.abs(u)<.15&&v>.28&&v<.43){lastDodge=Date.now();speak('哼，早就猜到你想戳我。',11,'recoil',u>0?-1:1)}
   }
 }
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
 const lines=['烛火晃了一下。你是不是偷偷靠近了？',state.cakes>=3?'上次的草莓蛋糕……还有吗？':'蛋糕要是少了一口，可别看我。','等你好久了。陪我玩一局吧？','日记里有一页，写的是今天的你。'];
 const j=idleStep++%lines.length
 if(state.rapport>=20&&j===0)lines[j]='我们有暗号了。去血月之舞，我帮你挡一次。'
 if(state.tricks>=70&&j===2)lines[j]='我准备了一点小惊喜，要来复仇夜看看吗？'
 if(state.mood<35&&j===3)lines[j]='摸摸头，好不好？'
 speak(state.grudge>=3?'我还在生气。真的，才没有偷看你。':lines[j],[9,7,13,8][j],['peek','giggle','twirl','tilt'][j],j%2?.6:-.6);
},3000);
const skies=[['auto','随时间变化'],['dawn','清晨'],['day','午后'],['dusk','黄昏'],['night','午夜'],['rain','雨夜'],['snow','初雪'],['blood','绯月']]
function sky(){
 const hour=new Date().getHours()
 const auto=hour<5||hour>=20?4:hour<10?1:hour<16?2:3
 const k=mode()==='revenge'?7:(state.sky||auto),tag=skies[k][0]
 const stage=$('#stage')
 if(stage.dataset.sky!==tag){
  stage.dataset.sky=tag;actor.light(tag)
  $('#weather').innerHTML=(tag==='rain'||tag==='snow')?Array.from({length:tag==='rain'?97:58},()=>`<i style="left:${Math.random()*110}%;animation-duration:${tag==='rain'?.5+Math.random()*.45:3+Math.random()*4}s;animation-delay:-${Math.random()*10}s"></i>`).join(''):''
 }
}
function timePanel(){
 open('sky','窗外的时光',`<div class="grid skies">${skies.map(([id,name],i)=>`<button class="choice ${state.sky===i?'active':''}" data-do="setsky" data-i="${i}" ${i===7&&!state.revenge?'disabled':''}><i style="--color:${['#da9289','#ffc78f','#f8c65e','#c75253','#6d4ab1','#345288','#9ec9db','#a11138'][i]}"></i><b>${name}</b><small>${i===7&&!state.revenge?'复仇夜全胜':state.sky===i?'使用中':'切换场景'}</small></button>`).join('')}</div><p class="center small">时间模式跟随这台设备的本地时间，衣橱中的房间装饰仍会保留。</p>`)
}
function flash(){
 const veil=$('#curtain');veil.classList.remove('sweep');void veil.offsetWidth;veil.classList.add('sweep')
}
function glints(){
 const pool=$('#twinkle')
 pool.innerHTML=Array.from({length:14},(_,i)=>`<i style="--theta:${i*25.7}deg;--length:${16+Math.random()*17}vmin;animation-delay:${i*.022}s">✧</i>`).join('')
}
const tiers=['初遇','熟悉','共犯','小恶魔','女王']
let opts={}, lastResult=null, repeatZone='',repeatCount=0,lastDodge=0
function menu(id){
 if(id==='tea'){
  open('teaMenu','午夜茶会',`<div class="center"><strong>选择茶会难度</strong></div>
  <div class="picktier">${tiers.map((name,i)=>`<button data-do="playtea" data-i="${i}" class="row"><span><b>${name}</b><small>${['三杯 · 只说真话','三杯 · 点头和眨眼','四杯 · 随机暗号与换位','五杯 · 她会假装紧张','五杯 · 只可观察一句，另一句需读神态'][i]}</small></span><em>${state['clear'+i]?'已通关 ✓':'开始 ›'}</em></button>`).join('')}</div>
  <p class="small">看清桌上的真假暗号，再追问第二句。暗号每轮可能变化。第一句还没点观察时就能质疑，说对了多得 3 金币。试探会消耗一次机会，每轮一次，不会扣心。</p>`)
 }else if(id==='prank'){
  open('prankMenu','恶作剧挑战',`<p class="center">莉莉丝准备了 15 种机关，每五幕都有特别的终场。</p>
  <button class="row" data-do="five">${img('bat')}<span><b>五幕挑战</b><small>赢三幕过关，全胜获得额外金币。</small></span><em>开始 ›</em></button>
  <button class="row" data-do="endless">${img('crown')}<span><b>无尽挑战</b><small>失误两次结算，每幕结束都能收下奖励。</small></span><em>开始 ›</em></button>
  <p class="small center">最高连胜 ${state.combo} 幕　·　无尽最佳 ${state.endlessBest} 幕</p>`)
 }else{
  open('revengeMenu','莉莉丝的复仇夜',`<div class="center"><div class="crest">${img('heart','symbol')}</div><strong>「今晚，轮到我来制定规则了。」</strong><p>Ⅰ　镜中迷局　·　记住四面镜子<br>Ⅱ　谎言契约　·　识别真假指令<br>Ⅲ　血月之舞　·　躲过十五秒弹幕</p>
  <p class="small">${state.path.length===3?'最后一针还差月光，完成本场即可续写终章。<br>':''}${state.rapport>=20?'默契护盾已就绪，能替你挡一次蝙蝠。':'默契达 20 可激活一次护盾。'}<br>三幕全胜可获得血月礼装、绯月夜景和隐藏日记。<br>${state.revenge?'已经战胜她 '+state.revenge+' 次':'当前最佳　'+state.revengeBest+' / 3'}</p>
  ${btn('blood','接受挑战')} </div>`)
 }
}
function stop(){roundId++;finished=false;cleanup?.();cleanup=null;$('#activity').replaceChildren();$('#speech').textContent=''}
function home(){
 const wasDone=finished,from=mode();stop();close();document.body.dataset.mode='home';sky()
 if(from==='revenge')flash()
 if(wasDone&&from==='revenge'&&state.path.length===3){speak('月光收进针眼里了。来，写下最后一个愿望吧。',8,'tilt');music.speak('moon');return}
 if(wasDone&&from!=='revenge'&&state.run>=2){
  speak('又赢了？今晚换我出题。复仇夜，敢来吗？',12,'giggle')
  return
 }
 if(wasDone&&lastResult){
  const [line,face,act]=lastResult.won?
    (from==='revenge'?['这条裙子，就当作今晚的纪念吧。',8,'tilt']:['你可不许把我输掉的事告诉小蝙蝠。',11,'stamp']):
    ['嘻嘻，刚才那一招你学会了吗？',7,'giggle']
  speak(line,face,act)
 }else speak('下次再来。可别忘了我们的约定。',2,'lean')
}
function start(id,options={}){
 stop();close();$('#toast').hidden=true;$('#float').replaceChildren();actor.look();actor.orbit(0)
 opts=options
 const seq=roundId,tea=id==='tea',boss=id==='revenge',endless=!!opts.endless
 document.body.dataset.mode=id;$('#heading').textContent=tea?'午夜茶会':boss?'复仇夜':endless?'无尽挑战':'恶作剧挑战'
 sky();flash();if(boss)music.play('boss');music.speak(tea?'tea':boss?'boss':'prank')
 cleanup=(tea?window.startTea:window.startPrank)({
  root:$('#activity'),say:speak,cue:id=>music.speak(id),sound:s=>{music.play(s);if(s==='win')glints()},photos:()=>actor.photos(),boss,shield:boss&&state.rapport>=20,...opts,
  finish:r=>{
   if(seq!==roundId||finished)return
   finished=true;lastResult=r;state.plays++;if(r.won)state[id]++
   if(tea&&r.won)state['clear'+opts.tier]++
   if(endless)state.endlessBest=Math.max(state.endlessBest,r.score)
   else state[id+'Best']=Math.max(r.score,state[id+'Best'])
   if(!tea&&!boss)state.combo=Math.max(state.combo,r.combo||0)
   state.run=r.won&&!boss?state.run+1:0
   state.memory=1+['tea','prank','revenge'].indexOf(id)+(r.won?0:3)
   if(boss){state.invite=0;state.nights++;state.grudge=0}
   tickFeelings(r.won?7:2,boss?-48:r.won?12:5,3+r.score+(boss?2:0))
   music.speak(r.won?'win':'loss')
   if(state.run>=2)state.invite=1
   earn(r.coins,r.heart);music.play(r.won?'win':'book')
   open('result',r.title,`<div class="center">${img(tea?'cup':boss?'heart':'bat','symbol')}<div class="number">${r.score} / ${r.total}</div>
   <p>${r.text}</p><div class="award">${money('+'+r.coins)}${money('+'+r.heart,'heart')}</div>
   <div class="flex">${btn('exit','回到房间',true)}${btn('retry','再来一次')}${state.invite&&!boss?btn('blood','应战复仇夜'):''}${state.path.length>0&&state.path.length<4&&!milestone()?btn('tale','继续第十三针'):''}</div></div>`)
  }
 })
}
document.addEventListener('click',e=>{
 if(e.target===veil){close();return}
 const b=e.target.closest('button[data-do]');if(!b||b.disabled)return;
 last=Date.now();
 const action=b.dataset.do,i=Number(b.dataset.i);
 if(!['audio','chat'].includes(action))music.play(action==='diary'?'book':'tap');
 switch(action){
  case 'close':close();break;
  case 'audio':master(!sound);if(sound)music.speak(state.plays?'back':'hello');break;
  case 'sample':state.voice=1;sync();if(!sound)master(true);music.speak('hello');help();break;
  case 'mix':{
   const k=b.dataset.key;if(!['voice','bgm','effects'].includes(k))break
   state[k]=state[k]?0:1;sync()
   b.textContent=({voice:'语音',bgm:'音乐',effects:'音效'})[k]+(state[k]?' · 开':' · 关');b.setAttribute('aria-pressed',!!state[k])
   if(k==='voice'&&state[k])music.speak('meet');break
  }
  case 'tale':if(finished)home();chapterScene();break;
  case 'continue':chapterScene();break;
  case 'ending':showEnding(i);break;
  case 'answer':answer(i);break;
  case 'againStory':if(state.path.length===4){state.path='';sync();chapterScene()}break;
  case 'angel':tab=3;preview=12;wardrobe();break;
  case 'chat':interact('chat');break;
  case 'help':help();break;
  case 'export':{
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(state)],{type:'application/json'}));a.download='Lilith-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);break;
  }
  case 'import':$('#readSave').click();break;
  case 'restore':if(staged){state=staged;saveBlocked=false;staged=null;previousGift='';sync();dress();sky();close();speak('欢迎回来。那一页我替你折好了。',2,'lean');toast('存档已导入')}break;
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
   state.day=today();state.dailyPath=stay?1:0;tickFeelings(stay?14:4,stay?-6:4,stay?4:1);if(stay)state.grudge=0;close();earn(coins,h);music.play('magic');burst('coin',coins);burst('heart',h,innerWidth*.56,innerHeight*.42+44);
   speak(daily()[stay?5:4],stay?6:2,'jump');break;
  }
  case 'wardrobe':tab=3;preview=state.wear[0]>=6?state.wear[0]:6;wardrobe();break;
  case 'tab':tab=i;preview=tab===3?(state.wear[0]>=6?state.wear[0]:6):tab===0&&state.wear[0]>=6?0:state.wear[tab];wardrobe();break;
  case 'try':preview=i;wardrobe();break;
  case 'buy':{
   const group=tab===3?0:tab,cost=shop[group][preview][1];
   if(!owned(group,preview)){if(!cost||state.coins<cost)break;state.coins-=cost;state.own.push(group+'-'+preview)}
   state.wear[group]=preview;sync();wardrobe();music.play('magic');toast('已使用「'+shop[group][preview][0]+'」');break;
  }
  case 'gift':gift();break;
  case 'send':{
   const [,name,c,h,line]=gifts[i];if(state.coins<c)break;
   tickFeelings([10,14,19][i],-6);music.speak(['cake','wow','thanks'][i]);state.gifts++;if(i===0)state.cakes++;state.grudge=0;previousGift=name;close();earn(-c,h);music.play('magic');burst('heart',h);speak(line,6,'jump');break;
  }
  case 'tea':case 'prank':case 'revenge':menu(action);break;
  case 'playtea':start('tea',{tier:i});break;
  case 'five':start('prank');break;
  case 'endless':start('prank',{endless:true});break;
  case 'blood':start('revenge');break;
  case 'retry':start(mode(),opts);break;
  case 'sky':timePanel();break;
  case 'setsky':if(i<7||state.revenge){state.sky=i;sync();close();sky();flash();speak(['让窗外的时光跟着你走吧。','早呀，陪我再眯一会儿。','午后的蛋糕总是特别甜。','太阳快沉下去啦。','午夜才是我们的时间。','听，雨在替我敲窗。','第一片雪，许个愿吧。','你还记得那晚的挑战吗？'][i],i===1?13:15,'peek')}break;
  case 'exit':home();break;
 }
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(panel)close();else if(mode()!=='home')home()}
});
dress();sync();sky();setInterval(sky,60000);
const memory=['','上次你赢走的糖，还剩几颗呀？','我又想了一招。这回你一定猜不到。','还记得绯月的约定吗？我把金链擦亮了。','上次藏糖的小把戏，想明白了吗？','上回是我赢了。今天想赢回来吗？','还想挑战一次血月吗？我等着你。']
speak(state.invite?'你可算回来了。复仇夜的战书，看见了吗？':state.grudge>=3?'哼，上次戳我脸的事，我可没忘。':memory[state.memory]?memory[state.memory]:state.hearts>0?'你回来啦。今天也要做我的共犯吗？':'终于等到你了。今晚，想先玩点什么？',0,'lean');
requestAnimationFrame(()=>requestAnimationFrame(()=>{
 $('#boot').style.opacity=0;
 setTimeout(()=>{$('#boot').hidden=true;if(!storageOK)toast('未覆盖原存档，请从游戏手册导出进度')},480);
}));
})();
