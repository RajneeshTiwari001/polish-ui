// Sample an original trefoil tube. Frenet-like frames keep seams closed.
function mesh() {
  const sin=Math.sin, cos=Math.cos, tau=2*Math.PI;
  const vertices=[], indices=[], centers=[];
  const N=512,M=48;
  const form=shape();
  function path(t){
    if(form==='ring')return [2.48*cos(t),1.98*sin(t),1.24*sin(t+.6)];
    if(form==='wave')return [2.85*cos(t),1.74*sin(2*t),1.08*sin(t)];
    if(form==='bloom'){
      const r=2.23+.46*cos(5*t);
      return [r*cos(t),r*sin(t),.65*sin(5*t)];
    }
    return [sin(t)+2*sin(2*t),cos(t)-2*cos(2*t)+.36,-.96*sin(3*t)];
  }
  for(let i=0;i<=N;i++){
    const t=tau*i/N;
    const [x,y,z]=path(t);
    centers.push([x,y,z]);
    const prev=path(t-.001),[a,b,c]=path(t+.001).map((v,i)=>v-prev[i]);
    const d=Math.hypot(a,b), l=Math.hypot(d,c);
    for(let j=0;j<=M;j++){
      const u=tau*j/M, h=cos(u), k=sin(u);
      const nx=(-b*h-a*c*k/l)/d,ny=(a*h-b*c*k/l)/d,nz=d*k/l;
      vertices.push(x+.655*nx,y+.655*ny,z+.655*nz,nx,ny,nz,i/N,j/M);
      const p=i*(M+1)+j;
      if(i<N && j<M) indices.push(p,p+1,p+M+1,p+1,p+M+2,p+M+1);
    }
  }
  return {vertices:new Float32Array(vertices),indices:new Uint16Array(indices),centers};
}
function gpu(canvas,geometry) {
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power'});
  if(!gl) return null;
  const program=gl.createProgram();
  function shader(type,source) {
    const s=gl.createShader(type);
    gl.shaderSource(s,source);
    gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(program,s);
    gl.deleteShader(s);
  }
  shader(gl.VERTEX_SHADER,`
    attribute vec3 pos,normal;
    attribute vec2 uv;
    uniform vec3 angle;
    varying vec3 n,p;
    varying vec2 coord;
    vec3 turn(vec3 v){
      vec3 c=cos(angle),s=sin(angle);
      v.yz=mat2(c.x,s.x,-s.x,c.x)*v.yz;
      v.xz=mat2(c.y,s.y,-s.y,c.y)*v.xz;
      v.xy=mat2(c.z,s.z,-s.z,c.z)*v.xy;
      return v;
    }
    void main(){
      n=turn(normal);p=turn(pos);coord=uv;
      gl_Position=vec4(p.xy*.245,-p.z*.16,1.-p.z*.048);
    }`);
  shader(gl.FRAGMENT_SHADER,`
    precision highp float;
    varying vec3 n,p;
    varying vec2 coord;
    float band(float v,float spread){return exp(-abs(v)*spread);}
    void main(){
      vec3 N=normalize(n);
      vec3 V=normalize(vec3(-p.xy*.048,1.));
      vec3 R=reflect(-V,N);
      float rim=pow(1.-max(dot(V,N),0.),2.);
      float w=sin(coord.x*18.84956+coord.y*6.283185);
      float rib=cos(coord.x*1005.30965+1.3*w);
      float t=.48+.32*sin(p.y*.89-p.x*.64+R.x)+.18*R.y;
      vec3 hue=mix(vec3(.14,.26,1.),vec3(.57,.24,1.),smoothstep(.24,.84,t));
      hue=mix(hue,vec3(.06,.94,.99),smoothstep(.52,1.,R.y*.32-R.x*.33+p.x*.19-p.y*.14+.12));
      float a=R.y*.80+R.x*.47+R.z*.34;
      float b=R.y*.44-R.x*.80+R.z*.4;
      vec3 col=vec3(.023,.026,.11)+hue*(.13+.62*band(a-.21,2.4)+.29*band(b+.4,4.));
      col+=mix(hue,vec3(.86,.99,1.),.69)*band(a-.32,10.)*1.22;
      col+=vec3(.40,.92,1.)*band(b-.18,11.)*.95;
      col+=vec3(1.,.54,.93)*band(a+.74,7.)*.88;
      col+=rim*(.44+hue*.65);
      col*=.77+.23*rib;
      col+=.23*pow(max(0.,rib),4.)*hue;
      col*=smoothstep(-2.2,1.25,p.z)*.60+.45;
      gl_FragColor=vec4(col,1.);
    }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error('WebGL link failed');
  gl.useProgram(program);
  const buffers=[];
  function buffer(type,data){
    const b=gl.createBuffer();buffers.push(b);gl.bindBuffer(type,b);gl.bufferData(type,data,gl.STATIC_DRAW);
  }
  buffer(gl.ARRAY_BUFFER,geometry.vertices);buffer(gl.ELEMENT_ARRAY_BUFFER,geometry.indices);
  for(const [name,size,offset] of [['pos',3,0],['normal',3,12],['uv',2,24]]){
    const loc=gl.getAttribLocation(program,name);
    gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,32,offset);
  }
  gl.enable(gl.DEPTH_TEST);
  const angle=gl.getUniformLocation(program,'angle');
  return {
    draw(x,y,z){
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform3f(angle,x,y,z);
      gl.drawElements(gl.TRIANGLES,geometry.indices.length,gl.UNSIGNED_SHORT,0);
    },
    destroy(){buffers.forEach(b=>gl.deleteBuffer(b));gl.deleteProgram(program);gl.getExtension("WEBGL_lose_context")?.loseContext();}
  };
}
// A projected strand with depth sorting for devices without a WebGL context.
function strand(canvas,geometry){
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  const sprite=document.createElement('canvas');sprite.width=sprite.height=128;
  const brush=sprite.getContext('2d');
  const paint=brush.createRadialGradient(39,37,2,64,64,63);
  ['#d8feff','#69e6ff','#6372ff','#582ddc','#251568','#afa1ff'].forEach((c,i)=>paint.addColorStop(i/5,c));
  brush.fillStyle=paint;brush.beginPath();brush.arc(64,64,63,0,7);brush.fill();
  return {draw(a,b,c){
    const s=canvas.width/2;
    ctx.clearRect(0,0,s*2,s*2);
    const rot=(x,y,t)=>[x*Math.cos(t)-y*Math.sin(t),x*Math.sin(t)+y*Math.cos(t)];
    geometry.centers.filter((_,i)=>i%2===0).map(([x,y,z])=>{
      [y,z]=rot(y,z,a);[x,z]=rot(x,z,b);[x,y]=rot(x,y,c);return [x,y,z];
    }).sort((u,v)=>u[2]-v[2]).forEach(([x,y,z])=>{
      const d=s*.245/(1-z*.048),r=d*.66;
      ctx.drawImage(sprite,s+x*d-r,s-y*d-r,2*r,2*r);
    });
  },destroy(){}};
}
function scene(parent,life) {
  const frame=life.add(parent,'div','scene');
  const stage=life.add(frame,'div','stage');
  stage.setAttribute('aria-hidden','true');
  for(let i=0;i<2;i++) life.add(stage,'i','orbit');
  let canvas=life.add(stage,'canvas','knot');
  const geometry=mesh();
  let renderer,active=true,task=0,last=0,t=0,a=0,b=0,ax=0,by=0,drag;
  if(life.level!=="lite")try {renderer=gpu(canvas,geometry);} catch {}
  function fallback(){
    renderer?.destroy();
    canvas.remove();canvas=life.add(stage,'canvas','knot');
    renderer=strand(canvas,geometry);
    frame.dataset.renderer='canvas';
    resize();
  }
  function draw(){
    renderer?.draw(.22+.16*Math.sin(t*.51)+a,-.13+.23*Math.sin(t*.38)+b,.27+.21*Math.sin(t*.42));
  }
  function resize(){
    const size=Math.min(({ultra:1024,balanced:640,lite:420})[life.level],Math.max(1,Math.round(stage.clientWidth*Math.min(devicePixelRatio,1.75))));
    if(canvas.width!==size || canvas.height!==size)canvas.width=canvas.height=size;
    draw();
  }
  if(!renderer)fallback();
  else {
    frame.dataset.renderer='webgl';
    life.on(canvas,'webglcontextlost',()=>{if(canvas.isConnected)fallback();});
  }
  resize();
  const ro=new ResizeObserver(resize);ro.observe(stage);
  let bad=0;
  function tick(now) {
    if(!active||document.hidden||life.stopped)return;
    if(now-last>=({ultra:30,balanced:45,lite:80})[life.level]){
      if(config.quality==='auto' && life.level!=='lite'){
        bad=now-last>85?bad+1:Math.max(0,bad-1);
        if(bad>=10){
          bad=0;
          life.level=life.level==='ultra'?'balanced':'lite';
          resize();life.notify();
        }
      }
      t+=Math.min(.11,(now-last)/1000)*({low:.4,medium:1,high:1.8})[config.intensity];
      last=now;
      a+=(ax-a)*.14;b+=(by-b)*.14;
      draw();
    }
    task=requestAnimationFrame(tick);
  }
  function wake(){
    cancelAnimationFrame(task);
    if(active&&!document.hidden&&!life.stopped)task=requestAnimationFrame(tick);
  }
  const io=new IntersectionObserver(([e])=>{active=e.isIntersecting;wake();});
  io.observe(frame);
  life.on(document,'visibilitychange',wake);
  life.on(stage,'pointerdown',e=>{
    if(e.button!==0)return;
    drag={x:e.clientX,y:e.clientY,a,b};
    stage.setPointerCapture(e.pointerId);
  });
  life.on(stage,'pointermove',e=>{
    if(!drag)return;
    ax=drag.a+(e.clientY-drag.y)*.009;by=drag.b+(e.clientX-drag.x)*.009;
    if(life.stopped){a=ax;b=by;draw();}
  });
  life.on(stage,'lostpointercapture',()=>drag=null);
  const spin=life.add(frame,'button','rotate');
  spin.type='button';spin.textContent='↻  Rotate';
  spin.setAttribute('aria-label','Rotate 3D sculpture');
  life.on(spin,'click',()=>{by+=.65;if(life.stopped){b=by;draw();}});
  life.resume=wake;
  life.clean.push(()=>{cancelAnimationFrame(task);io.disconnect();ro.disconnect();renderer?.destroy();canvas.width=canvas.height=1;});
  wake();
}
