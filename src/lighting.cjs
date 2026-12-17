// Area lighting baked on the rest mesh. Visibility is integrated from a
// spherical set of soft box samples. No camera or image data is baked in.
module.exports=function bake(groups,T){
 const N=640,S=98,depth=new Float32Array(N*N),sets=[]
 const M=new T.Matrix4().makeRotationFromEuler(new T.Euler(.005,.043,.101)).setPosition(0,4.02,0)
 for(let [name,mats] of Object.entries(groups)){
 if(name==='Expression')continue
 for(let [k,g] of Object.entries(mats)){
 if(k==='4')continue
 let w=Float32Array.from(g.p)
 if(name!=='Costume'&&name!=='Nocturne')for(let j=0;j<w.length;j+=3)new T.Vector3().fromArray(w,j).applyMatrix4(M).toArray(w,j)
 sets.push({g,w,ind:Uint32Array.from(g.i),project:new Float32Array(w.length),vis:new Float32Array(w.length/3),name,k})
 }}
 let total=0
 const samples=+(process.env.AO||144)
 for(let s=0;s<samples;s++){
 let c=(s+.5)*2/samples-1,r=Math.sqrt(1-c*c),a=s*2.39996323,
 x=r*Math.cos(a),y=c,z=r*Math.sin(a),l=-Math.sin(a),m=Math.cos(a)
 let weight=.52+.48*Math.max(0,y)+1.6*Math.max(0,-.39*x+.69*y+.61*z)**5+.68*Math.max(0,.77*x+.33*y+.52*z)**4
 total+=weight
 depth.fill(-1e6)
 for(let {w,ind,project:p} of sets){
 for(let j=0;j<w.length;j+=3){
 let X=w[j],Y=w[j+1]-2.6,Z=w[j+2]
 p[j]=(l*X+m*Z)*S+N*.5
 p[j+1]=(m*y*X-r*Y-l*y*Z)*S+N*.5
 p[j+2]=(x*X+y*Y+z*Z)*S
 }
 for(let j=0;j<ind.length;j+=3){
 let a=ind[j]*3,b=ind[j+1]*3,c=ind[j+2]*3
 let x0=p[a],y0=p[a+1],z0=p[a+2],x1=p[b]-x0,y1=p[b+1]-y0,z1=p[b+2]-z0,x2=p[c]-x0,y2=p[c+1]-y0,z2=p[c+2]-z0
 let den=x1*y2-x2*y1
 if(Math.abs(den)<.00001)continue
 let xmin=Math.ceil(x0+Math.min(0,x1,x2)),xmax=x0+Math.max(0,x1,x2)
 let ymin=Math.ceil(y0+Math.min(0,y1,y2)),ymax=y0+Math.max(0,y1,y2)
 for(let v=ymin;v<=ymax;v++)for(let u=xmin;u<=xmax;u++){
 let f=((u-x0)*y2-(v-y0)*x2)/den,g=((v-y0)*x1-(u-x0)*y1)/den
 if(f<0||g<0||f+g>1)continue
 let ix=v*N+u,d=z0+z1*f+z2*g
 if(d>depth[ix])depth[ix]=d
 }
 }
 }
 for(let {project:p,vis} of sets){
 for(let j=0;j<p.length;j+=3){
 let u=Math.round(p[j]),v=Math.round(p[j+1]),dz=depth[v*N+u]-p[j+2]
 if(dz<1.1)vis[j/3]+=weight
 }
 }
 }
 for(let {g,vis,ind,name,k} of sets){
 let temp=new Float32Array(vis.length),wt=new Float32Array(vis.length)
 for(let pass=0;pass<3;pass++){
 temp.fill(0);wt.fill(0)
 for(let i=0;i<ind.length;i+=3){
 let x=ind[i],y=ind[i+1],z=ind[i+2]
 temp[x]+=vis[y]+vis[z];temp[y]+=vis[x]+vis[z];temp[z]+=vis[x]+vis[y]
 wt[x]+=2;wt[y]+=2;wt[z]+=2
 }
 for(let i=0;i<vis.length;i++)vis[i]=.46*vis[i]+.54*temp[i]/(wt[i]||1)
 }
 for(let i=0;i<vis.length;i++){
 let a=Math.min(1,vis[i]/total*1.77),f=name==='Head'?.36:k==='1'?.45:.88
 let shade=(1-Math.pow(a,.86))*f
 if(name==='Head'&&g.p[3*i+2]>.15){
 let lift=1+.305*Math.exp(-((g.p[3*i+1]+.798)**2)/.036)
 g.c[3*i]*=lift;g.c[3*i+1]*=lift;g.c[3*i+2]*=lift
 }
 g.c[3*i]*=1-shade*.89;g.c[3*i+1]*=1-shade;g.c[3*i+2]*=1-shade*.92
 }
 }
}
