const assert=require('node:assert/strict')
global.window={}
require('./tea.js')
let count=0
for(let tier=0;tier<5;tier++)for(let r=1;r<=5;r++)for(let loop=0;loop<400;loop++){
 const q=window.teaPuzzle(tier,r)
 const ok=q.ids.filter(i=>q.clues.every(({shown,neg,sign})=>(shown.includes(i)!==neg)===(sign===q.yes)))
 assert.deepEqual(ok,[q.answer]);assert.ok(q.yes!==q.no)
 for(const c of q.clues)assert.ok(c.shown.length>0&&c.shown.length<=2)
 count++
}
console.log(count,'puzzles have one solution')
