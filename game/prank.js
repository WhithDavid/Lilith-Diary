/* Lilith's five tricks. The active stage owns one foreground-only clock. */
(() => {
  'use strict';
  const pick = n => Math.floor(Math.random() * n);
  function shuffled(items) {
    const copy = items.slice();
    for (let i = copy.length-1; i > 0; --i) {
      const k=pick(i+1);
      [copy[i], copy[k]] = [copy[k], copy[i]];
    }
    return copy;
  }
  const rules = [
    ['月下铃声', '月亮出现后再按铃，别信她的倒数。','我数到一，你就按！',2],
    ['偷心换位', '记住爱心牌，等换位结束后找出它。','这次，眼睛可别眨哦。',0],
    ['口是心非', '点和提示图案相同的牌，连续答对两次。','看字就够了，相信我嘛。',3],
    ['魔镜回声', '记住三个亮起的图案，再按原顺序点亮。','我会悄悄点两次同一张吗？',1],
    ['谢幕陷阱', '别急着结算。等三颗心出现，只点长着双翼的那颗。','恭喜通关！快来领奖吧。',6]
  ];
  const shapes=['moon','heart','star','bat'];
  const labels={moon:'月亮',star:'星星',heart:'爱心',bat:'蝙蝠',bell:'铃铛',both:'双翼心',left:'左翼心',right:'右翼心'};
  const intro=['moon','heart','bat','star','both'];
  const positive=['哼，你还挺沉得住气。','藏在哪儿都逃不过你。','连我说的话都不信了？','下次我要多敲两下！','我的最后一招也被破解啦！'];
  const negative=['嘿嘿，被我的倒数骗了吧？','爱心已经溜走啦！','都说了要听我的嘛。','魔镜把你的记忆偷走啦。','还以为真的结束了？'];
  const art = `<svg class="prank-defs" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><defs>
    <linearGradient id="prank-gilt" x2=".34" y2="1"><stop stop-color="#fffce3"/><stop offset=".39" stop-color="#ffc674"/><stop offset=".65" stop-color="#db8052"/><stop offset="1" stop-color="#ffdf9b"/></linearGradient>
    <linearGradient id="prank-garnet" x1=".4" y1="0" x2=".6" y2="1"><stop stop-color="#ffb4cf"/><stop offset=".38" stop-color="#fa658e"/><stop offset=".8" stop-color="#b51d54"/><stop offset="1" stop-color="#fd7094"/></linearGradient>
    <linearGradient id="prank-amethyst" x2=".1" y2="1"><stop stop-color="#f5ceff"/><stop offset=".6" stop-color="#a474ca"/><stop offset="1" stop-color="#602c76"/></linearGradient>
    <g id="prank-wing"><path fill="url(#prank-amethyst)" stroke="#ffdea6" stroke-width="2.3" d="M53 56 Q29 29 4 29 Q16 40 9 52 Q23 49 24 65 Q35 59 39 73 L52 67Z"/><path fill="none" stroke="#512451" stroke-width="2" opacity=".52" d="M12 35 Q30 41 46 59 M27 61 Q31 55 25 46"/></g>
    <g id="prank-heart-gem"><path d="M60 98 23 64 C-6 34 31 0 60 30 C89 0 126 34 97 64Z" fill="url(#prank-garnet)" stroke="#ffdeb3" stroke-width="4" stroke-linejoin="round"/><path d="m60 87-32-28q31 13 64 0Z" fill="#9c104f" opacity=".48"/><path d="M24 41 Q32 20 49 32" stroke="#ffe7e7" stroke-width="6" stroke-linecap="round" fill="none"/><path fill="#fff6cb" d="m83 30 3 10 10 3-10 3-3 10-3-10-10-3 10-3Z"/></g>
    <g id="prank-icon-heart"><use href="#prank-heart-gem"/></g>
    <g id="prank-icon-both"><use href="#prank-wing"/><use href="#prank-wing" transform="translate(120) scale(-1 1)"/><use href="#prank-heart-gem" transform="translate(33 33) scale(.45)"/></g>
    <g id="prank-icon-left"><use href="#prank-wing"/><use href="#prank-heart-gem" transform="translate(33 33) scale(.45)"/></g>
    <g id="prank-icon-right"><use href="#prank-wing" transform="translate(120) scale(-1 1)"/><use href="#prank-heart-gem" transform="translate(33 33) scale(.45)"/></g>
    <g id="prank-icon-moon"><path fill="url(#prank-gilt)" stroke="#ffebbf" stroke-width="3" d="M70 13 A46 46 0 1 0 107 71 A38 38 0 0 1 70 13Z"/><path fill="none" stroke="#ffecbf" stroke-width="3" stroke-linecap="round" d="M26 46 Q32 30 50 24 M24 57v6"/><path fill="#ffd893" d="m80 25 5 14 14 4-14 5-5 15-5-15-13-5 13-4Z"/><path fill="#ffb3c8" d="m103 15 2 7 7 2-7 3-2 7-2-7-7-3 7-2Z"/></g>
    <g id="prank-icon-star"><path fill="url(#prank-gilt)" stroke="#ffecc4" stroke-width="4" stroke-linejoin="round" d="m60 8 15 33 36 4-27 24 8 36-32-19-32 19 8-36L9 45l36-4Z"/><path fill="#fff2d7" d="m60 8 0 52-15-19ZM9 45l51 15-24 9Zm51 15v26l-32 19Zm0 0 24 9 8 36Zm0 0 15-19 36 4Z"/><path fill="#d87b77" d="m60 36 5 19 13 5-13 4-5 17-5-17-14-4 14-5Z"/></g>
    <g id="prank-icon-bat" transform="translate(0 6)"><use href="#prank-wing"/><use href="#prank-wing" transform="translate(120) scale(-1 1)"/><path fill="#4a275b" stroke="#f0caed" stroke-width="3" stroke-linejoin="round" d="m40 25 13 12q7-4 14 0l13-12-2 23q10 18-18 35-28-17-18-35Z"/><path stroke="#fff1ae" stroke-width="5" stroke-linecap="round" d="m51 53 2 2m16-2-2 2"/><path fill="#fd93ba" d="m60 61 4 1-4 4-4-4Z"/></g>
    <g id="prank-icon-bell"><g fill="url(#prank-gilt)" stroke="#ffebc1" stroke-width="3.5"><circle cx="60" cy="91" r="10"/><path d="M21 88Q34 76 34 55C34 17 86 17 86 55Q86 75 99 88Z"/><circle cx="60" cy="20" r="7"/></g><path d="M46 53Q46 43 55 40" fill="none" stroke="#fff5ca" stroke-linecap="round" stroke-width="5"/><path fill="#b63261" d="m59 25-22-12 1 24 21-7 22 7 1-24Z"/></g>
    <g id="prank-icon-seal" stroke="#edbc9b" fill="none" stroke-width="2"><path d="m60 8 40 52-40 52-40-52Z"/><path d="M60 25Q60 58 31 60Q60 62 60 95Q60 62 89 60Q60 58 60 25Z" fill="#efacc4"/><circle cx="60" cy="60" r="11" fill="#602847"/></g>
  </defs></svg>`;
  const icon = (kind)=>`<svg viewBox="0 0 120 120" aria-hidden="true" class="prank-icon"><use href="#prank-icon-${kind}"/></svg>`;
  const two=n=>String(n).padStart(2,'0');
  const f='prank-';
  const flourish=`<svg class="prank-fleur" viewBox="0 0 104 93" fill="none" stroke="currentColor" stroke-linecap="round" aria-hidden="true"><path d="M2 77Q3 18 43 15Q66 14 57 28Q50 36 44 28Q40 20 49 21M6 54Q18 44 18 30Q19 3 99 2M23 42Q30 19 37 28T23 42M55 10H87"/><path fill="currentColor" d="m14 14 2 8 7 2-7 2-2 8-2-8-7-2 7-2Zm55-7 3 3-3 3-3-3Z"/></svg>`;
  rules.push(
    ['偷吃蛋糕','她转身时点蛋糕，吃到三口。她回头就要停手。','我的草莓呢？',9],
    ['魔镜分身','找出头饰与另外两人不同的莉莉丝。','究竟哪个才是我呢？',7],
    ['消失的发卡','记住三面镜子的头饰，找出变了的那一面。','记得看我的发梢。',8],
    ['反向指令','选择箭头的反方向，连续成功三次。','跟着箭头走嘛。',2],
    ['蝙蝠来袭','连续抓住三只蝙蝠，小心别碰到爱心。','我的小跟班可不好抓。',9],
    ['月影弹幕','移动爱心躲开蝙蝠。拖动或按方向键，能受两次伤。','小心我的蝙蝠！',12],
    ['镜中迷局','记住四面镜子的头饰，找出悄悄换装的那一个。','挑出真正的我吧。',7],
    ['谎言契约','金色月亮听正令，粉色爱心听反令。连答四次。','还敢相信我吗？',3],
    ['血月之舞','拖动爱心或按方向键闪避。坚持十五秒，别被击中三次。','捉到你就归我了。',12],
    ['抓住莉莉丝','从四扇窗里抓到莉莉丝三次。别点到蝙蝠。','猜猜接下来我会从哪边探头？',2],
    ['禁止心动','星星经过金色区域时按节拍。五拍中命中三次。','别听我的倒数哦。',8],
    ['人偶捉迷藏','她躲进了房间。找出露出双眼的小人偶两次。','你找不到我的。',15],
    ['最后的恶作剧','只点真正的金色星星。按钮会换位，连续点中三次。','最后一次，真的！',11])
  intro.push('cake','mirror','crown','moon','bat','heart','mirror','both','bat','heart','star','moon','star')
  const lastSets={}
  window.startPrank = function startPrank(ctx) {
    const boss=!!ctx.boss,endless=!!ctx.endless
    const pool=[...Array.from({length:11},(_,i)=>i),14,15,16,17]
    function draw(){
      const a=shuffled(pool),last=lastSets[endless?'loop':'classic']||[]
      if(last.includes(a[0])){const j=a.findIndex(k=>!last.includes(k));if(j>0)[a[0],a[j]]=[a[j],a[0]]}
      const poolFinal=[4,10,17]
      const first=a.filter(i=>!poolFinal.includes(i)).slice(0,4)
      const fin=a.filter(i=>poolFinal.includes(i)).find(i=>!last.includes(i))
      const hand=first.concat(fin??10)
      lastSets[endless?'loop':'classic']=hand;return hand
    }
    const deck=boss?[11,12,13]:draw()
    const panel=document.createElement('section');
    panel.className='prank-panel';
    panel.setAttribute('aria-label','恶作剧挑战');
    panel.innerHTML=art+flourish+flourish+`
      <div class="prank-head">
        <span class="prank-count"></span>
        <strong class="prank-title"></strong>
        <span class="prank-track"></span>
      </div>
      <div class="prank-rule" aria-live="polite"></div>
      <div class="prank-board"></div>
      <div class="prank-foot"></div>
      <div class="prank-clock" hidden><i></i></div>`;
    ctx.root.appendChild(panel);
    const $=name=>panel.querySelector('.'+f+name);
    const head=$('title'), count=$('count'), track=$('track'), rule=$('rule'),board=$('board'),foot=$('foot'), clock=$('clock');
    let idx=deck[0],pos=0,best=0,streak=0,wrong=0,results=[],disposed=false,elapsed=0,last=0,raf=0,onTick=null,accept=null;
    let score=()=>results.filter(Boolean).length;
    const tell=(line,expression,motion='nod',gaze=0)=>ctx.say(line,expression,motion,gaze);
    const button=(label,cls)=>`<button type="button" class="prank-action prank-${cls}">${label}</button>`;
    const note=(html)=>{ foot.innerHTML=`<div class="prank-note">${html}</div>`; };
    const badge=(kind)=>`<div class="prank-emblem">${icon(kind)}</div>`;
    function header(){
      count.textContent=endless?'第 '+(pos+1)+' 幕':boss?'第 '+two(pos+1)+' / 03 幕':'第 '+two(pos+1)+' / 05 幕';
      panel.dataset.game=idx;panel.dataset.pos=pos;
      head.textContent=rules[idx][0];
      track.innerHTML=endless?'连胜 '+streak:deck.map((_,n)=>`<b class="prank-${n<results.length?(results[n]?'hit':'lost'):n===pos?'now':'future'}"></b>`).join('');
      track.setAttribute('aria-label','已成功 '+score()+' 幕');
    }
    function stop(){
      cancelAnimationFrame(raf);panel.classList.remove('field');panel.onpointermove=panel.onpointerdown=null;board.onpointermove=board.onpointerdown=null;board.classList.remove('arena');onTick=null;accept=null;clock.hidden=true;
    }
    function advance(now){
      if(disposed||!onTick||document.hidden)return;
      elapsed+=Math.max(0,now-last);last=now;
      onTick(elapsed);
    }
    function tick(){
      advance(performance.now());
      if(onTick&&!document.hidden)raf=requestAnimationFrame(tick);
    }
    function visibility(){
      cancelAnimationFrame(raf);
      if(!document.hidden&&onTick){last=performance.now();raf=requestAnimationFrame(tick)}
    }
    function timer(start,duration){
      if(elapsed<start)return false;
      const left=Math.max(0,1-(elapsed-start)/duration);
      clock.hidden=false;
      clock.firstElementChild.style.transform='scaleX('+left+')';
      clock.classList.toggle('prank-low',left<.3);
      return left===0;
    }
    function displayIntro(){
      stop();header();panel.dataset.step='ready';
      const [,hint,speech,expression]=rules[idx];
      rule.textContent=hint;
      board.innerHTML=idx===5||idx===6||idx===7||idx===11?`<img class="prank-art" src="${window.items[idx===5?'cake':idx===7?'crown':'dress']}" alt="">`:badge(intro[idx]);
      foot.innerHTML=button(pos===0?(boss?'迎接血月':'开始挑战'):'准备好了','go')+
        (pos===0?'<span class="prank-goal">'+(boss?'三幕全胜解锁血月礼装':endless?'失误两次后结算':'五幕中赢三幕即可过关')+'</span>':'');
      tell(speech,expression);
      $('go').onclick=begin;
    }
    function begin(){
      if(disposed||panel.dataset.step!=='ready')return;
      panel.dataset.step='play';elapsed=0;
      ctx.sound('tap');
      if(boss)ctx.cue?.(['magic','deal','battle'][pos]);
      [bell,shuffle,mislead,echo,ending,cake,mirror,mirror,opposite,bats,dodge,mirror,opposite,dodge,chase,rhythm,hide,finalTrick][idx]();
      last=performance.now();tick();
    }
    function settle(ok,reason){
      if(disposed||panel.dataset.step!=='play')return;
      stop();panel.dataset.step=ok?'win':'loss';results.push(ok);if(ok)streak++;else{streak=0;wrong++}best=Math.max(streak,best);header();
      tell((ok?positive:negative)[idx]||(ok?'这都能被你发现？':'再来呀，我等着呢。'),ok?[4,5,8,10,2,13,11,9,5,4,14,10,9,6,13,11,10,14][idx]:7,ok?'recoil':'giggle');
      ctx.sound(ok?'win':'miss');
      if(!ok)ctx.cue?.(pos%2?'wink':'laugh');
      board.innerHTML=`<div class="prank-outcome">${icon(ok?'star':'bat')}<strong>${ok?'识破了！':'中计了…'}</strong></div>`;
      rule.textContent=reason;
      const over=endless?wrong>=2:pos===deck.length-1;
      foot.innerHTML=button(over?'查看战果':'下一幕','next')+(endless&&!over?'<button class="prank-bank linebtn">收下奖励</button>':'');
      function collect(){
        if(disposed||panel.dataset.step==='finished')return
        panel.dataset.step='finished'
        const n=score(),won=boss?n===3:n>=3,perfect=won&&n===results.length
        ctx.finish({score:n,combo:best,total:results.length,won,coins:5+n*(boss?14:7)+(won?10:0)+best*2+(perfect?8:0),heart:1+Math.min(n,12)+(won?2:0),
          title:boss?(won?'血月的主人':'还差一步'):(perfect?'完美谢幕':won?'小恶魔认输啦':'这局莉莉丝赢了'),
          text:(boss?(won?'获得血月礼装、绯月夜景和隐藏日记。':'三幕全胜就能获得血月礼装。'):'最高连胜 '+best+' 幕，连胜奖励 '+(best*2)+' 金币。')+(perfect?' 全胜再加 8 金币！':'')})
      }
      if($('bank'))$('bank').onclick=collect
      $('next').onclick=()=>{
        if(disposed||!['win','loss'].includes(panel.dataset.step))return
        if(over)return collect()
        pos++;if(pos===deck.length)deck.push(...draw())
        idx=deck[pos];displayIntro()
      }
    }
    function choose(n){
      const fn=accept;
      if(!fn||disposed||document.hidden)return;
      advance(performance.now());
      if(fn===accept)fn(n);
    }
    function key(e){
      if(disposed||e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey||e.repeat&&![10,13].includes(idx)||!accept)return;
      if((idx===10||idx===13)&&['ArrowLeft','ArrowRight','a','d'].includes(e.key)){e.preventDefault();choose(['ArrowLeft','a'].includes(e.key)?0:1);return}
      if(/^[1-4]$/.test(e.key)){e.preventDefault();choose(Number(e.key)-1)}
    }
    function row(kinds,texts,locked=false){
      board.innerHTML='<div class="prank-row">'+kinds.map((type,i)=>`<button type="button" class="prank-card" data-index="${i}" aria-label="${labels[type]||'牌背'}${idx===1?' '+texts[i]:''}，第 ${i+1} 张" ${locked?'disabled':''}>${icon(type)}<span>${texts[i]}</span></button>`).join('')+'</div>';
      const buttons=[...board.querySelectorAll('button')];
      buttons.forEach((b,i)=>{b.onclick=()=>choose(i)});
      return buttons;
    }
    function bell(){
      let phase=-1;
      const moonAt=2380+pick(1100),length=2950,decoys=shuffled(['bat','heart','star']);
      foot.innerHTML=button(icon('bell')+'按铃','ring');$('ring').onclick=()=>choose(0);
      accept=n=>{if(n===0) settle(elapsed>=moonAt,elapsed>=moonAt?'月亮升起来的那一刻，你按响了铃。':'按得太早啦，月亮还没出现。')};
      onTick=t=>{
        const part=t<710?0:t<1420?1:t<moonAt?2:3;
        if(part!==phase){
          phase=part;
          board.innerHTML=badge(part===3?'moon':decoys[part]);
          tell(['三……','二……','一！快按呀！','咦，怎么没上当？'][part],[1,3,2,4][part]);
          if(part===3){rule.textContent='月亮出现了，快按铃！';ctx.sound('magic')}
        }
        if(timer(moonAt,length))settle(false,'铃声晚了一点。看到月亮就可以按了。');
      };
    }
    function shuffle(){
      const target=pick(3),cards=['A','B','C'];
      const swaps=[[0,1],[1,2],[0,2]];
      const moves=shuffled(swaps);moves.push(swaps[pick(3)]);
      const duration=860,hideAt=1800,start=2240,openAt=start+duration*moves.length;
      const order=[0,1,2],history=[order.slice()];
      for(let [a,b] of moves){[order[a],order[b]]=[order[b],order[a]];history.push(order.slice())}
      const final=order.indexOf(target),names=['左边','中间','右边'];
      let nodes=row(cards.map((_,i)=>i===target?'heart':'seal'),cards,true),step=-1;
      const holder=$('row');holder.classList.add('prank-shuffle');
      const pose=(node,slot,y=0,front=false)=>{
        node.style.left=(slot+.5)*100/3+'%';
        node.style.transform='translate(-50%,'+y+'%)';
        node.style.zIndex=front?'2':'1';
      };
      nodes.forEach((n,i)=>pose(n,i));
      note('记住这张爱心牌');
      tell('可要认真看好哦。',2);
      onTick=t=>{
        if(t>=openAt){
          if(!accept){
            const finalCards=row(order.map(()=>'seal'),['左','中','右']);
            $('row').classList.add('prank-shuffle');
            finalCards.forEach((node,i)=>pose(node,i));
            note('点选藏有爱心的牌');
            tell('我猜是这张！',3,'lean',final===0?1:-1);
            accept=n=>{if(n<3)settle(n===final,'爱心藏在'+names[final]+'的牌里。')};
          }
          if(timer(openAt,6700))settle(false,'时间到，爱心在'+names[final]+'的牌里。');
          return;
        }
        if(t<hideAt)return;
        if(step===-1){
          nodes[target].innerHTML=icon('seal')+'<span>✦</span>';
          nodes[target].setAttribute('aria-label','牌背 '+cards[target]);
          nodes.forEach(b=>{b.lastElementChild.textContent='✦';b.setAttribute('aria-label','牌背')});note('正在换位…');step=0;
          tell('转个圈，藏起来。',0);
        }
        if(t<start)return;
        const i=Math.floor((t-start)/duration),f=Math.min(1,((t-start)%duration)/(duration-110)),p=.5-.5*Math.cos(f*Math.PI);
        if(i+1!==step){ctx.sound('tap');step=i+1}
        nodes.forEach((node,id)=>{
          let prev=history[i].indexOf(id),next=history[i+1].indexOf(id);
          pose(node,prev+(next-prev)*p,Math.sign(next-prev)*Math.sin(f*Math.PI)*16,next<prev);
        });
      };
    }
    function mislead(){
      let round=0;
      const goals=shuffled(shapes);
      function deal(){
        const picks=shuffled(shapes),goal=goals[round],answer=picks.indexOf(goal);
        const names=picks.map((_,i)=>labels[picks[(i+1)%4]]);
        rule.innerHTML='只看图案，找出 '+icon(goal)+' '+labels[goal]+'　'+(round+1)+' / 2';
        row(picks,names);note('别被牌上的字带偏');
        tell('就选写着「'+labels[goal]+'」的呀！',round?1:3,'lean',picks.indexOf(goal)===0?1:-1);
        const activeAfter=elapsed+170;
        accept=n=>{
          if(elapsed<activeAfter)return;
          if(n!==answer)settle(false,'你点到了'+labels[picks[n]]+'。这一题要找的是'+labels[goal]+'图案。');
          else if(++round===2)settle(true,'两次都选对了，假标签没能骗到你。');
          else {ctx.sound('magic');deal()}
        };
      }
      deal();onTick=()=>{if(timer(0,9000))settle(false,'时间到了。图案才是线索，文字不算数。')};
    }
    function echo(){
      const cards=shuffled(shapes),seq=[pick(4),pick(4),pick(4)];
      if(seq[0]===seq[1])seq[1]=(seq[0]+1+pick(3))%4;
      const show=seq.map(i=>labels[cards[i]]).join(' → ');
      let nodes=row(cards,cards.map(k=>labels[k]),true),cursor=0,previous=-1;
      const readyAt=3370;
      note('先记住亮起的顺序');tell('跟着我，别跟丢啦。',0);
      function progress(){note('轮到你了　'+cursor+' / 3')}
      onTick=t=>{
        if(t<readyAt){
          const k=Math.floor((t-350)/925);
          const active=k<0||k>=3||(t-350)%925>=715?-1:seq[k];
          if(previous!==active){
            previous=active;nodes.forEach((b,i)=>b.classList.toggle('prank-lit',i===active));
            if(active!==-1){note('记住第 '+(k+1)+' 个　'+labels[cards[active]]);ctx.sound('magic')}
          }
          return;
        }
        if(!accept){
          nodes.forEach(b=>{b.disabled=false;b.classList.remove('prank-lit')});
          progress();tell('按刚才的顺序点哦。',2);
          accept=n=>{
            if(n!==seq[cursor])return settle(false,'刚才的顺序是　'+show);
            cursor++;if(cursor===3)return settle(true,'完全正确　'+show);
            nodes.forEach((b,i)=>{b.classList.toggle('prank-marked',i===n)});
            ctx.sound('tap');progress();
          };
        }
        if(timer(readyAt,8050))settle(false,'慢了一步。顺序是　'+show);
      };
    }
    function ending(){
      const picks=shuffled(['both','left','right']),goal=picks.indexOf('both'),reveal=2050+pick(1100);
      board.innerHTML='<div class="prank-fake">'+icon('star')+'<strong>挑战结束</strong></div>';
      foot.innerHTML=button('立即结算','fake-end');
      $('fake-end').onclick=()=>choose(0);
      tell('点一下，金币翻倍！',1);
      accept=()=>settle(false,'结算按钮是假的，双翼心还没出现。');
      let open=false;
      onTick=t=>{
        if(t<reveal)return;
        if(!open){
          open=true;
          row(picks,['Ⅰ','Ⅱ','Ⅲ']);note('找出左右都有翅膀的爱心');
          tell('等等，这才是最后一题！',4,'jump');
          ctx.sound('magic');
          accept=n=>{if(n<3)settle(goal===n,goal===n?'假结算和单翼心都没骗过你！':'只有第 '+(goal+1)+' 颗心有两只翅膀。')};
        }
        if(timer(reveal,5600))settle(false,'时间到了。这次双翼心在第 '+(goal+1)+' 张牌上。');
      };
    }
    
    function cake(){
      board.innerHTML='<button class="sweet"><img src="'+window.items.cake+'" alt="偷吃一口"></button>'
      let bites=0,prev=-1,phase=0,period=2940+pick(450)
      const b=board.firstChild
      b.onclick=()=>choose(0)
      accept=i=>{
        if(i!==0||b.disabled)return
        if(phase!==1)return settle(false,'被抓住了！等她转过身再偷吃。')
        b.disabled=true;ctx.sound('magic')
        if(++bites>=3)return settle(true,'三口吃完，盘子里只剩一颗草莓。')
        note('已经偷吃 '+bites+' 口，等她下次转身。')
        b.firstChild.style.transform='scale('+(1-.17*bites)+')'
      }
      onTick=t=>{
        let s=t%period
        phase=s<950?0:s<period-380?1:2
        if(prev!==phase){
          prev=phase
          if(phase===1)b.disabled=false
          rule.textContent=['她正看着你','她转身了！点一次蛋糕','她要回头了，停！'][phase]
          tell(['一口也不许吃。','窗外是谁呀？','我听到声音了。'][phase],[1,3,4][phase],phase===1?'turn':'nod')
          if(!b.disabled)note('偷吃 '+bites+' / 3　每次转身只能吃一口')
        }
        if(timer(0,period*5))settle(false,'她把蛋糕藏起来啦。')
      }
    }
    function mirror(){
      const memory=idx!==6,n=idx===11?4:3,where=pick(n),all=shuffled([0,1,2,3]),base=all[0]
      const before=all.slice(0,n),after=memory?before.slice():Array(n).fill(base)
      after[where]=memory?all[(where+1+pick(3))%4]:all[1]
      const portraits=ctx.photos()
      const show=(arr,lock)=>{
        board.innerHTML='<div class="reflections">'+arr.map((i,j)=>`<button class="mirror" ${lock?'disabled':''} aria-label="第 ${j+1} 面镜子"><img src="${portraits[i]}" alt=""><span>${['Ⅰ','Ⅱ','Ⅲ','Ⅳ'][j]}</span></button>`).join('')+'</div>'
        board.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>choose(i))
      }
      const openAt=memory?(boss?4300:3300):0
      let hidden=false
      if(memory){show(before,true);note('记住每面镜子里的头饰');tell('把每个我，都记住哦。',8,'tilt')}
      onTick=t=>{
        if(memory&&!hidden&&t>=openAt-440){hidden=true;board.innerHTML=badge('moon')}
        if(!accept&&t>=openAt){
          show(after,false);note(memory?'哪一面换了头饰？':'哪一面的头饰和别人不同？')
          tell('是左边吗？还是右边？',7,'giggle')
          accept=i=>{if(i<n)settle(i===where,'第 '+(where+1)+' 面镜子里的我'+(memory?'换了头饰。':'与众不同。'))}
        }
        if(timer(openAt,7000))settle(false,'时间到，答案是第 '+(where+1)+' 面镜子。')
      }
    }
    function opposite(){
      let phase=0,now=0,goal=0
      const arrows=['←','↑','↓','→']
      function deal(){
        const reverse=!boss||Math.random()<.5,value=pick(4)
        goal=reverse?3-value:value
        rule.innerHTML=icon(reverse?'heart':'moon')+(reverse?' 反向 ':' 同向 ')+'<b class="arrow">'+arrows[value]+'</b>　'+(phase+1)+' / '+(boss?4:3)
        board.innerHTML='<div class="dirkeys">'+arrows.map(a=>'<button>'+a+'</button>').join('')+'</div>'
        board.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>choose(i))
        note(boss?'月亮同向　·　爱心反向':'点击与提示相反的方向')
        tell('我选 '+arrows[(goal+1+pick(3))%4]+'！',3,'peek',value===0?-1:1)
      }
      deal()
      accept=i=>{
        if(elapsed<now)return
        if(i!==goal)return settle(false,'刚才要选 '+arrows[goal]+'，记得看清契约。')
        if(++phase===(boss?4:3))return settle(true,'没有一条假指令骗过你。')
        now=elapsed+180;ctx.sound('tap');deal()
      }
      onTick=()=>{if(timer(0,boss?12000:10400))settle(false,'时间到了，下一次再来。')}
    }
    function bats(){
      let phase=-1,caught=0,target=pick(4),active=false
      accept=i=>{
        if(!active)return
        if(i!==target)return settle(false,'碰到爱心了。等蝙蝠出现再点。')
        active=false;ctx.sound('pat')
        if(++caught===3)return settle(true,'三只蝙蝠全都抓到啦！')
        board.querySelectorAll('button')[target].style.opacity=.12;note('已抓到 '+caught+' / 3')
      }
      onTick=t=>{
        if(Math.floor(t/1420)!==phase){
          phase=Math.floor(t/1420);target=(target+1+pick(3))%4;active=true
          const list=Array(4).fill('heart');list[target]='bat'
          row(list,['Ⅰ','Ⅱ','Ⅲ','Ⅳ']);note('已抓到 '+caught+' / 3')
        }
        if(timer(0,8550))settle(false,'小蝙蝠全飞走了。')
      }
    }
    function dodge(){
      panel.classList.add('field');board.classList.add('arena')
      board.innerHTML='<canvas class="shower" aria-label="拖动爱心闪避蝙蝠"></canvas>'
      const cv=board.firstChild,g=cv.getContext('2d'),bat=new Image(),heart=new Image()
      bat.src=window.items.bat;heart.src=window.items.heart
      const lanes=boss?9:7,duration=boss?15000:10000
      let shield=!!ctx.shield,lane=Math.floor(lanes/2),damage=0,next=0,safe=0,lastHole=lane,shots=[]
      note('拖动爱心　·　← → 移动')
      const move=e=>{const r=cv.getBoundingClientRect();lane=Math.max(0,Math.min(lanes-1,Math.floor((e.clientX-r.left)*lanes/r.width)))}
      cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);move(e)}
      cv.onpointermove=e=>{if(e.buttons||e.pointerType==='touch')move(e)}
      accept=i=>{if(i<2)lane=Math.min(lanes-1,Math.max(0,lane+(i?1:-1)))}
      onTick=t=>{
        const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return
        if(cv.width!==w*2||cv.height!==h*2){cv.width=w*2;cv.height=h*2;g.scale(2,2)}
        const col=w/lanes,size=Math.min(.88*col,h*.212),y=h-size*.63
        g.clearRect(0,0,w,h)
        for(let i=0;i<lanes;i++){
          g.fillStyle=i===lane?'#f797bf23':(i%2?'#12072344':'#fdf1d607');g.fillRect(i*col,0,col-1,h)
        }
        if(t>=next){
          lastHole=Math.min(lanes-1,Math.max(0,lastHole+pick(3)-1))
          const wall=boss&&t>5500&&pick(3)===0
          const targets=shuffled(Array.from({length:lanes},(_,i)=>i).filter(i=>i!==lastHole&&(!wall||Math.abs(i-lastHole)>1))).slice(0,wall?lanes:boss?4:3)
          shots.push({targets,start:t,d:boss?1840:2050})
          next=t+(boss?1050-295*t/duration:1240)
        }
        for(const wave of shots){
          const py=(t-wave.start)/wave.d*(h+size)-size*.45
          for(const x of wave.targets){
            g.drawImage(bat,(x+.5)*col-size/2,py-size/2,size,size)
            if(t>safe&&x===lane&&Math.abs(py-y)<size*.58){
              safe=t+1250
              if(shield){shield=false;ctx.sound('magic');tell('暗号收到。这一次我替你挡！',2,'jump');continue}
              ctx.sound('miss');damage++;tell('抓住你了！',7,'giggle')
              if(damage===3)return settle(false,'爱心被击中三次，找两排之间的空隙再移动。')
            }
          }
        }
        shots=shots.filter(w=>t-w.start<w.d)
        g.globalAlpha=t<safe?.48:1;g.drawImage(heart,(lane+.5)*col-size/2,y-size/2,size,size);g.globalAlpha=1
        rule.textContent=(shield?'默契护盾　':'')+'♥'.repeat(3-damage)+'　'+Math.max(0,Math.ceil((duration-t)/1000))+' 秒'
        if(timer(0,duration))settle(true,damage?'你穿过了最后一阵蝠群！':'完美闪避，连裙角都没碰到。')
      }
    }


    function chase(){
      const face=ctx.photos()[2]
      let hole=pick(4),caught=0,turn=-1,available=false
      onTick=t=>{
        const round=Math.floor(t/1480)
        if(turn!==round){
          turn=round;available=true;hole=(hole+1+pick(3))%4
          board.innerHTML='<div class="reflections chase">'+[0,1,2,3].map(i=>'<button class="mirror" aria-label="窗户 '+(i+1)+'">'+(i===hole?'<img src="'+face+'" alt="莉莉丝">':icon('bat'))+'</button>').join('')+'</div>'
          board.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>choose(i))
          note('抓住 '+caught+' / 3　·　剩下 '+(6-turn)+' 次机会')
          tell(turn%2?'我在这儿。':'扑空了吗？',turn%2?2:7,'peek',hole<2?-1:1)
        }
        if(timer(0,8880))settle(false,'窗户都关上啦。')
      }
      accept=i=>{
        if(!available)return
        if(i!==hole)return settle(false,'哎呀，摸到小蝙蝠的翅膀了。')
        available=false;ctx.sound('magic');caught++;board.querySelectorAll('button')[hole].style.opacity=.38
        if(caught===3)return settle(true,'一连三次被你抓住，下回我得换个地方藏。')
        note('抓住 '+caught+' / 3')
      }
    }
    function rhythm(){
      const period=1710
      let n=0,attempted=-1,beat=-1,lit=false
      board.innerHTML='<div class="rhythm"><div class="tempo"><i></i><b>'+icon('star')+'</b></div><div class="beats"></div></div>'
      foot.innerHTML=button('按节拍','beat')
      const marker=board.querySelector('.tempo b'),meter=board.querySelector('.beats')
      $('beat').onclick=()=>choose(0)
      accept=i=>{
        if(i||attempted===beat)return
        attempted=beat
        if(lit){n++;ctx.sound('magic')}else ctx.sound('miss')
        meter.textContent=(lit?'正中！':'错过了')+'　已经命中 '+n+' 拍'
        $('beat').disabled=true
      }
      onTick=t=>{
        if(timer(0,5*period))return settle(n>=3,'五拍里跟上了 '+n+' 拍。')
        const part=Math.floor(t/period),f=t%period/period
        if(beat!==part){
          beat=part;meter.textContent='第 '+(beat+1)+' / 5 拍　·　已命中 '+n;$('beat').disabled=false
          tell(['三……','现在！','跟我来！','二……','快按！'][part],part%2?7:2,'tilt')
        }
        marker.style.left=(4+(beat%2?1-f:f)*92)+'%'
        const hit=f>=.36&&f<=.64
        if(hit!==lit){lit=hit;marker.classList.toggle('lit',lit);if(lit)ctx.sound('tap')}
      }
    }
    function hide(){
      const face=ctx.photos()[0]
      let hiding,found=0,nextAt=0
      function place(){
        const old=hiding;do{hiding=pick(6)}while(old===hiding)
        board.innerHTML='<div class="seek">'+[0,1,2,3,4,5].map((i)=>'<button aria-label="查找角落 '+(i+1)+'"><div class="peep"><img src="'+(i===hiding?face:window.items[['gift','bat','dress','cup','book','bat'][i]])+'" alt=""></div></button>').join('')+'</div>'
        board.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>choose(i))
        note('点她藏身的地方　·　'+found+' / 2')
      }
      place()
      accept=i=>{
        if(elapsed<nextAt)return
        if(i!==hiding)return settle(false,'好险，刚才你发现的是我的收藏品。')
        if(++found===2)return settle(true,'第二次连藏好的蝴蝶结也被看见了。')
        ctx.sound('pat');nextAt=elapsed+360;place()
      }
      onTick=()=>{if(timer(0,11700))settle(false,'天黑了，她悄悄跑回去了。')}
    }
    function finalTrick(){
      let n=0,from=-1,goal=-1
      function trick(){
        const a=shuffled(['star','moon','heart','bat']);let i=a.indexOf('star')
        if(i===goal){const k=(i+1)%4;[a[i],a[k]]=[a[k],a[i]];i=k}
        goal=i;from=elapsed
        const keys=row(a,a.map(k=>k==='star'?'别点我':'点这里'))
        keys.forEach((b,i)=>b.classList.add('sway'+(i%2)))
        note('真星星　'+n+' / 3')
        tell(['按写着点这里的。','嘻，换个位置！','这次选爱心吧？'][n],7,'giggle')
      }
      trick()
      accept=i=>{
        if(elapsed-from<200)return
        if(i!==goal)return settle(false,'星星才是开门的钥匙。')
        if(++n===3)return settle(true,'三颗星星都被你拿走啦，今晚认输！')
        ctx.sound('magic');trick()
      }
      onTick=()=>{if(timer(0,8100))settle(false,'最后一颗星星溜走了。')}
    }
    document.addEventListener('visibilitychange',visibility);
    document.addEventListener('keydown',key);
    displayIntro();
    return ()=>{disposed=true;stop();panel.remove();document.removeEventListener('visibilitychange',visibility);document.removeEventListener('keydown',key)};
  };
})();
