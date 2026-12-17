/* Midnight tea. Every statement encodes a set of possible cups. */
(() => {
  'use strict';
  const names=['月亮','爱心','星星','蝴蝶','王冠'];
  const emblems=[
    '<path d="M2-19A20 20 0 1 0 20 8Q-9 14 2-19Z"/><path d="M13-17 15-10 21-8 15-6 13 1 11-6 5-8 11-10Z"/>',
    '<path d="M0 19C-4 13-23 4-21-8S-6-24 0-14C8-24 23-20 21-7S4 14 0 19Z"/>',
    '<path d="M0-22 6-7 22-6 10 5 14 20 0 12-14 20-10 5-22-6-6-7Z"/>'
    ,'<path d="M0 2Q-21-31-19-9Q-18 2-10 2Q-21 21-8 15L0 6Q13 26 13 10L10 2Q21 2 19-14Q17-21 0 2Z"/>',
    '<path d="M-20-11 -10-3 0-17 10-3 20-11 15 10H-15ZM-15 13H15V17H-15Z"/>'
  ];
  function porcelain(i){
    const [light,mid,base]=[
      ['#d1b6ef','#725188','#2b1b42'],
      ['#ffb6cf','#b44a73','#561839'],
      ['#94cdde','#42698e','#20223f'],['#b4e3bd','#398278','#133938'],['#ffe099','#b17533','#5b2a13']
    ][i],k='mt'+i;
    const enamel=`<stop stop-color="${base}"/><stop offset=".19" stop-color="${mid}"/><stop offset=".28" stop-color="${light}"/><stop offset=".40" stop-color="${mid}"/><stop offset=".8" stop-color="${base}"/><stop offset="1" stop-color="${mid}"/>`;
    const gold=`<stop stop-color="#936034"/><stop offset=".15" stop-color="#fff3bf"/><stop offset=".4" stop-color="#cf9150"/><stop offset=".6" stop-color="#fff2c3"/><stop offset=".83" stop-color="#eab474"/><stop offset="1" stop-color="#af7345"/>`;
    return `<svg class="tea-vessel" viewBox="0 0 244 175" aria-hidden="true">
      <defs>
        <linearGradient id="${k}e">${enamel}</linearGradient>
        <linearGradient id="${k}g" x2="90%" y2="40%">${gold}</linearGradient>
        <linearGradient id="${k}v" x2="0" y2="100%"><stop stop-color="#130c21" stop-opacity="0"/><stop offset="1" stop-color="#130c21" stop-opacity=".77"/></linearGradient>
        <linearGradient id="${k}t" x2="0" y2="100%"><stop stop-color="#471c21"/><stop offset="1" stop-color="#a54037"/></linearGradient>
        <radialGradient id="${k}c"><stop stop-color="#fff8e6"/><stop offset=".49" stop-color="#ffb2cd"/><stop offset="1" stop-color="#c33d73"/></radialGradient>
        <path id="${k}b" d="M39 45C41 104 68 125 115 130 162 125 189 104 191 45Q115 70 39 45Z"/>
      </defs>
      <ellipse cx="117" cy="153" rx="105" ry="15" fill="#190c22" opacity=".6"/>
      <g class="tea-porcelain">
      <g fill="url(#${k}e)" stroke="url(#${k}g)" stroke-width="2">
        <path d="M9 131C28 171 204 171 222 131Z"/>
        <ellipse cx="115" cy="131" rx="106" ry="20"/>
        <ellipse cx="115" cy="130" rx="90" ry="16" fill="#160b26" fill-opacity=".56" stroke-width="1"/>
        <path d="M92 117Q93 128 82 131Q115 142 148 131Q138 128 139 117Z"/>
      </g>
      <path d="M182 67C213 21 250 69 210 91S176 105 166 97" fill="none" stroke="url(#${k}g)" stroke-width="12"/>
      <path d="M182 67C213 21 250 69 210 91S176 105 166 97" fill="none" stroke="${mid}" stroke-width="5"/>
      <use href="#${k}b" fill="url(#${k}e)" stroke="url(#${k}g)" stroke-width="2"/>
      <use href="#${k}b" fill="url(#${k}v)"/>
      <ellipse cx="115" cy="45" rx="76" ry="13" fill="#ffdbba" stroke="url(#${k}g)" stroke-width="4"/>
      <ellipse cx="115" cy="48" rx="68" ry="9" fill="url(#${k}t)"/>
      <path d="M52 49Q61 43 91 43" fill="none" stroke="#ffddaf" stroke-width="2"/>
      <g stroke="url(#${k}g)" fill="none" stroke-width="1.8">
        <path d="M41 55Q115 81 189 55M69 112Q115 135 161 112M52 74Q65 94 92 87M138 87Q165 94 178 74"/>
        <path d="M44 63Q53 76 61 67Q70 83 81 71Q94 85 100 73M130 73Q136 85 149 71Q160 83 169 67Q177 76 186 63"/>
      </g>
      <g fill="#ffdfa2"><path d="M73 91l3 5-3 6-3-6ZM157 91l3 5-3 6-3-6Z"/></g>
      <circle cx="115" cy="92" r="25" stroke="url(#${k}g)" stroke-width="2.2" fill="${base}"/>
      <circle cx="115" cy="92" r="21" stroke="#ffe4aa" stroke-width=".8" fill="none"/>
      <g transform="translate(115 92) scale(.71)" fill="url(#${k}g)">${emblems[i]}</g>
      <path d="M58 74Q61 87 70 101" stroke="#ffeed8" stroke-width="5" stroke-linecap="round" opacity=".27" fill="none"/>
      </g>
      <g class="tea-treat" fill="url(#${k}c)" stroke="#fff0bf" stroke-width="2">
        <path d="M86 83 56 64 52 106 86 96ZM144 83 174 64 178 106 144 96Z"/>
        <circle cx="115" cy="89" r="31"/>
        <path d="M82 89Q107 87 114 58M88 106Q122 96 132 64M105 117Q139 97 144 83" stroke="#d63a6d" stroke-width="7" fill="none"/>
        <path d="M80 39l3 11 9 3-9 3-3 11-3-11-9-3 9-3ZM154 102l3 10 9 3-9 3-3 10-3-10-9-3 9-3Z" fill="#fff"/>
      </g>
    </svg>`;
  }
  
const shuffle=a=>{let b=a.slice();for(let i=b.length-1;i;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
const signs=[['点头',0,'nod'],['眨眼',2,'lean'],['鼓腮',5,'poke'],['偷笑',7,'giggle'],['侧目',3,'peek'],['歪头',9,'tilt']]
const titles=['初遇','熟悉','共犯','小恶魔','女王']
function puzzle(tier,r){
 const n=[3,3,4,5,5][tier],ids=Array.from({length:n},(_,i)=>i),[answer,...others]=shuffle(ids)
 // After accounting for each statement's truth value, its candidates
 // intersect the other set at just the hidden cup.
 const boundary=Math.floor(n/2),sets=[[answer,...others.slice(0,boundary)],[answer,...others.slice(boundary)]]
 if(tier===0&&r===1)sets[0]=[answer]
 const truth=tier===0?[true,true]:[Math.random()<.5,Math.random()<.5]
 const [yes,no]=tier<2?signs:shuffle(signs)
 const clues=sets.map((good,i)=>{
  const included=ids.filter(x=>good.includes(x)===truth[i])
  const neg=included.length>n/2||included.length===n/2&&Math.random()<.5
  const shown=shuffle(neg?ids.filter(x=>!included.includes(x)):included)
  return {line:neg&&shown.length>1?shown.map(x=>names[x]).join('、')+'都没糖':'糖'+(neg?'不':'')+'在'+shown.map(x=>names[x]).join('或')+'杯',neg,shown,sign:truth[i]?yes:no}
 })
 return {n,answer,truth,clues,ids,yes,no}
}
window.teaPuzzle=puzzle
window.startTea=ctx=>{
 const tier=ctx.tier||0,root=ctx.root,board=document.createElement('section')
 board.className='tea-board';root.append(board)
 board.innerHTML=`<div class="tea-rim"></div><div class="tea-surface">
 <div class="tea-hud"><span class="tea-turn"></span><strong></strong><span class="tea-hearts"></span></div>
 <div class="tea-set"></div><div class="tea-note"><div class="tea-clues" aria-live="polite"></div><div class="tea-actions"></div></div></div>`
 const el=s=>board.querySelector(s),line=el('.tea-clues'),actions=el('.tea-actions'),set=el('.tea-set')
 let round=0,score=0,lives=3,bonus=0,asked,seen,challenge,trial,probing,q,done=false,locked=false,zoomTimer,order,watches
 function speak(i){
  const {line,sign}=q.clues[i]
  ctx.say('「'+line+'。」',sign[1],sign[2],sign[1]===3?-.85:0)
 }
 function zoom(on){
  clearTimeout(zoomTimer);document.body.classList.toggle('examining',on)
  if(on)zoomTimer=setTimeout(()=>zoom(false),2350)
 }
 function hearts(){el('.tea-hearts').innerHTML='♥'.repeat(lives)+'<i>'+'♥'.repeat(3-lives)+'</i>'}
 function info(){
  const verdict=challenge===null?'':challenge?' · 质疑成功 +3':' · 她说的是真话'
  line.innerHTML=`<div class="tea-rule">${tier?q.yes[0]+'为真 · '+q.no[0]+'为假':'她只说真话'}${verdict}</div>`+
   q.clues.slice(0,asked?2:1).map((c,i)=>`<div class="testimony">${i?'②':'①'} ${c.line} <b>${seen[i]?c.sign[0]:''}</b></div>`).join('')
  actions.innerHTML=''
  function act(cls,label,fn,disabled=false){
   const b=document.createElement('button');b.className='tea-'+cls;b.textContent=label;b.disabled=disabled
   b.onclick=()=>{if(!locked){ctx.sound('tap');fn()}};actions.append(b)
  }
  act('observe',tier===4?'观察 ×'+watches:'观察',()=>{if(tier===4)watches--;const i=asked&&(!seen[1]||seen[0])?1:0;seen[i]=true;zoom(true);speak(i);info()},tier===4&&!watches)
  act('ask',asked?'重听②':'追问',()=>{asked=true;speak(1);info()})
  act('dispute',challenge===null?'质疑①':challenge?'识破了':'她没骗你',()=>{
    challenge=!q.truth[0];if(challenge)bonus+=3
    seen[0]=true;info();ctx.say(challenge?'你连这都发现啦？':'冤枉！第一句可是真的。',challenge?10:5,challenge?'recoil':'stamp')
  },challenge!==null||seen[0]||tier===0)
  act('probe',trial!==null?names[trial]+'已试':probing?'取消试探':'试探',()=>{
    probing=!probing;set.classList.toggle('probing',probing);info()
    ctx.say(probing?'选一杯试探我吧，这次不揭晓。':'好啦，选你相信的那一杯吧。',7,'tilt')
  },trial!==null)
 }
 function next(){
  round++;q=puzzle(tier,round);watches=1;seen=[false,false];asked=probing=false;trial=challenge=null;locked=false
  order=shuffle(q.ids);board.dataset.count=q.n;set.style.setProperty('--cups',q.n)
  el('.tea-turn').textContent=titles[tier]+' '+round+'/5';el('strong').textContent='找出藏糖的茶杯';hearts()
  set.innerHTML=q.ids.map(i=>`<button class="tea-cup" data-teacup="${i}" style="--slot:${order.indexOf(i)}" aria-label="${names[i]}杯">${porcelain(i)}<span class="tea-name">${names[i]}</span></button>`).join('')
  Array.from(set.children).forEach((b,i)=>b.onclick=()=>choose(i));info();speak(0)
  if(tier>=2&&round>1&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
   order=shuffle(q.ids);requestAnimationFrame(()=>{if(!board.isConnected)return;Array.from(set.children).forEach((b,i)=>b.style.setProperty('--slot',order.indexOf(i)))})
  }
 }
 function choose(i){
  if(locked||done)return
  zoom(false)
  if(probing){
   trial=i;probing=false;set.classList.remove('probing');set.children[i].classList.add('tested')
   const nervous=(i===q.answer)!==(tier>=3&&Math.random()<.42)
   ctx.say(nervous?'诶？真的想选这杯吗？':'嗯哼，随你呀。',nervous?10:7,nervous?'recoil':'giggle',(order.indexOf(i)/(q.n-1)-.5)*2)
   el('strong').textContent=nervous?'她慌了'+(tier>=3?' · 可能装的':' · 就是这杯'):'她很淡定'+(tier>=3?' · 可能装的':' · 这杯没糖')
   ctx.sound('magic');info();return
  }
  locked=true;const good=q.answer===i
  if(good)score++;else lives--
  hearts();ctx.sound(good?'win':'miss')
  ctx.say(good?['我藏得还不够好吗？','不许笑我！','哼，糖归你了。','再来一杯？','好吧，你赢啦！'][round-1]:'嘻嘻，这颗糖归我咯！',good?[8,10,5,12,6][round-1]:7,good?'stamp':'giggle')
  Array.from(set.children).forEach((b,j)=>{b.disabled=true;b.classList.add(j===q.answer?'tea-found':i===j?'tea-wrong':'tea-dim')})
  el('strong').textContent=(good?'猜对了':'猜错了')+' · '+names[q.answer]+'杯'
  line.innerHTML=`<div class="tea-rule">两条线索只剩${names[q.answer]}杯</div>`+q.clues.map((c,j)=>`<div class="testimony">${c.line} · ${c.sign[0]}（${q.truth[j]?'真':'假'}）</div>`).join('')
  const over=round===5||!lives
  actions.innerHTML=`<button class="tea-next">${over?'茶会结算':'下一杯'}　›</button>`
  el('.tea-next').onclick=()=>{
   if(done)return
   if(!over)return next()
   done=true;const won=lives>0
   ctx.finish({score,total:5,won,coins:5+score*(6+tier*2)+bonus+(won?10:0),heart:1+score+(won?4:0),
    title:score===5?'读心高手':won?'茶会赢家':'糖果被偷走了',text:titles[tier]+'茶会 · 猜中 '+score+' 杯'+(bonus?'，质疑额外赚到 '+bonus+' 金币。':'。')+(won?'今晚的最后一颗糖，留给你。':'先观察第一句，再追问和观察第二句。')})
  }
 }
 next();return ()=>{done=true;zoom(false);board.remove()}
}
})();

