// Cast the fringe and the cheek locks onto the head in its local coordinate system.
// Orthographic depth maps sheared along samples over a large diffused key.
module.exports=function shadeFace(groups,T){
 const N=448,S=182,g=groups.Head[0],hair=groups['Silken hair'][3]
 const {p,i}=hair,depth=new Float32Array(N*N),xy=new Float32Array(p.length)
 const count=g.p.length/3, occ=new Float32Array(count)
 const samples=Number(process.env.SOFTBOX||144),tris=[]
 for(let j=0;j<i.length;j+=3){
  let a=i[j]*3,b=i[j+1]*3,c=i[j+2]*3
  if(Math.max(p[a+2],p[b+2],p[c+2])>.25&&Math.abs(p[a])<1.45)tris.push(a,b,c)
 }
 for(let s=0;s<samples;s++){
  let r=Math.sqrt((s+.5)/samples),phi=s*2.39996323
  let tx=-.16+.76*r*Math.cos(phi),ty=.59+.62*r*Math.sin(phi)
  depth.fill(-10)
  for(let j=0;j<p.length;j+=3){
   xy[j]=N*.5+S*(p[j]-tx*(p[j+2]-.8))
   xy[j+1]=N*.66+S*(p[j+1]-ty*(p[j+2]-.8))
  }
  for(let j=0;j<tris.length;j+=3){
   let a=tris[j],b=tris[j+1],c=tris[j+2]
   let x=xy[a],y=xy[a+1],z=p[a+2],dx=xy[b]-x,dy=xy[b+1]-y,dz=p[b+2]-z,ex=xy[c]-x,ey=xy[c+1]-y,ez=p[c+2]-z
   let det=dx*ey-dy*ex
   if(Math.abs(det)<1e-6)continue
   let x0=Math.max(0,Math.ceil(x+Math.min(0,dx,ex))),x1=Math.min(N-1,x+Math.max(0,dx,ex))
   let y0=Math.max(0,Math.ceil(y+Math.min(0,dy,ey))),y1=Math.min(N-1,y+Math.max(0,dy,ey))
   for(let v=y0;v<=y1;v++)for(let u=x0;u<=x1;u++){
    let f=((u-x)*ey-(v-y)*ex)/det,h=((v-y)*dx-(u-x)*dy)/det
    if(f<0||h<0||f+h>1)continue
    let id=v*N+u
    depth[id]=Math.max(depth[id],z+f*dz+h*ez)
   }
  }
  for(let j=0;j<count;j++){
   let x=g.p[3*j],y=g.p[3*j+1],z=g.p[3*j+2]
   if(z<.18||y>.36)continue
   let u=Math.round(N*.5+S*(x-tx*(z-.8))),v=Math.round(N*.66+S*(y-ty*(z-.8)))
   if(u>=0&&v>=0&&u<N&&v<N&&depth[v*N+u]>z+.008)occ[j]+=1/samples
  }
 }
 const w=new Float32Array(count),sum=new Float32Array(count)
 for(let pass=0;pass<3;pass++){
  w.fill(0);sum.fill(0)
  for(let j=0;j<g.i.length;j+=3)for(let k=0;k<3;k++){
   let id=g.i[j+k]
   sum[id]+=occ[g.i[j+(k+1)%3]]+occ[g.i[j+(k+2)%3]]
   w[id]+=2
  }
  for(let j=0;j<count;j++)occ[j]=occ[j]*.38+.62*sum[j]/Math.max(1,w[j])
 }
 const sat=a=>Math.min(1,Math.max(0,a)),bell=(x,y)=>Math.exp(-x*x-y*y)
 const col=new T.Color()
 for(let j=0;j<count;j++){
  let x=g.p[j*3],a=Math.abs(x),y=g.p[j*3+1],z=g.p[j*3+2]
  if(z<.18||y>.36)continue
  let weight=sat((z-.18)*3.3)*sat((.36-y)*6)
  let cast=occ[j]*weight*.88,temple=bell((a-.675)/.105,(y+.398)/.28)*weight
  let chin=bell(x/.54,(y+.95)/.074)*weight
  let blush=bell((a-.416)/.193,(y+.628)/.091)*weight
  let eye=bell((a-.39)/.269,(y+.37)/.152)*weight*.59
  let under=bell((x-.011)/.042,(y+.611)/.022)*weight*.21
  let glow=bell((x+.018)/.036,(y+.568)/.022)*weight*.32
  let mouth=bell(x/.16,(y+.768)/.091)*weight
  let base=bell(x/.43,(y+.46)/.31)*weight
  col.fromArray(g.c,j*3).convertLinearToSRGB()
  col.r=sat(col.r*(1-.211*cast-.15*temple-.07*eye-.033*chin-.022*mouth-.057*under-.03*base)+.03*glow+.078*blush)
  col.g=sat(col.g*(1-.294*cast-.185*temple-.141*eye-.065*chin-.043*mouth-.114*under-.018*base)+.081*glow+-.009*blush)
  col.b=sat(col.b*(1-.259*cast-.148*temple-.092*eye-.07*chin-.029*mouth-.103*under-.028*base)+.054*glow-.012*blush)
  col.convertSRGBToLinear().toArray(g.c,3*j)
 }
}
