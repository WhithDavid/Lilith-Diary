/* Camellia II — a lightweight rig for the original, embedded GLB. */
(function () {
  'use strict';
  const clamp = (n, a = -1, b = 1) => Math.min(b, Math.max(a, n));
  const ease = (n) => (n = clamp(n, 0, 1), n * n * (3 - 2 * n));
  const PI = Math.PI, sin = Math.sin, cos = Math.cos;
  const dye = [
    null,
    [[1, .115, .218], [.40, .027, .078]],
    [[.379, .699, 1], [.046, .134, .30]],
    [[.698, .391, 1], [.205, .066, .389]],
    [[1, .736, .376], [.37, .201, .079]], [[.92,.025,.095],[.165,.006,.024]],
    [[.98,.925,.90],[.055,.038,.06]],[[.95,.036,.109],[.115,.019,.045]],
    [[.62,.375,.87],[.086,.037,.16]],[[1,.55,.66],[.78,.42,.49]],
    [[.89,.49,.69],[.216,.095,.21]],[[.84,.024,.071],[.17,.012,.034]],
    [[.93,.94,1],[.57,.62,.88]]
  ];

  // The source model's stitched grids have independent vertex ranges. Keep
  // separate weights per ribbon or lock, independent of its current shading.
  function patches(geo, callback) {
    const ix = geo.index.array;
    let first = 0, end = 0;
    for (let j = 0; j < ix.length; j += 3) {
      if (ix[j] >= end && end) {
        callback(first, end);
        first = end;
      }
      end = Math.max(end, ix[j] + 1, ix[j+1] + 1, ix[j+2] + 1);
    }
    if (end) callback(first, end);
  }

  function outfit(meshName, kind, geo) {
    if (kind === 0 || kind >= 4 || meshName === 'Head') return;
    const attr = geo.attributes.color, out = attr.array, source = out.slice();
    const regions = [];
    patches(geo, (start, end) => {
      let red = 0;
      for (let i = start; i < end; ++i) red += source[3*i];
      const accent = red / (end-start) > .077;
      const hair = meshName === 'Silken hair' && kind === 3;
      // Preserve the dark part of the hairstyle.
      if (hair && !accent) return;
      regions.push({start: start*3, end: end*3, accent});
    });
    return index => {
      if (!index) out.set(source);
      else for (const {start,end,accent} of regions) {
        const tone = dye[index][accent || kind === 1 ? 0 : 1];
        for (let i = start; i < end; i += 3) {
          const r = source[i], g = source[i+1], b = source[i+2];
          const peak = Math.max(r, g, b);
          const strength = kind === 1 ? clamp((r-g)*2.1,0,.8) : accent ? .97 : .81;
          const value = peak * (accent || kind === 1 ? 1.1 : 3.2);
          out[i]   = clamp(r + strength*(value*tone[0]-r),0,1);
          out[i+1] = clamp(g + strength*(value*tone[1]-g),0,1);
          out[i+2] = clamp(b + strength*(value*tone[2]-b),0,1);
        }
      }
      attr.needsUpdate = true;
    };
  }

  // Keep the smile and brows independent of the eyelids. Only the iris
  // and its captive glints receive the small, tangential eye movement.
  function eyelids(T, geo, kind) {
    const pos = geo.attributes.position, delta = geo.morphAttributes.position.pop();
    // Separate upper face, brows and smile. Each row mixes three parts of the original sculpt.
    const recipes=[[1,3,0],[0,4,3],[3,4,1],[4,5,5],[2,4,5],[5,5,1],[1,4,4],[6,4,1],[3,1,0]]
    const extra=recipes.map(()=>new Float32Array(pos.count*3))
    const closing = new Float32Array(pos.count * 3);
    const pupils = new Float32Array(pos.count);
    let iris = false, face = false;
    patches(geo, (a, b) => {
      const size = b - a;
      if (size === 8643) iris = true;
      if (size !== 8643 && size !== 162) iris = false;
      if (size === 1615 || size === 1653) face = true;
      if ((kind === 4 && size === 473) || (kind === 5 && size === 1003)) face = false;
      const brow = size === 306 && pos.getY(a) > -.16;
      const part=brow?1:!face?2:0;
      recipes.forEach((row,j)=>{
        const src=geo.morphAttributes.position[row[part]-1];
        if(src)extra[j].set(src.array.subarray(a*3,b*3),a*3)
      })
      if (!face) return;
      if (!brow) closing.set(delta.array.subarray(a*3, b*3), a*3);
      if (iris) pupils.fill(1,a,b);
    });
    for(const arr of extra)geo.morphAttributes.position.push(new T.BufferAttribute(arr,3));
    geo.setAttribute('closedDelta',new T.BufferAttribute(closing,3));
    geo.setAttribute('irisWeight',new T.BufferAttribute(pupils,1));
  }

  // GPU deformation fields shared across clothing materials, including
  // the skirt seams and the fingers holding them. Hair roots are pinned.
  const rig = {
    Accessories: {
      declarations:'uniform vec4 plaits;',
      pose:`
        float loose=smoothstep(.9,1.1,abs(position.x))*(1.-smoothstep(-.05,.72,position.y));
        transformed.x+=loose*plaits.x*.32;
        transformed.z+=loose*(plaits.z+plaits.w)*.44;
      `
    },
    Costume: {
      declarations: 'uniform vec4 wardrobe; uniform vec4 plaits; uniform float couture; uniform float porcelain;',
      pose: `
        float sideX = position.x-.076;
        float upper = smoothstep(1.09,2.82,position.y);
        float sleeve = smoothstep(.405,.933,abs(sideX))*smoothstep(1.48,2.02,position.y);
        float hem = smoothstep(.38,.95,length(vec2(sideX,position.z)))*(1.-smoothstep(1.57,2.15,position.y));
        transformed.x += upper*wardrobe.x + sideX*(sleeve*wardrobe.w*.46 + hem*wardrobe.y);
        transformed.y += upper*wardrobe.y + sleeve*wardrobe.w + hem*plaits.w*.48;
        transformed.x += hem*plaits.x*.26;
        transformed.z += hem*plaits.x*sideX*.13;
        transformed.z += upper*wardrobe.z + (sleeve*.5+hem*.31)*wardrobe.w;
        // Tuck the original pleats under each fitted overskirt.
        float cuff=smoothstep(.70,.97,abs(sideX))*smoothstep(2.02,2.24,position.y);
        float fingers=porcelain*smoothstep(.56,.85,abs(sideX));
        float under=couture*(1.-max(fingers,cuff))*smoothstep(.96,1.21,position.y)*(1.-smoothstep(1.94,2.32,position.y))*smoothstep(.28,.67,length(vec2(sideX,position.z)));
        transformed.z*=1.-under*.26;
        transformed.z+=couture*fingers*.079;
        transformed.x-=under*sideX*.22;
      `
    },
    'Silken hair': {
      declarations: 'uniform vec4 plaits;',
      pose: `
        float hand = sign(position.x);
        float pendant=(1.-smoothstep(.095,.15,abs(abs(position.x)-.855)))*smoothstep(.656,.758,-position.y)*smoothstep(.42,.53,position.z);
        transformed.x+=pendant*plaits.x*.25;
        transformed.y+=pendant*abs(plaits.x)*.12;
        float drop = smoothstep(.12,2.7,.50-position.y);
        float tail = smoothstep(.82,1.16,abs(position.x))*drop;
        transformed.x += tail*(plaits.x + hand*plaits.y);
        transformed.z += tail*(plaits.z - hand*plaits.x*.44);
        transformed.y += tail*(plaits.w + hand*.19*plaits.x);
      `
    },
    Expression: {
      declarations: `
        uniform vec3 gaze;
        attribute vec3 closedDelta;
        attribute float irisWeight;
        // Same upper-cheek section as the sculpt. Slide each iris along
        // this surface so that oblique glances don't sink into the face.
        float eyeDepth(vec2 p) {
          float q=clamp(-p.y,0.,.65), t=q/.65, x=abs(p.x)/.91;
          float w=1.-.271*t*t*(1.9-.9*t);
          float u=x*x/(w*w), section=q/.98;
          float d=.225*pow(section,4.5)+.928*sqrt(max(0.,(1.-pow(section,3.16))*(1.-u)))*(1.+.219*u);
          vec2 nose=vec2(x/.066,(p.y+.582)/.061);
          vec2 cheek=vec2((x-.465)/.236,(p.y+.609)/.167);
          return d+(1.-u)*(.025*exp(-dot(nose,nose))+.023*exp(-dot(cheek,cheek)));
        }
      `,
      pose: `
        if(irisWeight > .5) {
          float radius = abs(transformed.x+.014);
          float edge = smoothstep(.175,.317,radius)*(1.-smoothstep(.535,.596,radius));
          float height = smoothstep(-.568,-.49,transformed.y)*(1.-smoothstep(-.365,-.244,transformed.y));
          vec2 move = gaze.xy * vec2(.037*edge,.022) * height;
          transformed.z += eyeDepth(transformed.xy+move)-eyeDepth(transformed.xy);
          transformed.xy += move;
        }
        if(dot(closedDelta,closedDelta)>0.) transformed=mix(transformed,position+closedDelta,gaze.z);
      `
    }
  };

  // Geometry is created on first wear. All coordinates are local to the
  // head, so the ornaments remain seated when it turns or leans.
  function ornament(T, index) {
    const group = new T.Group();
    const metal = (color, metalness=.28, roughness=.34) =>
      new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide});
    const gold=metal(0xffc56c,.48), pearl=metal(0xffe7eb,.14), gem=metal(0xf35087,.22,.2);
    function add(geo,mat,x=0,y=0,z=0,root=group) {
      let mesh=new T.Mesh(geo,mat);
      mesh.position.set(x,y,z);
      root.add(mesh);
      return mesh;
    }
    const sphere=new T.SphereGeometry(1,12,8);
    function bead(x,y,z,r,mat=pearl,root=group) {
      const b=add(sphere,mat,x,y,z,root); b.scale.setScalar(r);return b;
    }
    function wire(points,r,mat,root=group) {
      const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
      add(new T.TubeGeometry(curve,24,r,7,false),mat,0,0,0,root);
    }
    function relief(path,depth,bevel,mat,x,y,z,root) {
      const geo=new T.ExtrudeGeometry(path,{depth,curveSegments:12,bevelSegments:3,bevelSize:bevel,bevelThickness:bevel});
      return add(geo,mat,x,y,z,root);
    }
    if(index===1) {
      group.position.set(-.072,1.014,.432);
      group.rotation.set(.225,-.03,.065);
      const points=[],indices=[];
      for(let j=0;j<=112;j++){
        const a=2*PI*j/112,tip=(.5+.5*cos(a*7))**3;
        const h=.129+.164*tip, r=.301+.034*tip;
        points.push(.26*sin(a),0,.26*cos(a),r*sin(a),h,r*cos(a));
        const n=2*j;
        if(j<112)indices.push(n,n+2,n+1,n+1,n+2,n+3);
        if(j%16===0&&j<112)bead(r*sin(a),h,r*cos(a),.033,gold);
      }
      let wall=new T.BufferGeometry();
      wall.setAttribute('position',new T.Float32BufferAttribute(points,3));
      wall.setIndex(indices);wall.computeVertexNormals();add(wall,gold);
      for(const y of [0,.06])add(new T.TorusGeometry(.268+.23*y,.014,8,52),gold,0,y,0).rotation.x=PI/2;
      for(let j=0;j<24;j++){
        let a=2*PI*j/24;
        bead(.279*sin(a),.031,.279*cos(a),.015);
      }
      bead(0,.134,.312,.077,pearl).scale.set(.073,.085,.034);
      add(new T.OctahedronGeometry(.063),gem,0,.134,.341).scale.set(1,1.15,.68);
    } else if(index===2){
      const fur=metal(0x311f32,.04,.59), lining=metal(0xe982a8,.03,.64);
      const ear=new T.Shape();
      ear.moveTo(-.30,.05);
      ear.quadraticCurveTo(-.215,.33,.105,.495);
      ear.quadraticCurveTo(.16,.529,.175,.484);
      ear.quadraticCurveTo(.263,.235,.228,-.026);
      ear.quadraticCurveTo(.05,.11,-.30,.05);
      for(const s of [-1,1]) {
        const p=new T.Group();group.add(p);
        p.position.set(.62*s,.787,.48);p.rotation.set(.24,.165*s,.01*s);
        p.scale.x=s;
        relief(ear,.128,.035,fur,0,0,0,p);
        relief(ear,.04,.015,lining,.019,.051,.13,p).scale.set(.655,.71,1);
        wire([[-.177,.122,.19],[.021,.201,.19],[.156,.118,.19]],.012,fur,p);
        bead(.175,.078,.165,.037,gold,p);
        bead(.124,.106,.17,.025,pearl,p);
        bead(.08,.128,.18,.019,pearl,p);
      }
    } else {
      group.position.set(-.60,.407,1.01);
      group.rotation.set(-.282,-.325,-.28);
      const moon=new T.Shape();
      moon.moveTo(.068,.153);
      moon.bezierCurveTo(-.218,.194,-.213,-.204,.115,-.113);
      moon.bezierCurveTo(-.047,-.099,-.095,.054,.068,.153);
      relief(moon,.024,.009,gold,0,0,0);
      for(const [x,y,r] of [[.093,.047,.068],[-.174,.114,.028],[.143,-.042,.031]]){
        const star=new T.Shape();
        for(let j=0;j<8;j++){
          let a=PI*j/4, d=j%2?.34*r:r;
          star[j?'lineTo':'moveTo'](d*sin(a),d*1.22*cos(a));
        }
        star.closePath();relief(star,.012,.004,gold,x,y,.036);
        if(r>.05)bead(x,y,.058,.021,gem);
      }
      wire([[-.083,-.116,.02],[-.089,-.171,.046],[-.086,-.207,.066]],.006,gold);
      bead(-.086,-.22,.07,.031).scale.y=.044;
    }
    return group;
  }

  window.makeLilith = async function makeLilith(canvas, base64) {
    const T = window.THREE;
    const renderer = new T.WebGLRenderer({canvas, alpha:true, antialias:true, powerPreference:'high-performance'});
    renderer.setClearColor(0, 0);
    const scene = new T.Scene(), camera = new T.OrthographicCamera(-2.845,2.845,2.845,-2.845,.1,32);
    camera.position.set(0,2.70+12*sin(.05),12*cos(.05));
    camera.lookAt(0,2.70,0);

    const characters = atob(base64);
    const archive = new Uint8Array(characters.length);
    for(let i=0;i<archive.length;i++)archive[i]=characters.charCodeAt(i);
    const source=new Blob([archive]).stream().pipeThrough(new DecompressionStream('gzip'));
    const bytes=new Uint8Array(await new Response(source).arrayBuffer());
    const length = new DataView(bytes.buffer).getUint32(12,true);
    const data = JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+length)));
    function attr(id) {
      const a = data.accessors[id], b = data.bufferViews[a.bufferView];
      const Type = a.componentType === 5125 ? Uint32Array : Float32Array;
      return new T.BufferAttribute(new Type(bytes.buffer,28+length+b.byteOffset,b.byteLength/4),
        a.type==='SCALAR'?1:a.type==='VEC4'?4:3);
    }
    const uniforms={
      couture:{value:0},
      wardrobe:{value:new T.Vector4(0,0,0,0)},
      plaits:{value:new T.Vector4(0,0,0,0)},
      gaze:{value:new T.Vector3()}
    };
    function material(name,i) {
      const src=data.materials[i].pbrMetallicRoughness;
      const mat=i>=4
        ?new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:i===5,depthWrite:i!==5,forceSinglePass:true})
        :new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,metalness:src.metallicFactor,roughness:src.roughnessFactor});
      const patch=rig[name];
      if (patch) {
        mat.customProgramCacheKey=()=>name;
        mat.onBeforeCompile=shader=>{
          Object.assign(shader.uniforms,uniforms);
          if(name==="Costume")shader.uniforms.porcelain={value:i===0?1:0};
          shader.vertexShader=patch.declarations+'\n'+shader.vertexShader.replace(
            '#include <project_vertex>',patch.pose+'\n#include <project_vertex>');
        };
      }
      return mat;
    }
    const masks=[], outfits=[];
    const nodes=data.nodes.map(node=>{
      const obj=new T.Group();
      obj.name=node.name;
      if(node.translation)obj.position.fromArray(node.translation);
      if(node.rotation)obj.quaternion.fromArray(node.rotation);
      if(node.mesh!=null)for(const p of data.meshes[node.mesh].primitives) {
        const geo=new T.BufferGeometry();
        geo.setIndex(attr(p.indices));
        geo.setAttribute('position',attr(p.attributes.POSITION));
        geo.setAttribute('color',attr(p.attributes.COLOR_0));
        geo.setAttribute('normal',attr(p.attributes.NORMAL));
        if(p.targets){
          geo.morphTargetsRelative=true;
          geo.morphAttributes.position=p.targets.map(t=>attr(t.POSITION));
          eyelids(T,geo,p.material);
        }
        const mesh=new T.Mesh(geo,material(node.name,p.material));
        mesh.frustumCulled=false;
        obj.add(mesh);
        if(p.targets)masks.push(mesh);
        const recolor=outfit(node.name,p.material,geo);
        if(recolor)outfits.push(recolor);
      }
      return obj;
    });
    data.nodes.forEach((n,i)=>n.children?.forEach(j=>nodes[i].add(nodes[j])));
    const body=nodes[0], neck=nodes[1];
    // Draped garnet chains attached to the waist of the blood-moon dress.
    const jewels=new T.Group();body.add(jewels);jewels.visible=false;
    const chain=new T.MeshStandardMaterial({color:0xffd78b,metalness:.42,roughness:.28})
    const garnet=new T.MeshStandardMaterial({color:0xc01043,metalness:.2,roughness:.17})
    for(const side of [-1,1]){
      for(const low of [0,.088]){
        const path=[]
        for(let j=0;j<=28;j++){
          const t=j/28, a=t*1.35, fall=(.19+low)*sin(t*PI)
          const r=.506+.855*fall
          path.push(new T.Vector3(.076+side*r*sin(a),2.185-fall,.842*r*cos(a)+.045))
        }
        jewels.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(path),32,.009,5,false),chain))
        if(low)for(let j=1;j<28;j+=2){
          let bead=new T.Mesh(new T.SphereGeometry(.017,7,5),chain);bead.position.copy(path[j]);jewels.add(bead)
        }
      }
    }
    for(let i=0;i<2;i++){
      const ruby=new T.Mesh(new T.OctahedronGeometry(i?.065:.086),i?garnet:chain)
      ruby.scale.y=1.42;ruby.position.set(.076,2.175,i?.524:.483);jewels.add(ruby)
    }
    const rim=new T.DirectionalLight(0xff93bc,1.1);rim.position.set(1,3,-4);scene.add(rim);
    const fire=new T.PointLight(0xffab68,1,10,1.3);fire.position.set(-2.7,3.2,2.3);scene.add(fire);
    let redNight=false;
    scene.add(body,new T.HemisphereLight(0xfff5ff,0xffddec,1.37));
    function sun(color, power, x,y,z) {
      const light=new T.DirectionalLight(color,power);
      light.position.set(x,y,z);
      scene.add(light);
    }
    sun(0xfff3ff,1.54,-3.5,6,5);sun(0xffd2e2,2.45,4,3,-4);
    sun(0xefe5ff,2.05,-4,1,-3);sun(0xfff1ed,1.02,3,1,5);
    sun(0xfff5ff,1.32,1,6,-1);sun(0xffc6c4,.62,-.9,-3,3);

    let paused=false, finished=false, frame=0, last=0, now=0, blinkAt=2.2;
    let expression=0, action='idle', start=0, fixedGaze=0, orbit=0;
    let lookX=0,lookY=0,eyeX=0,eyeY=0,pitch=.005,yaw=.043,tilt=.101;
    let lag=0,velocity=0, fan=0,fanV=0, rise=0, riseV=0, costume=0;
    const rolls=[.101,.045,-.103,.084,-.039,.03,-.084,.102,-.06,.136,-.086,.068,-.04,.069,-.09,.116];
    const limit = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scale = limit ? .32 : 1;
    const fps = limit ? 24 : 40;
    let size=0, worn=0;
    const accessories=[];
    const fits=window.makeAtelier(T,body,neck,ornament)
    const headgear=new Set([6,7,8,9,10,11,12])
    let takingPicture=false
    function frameHat(){
      const builtIn=headgear.has(costume)&&!takingPicture
      fits.hideCrown(takingPicture)
      if(worn)accessories[worn].visible=!builtIn
      const extra=builtIn?fits.height():((worn===1||worn===2)?.16:0)
      camera.top=2.845+extra
      camera.left=-(camera.right=2.845+extra*.5)
      camera.updateProjectionMatrix()
    }
    function render(ms){
      if(paused||finished)return;
      frame=requestAnimationFrame(render);
      if(last&&ms-last<1000/fps-1)return;
      const dt=last?Math.min(.085,(ms-last)/1000):.016;
      last=ms;
      const side=Math.max(canvas.clientWidth,canvas.clientHeight);
      if(!side)return;
      const pixels=Math.min(1232, Math.round(side*clamp(devicePixelRatio || 1,1.42,2)));
      if(size!==pixels){size=pixels;renderer.setSize(size,size,false)}
      now+=dt;
      const age=now-start, pulse=(duration)=>age<duration?sin(PI*age/duration)**2:0;
      const active=age<1.5;
      const giggle=action==='giggle'?pulse(1.36)*sin(18*age):0;
      const stamp=action==='stamp'?pulse(.67)*sin(12*age):0;
      const recoil=action==='recoil'?pulse(.74):0;
      const peek=action==='peek'?pulse(1.5):0;
      const tiltTo=action==='tilt'?pulse(1.68):0;
      const pluck=action==='twirl'?pulse(2.8):0;
      const wave=active?sin(PI*age*4)*Math.exp(-2.65*age):0;
      const nod=action==='nod'?pulse(.54)+.35*pulse(1):0;
      const pat=action==='pat'?pulse(1.12):0, poke=action==='poke'?pulse(.54):0;
      const shake=action==='shake'?wave:0;
      const lean=action==='lean'?pulse(1.49):0, flick=action==='hair'?pulse(.9):0;
      const jump=action==='jump'?pulse(.64):0, land=action==='jump'&&age<1?sin(PI*clamp((age-.54)/.32,0,1))**2:0;
      const targetX=fixedGaze || (action==='twirl'?.8*pluck:lookX);
      const targetY=fixedGaze ? .18 : lookY;
      const k=1-Math.exp(-dt*14), fast=1-Math.exp(-dt*23);
      eyeX+=(targetX-eyeX)*fast;eyeY+=(-targetY-eyeY)*fast;
      const rollTarget=rolls[expression]+scale*(.019*sin(now*1.47)+.065*pat-.078*poke+.05*shake+.067*flick-.024*eyeX+.055*giggle+.066*peek-.20*tiltTo-.15*pluck);
      const pitchTarget=.005+scale*(.01*sin(now*1.81)+.059*targetY+.135*nod+.098*stamp-.087*recoil+.038*giggle+.065*pluck+.066*pat-.038*lean-.064*poke);
      const yawTarget=.043+scale*(.011*sin(now*.92)+.123*targetX+.229*shake+.24*peek+.19*pluck-.098*poke+.077*flick);
      const lastYaw=yaw,lastRoll=tilt;
      tilt+=k*(clamp(rollTarget,-.138,.175)-tilt);
      pitch+=k*(pitchTarget-pitch);
      yaw+=k*(yawTarget-yaw);
      const breath=scale*.017*sin(now*2.08);
      const sideMotion=scale*(.02*sin(now*1.41)+.033*targetX-.074*poke+.086*peek-.053*stamp+.035*shake);
      const height=breath+.032*giggle+.022*stamp-scale*(.055*pat+.023*nod+.045*land);
      const forward=scale*(.108*lean-.041*poke-.125*recoil+.086*peek+.018*nod);
      // The outside bow sits higher during a wink, so shorten that hop.
      const room = .114 - .055*ease((.026-tilt)/.134);
      body.position.y=scale*(room*jump+.046*Math.max(0,stamp));
      body.rotation.y+=(orbit+(action==='turn'?2.24:0)+scale*(.056*stamp+.11*pluck+.025*sin(now*1.6))-body.rotation.y)*k;
      body.rotation.z=scale*(.009*sin(now*.9)+.013*giggle);
      jewels.position.set(sideMotion*.71,height*.7,forward*.67);
      fire.intensity=1.35+.28*sin(5*now)+.19*sin(9*now);
      rim.intensity=(redNight?3.32:1.22)+.16*sin(2*now);
      neck.position.set(sideMotion,4.02+height,forward);
      neck.rotation.set(pitch,yaw,tilt);
      uniforms.wardrobe.value.set(sideMotion,height,forward,scale*(.012*sin(now*2.08+.85)+.051*jump+.041*flick+.027*lean+.023*pat+.11*pluck+.063*giggle+.062*stamp));

      // Two coupled pendulums for inertial sway, spread and bounce.
      velocity+=(.6*(yaw-lastYaw)-1.55*(tilt-lastRoll))*11;
      const steps=Math.ceil(dt*80);
      for(let i=0;i<steps;i++){
        const h=dt/steps;
        const rest=.101-tilt+.011*sin(now*2.42);
        velocity+=h*(75*(rest-lag)-9.1*velocity);lag+=h*velocity;
        fanV+=h*(91*(.141*flick+.13*pluck+.068*jump+.034*pat+.011*sin(2*now)-fan)-8*fanV);fan+=h*fanV;
        riseV+=h*(83*(.056*land+.032*flick-.066*jump-rise)-8.3*riseV);rise+=h*riseV;
      }
      uniforms.plaits.value.set(clamp(lag,-.22,.26)*scale,fan*scale,scale*(.023*sin(1.84*now)-.038*flick),rise*scale);
      fits.animate(now,sideMotion,height,forward,lag*scale,rise*scale,scale,uniforms.wardrobe.value.w);
      if(now>blinkAt+.245)blinkAt=now+2.65+Math.random()*3;
      const blink=[2,6,11,14].includes(expression) ? 0 : ease(1-Math.abs(now-blinkAt-.105)/.105);
      uniforms.gaze.value.set(eyeX*(expression===3?.45:1),eyeY,blink);
      for(const mesh of masks){
        const a=mesh.morphTargetInfluences;
        for(let i=0;i<a.length;i++){
          const goal=i+1===expression?1:0;
          a[i]+=k*(goal-a[i]);
          if(Math.abs(goal-a[i])<.0003)a[i]=goal;
        }
      }
      renderer.render(scene,camera);
    }
    function pause(value) {
      if(finished || paused===!!value)return;
      paused=!!value;
      if(paused)cancelAnimationFrame(frame);
      else{last=0;frame=requestAnimationFrame(render)}
    }
    function visible(){if(!document.hidden)last=0}
    document.addEventListener('visibilitychange',visible);
    render(performance.now());
    return {
      react(index=0,motion='nod',direction=0){
        expression=clamp(Number(index)|0,0,15);
        action=motion;fixedGaze=clamp(+direction||0);start=now;
      },
      look(x=0,y=0){lookX=clamp(+x||0);lookY=clamp(+y||0)},
      light(sky){
        redNight=sky==='blood'
        rim.color.set(({dawn:0xffdcbc,day:0xfffbd2,dusk:0xff8556,night:0xd694ff,rain:0x649fff,snow:0xa2e6ff,blood:0xff173e})[sky]||0xff92bd)
        fire.color.set(redNight?0xff3454:0xffab68)
      },
      photos(){
        takingPicture=true;frameHat();const original=worn,out=[],before=body.rotation.y,turn=neck.rotation.clone()
        body.rotation.y=0;neck.rotation.set(.004,.042,.06)
        const portrait=camera.clone()
        portrait.left=-1.64;portrait.right=1.64;portrait.top=3.03;portrait.bottom=-.25;portrait.updateProjectionMatrix()
        const scratch=document.createElement('canvas');scratch.width=scratch.height=340
        const g=scratch.getContext('2d')
        for(let i=0;i<4;i++){
          this.accessory(i);renderer.render(scene,portrait)
          g.clearRect(0,0,340,340);g.drawImage(canvas,0,0,340,340)
          out.push(scratch.toDataURL('image/webp',.94))
        }
        this.accessory(original);takingPicture=false;frameHat();body.rotation.y=before;neck.rotation.copy(turn);renderer.render(scene,camera)
        return out
      },
      style(index=0){
        const selected=dye[index]?+index:0;
        if(selected!==costume){
          costume=selected;uniforms.couture.value=costume>=6?1:0;jewels.visible=costume===5;fits.wear(costume);frameHat();
          for(const paint of outfits)paint(costume);
        }
      },
      accessory(index=0){
        const next=clamp(+index|0,0,3);
        if(next===worn)return;
        if(worn)accessories[worn].visible=false;
        if(next){
          if(!accessories[next]){
            accessories[next]=ornament(T,next);
            neck.add(accessories[next]);
          }
          accessories[next].visible=true;
        }
        worn=next;
        frameHat();
      },
      orbit(rad=0){orbit=Number.isFinite(rad)?rad:0},
      pause,
      dispose(){
        pause(true);finished=true;
        document.removeEventListener('visibilitychange',visible);
        body.traverse(mesh=>{if(mesh.isMesh){mesh.geometry.dispose();mesh.material.dispose()}});
        renderer.dispose();
      }
    };
  };
})();
