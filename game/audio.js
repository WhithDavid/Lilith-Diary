// Small original music-box waltz and cues. Starts only after enabling sound.
window.musicBox=()=>{
 let ctx,master,enabled=false,bar=0,timer,current,ticket=0
 let channels={voice:1,bgm:1,effects:1}
 const decoded=new Map()
 function hush(){
   ticket++
   if(current){current.stop();current=null}
 }
 async function speak(key){
   if(!ctx||!enabled||!channels.voice||document.hidden||!window.dubbing[key])return
   hush();const token=ticket
   if(!decoded.has(key)){
    const bytes=Uint8Array.from(atob(window.dubbing[key]),c=>c.charCodeAt(0))
    decoded.set(key,ctx.decodeAudioData(bytes.buffer))
   }
   try{
    const buffer=await decoded.get(key)
    if(token!==ticket||document.hidden||!enabled)return
    const clip=ctx.createBufferSource(),gain=ctx.createGain()
    clip.buffer=buffer;clip.playbackRate.value=1.09
    gain.gain.value=.88
    clip.connect(gain);gain.connect(ctx.destination)
    clip.onended=()=>{if(current===clip)current=null}
    current=clip;clip.start()
   }catch{decoded.delete(key)}
 }
 function settings(p){
   channels={voice:p.voice,bgm:p.bgm,effects:p.effects}
   if(!channels.voice)hush()
 }
 const melody=[76,79,83,81,79,76,74,78,81,83,null,78,72,76,79,83,81,79,75,78,83,87,null,83,
  88,86,83,79,null,76,81,84,83,81,76,72,75,78,81,83,78,75,76,null,71,64,null,null]
 const bass=[52,47,48,47,52,45,47,52]
 function note(n,at,len=.8,amp=.085,kind='sine'){
  if(!ctx||!enabled||n==null)return
  const t=ctx.currentTime+at,osc=ctx.createOscillator(),g=ctx.createGain()
  osc.type=kind;osc.frequency.value=440*2**((n-69)/12)
  g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(amp,t+.014);g.gain.exponentialRampToValueAtTime(.00001,t+len)
  osc.connect(g);g.connect(master);osc.start(t);osc.stop(t+len+.03)
 }
 function score(){
   if(document.hidden||!enabled||!channels.bgm)return
   const dark=document.body.dataset.mode==='revenge'
   const i=bar++%melody.length,b=bass[Math.floor(i/6)]-(dark?5:0)
   if(dark&&i%3===0)note(b-12,.01,1.4,.16,'triangle')
   if(i%6===0)note(b,0,2,.12)
   if(i%3===1)note(b+19,.018,1.5,.055)
   if(melody[i]){note(melody[i]-(dark?5:0),.005,1.59,.066);note(melody[i]+(dark?7:12),.017,.58,.011)}
 }
 function play(name){
   if(!channels.effects)return
   const tunes={boss:[67,62,55,51,50,43],tap:[83],win:[72,76,79,84],miss:[67,63,59],magic:[81,88,93],pat:[76,79],book:[71,76,78]}
   ;(tunes[name]||tunes.tap).forEach((p,i)=>note(p,.092*i,name==='tap'?.25:.63,.106))
 }
 function set(value){
   if(!value){hush();enabled=false;clearInterval(timer);if(ctx)ctx.suspend();return false}
   try{
    if(!ctx){ctx=new AudioContext();master=ctx.createGain();master.gain.value=.5;master.connect(ctx.destination)}
    ctx.resume();enabled=true;clearInterval(timer);score();timer=setInterval(score,405);return true
   }catch{return false}
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hush();if(enabled&&ctx)document.hidden?ctx.suspend():ctx.resume()})
 return {play,set,speak,settings,hush}
}
