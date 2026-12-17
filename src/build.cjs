const T=require('./three.min.js'),fs=require('fs')
const {sin,cos,exp,abs,max,min,pow,PI:P,sqrt}=Math,D=P*2,V=(...p)=>new T.Vector3(...p),C=s=>new T.Color(s),mix=(a,b,t)=>a+(b-a)*t,cl=t=>min(1,max(0,t)),blend=(a,b,t)=>C(a).lerp(C(b),cl(t)),sq=x=>x*x,gauss=(x,y)=>exp(-x*x-y*y)
const ink=0x241932,hair=0x20192d,glow=0x533055,plum=0x432842,wine=0x382139,red=0xe27ca8,rose=0xff95c4,gold=0xead7ef,light=0xffeef9,ivory=0xffedf5,skin=0xffdfd3,shadow=0xe498a5,black=0x130f20,cloth=0x251c30,lace=0x231426,pink=0xe3a0b8
const groups={},parts=['Porcelain','Silver','Velvet','Satin','Glint','Soft lining'],sides=[-1,1]
let layer='Dress',buckets=groups[layer]={},mat=0,xf=new T.Matrix4()
function group(n){layer=n;buckets=groups[n]={};mat=0}
function local(p,r,f){let save=xf;xf=xf.clone().multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(...r)).setPosition(...p));f();xf=save}
function grid(n,m,fn,col,k=mat){
 let a=buckets[k]??={p:[],c:[],i:[]},start=a.p.length/3
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
 let u=i/n,v=j/m,pos=fn(u,v),pt=(pos.isVector3?pos:V(...pos)).applyMatrix4(xf),color=typeof col=='function'?col(u,v,pt):col
 a.p.push(pt.x,pt.y,pt.z);let cc=C(color);a.c.push(cc.r,cc.g,cc.b)
 if(k===5)a.c.push(cl(color.opacity))
 if(i<n&&j<m){let z=start+j*(n+1)+i;a.i.push(z,z+1,z+n+1,z+1,z+n+2,z+n+1)}
 }}
function oval(p,r,c,k=mat,n=24,m=16){grid(n,m,(u,v)=>{let t=(v-.5)*P;return [p[0]+r[0]*sin(u*D)*cos(t),p[1]+r[1]*sin(t),p[2]+r[2]*cos(u*D)*cos(t)]},c,k)}
function bead(p,r,c=gold,k=1){oval(p,[r,r,r],c,k,10,7)}
function path(pts){let curve=new T.CatmullRomCurve3(pts.map(p=>V(...p)));return t=>curve.getPoint(cl(t))}
function tube(pts,r,c,k=mat,n=20,m=8,flat=1,axis=[0,0,1]){
 let f=typeof pts=='function'?pts:path(pts),vec=t=>{let p=f(cl(t));return p.isVector3?p:V(...p)},fr=[],A=V(...axis)
 for(let i=0;i<=n;i++){let t=i/n,dir=vec(t+.0002).sub(vec(t-.0002)).normalize(),right=dir.clone().cross(A).normalize()
 if(!right.lengthSq())right=dir.clone().cross(V(0,1,0)).normalize()
 let up=right.clone().cross(dir).normalize()
 if(flat===1)A=up
 fr.push([vec(t),right,up])}
 grid(m,n,(u,t)=>{let [p,X,Z]=fr[Math.round(t*n)],rad=typeof r=='function'?r(t):r;return p.clone().addScaledVector(X,rad*sin(D*u)).addScaledVector(Z,rad*flat*cos(D*u))},c,k)
}
function ring(y,rx,rz,r,c,k=1,z=0,n=64){tube(t=>[rx*sin(D*t),y,z+rz*cos(D*t)],r,c,k,n,8,1,[0,1,0])}
function shell(rows,c,k=2,n=64){grid(n,rows.length-1,(u,v)=>{let [y,x,z=x,d=0]=rows[Math.round(v*(rows.length-1))];return [sin(u*D)*x,y,d+cos(u*D)*z]},c,k)}
function drop(x,y,z,r,c){local([x,y,z],[0,0,0],()=>shell([[-1.55*r,0],[-.35*r,r,.68*r],[.5*r,.86*r,.58*r],[r,0]],c,1,9))}
function star(x,y,z,r,c=light,k=1){local([x,y,z],[0,0,0],()=>grid(8,2,(u,v)=>{let a=D*u,l=(Math.round(8*u)%2?.30:1)*r*sin(v*P);return [l*.78*sin(a),l*cos(a),(v-.5)*r*.46]},c,k))}
function heart(x,y,z,r,gem=false){
 let fn=(a,v=1)=>[x+r*v*sin(a)**3,y+r*v*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a)+2)/16,z]
 tube(t=>fn(D*t+.009),r*.123,gold,1,50,8,.86)
 if(gem){
 grid(36,6,(u,v)=>{let p=fn(D*u,v*.94);p[2]+=.35*r*(1-v**2);return p},(u,v)=>blend(0xffb1d6,0xc33478,.37+.31*sin(8*D*u)+.2*v),1)
 star(x-r*.344,y+r*.349,z+r*.32,r*.29,ivory,4)
 }
 for(let i=0;i<16;i++)bead(fn((i+.5)*D/16),r*.126,0xffedf6,1)
}
function bow(x,y,z,r,c=red,ang=0){local([x,y,z],[0,ang,0],()=>{
for(let s of sides){
 grid(24,12,(u,v)=>{let a=D*u,h=.185+.137*v+.017*sin(v*P);return [s*r*(.03+.98*v+.06*cos(a*2)*v),r*(.054*v+h*sin(a)),r*(.06*v+cos(a)*(.12+.13*v)+.056*sin(4*a))]},(u,v)=>blend(wine,c,.6-.34*cos(4*D*u)+.18*v),3)
 tube(t=>[s*r*(1.01+.06*cos(D*t*2)),r*(.054+.322*sin(D*t)),r*(.06+.25*cos(D*t)+.056*sin(4*D*t))],.019*r,0x90617e,3,40,6)
 grid(8,14,(u,v)=>[s*r*(.1+.563*v+.435*(u-.5)),r*(-v*1.26+.18*(1-abs(u*2-1))*v**6),r*(.055+.105*sin(v*4)+.085*sin(P*u))],(u,v)=>u==0||u==1?0x764861:c,3)
}
oval([0,0,.04*r],[r*.22,r*.28,r*.25],wine,3)
})}
group('Costume')
const blouse=0xe890ab,skirtBlack=0x291e2c
for(let s of sides)local([s*.208,0,0],[0,.076*s,0],()=>{
 shell([[.28,.137],[.56,.146],[.72,.158],[.943,.205],[1.09,.205],[1.38,.185],[1.67,.208]],(u,v)=>blend(0x452a3b,black,.27+.68*v*v),2,36)
 shell([[.18,0,0,.075],[.18,.18,.282,.075],[.204,.202,.311,.075],[.327,.203,.309,.075],[.348,.198,.299,.075],[.352,0,0,.075]],0x211523,3,48)
 ring(.321,.203,.309,.008,black,2,.075,48)
 oval([0,.393,.086],[.2,.138,.298],0x281c28,3)
 shell([[.367,.177],[.512,.173],[.617,.17],[.655,.158]],black,2,32)
 ring(.63,.169,.169,.026,black,3)
 bow(0,.619,.189,.177,black)
 bead([0,.62,.231],.033,plum,3)
 for(let h of sides)tube([[.135*h,.48,.245],[0,.55,.216],[-.14*h,.602,.128]],.023,black,3,12,8)
})
// scalloped skirt pulled up towards both hands
function gown(a,v){
 let side=abs(sin(a)),lift=side**2.48,ca=cos(a)
 let phase=14*a+.29*sin(2*a)+.11*sin(4*a+.23)+.084*v
 let fold=cos(phase)-.15*cos(phase*2)+.075*cos(phase*3)
 let spread=1-v
 let rad=.388+.772*spread**1.09+(.081*spread+.044*sin(P*v)+.003)*fold
 let drape=gauss((ca-.288)/.53,0)
 let pull=gauss((ca-.398)/.34,(v-.416)/.256)
 let pinch=gauss((ca-.391)/.182,(v-.373)/.189)
 let x=(rad+.092*lift*spread+.022*sin(P*v)*drape+.062*pull+.088*pinch)*sin(a)
 let y=1.362+.91*v+.313*side**2.62*spread+.085*pull+.112*pinch-.017*fold*spread+.061*cl(ca)*side**2*spread
 let z=.806*rad*ca+.105*pull+.066*pinch
 return [x,y,z]
}
let bands=[[0,.154,skirtBlack],[.154,.217,blouse],[.217,.339,skirtBlack],[.339,.397,blouse],[.397,1,skirtBlack]]
for(let [a,b,color] of bands){
 grid(252,16,(u,v)=>gown(D*u,mix(a,b,v)),(u,v)=>blend(color,0x120917,(.51-.493*cos(D*u*14+.29*sin(2*D*u)+.11*sin(4*D*u+.23)))+.2*mix(a,b,v)**3),2)
}
tube(t=>gown(t*D,0),.015,black,3,210,6,1,[0,1,0])
function hem(a,v){
 let [x,y,z]=gown(a,0),scale=.948+.063*v+.009*sin(98*a)
 return [x*scale,y+.065-v*(.172+.012*cos(40*a)),z*scale]
}
grid(468,8,(u,v)=>hem(D*u,v),0x231623,2)
for(let j=0;j<80;j++){
 for(let k=0;k<3;k++)tube(t=>hem(D*(j+(k+t)/3)/80,.766+.187*sin(P*t)),.0043,0x553643,3,6,4)
 for(let sign of sides)tube(t=>hem(D*(j+t)/80,.841+sign*.253*sin(P*t)),.0061,0x49303e,3,12,6)
 tube(t=>hem(D*(j+t)/80,1+.165*sin(P*t)),.009,black,2,10,5)
}
shell([[2.198,.441,.346],[2.278,.427,.328],[2.417,.406,.324],[2.506,.416,.341],[2.531,.413,.313]],skirtBlack,3)
for(let y of [2.219,2.479])ring(y,.44,.347,.016,black,2)
for(let s of sides)for(let i of [0,1])bead([s*.117,2.286+.135*i,.322],.027,gold)
shell([[2.455,.382,.298],[2.606,.418,.31],[2.75,.446,.325],[2.844,.407,.261],[2.905,.29,.205],[2.955,.22,.195]],pink,2)
oval([0,2.994,0],[.228,.245,.192],skin)
for(let i=0;i<24;i++)local([0,0,0],[0,i*D/24,0],()=>{
 oval([0,2.929,.252],[.054,.109,.066],blouse,2,16,10)})
ring(2.873,.315,.283,.022,black,3)
for(let j=0;j<38;j++)tube(t=>{let a=D*(j+t)/38;return [.318*sin(a),2.879+.033*sin(t*P),.294*cos(a)]},.008,0x381b30,2,8,5)
for(let s of sides){
 let f=path([[s*.297,2.45,.247],[s*.33,2.662,.234],[s*.361,2.876,.155],[s*.386,2.908,-.073],[s*.339,2.706,-.226],[s*.29,2.458,-.249]])
 grid(8,34,(u,t)=>{let p=f(t);return [p.x+.099*(u-.5),p.y,p.z+.013*sin(P*u)]},black,3)
 for(let h of sides)tube(t=>f(t).add(V(h*.049,0,0)),.007,ink,3,36,6)
 local([s*.322,2.631,.28],[0,s*.334,-.127*s],()=>{
 tube([[-.054,-.037,0],[-.061,.045,0],[.061,.045,0],[.054,-.037,0],[-.054,-.037,0]],.009,gold,1,36)
 })
}
for(let j=0;j<3;j++)bead([0,2.519+j*.073,.325],.022,ink,3)
local([0,2.287,-.386],[0,P,0],()=>{bow(0,0,0,.329,black);heart(0,0,.098,.069,true)})
for(let s of sides){
 for(let j of [0,1])tube([[s*(.163+.022*j),2.484,.33],[s*(.174+.022*j),2.59,.328],[s*(.218+.022*j),2.739,.315],[s*(.243+.022*j),2.82,.289]],j?.008:.027,j?0x805367:black,3,24,8)
 for(let i=0;i<8;i++)oval([s*.381,2.537+.046*i,.172],[.04,.032,.031],0x21101d,2,12,8)
}
bow(0,2.782,.391,.326,black)
heart(0,2.791,.484,.067,true)
for(let s of sides){
 for(let i=0;i<6;i++)oval([s*(.382+i*.022),2.839-i*.023,.175],[.031,.043,.041],0xc27794,2,16,8)
}
// ruched sleeves and curved mitts
for(let s of sides){
 let flip=pts=>pts.map(([x,y,z])=>[s*x,y,z])
 let sleeve=path(flip([[.344,2.769,.041],[.494,2.671,.063],[.557,2.45,.094],[.716,2.375,.211],[.845,2.255,.28]]))
 const sleevePt=(u,t)=>{
 let pt=sleeve(t),d=sleeve(t+.0005).sub(sleeve(t-.0005)).normalize()
 let a=D*u,r=.122+.035*sin(P*t)+.06*gauss((t-.718)/.154,0)+.011*cos(8*a+4*t)+.018*cos(32*t+2.4*cos(4*a))+.017*cos(6*a+2*t)*t
 let right=d.clone().cross(V(0,0,1)).normalize(),front=right.clone().cross(d)
 return pt.addScaledVector(right,sin(a)*r).addScaledVector(front,cos(a)*r)}
 grid(52,44,sleevePt,(u,t)=>blend(0xffb5c7,0x9c4364,.14+.124*cos(7*D*u+3*t)+.11*cos(23*t+sin(D*u*4))),2)
 local([.858*s,2.245,.265],[-.285,0,.895*s],()=>{
 let rf=(u,v)=>{let a=u*D,r=.127+.066*(1-v)+.024*cos(10*a)+.009*cos(19*a);return [sin(a)*r,-.099+.141*v,cos(a)*r]}
 grid(108,6,rf,blouse,2)
 tube(t=>rf(t,0),.009,0xa34461,2,108,6,1,[0,1,0])
 for(let j=0;j<26;j++)tube(t=>{let [x,y,z]=rf((j+t)/26,0);return [x,y-.022*sin(t*P),z]},.005,0xaa4c6b,3,7,5)
 ring(.056,.142,.142,.015,0xa24866,2)
 })
 // Little hands curl around the raised side folds.
 oval([1.008*s,2.096,.415],[.142,.105,.11],skin)
 tube(flip([[.899,2.186,.279],[.932,2.165,.344],[1.037,2.116,.407]]),.093,skin,0,14,14)
 for(let j=0;j<4;j++){
 let z=.44-.051*j,x=1.08+j*.011,y=1.866+.024*j
 tube(flip([[x-.069,2.121,z],[x+.043,2.049,z],[x+.097,1.942+j*.013,z],[x+.057,y,z-.02]]),t=>(.055-.003*j)*sqrt(1-t**9),skin,0,20,12)
 }
 tube(flip([[.923,2.088,.429],[.963,2.021,.475],[1.026,1.929,.495]]),t=>.054*sqrt(1-t**6),skin,0,18,12)
}
group('Head')
// Soft vinyl cheeks. Flatten the face under the eyes, blend into the round jaw.
// Use a shared section for the cheek mesh and the facial features.
// Join the cheek to a cubic jaw at equal slope, without a local pinch.
const jawDepth=.98
function width(y){
 if(y>=0)return sqrt(max(0,1-y*y))
 let q=-y
 if(q<=.65){let t=q/.65;return 1-.271*t*t*(1.9-.9*t)}
 if(q>=jawDepth)return 0
 let l=0,h=1
 for(let i=0;i<22;i++){
 let t=.5*(l+h),b=1-t
 if(.65*b**3+3*.896*t*b*b+3*.932*b*t*t+jawDepth*t**3<q)l=t
 else h=t
 }
 let u=(l+h)*.5,v=1-u
 return .729*v**3+3*.616*v*v*u+3*.469*v*u*u
}
function crossY(y){return sqrt(max(0,1-(y<0?(-y/jawDepth)**3.16:y*y)))}
const centerZ=y=>.225*max(0,-y/jawDepth)**4.5
function surface(x,y){
 let u=sq(x/max(1e-6,width(y))),flat=1+.219*u
 return centerZ(y)+.928*crossY(y)*sqrt(max(0,1-u))*flat+(1-u)*(.025*gauss(x/.066,(y+.582)/.061)+.023*gauss((abs(x)-.465)/.236,(y+.609)/.167))
}
grid(216,164,(u,v)=>{
 let a=D*u,y=sin(P*(v-.5))*(v<.5?jawDepth:1),x=width(y)*sin(a)
 return [x,y,cos(a)>0?surface(x,y):centerZ(y)+.928*(1+.219*sq(sin(a)))*crossY(y)*cos(a)]
},(u,v,p)=>{
 let {x,y,z}=p;x=abs(x)
 let c=blend(0xffe3d5,0xd78a86,.3*cl(.39-z)+.39*cl((y+.22)*5))
 if(z>0){
 c.lerp(C(0xff7685),.61*gauss((x-.458)/.22,(y+.618)/.126)+.11*gauss(x/.103,(y+.602)/.058))
 c.lerp(C(0xca6769),.15*gauss((x-.47)/.291,(y+.21)/.148))}
 return c
})
for(let s of sides){
 oval([s*(s>0?1.005:.969),-.39,.411],[.134,.213,.167],skin)
 oval([s*1.076,-.393,.524],[.038,.106,.04],shadow)
 for(let i=0;i<5;i++){
 let x=.45*s+.044*(i-2),y=-.695-.006*s*(i-2)/2
 tube(t=>[x+.033*t,y+.078*t,surface(x+.033*t,y+.078*t)+.006],t=>.0057*sin(P*t)**.65,(u,t)=>blend(0xef9199,0xf9b2b6,(2*t-1)**2),4,9,6)
 }
}
function dot(x,y,r,c,k=0,d=.007){oval([x,y,surface(x,y)+d],[r,r,r*.63],c,k,12,9)}
dot(.578,-.581,.016,ink);dot(-.012,-.574,.006,0xffefe9,4)
group('Silken hair')
const darkHair=0x332434,berry=0xd06187
function strand(p,r,h=darkHair,flat=.78,tip=.65){
 let f=path(p)
 tube(f,t=>r*(.746+.275*sin(t*P))*max(.000001,1-t**5)**tip,(u,t)=>blend(h,0x100a17,.07+.28*sq(sin(u*D))+.13*(1-t)),3,48,28,flat)
}
oval([0,.166,-.202],[1.14,1.013,1.037],darkHair,3,84,48)
grid(112,38,(u,v)=>{let a=D*u,b=mix(-.851+1.07*pow(max(0,cos(a)),.58)-.354*cl((cos(a)-.921)*29),P/2,v);return [1.182*sin(a)*cos(b),.08+1.121*sin(b),1.093*cos(a)*cos(b)-.032]},(u,v)=>blend(darkHair,black,.16+.107*cos(u*D*15)),3)
// Broad moulded locks with softly bevelled ends
let cuts=[-1.23,-.935,-.711,-.439,-.345,-.157,.053,.197,.282,.675,.99,1.24]
let tips=[-.362,-.183,-.041,-.168,-.211,-.212,-.195,-.179,-.025,-.219,-.397]
for(let i=0;i<11;i++){
 let at=(u,t)=>{
 let a=mix(cuts[i]-.037,cuts[i+1]+.037,u)+.022*sin(2*t*P)+.045*sq(sin(P*t/2))+.048*max(0,(t-.68)/.32)*(i>=8?1:i<=2?-1:0)
 let y=tips[i]+.009*sq(2*u-1)+.008*sin(i*4)*(2*u-1)
 if(i>=2&&i<=8){
 const ends=[[-.865,-.707,-.27,-.224],[-.442,-.329,-.173,-.157],[-.318,-.16,-.186,-.201],[-.136,.074,-.189,-.19],[.095,.196,-.183,-.186],[.211,.328,-.168,-.148],[.709,.87,-.222,-.29]]
 let [p,q,h,k]=ends[i-2],w=cl((t-.39)/.61)
 if(i===2||i===8){
 const sign=i===2?-1:1
 let drift=(i===2?.268:.403)*(1-w**(i===2?3.9:3.55))
 a=mix(a,mix(p,q,u)-sign*drift*(i===8?1-.69*u:1-.69*(1-u)),cl(w*2))
 }else{
 let sweep=sin(w*P)*[-.038,-.054,-.047,-.024,-.004][i-3]
 a=mix(a,mix(p,q,u)+sweep+(.039*cl((1-w)*4.85)+.0005)*(2*u-1),w*(2-w))
 }
 y=mix(h,k,u)+.004*sq(2*u-1)
 }
 let b=t*Math.acos((y-.084)/1.136),sa=sin(b),ca=cos(b)
 let d=sa*(.012+.059*sin(u*P)**.64+.009*sin(4*i))+.029*sin(P*t)-.049*t**32
 return [(1.169+d)*sa*sin(a),.084+(1.136+.63*d)*ca,(1.117+d)*sa*cos(a)-.024]
 }
 grid(26,60,at,(u,t)=>blend(blend(darkHair,0x120c1d,.84*(1-sin(P*u))+.17*t*t),0xb587a7,.211*gauss((t-.556+.026*sin(P*u))/.073,(u-.46)/.403)+.02*sin(P*u)**2+.044*gauss((t-.17)/.096,(u-.41)/.28)),3)
 if([3,4,6,7].includes(i)){
 let curve=t=>{let [x,y,z]=at(.057+.048*sin(t*P),.206+t*.794);return [x+.01*t,y-.022*t**9,z+.017]}
 tube(curve,t=>.012*sin(t*P)**.53,0x291a29,3,28,7)
 }
 grid(26,6,(u,v)=>{let [x,y,z]=at(u,1);return [x*(1-.115*v),y+.036*v*v,z-.161*v]},(u,v)=>blend(darkHair,black,.34+.66*v),3)
}
for(let s of sides){
 let flip=pts=>pts.map(([x,y,z])=>[x*s,y,z])
 for(let i=0;i<5;i++){
 let a=.33*i+.164
 strand(flip([[.16,.887,-.311],[1.077*sin(a),.54,-1.041*cos(a)],[1.119*sin(a),-.234,-1.116*cos(a)],[1.005*sin(a),-.926,-.985*cos(a)],[.874*sin(a),-1.253-.114*sin(7*a),-.765*cos(a)]]),.25,darkHair,.81,.73)
 }
 strand(flip([[.968,.586,-.39],[1.159,-.115,-.436],[1.134,-.829,-.427],[1.178,-1.293,-.389],[1.382,-1.688,-.422],[1.266,-1.823,-.34]]),.14,0x332038)
  // Layered curls: dark core, outer flyaway, broad inner highlight and tapered tip.
 oval([1.171*s,.434,-.211],[.339,.368,.421],darkHair,3)
 oval([1.114*s,.556,.183],[.225,.224,.301],darkHair,3)
 strand(flip([[1.098,.592,.126],[1.208,.16,.063],[1.133,-.484,.041],[1.132,-.919,.011],[1.33,-1.296,.08],[1.479,-1.63,.12]]),.131,0x341a2e,.84,.83)
 strand(flip([[1.166,.563,-.286],[1.411,.251,-.279],[1.428,-.49,-.241],[1.524,-1.037,-.311],[1.702,-1.616,-.264],[1.581,-2.02,-.22],[1.281,-2.071,-.193],[1.113,-1.822,-.149]]),.224,darkHair,.91,.67)
 strand(flip([[1.239,.569,-.235],[1.631,.018,-.21],[1.78,-.439,-.246],[1.844,-.887,-.256],[1.701,-1.166,-.212],[1.47,-1.387,-.162]]),.055,0x352538,.74)
 strand(flip([[1.108,.405,-.044],[1.216,.035,.063],[1.18,-.649,.121],[1.251,-1.045,.119],[1.441,-1.325,.144],[1.588,-1.722,.127],[1.367,-1.937,.058],[1.099,-1.812,.048]]),.172,0x3b2536,.83,.61)
 strand(flip([[1.292,.358,.041],[1.365,-.071,.14],[1.352,-.58,.201],[1.497,-.955,.246],[1.743,-1.351,.254],[1.804,-1.651,.14],[1.655,-1.937,.061]]),.136,0xed7899,.77,.64)
 strand(flip([[1.214,.175,.04],[1.169,-.403,.139],[1.18,-.846,.213],[1.371,-1.172,.298],[1.596,-1.517,.32],[1.656,-1.89,.232],[1.46,-2.141,.128],[1.118,-2.053,.089]]),.142,0x462934,.82,.78)
 strand(flip([[1.113,.127,.069],[1.065,-.501,.124],[1.116,-1.005,.245],[1.447,-1.44,.318],[1.478,-1.79,.256],[1.237,-1.943,.193]]),.077,0x341b32,.85,.93)
 strand(flip([[1.158,.38,-.567],[1.41,-.189,-.61],[1.43,-.842,-.609],[1.698,-1.625,-.495],[1.512,-1.993,-.393]]),.073,berry)
 // Long cheek locks, with one ear deliberately visible.
 strand(flip([[.436,.812,.325],[.938,.491,.464],[1.035,-.181,.33],[.977,-.873,.271],[.802,-1.209,.239]]),.142,darkHair,.8)
 strand(flip([[.438,.752,.495],[.823,.391,.701],[.879,-.033,.728],[s<0?.875:.837,-.381,.71],[s<0?.796:.761,-.564,.697],[.628,-.668,.614]]),.166,darkHair,.89,1.35)
 strand(flip([[.532,.626,.451],[.937,.264,.62],[s<0?1.032:.936,-.237,s<0?.565:.54],[s<0?.883:.836,-.549,.571],[s<0?.699:.689,-.697,.581]]),.126,0x362135,.9,.99)
 strand(flip([[.495,.725,.52],[.725,.211,.794],[.775,-.062,.837],[.753,-.335,.817],[.674,-.62,.754]]),.021,0x211327,.77,1.04)
// Fine tapered locks lying along the cheek, independent of the broad locks.
 strand(flip([[.451,.853,.36],[.947,.304,.596],[.95,-.168,.67],[.866,-.481,.698],[.762,-.635,.674],[.657,-.677,.644]]),.046,0x432b3e,.96,1.2)
 strand(flip([[.83,.422,.097],[.998,-.313,.167],[.942,-.807,.159],[.822,-1.087,.17],[.68,-1.19,.154]]),.139,darkHair,.88,.97)
local([s*.855,-.663,.555],[0,s*.213,0],()=>{
 tube([[s*.155,.136,-.086],[s*.148,.083,-.048],[s*.082,.035,-.021],[0,-.014,0],[0,-.149,.008]],.009,gold,1,23)
 bead([s*.144,.101,-.058],.036,gold,1)
 bead([0,-.014,0],.038)
 heart(0,-.189,.008,.089,true)
 })
}
group('Accessories')
function hairBow(s){
 // Lace edged tails follow the fall of the twin tails.
 for(let k of sides){
 let tail=(u,v)=>{
 let q=(u-.5)*(.155+.156*v)
 return [s*(1.12+(.32+.16*k)*v+q+.063*sin(P*v)),.672-.083*s-(.575+.086*k)*v+.081*(u-.5)*k,.467-.13*v+.057*sin(u*P)+.07*sin(v*P*1.55)]
 }
 grid(18,23,tail,(u,v)=>blend(0x251a26,0x56374b,.078+.27*sq(cos(2*u*P))+.205*sq(sin(v*D))),3)
 for(let edge of [0,1])tube(t=>tail(edge,t),.0065,ink,2,26,6)
 for(let j=0;j<12;j++)tube(t=>{let p=tail((j+t)/12,1);p[1]-=.035*sin(t*P);return p},.0068,black,2,9,6)
 }
 local([s*1.123,.796-.072*s,.49],[.18,.143*s,-.832*s],()=>{
 for(let k of sides){
 let loop=(u,v)=>{
 let w=(u-.5)*2
 return [k*(.032+.522*v-.093*v*w*w),.064*v+(.058+.184*v+.062*sin(P*v))*w,.068+.098*sin(P*v)+.065*cos(P*w)+.023*cos(2*P*w)+.024*v]
 }
 grid(36,24,loop,(u,v)=>blend(0x251725,0x563448,.12+.32*sq(sin(3*P*u))+.15*sin(v*P)),3)
 grid(36,24,(u,v)=>{let p=loop(u,v);p[2]-=(.137+.037*sin(v*P))*sin(P*u);return p},black,3)
 for(let edge of [0,1])tube(t=>loop(edge,t),.009,0x231623,2,26,6)
 tube(t=>loop(t,1),.008,0x59384a,3,36,6)
 for(let j=0;j<16;j++){
 for(let m of [1,2])tube(t=>{let p=loop((j+t)/16,1);p[0]+=k*.027*m*sin(t*P);return p},.0057,0x291725,2,9,5)
 }
 }
 // Narrow folded ribbon runs along the centre of the knot.
 for(let dir of sides){
 let fold=(u,v)=>[dir*(.043+.438*v),.012+(.016+.136*v)*(u*2-1),.193+.092*sin(v*P)+.036*sin(u*D)-.069*v]
 grid(24,22,fold,(u,v)=>blend(0x1a101b,0x654253,.41*sq(sin(u*P*1.8))+.133*sin(v*P)),3)
 tube(v=>fold(.06,v),.0055,0x5e4051,3,26,6)
 }
 oval([0,0,.183],[.113,.16,.118],0x221726,3)
 })
 local([s*1.194,.536-.047*s,.755],[0,.312*s,0],()=>{
 tube([[0,.24,-.245],[0,.109,-.028],[0,-.053,.016]],.012,gold,1,9)
 heart(0,-.123,.027,.095)
 })
}
for(let s of sides)hairBow(s)
for(let [x,y,x1,y1] of [[.543,.449,.816,.359],[.562,.307,.832,.515],[.611,.265,.878,.34]]){
 let f=t=>{let X=mix(x,x1,t),Y=mix(y,y1,t);return [X,Y, .042+1.181*sqrt(1-(X/1.245)**2-((Y-.064)/1.24)**2)]}
 tube(f,.024,rose,3,18,10);bead(f(1),.024,rose,3);bead(f(0),.024,rose,3)
}
const expressions=[
// Eye heights, brow rotation, gaze, smile, mouth opening, closed lid curve
[.165,.165,.067,.025,.029,.004,.003,.011,.021,.086,0,.004],
[.129,.134,.015,-.015,.02,.033,.029,.036,.063,.034,0,.021],
[.205,0,.017,.012,-.013,.017,.003,.022,.05,.123,.083,-.018],
[.169,.142,.073,-.025,0,-.066,.009,-.022,.037,.012,0,.039],
[.248,.246,-.051,-.048,.039,0,-.024,0,.002,.115,0,0],
[.17,.17,.122,.123,-.042,-.029,-.017,-.005,-.042,.009,0,0],
[0,0,.012,.019,.027,0,0,0,.072,.142,.098,0],
[0,0,.071,.039,.016,.003,.009,.008,.028,.094,-.032,.004]]
function spline(values,t){
 let n=values.length-1,x=t*n,j=min(n-1,Math.floor(x)),v=x-j
 let a=values[max(0,j-1)],b=values[j],c=values[j+1],d=values[min(n,j+2)]
 return b+.5*v*(c-a+v*(2*a-5*b+4*c-d+v*(-a+3*b-3*c+d)))
}
function wash(c,opacity){let tint=C(c);tint.opacity=opacity;return tint}
function face(idx){
 group('Expression')
 let [left,right,bl,br,lift,gx,gy,tilt,curve,gap,closed,bias]=expressions[idx]
 let point=(x,y,z=.01)=>{x=x*1.015-.016;return [x,y,surface(x,y)+z]}
 for(let s of sides){
 let top=s<0?left:right,open=cl(top*12),arch=s<0?bl:br
 // Each side is drawn independently in the curved face's local coordinates.
 // The same edge samples drive the lash, sclera and iris clipping in every pose.
 const L=s<0,inner=L?.224:.205,outer=L?.641:.653,span=outer-inner
 const X=t=>mix(inner,outer,t),shut=t=>-.39+.024*(2*t-1)+closed*4*t*(1-t)
 const arches=L?[-.319,-.29,-.272,-.262,-.258,-.259,-.264,-.277,-.293,-.312,-.341]:
 [-.3,-.277,-.256,-.243,-.234,-.229,-.232,-.241,-.253,-.275,-.313]
 const tops=L?[-.306,-.235,-.209,-.197,-.193,-.194,-.197,-.203,-.214,-.233,-.25]:
 [-.26,-.211,-.181,-.164,-.154,-.151,-.151,-.155,-.166,-.18,-.197]
 const adapt=t=>(top-.165)*(1-.53*(t*2-1)**2)
 const A=t=>mix(shut(t),spline(arches,t)+adapt(t),open)
 const roof=t=>mix(shut(t)+.049*(.04+.96*sin(t*P)**.53),spline(tops,t)+adapt(t),open)
 const low=L?[-.319,-.45,-.505,-.542,-.552,-.56,-.559,-.552,-.526,-.48,-.341]:
 [-.3,-.391,-.467,-.508,-.532,-.537,-.532,-.52,-.495,-.449,-.313]
 const white=t=>mix(shut(t),spline(low,t)-.049*(idx===4?1:0)*sin(t*P),open)
 grid(84,18,(u,v)=>point(s*X(u),mix(white(u),A(u),v)),
 (u,v)=>blend(0xfff5f6,0x98576b,.064+.84*v**2.37+.24*u**4+.48*(1-u)**7),4)
 const cx=L?.403:.413,cy=L?-.397:-.38
 function iris(dx,dy,z){
 let t=cl((cx+dx+s*(gx-.004)-inner)/span)
 let lower=mix(shut(t),min(white(t),-.571-.035*(idx===4?1:0)+.16*abs(t*2-1)**4),open)
 let h=max(lower,min(A(t)+.003*open,cy+dy+gy-.003))
 return point(s*X(t),h,z*open+.008)}
 // Contour anchors run clockwise around the ink rim, including the almost level lower edge.
 const outline=L?[[.565,-.384],[.559,-.317],[.534,-.267],[.465,-.231],[.382,-.227],[.295,-.258],[.253,-.319],[.242,-.397],[.25,-.467],[.271,-.509],[.305,-.543],[.38,-.561],[.466,-.565],[.514,-.536],[.55,-.476]]:
 [[.583,-.414],[.582,-.343],[.564,-.283],[.525,-.235],[.456,-.202],[.37,-.201],[.283,-.245],[.25,-.319],[.247,-.392],[.258,-.451],[.282,-.504],[.33,-.537],[.413,-.55],[.494,-.546],[.529,-.525],[.558,-.479]]
 const rim=new T.CatmullRomCurve3(outline.map(([x,y])=>V(x-cx,y-cy,0)),true)
 const spokes=Array.from({length:129},(_,i)=>rim.getPoint(i/128))
 grid(128,66,(u,v)=>{
 let p=spokes[Math.round(u*128)]
 return iris(p.x*v,p.y*v,.009)
 },(u,v)=>{
 let p=spokes[Math.round(u*128)],x=p.x*v,y=p.y*v
 let c=blend(0x1a101b,0x5d2d41,.39-y*2.85)
 let roseEdge=L?-.011-.71*abs(x-.048)+.079*cl((-x-.004)*24):.014-.59*abs(x+.055)+.042*cl(x*36)
 c.lerp(C(0xb84970),cl((roseEdge-y)*99+.18))
 c.lerp(C(0xf08fa5),cl((.082-Math.hypot(x+(L?.02:.003),(y+.125)*1.12))*67))
 c.lerp(C(0x311a26),cl((.074-Math.hypot((x+.004)*1.35,y-.009))*148))
 c.lerp(C(0x20121c),cl((v-.884)*16))
 c.lerp(C(0x54293b),.55*gauss((x-.076)/.04,(y-.05)/.041))
 c.multiplyScalar(1-.245*cl((y+.025)/.177)**2)
 c.lerp(C(0xffbfcb),.125*gauss((x+.024)/.058,(y+.137)/.025))
 return c},4)
 function shine(x,y,w,h,c,slant=0){
 grid(26,5,(u,v)=>{
 let a=cos(u*D)*w*v
 return iris(x+a,y+sin(u*D)*v*h+slant*a,.015)
 },(u,v)=>blend(c,0x955263,.3*v**5),4)
 }
 shine(L?-.076:-.099,L?.072:.069,.054,L?.038:.04,0xe9d8e0,L?.1:.22)
 if(L)shine(.077,.052,.012,.014,0x77374d)
 shine(L?-.006:0,L?.012:.027,.01,.013,0xffe3e4,-s*.55)
 shine(L?-.1:.101,L?-.062:-.084,.017,.02,L?0xe97693:0xffc7d9)
 
 function line(f,r,c,z,k=4,n=33){
 tube(t=>{let [x,y]=f(t);return point(x,y,z)},r,c,k,n,8,.48)}
 const inkColor=(u,v)=>blend(0x180e18,0x38242e,.81*sin(P*v)**.6)
 grid(110,9,(u,v)=>point(s*X(u),mix(A(u)-.003,roof(u),v),.036),inkColor,4)
 // Lash shadow stays behind the white of the eye, including while closing.
 grid(86,18,(u,v)=>point(s*X(u),roof(u)+.116*(v-.53),.005),
 (u,v)=>wash(0x773747,.225*gauss((v-.48)/.295,0)*sin(u*P)**.6),5)
 grid(74,16,(u,v)=>point(s*X(u),white(u)-.074*v,.005),
 (u,v)=>wash(0xa33a51,.145*(1-v)**2*sin(P*u)**.66),5)
 const end=L?.757:.781,tip=L?-.312:-.255
 // Roll the lash back along the outer corner with a small taper.
 grid(56,10,(u,v)=>{
 let x=mix(outer-.1,end,u),t=cl((x-inner)/span),q=cl((x-outer)/(end-outer))
 let hi=roof(t)+q*(tip-tops[10])-.012*sin(q*P)
 let corner=A(1)-.133*open-.003
 let lo=x<outer?A(t)-.003-.133*open*(1-sqrt(max(0,1-cl((x-outer+.1)*10)**3))):mix(corner,hi,q**.78)
 if(!open){
 let endY=shut(1),base=shut(.87)
 hi=mix(roof(.87),endY+.022,u)
 lo=mix(base-.002,endY+.022,u)-.011*sin(P*u)
 x=mix(X(.87),outer+.047,u)
 }
 return point(x*s,mix(lo,hi,v),.037)
 },inkColor,4)
 for(let [j,t] of [.947,.706].entries()){
 let x=X(t),y=roof(t)-.01
 line(u=>[s*(x+(.062-.018*j)*u),y+(.026+.025*j)*u-.006*sin(P*u)],u=>.015*(1-u**2),0x211620,.042,4,14)}
 // Thin parallel line at the inner canthus.
 line(u=>[s*X(u*.42),roof(u*.42)+.004+.013*sin(u*P)],u=>.0057*open*sin(u*P),0x56303b,.042)
 line(u=>[s*(.286+.398*u),.022+lift-.04+bias*s+(.044-arch)*(1-2*u)+.028*sin(u*P)-.043*u*u],u=>.0165*sin(P*u)**.63,0x2d1824,.028)
 }
 let w=[.142,.125,.147,.12,.054,.082,.164,.132][idx],mid=t=>-.708+tilt*t+curve*t*t+.004*cos(t*P*1.6)*cl(gap*12)*cl(w*10),upper=t=>mid(t)+.003*cos(2*P*t)*(1-t*t)*cl(gap*10),lower=t=>mid(t)-gap*max(0,1-t*t)**.56-.006*cos(t*P*1.6)*cl(gap*12)
 // Feather the lip edges and give the corners a small cast shadow.
 grid(58,16,(u,v)=>{
 let t=2*u-1
 return point(w*t,lower(t)-.046*v,.004)
 },(u,v)=>wash(0xaf364b,.142*(1-v)**2*sin(P*u)**.55),5)
 for(let s of sides)grid(40,9,(u,v)=>point(s*w+.043*cos(u*D)*v,upper(s)+.041*sin(u*D)*v,.005),
 (u,v)=>wash(0x8b2734,.21*(1-v)**2),5)
 let lip=(t,v,z)=>point(w*t,mix(lower(t),upper(t),v),z)
 grid(42,10,(u,v)=>lip(2*u-1,v,.012),(u,v)=>blend(0xa74452,0xf49ca3,.92-.86*v**2.85+.084*sin(P*u)),4)
 grid(36,5,(u,v)=>{let t=(u-.5)*1.38;return lip(t,.37*sin(u*P)*v,.016)},(u,v)=>blend(0xfca3a7,0xf69ba3,v**1.2),4)
 let l=[.046,.016,.044,.004,0,0,.038,.046][idx]
 grid(10,6,(u,v)=>{let t=.647+(u-.5)*.338*(1-v);return point(w*t,upper(t)-l*v,.023)},0xfffaf3,4)
 tube(u=>{let t=2*u-1;return point(w*t,upper(t),.026)},u=>.002+.0025*sin(P*u),0xa6474d,4,36,8,.62)
 tube(u=>{let t=2*u-1;return point(w*t,lower(t),.019)},u=>.002+.002*sin(P*u),0xe38e9e,4,36,8,.6)
 return buckets
}
// Paint broad contact shading into the vinyl and cloth, shared by GLB and viewer.
for(const [part,materials] of Object.entries(groups)){
 for(const [k,g] of Object.entries(materials)){
 if(+k===4||+k===1)continue
 for(let j=0;j<g.p.length;j+=3){
 let x=abs(g.p[j]),y=g.p[j+1],z=g.p[j+2],shade=0
 if(part==='Silken hair'&&z>.43&&x>.58){
 // Clear the outer lash while preserving the tip next to the cheek.
 g.p[j]+=Math.sign(g.p[j])*.041*gauss((x-.728)/.204,(y+.33)/.205)
 }
 if(part==='Silken hair' && x>.91 && y<.2){
 let alpha=-.101*cl((.48-y)/1.48)*cl((x-.907)/.286)
 let old=g.p[j];g.p[j]=old*cos(alpha)-y*sin(alpha);g.p[j+1]=old*sin(alpha)+y*cos(alpha)
 }
 if(part==='Costume'){
 shade=.58*gauss(x/.56,(y-2.972)/.148)+.21*gauss((x-1.08)/.226,(y-1.947)/.142)
 shade+=.39*gauss((x-.23)/.21,(y-1.294)/.207)+.17*gauss(x/.52,(y-2.186)/.084)
 shade+=.24*gauss((x-.5)/.19,(y-2.413)/.068)+.34*gauss((x-.89)/.123,(y-2.198)/.075)
 }
 if(part==='Head'&&z>0){
 shade=.067*gauss(x/.169,(y+.711)/.072)
 }
 if(part==='Silken hair'){
 shade=.382*gauss((x-1.215)/.28,(y-.51)/.37)+.13*gauss((x-.824)/.26,(y+.776)/.32)
 if(z<-.31&&y<-.12)shade+=.19
 }
 g.c[j]*=1-shade*.78;g.c[j+1]*=1-shade;g.c[j+2]*=1-shade*.91
 }
 }
}
let faces=expressions.map((_,i)=>face(i));groups.Expression=faces[0]
// Match the measured widths of the head, cheek line and eye spacing.
function shapeHead(mats){
 for(let g of Object.values(mats))for(let i=0;i<g.p.length;i+=3){
 let x=g.p[i],y=g.p[i+1],z=g.p[i+2]
 g.p[i]*=.91
 g.p[i+1]+=- .055*cl((y-.05)/1.12)-.077*gauss((x+.013)/.161,(y-1.22)/.126)
 }
}
for(let name of ['Head','Silken hair','Accessories'])shapeHead(groups[name])
for(let f of faces)shapeHead(f)
for(let b of Object.values(groups.Costume))for(let j=0;j<b.p.length;j+=3){
 let y=b.p[j+1]
 b.p[j+1]+=-.062*cl((1.53-y)/.77)+.027*cl((y-2.5)/.46)+.055*gauss((y-2.247)/.282,0)*cl((.851-abs(b.p[j]))/.322)
 b.p[j]*=.926+.08*cl((y-1.4)/.976)+.069*cl((1.42-y)*4)-.097*gauss((y-2.387)/.273,0)*cl((.64-abs(b.p[j]))/.212)
 b.p[j]+=.076
 if(y<.68)b.p[j+1]+=.051*cl(1-Math.abs(y-.581)/.36)
}
require('./lighting.cjs')(groups,T)
require('./palette.cjs')(groups,T)
require('./softbox.cjs')(groups,T)
let gl={asset:{version:'2.0',generator:'LILITH / Nocturne Atelier'},scene:0,scenes:[{nodes:[0]}],nodes:[{name:'Lilith',children:[1]},{name:'Neck',translation:[0,4.02,0],rotation:new T.Quaternion().setFromEuler(new T.Euler(.005,.043,.101)).toArray(),children:[]}],meshes:[],materials:[],bufferViews:[],accessors:[],buffers:[]},chunks=[],len=0
function acc(arr,type='VEC3',ind=false){
 let a=ind?new Uint32Array(arr):new Float32Array(arr),b=Buffer.from(a.buffer)
 let view=gl.bufferViews.push({buffer:0,byteOffset:len,byteLength:b.length,target:ind?34963:34962})-1
 chunks.push(b);len+=b.length
 let rec={bufferView:view,componentType:ind?5125:5126,type,count:ind?a.length:a.length/(type==='VEC4'?4:3)}
 if(!ind&&type==='VEC3'){let box=new T.Box3().setFromArray(a);rec.min=box.min.toArray();rec.max=box.max.toArray()}
 return gl.accessors.push(rec)-1
}
parts.forEach((name,j)=>gl.materials.push({name,doubleSided:true,pbrMetallicRoughness:{metallicFactor:[0,.59,.04,.25,0,0][j],roughnessFactor:[.9,.263,.613,.484,.86,1][j]}}))
gl.extensionsUsed=['KHR_materials_unlit']
for(let m of [4,5])gl.materials[m].extensions={KHR_materials_unlit:{}}
gl.materials[5].alphaMode='BLEND'
function normals(a){
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(a.p,3));geo.setIndex(a.i);geo.computeVertexNormals()
 let arr=geo.attributes.normal.array
 for(let i=0;i<arr.length;i+=3)if(!arr[i]&&!arr[i+1]&&!arr[i+2])arr[i+2]=1
 return arr
}
for(let [name,bs] of Object.entries(groups)){
 if(!Object.keys(bs).length)continue;let mesh={name,primitives:[]},morph=name==='Expression'
 if(morph){mesh.weights=Array(7).fill(0);mesh.extras={targetNames:['Delight','Wink','SideEye','Surprise','Pout','Laugh','Blink']}}
 for(let [k,b] of Object.entries(bs)){
 let norm=normals(b)
 if(name==='Head'&&+k===0){
 // Weld vertex attributes on the facial meridian. Soften the tiny nose normal
 // without changing the silhouette or the surface used by morph targets.
 for(let row=0;row<=164;row++){
  let first=row*217*3,last=first+216*3
  for(let arr of [norm,b.c])for(let ch=0;ch<3;ch++)
   arr[first+ch]=arr[last+ch]=(arr[first+ch]+arr[last+ch])/2
 }
 const n=V(0,0,1)
 for(let k=0;k<217*165*3;k+=3){
  n.fromArray(norm,k)
  if(b.p[k+2]>.7){
   let f=.61*gauss(b.p[k]/.098,(b.p[k+1]+.589)/.089)
   n.lerp(V(0,-.34,.94),f)
  }
  if(n.lengthSq())n.normalize().toArray(norm,k)
 }
 }
 let prim={material:+k,indices:acc(b.i,'SCALAR',true),attributes:{POSITION:acc(b.p),COLOR_0:acc(b.c.map(cl),+k===5?'VEC4':'VEC3'),NORMAL:acc(norm)}}
 if(morph)prim.targets=faces.slice(1).map(f=>({POSITION:acc(f[k].p.map((x,i)=>x-b.p[i])),NORMAL:acc(normals(f[k]).map((x,i)=>x-norm[i]))}))
 mesh.primitives.push(prim)}
 gl.nodes[['Nocturne','Costume'].includes(name)?0:1].children.push(gl.nodes.push({name,mesh:gl.meshes.push(mesh)-1})-1)
 console.log(name,mesh.primitives.reduce((a,b)=>a+gl.accessors[b.indices].count/3,0))
}
gl.buffers=[{byteLength:len}]
let js=JSON.stringify(gl);js+=' '.repeat((4-js.length%4)%4)
let buf=Buffer.concat([Buffer.from(new Uint32Array([0x46546c67,2,28+js.length+len,js.length,0x4e4f534a]).buffer),Buffer.from(js),Buffer.from(new Uint32Array([len,0x004e4942]).buffer),...chunks])
fs.writeFileSync('Lilith.glb',buf)


