const extensionAPI = globalThis.browser || globalThis.chrome;
const $ = id => document.getElementById(id);
const uid = () => crypto.randomUUID();
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl = s => { try { const u = new URL(s); return ['https:','http:'].includes(u.protocol) ? u.href : ''; } catch { return ''; } };
let db, state, view = 'all', editing = null, deleting = null, toastTimer;
const initial = () => ({
  version: 1,
  collections: [{id:'reading',name:'Reading list'},{id:'tools',name:'Tools'},{id:'ideas',name:'Ideas'}],
  bookmarks: [
    {id:uid(),url:'https://developer.mozilla.org/en-US/',title:'MDN Web Docs',collection:'tools',tags:['development','reference'],notes:'A comprehensive reference for web technologies.',favorite:true,created:Date.now()-1000},
    {id:uid(),url:'https://www.nngroup.com/articles/',title:'Nielsen Norman Group Articles',collection:'reading',tags:['design','research'],notes:'Practical articles on user experience research and design.',favorite:false,created:Date.now()-86400000},
    {id:uid(),url:'https://www.gutenberg.org/',title:'Project Gutenberg',collection:'reading',tags:['books','reading'],notes:'Explore the public domain ebook library.',favorite:false,created:Date.now()-172800000}
  ]
});
function openDB() {
  return new Promise((resolve,reject) => {
    const r = indexedDB.open('leafmark',1);
    r.onupgradeneeded = () => r.result.createObjectStore('data');
    r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error);
  });
}
function read() {
  return new Promise((resolve,reject) => {
    const r=db.transaction('data').objectStore('data').get('library');
    r.onsuccess=()=>resolve(r.result); r.onerror=()=>reject(r.error);
  });
}
function persist() {
  return new Promise((resolve,reject) => {
    const t=db.transaction('data','readwrite');
    t.objectStore('data').put(state,'library');
    t.oncomplete=resolve; t.onerror=()=>reject(t.error); t.onabort=()=>reject(t.error);
  });
}
function toast(message) {
  $('toast').textContent=message; $('toast').classList.add('show');
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>$('toast').classList.remove('show'),3000);
}
async function commit(message) {
  try { await persist(); render(); if(message) toast(message); }
  catch(e) { state=await read(); render(); toast('Could not save local data.'); }
}
function navButton(id,label,icon,count) {
  return `<button class="navitem ${view===id?'active':''}" data-view="${esc(id)}"><span class="navicon">${icon}</span>${esc(label)}<span class="navcount">${count}</span></button>`;
}
function render() {
  const b=state.bookmarks, cols=state.collections;
  $('nav').innerHTML=navButton('all','All bookmarks','▤',b.length)+navButton('fav','Favorites','★',b.filter(x=>x.favorite).length)+navButton('untagged','Untagged','◇',b.filter(x=>!x.tags.length).length);
  $('collections').innerHTML=cols.map(c=>navButton('col:'+c.id,c.name,'▱',b.filter(x=>x.collection===c.id).length)).join('');
  const heading=view==='all'?'All bookmarks':view==='fav'?'Favorites':view==='untagged'?'Untagged':cols.find(c=>'col:'+c.id===view)?.name || 'All bookmarks';
  $('title').textContent=heading; $('crumb').textContent=heading;
  $('subtitle').textContent=view==='all'?'Your saved links, notes, and ideas in one place.':'Browse your saved links in this view.';
  const tagCount=new Set(b.flatMap(x=>x.tags.map(t=>t.toLowerCase()))).size;
  $('stats').innerHTML=[['▤',b.length,'Bookmarks'],['▱',cols.length,'Collections'],['◇',tagCount,'Unique tags']].map(([i,n,l])=>`<div class="stat"><div class="stat-icon">${i}</div><div><strong>${n}</strong><span>${l}</span></div></div>`).join('');
  const q=$('search').value.trim().toLowerCase();
  let list=b.filter(x=>(view==='all'||view==='fav'&&x.favorite||view==='untagged'&&!x.tags.length||view==='col:'+x.collection)&&[x.title,x.url,x.description,x.notes,...x.tags].join(' ').toLowerCase().includes(q));
  const sort=$('sort').value;
  list.sort((a,b)=>sort==='az'?a.title.localeCompare(b.title):sort==='old'?a.created-b.created:b.created-a.created);
  $('count').textContent=`${list.length} ${list.length===1?'item':'items'}`;
  $('cards').innerHTML=list.length?list.map(x=>{
    const host=new URL(x.url).hostname.replace(/^www\./,'');
    const col=cols.find(c=>c.id===x.collection)?.name || 'Unsorted';
    return `<article class="card"><div class="card-top"><div class="favicon">${esc(host[0].toUpperCase())}</div><span class="domain">${esc(host)}</span><div class="card-tools">
      <button class="iconbtn ${x.favorite?'starred':''}" data-action="star" data-id="${esc(x.id)}" title="Toggle favorite">${x.favorite?'★':'☆'}</button>
      <button class="iconbtn" data-action="edit" data-id="${esc(x.id)}" title="Edit bookmark">✎</button>
      <button class="iconbtn" data-action="delete" data-id="${esc(x.id)}" title="Delete bookmark">×</button></div></div>
      <h3><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.title)} ↗</a></h3>
      ${x.description?`<p class="note">${esc(x.description)}</p>`:''}
      ${x.notes?`<p class="note">${esc(x.notes)}</p>`:''}
      <div class="tags">${x.tags.map(t=>`<span class="tag"># ${esc(t)}</span>`).join('')}</div>
      <div class="card-foot"><span>▱ ${esc(col)}</span><span>${new Date(x.created).toLocaleDateString()}</span></div></article>`;
  }).join(''):'<div class="empty">No bookmarks here yet. Add a bookmark or try another search.</div>';
}
function showEditor(item=null, capture=null) {
  editing=item?.id || null;
  $('editorTitle').textContent=item?'Edit bookmark':'Add bookmark';
  $('url').value=item?.url || capture?.url || '';
  $('name').value=item?.title || capture?.title || '';
  $('notes').value=item?.notes || ''; $('tags').value=(item?.tags || []).join(', ');
  $('description').value=item?.description || '';
  $('favorite').checked=!!item?.favorite;
  $('collection').innerHTML='<option value="">Unsorted</option>'+state.collections.map(c=>`<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('');
  $('collection').value=item?.collection || (view.startsWith('col:')?view.slice(4):'');
  $('editor').showModal();
}
$('editForm').addEventListener('submit',async e=>{
  e.preventDefault(); const url=safeUrl($('url').value.trim());
  if(!url){toast('Enter an HTTP or HTTPS URL.');return;}
  const title=$('name').value.trim(); if(!title){toast('Enter a title.');return;}
  const old=state.bookmarks.find(x=>x.id===editing);
  const item={id:old?.id || uid(),url,title,collection:$('collection').value,tags:[...new Set($('tags').value.split(',').map(t=>t.trim()).filter(Boolean))],description:$('description').value.trim(),notes:$('notes').value.trim(),favorite:$('favorite').checked,created:old?.created || Date.now()};
  if(old) Object.assign(old,item); else state.bookmarks.push(item);
  $('editor').close(); await commit('Bookmark saved.');
});
$('addBtn').onclick=()=>showEditor();
$('addCollection').onclick=()=>{$('collectionForm').reset();$('collectionDialog').showModal();};
$('mobileCollection').onclick=()=>$('addCollection').click();
$('collectionForm').onsubmit=async e=>{
  e.preventDefault(); const name=$('collectionName').value.trim(); if(!name)return;
  if(state.collections.some(c=>c.name.toLowerCase()===name.toLowerCase())){toast('Collection already exists.');return;}
  const id=uid();state.collections.push({id,name});view='col:'+id;$('collectionDialog').close();await commit('Collection created.');
};
document.addEventListener('click',async e=>{
  const close=e.target.closest('[data-close]'); if(close){$(close.dataset.close).close();return;}
  const nav=e.target.closest('[data-view]'); if(nav){view=nav.dataset.view;$('search').value='';render();return;}
  const btn=e.target.closest('[data-action]');if(!btn)return;
  const item=state.bookmarks.find(x=>x.id===btn.dataset.id);if(!item)return;
  if(btn.dataset.action==='star'){item.favorite=!item.favorite;await commit('Favorite updated.');}
  if(btn.dataset.action==='edit')showEditor(item);
  if(btn.dataset.action==='delete'){deleting=item.id;$('deleteDialog').showModal();}
});
$('confirmDelete').onclick=async()=>{state.bookmarks=state.bookmarks.filter(x=>x.id!==deleting);$('deleteDialog').close();await commit('Bookmark deleted.');};
$('search').oninput=render; $('sort').onchange=render;
document.addEventListener('keydown',e=>{if(e.key==='/'&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)&&!document.querySelector('dialog[open]')){e.preventDefault();$('search').focus();}});
$('dataBtn').onclick=()=>$('dataDialog').showModal();
$('exportBtn').onclick=()=>{
  const url=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='leafmark-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
$('importBtn').onclick=()=>$('file').click();
$('file').onchange=async()=>{
  try {
    const file=$('file').files[0];if(!file)return;
    const data=JSON.parse(await file.text());
    if(data.version!==1||!Array.isArray(data.bookmarks)||!Array.isArray(data.collections))throw Error();
    const map=new Map();
    for(const c of data.collections){
      if(typeof c.id!=='string'||typeof c.name!=='string'||!c.name.trim())throw Error();
      let dest=state.collections.find(v=>v.name.toLowerCase()===c.name.trim().toLowerCase());
      if(!dest){dest={id:uid(),name:c.name.trim()};state.collections.push(dest);}
      map.set(c.id,dest.id);
    }
    let n=0;
    for(const x of data.bookmarks){
      if(!x||!safeUrl(x.url)||typeof x.title!=='string'||!x.title.trim()||!Array.isArray(x.tags))continue;
      const url=safeUrl(x.url);
      if(state.bookmarks.some(b=>b.url===url))continue;
      state.bookmarks.push({id:uid(),url,title:x.title,collection:map.get(x.collection)||'',tags:x.tags.filter(t=>typeof t==='string').map(t=>t.trim()).filter(Boolean),description:typeof x.description==='string'?x.description:'',notes:typeof x.notes==='string'?x.notes:'',favorite:!!x.favorite,created:Number.isFinite(x.created)&&x.created>0&&x.created<8640000000000000?x.created:Date.now()});n++;
    }
    $('dataDialog').close();await commit(`Imported ${n} bookmarks.`);
  }catch{state=await read();render();toast('Invalid backup file.');}
  finally{$('file').value='';}
};
(async()=>{
  try{
    db=await openDB();state=await read();
    if(!state){state=initial();await persist();}
    render();
    if(new URLSearchParams(location.search).has('capture') && extensionAPI?.runtime?.id){
      const result=await extensionAPI.storage.local.get('pendingCapture');
      if(result.pendingCapture){showEditor(null,result.pendingCapture);await extensionAPI.storage.local.remove('pendingCapture');}
      history.replaceState(null,'',location.pathname);
    }
    window.addEventListener('focus',async()=>{const latest=await read();if(latest){state=latest;render();}});
  }catch{ $('cards').innerHTML='<div class="empty">Local storage could not be opened. Serve this folder from a local web server and try again.</div>'; }
})();
