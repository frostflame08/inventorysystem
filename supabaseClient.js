let __supabaseClient = null;
function getSupabaseConfig() {
  const url = localStorage.getItem('SUPABASE_URL');
  const key = localStorage.getItem('SUPABASE_ANON_KEY');
  if (!url || !key) return null;
  return { url, key };
}
function supabaseClient() {
  if (__supabaseClient) return __supabaseClient;
  const cfg = getSupabaseConfig();
  if (!cfg || !window.supabase) return null;
  __supabaseClient = window.supabase.createClient(cfg.url, cfg.key);
  return __supabaseClient;
}
async function getCount(table) {
  const client = supabaseClient();
  if (!client) return null;
  const { count, error } = await client.from(table).select('*', { count: 'exact', head: true });
  if (error) return null;
  return count ?? 0;
}
