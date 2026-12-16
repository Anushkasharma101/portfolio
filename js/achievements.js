/* The achievement scene is independent of the portfolio terminal and intro. */
(() => {
  const stage=document.querySelector('#achievement-stage');
  if(!stage)return;
  const section=stage.closest('section');
  const command=stage.querySelector('#achievement-command');
  const message=stage.querySelector('#achievement-message');
  const enter=stage.querySelector('#achievement-enter');
  const replay=stage.querySelector('#achievement-replay');
  const notes=Array.from(stage.querySelectorAll('.achievement-note'));
  const list=stage.querySelector('#achievement-notes');
  const laptop=stage.querySelector('.laptop-screen');
  const flash=stage.querySelector('.achievement-launch');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const text='cat achievements.log';
  let state='waiting', timers=[], flying=[];
  const later=(fn,ms)=>timers.push(setTimeout(fn,ms));
  function clear(){
    timers.forEach(clearTimeout);timers=[];
    flying.forEach(animation=>animation.cancel());flying=[];
  }
  function ready(){
    stage.classList.remove('typing');
    stage.classList.add('ready');
    command.textContent=text;
    message.textContent='Your turn. Press Enter to unlock my achievements.';
    enter.hidden=false;state='ready';
  }
  function start(){
    clear();state='arriving';
    stage.classList.remove('arrived','typing','released','ready');
    list.setAttribute('aria-hidden','true');
    enter.hidden=true;replay.hidden=true;
    command.textContent='';
    message.textContent='Developer arriving…';
    // Restart the entrance animation even when replayed.
    void stage.offsetWidth;
    stage.classList.add('arrived');
    if(motion.matches){ready();return}
    later(()=>{
      state='typing';
      message.textContent='Loading milestones…';
      stage.classList.add('typing');
      let i=0;
      const type=()=>{
        command.textContent=text.slice(0,++i);
        if(i<text.length)later(type,46+Math.random()*37);
        else later(ready,300);
      };
      type();
    },1100);
  }
  function burst(){
    if(state!=='ready')return;
    state='released';const focused=document.activeElement===enter;enter.hidden=true;replay.hidden=false;
    if(focused)replay.focus({preventScroll:true});
    stage.classList.remove('ready');
    stage.classList.add('released');list.removeAttribute('aria-hidden');
    message.textContent='7 milestones unlocked.';
    if(motion.matches||!notes[0].animate)return;
    const source=laptop.getBoundingClientRect();
    const frame=stage.getBoundingClientRect();
    const sx=source.left+source.width*.12,sy=source.top+source.height*.4;
    flash.style.left=(sx-frame.left-23)+'px';flash.style.top=(sy-frame.top-23)+'px';
    flash.classList.remove('flash');void flash.offsetWidth;flash.classList.add('flash');
    notes.forEach((note,i)=>{
      const r=note.getBoundingClientRect(),x=sx-(r.left+r.width/2),y=sy-(r.top+r.height/2);
      const end=note.style.getPropertyValue('--tilt')||'0deg';
      const arc=Math.min(105,Math.max(35,Math.abs(x)*.18));
      const spin=(i%2?-1:1)*(45+i*8);
      const anim=note.animate([
        {transform:'translate('+x+'px,'+y+'px) rotate('+spin+'deg) scale(.14)',opacity:0,offset:0},
        {transform:'translate('+(x*.62)+'px,'+(y*.65-arc)+'px) rotate('+(-spin*.35)+'deg) scale(.72)',opacity:1,offset:.23},
        {transform:'translate('+(-x*.055)+'px,'+(-y*.05-10)+'px) rotate('+end+') scale(1.035)',opacity:1,offset:.78},
        {transform:'translate(0,0) rotate('+end+') scale(1)',opacity:1,offset:1}
      ],{duration:1000+i*34,delay:i*95,easing:'cubic-bezier(.16,.65,.32,1)',fill:'backwards'});
      flying.push(anim);
    });
  }
  stage.classList.add('engaged');
  list.setAttribute('aria-hidden','true');
  command.textContent='';
  message.textContent='Developer arriving…';
  enter.addEventListener('click',burst);
  replay.addEventListener('click',start);
  document.addEventListener('keydown',e=>{
    if(e.key!=='Enter'||e.repeat||e.defaultPrevented||state!=='ready')return;
    if(e.target.closest?.('input,textarea,select,button,a,[contenteditable]'))return;
    const r=section.getBoundingClientRect();
    if(r.top<innerHeight*.8&&r.bottom>innerHeight*.25){e.preventDefault();burst()}
  });
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting){observer.disconnect();start()}
    },{threshold:.18});
    observer.observe(stage);
  }else start();
  motion.addEventListener('change',()=>{if(state==='arriving'||state==='typing'){clear();ready()}else if(state==='released'){flying.forEach(a=>a.cancel());flying=[]}});
})();
