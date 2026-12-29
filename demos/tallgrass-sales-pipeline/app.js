(() => {
'use strict';
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const TODAY = '2026-12-29', START = '2026-07-01', DAY = 86400000;
const STAGES = [
  {name:'New lead', p:.10}, {name:'Inspected', p:.25}, {name:'Estimate sent', p:.45},
  {name:'Follow-up', p:.60}, {name:'Won', p:1}, {name:'Lost', p:0}
];
const REPS = ['Mara Ellison','Devon Price','Ines Calder','Theo Rowan'];
const SOURCES = [
  {name:'Customer referrals', daily:12}, {name:'Website inquiries', daily:38},
  {name:'Local search ads', daily:145}, {name:'Direct mail', daily:95},
  {name:'Home & garden shows', daily:55}, {name:'Partner contractors', daily:20}
];
const TYPES = [
  {name:'Roof replacement', min:10500,max:23500}, {name:'Roof repair',min:900,max:4200},
  {name:'Metal roofing',min:16000,max:32000}, {name:'Siding',min:8500,max:19500},
  {name:'Gutters',min:1400,max:5500}
];
const OPEN = l => l.stage < 4;
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = n => (n < 0 ? '−' : '') + '$' + Math.abs(Math.round(n)).toLocaleString('en-US');
const compact = n => {
  const a=Math.abs(n), sign=n<0?'−':'';
  if(a>=1000000) return sign+'$'+(a/1000000).toFixed(a%1000000===0?0:2).replace(/0$/,'')+'M';
  if(a>=1000) return sign+'$'+(a/1000).toFixed(a>=100000||a%1000===0?0:1).replace(/\.0$/,'')+'k';
  return sign+'$'+Math.round(a);
};
const pct = n => n===null ? '—' : Math.round(n*100)+'%';
const sum = (arr,fn) => arr.reduce((s,x)=>s+fn(x),0);
const ms = s => Date.parse(s+'T00:00:00Z');
const addDays = (s,n) => new Date(ms(s)+n*DAY).toISOString().slice(0,10);
const days = (a,b) => Math.round((ms(a)-ms(b))/DAY);
const validDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(ms(s));
const fmtDate = s => s ? new Date(ms(s)).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}) : '—';
const initials = s => s.split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase();
const avatar = r => '<span class="avatar av-'+REPS.indexOf(r)+'" aria-hidden="true">'+esc(initials(r))+'</span>';
const stats = arr => {
  const won=arr.filter(l=>l.stage===4), lost=arr.filter(l=>l.stage===5), open=arr.filter(OPEN);
  const revenue=sum(won,l=>l.value);
  return {won,lost,open,revenue,close:won.length+lost.length?won.length/(won.length+lost.length):null,
    avg:won.length?revenue/won.length:0,pipeline:sum(open,l=>l.value),
    weighted:sum(open,l=>l.value*STAGES[l.stage].p)};
};

function seedData(){
  let seed=291226;
  const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  const pick=a=>a[Math.floor(rnd()*a.length)];
  const first=['Avery','Jordan','Morgan','Casey','Riley','Cameron','Taylor','Quinn','Parker','Reese','Rowan','Hayden','Emerson','Sage','Logan','Dakota','Finley','Harper','Elliot','Bailey'];
  const last=['Fenwick','Marlow','Ashby','Bellweather','Carrow','Dunley','Everly','Fairmont','Gable','Holloway','Larkin','Meadows'];
  const cities=['Columbus, OH','Raleigh, NC','Denver, CO','Kansas City, MO','Boise, ID','Nashville, TN','Indianapolis, IN','Richmond, VA'];
  const sourceWeights=[0,0,0,1,1,1,2,2,2,2,3,3,4,5,5];
  const notes={
    'Roof replacement':'Example inspection note: aging shingles, two layers on the rear slope, and worn flashing around the chimney.',
    'Roof repair':'Example inspection note: small leak near a roof vent after heavy wind. Homeowner prefers a targeted repair.',
    'Metal roofing':'Example inspection note: homeowner is considering standing-seam panels for a longer-lasting roof.',
    'Siding':'Example inspection note: weathered siding on the north and west walls; trim replacement included in the example estimate.',
    'Gutters':'Example inspection note: overflowing gutters and two damaged downspouts. Leaf guards offered as an example option.'
  };
  const out=[];
  const total=days(TODAY,START);
  for(let i=0;i<132;i++){
    const age=i<30 ? (i*2)%29 : Math.floor(rnd()*(total+1));
    let created=addDays(TODAY,-age);
    const type=pick(TYPES), source=SOURCES[pick(sourceWeights)].name;
    const rep=REPS[(i+Math.floor(rnd()*2))%REPS.length];
    const value=Math.round((type.min+rnd()*(type.max-type.min))/50)*50;
    const r=rnd();
    let stage;
    if(age<=3) stage=pick([0,0,1,2]);
    else if(age<18) stage=r<.10?0:r<.23?1:r<.43?2:r<.62?3:r<.85?4:5;
    else {
      const win=source==='Customer referrals'||source==='Partner contractors' ? .64 : source==='Direct mail' ? .38 : .49;
      stage=r<.035?0:r<.065?1:r<.10?2:r<.14?3:rnd()<win?4:5;
    }
    if(i<6) stage=i;
    const cycle=Math.min(age,Math.max(2,Math.floor(rnd()*18)+3));
    const closed=stage>=4?addDays(created,cycle):null;
    const lastContact=closed || addDays(TODAY,-Math.min(age,Math.floor(rnd()*13)));
    const id='TG-'+(1001+i);
    const history=[{date:created,text:'Example lead received through '+source+'.'}];
    if(stage>=1) history.push({date:addDays(created,Math.min(age,1)),text:'Exterior inspection completed (example).'});
    if(stage>=2 && !(stage===5 && age<2)) history.push({date:addDays(created,Math.min(age,2)),text:'Example estimate prepared: '+money(value)+'.'});
    if(stage===3) history.push({date:lastContact,text:'Moved to follow-up (example).'});
    if(stage===4) history.push({date:closed,text:'Estimate approved; job booked (example).'});
    if(stage===5) history.push({date:closed,text:'Marked lost (example).'});
    history.sort((a,b)=>a.date.localeCompare(b.date));
    out.push({id,name:first[i%20]+' '+last[(Math.floor(i/20)*5+i*7)%12],
      city:pick(cities),type:type.name,source,rep,value,stage,created,closed,lastContact,
      notes:notes[type.name],loss:stage===5?pick(['Timing postponed','Chose another estimate','Project over budget']):'',history});
  }
  // Give each example customer a distinct name.
  const seen=new Set();
  out.forEach((l,i)=>{
    if(seen.has(l.name)){
      outer: for(const f of first) for(const s of last){
        const n=f+' '+s;
        if(!seen.has(n) && !out.some(o=>o.name===n)){l.name=n;break outer;}
      }
      if(seen.has(l.name)) l.name += ' '+(i+1);
    }
    seen.add(l.name);
  });
  return out;
}

let leads=seedData(), undo=[], display='board', listLimit=20;
let selectedFollow=null, followTone='friendly', followAll=false, activeDrawer=null;
let expanded={}, dragged=null, toastTimer=null;
const defaults=()=>({search:'',rep:'all',source:'all',type:'all',date:'all',from:'2026-10-01',to:TODAY});
let filters=defaults();

function range(){
  if(filters.date==='all') return [START,TODAY];
  if(filters.date==='custom'){
    let f=validDate(filters.from)?filters.from:START;
    let t=validDate(filters.to)?filters.to:TODAY;
    return [f,t];
  }
  return [addDays(TODAY,1-Number(filters.date)),TODAY];
}
function inRange(l){const [f,t]=range();return l.created>=f&&l.created<=t;}
function matches(l){
  if(!inRange(l)) return false;
  if(filters.rep!=='all'&&l.rep!==filters.rep)return false;
  if(filters.source!=='all'&&l.source!==filters.source)return false;
  if(filters.type!=='all'&&l.type!==filters.type)return false;
  const q=filters.search.trim().toLowerCase();
  return !q || [l.name,l.city,l.id,l.type,l.rep,l.source,l.notes,STAGES[l.stage].name].join(' ').toLowerCase().includes(q);
}
const filtered=()=>leads.filter(matches);
const getLead=id=>leads.find(l=>l.id===id);

function toast(message){
  const t=$('#toast'); t.textContent=message; t.classList.add('show');
  if(typeof t.showPopover==='function'){
    try{if(t.matches(':popover-open'))t.hidePopover();t.setAttribute('popover','manual');t.showPopover();}catch(_){}
  }
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>{t.classList.remove('show');try{if(t.matches(':popover-open'))setTimeout(()=>{if(!t.classList.contains('show')&&t.matches(':popover-open'))t.hidePopover();},220);}catch(_){}},3500);
}
function snapshot(){
  undo.push(JSON.stringify(leads));
  if(undo.length>30)undo.shift();
}
function applyStage(l,stage){
  if(l.stage===stage)return;
  const before=l.stage;
  l.stage=stage; l.lastContact=TODAY;
  l.closed=stage>=4?TODAY:null;
  l.loss=stage===5?(l.loss||'Reason not recorded'):'';
  l.history.push({date:TODAY,text:'Moved from '+STAGES[before].name+' to '+STAGES[stage].name+' (demo change).'});
}
function move(id,stage){
  const l=getLead(id);
  if(!l||!Number.isInteger(stage)||stage<0||stage>5||l.stage===stage)return;
  snapshot();applyStage(l,stage);render();
  toast(l.name+' moved to '+STAGES[stage].name+'.');
}
function messageFor(l,tone=followTone){
  const f=l.name.split(' ')[0], job=l.type.toLowerCase();
  if(tone==='options') return 'Hi '+f+', this is '+l.rep.split(' ')[0]+' with Tallgrass Roofing & Exteriors. Checking in on your estimate for '+job+' ('+money(l.value)+'). Would it help to walk through a few options or adjust the scope? Happy to answer any questions. Reply STOP to opt out.';
  if(tone==='final') return 'Hi '+f+', '+l.rep.split(' ')[0]+' here from Tallgrass Roofing & Exteriors. I wanted to check whether you are still planning your '+job+' project. If the timing has changed, no problem at all. Just let me know and I’ll update your estimate. Reply STOP to opt out.';
  return 'Hi '+f+', this is '+l.rep.split(' ')[0]+' with Tallgrass Roofing & Exteriors. Do you have any questions about your estimate for '+job+'? I’m happy to go over the details whenever it’s convenient for you. Reply STOP to opt out.';
}
function logFollow(id){
  const l=getLead(id);if(!l||!OPEN(l))return;
  snapshot();
  if(l.stage===2)applyStage(l,3);
  l.lastContact=TODAY;
  l.history.push({date:TODAY,text:'Example follow-up logged. No message was sent. “'+messageFor(l)+'”'});
  render();toast('Follow-up logged for '+l.name+'. No message was sent.');
}

const options=(values,selected)=>values.map(v=>'<option value="'+esc(v)+'"'+(v===selected?' selected':'')+'>'+esc(v)+'</option>').join('');
function fillSelect(id,values,allLabel){
  $(id).innerHTML=(allLabel?'<option value="all">'+esc(allLabel)+'</option>':'')+options(values,values[0]);
  $(id).value=allLabel?'all':values[0];
}
function syncFilters(){
  $('#fSearch').value=filters.search;$('#fRep').value=filters.rep;$('#fSource').value=filters.source;
  $('#fType').value=filters.type;$('#fDate').value=filters.date;$('#fFrom').value=filters.from;$('#fTo').value=filters.to;
  $('#customDates').hidden=filters.date!=='custom';validateDates();
}
function validateDates(){
  const bad=filters.date==='custom'&&(!validDate(filters.from)||!validDate(filters.to)||filters.from>filters.to);
  $('#dateError').textContent=bad?'Enter a valid date range with the From date on or before the To date.':'';
  $('#fFrom').setAttribute('aria-invalid',String(bad));$('#fTo').setAttribute('aria-invalid',String(bad));
  return !bad;
}

function stageSelect(l,context){
  return '<select class="move-select" data-move="'+l.id+'" data-key="'+context+'-move-'+l.id+'" aria-label="Move '+esc(l.name)+' to stage">'+
    STAGES.map((s,i)=>'<option value="'+i+'"'+(i===l.stage?' selected':'')+'>'+s.name+'</option>').join('')+'</select>';
}
function renderKpis(data){
  const s=stats(data);
  const avgCycle=s.won.length?Math.round(sum(s.won,l=>days(l.closed,l.created))/s.won.length):null;
  const items=[
    {label:'Booked revenue',value:money(s.revenue),note:s.won.length+' signed jobs · example',cls:'kpi-feature'},
    {label:'Close rate',value:pct(s.close),note:s.won.length+' won of '+(s.won.length+s.lost.length)+' closed leads',cls:''},
    {label:'Average ticket',value:s.won.length?money(s.avg):'—',note:'Per signed job · example',cls:''},
    {label:'Open pipeline',value:money(s.pipeline),note:s.open.length+' open leads · '+compact(s.weighted)+' weighted',cls:''},
    {label:'Estimate-to-close time',value:avgCycle===null?'—':avgCycle+' days',note:'Average lead-to-signature time',cls:''}
  ];
  $('#kpis').innerHTML=items.map((k,i)=>'<article class="kpi '+k.cls+'" id="kpi'+i+'"><h2>'+k.label+'</h2><div class="kpi-value">'+k.value+'</div><p>'+k.note+'</p></article>').join('');
}

function card(l){
  const age=days(TODAY,l.created), since=days(TODAY,l.lastContact);
  const stale=(l.stage===2||l.stage===3)&&since>=Number($('#staleDays').value);
  const next=l.stage<4?'<button type="button" class="advance" data-next="'+l.id+'" data-key="next-'+l.id+'" title="'+(l.stage===3?'Mark as won':'Advance to '+STAGES[l.stage+1].name)+'" aria-label="'+(l.stage===3?'Mark '+esc(l.name)+' as won':'Advance '+esc(l.name)+' to '+STAGES[l.stage+1].name)+'">'+(l.stage===3?'Win ✓':'Next →')+'</button>':'';
  return '<article class="lead-card" draggable="true" data-lead="'+l.id+'" aria-label="'+esc(l.name)+', example lead">'+
    '<div class="card-top"><span>'+l.id+'</span><span class="'+(stale?'stale':'')+'">'+(stale?since+'d idle':age===0?'Today':age+'d ago')+'</span></div>'+
    '<button type="button" class="lead-name" data-open="'+l.id+'" data-key="open-'+l.id+'" aria-haspopup="dialog">'+esc(l.name)+'</button>'+
    '<p class="card-type">'+esc(l.type)+'</p><div class="card-value-row"><div class="card-value">'+money(l.value)+'</div>'+next+'</div>'+
    '<div class="card-meta">'+avatar(l.rep)+'<span>'+esc(l.rep)+'</span></div>'+
    '<p class="card-source">'+esc(l.source)+'</p>'+
    '<div class="card-actions">'+stageSelect(l,'board')+'</div></article>';
}
function renderPipeline(data){
  $$('[data-display]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.display===display)));
  const sorted=[...data].sort((a,b)=>b.created.localeCompare(a.created)||b.id.localeCompare(a.id));
  if(display==='list'){
    if(!data.length){$('#pipelineBody').innerHTML=empty('No leads match these filters.');return;}
    const rows=sorted.slice(0,listLimit);
    $('#pipelineBody').innerHTML='<div class="table-scroll" tabindex="0" role="region" aria-label="Lead list, scrollable"><table class="lead-table"><caption class="sr-only">Filtered example leads</caption><thead><tr><th scope="col">Customer</th><th scope="col">Job type</th><th scope="col">Sales rep</th><th scope="col">Created</th><th scope="col" class="num">Value</th><th scope="col">Stage</th></tr></thead><tbody>'+
      rows.map(l=>'<tr><td><button class="lead-name" type="button" data-open="'+l.id+'" data-key="list-'+l.id+'">'+esc(l.name)+'</button><small>'+l.id+' · '+esc(l.source)+'</small></td><td>'+esc(l.type)+'</td><td>'+esc(l.rep)+'</td><td>'+fmtDate(l.created)+'</td><td class="num">'+money(l.value)+'</td><td>'+stageSelect(l,'list')+'</td></tr>').join('')+
      '</tbody></table></div>'+(sorted.length>listLimit?'<button class="btn more" type="button" data-list-more data-key="list-more">Show more leads ('+(sorted.length-listLimit)+' remaining)</button>':'');
    return;
  }
  const oldBoard=$('.board'), left=oldBoard?oldBoard.scrollLeft:0;
  const scrolls={};$$('.column-cards').forEach(c=>scrolls[c.dataset.stage]=c.scrollTop);
  $('#pipelineBody').innerHTML='<div class="board" tabindex="0" role="region" aria-label="Kanban board; scroll horizontally to see all stages">'+
    STAGES.map((s,i)=>{
      const arr=sorted.filter(l=>l.stage===i), limit=expanded[i]||4;
      return '<section class="column stage-'+i+'" data-stage="'+i+'" aria-label="'+s.name+'">'+
        '<div class="column-head"><div><h3><i aria-hidden="true"></i>'+s.name+'</h3><span class="count">'+arr.length+'</span></div><p>'+money(sum(arr,l=>l.value))+' <span>example</span></p></div>'+
        '<div class="column-cards" data-stage="'+i+'">'+(arr.length?arr.slice(0,limit).map(card).join(''):'<p class="column-empty">No leads here</p>')+
        (arr.length>limit?'<button type="button" class="show-more" data-more="'+i+'" data-key="more-'+i+'">Show '+(arr.length-limit)+' more</button>':'')+
        (arr.length>4&&limit>=arr.length?'<button type="button" class="show-more" data-less="'+i+'" data-key="less-'+i+'">Show fewer</button>':'')+
        '</div></section>';
    }).join('')+'</div>';
  const board=$('.board');board.scrollLeft=left;
  $$('.column-cards').forEach(c=>{if(scrolls[c.dataset.stage])c.scrollTop=scrolls[c.dataset.stage];});
}
const empty=t=>'<p class="empty">'+esc(t)+'</p>';

function renderChart(data){
  const months=[];
  for(let m=7;m<=12;m++){
    const key='2026-'+String(m).padStart(2,'0');
    const won=data.filter(l=>l.stage===4&&l.closed.startsWith(key));
    months.push({key,label:new Date(Date.UTC(2026,m-1,1)).toLocaleDateString('en-US',{month:'short',timeZone:'UTC'}),
      full:new Date(Date.UTC(2026,m-1,1)).toLocaleDateString('en-US',{month:'long',year:'numeric',timeZone:'UTC'}),
      value:sum(won,l=>l.value),count:won.length,goal:[90000,110000,80000,100000,90000,150000][m-7]});
  }
  const W=Math.max(290,Math.round($('#chartWrap').clientWidth||650)), H=W<500?260:300;
  const left=49,right=8,top=22,bottom=36, pw=W-left-right,ph=H-top-bottom;
  const raw=Math.max(10000,...months.map(m=>Math.max(m.value,m.goal)));
  const step=Math.pow(10,Math.floor(Math.log10(raw/4)));
  const mult=Math.ceil((raw/4)/step);
  const tick=(mult<=1?1:mult<=2?2:mult<=2.5?2.5:mult<=5?5:10)*step;
  const max=tick*4;
  const y=v=>top+ph-(v/max)*ph;
  const group=pw/months.length, bw=Math.min(60,group*.52);
  let svg='<svg class="revenue-svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" role="group" aria-label="Example monthly booked revenue compared with goal">';
  for(let i=0;i<=4;i++){
    const v=i*tick;
    svg+='<line x1="'+left+'" x2="'+(W-right)+'" y1="'+y(v)+'" y2="'+y(v)+'" stroke="#e4dacb" stroke-dasharray="'+(i?'3 4':'0')+'"/><text x="'+(left-9)+'" y="'+(y(v)+4)+'" text-anchor="end" class="axis">'+compact(v)+'</text>';
  }
  months.forEach((m,i)=>{
    const cx=left+group*i+group/2, h=Math.max(0,y(0)-y(m.value));
    const desc=m.full+': '+money(m.value)+' booked across '+m.count+' jobs; goal '+money(m.goal)+'; '+pct(m.value/m.goal)+' of goal.';
    svg+='<g class="month" tabindex="0" role="button" data-key="month-'+i+'" data-month="'+i+'" aria-label="'+esc(desc)+'" aria-describedby="tooltip">'+
      '<rect class="month-hit" x="'+(left+group*i+2)+'" y="'+top+'" width="'+(group-4)+'" height="'+(ph+27)+'" rx="8"/>'+
      '<rect class="bar" x="'+(cx-bw/2)+'" y="'+y(m.value)+'" width="'+bw+'" height="'+h+'" rx="'+Math.min(5,h/2)+'" fill="'+(m.value>=m.goal?'#52347e':'#8568b5')+'"/>'+
      '<line x1="'+(cx-bw/2-7)+'" x2="'+(cx+bw/2+7)+'" y1="'+y(m.goal)+'" y2="'+y(m.goal)+'" stroke="#b64e2d" stroke-width="3" stroke-linecap="round"/>'+
      '<text x="'+cx+'" y="'+(H-13)+'" text-anchor="middle" class="axis month-label">'+m.label+'</text></g>';
  });
  svg+='</svg>';
  $('#revenueChart').innerHTML=svg;
  $$('.month').forEach(g=>{
    const show=()=>showTip(g,months[Number(g.dataset.month)]);
    g.addEventListener('pointerenter',show);g.addEventListener('focus',show);g.addEventListener('click',show);
    g.addEventListener('pointerleave',()=>{if(document.activeElement!==g)hideTip();});
    g.addEventListener('blur',hideTip);
    g.addEventListener('keydown',e=>{
      if(e.key==='Escape'){hideTip();return;}
      const i=Number(g.dataset.month);
      let n=null;
      if(e.key==='ArrowRight')n=Math.min(5,i+1);
      if(e.key==='ArrowLeft')n=Math.max(0,i-1);
      if(e.key==='Enter'||e.key===' '){e.preventDefault();show();}
      if(n!==null){e.preventDefault();$$('.month')[n].focus();}
    });
  });
  $('#monthlyTable').innerHTML='<caption class="sr-only">Example monthly booked revenue and goals</caption><thead><tr><th scope="col">Month</th><th scope="col" class="num">Jobs won</th><th scope="col" class="num">Booked</th><th scope="col" class="num">Goal</th><th scope="col" class="num">Of goal</th></tr></thead><tbody>'+
    months.map(m=>'<tr><th scope="row">'+m.full+'</th><td class="num">'+m.count+'</td><td class="num">'+money(m.value)+'</td><td class="num">'+money(m.goal)+'</td><td class="num">'+pct(m.value/m.goal)+'</td></tr>').join('')+'</tbody>';
}
function showTip(g,m){
  tooltipAnchor={index:g.dataset.month,month:m};
  const t=$('#tooltip');
  t.innerHTML='<strong>'+m.full+'</strong><span>Booked: '+money(m.value)+'</span><span>'+m.count+' signed jobs</span><span>Goal: '+money(m.goal)+'</span><b>'+pct(m.value/m.goal)+' of goal</b><small>Example data</small>';
  t.hidden=false;
  const r=g.getBoundingClientRect(), tw=t.offsetWidth,th=t.offsetHeight;
  let x=r.left+r.width/2-tw/2, yy=r.top+18;
  x=Math.max(8,Math.min(window.innerWidth-tw-8,x));
  yy=Math.max(8,Math.min(window.innerHeight-th-8,yy));
  t.style.left=x+'px';t.style.top=yy+'px';
}
function hideTip(){$('#tooltip').hidden=true;}

function renderLeaders(data){
  const sort=$('#leaderSort').value;
  const rows=REPS.map(rep=>({rep,...stats(data.filter(l=>l.rep===rep)),count:data.filter(l=>l.rep===rep).length}))
    .filter(r=>filters.rep==='all'||r.rep===filters.rep);
  rows.sort((a,b)=>sort==='close'?(b.close??-1)-(a.close??-1)||b.revenue-a.revenue:sort==='won'?b.won.length-a.won.length||b.revenue-a.revenue:b.revenue-a.revenue);
  const max=Math.max(1,...rows.map(r=>r.revenue));
  $('#leaders').innerHTML=rows.map((r,i)=>'<li><button type="button" class="leader" data-filter-rep="'+esc(r.rep)+'" data-key="rep-'+REPS.indexOf(r.rep)+'" aria-pressed="'+(filters.rep===r.rep)+'">'+
    '<span class="rank">'+(i+1)+'</span>'+avatar(r.rep)+'<span class="leader-main"><span class="leader-top"><strong>'+esc(r.rep)+'</strong><strong>'+money(r.revenue)+'</strong></span>'+
    '<span class="leader-track"><i style="width:'+(r.revenue/max*100)+'%"></i></span><span class="leader-bottom"><span>'+r.won.length+' won · '+pct(r.close)+' close rate</span><span>'+r.open.length+' open</span></span></span></button></li>').join('');
}

function renderSources(data){
  let [f,t]=range();
  if(f<START)f=START;if(t>TODAY)t=TODAY;
  const n=f<=t?days(t,f)+1:0;
  const narrowed=filters.rep!=='all'||filters.type!=='all'||filters.search.trim()!=='';
  const rows=SOURCES.filter(s=>filters.source==='all'||s.name===filters.source).map(s=>{
    const arr=data.filter(l=>l.source===s.name), st=stats(arr);
    const base=leads.filter(l=>l.source===s.name&&inRange(l)).length;
    const spend=s.daily*n*(narrowed?(base?arr.length/base:0):1);
    return {name:s.name,count:arr.length,...st,spend,roi:spend>0?(st.revenue-spend)/spend:null};
  }).sort((a,b)=>b.revenue-a.revenue);
  const max=Math.max(1,...rows.map(r=>r.revenue));
  $('#sourceChart').innerHTML=rows.map(r=>'<div class="source-bar-row"><span>'+esc(r.name)+'</span><div class="source-track" title="'+esc(r.name+': '+money(r.revenue)+' booked; '+money(r.spend)+' marketing spend (example)')+'"><i style="width:'+(r.revenue/max*100)+'%"></i></div><strong>'+compact(r.revenue)+'</strong></div>').join('');
  const totalCount=sum(rows,r=>r.count),totalWon=sum(rows,r=>r.won.length),totalSpend=sum(rows,r=>r.spend),totalRev=sum(rows,r=>r.revenue);
  $('#sourceTable').innerHTML='<caption class="sr-only">Example lead-source marketing return</caption><thead><tr><th scope="col">Lead source</th><th scope="col" class="num">Leads</th><th scope="col" class="num">Won</th><th scope="col" class="num">Close rate</th><th scope="col" class="num">Marketing spend</th><th scope="col" class="num">Cost / won job</th><th scope="col" class="num">Booked revenue</th><th scope="col" class="num">ROI</th></tr></thead><tbody>'+
    rows.map(r=>'<tr><th scope="row"><button type="button" class="text-btn" data-filter-source="'+esc(r.name)+'" data-key="source-'+SOURCES.findIndex(s=>s.name===r.name)+'" aria-pressed="'+(filters.source===r.name)+'">'+esc(r.name)+'</button></th><td class="num">'+r.count+'</td><td class="num">'+r.won.length+'</td><td class="num">'+pct(r.close)+'</td><td class="num">'+money(r.spend)+'</td><td class="num">'+(r.won.length?money(r.spend/r.won.length):'—')+'</td><td class="num">'+money(r.revenue)+'</td><td class="num"><span class="roi '+(r.roi!==null&&r.roi<0?'negative':'')+'">'+(r.roi===null?'—':Math.round(r.roi*100).toLocaleString('en-US')+'%')+'</span></td></tr>').join('')+
    '</tbody><tfoot><tr><th scope="row">Total · example</th><td class="num">'+totalCount+'</td><td class="num">'+totalWon+'</td><td class="num">'+pct(stats(data).close)+'</td><td class="num">'+money(totalSpend)+'</td><td class="num">'+(totalWon?money(totalSpend/totalWon):'—')+'</td><td class="num">'+money(totalRev)+'</td><td class="num">'+(totalSpend>0?Math.round((totalRev-totalSpend)/totalSpend*100).toLocaleString('en-US')+'%':'—')+'</td></tr></tfoot>';
}

function renderFollowups(data){
  const threshold=Number($('#staleDays').value);
  const queue=data.filter(l=>(l.stage===2||l.stage===3)&&days(TODAY,l.lastContact)>=threshold)
    .sort((a,b)=>a.lastContact.localeCompare(b.lastContact)||b.value-a.value);
  if(!queue.some(l=>l.id===selectedFollow))selectedFollow=queue.length?queue[0].id:null;
  const visible=followAll?queue:queue.slice(0,5);
  $('#followQueue').innerHTML=queue.length?'<p class="queue-summary"><strong>'+queue.length+' estimates</strong> · '+money(sum(queue,l=>l.value))+' awaiting a decision · example</p>'+
    visible.map(l=>'<button type="button" class="follow-item'+(l.id===selectedFollow?' selected':'')+'" data-follow="'+l.id+'" data-key="follow-'+l.id+'" aria-pressed="'+(l.id===selectedFollow)+'"><span class="idle-days"><strong>'+days(TODAY,l.lastContact)+'</strong><small>days</small></span><span class="follow-info"><strong>'+esc(l.name)+'</strong><small>'+esc(l.type)+' · '+esc(l.rep)+'</small></span><span class="follow-value">'+money(l.value)+'</span></button>').join('')
    :empty('No stale estimates match these filters.');
  $('#followMore').hidden=queue.length<=5;
  $('#followMore').textContent=followAll?'Show fewer follow-ups':'Show all '+queue.length+' follow-ups';
  $('#followMore').setAttribute('aria-expanded',String(followAll));
  const l=getLead(selectedFollow);
  if(!l){$('#followPreview').innerHTML='<p class="eyebrow">EXAMPLE TEXT PREVIEW</p><h3>All caught up here</h3><p class="sub">Select a different filter or follow-up threshold to review other estimates.</p>';return;}
  $('#followPreview').innerHTML='<div class="preview-head"><div><p class="eyebrow">EXAMPLE TEXT PREVIEW</p><h3>Check in with '+esc(l.name.split(' ')[0])+'</h3></div><button class="text-btn" type="button" data-open="'+l.id+'" data-key="preview-open">View lead</button></div>'+
    '<div class="field"><label for="followTone">Message style</label><select id="followTone" data-key="follow-tone"><option value="friendly">Friendly check-in</option><option value="options">Offer to review options</option><option value="final">Final gentle check-in</option></select></div>'+
    '<div class="phone-preview"><div class="phone-from">'+avatar(l.rep)+'<span><strong>'+esc(l.rep)+'</strong><small>To '+esc(l.name)+' · fictional customer</small></span></div><p class="bubble" id="followMessage">'+esc(messageFor(l))+'</p></div>'+
    '<button class="btn primary full-btn" type="button" id="logFollow" data-log="'+l.id+'" data-key="log-follow">Log demo follow-up</button><p class="note center">Preview only. No text messages are sent.</p>';
  $('#followTone').value=followTone;
}

function renderDrawer(){
  if(!activeDrawer)return;
  const l=getLead(activeDrawer);
  if(!l){$('#drawer').close();activeDrawer=null;return;}
  $('#drawerBody').innerHTML='<div class="drawer-head"><div><p class="eyebrow">'+l.id+' / EXAMPLE LEAD</p><h2 id="drawerTitle">'+esc(l.name)+'</h2><p class="sub">'+esc(l.city)+'</p></div><button class="icon-btn" type="button" data-close="drawer" data-key="drawer-close" aria-label="Close lead details">×</button></div>'+
    '<div class="drawer-value"><span>Estimated job value · example</span><strong>'+money(l.value)+'</strong></div>'+
    '<dl class="detail-grid"><div><dt>Job type</dt><dd>'+esc(l.type)+'</dd></div><div><dt>Lead source</dt><dd>'+esc(l.source)+'</dd></div><div><dt>Created</dt><dd>'+fmtDate(l.created)+'</dd></div><div><dt>Last contact</dt><dd>'+fmtDate(l.lastContact)+'</dd></div><div><dt>Closed</dt><dd>'+fmtDate(l.closed)+'</dd></div><div><dt>Weighted value</dt><dd>'+money(l.value*STAGES[l.stage].p)+'</dd></div></dl>'+
    '<div class="drawer-controls field"><label for="drawerStage">Pipeline stage</label><select id="drawerStage" data-move="'+l.id+'" data-key="drawer-stage">'+STAGES.map((s,i)=>'<option value="'+i+'"'+(i===l.stage?' selected':'')+'>'+s.name+'</option>').join('')+'</select></div>'+
    '<div class="field"><label for="drawerRep">Assigned sales rep</label><select id="drawerRep" data-key="drawer-rep">'+options(REPS,l.rep)+'</select></div>'+
    (OPEN(l)?'<div class="drawer-quick"><button class="btn small" type="button" data-set="4" data-key="drawer-win">Mark as won</button><button class="btn small" type="button" data-set="5" data-key="drawer-lose">Mark as lost</button></div>':'')+
    (l.stage===5?'<p class="sub">Reason lost: '+esc(l.loss)+'.</p>':'')+
    '<h3 class="drawer-h3">Project notes · example</h3><p class="notes">'+esc(l.notes||'No notes added.')+'</p>'+
    '<form id="noteForm"><div class="field"><label for="newNote">Add a demo note</label><textarea id="newNote" data-key="new-note" rows="2" maxlength="400" required></textarea></div><button class="btn small" type="submit">Save demo note</button></form>'+
    (l.stage===2||l.stage===3?'<h3 class="drawer-h3">Example follow-up text</h3><p class="bubble">'+esc(messageFor(l))+'</p><button class="btn primary" type="button" data-log="'+l.id+'" data-key="drawer-log">Log demo follow-up</button><p class="note">Preview only. No message is sent.</p>':'')+
    '<h3 class="drawer-h3">Activity history · example</h3><ol class="timeline">'+[...l.history].reverse().map(h=>'<li><time datetime="'+h.date+'">'+fmtDate(h.date)+'</time><p>'+esc(h.text)+'</p></li>').join('')+'</ol>';
}

function render(){
  const active=document.activeElement;
  const key=active&&active.dataset?active.dataset.key:null;
  const activeId=active&&active.id?active.id:null;
  hideTip();
  const data=filtered();
  const [f,t]=range();
  $('#heroCount').textContent=data.length+' example leads in view';
  $('#filterSummary').textContent='Showing '+data.length+' of '+leads.length+' example leads · '+fmtDate(f)+' – '+fmtDate(t)+' · Close rate = won ÷ (won + lost)';
  renderKpis(data);renderPipeline(data);renderChart(data);renderLeaders(data);renderSources(data);renderFollowups(data);renderDrawer();
  $('#undoBtn').disabled=!undo.length;
  if(key){
    const el=$$('[data-key]').find(e=>e.dataset.key===key);
    if(el)el.focus({preventScroll:true});
    else if(activeDrawer&&$('#drawer').open)$('#drawer [data-close]').focus({preventScroll:true});
    else {
      const id=key.match(/TG-\d+/);
      const fallback=id&&$$('[data-open]').find(e=>e.dataset.open===id[0]);
      if(fallback)fallback.focus({preventScroll:true});
      else if(!$('#undoBtn').disabled && (key==='log-follow'))$('#undoBtn').focus({preventScroll:true});
    }
  }else if(activeId&&document.getElementById(activeId)&&document.activeElement!==document.getElementById(activeId)){
    document.getElementById(activeId).focus({preventScroll:true});
  }
}

let simBase={estimates:40,close:40,ticket:12000};
function renderSim(){
  const e=Number($('#simEstimates').value),c=Number($('#simClose').value),t=Number($('#simTicket').value);
  $('#outEstimates').textContent=String(e);$('#outClose').textContent=c+'%';$('#outTicket').textContent=money(t);
  $('#simEstimates').setAttribute('aria-valuetext',e+' estimates per month');
  $('#simClose').setAttribute('aria-valuetext',c+' percent');
  $('#simTicket').setAttribute('aria-valuetext',money(t));
  const base=simBase.estimates*simBase.close/100*simBase.ticket;
  const jobs=e*c/100, revenue=jobs*t, delta=revenue-base;
  const signed=n=>(n>0?'+':'')+money(n);
  $('#simMonthly').textContent=money(revenue);
  $('#simDelta').textContent=signed(delta)+' per month compared with baseline';
  $('#simJobs').textContent=jobs.toFixed(1);$('#simYear').textContent=money(revenue*12);
  $('#simYearDelta').textContent=signed(delta*12);
  const max=Math.max(1,base,revenue);
  $('#simBaseBar').style.width=(base/max*100)+'%';$('#simNewBar').style.width=(revenue/max*100)+'%';
  $('#simBase').textContent=compact(base);$('#simNew').textContent=compact(revenue);
  $('#simNote').textContent='Baseline: '+simBase.estimates+' estimates/month × '+simBase.close+'% close rate × '+money(simBase.ticket)+'. Hypothetical gross revenue, not a forecast or a promise of results. Simulator controls are independent of dashboard filters.';
}

let returnFocus=null;
function openDialog(dialog){
  hideTip();
  if(!dialog.open){returnFocus=document.activeElement;dialog.showModal();}
}
function openLead(id){
  activeDrawer=id;renderDrawer();openDialog($('#drawer'));
  $('#drawer [data-close]').focus();
}
['drawer','addDialog'].forEach(id=>{
  const d=document.getElementById(id);
  d.addEventListener('close',()=>{
    if(id==='drawer')activeDrawer=null;
    if(returnFocus&&document.contains(returnFocus))returnFocus.focus({preventScroll:true});
    else if(returnFocus&&returnFocus.dataset&&returnFocus.dataset.key){
      const k=returnFocus.dataset.key,el=$$('[data-key]').find(e=>e.dataset.key===k);
      (el||$('#addLeadBtn')).focus({preventScroll:true});
    }else $('#addLeadBtn').focus({preventScroll:true});
  });
  d.addEventListener('click',e=>{
    if(e.target===d){
      const r=d.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
    }
  });
});

function clearAddErrors(){
  ['aName','aCity','aValue'].forEach(id=>{
    $('#'+id+'Error').textContent='';$('#'+id).removeAttribute('aria-invalid');
  });
}
$('#addLeadBtn').addEventListener('click',()=>{
  $('#addForm').reset();clearAddErrors();
  if(filters.rep!=='all')$('#aRep').value=filters.rep;
  if(filters.source!=='all')$('#aSource').value=filters.source;
  if(filters.type!=='all')$('#aType').value=filters.type;
  $('#aValue').placeholder='e.g. 12500';
  openDialog($('#addDialog'));$('#aName').focus();
});
$('#addForm').addEventListener('submit',e=>{
  e.preventDefault();clearAddErrors();
  const name=$('#aName').value.trim(),city=$('#aCity').value.trim(),raw=$('#aValue').value.trim(),value=Number(raw);
  const errors={};
  if(!name)errors.aName='Enter an example customer name.';
  if(!city)errors.aCity='Enter a city.';
  if(!raw||!Number.isFinite(value)||!Number.isInteger(value)||value<1||value>1000000)errors.aValue='Enter a whole-dollar amount from 1 to 1,000,000.';
  if(Object.keys(errors).length){
    Object.entries(errors).forEach(([id,msg])=>{$('#'+id+'Error').textContent=msg;$('#'+id).setAttribute('aria-invalid','true');});
    $('#'+Object.keys(errors)[0]).focus();return;
  }
  snapshot();
  const id='TG-'+(Math.max(...leads.map(l=>Number(l.id.slice(3))),1000)+1);
  const l={id,name,city,value,type:$('#aType').value,rep:$('#aRep').value,source:$('#aSource').value,stage:0,
    created:TODAY,closed:null,lastContact:TODAY,notes:$('#aNotes').value.trim(),loss:'',
    history:[{date:TODAY,text:'Example lead added in this demo.'}]};
  leads.unshift(l);expanded[0]=expanded[0]||4;
  const hidden=!matches(l);
  render();$('#addDialog').close();
  toast(name+' added to New lead.'+(hidden?' Current filters hide this lead; clear filters to see it.':''));
});

document.addEventListener('click',e=>{
  const target=e.target.closest('button,[data-close]');
  if(!target)return;
  const d=target.dataset;
  if(d.close){document.getElementById(d.close).close();return;}
  if(d.open){if($('#drawer').open){activeDrawer=d.open;renderDrawer();}else openLead(d.open);return;}
  if(d.next){const l=getLead(d.next);move(l.id,l.stage+1);return;}
  if(d.set!==undefined&&activeDrawer){move(activeDrawer,Number(d.set));return;}
  if(d.more!==undefined){expanded[d.more]=Infinity;render();return;}
  if(d.less!==undefined){expanded[d.less]=4;render();return;}
  if(d.listMore!==undefined){listLimit+=20;render();return;}
  if(d.display){display=d.display;render();return;}
  if(d.filterRep){filters.rep=filters.rep===d.filterRep?'all':d.filterRep;syncFilters();render();return;}
  if(d.filterSource){filters.source=filters.source===d.filterSource?'all':d.filterSource;syncFilters();render();return;}
  if(d.follow){selectedFollow=d.follow;renderFollowups(filtered());const el=$$('[data-follow]').find(x=>x.dataset.follow===d.follow);if(el)el.focus({preventScroll:true});return;}
  if(d.log){logFollow(d.log);}
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.dataset.move){move(t.dataset.move,Number(t.value));return;}
  if(t.id==='drawerRep'&&activeDrawer){
    const l=getLead(activeDrawer);if(!l||l.rep===t.value)return;
    snapshot();const before=l.rep;l.rep=t.value;
    l.history.push({date:TODAY,text:'Sales rep changed from '+before+' to '+l.rep+' (demo change).'});
    render();toast(l.name+' assigned to '+l.rep+'.');
  }
  if(t.id==='followTone'){followTone=t.value;$('#followMessage').textContent=messageFor(getLead(selectedFollow));}
});
document.addEventListener('submit',e=>{
  if(e.target.id!=='noteForm')return;
  e.preventDefault();
  const input=$('#newNote'),text=input.value.trim();
  if(!text){input.focus();input.setAttribute('aria-invalid','true');return;}
  const l=getLead(activeDrawer);if(!l)return;
  snapshot();l.history.push({date:TODAY,text:'Demo note: '+text});render();
  $('#newNote').focus();toast('Demo note saved.');
});

document.addEventListener('dragstart',e=>{
  const c=e.target.closest&&e.target.closest('.lead-card');if(!c)return;
  dragged=c.dataset.lead;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',dragged);
  c.classList.add('dragging');
});
document.addEventListener('dragover',e=>{
  const col=e.target.closest&&e.target.closest('.column');
  if(!col||!dragged)return;
  e.preventDefault();e.dataTransfer.dropEffect='move';
  $$('.column.drag-over').forEach(c=>{if(c!==col)c.classList.remove('drag-over');});
  col.classList.add('drag-over');
});
document.addEventListener('dragleave',e=>{
  const col=e.target.closest&&e.target.closest('.column');
  if(col&&!col.contains(e.relatedTarget))col.classList.remove('drag-over');
});
function clearDrag(){dragged=null;$$('.drag-over,.dragging').forEach(c=>c.classList.remove('drag-over','dragging'));}
document.addEventListener('drop',e=>{
  const col=e.target.closest&&e.target.closest('.column');
  if(!col||!dragged)return;
  e.preventDefault();const id=dragged;clearDrag();move(id,Number(col.dataset.stage));
});
document.addEventListener('dragend',clearDrag);

[['fRep','rep'],['fSource','source'],['fType','type'],['fDate','date'],['fFrom','from'],['fTo','to']].forEach(([id,k])=>{
  document.getElementById(id).addEventListener('change',e=>{
    filters[k]=e.target.value;listLimit=20;
    $('#customDates').hidden=filters.date!=='custom';validateDates();render();
  });
});
$('#fSearch').addEventListener('input',e=>{filters.search=e.target.value;listLimit=20;render();});
$('#clearFilters').addEventListener('click',()=>{filters=defaults();filters.date='all';listLimit=20;syncFilters();render();toast('Filters cleared. Showing all demo dates.');});
$('#undoBtn').addEventListener('click',()=>{
  if(!undo.length)return;leads=JSON.parse(undo.pop());render();toast('Last change undone.');
});
$('#resetDemo').addEventListener('click',()=>{
  snapshot();leads=seedData();filters=defaults();expanded={};listLimit=20;selectedFollow=null;followAll=false;followTone='friendly';
  $('#staleDays').value='5';syncFilters();render();toast('Original example data restored.');
});
$('#leaderSort').addEventListener('change',()=>renderLeaders(filtered()));
$('#staleDays').addEventListener('change',render);
$('#followMore').addEventListener('click',()=>{followAll=!followAll;renderFollowups(filtered());});

function setSim(){
  $('#simEstimates').value=simBase.estimates;$('#simClose').value=simBase.close;$('#simTicket').value=simBase.ticket;renderSim();
}
['simEstimates','simClose','simTicket'].forEach(id=>document.getElementById(id).addEventListener('input',renderSim));
$('#simReset').addEventListener('click',()=>{simBase={estimates:40,close:40,ticket:12000};setSim();});
$('#simUse').addEventListener('click',()=>{
  const s=stats(filtered());
  if(s.close===null||!s.won.length){toast('The current filters need at least one won job to load averages.');return;}
  simBase={estimates:40,close:Math.round(s.close*100),ticket:Math.min(50000,Math.max(1000,Math.round(s.avg/250)*250))};
  setSim();toast('Simulator loaded with filtered close rate and average ticket; estimates remain at 40 per month.');
});
let tooltipAnchor=null;
window.addEventListener('scroll',()=>{
  const tip=$('#tooltip');
  if(tip.hidden||!tooltipAnchor)return;
  const g=document.querySelector('.month[data-month="'+tooltipAnchor.index+'"]');
  if(!g){hideTip();return;}
  const r=g.getBoundingClientRect();
  if(r.bottom<0||r.top>window.innerHeight){hideTip();return;}
  showTip(g,tooltipAnchor.month);
},{passive:true,capture:true});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.month'))hideTip();});
let lastWidth=0,resizeTimer;
window.addEventListener('resize',()=>{
  clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{
    hideTip();const w=$('#chartWrap').clientWidth;
    if(w!==lastWidth){lastWidth=w;renderChart(filtered());}
  },100);
});

fillSelect('#fRep',REPS,'All sales reps');fillSelect('#fSource',SOURCES.map(s=>s.name),'All lead sources');fillSelect('#fType',TYPES.map(t=>t.name),'All job types');
fillSelect('#aRep',REPS);fillSelect('#aSource',SOURCES.map(s=>s.name));fillSelect('#aType',TYPES.map(t=>t.name));
syncFilters();render();renderSim();lastWidth=$('#chartWrap').clientWidth;
})();
