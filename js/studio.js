(() => {
  const shell=document.querySelector('#studio-shell');
  if(!shell)return;
  const scene=shell.querySelector('#studio-scene');
  const q=s=>shell.querySelector(s);
  const roles=[
    {company:'Daksh Infosoft Pvt Ltd',role:'Software Engineer',type:'Current role · Full-time',dates:'Dec 2025 – Present · On-site',bullets:[],skills:['HTML','Node.js']},
    {company:'True Value Infosoft (P) Limited',role:'Software Engineer',type:'Full-time',dates:'Oct 2025 – Nov 2025 · Jaipur · On-site',bullets:[],skills:['React.js','Node.js']},
    {company:'Unified Mentor',role:'Full-stack Developer Intern',type:'Internship',dates:'Jul 2025 – Oct 2025 · Pune District · Remote',bullets:[],skills:['React.js','Node.js']},
    {company:'upGrad.com',role:'Full-stack Developer Intern',type:'Apprenticeship',dates:'Nov 2024 – Sep 2025 · Pune District · Remote',bullets:['Built a full-stack app to split a user’s savings into multiple sub-accounts based on custom savings schemes.','Developed a responsive, user-friendly frontend with React.js and Tailwind CSS.','Created backend APIs with Node.js and Express.js; stored data in MongoDB.'],skills:['React.js','Tailwind CSS','Node.js','Express.js','MongoDB']},
    {company:'Cuvette',role:'Full Stack Engineer Intern',type:'Internship',dates:'Oct 2023 – Jun 2024 · Bangalore Urban · Remote',bullets:['Built 4+ full-stack apps with the MERN stack and MVC pattern.','Reduced database query time by 30% via MongoDB optimization.','Achieved 85% test coverage using unit testing and Agile.'],skills:['React.js','Node.js','MongoDB','MERN','Unit testing']},
    {company:'Integration Edutech Pvt Ltd',role:'Software Engineer Intern',type:'Internship',dates:'Jul 2022 – Aug 2022 · Jaipur · On-site',bullets:['Built a boxed social media app with image/video sharing.','Enabled real-time interaction using a Firebase backend.','Developed frontend and backend with Flutter.'],skills:['Flutter','Dart','Firebase']}
  ];
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let index=0,timers=[],typingTimer=0,started=false;
  const prev=q('#studio-prev'),next=q('#studio-next'),steps=q('#studio-steps'),content=q('#studio-content'),status=q('#studio-status'),code=q('#studio-code'),typing=q('.studio-typing'),replay=q('#studio-replay');
  function later(fn,delay){timers.push(setTimeout(fn,delay))}
  function stop(){timers.forEach(clearTimeout);timers=[];clearInterval(typingTimer)}
  function typeCommand(value){
    clearInterval(typingTimer);typing.classList.remove('typing');scene.classList.remove('is-typing');
    if(motion.matches){code.textContent=value;return}
    let i=0;code.textContent='';typing.classList.add('typing');scene.classList.add('is-typing');
    typingTimer=setInterval(()=>{code.textContent=value.slice(0,++i);if(i>=value.length){clearInterval(typingTimer);typing.classList.remove('typing');scene.classList.remove('is-typing')}},36);
  }
  function render(i,animate=true){
    index=Math.max(0,Math.min(roles.length-1,i));const r=roles[index];
    q('#studio-current').textContent=r.type;q('#studio-company').textContent=r.company;q('#studio-role').textContent=r.role;q('#studio-dates').textContent=r.dates;
    q('#studio-count').textContent=String(index+1).padStart(2,'0')+' / '+String(roles.length).padStart(2,'0');
    q('#studio-bullets').replaceChildren(...r.bullets.map((text,i)=>{const li=document.createElement('li');li.textContent=text;li.style.setProperty('--bullet-i',i);return li}));
    q('#studio-skills').replaceChildren(...r.skills.map(text=>{const chip=document.createElement('span');chip.textContent=text;return chip}));
    prev.disabled=index===0;next.disabled=index===roles.length-1;
    [...steps.children].forEach((b,j)=>b.setAttribute('aria-current',String(index===j)));
    if(animate){content.classList.remove('role-reveal');void content.offsetWidth;content.classList.add('role-reveal');typeCommand('experience.load('+index+')')}
  }
  function finish(){
    scene.classList.add('assembled-room','door-open','desk-in');scene.classList.remove('assembling');
    shell.classList.remove('studio-loading');status.textContent='Workspace online';replay.hidden=false;
    render(index,true);steps.querySelectorAll('button').forEach(b=>b.disabled=false);
  }
  function start(){
    started=true;stop();scene.classList.add('studio-enhanced');scene.classList.remove('assembled-room','door-open','desk-in','assembling');shell.classList.add('studio-loading');
    replay.hidden=true;prev.disabled=next.disabled=true;steps.querySelectorAll('button').forEach(b=>b.disabled=true);
    status.textContent='Constructing studio…';code.textContent='workspace.init()';void scene.offsetWidth;
    if(motion.matches){finish();return}
    scene.classList.add('assembling');
    later(()=>scene.classList.add('assembled-room'),200);
    later(()=>{status.textContent='Opening entrance…';scene.classList.add('door-open')},1500);
    later(()=>{status.textContent='Developer arriving…';scene.classList.add('desk-in')},2370);
    later(()=>{status.textContent='Typing experience…';typeCommand('experience.load('+index+')')},3300);
    later(finish,4100);
  }
  roles.forEach((r,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',r.company);b.title=r.company;b.addEventListener('click',()=>render(i));steps.append(b)});
  prev.addEventListener('click',()=>render(index-1));next.addEventListener('click',()=>render(index+1));
  replay.addEventListener('click',start);
  render(0,false);
  if('IntersectionObserver'in window&&!motion.matches){scene.classList.add('studio-enhanced');shell.classList.add('studio-loading');const obs=new IntersectionObserver(([entry])=>{if(entry.isIntersecting&&!started){obs.disconnect();start()}},{threshold:.22});obs.observe(scene)}else start();
  motion.addEventListener('change',()=>{if(started){stop();finish()}});
})();
