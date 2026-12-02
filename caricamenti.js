// ── DOCUMENTI CARICATI DAL CAMPO (02/12/2026, Ruben) ──
// Samuele e Claudio caricano DDT, referti, conteggi... dal bottone "📤 Carica documento" invece di mandarli
// a Ruben su WhatsApp. Il file va alla edge function carica-dal-campo, che lo salva, lo verifica e risponde:
// solo allora compare la spunta verde. A Ruben arriva una notifica (tocco → index.html#caricati-N) e nella
// sua pagina vede cosa è stato caricato e dove è finito. La lettura e il collegamento li fa la riconciliazione.
// Usato da samuele.html, claudio.html (Caricamenti.resp = 'SAMUELE' / 'CLAUDIO') e index.html ('RUBEN').
// Serve lecorti-shared.js prima (SUPABASE_URL, SUPABASE_KEY, sb, escHtml, showToast, apriDocumento).
const Caricamenti = { resp: null, lista: [], soccide: [], caricati: false, el: null, evidenzia: null, tipo: null, soccidaId: null, files: [] };
// il tipo non lo sceglie il responsabile (Ruben 02/12/2026): lo riconosce Claude leggendo il documento (leggi-caricato)
const CAR_TIPI = [
  ['DDT', '🚚 DDT'], ['REFERTO', '🩺 Referto'], ['CONTEGGIO', '⚖️ Conteggio / pesata'], ['FATTURA', '🧾 Fattura'], ['ALTRO', '📄 Documento'],
];
const CAR_STATI = {
  CARICATO: ['att', '⏳ Caricato, da archiviare'],
  ARCHIVIATO: ['ok', '✓ Registrato'],
  DA_CONTROLLARE: ['warn', '⚠ Da controllare'],
  SCARTATO: ['resp', 'Scartato'],
};

(function caricamentiCss() {
  const css = `
  .car-home { display:block; width:100%; box-sizing:border-box; text-align:center; background:var(--green); color:#FFF; border:none; border-radius:var(--radius-lg,10px);
    padding:16px 14px 14px; margin-bottom:8px; cursor:pointer; font-family:var(--font); box-shadow:0 2px 8px rgba(0,0,0,.12); }
  .car-home:active { transform:scale(.98); }
  .car-home .t { font-size:16px; font-weight:600; letter-spacing:.06em; text-transform:uppercase; }
  .car-home .s { font-size:12.5px; opacity:.85; margin-top:4px; }
  .car-box { background:#FFF; border:0.5px solid var(--border); border-radius:var(--radius-lg,10px); padding:14px; margin-bottom:14px; }
  .car-lbl { font-family:var(--mono); font-size:11px; letter-spacing:.08em; text-transform:uppercase; color:var(--text2); margin:4px 0 8px; }
  .car-chips { display:flex; flex-wrap:wrap; gap:8px; margin-bottom:14px; }
  .car-chip { background:var(--bg2); color:var(--text); border:1.5px solid transparent; border-radius:22px; padding:10px 14px; font-family:var(--font); font-size:14px; cursor:pointer; }
  .car-chip.sel { background:var(--text); color:#F5F3EE; }
  .car-file-btns { display:flex; gap:8px; margin-bottom:10px; }
  .car-file-btns label { flex:1; text-align:center; background:var(--bg2); border-radius:var(--radius,6px); padding:14px 8px; font-size:14px; font-weight:500; cursor:pointer; }
  .car-file-btns input { display:none; }
  .car-anteprime { display:flex; flex-wrap:wrap; gap:8px; margin-bottom:12px; }
  .car-ant { position:relative; width:76px; height:96px; border-radius:6px; overflow:hidden; background:var(--bg2); display:flex; align-items:center; justify-content:center; font-size:12px; text-align:center; }
  .car-ant img { width:100%; height:100%; object-fit:cover; }
  .car-ant button { position:absolute; top:2px; right:2px; width:24px; height:24px; border-radius:12px; border:none; background:rgba(0,0,0,.6); color:#FFF; font-size:14px; line-height:1; cursor:pointer; }
  .car-nota { width:100%; box-sizing:border-box; border:0.5px solid var(--border); border-radius:var(--radius,6px); padding:10px; font-family:var(--font); font-size:14px; margin-bottom:12px; }
  .car-invia { width:100%; background:var(--green); color:#FFF; border:none; border-radius:var(--radius,6px); padding:15px; font-family:var(--font); font-size:16px; font-weight:500; cursor:pointer; }
  .car-invia:disabled { background:var(--text3); }
  .car-ok { text-align:center; padding:26px 14px; }
  .car-ok .spunta { width:84px; height:84px; border-radius:42px; background:var(--green); color:#FFF; font-size:50px; line-height:84px; margin:0 auto 14px; animation: carPop .5s ease; }
  @keyframes carPop { 0% { transform:scale(.2); opacity:0; } 70% { transform:scale(1.12); } 100% { transform:scale(1); opacity:1; } }
  .car-reg { margin:14px auto 0; max-width:420px; text-align:left; border-radius:var(--radius,6px); padding:11px 13px; font-size:13.5px; line-height:1.4; }
  .car-reg small { display:block; font-size:12px; opacity:.85; margin-top:4px; }
  .car-reg.att { background:var(--amber-bg); color:var(--amber); }
  .car-reg.ok { background:var(--green-bg); color:var(--green); }
  .car-reg.warn { background:var(--red-bg); color:var(--red); }
  .car-err { background:var(--red-bg); color:var(--red); border-radius:var(--radius,6px); padding:12px; font-size:13.5px; margin-bottom:12px; }
  .car-riga { display:flex; gap:10px; align-items:flex-start; background:#FFF; border:0.5px solid var(--border); border-radius:var(--radius-lg,10px); padding:12px; margin-bottom:8px; }
  .car-riga.nuovo { border-color:var(--accent); box-shadow:0 0 0 1px var(--accent2) inset; }
  .car-riga.flash { animation: carFlash 1.6s ease 2; }
  @keyframes carFlash { 50% { background:var(--amber-bg); } }
  .car-ico { font-size:22px; line-height:1; padding-top:2px; }
  .car-main { flex:1; min-width:0; }
  .car-tit { font-weight:500; font-size:14px; }
  .car-meta { font-size:12px; color:var(--text2); margin-top:2px; }
  .car-dove { font-size:12.5px; margin-top:6px; }
  .car-azioni { display:flex; gap:6px; flex-wrap:wrap; margin-top:8px; align-items:center; }
  .car-doc { background:var(--bg2); border:none; border-radius:16px; padding:6px 11px; font-family:var(--font); font-size:12.5px; cursor:pointer; }
  .car-stato { font-size:11px; padding:3px 9px; border-radius:20px; font-weight:500; white-space:nowrap; }
  .car-stato.ok { background:var(--green-bg); color:var(--green); }
  .car-stato.att { background:var(--amber-bg); color:var(--amber); }
  .car-stato.warn { background:var(--red-bg); color:var(--red); }
  .car-stato.resp { background:var(--bg2); color:var(--text2); }
  `;
  const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
})();

function _carE(s) { return typeof escHtml === 'function' ? escHtml(s) : String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function _carQuando(ts) {
  const d = new Date(ts), oggi = new Date();
  const ora = d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
  if (d.toDateString() === oggi.toDateString()) return 'oggi ' + ora;
  const ieri = new Date(); ieri.setDate(ieri.getDate() - 1);
  if (d.toDateString() === ieri.toDateString()) return 'ieri ' + ora;
  return d.toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit' }) + ' ' + ora;
}
function _carTipo(t) { return (CAR_TIPI.find(x => x[0] === t) || [t, t])[1]; }

// caricamenti recenti (responsabile: i suoi degli ultimi 30 giorni · Ruben: tutti, ultimi 30 giorni)
async function caricamentiCarica(resp, soccide) {
  Caricamenti.resp = resp;
  if (soccide) Caricamenti.soccide = soccide;
  const dal = new Date(Date.now() - 30 * 86400000).toISOString();
  const filtro = resp === 'RUBEN' ? '' : `&responsabile=eq.${resp}`;
  try {
    const l = await sb('v_documenti_caricati', `?created_at=gte.${dal}&stato=neq.SCARTATO${filtro}&order=created_at.desc&limit=200`);
    Caricamenti.lista = Array.isArray(l) ? l : [];
    Caricamenti.caricati = true;
  } catch (e) { Caricamenti.lista = []; Caricamenti.caricati = false; }
  return Caricamenti.lista;
}

// riquadro in home: per i responsabili "Carica documento", per Ruben "Documenti caricati" con i nuovi da vedere
function caricamentiCardHome(onclick) {
  if (Caricamenti.resp === 'RUBEN') {
    if (!Caricamenti.caricati) return '';
    const l = Caricamenti.lista;
    const nuovi = l.filter(c => !c.visto_ruben_at).length;
    const dc = l.filter(c => c.stato === 'DA_CONTROLLARE').length;
    const meta = !l.length ? 'nessun documento negli ultimi 30 giorni'
      : [nuovi ? (nuovi === 1 ? '1 nuovo' : `${nuovi} nuovi`) : 'tutti visti', dc ? `${dc} da controllare` : '',
         `ultimo ${_carQuando(l[0].created_at)} da ${l[0].responsabile_nome || l[0].responsabile}`].filter(Boolean).join(' · ');
    const dot = dc ? 'dot-red' : nuovi ? 'dot-amber' : l.length ? 'dot-green' : 'dot-gray';
    const badge = nuovi ? `<span class="soc-badge badge-amber">${nuovi}</span>` : '';
    return `<div class="soccida-card" onclick="${onclick}">
      <div class="dot ${dot}"></div>
      <div class="soc-main"><div class="soc-nome">📥 Documenti caricati</div><div class="soc-meta">${meta}</div></div>
      ${badge}<span class="soc-arrow">&#8250;</span>
    </div>`;
  }
  return `<button class="car-home" onclick="${onclick}">
      <div class="t">📤 Carica documento</div>
      <div class="s">DDT, referti, modelli 4: fai la foto o scegli il PDF</div>
    </button>`;
}

// ── PAGINA DEL RESPONSABILE: modulo di caricamento + i suoi ultimi caricamenti ──
function caricamentiRender(el) {
  if (el) Caricamenti.el = el;
  el = Caricamenti.el;
  if (!el) return;
  if (Caricamenti.resp === 'RUBEN') return _carRenderRuben(el);
  const C = Caricamenti;
  if (!C.soccidaId && C.soccide.length === 1) C.soccidaId = C.soccide[0].id;
  const pronto = C.soccidaId && C.files.length;
  el.innerHTML = `<div class="car-box" id="car-form">
      <div class="car-lbl">1 · Allevamento</div>
      <div class="car-chips">${C.soccide.map(s => `<button class="car-chip${C.soccidaId === s.id ? ' sel' : ''}" onclick="caricamentiScegli('soccida',${s.id})">${_carE(s.etichetta || s.nome)}</button>`).join('')}</div>
      <div class="car-lbl">2 · Foto o PDF${C.files.length ? ` (${C.files.length})` : ''}</div>
      <div class="car-file-btns">
        <label>📷 Scatta foto<input type="file" accept="image/*" capture="environment" onchange="caricamentiAggiungi(this)"></label>
        <label>📎 Scegli file<input type="file" accept="image/*,application/pdf" multiple onchange="caricamentiAggiungi(this)"></label>
      </div>
      <div class="car-anteprime">${C.files.map((f, i) => `<div class="car-ant">${f.anteprima ? `<img src="${f.anteprima}" alt="">` : `📄<br>${_carE(f.nome.slice(0, 18))}`}
        <button onclick="caricamentiTogli(${i})" aria-label="Togli">×</button></div>`).join('')}</div>
      ${C.files.length ? `<div class="car-meta" style="margin:-4px 0 12px;">Un documento con più pagine? Aggiungi qui tutte le foto: diventano un unico PDF.</div>` : ''}
      <div class="car-lbl">Nota (facoltativa)</div>
      <input class="car-nota" id="car-nota" maxlength="300" placeholder="es. DDT 14 carico di stamattina" value="${_carE(C.nota || '')}" oninput="Caricamenti.nota=this.value">
      <div id="car-err"></div>
      <button class="car-invia" id="car-invia" ${pronto ? '' : 'disabled'} onclick="caricamentiInvia(this)">${pronto ? '📤 Carica' : 'Scegli allevamento e foto'}</button>
    </div>
    ${_carElenco()}`;
}

function _carElenco() {
  const l = Caricamenti.lista;
  if (!l.length) return '';
  return `<div class="car-lbl" style="margin:6px 2px 8px;">I tuoi ultimi caricamenti</div>` + l.slice(0, 30).map(c => _carRiga(c, false)).join('');
}

function _carRiga(c, ruben) {
  const [cls, txt] = CAR_STATI[c.stato] || ['resp', c.stato];
  const files = Array.isArray(c.files) ? c.files : [];
  const docs = files.map((f, i) => `<button class="car-doc" onclick="apriDocumento(${f.id})">${/pdf/i.test(f.content_type || f.nome_file) ? '📄' : '🖼'} ${files.length > 1 ? 'pag. ' + (i + 1) : 'Apri'}</button>`).join('');
  const dove = c.stato === 'ARCHIVIATO' && c.collegato_a ? `<div class="car-dove">📁 ${_carE(c.collegato_a)}</div>`
    : c.stato === 'DA_CONTROLLARE' && c.esito ? `<div class="car-dove" style="color:var(--red);">${_carE(c.esito)}</div>`
    : c.esito ? `<div class="car-dove">${_carE(c.esito)}</div>` : '';
  // cosa ha letto Claude appena caricato (solo per Ruben, finché la riconciliazione non l'ha archiviato)
  const L = c.lettura || null;
  const letto = ruben && L && c.stato === 'CARICATO' ? `<div class="car-dove" style="color:var(--text2);">🔎 ${_carE(L.descrizione || '')}${
      [L.numero && 'n. ' + L.numero, L.data && L.data.split('-').reverse().join('/'), L.capi && L.capi + ' capi', L.kg && Number(L.kg).toLocaleString('it-IT') + ' kg']
        .filter(Boolean).map(x => ' · ' + _carE(x)).join('')}${L.leggibile === false ? ' · <b style="color:var(--red);">poco leggibile</b>' : ''}</div>` : '';
  const nuovo = ruben && !c.visto_ruben_at;
  return `<div class="car-riga${nuovo ? ' nuovo' : ''}" id="car-${c.id}">
      <div class="car-ico">${_carTipo(c.tipo).split(' ')[0]}</div>
      <div class="car-main">
        <div class="car-tit">${_carE(_carTipo(c.tipo).replace(/^\S+\s/, ''))} · ${_carE(c.soccida || '')}</div>
        <div class="car-meta">${_carQuando(c.created_at)}${ruben ? ` · da <b>${_carE(c.responsabile_nome || c.responsabile)}</b>` : ''}${files.length > 1 ? ` · ${files.length} file` : ''}</div>
        ${c.nota ? `<div class="car-dove">“${_carE(c.nota)}”</div>` : ''}
        ${dove}${letto}
        <div class="car-azioni"><span class="car-stato ${cls}">${txt}</span>${docs}
          ${nuovo ? `<button class="car-doc" style="background:var(--text);color:#F5F3EE;" onclick="caricamentiVisto(${c.id}, this)">✓ Visto</button>` : ''}</div>
      </div>
    </div>`;
}

function caricamentiScegli(cosa, val) {
  if (cosa === 'tipo') Caricamenti.tipo = val; else Caricamenti.soccidaId = val;
  caricamentiRender();
}
function caricamentiTogli(i) { Caricamenti.files.splice(i, 1); caricamentiRender(); }

// foto: girata nel verso giusto (EXIF), max 1800 px sul lato lungo, JPEG q 0,78 · PDF: così com'è
async function _carPrepara(file) {
  const nome = file.name || 'file';
  if (/pdf/i.test(file.type) || /\.pdf$/i.test(nome)) {
    if (file.size > 15 * 1048576) throw new Error(`${nome}: PDF troppo pesante (max 15 MB)`);
    return { nome, content_type: 'application/pdf', blob: file, anteprima: null };
  }
  if (!/^image\//i.test(file.type) && !/\.(jpe?g|png|webp|heic|heif)$/i.test(nome)) throw new Error(`${nome}: tipo di file non accettato`);
  let bmp;
  try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
  catch (e) {
    bmp = await new Promise((ok, ko) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ko(new Error(`${nome}: foto non leggibile`)); im.src = URL.createObjectURL(file); });
  }
  const w = bmp.width, h = bmp.height, k = Math.min(1, 1800 / Math.max(w, h));
  const cv = document.createElement('canvas');
  cv.width = Math.round(w * k); cv.height = Math.round(h * k);
  cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
  const blob = await new Promise(ok => cv.toBlob(ok, 'image/jpeg', 0.78));
  if (!blob) throw new Error(`${nome}: foto non convertita`);
  const usa = file.size < 300 * 1024 && /jpe?g/i.test(file.type) && k === 1 ? file : blob;
  return { nome, content_type: 'image/jpeg', blob: usa, anteprima: URL.createObjectURL(blob) };
}

async function caricamentiAggiungi(input) {
  const scelti = [...(input.files || [])];
  input.value = '';
  const err = document.getElementById('car-err');
  for (const f of scelti) {
    if (Caricamenti.files.length >= 8) { if (err) err.innerHTML = `<div class="car-err">Massimo 8 file per volta.</div>`; break; }
    try { Caricamenti.files.push(await _carPrepara(f)); }
    catch (e) { if (typeof showToast === 'function') showToast(e.message || String(e), false); }
  }
  caricamentiRender();
}

function _carB64(blob) {
  return new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = () => ko(new Error('file non letto')); r.readAsDataURL(blob); });
}
function _carDispositivo() {
  const ua = navigator.userAgent;
  return /Android/i.test(ua) ? 'Android' : /iPhone|iPad/i.test(ua) ? 'iPhone' : /Windows/i.test(ua) ? 'PC Windows' : /Mac/i.test(ua) ? 'Mac' : 'altro';
}

async function caricamentiInvia(btn) {
  const C = Caricamenti;
  if (!C.soccidaId || !C.files.length) return;
  btn.disabled = true; btn.textContent = 'Caricamento…';
  const err = document.getElementById('car-err');
  if (err) err.innerHTML = '';
  C.clientId = C.clientId || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random());
  try {
    const files = [];
    for (const f of C.files) files.push({ nome: f.nome, content_type: f.content_type, base64: await _carB64(f.blob) });
    const r = await fetch(`${SUPABASE_URL}/functions/v1/carica-dal-campo`, {
      method: 'POST',
      headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ responsabile: C.resp, soccida_id: C.soccidaId, nota: C.nota || '',
        dispositivo: _carDispositivo(), client_id: C.clientId, files }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.ok) throw new Error(j.error || `errore ${r.status}`);
    const soc = (C.soccide.find(s => s.id === C.soccidaId) || {});
    C.files.forEach(f => f.anteprima && URL.revokeObjectURL(f.anteprima));
    Object.assign(C, { files: [], nota: '', clientId: null, soccidaId: C.soccide.length === 1 ? C.soccidaId : null });
    await caricamentiCarica(C.resp);
    _carMostraOk(j, soc);
  } catch (e) {
    btn.disabled = false; btn.textContent = '📤 Riprova';
    if (err) err.innerHTML = `<div class="car-err">⚠ Documento NON caricato: ${_carE(e.message || e)}.<br>Controlla la connessione e tocca Riprova: non si crea un doppione.</div>`;
  }
}

function _carMostraOk(j, soc) {
  const el = Caricamenti.el;
  if (!el) return;
  el.innerHTML = `<div class="car-box car-ok">
      <div class="spunta">✓</div>
      <div style="font-size:18px;font-weight:500;">Documento caricato</div>
      <div class="car-meta" style="font-size:13.5px;margin-top:6px;">${_carE(soc.etichetta || soc.nome || j.soccida || '')}
<br>Salvato e controllato. Ruben riceve la notifica.</div>
      <div class="car-reg att" id="car-reg">⏳ Lo sto registrando nel gestionale…</div>
      <button class="car-invia" style="margin-top:18px;" onclick="caricamentiRender()">📤 Carica un altro documento</button>
    </div>${_carElenco()}`;
  if (navigator.vibrate) navigator.vibrate(120);
  _carSegui(j.id, Date.now());
}

// dopo il caricamento: lettura + registrazione nel gestionale (elabora-caricato) in meno di un minuto → esito in diretta
async function _carSegui(id, inizio) {
  const box = document.getElementById('car-reg');
  if (!box) return;   // ha cambiato pagina
  let c = null;
  try { c = (await sb('v_documenti_caricati', `?id=eq.${id}&select=id,stato,collegato_a,esito`))[0]; } catch (e) { c = null; }
  if (c && c.stato !== 'CARICATO') {
    box.className = 'car-reg ' + (c.stato === 'ARCHIVIATO' ? 'ok' : 'warn');
    box.innerHTML = c.stato === 'ARCHIVIATO'
      ? `✓ Registrato: ${_carE(c.collegato_a || '')}${c.esito ? `<small>${_carE(c.esito)}</small>` : ''}<small>Puoi già vederlo nella scheda dell'allevamento.</small>`
      : `⚠ Non registrato in automatico: ${_carE(c.esito || '')}<small>Il documento è salvato: Ruben lo sistema.</small>`;
    await caricamentiCarica(Caricamenti.resp);
    Caricamenti.daRicaricare = true;   // tornando alle soccide la pagina rilegge i dati (presenti, uscite, lotti nuovi)
    return;
  }
  if (Date.now() - inizio > 150000) {
    box.className = 'car-reg att';
    box.innerHTML = `⏳ Ci sta mettendo più del solito: il documento è salvato, la registrazione arriva tra poco.`;
    return;
  }
  setTimeout(() => _carSegui(id, inizio), 4000);
}

// ── PAGINA DI RUBEN: tutti i caricamenti, i nuovi in cima ──
function _carRenderRuben(el) {
  const l = Caricamenti.lista;
  const nuovi = l.filter(c => !c.visto_ruben_at);
  const visti = l.filter(c => c.visto_ruben_at);
  let html = '';
  if (!l.length) html = `<div class="empty">Nessun documento caricato negli ultimi 30 giorni.</div>`;
  if (nuovi.length) html += `<div class="car-lbl" style="margin:6px 2px 8px;">Nuovi · ${nuovi.length}</div>` + nuovi.map(c => _carRiga(c, true)).join('');
  if (visti.length) html += `<div class="car-lbl" style="margin:16px 2px 8px;">Già visti · ultimi 30 giorni</div>` + visti.map(c => _carRiga(c, true)).join('');
  el.innerHTML = html;
  if (Caricamenti.evidenzia) {
    const card = document.getElementById('car-' + Caricamenti.evidenzia);
    Caricamenti.evidenzia = null;
    if (card) { card.scrollIntoView({ block: 'center', behavior: 'smooth' }); card.classList.add('flash'); }
  }
}

async function caricamentiVisto(id, btn) {
  if (btn) { btn.disabled = true; btn.textContent = '…'; }
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/caricamento_visto`, { method: 'POST', headers: SB_H, body: JSON.stringify({ p_id: id }) });
    if (!r.ok) throw new Error(await r.text());
    const c = Caricamenti.lista.find(x => x.id === id);
    if (c) c.visto_ruben_at = new Date().toISOString();
  } catch (e) { if (typeof showToast === 'function') showToast('Errore: ' + (e.message || e), false); }
  caricamentiRender();
  if (typeof renderHome === 'function') renderHome();
}

// numero nell'indirizzo (#caricati-12, dalla notifica) → da evidenziare
function caricamentiDaHash(hash) {
  const m = /^#caricati-(\d+)$/.exec(hash || '');
  if (m) { Caricamenti.evidenzia = Number(m[1]); return true; }
  return hash === '#caricati' || hash === '#carica';
}
