// Run with "node tea-test.cjs". Solve from the clues shown to the player.
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const source = fs.readFileSync(__dirname+'/tea.js','utf8');
const cups=['月亮杯','爱心杯','星星杯'];
let plays=0;
function run(draws, errors) {
  let pos=0, result, removed=false;
  const dom = {};
  const button=()=>({classList:{add(){}},disabled:false});
  const models=[button(),button(),button()];
  const board={
    setAttribute(){},
    querySelector(sel) {return dom[sel]??=(sel==='.tea-hearts'?this:button())},
    querySelectorAll() {return models},
    remove(){removed=true}
  };
  const ctx={root:{appendChild(){}},sound(){},say(){},finish(r){assert.equal(result,undefined);result=r}};
  const env={document:{createElement:()=>board},window:{},Math:Object.assign(Object.create(Math),{random:()=>draws[pos++%draws.length]})};
  vm.runInNewContext(source,env);
  const clean=env.window.startTea(ctx);
  for(let n=1;n<=5;n++){
    dom['.tea-ask'].onclick({currentTarget:dom['.tea-ask']});
    dom['.tea-observe'].onclick({currentTarget:dom['.tea-observe']});
    const first = dom['.tea-note'].innerHTML.match(/「(.*?)」/)[1];
    const second=dom['.tea-ask'].textContent;
    const seen=dom['.tea-observe'].textContent;
    const truth=(s,cup)=>s.includes('不')!==s.includes(cup);
    const choices=cups.filter(cup=>{
      const count=Number(truth(first,cup))+Number(truth(second,cup));
      if(n===1)return count===2;
      if(n===2)return count===0;
      if(n===3)return count===(seen.includes('点头')?2:0);
      if(n===4)return count===1&&!seen.includes(cup);
      return count===(seen.includes('点头')?2:1);
    });
    assert.equal(choices.length,1);
    const right=cups.indexOf(choices[0]);
    models[(right+Number(n<=errors))%3].onclick();
    assert.ok(models[right].disabled);
    models[right].onclick();
    assert.ok(dom['.tea-note'].innerHTML.includes(n<=errors?'猜错了':'猜对了'));
    assert.ok(dom['.tea-note'].innerHTML.includes('糖在'+choices[0]+'里'));
    dom['.tea-next'].onclick();
    plays++;
    if(result)break;
  }
  assert.equal(result.score,errors>=3?0:5-errors);
  assert.equal(result.won,errors<3);
  assert.ok(result.coins>=5&&result.coins<=50&&result.heart>=1&&result.heart<=10);
  clean();
  assert.ok(removed);
}
for(const a of [.1,.5,.9])for(const b of [.1,.9])for(const flag of [.1,.9])for(const empty of [.1,.9])for(let errors=0;errors<4;errors++){
  run([a,b,flag,a,b,flag,a,b,flag,a,b,flag,empty,a,b,flag,empty],errors);
}
console.log(plays+' rounds solved with correct rewards and cleanup.');
