(()=>{
 const hub=document.getElementById('heroLogo');
 if(!hub)return;
 const wheel=document.createElement('button');
 wheel.type='button';
 wheel.className='spin-wheel';
 wheel.setAttribute('aria-label',document.documentElement.lang==='el'?'Περιστροφή δακτυλίου':'Spin the ring');
 wheel.innerHTML='<i aria-hidden="true"></i>';
 hub.append(wheel);
 hub.classList.add('spin-ready');
 const rotor=wheel.firstChild;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let angle=0,frame=0,velocity=0,last=0,entered=-1000,timer;
 function tick(now){
   const dt=Math.max(0,(now-last)/1000);
   last=now;
   const next=velocity*Math.exp(-1.32*dt);
   angle=(angle+(velocity-next)/1.32)%360;
   velocity=next;
   rotor.style.transform='rotate('+angle+'deg)';
   rotor.style.opacity=String(Math.min(1,velocity/160));
   if(velocity>5 && !reduced.matches)frame=requestAnimationFrame(tick);
   else{frame=velocity=0;rotor.style.opacity='0'}
 }
 function kick(){
   if(reduced.matches){
    wheel.classList.add('light');clearTimeout(timer);
    timer=setTimeout(()=>wheel.classList.remove('light'),450);return
   }
   last=performance.now();
   velocity=Math.min(2650,1950+velocity*.75);
   rotor.style.opacity='1';
   if(!frame)frame=requestAnimationFrame(tick);
 }
 wheel.addEventListener('pointerenter',e=>{
   if(e.pointerType==='touch'||!document.body.classList.contains('entered'))return;
   entered=performance.now();kick();
 });
 wheel.addEventListener('click',e=>{if(!e.detail||performance.now()-entered>180)kick()});
})();

// Electric arc between the wheel and the active navigation item.
(()=>{
 const orbit=document.querySelector('.orbit'),hub=document.querySelector('.spin-wheel');
 if(!orbit||!hub)return;
 const layer=document.createElement('canvas'),ctx=layer.getContext('2d');
 layer.setAttribute('aria-hidden','true');
 layer.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;opacity:0;transition:opacity 120ms';
 orbit.prepend(layer);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let active=null,frame=0,last=-100,over=null,focus=null;
 function update(){
  const target=over||focus;
  if(active===target)return;
  active=target;
  cancelAnimationFrame(frame);
  layer.style.opacity=active?'1':'0';
  if(active){last=-100;frame=requestAnimationFrame(draw)}
 }
 function draw(now){
  if(!active)return;
  if(!reduced.matches)frame=requestAnimationFrame(draw);
  const lite=document.body.classList.contains('light-fx');
  if(now-last<(lite?75:45))return;
  last=now;
  const r=orbit.getBoundingClientRect(),a=hub.getBoundingClientRect(),b=active.querySelector('span').getBoundingClientRect();
  // Paint only the strip between the ring and the selected bubble.
  const pad=64, sx=Math.floor(Math.min(a.x+a.width/2,b.x+b.width/2)-pad-r.x),
    sy=Math.floor(Math.min(a.y+a.height/2,b.y+b.height/2)-pad-r.y);
  const width=Math.ceil(Math.abs(a.x+a.width/2-b.x-b.width/2)+2*pad),
    height=Math.ceil(Math.abs(a.y+a.height/2-b.y-b.height/2)+2*pad);
  const scale=Math.min(devicePixelRatio,lite ? .82 : 1.35),w=Math.ceil(width*scale),h=Math.ceil(height*scale);
  if(layer.width!==w||layer.height!==h){
   layer.width=w;layer.height=h;layer.style.width=width+'px';layer.style.height=height+'px'
  }
  layer.style.transform='translate('+sx+'px,'+sy+'px)';
  ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,width+1,height+1);ctx.translate(-sx,-sy);
  const x=a.x+a.width/2-r.x,y=a.y+a.height/2-r.y;
  const dx=b.x+b.width/2-r.x-x,dy=b.y+b.height/2-r.y-y;
  const dist=Math.hypot(dx,dy),ux=dx/dist,uy=dy/dist;
  const start=a.width*.463,len=Math.max(1,dist-start-b.width*.49);
  const t=reduced.matches?0:now/1000;
  ctx.save();ctx.translate(x+start*ux,y+start*uy);ctx.rotate(Math.atan2(dy,dx));
  ctx.lineJoin='round';ctx.lineCap='round';
  function stroke(path,color,width){
   ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke(path)
  }
  function arc(x1,y1,x2,y2,seed,main){
   const path=new Path2D(),size=Math.hypot(x2-x1,y2-y1);
   const n=Math.max(5,Math.round(size/(main?7:5))),amp=Math.min(19,size*.095);
   path.moveTo(x1,y1);
   const pts=[];
   for(let i=0;i<=n;i++){
    const u=i/n,v=i+seed;
    const wave=Math.sin(u*10+t*8+seed)*.52+Math.sin(v*2.35+t*19)*.32+Math.sin(v*17.3+t*12)*.26+Math.sin(v*v*3.1+t*23)*.34;
    const j=amp*Math.sin(Math.PI*u)**.52;
    const px=x1+(x2-x1)*u+j*.18*Math.sin(v*7+t*16),py=y1+(y2-y1)*u+j*wave;
    pts.push([px,py]);path.lineTo(px,py)
   }
   if(main&&len>45){
    for(let i=0;i<Math.min(5,Math.ceil(len/80));i++){
     const [sx,sy]=pts[Math.floor(n*(.13+i*.156))];
     const sign=i%2?1:-1;
     arc(sx,sy,sx+Math.min(len*.22,48+i*6),sy+sign*Math.min(36,len*.16)*(1+.22*Math.sin(t*7+i)),i+2,false)
    }
   }
   stroke(path,'#094fff22',main?19:6);stroke(path,'#195eff55',main?9:3);
   stroke(path,'#549cff',main?3.6:1.15);
   stroke(path,main?'#f4fcff':'#c6e7ff',main?1.65:.55);
  }
  arc(0,0,len,0,1,true);
  for(const px of [0,len]){
   const g=ctx.createRadialGradient(px,0,0,px,0,18);
   g.addColorStop(0,'white');g.addColorStop(.14,'#b3daff');g.addColorStop(.36,'#287affaa');g.addColorStop(1,'#184aff00');
   ctx.fillStyle=g;ctx.fillRect(px-18,-18,36,36)
  }
  ctx.restore();
  const label=orbit.querySelector('.typed');
  if(dy>0&&label.textContent){
   const range=document.createRange();range.selectNodeContents(label);
   for(const box of range.getClientRects())ctx.clearRect(box.left-r.left-4,box.top-r.top-2,box.width+8,box.height+4)
  }
 }
 orbit.querySelectorAll('a').forEach(link=>{
  link.addEventListener('pointerenter',()=>{over=link;update()});
  link.addEventListener('pointerleave',()=>{if(over===link)over=null;update()});
  link.addEventListener('focus',()=>{if(link.matches(':focus-visible')){focus=link;update()}});
  link.addEventListener('blur',()=>{focus=null;update()});
 });
 window.addEventListener('blur',()=>{over=focus=null;update()});
})();

// Current travelling along the ring
(()=>{
 const wheel=document.querySelector('.spin-wheel');
 if(!wheel)return;
 const layer=document.createElement('canvas'),c=layer.getContext('2d');
 layer.width=layer.height=420;
 layer.setAttribute('aria-hidden','true');
 layer.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
 wheel.append(layer);
 const still=matchMedia('(prefers-reduced-motion: reduce)');
 c.translate(210,210);c.lineJoin=c.lineCap='round';
 let timer;
 function draw(){
  clearTimeout(timer);
  if(document.hidden)return;
  const lite=document.body.classList.contains('light-fx'),t=still.matches?0:performance.now()/1000;
  c.clearRect(-210,-210,420,420);
  for(let k=0;k<4;k++){
   const a=t*.66+k*Math.PI/2+.11*Math.sin(t*2+k);
   const length=1.16+.19*Math.cos(t*2.7+k*3);
   for(let j=0;j<(lite?1:3);j++){
    const path=new Path2D(),n=j?14:44;
    for(let i=0;i<=n;i++){
     const u=i/n,v=i+57*k+j*13;
     const theta=a+length*(j?.22*j+u*.32:u);
     const noise=Math.sin(v*2.4+t*11)*4+Math.sin(v*v*1.72-t*16)*5+Math.sin(v*.62+t*6)*4;
     const r=188+Math.sin(Math.PI*u)*(noise+(j?-17:0));
     path.lineTo(r*Math.cos(theta),r*Math.sin(theta));
    }
    c.globalAlpha=j?.52:.83+.16*Math.sin(t*4+k);
    for(const [w,color] of [[22,'#094fff32'],[11,'#195eff70'],[5,'#549cff'],[2.2,'#f4fcff']]){
     c.lineWidth=j?w*.43:w;c.strokeStyle=color;c.stroke(path)
    }
   }
  }
  if(!still.matches)timer=setTimeout(draw,lite?125:50);
 }
 document.addEventListener('visibilitychange',draw);
 still.addEventListener('change',draw);draw();
})();

;(()=>{
 const ring=document.querySelector('.orbit');
 if(!ring)return;
 const links=[7,2,3,4,9,8,5,6,1].map(n=>ring.querySelector('a:nth-of-type('+n+')'));
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const probe=document.createElement('i');
 probe.style.cssText='position:absolute;width:var(--x);height:var(--y);visibility:hidden;pointer-events:none';
 ring.append(probe);
 let tracks=[],phase=0,held=false;
 function pause(){
 const stop=held||document.hidden||links.some(a=>a.matches(':focus-visible'))||!document.body.classList.contains('entered');
 tracks.forEach(t=>stop?t.pause():t.play())
 }
 function layout(){
 if(tracks.length)phase=tracks[0].currentTime||0;
 tracks.forEach(t=>t.cancel());tracks=[];
 ring.classList.toggle('moving',!reduced.matches);
 if(reduced.matches)return;
 const x=probe.offsetWidth,y=probe.offsetHeight*.96;
 const points=[],dist=[0];
 for(let i=0;i<=720;i++){
 const a=i*Math.PI/360,p=[x*Math.sin(a),-y*Math.cos(a)];
 if(i)dist[i]=dist[i-1]+Math.hypot(p[0]-points[i-1][0],p[1]-points[i-1][1]);
 points.push(p)
 }
 const frames=Array.from({length:270},(_,i)=>{
 const j=dist.findIndex(d=>d>=dist[720]*i/270);
 return {translate:points[j].map(v=>v.toFixed(2)+'px').join(' ')}
 });
 const duration=document.body.classList.contains('light-fx')?90000:72000;
 tracks=links.map((a,i)=>{
 const t=a.animate([...frames.slice(i*30),...frames.slice(0,i*30+1)],{duration,iterations:Infinity});
 t.currentTime=phase;return t
 });
 pause()
 }
 for(const a of links){
 a.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'){held=true;pause()}});
 a.addEventListener('pointerleave',()=>{held=false;pause()});
 a.addEventListener('focus',pause);a.addEventListener('blur',()=>requestAnimationFrame(pause))
 }
 new MutationObserver(pause).observe(document.body,{attributes:true,attributeFilter:['class']});
 new ResizeObserver(layout).observe(probe);
 reduced.addEventListener('change',layout);document.addEventListener('visibilitychange',pause);
})();
