// Orthographic study of the three plants. Coordinates are illustrative, in local units.
(() => {
  const root = document.querySelector('#mechanism');
  const canvas = root.querySelector('canvas');
  const slider = root.querySelector('input');
  const gl = canvas.getContext('webgl', {antialias:true, alpha:true});
  if (!gl) return;
  const {sin,cos,PI} = Math, tau = PI*2;
  const add = (a,b) => a.map((x,i)=>x+b[i]);
  const sub = (a,b) => a.map((x,i)=>x-b[i]);
  const mul = (a,k) => a.map(x=>x*k);
  const unit = a => mul(a,1/(Math.hypot(...a)||1));
  const cross = ([x,y,z],[u,v,w]) => [y*w-z*v,z*u-x*w,x*v-y*u];
  const up = [0,1,0], zero = [0,0,0];

  const point = (r,y,a) => [r*cos(a),y,r*sin(a)];
  const data = [];
  let origin=zero, spread=zero, offset=zero;
  function group(o,s,d=zero) {origin=o;spread=s;offset=d}
  // Each vertex carries both its module travel and its individual separation.
  function vertex(p,n,c) {
    data.push(...add(origin,p),...n,...c,...spread,...offset);
  }
  function quad(a,b,c,d,color) {
    const n=unit(cross(sub(b,a),sub(d,a)));
    for(const p of [a,b,c,a,c,d]) vertex(p,n,color);
  }
  function box(center,size,color,angle=0) {
    const [x,y,z]=mul(size,.5);
    const pts=Array.from({length:8},(_,i)=>add(center,add(point(i&1?x:-x,i&2?y:-y,angle),point(i&4?z:-z,0,angle+PI/2))));
    for(const face of [[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]])
      quad(...face.map(i=>pts[i]),color);
  }
  function rod(a,b,r,color,r2=r,count=14) {
    const dir=unit(sub(b,a)),e=unit(cross(dir,Math.abs(dir[1])>.9?[1,0,0]:up)),f=cross(dir,e);
    const ring=t=>add(mul(e,cos(t)),mul(f,sin(t)));
    for(let i=0;i<count;i++){
      const n=ring(i*tau/count),m=ring((i+1)*tau/count);
      const p=add(a,mul(n,r)),q=add(a,mul(m,r)),s=add(b,mul(m,r2)),t=add(b,mul(n,r2));
      for(const [pos,normal] of [[p,n],[q,m],[s,m],[p,n],[s,m],[t,n],[a,dir],[p,dir],[q,dir],[b,dir],[s,dir],[t,dir]]) vertex(pos,normal,color);
    }
  }
  function disk(y,r,h,c,r2=r) {rod([0,y,0],[0,y+h,0],r,c,r2,36)}
  function curve(fn,r,color,count=14) {
    for(let i=0;i<count;i++) rod(fn(i/count),fn((i+1)/count),r,color,r,7);
  }
  // Keep the frame together. Separate the plants, drives and wiring vertically.
  const rail=[.42,.47,.51],white=[.61,.63,.62],dark=[.23,.27,.31];
  const gold=[.85,.48,.13],pink=[.82,.29,.35],mint=[.12,.57,.5];
  const top=[0,.84,0],bottom=[0,-.78,0],lower=[0,-.74,.46];
  group(zero,top);
  for(const i of [-1,1]){
    for(const j of [-1,1]){
      rod([i*3.2,-.1,j],[i*3.2,2.05,j],.015,rail);
      for(const y of [-.1,2.05])box([i*3.2,y,j],[.085,.085,.085],white);
    }
    for(const y of [-.1,2.05]){
      rod([-3.2,y,i],[3.2,y,i],.016,rail);
      rod([3.2*i,y,-1],[3.2*i,y,1],.016,rail);
    }
  }
  box([0,-.1,0],[6.4,.065,1.96],dark);
  // Shared electronics tray.
  const black=[.105,.12,.14],red=[.92,.17,.14],blue=[.23,.51,.94],
    green=[.15,.75,.48],cream=[.99,.96,.83],pcb=[.04,.44,.47];
  group(zero,bottom,lower);
  box([0,-1.54,.18],[6.4,.075,2.32],[.39,.41,.42]);
  // Sweep an insulated lead along a cubic curve. Attach each end to its own layer.
  function cable(a,b,c,d,color,r=.014,from=lower,to=lower,travel=bottom,endTravel=bottom){
    const mix=(p,q,t)=>add(mul(p,1-t),mul(q,t));
    let prev,side=[1,0,0];
    for(let i=0;i<=24;i++){
      const t=i/24,u=t*t*(3-2*t);
      const p=mix(mix(a,b,t),mix(b,c,t),t),q=mix(mix(b,c,t),mix(c,d,t),t);
      const center=mix(p,q,t),axis=unit(sub(q,p));
      const f=unit(cross(axis,side));side=cross(f,axis);
      const row=[];
      for(let j=0;j<8;j++){
        const n=add(mul(side,cos(j*tau/8)),mul(f,sin(j*tau/8)));
        row.push([add(center,mul(n,r)),n,color,mix(travel,endTravel,u),mix(from,to,u)]);
      }
      if(prev)for(let j=0;j<8;j++){
        const k=(j+1)%8;
        for(const [pos,n,col,s,o] of [prev[j],prev[k],row[k],prev[j],row[k],row[j]]){
          group(zero,s,o);vertex(pos,n,col);
        }
      }
      prev=row;
    }
  }
  for(const x of [-2,0,2]){
    const ar=x-.43,aux=x+.55;
    group(zero,bottom,lower);
    // Arduino, USB socket, processor and two rows of female headers.
    box([ar,-1.455,.72],[.94,.056,.74],pcb);
    box([ar-.39,-1.36,.62],[.24,.16,.19],white);
    box([ar-.39,-1.36,.94],[.21,.14,.14],black);
    box([ar+.08,-1.38,.8],[.47,.09,.14],black);
    for(const z of [.41,1.03]){
      box([ar+.06,-1.38,z],[.76,.10,.069],black);
      for(let i=0;i<12;i++)box([ar-.27+i*.06,-1.325,z],[.03,.012,.032],white);
    }
    box([aux,-1.44,.72],[.66,.09,.72],x===0?cream:x<0?black:[.64,.12,.1]);
    if(x===0){
      for(let i=0;i<8;i++)for(let j=0;j<9;j++)
        box([aux-.245+i*.07,-1.39,.46+j*.065],[.024,.012,.026],rail);
    }else{
      for(const s of [-1,1]){
        box([aux+s*.15,-1.35,.7],[.25,.085,.34],x<0?pcb:black);
        for(let j=0;j<5;j++)box([aux+s*.15,-1.26,.58+j*.06],[.2,.13,.027],rail);
        box([aux+s*.15,-1.34,.425],[.25,.12,.1],green);
      }
    }
    // Short jumpers across the tray. Pin positions are illustrative.
    const jumpers=x===0?[red,black]:[gold,blue,cream,black];
    jumpers.forEach((col,i)=>{
      const start=ar+.39-i*.06,z=i<2?.41:1.03,end=aux-.22+i*.11;
      const ez=x===0?.72+i*.065:.96;
      group(zero,bottom,lower);
      box([start,-1.285,z],[.045,.11,.045],black);
      box([end,-1.345,ez],[.05,.12,.05],black);
      cable([start,-1.24,z],[start,-.92-i*.04,z+.16],[end,-.91+i*.025,ez+.14],[end,-1.29,ez],col);
    });
  }
  const print=[.97,.965,.93];
  for(const x of [-2.36,-1.64,0,1.64,2.36]){

    group([x,0,0],bottom);
    if(x<0){
      box([0,-.75,0],[.52,.48,.52],dark);
      for(const y of [-.98,-.52])box([0,y,0],[.55,.07,.55],white);
      for(const i of [-1,1])for(const j of [-1,1])
        rod([i*.215,-.49,j*.215],[i*.215,-.47,j*.215],.026,dark);
      disk(-.49,.17,.07,black);
      disk(-.42,.192,.032,print);
      disk(-.388,.127,.134,print);
      disk(-.254,.192,.028,print);
      disk(-.226,.154,.012,print);
      disk(-.214,.042,.002,rail);
      disk(-.212,.027,.002,black);
    }else if(x===0){
      // Horizontal servo shaft. The off-centre pin drives the flower's lift rod.
      box([.13,-.72,-.27],[.78,.52,.42],black);
      box([.13,-.72,-.13],[.8,.42,.14],[.56,.17,.16]);
      box([.13,-.72,-.075],[1.02,.17,.04],dark);
      for(const x of [-.32,.58])rod([x,-.72,-.06],[x,-.72,-.05],.043,black);
      const face=(z,r,h,c)=>rod([.13,-.65,z],[.13,-.65,z+h],r,c,r,48);
      face(-.06,.105,.065,rail);
      face(.005,.267,.119,print);
      face(.124,.109,.003,white);
      face(.127,.073,.012,rail);
      face(.139,.036,.004,black);
      rod([0,-.50,.12],[0,-.50,.236],.042,print);
      rod([0,-.50,.166],[0,-.50,.207],.07,pink);
      rod([0,-.50,.236],[0,-.50,.242],.022,rail);
    }else{
      disk(-1,.224,.43,white);disk(-.57,.24,.17,dark);disk(-.4,.07,.09,mint);
      disk(-.97,.23,.075,mint);
    }
    const center=Math.round(x/2)*2,sign=Math.sign(x-center);
    const leads=x<0?[blue,red,green,black]:x>0?[red,black]:[cream,red,black];
    const socket=x>0?.205:x<0?.26:-.06;
    const port=x===0?.44:0;
    box([port,-.87,socket],[leads.length*.05+.035,.11,.095],black);
    leads.forEach((col,i)=>{
      const dx=(i-(leads.length-1)/2)*.045;
      const sx=x+port+dx,signal=x===0&&i===0;
      const ex=signal?-.22:x===0?.305+i*.07:center+.55+sign*.15+dx;
      const ez=signal?.41:x===0?.46:.425;
      const ey=signal?-1.23:x===0?-1.285:-1.26;
      group(zero,bottom,lower);
      box([ex,ey-.06,ez],[.04,.13,.045],black);
      const loop=sign<0?-.27:.28;
      cable([sx,-.87,socket+.04],[sx+loop*.45,-.83+dx,1.08+dx],
        [ex+loop+dx,-.91,.68+dx],[ex,ey,ez],col,.016,zero,lower);
    });
  }
  for(const x of [0,1.64,2.36]){
    if(x>0){
      const bend=x<2?-.26:.26;
      cable([x,-.32,0],[x,-.19,.06],[x+bend,-.31,.22],[x,-.11,0],
        [.66,.86,.8],.044,zero,zero,bottom,top);
      group([x,0,0],top);disk(-.19,.075,.06,mint);
    }else{
      cable([0,-.50,.186],[0,-.38,.186],[0,-.235,0],[0,-.11,0],pink,.032,zero,zero,bottom,top);
      group([x,0,0],top);
      disk(-.17,.062,.055,rail);
    }
  }
  // Botanical outlines trace the moving parts.
  for(const x of [-2,0,2]){
    group([x,0,0],top);
    disk(-.065,.55,.085,rail);disk(.02,.48,.035,x<0?gold:x>0?mint:pink);
  }
  for(const sign of [-1,1]){
    group([-2,0,0],top);
    const path=t=>[sign*(.36+.34*t*t)-.23*sin(t*PI),.06+(sign<0?1.42:1.83)*t,.1*sin(t*PI)];
    // Each motor winds the same side of both tentacles. Offset the crossing in depth.
    for(const side of [-1,1]){
      const color=side<0?gold:[.18,.39,.55];
      const motor=-2+.36*side,guide=-2+.36*sign+.108*side;
      const z=-side*.082;
      group([-2,0,0],top);
      curve(t=>add(path(t),[side*(.108-.07*t),0,z*(1-.65*t)]),.015,color,36);
      group([guide,0,z],top);
      disk(-.18,.044,.047,rail);
      disk(-.18,.016,.245,color);
      group([motor,0,0],bottom);
      // Wind the two tendons at different heights on the same reel.
      const angle=sign<0?PI-.55:.55;
      const y=sign<0?-.377:-.319;
      curve(t=>point(.139,y+.046*t,angle+side*tau*1.65*(t-1)),.013,color,60);
      const start=[guide,-.18,z],end=add([motor,0,0],point(.139,y+.046,angle));
      cable(start,add(start,[0,-.05,0]),[motor+.245*sign,y+.046,.255],end,
        color,.015,zero,zero,top,bottom);
    }
    group([-2,0,0],top);
    for(let j=0;j<13;j++){
      const t=j/13,r=.14-.09*t;
      rod(path(t),path(t+.043),r,white,r*.73);
    }
  }
  // Six slotted pivots, two indexing plates and the open servo housing.
  const resin=[.91,.88,.82];
  function arc(y,h,r,thickness,start,end,vertical=false){
    const count=Math.ceil((end-start)*14);
    const rim=(i,j)=>{
      const [x,axis,z]=point(r-(j>1?thickness:0),y+(j===1||j===2?h:0),start+(end-start)*i/count);
      return vertical?[x,z,axis]:[x,axis,z];
    };
    for(let i=0;i<count;i++)for(let j=0;j<4;j++){
      const k=(j+1)%4;
      quad(rim(i,j),rim(i,k),rim(i+1,k),rim(i+1,j),resin);
    }
    for(const i of [0,count])quad(...[0,1,2,3].map(j=>rim(i,j)),resin);
  }
  group(zero,top);
  arc(.06,.07,.43,.09,0,tau);
  arc(.13,.23,.43,.055,2.24,tau+.9);
  arc(.36,.39,.43,.055,0,tau);
  disk(.06,.046,.85,pink);
  box([0,.22,0],[.56,.07,.12],rail);
  for(let i=0;i<6;i++){
    const a=i*PI/3;
    for(const d of [-.22,.22])arc(.75,.19,.43,.065,a+d-.075,a+d+.075);
  }
  // The two six-slot plates lift clear of the forked arms.
  for(const [y,lift] of [[.78,.82],[.97,1.6]]){
    group(zero,top,[0,lift,0]);
    arc(y,.082,.265,.212,0,tau);
    for(let i=0;i<6;i++){
      const a=i*PI/3;
      arc(y,.082,.40,.137,a+.155,a+PI/3-.155);
      arc(y+.082,.026,.37,.10,a+.21,a+PI/3-.21);
      if(i%2===0)rod(point(.19,y+.082,a),point(.19,y+.085,a),.023,dark);
    }
  }
  // Split collar and follower move into the open space above the servo.
  group([0,-.19,0],[0,.23,0],[.59,-.03,.34]);
  arc(0,.106,.145,.059,PI/2+.30,PI*2.5-.30);
  for(const s of [-1,1]){
    box([s*.062,.053,.145],[.052,.102,.078],resin);
    rod([s*.087,.054,.15],[s*.094,.054,.15],.017,rail);
  }
  // Front-facing eye with a recessed shoulder and a through-slot for the crank pin.
  group([0,-.235,.186],bottom,[-.57,.84,.24]);
  arc(-.04,.08,.165,.091,0,tau,true);
  arc(.04,.038,.165,.035,0,tau,true);
  arc(.04,.015,.094,.021,0,tau,true);
  box([0,-.159,0],[.292,.108,.059],resin);
  for(const s of [-1,1])box([s*.13,-.265,0],[.032,.106,.059],resin);
  box([0,-.332,0],[.292,.032,.059],resin);
  for(let i=0;i<6;i++){
    const a=i*PI/3;
    group(zero,top,point(.24,.15,a));
    const local=(r,y,d)=>add(point(r,y,a),point(d,0,a+PI/2));
    rod(local(.39,.88,-.12),local(.39,.88,.12),.028,dark);
    rod(local(.25,.93,0),local(.48,.79,0),.038,resin);
    rod(local(.48,.79,-.088),local(.48,.79,.088),.056,resin);
    for(const d of [-.073,.073]){
      const at=(t,side=0)=>local(.48+.48*t,.79+.265*t,d+side);
      rod(at(0),at(1),.049,resin);
      for(let j=0;j<5;j++)rod(at(j/4,-.051),at(j/4,.051),.024,rail);
    }
  }
  group([2,0,0],top);
  for(let i=0;i<10;i++){
    const a=i*tau/5+(i>=5?PI/5:0),len=i<5?.94:.48,h=i<5?.86:1.56;
    for(const side of [-1,1])
      curve(t=>add(point(.05+len*t,.06+h*t*t,a),point(side*.25*sin(PI*t),0,a+PI/2)),.018,white,20);
    curve(t=>point(.05+len*t,.06+h*t*t+.11*sin(PI*t),a),.014,mint,20);
  }
  function init(){
    const program=gl.createProgram();
    function shader(type,source){
      const sh=gl.createShader(type);
      gl.shaderSource(sh,source);gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
      gl.attachShader(program,sh);
    }
    shader(gl.VERTEX_SHADER,`
      attribute vec3 pos,normal,color,travel,part;
      uniform vec2 scale,rotation;
      uniform float amount;
      varying vec3 tint;
      void main(){
        float c=cos(rotation.x),s=sin(rotation.x),a=cos(rotation.y),b=sin(rotation.y);
        mat3 view=mat3(c,b*s,-a*s,0.,a,b,s,-b*c,a*c);
        vec3 p=view*(pos+travel*smoothstep(0.,.68,amount)+part*smoothstep(.34,1.,amount)-vec3(0.,.12,.14));
        gl_Position=vec4(p.xy*scale+vec2(0.,-.015),-p.z*.1,1.);
        vec3 n=view*normal;
        if(n.z<0.) n=-n;
        float light=max(0.,dot(n,normalize(vec3(-.45,.8,.58))));
        tint=color*(.65+.43*light);
      }`);
    shader(gl.FRAGMENT_SHADER,`
      precision mediump float;
      varying vec3 tint;
      void main(){
        gl_FragColor=vec4(tint,1.);
      }`);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.enable(gl.DEPTH_TEST);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
    ['pos','normal','color','travel','part'].forEach((key,i)=>{
      const at=gl.getAttribLocation(program,key);
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at,3,gl.FLOAT,false,60,i*12);
    });
    return ['scale','rotation','amount'].map(k=>gl.getUniformLocation(program,k));
  }
  let uniforms=init(),yaw=-.15,pitch=.45,zoom=1,frame=0;
  function render(){
    frame=0;
    const w=canvas.width,h=canvas.height,t=slider.valueAsNumber/100;
    // Fit the projecting rails even when viewed from above or below.
    const s=Math.min(1,t/.68), k=s*s*(3-2*s);
    const u=Math.max(0,Math.min(1,(t-.34)/.66)),l=u*u*(3-2*u);
    const x=3.26,z=1.20+.46*l;
    const depth=x*Math.abs(sin(yaw))+z*Math.abs(cos(yaw));
    const width=x*Math.abs(cos(yaw))+z*Math.abs(sin(yaw));
    const height=depth*Math.abs(sin(pitch))+(1.94+.99*k+.53*l)*cos(pitch);
    const size=zoom*Math.min(w/(2*width+.55),h/(2*height+.55));
    gl.viewport(0,0,w,h);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(uniforms[0],2*size/w,2*size/h);
    gl.uniform2f(uniforms[1],yaw,pitch);
    gl.uniform1f(uniforms[2],t);
    gl.drawArrays(gl.TRIANGLES,0,data.length/15);
  }
  function draw(){if(!frame)frame=requestAnimationFrame(render)}
  function resize(){
    const d=Math.min(devicePixelRatio,2);
    canvas.width=Math.round(canvas.clientWidth*d);
    canvas.height=Math.round(canvas.clientHeight*d);
    draw();
  }
  canvas.addEventListener('webglcontextlost',e=>e.preventDefault());
  canvas.addEventListener('webglcontextrestored',()=>{uniforms=init();draw()});
  const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
  function rotate(x,y){
    yaw+=x;pitch=clamp(pitch+y,-1.52,1.52);draw();
  }
  let drag;
  canvas.onpointerdown=e=>{
    if(!e.isPrimary)return;
    canvas.setPointerCapture(e.pointerId);
    drag=[e.clientX,e.clientY];
  };
  canvas.onpointermove=e=>{
    if(!drag||!canvas.hasPointerCapture(e.pointerId))return;
    rotate((e.clientX-drag[0])*.01,(e.clientY-drag[1])*.01);
    drag=[e.clientX,e.clientY];
  };
  canvas.onlostpointercapture=()=>{drag=null};
  canvas.onkeydown=e=>{
    const arrows={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.12],ArrowDown:[0,-.12]};
    if(arrows[e.key]){e.preventDefault();rotate(...arrows[e.key])}
  };
  slider.oninput=draw;
  const [minus,reset,plus]=root.querySelectorAll('.model-zoom button');
  minus.onclick=()=>{zoom=Math.max(.7,zoom/1.22);draw()};
  plus.onclick=()=>{zoom=Math.min(2.6,zoom*1.22);draw()};
  reset.onclick=()=>{zoom=1;yaw=-.15;pitch=.45;slider.value=88;draw()};
  root.hidden=false;
  if(location.hash==='#mechanism')document.fonts.ready.then(()=>root.scrollIntoView({behavior:'instant'}));
  new ResizeObserver(resize).observe(canvas);
  resize();
})();
