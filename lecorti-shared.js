// ============================================
// LE CORTI — modulo condiviso
// Funzioni/costanti usate da più pagine del gestionale.
// Cambiare qui aggiorna automaticamente tutte le pagine che lo includono
// con <script src="lecorti-shared.js"></script> PRIMA del proprio <script>.
//
// Script "normale" (non ES module) di proposito: le pagine usano onclick="..."
// inline nell'HTML, che richiedono funzioni globali — un modulo ES le renderebbe
// non raggiungibili senza attaccarle a window manualmente.
// ============================================

const SUPABASE_URL = 'https://wfvqgxkxmgcxchcsljzh.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndmdnFneGt4bWdjeGNoY3NsanpoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAzMTE1NTAsImV4cCI6MjA5NTg4NzU1MH0.hIhbdVFeCTDJ9bBBqetef87VTCtocMflYUQ_7kvxJF8';
const SB_H = { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}`, 'Content-Type': 'application/json', 'Prefer': 'return=representation' };

// Formattazione numeri in stile italiano (1.234,5)
function fmt(n, dec = 0) {
  if (n == null || isNaN(n)) return '—';
  return Number(n).toLocaleString('it-IT', { minimumFractionDigits: dec, maximumFractionDigits: dec });
}

// Escape di testo libero (note) prima di metterlo nell'HTML
function escHtml(s) {
  return String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}

// Formattazione data da 'YYYY-MM-DD' a 'GG/MM/AAAA'
function fmtDate(d) {
  if (!d) return '—';
  const [y, m, g] = d.split('-');
  return `${g}/${m}/${y}`;
}

// Formattazione data estesa da 'YYYY-MM-DD' a 'G mese AAAA'
function fmtDateFull(d) {
  if (!d) return '—';
  const [y, m, g] = d.split('-');
  const mesi = ['', 'gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];
  return `${parseInt(g)} ${mesi[parseInt(m)]} ${y}`;
}

// Query GET verso Supabase REST — restituisce sempre un array di righe.
// Supabase restituisce al massimo 1000 righe per richiesta: qui si leggono a
// pagine (limit/offset) finché arrivano tutte, così i totali non vengono
// troncati in silenzio. In caso di errore mostra un avviso e restituisce le
// righe lette fino a quel momento (array vuoto se nessuna).
const SB_PAGINA = 1000;
async function sb(table, query = '') {
  const base = `${SUPABASE_URL}/rest/v1/${table}${query}`;
  const sep = query.includes('?') ? '&' : '?';
  const paginabile = !/[?&](limit|offset)=/.test(query);
  let righe = [];
  for (let offset = 0; ; offset += SB_PAGINA) {
    const url = paginabile ? `${base}${sep}limit=${SB_PAGINA}&offset=${offset}` : base;
    let r, dati;
    try {
      r = await fetch(url, { headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` } });
      dati = await r.json();
    } catch (e) {
      sbErrore(table, e.message);
      return righe;
    }
    if (!r.ok || !Array.isArray(dati)) {
      sbErrore(table, (dati && (dati.message || dati.error)) || `HTTP ${r.status}`);
      return righe;
    }
    righe = righe.concat(dati);
    if (!paginabile || dati.length < SB_PAGINA) return righe;
  }
}
function sbErrore(table, msg) {
  console.error(`Lettura ${table} fallita:`, msg);
  // 16/12/2026: le pagine con la copia dei dati sul telefono guardano quali letture sono fallite (rete assente)
  // e, mentre mostrano la copia, non vogliono l'avviso rosso per ogni tabella
  (window._sbErroriTab = window._sbErroriTab || []).push(table);
  if (window._sbSilenzioso) return;
  showToast(`⚠ Errore caricamento dati (${table}): ${msg}. I dati mostrati potrebbero essere incompleti — ricarica la pagina.`, false);
}

// Apre un documento (DDT/liquidazione/referto/fattura) collegato a un record.
// Legge storage_path e apre il file da Supabase Storage; fallback su decodifica
// bytea per eventuali documenti vecchi non ancora migrati a Storage.
// Toast di conferma/errore — usa un elemento #toast presente nella pagina
// Se la pagina non ha un #toast lo crea al volo (in basso, sopra al contenuto).
function showToast(msg, ok) {
  let t = document.getElementById('toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toast';
    t.style.cssText = 'position:fixed;left:12px;right:12px;bottom:16px;z-index:5000;padding:10px 14px;border-radius:10px;font-size:13px;box-shadow:0 2px 10px rgba(0,0,0,.2);';
    t.dataset.creato = '1';
    t.onclick = () => t.style.display = 'none';
    document.body.appendChild(t);
  }
  if (t.dataset.creato) {
    t.style.background = ok ? '#E8F4EC' : '#FBEAEA';
    t.style.color = ok ? '#1E6B3A' : '#9A2A2A';
  }
  t.className = 'toast ' + (ok ? 'ok' : 'err');
  t.textContent = msg;
  t.style.display = 'block';
  if (ok) setTimeout(() => t.style.display = 'none', 4000);
}

// Modale mortalità — versione condivisa (campobello/scaratti/vezzoli).
// FIORENZUOLA ha una propria versione locale (gestisce anche il capannone),
// caricata dopo questo script: la sovrascrive intenzionalmente per quella pagina.
function apriModal(lottoId) {
  _mortLottoId = lottoId;
  const lotto = allLotti.find(l => l.id === lottoId);
  document.getElementById('modal-info').textContent =
    `${NOME_SOCCIDA} · Lotto ${lotto?.codice || '—'}${lotto?.lettera_dop ? ' · ' + lotto.lettera_dop : ''}`;
  ['m-tratt', 'm-note', 'm-capi'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('m-data').value = new Date().toISOString().split('T')[0];
  document.getElementById('modal-mort').style.display = 'flex';
}

function chiudiModal() {
  document.getElementById('modal-mort').style.display = 'none';
  _mortLottoId = null;
}

async function salvaMortalita() {
  const data = document.getElementById('m-data').value;
  const capi = parseInt(document.getElementById('m-capi').value) || 0;
  const tratt = document.getElementById('m-tratt').value || null;
  const note = document.getElementById('m-note').value || null;
  if (!data) { alert('Inserisci la data'); return; }

  const lotto = allLotti.find(l => l.id === _mortLottoId);

  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/mortalita`, {
      method: 'POST', headers: SB_H,
      body: JSON.stringify({
        lotto_id: _mortLottoId,
        soccida: NOME_SOCCIDA,
        data_evento: data,
        lettera_dop: lotto?.lettera_dop || null,
        capi_morti: capi,
        trattamento: tratt,
        note
      })
    });
    if (!r.ok) throw new Error(await r.text());
    const nuova = await r.json();
    if (Array.isArray(nuova)) allMortalita.push(...nuova); else allMortalita.push(nuova);
    chiudiModal();
    showToast(`✓ Mortalità registrata — ${capi} capi il ${fmtDate(data)}`, true);
    render();
  } catch (e) {
    showToast('Errore: ' + e.message, false);
  }
}

async function apriDocumento(docId) {
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/documenti?id=eq.${docId}&select=nome_file,content_type,contenuto,storage_path`, {
      headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` }
    });
    const rows = await r.json();
    if (!rows.length) { alert('Documento non trovato.'); return; }
    const doc = rows[0];
    if (doc.storage_path) {
      window.open(`${SUPABASE_URL}/storage/v1/object/public/documenti/${doc.storage_path}`, '_blank');
      return;
    }
    let hex = doc.contenuto;
    if (hex.startsWith('\\x')) hex = hex.slice(2);
    const bytes = new Uint8Array(hex.length / 2);
    for (let i = 0; i < hex.length; i += 2) bytes[i / 2] = parseInt(hex.substring(i, i + 2), 16);
    const blob = new Blob([bytes], { type: doc.content_type || 'application/pdf' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');
  } catch (e) {
    alert('Errore apertura documento: ' + e.message);
  }
}

// ============================================
// NOTE — allegati multimediali (foto multiple + nota vocale + dettatura)
// Usato dalla tendina "Registra nota" di index.html e veterinario.html.
// La pagina deve avere nel modale un <div id="nota-media"></div> e chiamare:
//   notaMediaReset()            all'apertura della tendina
//   await notaMediaUpload()     nel salvataggio → { foto_documento_ids, audio_documento_id }
//   notaMediaStop()             alla chiusura (spegne microfono/dettatura)
//   notaMediaRender(nota)       nell'elenco note → miniature foto + player audio
// I file vanno nel bucket pubblico "documenti" + riga in tabella documenti,
// come le foto già caricate dalle note.
// ============================================
const NotaMedia = { foto: [], audio: null, rec: null, recChunks: [], recStream: null, recTimer: null, recStart: 0, sr: null };

function _nmEsc(s) { return String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

function notaMediaUrl(storagePath) { return `${SUPABASE_URL}/storage/v1/object/public/documenti/${storagePath}`; }

function notaCompressImage(file, maxDim = 1800, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      let { width, height } = img;
      const k = Math.min(1, maxDim / Math.max(width, height));
      width = Math.round(width * k); height = Math.round(height * k);
      const canvas = document.createElement('canvas');
      canvas.width = width; canvas.height = height;
      canvas.getContext('2d').drawImage(img, 0, 0, width, height);
      canvas.toBlob(b => { URL.revokeObjectURL(url); b ? resolve(b) : reject(new Error('Compressione fallita')); }, 'image/jpeg', quality);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Immagine non leggibile')); };
    img.src = url;
  });
}

function notaMediaHtml() {
  const hasSR = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  const btn = 'flex:1;padding:10px 6px;border:0.5px solid var(--border);border-radius:10px;background:var(--bg2);font-size:12px;font-family:var(--font);cursor:pointer;color:var(--text);';
  return `
    <div>
      <div class="field-label">FOTO (opzionale, anche più di una)</div>
      <div style="display:flex;gap:6px;">
        <label style="${btn}text-align:center;">📷 Scatta<input type="file" accept="image/*" capture="environment" style="display:none" onchange="notaMediaAddFoto(this)"></label>
        <label style="${btn}text-align:center;">🖼️ Galleria<input type="file" accept="image/*" multiple style="display:none" onchange="notaMediaAddFoto(this)"></label>
      </div>
      <div id="nm-foto" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;"></div>
    </div>
    <div>
      <div class="field-label">NOTA VOCALE (opzionale)</div>
      <div style="display:flex;gap:6px;">
        <button type="button" id="nm-rec-btn" onclick="notaMediaToggleRec()" style="${btn}">🎙️ Registra</button>
        <label style="${btn}text-align:center;">📎 Carica audio<input type="file" accept="audio/*,.opus,.ogg,.m4a,.mp3,.aac,.amr,.wav" style="display:none" onchange="notaMediaAddAudio(this)"></label>
        ${hasSR ? `<button type="button" id="nm-sr-btn" onclick="notaMediaToggleDettatura()" style="${btn}">🗣️ Detta testo</button>` : ''}
      </div>
      <div id="nm-audio" style="margin-top:8px;"></div>
      ${hasSR ? '' : '<div style="font-size:10px;color:var(--text3,#999);margin-top:4px;">Dettatura non supportata da questo browser (usa Chrome).</div>'}
    </div>`;
}

function notaMediaReset() {
  notaMediaStop();
  NotaMedia.foto = []; NotaMedia.audio = null;
  const box = document.getElementById('nota-media');
  if (box) box.innerHTML = notaMediaHtml();
}

function notaMediaStop() {
  try { if (NotaMedia.rec && NotaMedia.rec.state !== 'inactive') NotaMedia.rec.stop(); } catch (e) {}
  try { NotaMedia.sr && NotaMedia.sr.stop(); } catch (e) {}
  NotaMedia.sr = null;
}

function notaMediaHasContent() { return NotaMedia.foto.length > 0 || !!NotaMedia.audio; }

// ---- Foto ----
async function notaMediaAddFoto(input) {
  const files = [...(input.files || [])];
  input.value = '';
  for (const f of files) {
    try { NotaMedia.foto.push(await notaCompressImage(f)); }
    catch (e) { alert('Foto non leggibile: ' + f.name); }
  }
  _nmRenderFoto();
}
function notaMediaDelFoto(i) { NotaMedia.foto.splice(i, 1); _nmRenderFoto(); }
function _nmRenderFoto() {
  const el = document.getElementById('nm-foto'); if (!el) return;
  el.innerHTML = NotaMedia.foto.map((b, i) => `
    <div style="position:relative;">
      <img src="${URL.createObjectURL(b)}" style="width:72px;height:72px;object-fit:cover;border-radius:8px;display:block;">
      <button type="button" onclick="notaMediaDelFoto(${i})" style="position:absolute;top:-6px;right:-6px;width:20px;height:20px;border-radius:50%;border:none;background:#C0392B;color:#FFF;font-size:12px;line-height:20px;cursor:pointer;padding:0;">×</button>
    </div>`).join('');
}

// ---- Audio: registrazione dal microfono ----
async function notaMediaToggleRec() {
  const btn = document.getElementById('nm-rec-btn');
  if (NotaMedia.rec && NotaMedia.rec.state === 'recording') { NotaMedia.rec.stop(); return; }
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { alert('Registrazione audio non supportata da questo browser.'); return; }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mime = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/webm'].find(t => MediaRecorder.isTypeSupported?.(t)) || '';
    const rec = new MediaRecorder(stream, mime ? { mimeType: mime, audioBitsPerSecond: 32000 } : undefined);
    NotaMedia.rec = rec; NotaMedia.recChunks = []; NotaMedia.recStream = stream; NotaMedia.recStart = Date.now();
    rec.ondataavailable = e => { if (e.data.size) NotaMedia.recChunks.push(e.data); };
    rec.onstop = () => {
      clearInterval(NotaMedia.recTimer);
      stream.getTracks().forEach(t => t.stop());
      const type = (rec.mimeType || 'audio/webm').split(';')[0];
      const ext = type.includes('mp4') ? 'm4a' : type.includes('ogg') ? 'ogg' : 'webm';
      if (NotaMedia.recChunks.length) NotaMedia.audio = { blob: new Blob(NotaMedia.recChunks, { type }), type, ext, nome: 'registrazione' };
      if (btn) { btn.textContent = '🎙️ Registra'; btn.style.background = 'var(--bg2)'; btn.style.color = 'var(--text)'; }
      _nmRenderAudio();
    };
    rec.start(1000);
    if (btn) { btn.style.background = '#C0392B'; btn.style.color = '#FFF'; }
    const tick = () => { const s = Math.round((Date.now() - NotaMedia.recStart) / 1000); if (btn) btn.textContent = `⏹ Stop ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
    tick(); NotaMedia.recTimer = setInterval(tick, 500);
  } catch (e) {
    alert('Microfono non disponibile: ' + e.message);
  }
}

// ---- Audio: file ricevuto (WhatsApp .opus/.ogg, .m4a, .mp3 …) ----
function notaMediaAddAudio(input) {
  const f = input.files?.[0]; input.value = '';
  if (!f) return;
  if (f.size > 25 * 1024 * 1024) { alert('Audio troppo grande (max 25 MB).'); return; }
  const ext = (f.name.split('.').pop() || 'audio').toLowerCase();
  const type = f.type || ({ opus: 'audio/ogg', ogg: 'audio/ogg', m4a: 'audio/mp4', mp3: 'audio/mpeg', aac: 'audio/aac', amr: 'audio/amr', wav: 'audio/wav' }[ext] || 'application/octet-stream');
  NotaMedia.audio = { blob: f, type, ext, nome: f.name.replace(/\.[^.]+$/, '') };
  _nmRenderAudio();
}
function notaMediaDelAudio() { NotaMedia.audio = null; _nmRenderAudio(); }
function _nmRenderAudio() {
  const el = document.getElementById('nm-audio'); if (!el) return;
  const a = NotaMedia.audio;
  if (!a) { el.innerHTML = ''; return; }
  const kb = Math.round(a.blob.size / 1024);
  el.innerHTML = `
    <div style="display:flex;align-items:center;gap:6px;">
      <audio controls preload="metadata" src="${URL.createObjectURL(a.blob)}" style="flex:1;height:36px;min-width:0;"></audio>
      <button type="button" onclick="notaMediaDelAudio()" style="border:none;background:none;color:#C0392B;font-size:18px;cursor:pointer;">🗑</button>
    </div>
    <div style="font-size:10px;color:var(--text2);margin-top:2px;">${_nmEsc(a.nome)}.${a.ext} · ${kb} KB</div>`;
}

// ---- Dettatura → testo (Web Speech API, gratuita, it-IT) ----
function notaMediaToggleDettatura() {
  const btn = document.getElementById('nm-sr-btn');
  if (NotaMedia.sr) { NotaMedia.sr.stop(); return; }
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { alert('Dettatura non supportata da questo browser.'); return; }
  const ta = document.getElementById('nota-testo');
  const sr = new SR();
  sr.lang = 'it-IT'; sr.continuous = true; sr.interimResults = true;
  const base = ta.value ? ta.value.replace(/\s*$/, ' ') : '';
  let finale = '';
  sr.onresult = ev => {
    let interim = '';
    for (let i = ev.resultIndex; i < ev.results.length; i++) {
      const t = ev.results[i][0].transcript;
      if (ev.results[i].isFinal) finale += t.trim() + ' '; else interim += t;
    }
    ta.value = base + finale + interim;
  };
  sr.onerror = ev => { if (ev.error !== 'no-speech' && ev.error !== 'aborted') alert('Dettatura: ' + ev.error); };
  sr.onend = () => {
    NotaMedia.sr = null;
    ta.value = (base + finale).trim();
    if (btn) { btn.textContent = '🗣️ Detta testo'; btn.style.background = 'var(--bg2)'; btn.style.color = 'var(--text)'; }
  };
  NotaMedia.sr = sr;
  sr.start();
  if (btn) { btn.textContent = '⏹ Stop dettatura'; btn.style.background = 'var(--accent)'; btn.style.color = '#FFF'; }
}

// ---- Upload su Storage + riga documenti ----
async function notaMediaUploadFile(blob, nomeFile, contentType) {
  const insDoc = await fetch(`${SUPABASE_URL}/rest/v1/documenti`, {
    method: 'POST', headers: SB_H,
    body: JSON.stringify({ nome_file: nomeFile, content_type: contentType, dimensione_kb: Math.round(blob.size / 1024 * 100) / 100 })
  });
  if (!insDoc.ok) throw new Error(await insDoc.text());
  const [doc] = await insDoc.json();
  const storagePath = `${doc.id}_${nomeFile}`;
  const up = await fetch(`${SUPABASE_URL}/storage/v1/object/documenti/${encodeURIComponent(storagePath)}`, {
    method: 'POST',
    headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}`, 'Content-Type': contentType },
    body: blob
  });
  if (!up.ok) {
    await fetch(`${SUPABASE_URL}/rest/v1/documenti?id=eq.${doc.id}`, { method: 'DELETE', headers: SB_H });
    throw new Error(await up.text());
  }
  const upd = await fetch(`${SUPABASE_URL}/rest/v1/documenti?id=eq.${doc.id}`, {
    method: 'PATCH', headers: SB_H, body: JSON.stringify({ storage_path: storagePath })
  });
  if (!upd.ok) throw new Error(await upd.text());
  return doc.id;
}

async function notaMediaUpload() {
  notaMediaStop();
  const ts = Date.now();
  const foto_documento_ids = [];
  for (let i = 0; i < NotaMedia.foto.length; i++) {
    foto_documento_ids.push(await notaMediaUploadFile(NotaMedia.foto[i], `nota_${ts}_${i + 1}.jpg`, 'image/jpeg'));
  }
  let audio_documento_id = null;
  if (NotaMedia.audio) {
    const a = NotaMedia.audio;
    audio_documento_id = await notaMediaUploadFile(a.blob, `nota_audio_${ts}.${a.ext}`, a.type);
  }
  return { foto_documento_ids, audio_documento_id };
}

// ---- Visualizzazione nell'elenco note ----
// Carica (una volta) gli storage_path dei documenti delle note e li mette in cache,
// poi ridisegna chiamando onReady(). Serve per mostrare miniature e player inline.
const _nmDocCache = {};
async function notaMediaPreload(note, onReady) {
  const ids = new Set();
  (note || []).forEach(n => {
    if (n.foto_documento_id) ids.add(n.foto_documento_id);
    (n.foto_documento_ids || []).forEach(id => ids.add(id));
    if (n.audio_documento_id) ids.add(n.audio_documento_id);
  });
  const mancanti = [...ids].filter(id => !(id in _nmDocCache));
  if (!mancanti.length) return;
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/documenti?id=in.(${mancanti.join(',')})&select=id,storage_path,content_type,nome_file`, {
      headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` }
    });
    const rows = await r.json();
    mancanti.forEach(id => { _nmDocCache[id] = null; });
    rows.forEach(d => { _nmDocCache[d.id] = d; });
    onReady && onReady();
  } catch (e) { /* mostra comunque i bottoni di fallback */ }
}

function notaMediaRender(n) {
  const fotoIds = [...new Set([...(n.foto_documento_id ? [n.foto_documento_id] : []), ...(n.foto_documento_ids || [])])];
  let html = '';
  if (fotoIds.length) {
    html += `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;">` + fotoIds.map(id => {
      const d = _nmDocCache[id];
      return d?.storage_path
        ? `<img src="${notaMediaUrl(d.storage_path)}" onclick="apriDocumento(${id})" loading="lazy" style="width:72px;height:72px;object-fit:cover;border-radius:8px;cursor:pointer;border:0.5px solid var(--border);">`
        : `<button onclick="apriDocumento(${id})" style="background:var(--bg2);border:0.5px solid var(--border);border-radius:10px;padding:3px 10px;font-size:11px;color:var(--text2);cursor:pointer;font-family:var(--font);">📷 Foto</button>`;
    }).join('') + `</div>`;
  }
  if (n.audio_documento_id) {
    const d = _nmDocCache[n.audio_documento_id];
    html += d?.storage_path
      ? `<div style="margin-top:8px;display:flex;align-items:center;gap:6px;"><span style="font-size:14px;">🎙️</span><audio controls preload="none" src="${notaMediaUrl(d.storage_path)}" style="flex:1;height:36px;min-width:0;"></audio></div>`
      : `<button onclick="apriDocumento(${n.audio_documento_id})" style="margin-top:8px;background:var(--bg2);border:0.5px solid var(--border);border-radius:10px;padding:3px 10px;font-size:11px;color:var(--text2);cursor:pointer;font-family:var(--font);">🎙️ Nota vocale</button>`;
  }
  return html;
}

// --- Transizione "banconota": copre lo schermo con un cerchio verde + banconota che vola,
// poi esegue callback() quando la copertura è completa, poi svela di nuovo il contenuto ---
function transizioneBanconota(originEl, callback) {
  const rect = originEl.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const cover = document.getElementById('banc-cover');
  const bill = document.getElementById('banc-bill');
  if(!cover || !bill) { callback(); return; }
  const maxDim = Math.max(window.innerWidth, window.innerHeight) * 2.4;

  gsap.killTweensOf([cover, bill]);
  gsap.set(cover, { left: cx, top: cy, width: 20, height: 20, scale: 0 });
  gsap.set(bill, { left: cx, top: cy, opacity: 0, scale: 0.3, rotate: -8 });

  const tl = gsap.timeline();
  tl.to(bill, { opacity: 1, scale: 0.75, rotate: -2, duration: 0.18, ease: 'power1.out' })
    .to(cover, { scale: maxDim / 20, duration: 0.55, ease: 'power2.inOut' }, 0.05)
    .to(bill, { scale: 1.15, rotate: 0, duration: 0.5, ease: 'power2.inOut' }, 0.05)
    .call(() => { callback(); })
    .to([cover, bill], { opacity: 0, duration: 0.3, ease: 'power2.out' }, '+=0.05')
    .set(cover, { opacity: 1, scale: 0 })
    .set(bill, { opacity: 0, scale: 0.3 });
}

function rubTestoCompleto(a) {
  if(a.cod_asl) {
    let t = a.nome + '\n' + a.indirizzo + '\nCod. Allevamento: ' + a.cod_asl + '\nCod. Parma DOP: ' + a.cod_parma;
    if(a.piva) t += '\nP.IVA: ' + a.piva;
    if(a.cod_fisc) t += '\nCod. Fisc.: ' + a.cod_fisc;
    return t;
  }
  let t = (a.ruolo ? a.ruolo.toUpperCase() + ': ' : '') + a.nome + '\n' + a.indirizzo;
  if(a.piva) t += '\nP.IVA: ' + a.piva;
  if(a.cod_fisc) t += '\nCod. Fisc.: ' + a.cod_fisc;
  if(a.cod_sdi) t += '\nCodice SDI: ' + a.cod_sdi;
  return t;
}

function rubCopia(testo, btnEl) {
  navigator.clipboard.writeText(testo).then(() => {
    btnEl.classList.add('copied');
    const orig = btnEl.textContent;
    btnEl.textContent = '✓ Copiato';
    setTimeout(() => { btnEl.classList.remove('copied'); btnEl.textContent = orig; }, 2000);
  });
}

function rubFiltra() {
  const q = document.getElementById('rub-cerca').value.toLowerCase();
  if(!q) { rubRender(allevamenti); return; }
  rubRender(allevamenti.filter(a =>
    a.nome.toLowerCase().includes(q) ||
    a.indirizzo.toLowerCase().includes(q) ||
    (a.cod_asl || '').toLowerCase().includes(q) ||
    (a.cod_parma || '').toLowerCase().includes(q) ||
    (a.piva || '').toLowerCase().includes(q)
  ));
}

function toggleTopbarNav() {
  const nav = document.getElementById('topbar-nav');
  const btn = document.getElementById('topbar-menu-btn');
  const open = nav.classList.toggle('collapsed') === false;
  btn.classList.toggle('open', open);
}

// Uscita che chiude un lotto passato in vendita diretta (es. VEZZOLI 01/26, 10/11/2026):
// i capi si vendono un po' alla volta in vendite_dirette, quindi non è un carico da liquidare/fatturare
function isUscitaVenditaDiretta(u) {
  return /^VENDITA DIRETTA/i.test(u?.cessionario || '');
}

// Referti/note ereditati dal lotto di provenienza (viste v_sanitario_lotti / v_note_lotti, 26/11/2026):
// etichetta evidenziata "Nota ereditata · da CASTELDAIANO 04/26". Vuota per le righe del lotto stesso.
function etichettaEreditata(x, cosa) {
  if (!x || !x.origine) return '';
  const fem = cosa === 'Nota';
  return `<div style="display:inline-block;margin:0 0 6px;padding:3px 9px;border-radius:10px;background:#E6EEFA;border:0.5px solid #AFC3E6;color:#244A86;font-size:11px;font-weight:600;font-family:var(--font);">📎 ${cosa} ereditat${fem ? 'a' : 'o'} · da ${escHtml(x.origine)}</div>`;
}

// ══════════════════════════════════════════════════════════════
// STALLE nella registrazione mortalità (27/11/2026, prima soccida SEMENZA)
// Tabelle soccide_stalle (stalle di una soccida: nome, posti, alias) e stalle_movimenti
// (entrate/spostamenti/uscite per stalla e lotto). Nella tendina mortalità compaiono le stalle
// come bottoni: toccandone una il lotto si sceglie da solo (quello presente lì alla data),
// la stalla va in mortalita.capannone e, se la stalla ha una sola lettera DOP, in lettera_dop.
// Soccide senza stalle in tabella: niente bottoni, tutto come prima.
// ══════════════════════════════════════════════════════════════
const StalleMort = {
  _cache: {}, socId: null, lottoId: null, sel: null, onLotto: null, boxId: 'mort-stalle', dataId: 'mort-data',

  async _dati(socId) {
    if (!this._cache[socId]) {
      const [stalle, mov] = await Promise.all([
        sb('soccide_stalle', `?soccida_id=eq.${socId}&attiva=eq.true&order=ordine.asc,nome.asc`),
        sb('stalle_movimenti', `?soccida_id=eq.${socId}&order=data_movimento.asc,id.asc`),
      ]);
      this._cache[socId] = { stalle, mov };
    }
    return this._cache[socId];
  },

  // Lotti presenti in ogni stalla alla data: entrati − usciti dai movimenti, solo lotti attivi.
  _occupazione(d, data) {
    const occ = {};
    for (const s of d.stalle) occ[s.id] = {};
    for (const m of d.mov) {
      if (m.data_movimento > data) continue;
      if (m.stalla_a_id && occ[m.stalla_a_id]) {
        const o = occ[m.stalla_a_id][m.lotto_id] ||= { capi: 0, lettere: new Set() };
        o.capi += m.capi; if (m.lettera_dop) o.lettere.add(m.lettera_dop); else o.lettere.add('?');
      }
      if (m.stalla_da_id && occ[m.stalla_da_id]) {
        const o = occ[m.stalla_da_id][m.lotto_id] ||= { capi: 0, lettere: new Set() };
        o.capi -= m.capi;
      }
    }
    const lotti = (typeof allLotti !== 'undefined' ? allLotti : []);
    const out = {};
    for (const [sid, perLotto] of Object.entries(occ)) {
      out[sid] = Object.entries(perLotto)
        .filter(([lid, o]) => o.capi > 0 && lotti.some(l => l.id === Number(lid) && l.attivo !== false))
        .map(([lid, o]) => ({ lotto_id: Number(lid), capi: o.capi, lettera: (o.lettere.size === 1 && !o.lettere.has('?')) ? [...o.lettere][0] : null }));
    }
    return out;
  },

  // Da chiamare all'apertura della tendina mortalità. onLotto(nuovoLottoId) quando la stalla scelta cambia lotto.
  async apri(lottoId, socId, onLotto) {
    this.socId = socId; this.lottoId = lottoId; this.sel = null; this.onLotto = onLotto;
    const box = document.getElementById(this.boxId);
    if (!box) return;
    box.innerHTML = ''; box.style.display = 'none';
    if (!socId) return;
    const d = await this._dati(socId);
    if (!d.stalle.length || this.socId !== socId) return;
    this.render();
  },

  render() {
    const box = document.getElementById(this.boxId);
    const d = this._cache[this.socId];
    if (!box || !d || !d.stalle.length) return;
    const data = document.getElementById(this.dataId)?.value || new Date().toISOString().slice(0, 10);
    const occ = this._occupazione(d, data);
    const lotti = (typeof allLotti !== 'undefined' ? allLotti : []);
    const codice = id => lotti.find(l => l.id === id)?.codice || '?';
    // se la stalla scelta non contiene più il lotto alla nuova data, si toglie la scelta
    if (this.sel && !(occ[this.sel] || []).length) this.sel = null;
    box.style.display = 'block';
    box.innerHTML = `<div class="field-label">STALLA (tocca dove è morto)</div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:4px;">` +
      d.stalle.map(s => {
        const pres = occ[s.id] || [];
        const attivo = this.sel === s.id;
        const vuota = !pres.length;
        const sotto = vuota ? 'vuota' : pres.map(p => codice(p.lotto_id) + (p.lettera ? ' ' + p.lettera : '')).join(' · ');
        return `<button type="button" onclick="StalleMort.scegli(${s.id})" ${vuota ? 'disabled' : ''}
          style="flex:1 1 calc(33% - 6px);min-width:92px;padding:7px 6px;border-radius:10px;cursor:${vuota ? 'default' : 'pointer'};
          font-family:var(--font);text-align:center;line-height:1.25;opacity:${vuota ? .45 : 1};
          border:1px solid ${attivo ? 'var(--red)' : 'var(--border)'};background:${attivo ? 'var(--red)' : '#FFF'};color:${attivo ? '#FFF' : 'var(--text)'};">
          <div style="font-size:12px;font-weight:600;">${escHtml(s.nome)}</div>
          <div style="font-size:10px;opacity:.8;">${escHtml(sotto)}</div></button>`;
      }).join('') + `</div>`;
  },

  scegli(stallaId) {
    const d = this._cache[this.socId];
    const data = document.getElementById(this.dataId)?.value || new Date().toISOString().slice(0, 10);
    const pres = this._occupazione(d, data)[stallaId] || [];
    if (this.sel === stallaId) { this.sel = null; this.render(); return; }
    this.sel = stallaId;
    // un solo lotto nella stalla → lo sceglie; più lotti → resta quello aperto se è lì, altrimenti il primo
    if (pres.length && !pres.some(p => p.lotto_id === this.lottoId)) {
      this.lottoId = pres[0].lotto_id;
      if (this.onLotto) this.onLotto(this.lottoId);
    }
    this.render();
  },

  // Valori da salvare in mortalita (null se nessuna stalla scelta)
  capannone() {
    const s = this._cache[this.socId]?.stalle.find(x => x.id === this.sel);
    return s ? s.nome : null;
  },
  lettera() {
    if (!this.sel) return null;
    const d = this._cache[this.socId];
    const data = document.getElementById(this.dataId)?.value || new Date().toISOString().slice(0, 10);
    return (this._occupazione(d, data)[this.sel] || []).find(p => p.lotto_id === this.lottoId)?.lettera || null;
  },
};

// ── SINTESI REFERTO (02/12/2026, Ruben: "basta una o 2 cose principali, poi uno apre il PDF") ──
// Solo i patogeni trovati positivi (al massimo 2 + "e altri N"), il dettaglio resta nel PDF.
// Usata da samuele.html e claudio.html. Ritorna { esito: 'pos'|'les'|'corso'|'neg', testo }.
const REFERTO_AGENTI = [
  [/brachyspira\s+hyodysenteriae/i, 'Brachyspira hyodysenteriae'], [/brachyspira\s+pilosicoli/i, 'Brachyspira pilosicoli'],
  [/brachyspira\s+intermedia/i, 'Brachyspira intermedia'], [/brachyspira\s+innocens|murdochii/i, 'Brachyspira innocens'],
  [/brachyspira/i, 'Brachyspira spp.'], [/lawsonia/i, 'Lawsonia'],
  [/(escherichia\s+|e\.?\s*)coli\s+emolitic/i, 'E. coli emolitico'], [/escherichia\s+coli|e\.\s*coli/i, 'E. coli'],
  [/salmonell/i, 'Salmonella'], [/clostrid/i, 'Clostridium'], [/streptococc/i, 'Streptococcus suis'],
  [/mycoplasma\s+hyorhinis/i, 'Mycoplasma hyorhinis'], [/mycoplasma/i, 'Mycoplasma hyopneumoniae'],
  [/glaesserella|haemophil/i, 'Glaesserella parasuis'], [/actinobac/i, 'Actinobacillus'], [/pasteurell/i, 'Pasteurella'],
  [/trueperella/i, 'Trueperella'], [/\bprrs\b/i, 'PRRS'], [/pcv\s*2|circovirus/i, 'Circovirus PCV2'],
  [/influenza/i, 'Influenza A'], [/encefalomiocardit|emcv/i, 'Encefalomiocardite (EMCV)'], [/rotavirus/i, 'Rotavirus'],
];
function sintesiReferto(r) {
  const t = String(r.patologia || '');
  // tolgo l'elenco dei negativi, gli esami in corso e l'antibiogramma
  const resto = t.replace(/negativi:[^—]*/gi, '').replace(/in corso:?[^—]*/gi, '').replace(/antibiogramma[^—]*/gi, '')
    .replace(/quoziente mic[^—]*/gi, '');
  const NEG = /non\s+(dimostrat|rilevat|isolat|evidenziat)|negativ|assent/i;
  const nomi = [];
  const POSPAROLE = /positiv|rilevat|dimostrat|isolat|copie/i;
  // blocco tra due "—" che dice "negativi" senza nessuna parola di positività = tutto negativo ("Influenza A, Mycoplasma e PRRS negativi")
  const blocchi = resto.split('—').filter(b => !(NEG.test(b) && !POSPAROLE.test(b.replace(/non\s+\S+/gi, ''))));
  for (const seg of blocchi.join(',').split(/;|,(?![^(]*\))/)) {
    if (NEG.test(seg)) continue;
    const ag = REFERTO_AGENTI.find(([re]) => re.test(seg));
    if (ag && !nomi.includes(ag[1])) nomi.push(ag[1]);
  }
  // il nome generico non serve se c'è già quello preciso (Brachyspira spp. / E. coli)
  const finali = nomi.filter(n => !(n === 'Brachyspira spp.' && nomi.some(m => m.startsWith('Brachyspira ') && m !== n))
    && !(n === 'E. coli' && nomi.includes('E. coli emolitico')));
  const lesioni = /polmonit|splenomeg|pleurit|pericardit|lesion|enterit|artrit|peritonit|edema|congestion/i.test(blocchi.join(','));
  if (finali.length) return { esito: 'pos', testo: finali.slice(0, 2).join(', ') + (finali.length === 3 ? ' e un altro' : finali.length > 3 ? ` e altri ${finali.length - 2}` : '') };
  if (/in corso/i.test(t)) return { esito: 'corso', testo: 'esami in corso' };
  if (lesioni) return { esito: 'les', testo: 'lesioni, nessun agente trovato' };
  return { esito: 'neg', testo: 'tutto negativo' };
}
