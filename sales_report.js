function iso(d){ return d.toISOString().slice(0,10); }
function sum(rows){ return (rows||[]).reduce((a,b)=>a+Number(b.total||0),0); }
function fmt(n){ return '$'+Number(n).toFixed(2); }
function rangeDays(n){ const out=[]; const t=new Date(); for(let i=0;i<n;i++){ const d=new Date(t); d.setDate(t.getDate()-i); out.push(iso(d)); } return out; }

async function load(){
  const client = supabaseClient();
  const body = document.getElementById('sales-report-body');
  body.innerHTML='';
  const today = new Date();
  const todayISO = iso(today);
  const start = new Date(); start.setDate(today.getDate()-6);
  const startISO = iso(start);
  let rows;
  if (client) {
    const t = await client.from('sales').select('total,date').eq('date', todayISO);
    const w = await client.from('sales').select('total,date').gte('date', startISO).lte('date', todayISO);
    document.getElementById('sales-today').textContent = fmt(sum(t.data));
    document.getElementById('sales-week').textContent = fmt(sum(w.data));
    rows = w.data||[];
  } else {
    rows = sample();
    const weekRows = rows.filter(r=>r.date>=startISO && r.date<=todayISO);
    const todayRows = rows.filter(r=>r.date===todayISO);
    document.getElementById('sales-today').textContent = fmt(sum(todayRows));
    document.getElementById('sales-week').textContent = fmt(sum(weekRows));
    rows = weekRows;
  }
  const byDate = {};
  rows.forEach(r=>{ byDate[r.date]=(byDate[r.date]||0)+Number(r.total||0); });
  const days = rangeDays(7).reverse();
  days.forEach(d=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${d}</td><td>${fmt(byDate[d]||0)}</td>`;
    body.appendChild(tr);
  });
}

function sample(){
  const t = new Date();
  const mk = (off, total)=>({ date: iso(new Date(t.getFullYear(), t.getMonth(), t.getDate()-off)), total });
  return [mk(0, 289.96), mk(1, 169.98), mk(2, 89.99), mk(3, 149.95), mk(4, 19.98), mk(5, 98.0), mk(6, 59.97)];
}

load();
