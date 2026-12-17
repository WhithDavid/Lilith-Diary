/* Midnight tea. Every statement encodes a set of possible cups. */
(() => {
  'use strict';
  const names = ['月亮杯', '爱心杯', '星星杯'];
  const shuffle = () => {
    const order = [0, 1, 2];
    for (let i = 2; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    return order;
  };
  function puzzle(round) {
    const [a,b,c] = shuffle(), flag = Math.random() < .5;
    const claim = (cup,neg=false) => ({
      text:'糖'+(neg?'不':'')+'在'+names[cup]+'里。',
      test:x => neg ? x !== cup : x === cup
    });
    let rule, first, second, see, valid, reasoning;
    const gesture = nod => ({
      text: nod ? '她点了点头' : '她眨了眨眼',
      face: nod ? 0 : 2, motion: nod ? 'nod' : 'lean', gaze:0
    });
    switch (round) {
      case 1:
        rule='热身局，她只说真话。';
        first=claim(a); second=claim(b,true);
        see={text:'她看向'+names[a],face:3,motion:'lean',gaze:a-1};
        valid=(x,y)=>x&&y;
        reasoning='她说了真话，糖就在'+names[a]+'里。';
        break;
      case 2:
        rule='这回她只说假话。';
        first=claim(a,true); second=claim(b);
        see=gesture(false);
        valid=(x,y)=>!x&&!y;
        reasoning='把第一句反过来，糖就在'+names[a]+'里。';
        break;
      case 3:
        rule='点头时只说真话，眨眼时只说假话。';
        first=claim(a,flag); second=claim(b,flag);
        see=gesture(flag);
        valid=(x,y)=>x===flag&&y===flag;
        reasoning=(flag?'点头，两句话都真':'眨眼，两句话都假')+'。排除'+names[a]+'和'+names[b]+'。';
        break;
      case 4:
        rule='两句话一真一假，亲眼所见可信。';
        first=claim(a,flag); second=claim(b,flag);
        const empty = Math.random()<.5?a:b;
        see={text:'看清了！'+names[empty]+'没糖',face:4,motion:'jump',gaze:empty-1};
        valid=(x,y,i)=>x!==y&&i!==empty;
        reasoning=names[c]+'会让两句同真或同假。'+names[empty]+'又没糖。';
        break;
      default:
        rule='点头时两句都真，眨眼时一真一假。';
        first=claim(a); second=claim(b,true);
        if(Math.random()<.5) [first,second]=[second,first];
        see=gesture(flag);
        valid=(x,y)=>flag ? x&&y : x!==y;
        reasoning=flag?'她点了头，只有'+names[a]+'符合两句。':
          names[a]+'会让两句都真，'+names[b]+'会让两句都假。';
    }
    const choices=names.map((_,i)=>i).filter(i=>valid(first.test(i),second.test(i),i));
    if(choices.length!==1) throw Error('Tea clue mismatch');
    return {rule,first,second,see,answer:choices[0],reasoning};
  }
  const eye='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1.8 12Q12-2.5 22.2 12Q12 26.5 1.8 12Z"/><circle cx="12" cy="12" r="4"/></svg>';
  const chat='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 19 3 22l1-6C-3 7 8-1 17 4c9 4 5 17-10 15Z"/><path d="M10 9c1-4 7-1 3 2l-1 1.5m0 2.6v.2"/></svg>';
  const emblems=[
    '<path d="M2-19A20 20 0 1 0 20 8Q-9 14 2-19Z"/><path d="M13-17 15-10 21-8 15-6 13 1 11-6 5-8 11-10Z"/>',
    '<path d="M0 19C-4 13-23 4-21-8S-6-24 0-14C8-24 23-20 21-7S4 14 0 19Z"/>',
    '<path d="M0-22 6-7 22-6 10 5 14 20 0 12-14 20-10 5-22-6-6-7Z"/>'
  ];
  function porcelain(i){
    const [light,mid,base]=[
      ['#d1b6ef','#725188','#2b1b42'],
      ['#ffb6cf','#b44a73','#561839'],
      ['#94cdde','#42698e','#20223f']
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
  window.startTea=ctx=>{
    const root=ctx.root, board=document.createElement('section');
    board.className='tea-board';
    board.setAttribute('aria-label','午夜茶会');
    board.innerHTML=`<div class="tea-rim"></div><div class="tea-surface">
      <div class="tea-hud">
        <span class="tea-turn"></span>
        <strong>找出藏糖的茶杯</strong>
        <span class="tea-hearts"></span>
      </div>
      <div class="tea-set">${names.map((name,i)=>`<button type="button" class="tea-cup" data-teacup="${i}" aria-label="${name}">${porcelain(i)}<span class="tea-name">${name}</span></button>`).join('')}</div>
      <div class="tea-note" aria-live="polite"></div>
    </div>`;
    root.appendChild(board);
    const el=s=>board.querySelector(s), note=el('.tea-note');
    let round=1, score=0, lives=3, q, revealed=false, done=false;
    const cups=[...board.querySelectorAll('.tea-cup')];
    const hearts=()=>{
      el('.tea-hearts').setAttribute('aria-label','剩余机会 '+lives);
      el('.tea-hearts').innerHTML='♥'.repeat(lives)+'<i>'+'♥'.repeat(3-lives)+'</i>';
    };
    const nextRound=()=>{
      q=puzzle(round); revealed=false;
      el('.tea-turn').innerHTML=`第 <b>${round}</b> / 5 局`;
      hearts();
      cups.forEach(b=>{b.disabled=false;b.className='tea-cup'});
      note.innerHTML=`<div class="tea-clues"><div class="tea-rule">${q.rule}</div><div class="tea-quote">「${q.first.text}」</div></div>
        <div class="tea-actions">
          <button type="button" class="tea-observe">${eye}观察</button>
          <button type="button" class="tea-ask">${chat}追问</button>
        </div>`;
      ctx.say(q.first.text,0,'lean');
      el('.tea-observe').onclick=e=>{
        const {text,face,motion,gaze}=q.see;
        e.currentTarget.textContent=text;
        e.currentTarget.classList.add('tea-read');
        ctx.sound('magic');
        ctx.say(['偷偷看我呀？','嘻，被发现了。','看清楚了吗？','不许偷看杯底！','这可是最后一局哦。'][round-1],face,motion,gaze);
      };
      el('.tea-ask').onclick=e=>{
        e.currentTarget.textContent='「'+q.second.text+'」';
        e.currentTarget.classList.add('tea-read');
        ctx.sound('tap');ctx.say(q.second.text,1,'lean');
      };
    };
    function choose(i){
      if(revealed||done)return;
      revealed=true;
      const success=i===q.answer;
      if(success)score++;else lives--;
      hearts();
      cups.forEach((b,k)=>{
        b.disabled=true;
        if(k===q.answer)b.classList.add('tea-found');
        else if(k===i)b.classList.add('tea-wrong');
        else b.classList.add('tea-dim');
      });
      ctx.sound(success?'win':'miss');
      ctx.say(success?['这颗糖归你啦。','居然没上当！','怎么猜到的？','哼，算你厉害。','你把我看穿了！'][round-1]:'嘻嘻，你上当啦！',
        success?[2,4,4,5,6][round-1]:6,success?'jump':'shake',q.answer-1);
      const over=round===5||!lives;
      note.innerHTML=`<div class="tea-clues"><div class="tea-rule">${success?'猜对了！':'猜错了。'}糖在${names[q.answer]}里</div><div class="tea-reason">${q.reasoning}</div></div>
        <button type="button" class="tea-next">${over?'茶会结算':'下一局'}<span> ›</span></button>`;
      el('.tea-next').onclick=()=>{
        if(done)return;
        ctx.sound('tap');
        if(!over){round++;nextRound();return}
        done=true;
        const won=lives>0;
        ctx.finish({score,total:5,won,coins:5+score*7+(won?10:0),heart:1+score+(won?4:0),
          title:score===5?'读心高手':won?'茶会赢家':'糖果被偷走了',
          text:score===5?'五颗糖全归你！莉莉丝悄悄在茶单背面写下了你的名字。':
            won?'你拿到了 '+score+' 颗糖。莉莉丝把最甜的那颗留给了你。':'三次机会用完啦。下次先观察她的动作，再追问一句吧。'});
      };
    }
    cups.forEach((b,i)=>b.onclick=()=>choose(i));
    nextRound();
    return ()=>{ done=true;board.remove() };
  };
})();
