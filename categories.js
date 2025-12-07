function cClient(){ return supabaseClient(); }
function cUseLocal(){ return !cClient(); }
function cRead(){ try { return JSON.parse(localStorage.getItem('LOCAL_CATEGORIES')||'[]'); } catch(e){ return []; } }
function cWrite(list){ localStorage.setItem('LOCAL_CATEGORIES', JSON.stringify(list)); }

async function cRefresh(){
  const body = document.getElementById('categories-body');
  body.innerHTML = '';
  if (cUseLocal()) {
    cRead().forEach(row => cRow(body, row));
    return;
  }
  const c = cClient();
  const { data } = await c.from('categories').select('*').order('name');
  (data||[]).forEach(row => cRow(body, row));
}
function cRow(body, row){
  const tr = document.createElement('tr');
  tr.innerHTML = `<td>${row.name}</td><td><button class="btn danger" data-id="${row.id||row.localId}">Delete</button></td>`;
  body.appendChild(tr);
}
async function cAdd(){
  const name = document.getElementById('cat-name').value.trim();
  if (!name) return;
  if (cUseLocal()) {
    const list = cRead();
    list.push({ localId: Date.now(), name });
    cWrite(list);
  } else {
    const c = cClient();
    await c.from('categories').insert({ name });
  }
  document.getElementById('category-form').reset();
  await cRefresh();
}
async function cDelete(id){
  if (cUseLocal()) {
    cWrite(cRead().filter(x => String(x.localId) !== String(id)));
  } else {
    const c = cClient();
    await c.from('categories').delete().eq('id', id);
  }
  await cRefresh();
}
document.getElementById('add-category').addEventListener('click', (e)=>{ e.preventDefault(); cAdd(); });
document.getElementById('categories-body').addEventListener('click', (e)=>{
  const t = e.target;
  if (t.tagName==='BUTTON' && t.classList.contains('danger')) {
    cDelete(t.getAttribute('data-id'));
  }
});
cRefresh();
