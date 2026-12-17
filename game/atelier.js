// Seven fitted sets. The skirt shell follows the original Camellia waist and raised side seams.
window.makeAtelier=function(T,body,neck,ornament){
 const {sin,cos,PI}=Math,D=PI*2,V=(...p)=>new T.Vector3(...p)
 const cache=new Map()
 let active=null
 function sew(id){
  const base=new T.Group(),crown=new T.Group(),skirt=new T.Group(),wings=[],held=[]
  base.add(skirt);body.add(base);neck.add(crown)
  const colours=[[0x211928,0xffefdf,0x9a2e56],[0x381429,0xbe1642,0xff709e],[0x2a204c,0x7351aa,0xffd480],[0xf6a0b5,0xffe1db,0xc93861],[0x453149,0xc97da8,0xf1afbf],[0x680626,0xaa1037,0xf1b554],[0xeadfea,0xfff9ea,0x91b9f0]][id-6]
  function mat(c,metal=0,rough=.56){return new T.MeshStandardMaterial({color:c,roughness:rough,metalness:metal,side:T.DoubleSide})}
  const [dark,mid,accent]=colours.map(c=>mat(c)),gold=mat(0xffc265,.44,.25),ivory=mat(0xfff1dc),ruby=mat(0xc61c4c,.23,.17),ink=mat(0x24162b),pink=mat(0xffb4c6)
  function group(parent,x=0,y=0,z=0){const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
  function mesh(group,geo,m,x=0,y=0,z=0){let b=new T.Mesh(geo,m);b.position.set(x,y,z);group.add(b);return b}
  const sphere=new T.SphereGeometry(1,16,12)
  function oval(group,m,x,y,z,w,h=w,d=w){const o=mesh(group,sphere,m,x,y,z);o.scale.set(w,h,d);return o}
  function curve(parent,m,r,fn,n=36){
   let path=new T.CatmullRomCurve3(Array.from({length:n+1},(_,i)=>V(...fn(i/n))))
   return mesh(parent,new T.TubeGeometry(path,n,r,7,false),m)
  }
  function fabric(g,m,f,n=96,b=12){
   const vertices=[],ix=[]
   for(let j=0;j<=b;j++)for(let i=0;i<=n;i++){
     vertices.push(...f(i/n,j/b));let k=j*(n+1)+i
     if(i&&j)ix.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(ix);geo.computeVertexNormals()
   return mesh(g,geo,m)
  }
  function plaque(g,m,shape,depth,x,y,z){
    const geo=new T.ExtrudeGeometry(shape,{depth,bevelThickness:.009,bevelSize:.009,bevelSegments:3,curveSegments:16})
    return mesh(g,geo,m,x,y,z)
  }
  function star(g,x,y,z,r,m=gold){
   const path=new T.Shape()
   for(let i=0;i<10;i++){let a=D*i/10,l=i%2?r*.46:r;path[i?'lineTo':'moveTo'](l*sin(a),l*cos(a))}
   path.closePath();return plaque(g,m,path,.015,x,y,z)
  }
  function heart(g,x,y,z,r,m){
   const s=new T.Shape()
   s.moveTo(0,-r);s.bezierCurveTo(-1.8*r,.24*r,-.65*r,1.34*r,0,.54*r);s.bezierCurveTo(.65*r,1.34*r,1.8*r,.24*r,0,-r)
   return plaque(g,m,s,.019,x,y,z)
  }
  function bow(g,x,y,z,r,m){
   for(let sign of [-1,1]){
    oval(g,m,x+sign*.63*r,y+.08*r,z,.69*r,.42*r,.25*r).rotation.z=sign*.29
    oval(g,m,x+sign*.38*r,y-.43*r,z-.01,.21*r,.63*r,.12*r).rotation.z=sign*.45
   }
   oval(g,gold,x,y,z+.14*r,r*.35);oval(g,ruby,x,y,z+.34*r,r*.25)
  }
  function point(a,t,add=0,drop=0){
   const s=sin(a),c=cos(a),side=Math.abs(s),u=1-t
   const fold=cos(14*a+.29*sin(a*2)+.11*sin(a*4+.23))
   const r=.442+.822*Math.pow(Math.max(0,u),1.06)+(.041*u+.015)*fold+add
   return [s*r,1.318+.955*t+.337*side**2.6*u+.11*side**4*sin(PI*t)-drop,.815*r*c]
  }
  function layer(lo,hi,m,trim,wave=.03,n=14,add=0,opening=0){
   function pt(u,v){
    const a=opening+(D-2*opening)*u
    const t=lo+(hi-lo)*v,flounce=(1-v)*wave
    return point(a,t,add+.88*flounce*(.6+.4*cos(n*a))+(1-v)*.042+.014*cos(a*46)*(1-v),flounce*(.6+.4*cos(n*a)))
   }
   fabric(skirt,m,pt,192,14)
   curve(skirt,trim,.014,t=>pt(t,0),196)
   if(wave>.035)curve(skirt,trim,.007,t=>pt(t,.14),182)
   if(opening)for(let k of [0,1])curve(skirt,trim,.013,t=>pt(k,t))
  }
  function apron(width,top,m,trim){
    const f=(u,v)=>{
     const a=(u-.5)*width*(1-.13*v),t=top+(1-top)*v
     const p=point(a,t,.09+.147*(1-v),(.12*sin(PI*u)+.018*cos(18*PI*u))*(1-v))
     return p
    }
    fabric(skirt,m,f,80,12)
    for(let e of [0,1])curve(skirt,trim,.018,t=>f(e,t))
    curve(skirt,trim,.019,t=>f(t,0),90)
    for(let k=0;k<25;k++){const p=f(k/24,0);oval(skirt,m,...p,.048,.061,.043)}
  }
  const waist=group(base,.076,2.335,.387)
  function wing(s,angel){
    const g=group(base,.076+s*.50,2.50,-.16);g.scale.x=s;wings.push([g,s])
    if(angel){
      for(let i=0;i<7;i++){
        const l=1.49-i*.093,angle=.43-.14*i
        const x=.32+l*.49*cos(angle),y=-.09+l*.52*sin(angle)-.078*i
        const feather=oval(g,i%2?mid:dark,x,y,i*.017,l*.60,.155,.086);feather.rotation.z=angle
        oval(g,mid,x-.24,y-.04,i*.017+.10,l*.34,.156,.075).rotation.z=angle
      }
      star(g,1.70,.46,.14,.085)
    }else{
      const sh=new T.Shape();sh.moveTo(.26,-.44)
      sh.bezierCurveTo(.43,.01,.95,.34,1.58,.46)
      sh.quadraticCurveTo(1.25,.16,1.7,-.30)
      sh.quadraticCurveTo(1.15,-.13,1.31,-.61)
      sh.quadraticCurveTo(.87,-.42,.94,-.86)
      sh.quadraticCurveTo(.66,-.57,.26,-.44)
      const wing=plaque(g,ink,sh,.067,0,0,0)
      for(const [x,y] of [[1.65,-.26],[1.28,-.56],[.91,-.78]]){
        const patch=new T.Shape()
        patch.moveTo(.40,-.37);patch.quadraticCurveTo(.75,.17,1.45,.36);patch.quadraticCurveTo(1.15,.07,x,y);patch.quadraticCurveTo(.87,-.45,.40,-.37)
        if(x===1.28)plaque(g,mid,patch,.01,0,0,.071)
        curve(g,accent,.012,t=>[1.43*(1-t)+x*t-.19*sin(PI*t),.35*(1-t)+y*t,.118])
      }
      wing.rotation.x=.04
    }
  }
  let tail=null,hat=0
  if(id===6){
   layer(-.02,1,dark,ivory,.04,18)
   layer(.10,.52,dark,ivory,.065,17,.023)
   apron(1.33,.29,ivory,mid)
   for(const s of [-1,1]){
    curve(base,ivory,.056,t=>[.076+s*(.27+.07*t),2.28+t*.56,.33-.11*t])
    bow(base,.076+s*.42,2.24,.30,.106,ink)
   }
   for(let i=0;i<17;i++){
    const a=(i-8)*.078
    oval(crown,ivory,1.10*sin(a),1.03*cos(a)+.025,.52,.135,.204+.016*cos(i*PI),.113).rotation.z=-a
   }
   curve(crown,ink,.045,t=>[1.04*sin((t-.5)*1.39),.968*cos((t-.5)*1.39),.64])
   bow(crown,0,1.016,.666,.139,ink);hat=.10
  }
  if(id===7){
   layer(-.005,1,dark,mid,.075,10)
   layer(.19,1,mid,ink,.14,9,.044,.43)
   for(let s of [-1,1]){
    wing(s,false)
    const horn=group(crown,s*.49,.974,.62)
    const tube=(u,v)=>[s*(.225*sin(v*2.48)-.14*v+(.175*(1-v)+.009)*sin(D*u)),.68*v,(.172*(1-v)+.009)*cos(D*u)+.09*v]
    fabric(horn,mat(0x51132e,.24,.34),tube,36,28)
    for(const v of [.16,.29])curve(horn,gold,.013,t=>tube(t,v))
   }
   tail=group(base,.076,1.73,-.45)
   curve(tail,ink,.044,t=>[1.78*sin(1.92*t),.18*sin(6.28*t)-.55*sin(3.8*t),.80*t],64)
   heart(tail,1.68,.39,.81,.151,mid).rotation.z=.28;hat=.55
  }
  if(id===8){
   layer(-.055,1,dark,gold,.042)
   layer(.31,1,mid,gold,.14,7,.05)
   for(let i=-5;i<=5;i++)star(skirt,...point(i*.241,.14,.086),i%2?.042:.066)
   const cap=group(crown,-.24,.981,.17);cap.rotation.z=.18
   fabric(cap,dark,(u,v)=>[(.12+.99*v)*sin(D*u),.05*sin(3*D*u)*v+.042*v*v,(.12+.86*v)*cos(D*u)],84,10)
   curve(cap,gold,.02,t=>[1.11*sin(D*t),.05*sin(3*D*t)+.042,.98*cos(D*t)],84)
   const cone=(u,v)=>[.67*(1-v)*sin(D*u)-.48*v**3,1.01*sin(v*1.76),.68*(1-v)*cos(D*u)]
   fabric(cap,dark,cone,72,32)
   fabric(cap,mid,(u,v)=>{const [x,y,z]=cone(u,.116*v);return [x*1.018,y+.024,z*1.018]},64,4)
   star(cap,.08,.149,.703,.164);bow(cap,-.55,.14,.45,.153,mid)
   curve(cap,gold,.01,t=>[-.48-.10*t,1-.31*t,.05]);star(cap,-.59,.68,.05,.066)
   const wand=group(base,1.175,2.03,.555);held.push([wand,wand.position.clone()]);wand.rotation.z=-.36
   curve(wand,gold,.037,t=>[0,-.35+t*1.26,0]);star(wand,0,1.02,0,.212);oval(wand,mid,0,1.02,.06,.073);hat=1.08
  }
  if(id===9){
   layer(-.11,1,dark,mid,.08,16,.024)
   layer(.03,1,dark,mid,.05,16,.038)
   for(let i=-4;i<=4;i++){
     let [x,y,z]=point(i*.32,.31+(i%2?.18:0),.092)
     heart(skirt,x,y,z,.057,accent);oval(skirt,ivory,x,y+.053,z+.021,.028,.023,.016)
   }
   for(const s of [-1,1]){
    let ear=group(crown,s*.39,1.03,.34);ear.rotation.z=-s*.26
    oval(ear,mid,0,.29,0,.197,.497,.134);oval(ear,dark,0,.303,.088,.122,.37,.070)
    oval(base,mid,.076+s*.218,.359,.193,.26,.217,.334)
   }
   for(let i=0;i<13;i++){let a=(i-6)*.112;oval(crown,mid,sin(a),.99*cos(a),.587,.164,.143,.13)}
   bow(crown,.458,.93,.72,.182,accent)
   const bear=group(base,-.75,1.96,.89);held.push([bear,bear.position.clone()])
   oval(bear,mid,0,-.132,0,.202,.258,.163)
   for(const s of [-1,1])oval(bear,mid,s*.147,.247,.03,.106)
   oval(bear,ivory,0,.1,.06,.232,.207,.182)
   for(const s of [-1,1]){
    oval(bear,ink,s*.082,.115,.228,.026)
    oval(bear,mid,s*.155,-.282,.09,.096)
   }
   oval(bear,accent,0,.049,.24,.037,.025,.022);hat=.80
  }
  if(id===10){
    layer(.016,1,dark,accent,.04,16)
    layer(.24,1,mid,ivory,.134,12,.04)
    const ears=ornament(T,2);crown.add(ears)
    for(const s of [-1,1]){
      const paw=group(base,.076+s*1.049,2.032,.542);held.push([paw,paw.position.clone()])
      oval(paw,dark,0,0,0,.219,.222,.189)
      oval(paw,pink,0,-.04,.179,.098,.069,.033)
      for(let i=-1;i<=1;i++)oval(paw,pink,.084*i,.083-Math.abs(i)*.03,.156,.039,.048,.036)
    }
    tail=group(base,.076,1.55,-.36)
    curve(tail,dark,.113,t=>[1.78*sin(t*2.04),-.58*sin(4.3*t),.86*t],68)
    oval(tail,accent,1.59,.536,.86,.136,.15,.123)
    bow(tail,1.71,.27,.856,.141,pink)
    hat=.21
  }
  if(id===11){
    layer(-.235,1,dark,gold,.065,16,.028)
    layer(-.119,1,mid,gold,.115,12,.047,.48)
    layer(.234,1,dark,gold,.18,8,.095,.65)
    for(let i=-4;i<=4;i++){
     const p=point(i*.32,.081,.116);oval(skirt,gold,...p,.034)
    }
    for(let s of [-1,1]){
     const edge=(u,t)=>[.076+s*(.39+.91*t+.31*u*t),2.71-1.72*t+.11*sin(3*PI*u)*t,-.436-.343*t+.16*cos(12*u)*t]
     fabric(base,mid,edge,24,22);curve(base,gold,.021,t=>edge(1,t))
     curve(base,gold,.015,t=>[.076+s*.7*t,2.34-.17*t-.19*sin(t*PI),.51+.063*sin(PI*t)-.36*t**3])
    }
    const tiara=ornament(T,1);tiara.scale.setScalar(1.29);tiara.position.y-=.039;crown.add(tiara);hat=.32
  }
  if(id===12){
   layer(-.082,1,dark,gold,.04,16,.013)
   layer(.065,1,mid,accent,.057,15,.043)
   layer(.32,1,mid,gold,.136,10,.08)
   for(const s of [-1,1])wing(s,true)
   for(let i=-4;i<=4;i++)star(skirt,...point(i*.28,.173,.11),.044)
   const halo=mesh(crown,new T.TorusGeometry(.71,.037,10,80),gold,0,1.53,.015)
   halo.rotation.set(1.39,0,0);gold.emissive.setHex(0x804315)
   for(let i=-2;i<=2;i++)star(crown,.274*i,.98-.064*Math.abs(i),.66,.078-.014*Math.abs(i))
   hat=.531
  }
  bow(waist,0,-.026,.113,.212,id===6?ink:accent)
  if(id===10)oval(waist,gold,0,-.104,.24,.101)
  if(id===11||id===12)heart(waist,0,-.025,.24,.119,id===11?ruby:accent)
  return {base,crown,hat,skirt,waist,wings,tail,held}
 }
 return {
  wear(i){
    if(active)active.base.visible=active.crown.visible=false
    if(i<6){active=null;return}
    if(!cache.has(i))cache.set(i,sew(i))
    active=cache.get(i);active.base.visible=active.crown.visible=true
  },
  height(){return active?.hat||0},
  hideCrown(hide){if(active)active.crown.visible=!hide},
  animate(now,x,y,z,lag,rise,swing,lift){
    if(!active)return
    const {skirt,waist,wings,tail,held}=active
    skirt.position.set(.076+.52*x+.09*lag,.51*y+.17*rise,.58*z)
    waist.position.set(.076+.8*x,2.335+.83*y,.387+.84*z)
    for(const [mesh,p] of held){
      const side=p.x-.076
      mesh.position.set(p.x+.56*x+side*(.46*lift+.10*y)+.03*lag,
        p.y+.56*y+lift+.05*rise,p.z+.56*z+.53*lift+.013*side*lag)
    }
    for(const [g,s] of wings)g.rotation.y=s*(.12+.17*swing*sin(3.1*now)+.47*lag)
    if(tail){tail.rotation.z=.19*sin(2.72*now)*swing+.37*lag;tail.rotation.y=.15*sin(2*now)*swing}
  }
 }
}
