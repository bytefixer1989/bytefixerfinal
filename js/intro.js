(()=>{
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(document.body.classList.contains('index')){
 const key=location.hash.slice(1);
 if(key==='pricing')location.replace('services.html#work');else if(['services','contact'].includes(key))location.replace(key+'.html');
}
// ===== SCROLL REVEAL =====
const revealEls = document.querySelectorAll('.reveal');
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach((e, i) => {
    if (e.isIntersecting) {
      setTimeout(() => e.target.classList.add('visible'), i * 80);
      revealObs.unobserve(e.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
revealEls.forEach(el => revealObs.observe(el));


if(!reduced){
 const preference=new URLSearchParams(location.search).get('effects');
 let lite=preference==='lite';
 function economize(){
   lite=true;
   document.body.classList.add('light-fx');
   document.body.classList.remove('custom-cursor-active');
 }
 if(lite)economize();
 // Measure sustained slow frames after the initial transition, only in a visible tab.
 if(!lite && preference!=='full'){
   let start=0,count=0;
   function sample(now){
     if(document.hidden){start=count=0;return}
     if(!start)start=now;else count++;
     if(now-start>=1300){
       if(count*1000/(now-start)<35)economize();
       return;
     }
     requestAnimationFrame(sample)
   }
   function probe(){if(!lite&&!document.hidden){start=count=0;requestAnimationFrame(sample)}}
   setTimeout(probe,2900);
   document.addEventListener('visibilitychange',()=>{if(document.hidden)start=count=0});
 }

// ===== HERO INTRO SEQUENCE =====
(function() {
  const logo = document.getElementById('heroLogo');
  const title = document.getElementById('heroTitle');
  const subtitle = document.getElementById('heroSubtitle');
  if (!logo || !title) return;

  const letters = title.querySelectorAll('.letter');
  const LOGO_DELAY = 2810;
  setTimeout(()=>document.body.classList.add('fading'),2180);
  setTimeout(()=>{
    document.body.classList.remove('opening','fading');
    document.body.classList.add('entered');
  },2780);
  const BURST_DURATION = 400;
  const LETTER_START = 150;
  const LETTER_GAP = 85;
  const FLASH_DURATION = 250;
  const SUBTITLE_DELAY = 700;

  setTimeout(() => {
    logo.classList.add('lit', 'burst');
    setTimeout(() => logo.classList.remove('burst'), BURST_DURATION);
  }, LOGO_DELAY);

  letters.forEach((letter, i) => {
    setTimeout(() => {
      letter.classList.add('lit', 'flash');
      setTimeout(() => letter.classList.remove('flash'), FLASH_DURATION);
    }, LETTER_START + i * LETTER_GAP);
  });

  const subtitleTime = LETTER_START + letters.length * LETTER_GAP + SUBTITLE_DELAY;
  setTimeout(() => subtitle?.classList.add('lit'), subtitleTime);
})();

// ===== 3D WARP SPEED LINES (BLUE) =====
function initWarp(canvasId) {
  const c = document.getElementById(canvasId);
  if (!c) return;
  const ctx = c.getContext('2d');
  let W, H, cx, cy;
  function resize() {
    const rect = c.parentElement.getBoundingClientRect();
    W=rect.width;H=rect.height;
    const density=Math.min(.65,900/W);
    c.width=Math.round(W*density);c.height=Math.round(H*density);
    ctx.scale(c.width/W,c.height/H); cx = W/2; cy = document.querySelector('.orbit').getBoundingClientRect().top + document.querySelector('.orbit').offsetHeight/2 - rect.top;
  }
  resize(); window.addEventListener('resize', resize);

  class Star {
    constructor() { this.reset(); }
    reset() {
      this.angle = Math.random() * Math.PI * 2;
      this.dist = Math.random() * 5;
      this.speed = 0.3 + Math.random() * 1.2;
      this.length = 20 + Math.random() * 80;
      this.maxDist = Math.max(W, H) * 0.9;
      this.opacity = 0;
      this.thickness = 0.3 + Math.random() * 1.2;
    }
    update() {
      this.dist += 2.4*this.speed * (1 + this.dist * 0.008);
      const p = this.dist / this.maxDist;
      this.opacity = p < 0.1 ? p / 0.1 : Math.min(1, 0.15 + p * 0.6);
      if (this.dist > this.maxDist) this.reset();
    }
    draw() {
      const cos = Math.cos(this.angle), sin = Math.sin(this.angle);
      const td = Math.max(0, this.dist - this.length * (0.5 + this.dist * 0.003));
      const x1 = cx + cos * td, y1 = cy + sin * td;
      const x2 = cx + cos * this.dist, y2 = cy + sin * this.dist;
      const g = ctx.createLinearGradient(x1, y1, x2, y2);
      g.addColorStop(0, `rgba(37,99,235,0)`);
      g.addColorStop(0.5, `rgba(37,99,235,${this.opacity * 0.3})`);
      g.addColorStop(1, `rgba(37,99,235,${this.opacity * 0.5})`);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
      ctx.strokeStyle = g; ctx.lineWidth = this.thickness; ctx.stroke();
    }
  }

  const stars = Array.from({length: 85}, () => { const s = new Star(); s.dist = Math.random() * Math.max(W,H) * 0.8; return s; });

  let isVisible = true;
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      isVisible = entries[0].isIntersecting;
    });
    observer.observe(c.parentElement);
  }

  let lastDraw=-100;
  function animate(now=0) {
    if(isVisible && !document.hidden && now-lastDraw>=48){
      lastDraw=now;
      ctx.clearRect(0, 0, W, H);
      stars.forEach(s => { s.update(); s.draw(); });
    }
    if(!lite) requestAnimationFrame(animate);
  }

  animate();
  window.addEventListener("resize",()=>{if(lite){lastDraw=-100;animate(performance.now())}});
}

// ===== FLOATING PARTICLES (BLUE) =====
function initParticles(canvasId) {
  const c = document.getElementById(canvasId);
  if (!c) return;
  const ctx = c.getContext('2d');
  let W, H;
  function resize() {
    const rect = c.parentElement.getBoundingClientRect();
    W=rect.width;H=rect.height;
    const density=Math.min(.65,900/W);
    c.width=Math.round(W*density);c.height=Math.round(H*density);
    ctx.scale(c.width/W,c.height/H);
  }
  resize(); window.addEventListener('resize', resize);

  class P {
    constructor() {
      this.x = Math.random() * W; this.y = Math.random() * H;
      this.r = 1.5 + Math.random() * 4;
      this.vx = -0.2 + Math.random() * 0.4; this.vy = -0.15 + Math.random() * 0.3;
      this.op = 0.1 + Math.random() * 0.4;
      this.ps = 0.005 + Math.random() * 0.015;
      this.po = Math.random() * Math.PI * 2;
      this.cop = 0;
      this.deepBlue = Math.random() > 0.6;
    }
    update(t) {
      this.x += 2.4*this.vx; this.y += 2.4*this.vy;
      if (this.x < -10) this.x = W + 10; if (this.x > W + 10) this.x = -10;
      if (this.y < -10) this.y = H + 10; if (this.y > H + 10) this.y = -10;
      this.cop = this.op * (0.5 + 0.5 * Math.sin(t * this.ps + this.po));
    }
    draw() {
      const r = this.deepBlue ? 20 : 37;
      const gr = this.deepBlue ? 59 : 99;
      const b = this.deepBlue ? 170 : 235;
      const g = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.r * 3);
      g.addColorStop(0, `rgba(${r},${gr},${b},${this.cop})`);
      g.addColorStop(0.4, `rgba(${r},${gr},${b},${this.cop * 0.4})`);
      g.addColorStop(1, `rgba(${r},${gr},${b},0)`);
      ctx.beginPath(); ctx.arc(this.x, this.y, this.r * 3, 0, Math.PI * 2);
      ctx.fillStyle = g; ctx.fill();
    }
  }

  const ps = Array.from({length: 24}, () => new P());
  let t = 0;

  let isVisible = true;
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      isVisible = entries[0].isIntersecting;
    });
    observer.observe(c.parentElement);
  }

  let lastDraw=-100;
  function animate(now=0) {
    if(isVisible && !document.hidden && now-lastDraw>=48){
      lastDraw=now;
      ctx.clearRect(0, 0, W, H); t+=2.4;
      ps.forEach(p => { p.update(t); p.draw(); });
    }
    if(!lite) requestAnimationFrame(animate);
  }

  animate();
  window.addEventListener("resize",()=>{if(lite){lastDraw=-100;animate(performance.now())}});
}


initWarp('warpCanvas');initParticles('particlesCanvas');
const label=document.querySelector('.typed');
if(label){
 const lines=['Κολλάει το PC;', 'Το λάπτοπ;', 'Το τάμπλετ;', 'Ή μήπως το κινητό σου;', 'Έσπασε η οθόνη σου;', 'Μη Σκάς!!', 'Ο BYTEFIXER είναι εδώ!'];
 let i=0,j=0;
 function type(){
 const line=lines[i];
 paintTyped(line,++j);
 if(j<line.length)setTimeout(type,45);
 else if(++i<lines.length){j=0;setTimeout(type,1750)}
 }
 setTimeout(type,3490)
}
if(!lite && matchMedia('(pointer:fine)').matches){
// ===== CUSTOM CURSOR =====
(function() {
  const NUM_BALLS = 7;
  const balls = [];
  const dot = document.createElement('div');
  dot.className = 'cursor-dot';
  document.body.appendChild(dot);
  
  for(let i=0; i<NUM_BALLS; i++) {
    const b = document.createElement('div');
    b.className = 'cursor-smoke';
    document.body.appendChild(b);
    balls.push({
      el: b,
      x: window.innerWidth / 2,
      y: window.innerHeight / 2
    });
  }
  document.body.classList.add('custom-cursor-active');

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;

  let queued=false;
  dot.style.transform='translate(-30px,-30px)';
  for(const ball of balls)ball.el.style.transform='translate(-30px,-30px)';
  window.addEventListener('mousemove', (e) => {
    if(lite)return;
    if(!queued){queued=true;requestAnimationFrame(render)}
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
  });

  function render() {
    if(lite)return;
    let tx = mouseX;
    let ty = mouseY;
    
    balls.forEach((b, index) => {
      b.x += (tx - b.x) * 0.35;
      b.y += (ty - b.y) * 0.35;
      
      const scale = 1 - (index / NUM_BALLS);
      b.el.style.transform = `translate(${b.x}px, ${b.y}px) scale(${scale})`;
      
      tx = b.x;
      ty = b.y;
    });

    queued=Math.abs(tx-mouseX)+Math.abs(ty-mouseY)>.3;
    if(queued)requestAnimationFrame(render);
  }

  const hoverElements = document.querySelectorAll('a, button, .scroll-indicator');
  hoverElements.forEach(el => {
    el.addEventListener('mouseenter', () => {
      balls.forEach(b => b.el.classList.add('hover'));
      dot.classList.add('hover');
    });
    el.addEventListener('mouseleave', () => {
      balls.forEach(b => b.el.classList.remove('hover'));
      dot.classList.remove('hover');
    });
  });
})();


}
}else {
 document.querySelector('#heroLogo').classList.add('lit');
 paintTyped(document.documentElement.lang==='el'?'Ο BYTEFIXER είναι εδώ!':'BYTEFIXER is here!');
 }
})();

function paintTyped(line,count=line.length){
 const target=document.querySelector('.typed');
 const word=line.match(/FIXER|PC|λάπτοπ|τάμπλετ|κινητό|οθόνη|Σκάς|laptop|Tablet|phone|screen|worry/)[0];
 const start=line.indexOf(word), end=start+word.length;
 const accent=document.createElement('span');
 accent.style.color='#2563eb';
 accent.textContent=line.slice(start,Math.min(count,end));
 target.style.color='#fff';
 target.replaceChildren(line.slice(0,Math.min(start,count)),accent,line.slice(end,count));
}
