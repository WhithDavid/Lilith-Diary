// Fit the diffuse material palette against nearby swatches on the concept sheet.
// Only compare similar hues. Reject the background and all contrasting objects.
const palette=require('fs').readFileSync(__dirname+'/target.rgb')
module.exports=(groups,T)=>{
const M=new T.Matrix4().makeRotationFromEuler(new T.Euler(.005,.043,.101)).setPosition(0,4.02,0)
const clamp=(v,l=0,h=1)=>Math.min(h,Math.max(v,l))
const swatches=new Map()
function swatch(X,Y,kind){
 let x=Math.round(X),y=Math.round(Y),key=(x+y*553)*10+kind
 if(swatches.has(key))return swatches.get(key)
 let r=0,g=0,b=0,w=0,rad=kind===1?4:kind===2?7:5
 for(let j=y-rad;j<=y+rad;j++)for(let i=x-rad;i<=x+rad;i++){
 if(i<0||i>=553||j<0||j>=774)continue
 let k=(j*553+i)*3,R=palette[k],G=palette[k+1],B=palette[k+2]
 if(kind===1 && (R>132||R-G>45||G>B+14))continue
 if(kind===2 && (R<142||R-G<43||G<66||B-G<6||G>180))continue
 if(kind===3 && (R<176||R<G+12||R-G>103||B>G+9||G<121))continue
 let a=Math.exp(-2.9*((i-X)**2+(j-Y)**2)/(rad*rad))
 r+=a*R;g+=a*G;b+=a*B;w+=a
 }
 let sample=w>1.7?[r/w,g/w,b/w,clamp(w/(rad*rad)*1.7)]:null;swatches.set(key,sample);return sample
}
for(let [name,mats] of Object.entries(groups)){
 if(name==='Expression')continue
 for(let [k,geo] of Object.entries(mats)){
 if(k==='4'||k==='1')continue
 let point=new T.Vector3(),c=new T.Color()
 for(let i=0;i<geo.p.length;i+=3){
 point.fromArray(geo.p,i)
 let [x,y,z]=point.toArray()
 if(name!=='Costume')point.applyMatrix4(M)
 let sx=276+point.x*145.51,sy=422-145.33*(point.y-2.457)+point.z*7.27
 let weight=clamp((z+.1)*3.1)
 c.fromArray(geo.c,i).convertLinearToSRGB()
 let kind=k==='0'?3:c.r>.39&&c.r-c.g>.12?2:1
 let target=swatch(sx,sy,kind)
 if(target&&weight>.02){
 let amp=kind===1?.72:kind===2?.74:.62
 if(name==='Head')amp=.55*(1-Math.exp(-(((Math.abs(x)-.385)/.36)**4+((y+.34)/.255)**4)))
 let d=amp*weight*target[3]
 let mid=(c.r+c.g+c.b)/3,ref=(target[0]+target[1]+target[2])/765
 let delta=clamp(ref-mid,-.124,.155)
 for(let j=0;j<3;j++){
 let base=[c.r,c.g,c.b][j]
 let offset=clamp((target[j]/255-ref)-(base-mid),-.081,.081)
 c[['r','g','b'][j]]=clamp(base+d*(delta+offset))
 }
 }
 if(name==='Silken hair' && y<-.56){
 let warm=clamp((-y-.56)*.71)*.083
 c.r+=warm;c.g+=warm*.29;c.b+=warm*.55
 }
 if(name==='Silken hair'&&kind===1){c.r*=.985;c.g*=.91;c.b*=.924}
 if(name==='Head'&&z>.34){
 let q=Math.exp(-((y+.416)**2/.011+(Math.abs(x)-.42)**2/.033))
 c.r*=1-.076*q;c.g*=1-.165*q;c.b*=1-.103*q
 }
 if(name==='Head'&&k==='0'){
 let d=clamp((z-.33)*2.2)*clamp((-.132-y)*5)
 let edge=Math.exp(-((y+.718)**2/.052))*d
 let cheek=Math.exp(-((y+.654)**2/.025+(Math.abs(x)-.453)**2/.046))*d
 c.r+=.12*cheek;c.g+=.081*cheek;c.b+=.075*cheek
 c.r=Math.min(1,c.r+.063*d+.096*edge);c.g=Math.min(1,c.g+.046*d+.086*edge);c.b=Math.min(1,c.b+.023*d+.099*edge)
 }
 if(name==='Costume'&&k==='2'&&kind===1)c.multiplyScalar(.86)
 if(name==='Costume'&&k==='2'&&kind===2){c.r*=.96;c.g*=.972;c.b*=.972}
 c.convertSRGBToLinear().toArray(geo.c,i)
 }
 }
}
}
