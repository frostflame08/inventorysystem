function iso(d){ return d.toISOString().slice(0,10); }
function rangeDays(n){ const out=[]; const t=new Date(); for(let i=0;i<n;i++){ const d=new Date(t); d.setDate(t.getDate()-i); out.push(iso(d)); } return out; }
function sample(){
  const t = new Date();
  const mk = (off, total)=>({ date: iso(new Date(t.getFullYear(), t.getMonth(), t.getDate()-off)), total });
  return [mk(0, 289.96), mk(1, 169.98), mk(2, 89.99), mk(3, 149.95), mk(4, 19.98), mk(5, 98.0), mk(6, 59.97)];
}
async function getRows(){
  const client = supabaseClient();
  const today = new Date();
  const start = new Date(); start.setDate(today.getDate()-6);
  const todayISO = iso(today);
  const startISO = iso(start);
  if (client) {
    const { data } = await client.from('sales').select('total,date').gte('date', startISO).lte('date', todayISO);
    return data||[];
  }
  return sample();
}
function draw(canvas, days, totals){
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio||1;
  const w = canvas.clientWidth;
  const h = 320;
  canvas.width = w*dpr;
  canvas.height = h*dpr;
  ctx.scale(dpr,dpr);
  ctx.clearRect(0,0,w,h);
  const max = Math.max(...totals, 1);
  const padding = 40;
  const chartW = w - padding*2;
  const chartH = h - padding*2;
  const barCount = days.length;
  const gap = chartW*0.04;
  const barW = (chartW - gap*(barCount-1))/barCount;
  ctx.fillStyle = '#111827';
  ctx.globalAlpha = 0.08;
  for(let i=0;i<=4;i++){
    const y = padding + chartH*(i/4);
    ctx.fillRect(padding, y, chartW, 1);
  }
  ctx.globalAlpha = 1;
  totals.forEach((val, i)=>{
    const x = padding + i*(barW+gap);
    const hVal = Math.round((val/max)*chartH);
    const y = padding + chartH - hVal;
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(x, y, barW, hVal);
    ctx.fillStyle = '#6b7280';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(days[i].slice(5), x+barW/2, h-12);
    ctx.fillStyle = '#111827';
    ctx.font = '11px sans-serif';
    ctx.fillText('$'+Number(val).toFixed(0), x+barW/2, y-6);
  });
}
async function render(){
  const canvas = document.getElementById('sales-chart');
  const days = rangeDays(7).reverse();
  const rows = await getRows();
  const byDate = {};
  rows.forEach(r=>{ byDate[r.date]=(byDate[r.date]||0)+Number(r.total||0); });
  const totals = days.map(d=>byDate[d]||0);
  draw(canvas, days, totals);
}
window.addEventListener('resize', render);
render();
