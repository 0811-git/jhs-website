/* Local 3D viewer. Distances are illustration units, not manufacturing dimensions. */
(() => {
  'use strict';

  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const {sin, cos, hypot, abs, min, max} = Math;
  const clamp = (n, low, high) => min(high, max(low, n));
  const initial = [36 * DEG, 26 * DEG, -0.18];
  const bolts = 8, pitch = 117, flange = [-24, 48], steps = 128;

  // A turned profile around X, plus two annular faces pierced by eight bores.
  // Each vertex holds position, unit normal and an occlusion/material coefficient.
  function makeMesh() {
    const vertices = [], triangles = [];
    function vertex(x, y, z, nx, ny, nz, light) {
      vertices.push(x, y, z, nx, ny, nz, light);
      return vertices.length / 7 - 1;
    }
    function bridge(a, b) {
      for (let i = 1; i < a.length; i++) {
        triangles.push(a[i-1], b[i-1], a[i], a[i], b[i-1], b[i]);
      }
    }
    function lathe(profile, count = steps, y = 0, z = 0) {
      for (let j = 1; j < profile.length; j++) {
        const [x0, r0, shade0 = 1] = profile[j-1];
        const [x1, r1, shade1 = 1] = profile[j];
        const norm = hypot(x1 - x0, r1 - r0);
        const nx = (r0 - r1) / norm, radial = (x1 - x0) / norm;
        const a = [], b = [];
        for (let i = 0; i <= count; i++) {
          const angle = TAU * i / count;
          const c = cos(angle), s = sin(angle);
          a.push(vertex(x0, y+r0*c, z+r0*s, nx, radial*c, radial*s, shade0));
          b.push(vertex(x1, y+r1*c, z+r1*s, nx, radial*c, radial*s, shade1));
        }
        bridge(a,b);
      }
    }

    // The first and last shoulders have different profiles, visible when turned over.
    lathe([
      [-302,28,.72],[-302,38],[-298,42,1.12],[-224,42],[-211,42,.6],
      [-210,44,.52],[-210,63],[-206,67,1.1],[-176,67],[-172,63,.72],
      [-172,57,.55],[-165,57,.82],[-97,57],[-83,57,.62],[-83,80],
      [-79,84,1.12],[-40,84],[-27,84,.67],[-24,87,.55]
    ]);
    lathe([[-24,156],[-19,161,1.12],[43,161],[48,156,.86]]);
    lathe([
      [48,75,.55],[51,72,.62],[65,72],[121,72],[132,72,.61],[132,78,.91],
      [136,82,1.12],[170,82],[174,78],[174,55,.62],[187,55],[294,55],
      [298,51,1.09],[298,28,.78]
    ]);
    // Inner walls are swept in reverse so their lighting faces into the bores.
    lathe([[298,28,1],[295,25,.58],[275,25,.23],[-279,25,.23],[-299,25,.62],[-302,28,1]]);
    const corner = PI / bolts;
    const quarter = steps / bolts;
    for (let k=0; k<bolts; k++) {
      const angle = k * TAU / bolts;
      const y = pitch*cos(angle), z = pitch*sin(angle);
      lathe([[48,18.5,1.04],[44.5,15,.69],[31,15,.32],[-7,15,.32],
             [-20.5,15,.69],[-24,18.5,1.06]], 4*quarter, y, z);
      for (const x of flange) {
        const inner = x < 0 ? 87 : 75, outer = 156, nx = Math.sign(x);
        const border = [], hole = [];
        // Join the circular cutout to the four edges of its sector.
        for (let j=0; j<=4*quarter; j++) {
          const side = min(3, Math.floor(j / quarter));
          const t = j/quarter - side;
          const a = angle + corner * [2*t-1, 1, 1-2*t, -1][side];
          const r = [outer, outer+(inner-outer)*t, inner, inner+(outer-inner)*t][side];
          const h = angle - PI/4 + j * TAU/(4*quarter);
          border.push(vertex(x,r*cos(a),r*sin(a),nx,0,0, .77+.23*(r-inner)/(outer-inner)));
          hole.push(vertex(x,y+18.5*cos(h),z+18.5*sin(h),nx,0,0,.96));
        }
        bridge(border,hole);
      }
    }
    return {v: new Float32Array(vertices), indices: new Uint16Array(triangles)};
  }

  const mesh = makeMesh();

  // Columns of the model-to-view rotation. Projection and dimension lines
  // share this frame so that marks stay attached at every viewing angle.
  function basis([yaw, tilt, spin]) {
    const a=cos(tilt), b=sin(tilt), c=cos(yaw), s=sin(yaw), u=cos(spin), v=sin(spin);
    return [a*c, b*c, -s, -b*u+a*s*v, a*u+b*s*v, c*v, b*v+a*s*u, -a*v+b*s*u, c*u];
  }

  function fit(m, width, height) {
    const extent = t => max(302*abs(t)+59*Math.sqrt(max(0,1-t*t)), 48*abs(t)+164*Math.sqrt(max(0,1-t*t)));
    // Reserve space for the dimension arrows beyond the two shoulders.
    const axial = hypot(m[0],m[1]);
    const length = 302*axial + 46*abs(m[2]) + 38;
    function bounds(t,u) {
      const along=abs(t)/max(.001,axial), across=abs(u)/max(.001,axial);
      return max(extent(t),length*along,axial>.54?302*abs(t)+126*across:0);
    }
    return min(width*.46/bounds(m[0],m[1]), height*.46/bounds(m[1],m[0]),
               width*.422/extent(m[0]), height*.404/extent(m[1]), min(width,height)/391);
  }

  // A warm, brushed-metal studio reflection. Rotate the normals with the part,
  // keeping the light stationary. Positions remain in 3D through depth testing.
  const stripe = (v,center,spread) => 1/(1+spread*(v-center)*(v-center));
  function prepare(dst, m, scale) {
    const [a,b,c,d,e,f,g,h,i] = m;
    const src = mesh.v;
    for (let n=0, p=0; n<src.length; n+=7,p+=6) {
      const x=src[n], y=src[n+1], z=src[n+2];
      dst[p] = (a*x+d*y+g*z)*scale;
      dst[p+1] = (b*x+e*y+h*z)*scale;
      dst[p+2] = c*x+f*y+i*z;
      const nx=src[n+3], ny=src[n+4], nz=src[n+5];
      const X=a*nx+d*ny+g*nz, Y=b*nx+e*ny+h*nz, Z=c*nx+f*ny+i*nz;
      const light = clamp(-.4*X + .72*Y + .56*Z, -1, 1);
      const v = 2*Z*(Y*.92-X*.39) + .21*(2*Z*Z-1);
      const soft = stripe(v,.74,32), bright = stripe(v,.36,180);
      const shadow = stripe(v,-.54,36), rim = stripe(v,-.92,105);
      const sheen = 36*soft + 76*bright + 51*rim - 56*shadow;
      const glow = clamp(.06 + (1-Z)*.09, .04, .18);
      const edge = Z<glow ? .36+.64*max(0,Z)/glow : 1;
      const shade = src[n+6]*edge;
      dst[p+3]=clamp((210+54*light+sheen*.77)*shade,0,255);
      dst[p+4]=clamp((135+77*light+sheen)*shade,0,255);
      dst[p+5]=clamp((76+86*light+sheen*1.23)*shade,0,255);
    }
  }

  function hardware(canvas) {
    const gl=canvas.getContext('webgl',{antialias:true,alpha:true,depth:true,preserveDrawingBuffer:true});
    if (!gl) return null;
    const program=gl.createProgram();
    function shader(kind, source) {
      const sh = gl.createShader(kind);
      gl.shaderSource(sh,source);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
      gl.attachShader(program,sh);
      gl.deleteShader(sh);
    }
    shader(gl.VERTEX_SHADER, `
      attribute vec3 position, color;
      uniform vec2 scale;
      varying vec3 tint;
      void main(){
        gl_Position=vec4(position.xy*scale,-position.z/480.0,1.0);
        tint=color/255.0;
      }`);
    shader(gl.FRAGMENT_SHADER, `
      precision mediump float;
      varying vec3 tint;
      void main(){ gl_FragColor=vec4(tint,1.0); }`);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const scale=gl.getUniformLocation(program,'scale');
    const buffer=gl.createBuffer(), index=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.indices,gl.STATIC_DRAW);
    for (const [name, offset] of [['position',0],['color',12]]) {
      const loc=gl.getAttribLocation(program,name);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc,3,gl.FLOAT,false,24,offset);
    }
    gl.enable(gl.DEPTH_TEST);
    return {
      draw(data,w,h){
        gl.viewport(0,0,w,h);
        gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        gl.uniform2f(scale,2/w,2/h);
        gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW);
        gl.drawElements(gl.TRIANGLES,mesh.indices.length,gl.UNSIGNED_SHORT,0);
      },
      dispose() {
        gl.deleteProgram(program);
        gl.deleteBuffer(buffer);
        gl.deleteBuffer(index);
      }
    };
  }

  // Local browsers with hardware graphics disabled use the very same mesh.
  function software(canvas) {
    const ctx=canvas.getContext('2d');
    let image,depth;
    if(!ctx) return null;
    return {draw(v,w,h) {
      if(!image || w!==image.width || h!==image.height){
        image=ctx.createImageData(w,h);
        depth=new Float32Array(w*h);
      }
      depth.fill(-Infinity);
      image.data.fill(0);
      const pixels=image.data, faces=mesh.indices;
      for(let j=0;j<faces.length;j+=3) {
        const a=faces[j]*6,b=faces[j+1]*6,c=faces[j+2]*6;
        const x0=v[a]+w/2,y0=h/2-v[a+1],x1=v[b]+w/2,y1=h/2-v[b+1],x2=v[c]+w/2,y2=h/2-v[c+1];
        const det=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);
        if(abs(det)<.00001) continue;
        const xMin=max(0,Math.floor(min(x0,x1,x2))), xMax=min(w-1,Math.ceil(max(x0,x1,x2)));
        const yMin=max(0,Math.floor(min(y0,y1,y2))), yMax=min(h-1,Math.ceil(max(y0,y1,y2)));
        const ds=(y2-y0)/det, dt=(y0-y1)/det;
        for(let y=yMin;y<=yMax;y++){
          let s=(xMin+.5-x0)*ds-(y+.5-y0)*(x2-x0)/det;
          let t=(xMin+.5-x0)*dt+(y+.5-y0)*(x1-x0)/det;
          for(let x=xMin;x<=xMax;x++,s+=ds,t+=dt) {
            const u=1-s-t;
            if(s<-.00001 || t<-.00001 || u<-.00001) continue;
            const z=u*v[a+2]+s*v[b+2]+t*v[c+2], pos=y*w+x;
            if(z<=depth[pos]) continue;
            depth[pos]=z;
            for(let q=0;q<3;q++) pixels[4*pos+q]=u*v[a+3+q]+s*v[b+3+q]+t*v[c+3+q];
            pixels[4*pos+3]=255;
          }
        }
      }
      ctx.putImageData(image,0,0);
    },dispose() {image=depth=null;}};
  }

  function dimensions(ctx, m, scale, w, h) {
    ctx.clearRect(0,0,w,h);
    const axis=hypot(m[0],m[1]);
    const dir=m[0]<0 ? -1:1;
    const side=m[2]<0 ? -24:48;
    const ink='#57321f';
    ctx.save();
    ctx.translate(w/2,h/2);
    ctx.scale(scale,scale);
    ctx.lineWidth=1.15;
    ctx.lineJoin='round';
    ctx.strokeStyle=ink;
    ctx.fillStyle=ink;
    ctx.globalAlpha=.74;
    const line=(x,y,u,v)=>{
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();
    };
    // Circle through the hole centres, projected in the actual flange plane.
    ctx.setLineDash([14,4,3,4]);
    if(abs(m[2])>.10) {
      ctx.beginPath();
      for(let j=0;j<=128;j++){
        const y=pitch*cos(j*TAU/128),z=pitch*sin(j*TAU/128);
        ctx.lineTo(m[0]*side+m[3]*y+m[6]*z,-m[1]*side-m[4]*y-m[7]*z);
      }
      ctx.stroke();
    }
    ctx.rotate(-Math.atan2(m[1]*dir,m[0]*dir));
    const t=axis*dir;
    const center=side*t;
    line(center,-185,center,185);
    const length=300*axis+46*abs(m[2])+38;
    line(-length,0,length,0);
    ctx.setLineDash([]);
    ctx.font='italic 17px Georgia, serif';
    ctx.textAlign='center';
    const arrow=(x,y,d)=>{
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+10*d,y-3.1);ctx.lineTo(x+10*d,y+3.1);ctx.closePath();ctx.fill();
    };
    if(axis>.54){
      ctx.globalAlpha=.89*min(1,(axis-.54)*5);
      function dimension(a,b,y,ra,rb,label) {
        const x1=a*t,x2=b*t, s=Math.sign(y);
        line(x1,ra*s,x1,y+10*s);line(x2,rb*s,x2,y+10*s);
        line(x1,y,x2,y);
        arrow(x1,y,dir);arrow(x2,y,-dir);
        ctx.fillText(label,(x1+x2)/2,y+(s<0?-6:18));
      }
      dimension(-302,-172,-102,49,72,'L₁');
      dimension(132,298,-113,88,63,'L₂');
      dimension(174,298,93,81,60,'L₃');
    } else {
      ctx.globalAlpha=.8*(1-axis/.54);
      line(-186,0,186,0);
      ctx.beginPath();ctx.arc(center,0,176,0,TAU);ctx.stroke();
    }
    ctx.restore();
  }

  function mount(root) {
    const detail=root.classList.contains('cad-demo');
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    const controller=new AbortController();
    const on=(el,type,fn)=>el.addEventListener(type,fn,{signal:controller.signal});
    const lines=document.createElement('canvas');
    lines.className='cad-dimensions';
    const pen=lines.getContext('2d');
    const empty=()=>{};
    if(!pen) return empty;
    let canvas, renderer, gpu=false;
    let angle=initial.slice(), target=angle.slice(), drag=null, pinned=false;
    let frame=0, lastTime=0, dirty=true, skipClick=false, stopped=false;
    const data=new Float32Array(mesh.v.length/7*6);

    function init(forceSoftware) {
      const next=document.createElement('canvas');
      next.className='cad-solid';
      if(!forceSoftware){
        try { renderer=hardware(next); } catch { return init(true); }
      }
      gpu=!!renderer;
      if(!renderer) renderer=software(next);
      if(!renderer) return false;
      if(canvas) canvas.remove();
      canvas=next;
      root.prepend(canvas);
      if(gpu) on(canvas,'webglcontextlost',event=>{
        event.preventDefault();
        renderer=null;
        if(init(true)) resize();
      });
      return true;
    }
    if(!init(false)) return empty;
    root.append(lines);
    const tools=detail ? root.parentElement.querySelector('.cad-tools') : null;
    const toggle=detail ? root.parentElement.querySelector('[data-cad]') : null;

    function draw() {
      const w=canvas.width, h=canvas.height;
      const m=basis(angle), k=fit(m,w,h);
      prepare(data,m,k);
      renderer.draw(data,w,h);
      if(!lines.hidden) dimensions(pen,m,k,w,h);
      root.classList.add('cad-live');
    }
    function resize() {
      const width=root.clientWidth, height=root.clientHeight;
      if(!width || !height || stopped) return;
      const ratio=min(max(devicePixelRatio,1.65),2.6,(gpu?1680:900)/width);
      const w=Math.round(width*ratio),h=Math.round(height*ratio);
      canvas.width=lines.width=w;
      canvas.height=lines.height=h;
      dirty=true;
      request();
    }
    function request() {
      if(!frame && !stopped) frame=requestAnimationFrame(update);
    }
    function update(now) {
      frame=0;
      const delta=lastTime ? clamp(now-lastTime,1,64):16;
      const gain=reduce.matches || drag ? 1:1-Math.exp(-delta/71);
      let again=false;
      for(let i=0;i<3;i++){
        const remaining=target[i]-angle[i];
        if(remaining===0) continue;
        dirty=true;
        if(abs(remaining)<.0009 || gain===1) angle[i]=target[i];
        else { angle[i]+=remaining*gain; again=true; }
      }
      if(dirty && canvas.width && root.clientWidth) { draw(); dirty=false; }
      lastTime=again?now:0;
      if(again) request();
    }
    function setView(next) {
      target=next.map((value,i)=>value+TAU*Math.round((angle[i]-value)/TAU));
      request();
    }
    function reset() {
      pinned=false;
      setView(initial);
    }
    function follow(e) {
      if(pinned || e.pointerType!=='mouse' || reduce.matches || e.buttons) return;
      const r=root.getBoundingClientRect();
      const u=clamp(2*(e.clientX-r.left)/r.width-1,-1,1);
      const v=clamp(2*(e.clientY-r.top)/r.height-1,-1,1);
      setView([initial[0]+u*1.02, initial[1]+v*.50, initial[2]+u*.50+v*.48]);
    }
    function move(e) {
      if(!drag) return follow(e);
      if(e.pointerId!==drag.id) return;
      const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
      if(!drag.moved && hypot(dx,dy)<5) return;
      drag.moved=true;
      pinned=true;
      root.classList.add('turning');
      const yaw=drag.start[0]+dx*TAU/root.clientWidth;
      const tilt=drag.start[1]+dy*PI/root.clientHeight;
      target=[yaw,tilt,drag.start[2]-dy*1.3/root.clientHeight];
      request();
    }
    function finish(e) {
      if(!drag || drag.id!==e.pointerId) return;
      skipClick=drag.moved;
      drag=null;
      root.classList.remove('turning');
      if(!detail && !root.matches(':hover') && e.pointerType==='mouse') reset();
    }
    on(root,'pointerdown',e=>{
      if(e.button!==0 || !e.isPrimary || drag) return;
      skipClick=false;
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:angle.slice(),moved:false};
      root.setPointerCapture(e.pointerId);
    });
    on(root,'pointermove',move);
    on(root,'pointerenter',follow);
    on(root,'pointerup',finish);
    on(root,'pointercancel',finish);
    on(root,'lostpointercapture',finish);
    on(root,'pointerleave',e=>{
      if(!drag && e.pointerType==='mouse' && (!detail || !pinned)) reset();
    });
    if(!detail) {
      // A drag on the thumbnail must not trigger its parent project button.
      root.addEventListener('click',e=>{
        if(skipClick && e.detail) { e.preventDefault();e.stopPropagation(); }
        skipClick=false;
      },{capture:true,signal:controller.signal});
    } else {
      root.tabIndex=0;
      root.setAttribute('role','group');
      root.setAttribute('aria-label','阶梯轴与法兰三维模型，拖动或按方向键旋转，按 Home 键复位');
      on(root,'dblclick',reset);
      on(root,'keydown',e=>{
        if(e.key==='Home') { e.preventDefault();reset();return; }
        const yaw=(e.key==='ArrowRight')-(e.key==='ArrowLeft');
        const tilt=(e.key==='ArrowDown')-(e.key==='ArrowUp');
        if(!yaw && !tilt) return;
        e.preventDefault();
        pinned=true;
        target[0]+=yaw*15*DEG;
        target[1]+=tilt*15*DEG;
        request();
      });
      tools.hidden=false;
      on(tools.querySelector('[data-end]'),'click',()=>{pinned=true;setView([PI/2,0,0]);});
      on(tools.querySelector('[data-side]'),'click',()=>{pinned=true;setView([0,0,0]);});
      on(tools.querySelector('[data-home]'),'click',reset);
      on(toggle,'click',()=>{
        lines.hidden=!lines.hidden;
        toggle.setAttribute('aria-pressed',String(!lines.hidden));
        toggle.textContent=lines.hidden?'显示辅助线':'隐藏辅助线';
        dirty=true;request();
      });
    }
    const observer=new ResizeObserver(resize);
    observer.observe(root);
    on(window,'resize',resize);
    on(reduce,'change',reset);
    resize();
    return ()=>{
      stopped=true;
      observer.disconnect();
      controller.abort();
      cancelAnimationFrame(frame);
      renderer.dispose();
      canvas.remove();
      lines.remove();
      root.classList.remove('cad-live');
    };
  }
  window.mountShaft = mount;
})();