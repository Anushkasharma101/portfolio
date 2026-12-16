/* Skill ball field — gravity, repulsion, collision and boundary physics.
   No dependencies. Actual native buttons retain keyboard accessibility. */
(() => {
  const field = document.querySelector('#skill-clusters');
  const detail = document.querySelector('#skill-detail');
  if (!field || !detail) return;
  const entries = Object.entries(skills).flatMap(([group, list]) => list.map(name => ({group, name})));
  // Random order without changing the source skill list used by the terminal.
  for (let i = entries.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [entries[i], entries[j]] = [entries[j], entries[i]];
  }
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const balls = entries.map(({name,group},i) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'skill-orb';
    wrapper.style.zIndex = String(i + 1);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'skill-ball construct' + (name.length>14?' long-label':'');
    button.dataset.part = 'skill';
    button.textContent = name;
    button.setAttribute('aria-pressed','false');
    button.setAttribute('aria-label',name + ' — ' + group);
    wrapper.append(button);
    field.append(wrapper);
    button.addEventListener('click', () => {
      field.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed','false'));
      button.setAttribute('aria-pressed','true');
      detail.textContent = name + ' — part of my ' + group.toLowerCase() + ' toolkit.';
    });
    return {wrapper,button,scale:.74+Math.random()*.52,x:0,y:0,vx:0,vy:0,r:0};
  });
  field.classList.add('physics-ready');
  let width=0,height=0,raf=0,last=0,visible=true;
  let pointer=null, touchUntil=0, quiet=0;
  function clamp(n,min,max){return Math.max(min,Math.min(max,n))}
  function draw(b){b.wrapper.style.transform='translate3d('+(b.x-b.r).toFixed(2)+'px,'+(b.y-b.r).toFixed(2)+'px,0)'}
  const gap = () => width < 500 ? 6 : 10;
  const wall = () => width < 500 ? 7 : 12;
  function constrain(b){
    const edge=b.r+wall();
    if(b.x<edge){b.x=edge;if(b.vx<0)b.vx*=-.22}
    if(b.x>width-edge){b.x=width-edge;if(b.vx>0)b.vx*=-.22}
    if(b.y<edge){b.y=edge;if(b.vy<0)b.vy*=-.22}
    if(b.y>height-edge){b.y=height-edge;if(b.vy>0)b.vy*=-.16}
  }
  // Equal and opposite impulses and a small visible air gap. Gravity rolls
  // circles along the curved surfaces of their neighbors rather than snapping home.
  function collide(a,b){
    let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
    const min=a.r+b.r+gap();
    if(d>=min)return;
    if(d<.001){dx=1;dy=0;d=1}
    const nx=dx/d,ny=dy/d;
    const ia=1/(a.r*a.r),ib=1/(b.r*b.r),total=ia+ib;
    const push=min-d;
    a.x-=nx*push*ia/total;a.y-=ny*push*ia/total;
    b.x+=nx*push*ib/total;b.y+=ny*push*ib/total;
    const speed=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;
    if(speed<0){
      const j=-1.12*speed/total;
      a.vx-=j*ia*nx;a.vy-=j*ia*ny;
      b.vx+=j*ib*nx;b.vy+=j*ib*ny;
    }
  }
  function step(dt,activePointer){
    let speed=0;
    for(const b of balls){
      let fx=0,fy=.42;
      if(activePointer){
        let dx=b.x-activePointer.x,dy=b.y-activePointer.y,d=Math.hypot(dx,dy);
        const reach=b.r+Math.min(105,width*.23);
        if(d<reach){
          if(d<.01){dx=1;dy=-.4;d=Math.hypot(dx,dy)}
          const strength=8*Math.pow(1-d/reach,1.3);
          fx+=dx/d*strength;fy+=dy/d*strength;
        }
      }
      b.vx=clamp((b.vx+fx*dt)*Math.pow(.94,dt),-12,12);
      b.vy=clamp((b.vy+fy*dt)*Math.pow(.94,dt),-12,12);
      b.x+=b.vx*dt;b.y+=b.vy*dt;
    }
    for(let pass=0;pass<14;pass++){
      for(let i=0;i<balls.length;i++)for(let j=i+1;j<balls.length;j++)collide(balls[i],balls[j]);
      for(const b of balls)constrain(b);
    }
    for(const b of balls)speed=Math.max(speed,Math.hypot(b.vx,b.vy));
    return speed;
  }
  function layout(){
    width=field.clientWidth;height=field.clientHeight;
    if(!width||!height)return;
    const packingArea=width*height*(width<330?.39:width<500?.44:.56);
    const sum=balls.reduce((total,b)=>total+b.scale*b.scale,0);
    const base=Math.sqrt(packingArea/(Math.PI*sum));
    const sorted=[...balls].sort((a,b)=>b.scale-a.scale);
    const placed=[];
    for(const b of sorted){
      b.r=Math.min(width*.22,height*.25,Math.max(28,base*b.scale));
      b.wrapper.style.setProperty('--diameter',2*b.r+'px');
      const inset=b.r+wall();
      let best=-Infinity,bestX=width/2,bestY=height/2;
      for(let attempt=0;attempt<220;attempt++){
        const x=inset+Math.random()*Math.max(0,width-2*inset);
        const y=inset+Math.random()*Math.max(0,height-2*inset);
        let score=placed.length?Infinity:Math.random();
        for(const other of placed)score=Math.min(score,Math.hypot(x-other.x,y-other.y)/(b.r+other.r+gap()));
        if(score>best){best=score;bestX=x;bestY=y}
      }
      b.x=bestX;b.y=bestY;b.vx=0;b.vy=0;
      placed.push(b);
    }
    // Pre-settle the loose pile to avoid a jarring layout shift on entry.
    for(let i=0;i<260;i++)step(1,null);
    for(const b of balls){b.vx=b.vy=0;draw(b)}
  }
  function request(){quiet=0;if(!raf&&visible&&!motion.matches)raf=requestAnimationFrame(tick)}
  function setPointer(event){if(motion.matches)return;const rect=field.getBoundingClientRect();pointer={x:event.clientX-rect.left,y:event.clientY-rect.top};request()}
  field.addEventListener('pointermove',event=>{if(event.pointerType!=='touch')setPointer(event)},{passive:true});
  field.addEventListener('pointerleave',event=>{if(event.pointerType!=='touch'){pointer=null;request()}});
  field.addEventListener('pointerup',event=>{if(event.pointerType==='touch'){setPointer(event);touchUntil=performance.now()+450}},{passive:true});
  field.addEventListener('pointercancel',()=>{pointer=null;request()});
  function tick(now){
    raf=0;
    if(!visible||motion.matches)return;
    if(touchUntil&&now>touchUntil){pointer=null;touchUntil=0}
    const dt=last?clamp((now-last)/16.67,.5,1.6):1;last=now;
    const before=balls.map(b=>[b.x,b.y]);
    step(dt,pointer);
    const maxSpeed=Math.max(...balls.map((b,i)=>Math.hypot(b.x-before[i][0],b.y-before[i][1])));
    for(const b of balls)draw(b);
    quiet=maxSpeed<.35?quiet+1:0;
    if(pointer||quiet<25){raf=requestAnimationFrame(tick)}else last=0;
  }
  layout();
  if('ResizeObserver'in window)new ResizeObserver(()=>{if(field.clientWidth!==width||field.clientHeight!==height){layout();request()}}).observe(field);else window.addEventListener('resize',layout);
  if('IntersectionObserver'in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)request();else{pointer=null;last=0;if(raf)cancelAnimationFrame(raf);raf=0}},{rootMargin:'100px'}).observe(field);
  motion.addEventListener('change',()=>{if(raf)cancelAnimationFrame(raf);raf=0;pointer=null;last=0;layout();request()});
  request();
})();
