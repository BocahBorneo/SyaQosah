/* Klien REST ke Google Apps Script.
   POST WAJIB text/plain agar browser tidak mengirim preflight CORS (yang ditolak GAS). */
const API_TIMEOUT = 45000;
async function kirim(url, opt) {
  if (!GAS_URL || /ISI_/.test(GAS_URL)) throw new Error('Alamat server belum diisi. Edit js/config.js dan isi GAS_URL.');
  const c = new AbortController(), t = setTimeout(() => c.abort(), API_TIMEOUT);
  try {
    const r = await fetch(url, { ...opt, signal: c.signal }), tx = await r.text();
    try { return JSON.parse(tx); }
    catch (e) { throw new Error('Server tidak mengembalikan JSON. Pastikan deployment Web App: Execute as Me, akses Anyone, dan sudah versi terbaru.'); }
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('Server terlalu lama merespons. Coba lagi.');
    if (e instanceof TypeError) throw new Error('Gagal terhubung ke server. Periksa koneksi internet.');
    throw e;
  } finally { clearTimeout(t); }
}
const api = async (action, ...args) => {
  const t0 = performance.now();
  const j = await kirim(GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action, args }) });
  if (j && j.ms !== undefined && j.st) console.debug('[api] ' + action + ' — ' + Math.round(performance.now() - t0) + ' ms total, ' + j.ms + ' ms server | sheet dibaca ' + j.st.r + ', ditulis ' + j.st.w + ', cache ' + j.st.c);
  if (!j || !j.success) throw new Error((j && j.message) || 'Permintaan gagal.');
  return j.data;
};
const apiGet = async (action, p) => {
  const j = await kirim(GAS_URL + '?action=' + encodeURIComponent(action) + Object.keys(p || {}).map(k => '&' + k + '=' + encodeURIComponent(p[k])).join(''));
  if (!j || !j.success) throw new Error((j && j.message) || 'Permintaan gagal.');
  return j.data;
};
