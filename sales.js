async function loadSalesPage() {
  const client = supabaseClient();
  if (client) {
    // Highest selling products: use RPC if present, else compute client-side
    let best = null;
    try {
      const rpc = await client.rpc('top_selling_products');
      best = rpc.data;
    } catch (_) { best = null; }
    if (!best) {
      const { data: rows } = await client.from('sales').select('product_name, quantity');
      const map = {};
      (rows||[]).forEach(r => { map[r.product_name] = (map[r.product_name]||0) + (r.quantity||0); });
      best = Object.entries(map).map(([title, total_sold]) => ({ title, total_sold, total_quantity: total_sold }));
    }
    const topBody = document.getElementById('sales-top-body');
    topBody.innerHTML = '';
    (best||[]).forEach(r => {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${r.title}</td><td>${r.total_sold}</td><td>${r.total_quantity}</td>`;
      topBody.appendChild(tr);
    });

    const latestBody = document.getElementById('sales-latest-body');
    latestBody.innerHTML = '';
    const { data: latest } = await client.from('sales').select('product_name,date,total').order('date', { ascending: false }).limit(10);
    (latest||[]).forEach(r => {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${r.product_name}</td><td>${r.date}</td><td>$${Number(r.total).toFixed(2)}</td>`;
      latestBody.appendChild(tr);
    });

    const list = document.getElementById('sales-recent-products');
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
    return;
  }

  // Fallback sample data for hardware shop
  const best = [
    { title: 'Cordless Drill', total_sold: 34, total_quantity: 34 },
    { title: 'Hammer', total_sold: 27, total_quantity: 27 },
    { title: 'Angle Grinder', total_sold: 18, total_quantity: 18 }
  ];
  const latest = [
    { product_name: 'Circular Saw', date: '2025-12-05', total: 189.99 },
    { product_name: 'Screwdriver Set', date: '2025-12-05', total: 29.99 },
    { product_name: 'Measuring Tape', date: '2025-12-04', total: 9.99 }
  ];
  const added = [
    { name: 'Pipe Wrench', price: 24.5, category: 'Plumbing' },
    { name: 'Safety Goggles', price: 12.0, category: 'Safety' }
  ];
  const topBody = document.getElementById('sales-top-body');
  best.forEach(r => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${r.title}</td><td>${r.total_sold}</td><td>${r.total_quantity}</td>`;
    topBody.appendChild(tr);
  });
  const latestBody = document.getElementById('sales-latest-body');
  latest.forEach(r => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${r.product_name}</td><td>${r.date}</td><td>$${Number(r.total).toFixed(2)}</td>`;
    latestBody.appendChild(tr);
  });
  const list = document.getElementById('sales-recent-products');
  added.forEach(p => {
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
}

loadSalesPage();
