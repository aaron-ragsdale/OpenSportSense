function matches(tool, query, filters) {
  const text = Object.values(tool).join(' ').toLowerCase().replace(/[^a-z0-9]/g,'');
  return query.toLowerCase().split(/\s+/).every(word=>text.includes(word.replace(/[^a-z0-9]/g,''))) &&
    Object.entries(filters).every(([key,value])=>!value || (key==='category' ? tool.categories.includes(value) : tool[key]===value));
}
for (const tool of tools) tool.access = tool.app ? 'Open app' : tool.source ? 'Project only' : 'Preview';

function projectMedia(t) {
  const figure=document.createElement('figure');
  figure.className='project-media';
  const img=document.createElement('img');
  const caption=document.createElement('figcaption');
  img.loading='lazy';
  img.decoding='async';
  let photo=Boolean(t.photo);
  function showPreview(){
    photo=false;
    img.src=t.preview;
    img.alt=t.previewAlt;
    caption.textContent=t.previewLabel;
  }
  img.addEventListener('error',()=>{
    if(photo){showPreview();return;}
    img.hidden=true;
    caption.textContent='Design preview unavailable';
  });
  if(photo){
    img.src=t.photo;
    img.alt=t.photoAlt||('Assembled '+(t.displayName||t.name));
    caption.textContent='Assembled prototype';
  } else showPreview();
  figure.append(img,caption);
  return figure;
}
function card(t,mode) {
  const launch = mode==='play';
  const projectDetail = mode==='hardware';
  const projectPreview = mode==='hardware-preview';
  const projectResources = mode==='hardware-resources';
  const detailLink = t.hardware ? '<a href="hardware.html#'+t.id+'">Project details →</a>' : '';
  const source = t.source && !launch && !projectPreview ? '<a href="'+t.source+'">View source ↗</a>' : '';
  const app = t.app && mode!=='dev' && !projectPreview && !projectResources ? '<a href="'+t.app+'">'+(launch?'Play now':(t.appLabel||'Open app'))+' ↗</a>' : '';
  const stage = t.stage ? '<strong class="hardware-stage">'+t.stage+'</strong>' : '';
  const title = projectDetail || projectPreview || projectResources ? (t.displayName||t.name) : t.name;
  const article=document.createElement('article');
  article.className='tile'+(projectDetail?' project-card':projectPreview?' project-preview':'');
  if(projectDetail) article.id=t.id;
  if(projectDetail || projectPreview) article.append(projectMedia(t));
  const body=document.createElement('div');
  body.className='tile-content';
  body.innerHTML=(projectDetail||projectPreview||projectResources?'':'<span class="label">'+t.label+'</span>')+
    '<h3>'+title+'</h3><p>'+t.description+'</p><div class="setup">'+stage+
    (projectPreview?'':t.setup)+'</div><div class="actions">'+(projectPreview?detailLink:app+source+
    (projectResources?detailLink:'')+(!app&&!source?'Project details forthcoming':''))+'</div>';
  if((projectDetail || projectResources) && t.resources?.length){
    const resources=document.createElement('div');
    resources.className='project-resources';
    for(const resource of t.resources){
      const link=document.createElement('a');
      link.href=resource.url;
      link.textContent=resource.label+' ↗';
      resources.append(link);
    }
    body.append(resources);
  }
  article.append(body);
  return article;
}
function renderCatalog(){
  const lesson=document.querySelector('#lesson-app');
  if(lesson) lesson.href=tools.find(t=>t.name==='ReactionTimeCV').app;
  document.querySelectorAll('[data-list]').forEach(renderGrid);
}
function renderGrid(grid){
  const mode=grid.dataset.list;
  const form=mode==='all' ? document.querySelector('#filters') : null;
  const hardwareMode=['hardware','hardware-preview','hardware-resources'].includes(mode);
  const list=tools.filter(t=>hardwareMode?t.hardware:({all:true,featured:t.feature,play:t.play,dev:!!t.source&&!t.hardware})[mode]);
  if(hardwareMode) list.sort((a,b)=>a.hardwareOrder-b.hardwareOrder);
  function display(items){grid.replaceChildren(...items.map(t=>card(t,mode)));}
  if(form){
    const selects=[...form.querySelectorAll('select')];
    for(const field of selects) if(!['access','category'].includes(field.name)){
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
