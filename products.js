function client() { return supabaseClient(); }
function useLocal() { return !client(); }
function readLocal() { try { return JSON.parse(localStorage.getItem('LOCAL_PRODUCTS')||'[]'); } catch(e){ return []; } }
function writeLocal(list) { localStorage.setItem('LOCAL_PRODUCTS', JSON.stringify(list)); }

async function refresh() {
  const body = document.getElementById('products-body');
  body.innerHTML = '';
  if (useLocal()) {
    const data = readLocal();
    data.forEach(row => addRow(body, row));
    return;
  }
  const c = client();
  const { data } = await c.from('products').select('*').order('date', { ascending: false });
  (data||[]).forEach(row => addRow(body, row));
}

function addRow(body, row) {
  const tr = document.createElement('tr');
  tr.innerHTML = `<td>${row.name}</td><td>${row.quantity}</td><td>${row.total}</td><td>${row.date}</td><td><button class="btn danger" data-id="${row.id||row.localId}">Delete</button></td>`;
  body.appendChild(tr);
}

async function add() {
  const name = document.getElementById('prod-name').value.trim();
  const quantity = parseInt(document.getElementById('prod-qty').value, 10);
  const total = parseFloat(document.getElementById('prod-total').value);
  const date = document.getElementById('prod-date').value;
  if (!name || !quantity || !total || !date) return;
  if (useLocal()) {
    const list = readLocal();
    const item = { localId: Date.now(), name, quantity, total, date };
    list.push(item);
    writeLocal(list);
  } else {
    const c = client();
    await c.from('products').insert({ name, quantity, total, date });
  }
  document.getElementById('product-form').reset();
  await refresh();
}

async function onDelete(id) {
  if (useLocal()) {
    const list = readLocal().filter(x => String(x.localId) !== String(id));
    writeLocal(list);
  } else {
    const c = client();
    await c.from('products').delete().eq('id', id);
  }
  await refresh();
}

document.getElementById('add-product').addEventListener('click', add);
document.getElementById('refresh-products').addEventListener('click', refresh);
document.getElementById('products-body').addEventListener('click', (e) => {
  const t = e.target;
  if (t.tagName === 'BUTTON' && t.classList.contains('btn') && t.classList.contains('danger')) {
    const id = t.getAttribute('data-id');
    onDelete(id);
  }
});

refresh();
