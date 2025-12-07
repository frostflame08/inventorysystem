let stream;
function saveConfig() {
  const url = document.getElementById('supabase-url').value.trim();
  const key = document.getElementById('supabase-key').value.trim();
  localStorage.setItem('SUPABASE_URL', url);
  localStorage.setItem('SUPABASE_ANON_KEY', key);
}
function loadConfig() {
  document.getElementById('supabase-url').value = localStorage.getItem('SUPABASE_URL') || '';
  document.getElementById('supabase-key').value = localStorage.getItem('SUPABASE_ANON_KEY') || '';
}
function clearConfig() {
  localStorage.removeItem('SUPABASE_URL');
  localStorage.removeItem('SUPABASE_ANON_KEY');
  loadConfig();
}
async function openCamera() {
  stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
  const video = document.getElementById('video');
  video.srcObject = stream;
}
function stopCamera() {
  if (!stream) return;
  stream.getTracks().forEach(t => t.stop());
  stream = null;
}
function captureFrame() {
  const video = document.getElementById('video');
  const canvas = document.getElementById('canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  ctx.drawImage(video, 0, 0);
}
document.getElementById('save-supabase').addEventListener('click', (e) => { e.preventDefault(); saveConfig(); });
document.getElementById('clear-supabase').addEventListener('click', (e) => { e.preventDefault(); clearConfig(); });
document.getElementById('open-camera').addEventListener('click', (e) => { e.preventDefault(); openCamera(); });
document.getElementById('open-scanner').addEventListener('click', (e) => { e.preventDefault(); openCamera(); captureFrame(); });
document.getElementById('stop-camera').addEventListener('click', (e) => { e.preventDefault(); stopCamera(); });
loadConfig();
