/* Scroll-linked driving on a responsive, continuous curved route. No framework. */
(() => {
 const road=document.querySelector('#career-road');if(!road)return;
 const canvas=road.querySelector('.road-canvas'),ctx=canvas.getContext('2d');
 if(!ctx)return;
 const car=road.querySelector('.road-car'),stops=[...road.querySelectorAll('.road-stop')];
 const count=road.querySelector('#road-hud-count'),fill=road.querySelector('#road-progress-fill');

 let W=0,H=0,route=[],roadWidth=100,mobile=false,raf=0,active=-1;
 const checkpoints=[...road.querySelectorAll('.drive-checkpoints span')], reachedLabel=road.querySelector('#drive-reached');
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function xAt(y){
  if(!route.length)return W/2;
  if(y<=route[0].y)return route[0].x;
  for(let i=1;i<route.length;i++){
   const a=route[i-1],b=route[i];
   if(y<=b.y){let t=clamp((y-a.y)/(b.y-a.y),0,1);t=t*t*(3-2*t);return a.x+(b.x-a.x)*t}
  }
  return route[route.length-1].x;
 }
 function angleAt(y){return Math.atan2(10,xAt(y+5)-xAt(y-5))*180/Math.PI+90}
 function paint(){
  const accent=getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()||'#e9fc45';
  ctx.clearRect(0,0,W,H);
  const path=new Path2D();path.moveTo(xAt(0),0);
  for(let y=4;y<H;y+=4)path.lineTo(xAt(y),y);
  path.lineTo(xAt(H),H);
  ctx.lineJoin='round';ctx.lineCap='butt';
  const stroke=(width,color,dash=[])=>{ctx.lineWidth=width;ctx.strokeStyle=color;ctx.setLineDash(dash);ctx.stroke(path);ctx.setLineDash([])};
  stroke(roadWidth+27,'rgba(0,0,0,.34)');
  stroke(roadWidth+14,'#40444b');
  stroke(roadWidth+10,'#83877c');
  stroke(roadWidth+6,'#171a1c');
  stroke(roadWidth,'#25282a');
  stroke(roadWidth-9,'#323638');
  // Fine edge stripes with a worn asphalt center.
  stroke(roadWidth-12,'#d3d3c54a');
  stroke(roadWidth-15,'#303334');
  stroke(2,accent,[mobile?13:23,mobile?20:29]);
  // Tiny roadside reflectors every 100 pixels. They leave the signboards readable.
  ctx.fillStyle='#d4d9cd';
  for(let y=65;y<H;y+=95){const x=xAt(y);for(const s of [-1,1]){
   ctx.globalAlpha=.32;ctx.fillRect(x+s*(roadWidth/2+10)-2,y,4,8);
  }}
  ctx.globalAlpha=1;
 }
 function resize(){
  W=road.clientWidth;H=road.clientHeight;if(!W||!H)return;
  mobile=matchMedia('(max-width:730px)').matches;
  roadWidth=mobile?clamp(W*.14,42,65):clamp(W*.092,70,125);
  const origin=road.querySelector('.road-origin'),destination=road.querySelector('.road-destination');
  const centerX=mobile?clamp(W*.105,28,49):W*.5;
  const base=road.getBoundingClientRect();
  route=[{x:centerX,y:0}];
  stops.forEach((stop,i)=>{
   const rect=stop.getBoundingClientRect();const y=rect.top-base.top+rect.height/2;
   const x=mobile?centerX+Math.sin(i*1.8)*3:W*(i%2===0?.575:.425);
   route.push({x,y});stop.dataset.routeY=y;
   const board=stop.querySelector('.road-board'),br=board.getBoundingClientRect();
   const boardLeft=br.left-base.left,boardRight=br.right-base.left;
   const leftSide=!mobile&&i%2===0;
   const markerX=x+(leftSide?-1:1)*(roadWidth/2+7);
   const marker=stop.querySelector('.road-marker'),line=stop.querySelector('.road-connector');
   marker.style.left=markerX+'px';
   const start=leftSide?boardRight:markerX,end=leftSide?markerX:boardLeft;
   line.style.left=Math.min(start,end)+'px';line.style.width=Math.abs(end-start)+'px';
  });
  route.push({x:centerX,y:H});
  const ratio=Math.min(devicePixelRatio||1,1.6,Math.sqrt(10000000/(W*H)));
  canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);paint();update();
 }
 function update(){
  raf=0;if(!route.length)return;
  const rect=road.getBoundingClientRect();
  const y=clamp(innerHeight*.54-rect.top,45,H-45);
  const progress=clamp((y-45)/(H-90),0,1);
  let nearest=0,dist=Infinity;
  stops.forEach((s,i)=>{const d=Math.abs(Number(s.dataset.routeY)-y);if(d<dist){dist=d;nearest=i}});
  if(active!==nearest){
   active=nearest;stops.forEach((s,i)=>{s.classList.toggle('active',i===active);s.classList.toggle('passed',i<active)});
   count.textContent=String(active+1).padStart(2,'0')+' / '+String(stops.length).padStart(2,'0');
  }
  let completed=0;
  stops.forEach((stop,i)=>{
   const reached=y>=Number(stop.dataset.routeY)-15, current=i===active;
   if(reached)completed++;
   stop.classList.toggle('reached',reached);
   checkpoints[i].classList.toggle('reached',reached);
   checkpoints[i].classList.toggle('current',current);
   const label=stop.querySelector('.checkpoint-text'),symbol=stop.querySelector('.checkpoint-symbol'),marker=stop.querySelector('.road-marker');
   const status=reached?'Checkpoint reached':current?'Approaching checkpoint':'Upcoming checkpoint';
   if(label.textContent!==status){label.textContent=status;symbol.textContent=reached?'✓':'○';}
   const mark=reached?'✓':String(i+1).padStart(2,'0');
   if(checkpoints[i].textContent!==mark)checkpoints[i].textContent=mark;
   if(marker.textContent!==mark)marker.textContent=mark;
  });
  reachedLabel.textContent=completed+' of '+stops.length+' checkpoints reached';
  fill.style.width=(100*progress).toFixed(1)+'%';
  const x=xAt(y),angle=angleAt(y);
  car.style.transform='translate(-50%,-50%) rotate('+angle.toFixed(2)+'deg)';
  car.style.left=x.toFixed(2)+'px';car.style.top=y.toFixed(2)+'px';
 }
 function request(){if(!raf)raf=requestAnimationFrame(update)}
 road.classList.add('road-enhanced');
 addEventListener('scroll',request,{passive:true});
 addEventListener('resize',resize,{passive:true});
 if('ResizeObserver'in window)new ResizeObserver(resize).observe(road);
 if('MutationObserver'in window)new MutationObserver(()=>{paint();request()}).observe(document.documentElement,{attributes:true,attributeFilter:['style']});
 document.fonts?.ready.then(resize);
 resize();
})();
