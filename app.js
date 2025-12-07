async function loadFromSupabase() {
  const client = supabaseClient();
  if (!client) return false;
  const u = await getCount('users');
  const c = await getCount('categories');
  const p = await getCount('products');
  const s = await getCount('sales');
  if (u != null) document.getElementById('stat-users').textContent = u;
  if (c != null) document.getElementById('stat-categories').textContent = c;
  if (p != null) document.getElementById('stat-products').textContent = p;
  if (s != null) document.getElementById('stat-sales').textContent = s;
  const highestBody = document.getElementById('highest-selling-body');
  highestBody.innerHTML = '';
  const { data: best } = await client.rpc('top_selling_products');
  (best||[]).forEach(r => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${r.title}</td><td>${r.total_sold}</td><td>${r.total_quantity}</td>`;
    highestBody.appendChild(tr);
  });
  const latestBody = document.getElementById('latest-sales-body');
  latestBody.innerHTML = '';
  const { data: latest } = await client.from('sales').select('product_name,date,total').order('date', { ascending: false }).limit(3);
  (latest||[]).forEach(r => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${r.product_name}</td><td>${r.date}</td><td>$${Number(r.total).toFixed(2)}</td>`;
    latestBody.appendChild(tr);
  });
  const list = document.getElementById('recently-added-list');
  list.innerHTML = '';
  const { data: added } = await client.from('products').select('name,price,category').order('created_at', { ascending: false }).limit(5);
  (added||[]).forEach(p => {
    const li = document.createElement('li');
    const price = document.createElement('span');
    const cat = document.createElement('span');
    price.className = 'badge price';
    cat.className = 'badge category';
    price.textContent = `$${p.price}`;
    cat.textContent = p.category || '';
    li.textContent = p.name;
    li.appendChild(price);
    li.appendChild(cat);
    list.appendChild(li);
  });
  const dailyBody = document.getElementById('daily-sales-body');
  dailyBody.innerHTML = '';
  const { data: ds } = await client.from('sales').select('product_name,quantity,total,date').order('date', { ascending: false }).limit(20);
  (ds||[]).forEach((r, i) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${i + 1}</td><td>${r.product_name}</td><td>${r.quantity}</td><td>${r.total}</td><td>${r.date}</td>`;
    dailyBody.appendChild(tr);
  });
  return true;
}

function loadSample() {
  const users = Array.from({ length: 5 }).map((_, i) => ({ id: i + 1 }));
  const categories = ['Power Tools','Hand Tools','Fasteners','Electrical','Plumbing','Safety','Measure','Misc'];
  const products = [
    { id: 1, name: 'Cordless Drill', category: 'Power Tools', price: 149.99 },
    { id: 2, name: 'Hammer', category: 'Hand Tools', price: 19.99 },
    { id: 3, name: 'Screwdriver Set', category: 'Hand Tools', price: 29.99 },
    { id: 4, name: 'Angle Grinder', category: 'Power Tools', price: 89.99 }
  ];
  while (products.length < 16) products.push({ id: products.length + 1, name: 'Hardware Item ' + (products.length + 1), category: 'Misc', price: 9.99 });
  const latestSales = [
    { product: 'Circular Saw', date: '2025-12-05', total: 189.99 },
    { product: 'Screwdriver Set', date: '2025-12-05', total: 29.99 },
    { product: 'Measuring Tape', date: '2025-12-04', total: 9.99 }
  ];
  const highestSelling = [
    { title: 'Cordless Drill', sold: 34, quantity: 34 },
    { title: 'Hammer', sold: 27, quantity: 27 },
    { title: 'Angle Grinder', sold: 18, quantity: 18 }
  ];
  const recentlyAdded = [
    { name: 'Pipe Wrench', price: 24.5, category: 'Plumbing' },
    { name: 'Safety Goggles', price: 12.0, category: 'Safety' }
  ];
  const dailySales = [
    { product: 'Cordless Drill', qty: 2, total: 299.98, date: '2025-12-05' },
    { product: 'Hammer', qty: 3, total: 59.97, date: '2025-12-05' },
    { product: 'Angle Grinder', qty: 1, total: 89.99, date: '2025-12-04' },
    { product: 'Screwdriver Set', qty: 5, total: 149.95, date: '2025-12-04' },
    { product: 'Measuring Tape', qty: 2, total: 19.98, date: '2025-12-04' },
    { product: 'Pipe Wrench', qty: 4, total: 98.0, date: '2025-12-03' }
  ];
  document.getElementById('stat-users').textContent = users.length;
  document.getElementById('stat-categories').textContent = categories.length;
  document.getElementById('stat-products').textContent = products.length;
  document.getElementById('stat-sales').textContent = latestSales.length;
  const highestBody = document.getElementById('highest-selling-body');
  highestSelling.forEach(r => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${r.title}</td><td>${r.sold}</td><td>${r.quantity}</td>`;
    highestBody.appendChild(tr);
  });
  const latestBody = document.getElementById('latest-sales-body');
  latestSales.forEach(r => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${r.product}</td><td>${r.date}</td><td>$${r.total.toFixed(2)}</td>`;
    latestBody.appendChild(tr);
  });
  const list = document.getElementById('recently-added-list');
  recentlyAdded.forEach(p => {
    const li = document.createElement('li');
    const price = document.createElement('span');
    const cat = document.createElement('span');
    price.className = 'badge price';
    cat.className = 'badge category';
    price.textContent = `$${p.price}`;
    cat.textContent = p.category;
    li.textContent = p.name;
    li.appendChild(price);
    li.appendChild(cat);
    list.appendChild(li);
  });
  const dailyBody = document.getElementById('daily-sales-body');
  dailySales.forEach((r, i) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${i + 1}</td><td>${r.product}</td><td>${r.qty}</td><td>${r.total}</td><td>${r.date}</td>`;
    dailyBody.appendChild(tr);
  });
}

loadFromSupabase().then(success => { if (!success) loadSample(); });
