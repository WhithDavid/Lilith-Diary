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
  window.startPrank = function startPrank(ctx) {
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
    let idx=0,results=[],disposed=false,elapsed=0,last=0,raf=0,onTick=null,accept=null;
    let score=()=>results.filter(Boolean).length;
    const tell=(line,expression,motion='nod',gaze=0)=>ctx.say(line,expression,motion,gaze);
    const button=(label,cls)=>`<button type="button" class="prank-action prank-${cls}">${label}</button>`;
    const note=(html)=>{ foot.innerHTML=`<div class="prank-note">${html}</div>`; };
    const badge=(kind)=>`<div class="prank-emblem">${icon(kind)}</div>`;
    function header(){
      count.textContent='第 '+two(idx+1)+' / 05 幕';
      head.textContent=rules[idx][0];
      track.innerHTML=rules.map((_,n)=>`<b class="prank-${n<results.length?(results[n]?'hit':'lost'):n===idx?'now':'future'}"></b>`).join('');
      track.setAttribute('aria-label','已成功 '+score()+' 幕');
    }
    function stop(){
      cancelAnimationFrame(raf);onTick=null;accept=null;clock.hidden=true;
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
      board.innerHTML=badge(intro[idx]);
      foot.innerHTML=button(idx===0?'开始挑战':'准备好了','go')+
        (idx===0?'<span class="prank-goal">五幕中赢三幕即可过关</span>':'');
      tell(speech,expression);
      $('go').onclick=begin;
    }
    function begin(){
      if(disposed||panel.dataset.step!=='ready')return;
      panel.dataset.step='play';elapsed=0;
      ctx.sound('tap');
      [bell,shuffle,mislead,echo,ending][idx]();
      last=performance.now();tick();
    }
    function settle(ok,reason){
      if(disposed||panel.dataset.step!=='play')return;
      stop();panel.dataset.step=ok?'win':'loss';results.push(ok);header();
      tell((ok?positive:negative)[idx],ok?[4,5,4,5,2][idx]:6,ok?'shake':'jump');
      ctx.sound(ok?'win':'miss');
      board.innerHTML=`<div class="prank-outcome">${icon(ok?'star':'bat')}<strong>${ok?'识破了！':'中计了…'}</strong></div>`;
      rule.textContent=reason;
      foot.innerHTML=button(idx===4?'查看战果':'下一幕','next');
      $('next').onclick=()=>{
        if(disposed||!['win','loss'].includes(panel.dataset.step))return;
        ctx.sound('tap');
        if(idx<4){idx++;displayIntro();return}
        const n=score(),won=n>=3;
        panel.dataset.step='finished';
        ctx.finish({score:n,total:5,won,coins:5+n*7+(won?10:0),heart:1+n+(won?2:0),
          title:n===5?'恶作剧克星':won?'小恶魔认输啦':'这局莉莉丝赢了',
          text:n===5?'「一次都没骗到？下回要让你出题！」':won?'「好啦，算你厉害。下次我可不会放水了。」':'「嘿嘿，再来一局？猜猜我会换哪一招。」'});
      };
    }
    function choose(n){
      const fn=accept;
      if(!fn||disposed||document.hidden)return;
      advance(performance.now());
      if(fn===accept)fn(n);
    }
    function key(e){
      if(disposed||e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey||e.repeat||!accept)return;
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
            const finalCards=row(order.map(()=>'seal'),order.map(i=>cards[i]));
            $('row').classList.add('prank-shuffle');
            finalCards.forEach((node,i)=>pose(node,i));
            note('点选藏有爱心的牌');
            tell('我猜是这张！',3,'lean',final===0?1:-1);
            accept=n=>{if(n<3)settle(n===final,'爱心藏在'+names[final]+'的 '+cards[target]+' 牌里。')};
          }
          if(timer(openAt,6700))settle(false,'时间到，爱心在'+names[final]+'的 '+cards[target]+' 牌里。');
          return;
        }
        if(t<hideAt)return;
        if(step===-1){
          nodes[target].innerHTML=icon('seal')+'<span>'+cards[target]+'</span>';
          nodes[target].setAttribute('aria-label','牌背 '+cards[target]);
          note('正在换位…');step=0;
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
    document.addEventListener('visibilitychange',visibility);
    document.addEventListener('keydown',key);
    displayIntro();
    return ()=>{disposed=true;stop();panel.remove();document.removeEventListener('visibilitychange',visibility);document.removeEventListener('keydown',key)};
  };
})();
