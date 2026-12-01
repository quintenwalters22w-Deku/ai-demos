const t=document.querySelector('.toggle'),m=document.getElementById('menu');
if(t){t.addEventListener('click',()=>{const o=m.classList.toggle('open');t.setAttribute('aria-expanded',o)});}
document.querySelectorAll('[data-year]').forEach(e=>e.textContent=new Date().getFullYear());
// Live "Tucson right now" demo card
const out=document.getElementById('outTemp');
if(out){const h=new Date().getHours();const base=[78,76,75,74,74,75,78,83,88,93,97,100,103,105,106,106,105,102,98,94,90,86,83,80][h];out.textContent=base+'°';}
// Tune-up / replacement estimator
const calc=document.getElementById('calc');
if(calc){
 const st={size:'2000',age:'10',type:'ac'};
 calc.querySelectorAll('.seg').forEach(g=>g.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;g.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true');st[g.dataset.k]=b.dataset.v;run();}));
 function run(){
  const sq=+st.size,age=+st.age;
  const tons=Math.max(2,Math.min(5,Math.round(sq/500*2)/2));
  const per={ac:2600,heatpump:3100,dual:3500}[st.type];
  const lo=Math.round(tons*per/100)*100,hi=Math.round(lo*1.35/100)*100;
  let rec;
  if(age>=15)rec='At 15+ years in desert heat, replacement usually beats repair. Ask about a free second-opinion inspection.';
  else if(age>=10)rec='Middle-aged system: a tune-up plus a coil check can buy you a few more summers. We\'ll tell you honestly.';
  else rec='Young system: a seasonal tune-up is likely all you need. Replacement probably isn\'t worth it yet.';
  document.getElementById('tons').textContent=tons+' ton';
  document.getElementById('range').textContent='$'+lo.toLocaleString()+' – $'+hi.toLocaleString();
  document.getElementById('rec').textContent=rec;
 }
 run();
}
// Contact form (front-end demo only)
const f=document.getElementById('bookForm');
if(f){f.addEventListener('submit',e=>{e.preventDefault();let ok=true;
 f.querySelectorAll('[required]').forEach(i=>{const fld=i.closest('.field');const bad=!i.value.trim()||(i.type==='tel'&&i.value.replace(/\D/g,'').length<10);fld.classList.toggle('invalid',bad);if(bad)ok=false;});
 const n=document.getElementById('formNotice');
 if(ok){n.textContent='Thanks, '+f.name.value.split(' ')[0]+'! (Demo) In a live site, you\'d get a text confirming your '+f.service.value.toLowerCase()+' request within minutes.';n.classList.add('show');f.reset();}
 else{n.classList.remove('show');f.querySelector('.invalid input,.invalid select').focus();}
});}
