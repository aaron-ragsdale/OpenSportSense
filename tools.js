function matches(tool, query, filters) {
  const text = Object.values(tool).join(' ').toLowerCase().replace(/[^a-z0-9]/g,'');
  return query.toLowerCase().split(/\s+/).every(word=>text.includes(word.replace(/[^a-z0-9]/g,''))) &&
    Object.entries(filters).every(([key,value])=> !value || tool[key]===value);
}
for (const tool of tools) tool.access = tool.app ? 'Open app' : tool.source ? 'Project only' : 'Preview';

function card(t,mode) {
  const launch = mode==='play';
  const source = t.source && !launch ? '<a href="'+t.source+'">View source ↗</a>' : '';
  const app = t.app && mode!=='dev' ? '<a href="'+t.app+'">'+(launch?'Play now':(t.appLabel||'Open app'))+' ↗</a>' : '';
  const stage = t.stage ? '<strong class="hardware-stage">'+t.stage+'</strong>' : '';
  return '<article class="tile"><span class="label">'+t.label+'</span><h3>'+t.name+'</h3><p>'+t.description+'</p><div class="setup">'+stage+t.setup+'</div><div class="actions">'+app+source+(!app&&!source?'Project details forthcoming':'')+'</div></article>';
}
function renderCatalog(){
  const lesson=document.querySelector('#lesson-app');
  if(lesson) lesson.href=tools.find(t=>t.name==='ReactionTimeCV').app;
  document.querySelectorAll('[data-list]').forEach(renderGrid);
}
function renderGrid(grid){
  const mode=grid.dataset.list;
  const form=mode==='all' ? document.querySelector('#filters') : null;
  const list=tools.filter(t=>({all:true,featured:t.feature,play:t.play,dev:!!t.source,hardware:t.hardware})[mode]);
  if(mode==='hardware') list.sort((a,b)=>a.hardwareOrder-b.hardwareOrder);
  function display(items){grid.innerHTML=items.map(t=>card(t,mode)).join('');}
  if(form){
    const selects=[...form.querySelectorAll('select')];
    for(const field of selects) if(field.name!=='access'){
      for(const value of new Set(list.map(t=>t[field.name]))) field.add(new Option(value,value));
    }
    function update(){
      const query=form.querySelector('input').value;
      const selected=Object.fromEntries(selects.map(field=>[field.name,field.value]));
      const results=list.filter(t=>matches(t,query,selected));
      document.querySelector('#count').textContent=results.length ? results.length+' of '+list.length+' tools' : 'No matches. Try a different search or reset the filters.';
      display(results);
    }
    form.oninput=form.onchange=update;
    form.onreset=()=>requestAnimationFrame(update);
    form.onsubmit=event=>event.preventDefault();
    update();
  } else display(list);
  if(mode==='featured'){
    const back=document.querySelector('#back'), next=document.querySelector('#next');
    const move=direction=>grid.scrollBy({left:direction*(grid.firstElementChild.offsetWidth+20),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    back.onclick=()=>move(-1);
    next.onclick=()=>move(1);
    function sync(){
      back.disabled=grid.scrollLeft<2;
      next.disabled=grid.scrollLeft+grid.clientWidth>=grid.scrollWidth-2;
    }
    grid.onscroll=sync;
    window.addEventListener('resize',sync);
    sync();
  }
}
renderCatalog();
