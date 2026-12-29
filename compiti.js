// ── COMPITI DEI RESPONSABILI + NOTIFICHE PUSH (30/11/2026, Ruben) ──
// Ruben dice a Claude in chat i lavori della settimana dopo (carichi, trasferimenti, altro): Claude li scrive
// nella tabella `compiti` e al responsabile arriva una notifica sul telefono. Lui tocca "Confermo" e a Ruben
// arriva la conferma. Carichi e trasferimenti spariscono da soli quando entrano le bolle.
// Dal 29/12/2026 Ruben li inserisce anche da index.html ("+ Nuovo compito", RPC compito_crea / compito_annulla).
// Usato da samuele.html, claudio.html (responsabili) e index.html (Ruben, vede tutti).
// Serve lecorti-shared.js prima (SUPABASE_URL, SB_H, sb, escHtml, showToast) e /sw.js per le notifiche.
const VAPID_PUBLIC = 'BKvVobEKtmsEbdibTUJwwDVcGfldUJRxefwwfX38_yBCJ8HFS2Gc-JClbhv963dP01JZD4T8Wr_jFUZJQ-xNcTY';
const Compiti = { resp: null, lista: [], responsabili: [], caricati: false, el: null, evidenzia: null };

(function compitiCss() {
  const css = `
  .dot-red { background:var(--red); }
  .soccida-card.cmp-home { background:#2C4A6E; border-color:#2C4A6E; color:#F5F3EE; padding-top:14px; padding-bottom:14px; }
  .soccida-card.cmp-home .soc-nome { font-size:17px; font-weight:600; color:#F5F3EE; }
  .soccida-card.cmp-home .soc-meta, .soccida-card.cmp-home .soc-arrow { color:#C9D6E6; }
  .cmp-home-ico { font-size:32px; line-height:1; }
  .cmp-home-n { background:#F5F3EE; color:#2C4A6E; border-radius:20px; padding:3px 10px; font-size:13px; font-weight:700; font-family:var(--mono); }
  .cmp-home-n.rosso { background:var(--red); color:#FFF; } .badge-red { background:var(--red-bg); color:var(--red); }
  .cmp-notif { display:flex; align-items:center; gap:10px; padding:10px 12px; border-radius:var(--radius-lg,10px); margin-bottom:12px; font-size:12.5px; border:0.5px solid var(--border); background:#FFF; }
  .cmp-notif.ok { background:var(--green-bg); border-color:#B8DCC6; color:var(--green); }
  .cmp-notif.warn { background:var(--amber-bg); border-color:#E8C88A; color:var(--amber); }
  .cmp-notif button { margin-left:auto; flex-shrink:0; background:var(--text); color:#F5F3EE; border:none; border-radius:20px; padding:8px 14px; font-family:var(--font); font-size:12.5px; font-weight:500; cursor:pointer; }
  .cmp-sett { font-family:var(--mono); font-size:11px; letter-spacing:.08em; text-transform:uppercase; color:var(--text2); margin:16px 2px 6px; }
  .cmp-giorno { font-size:13px; font-weight:500; margin:10px 2px 6px; color:var(--text); }
  .cmp-giorno.oggi { color:var(--accent); }
  .cmp-card { display:flex; gap:12px; background:#FFF; border:0.5px solid var(--border); border-radius:var(--radius-lg,10px); padding:12px; margin-bottom:8px; }
  .cmp-card.da-confermare { border-color:var(--accent); box-shadow:0 0 0 1px var(--accent2) inset; }
  .cmp-card.flash { animation: cmpFlash 1.6s ease 2; }
  @keyframes cmpFlash { 50% { background:var(--amber-bg); } }
  .cmp-ora { font-family:var(--mono); font-size:17px; font-weight:500; min-width:52px; line-height:1.2; }
  .cmp-ora small { display:block; font-size:10px; color:var(--text3); font-weight:400; }
  .cmp-main { flex:1; min-width:0; }
  .cmp-tit { font-weight:500; font-size:14px; }
  .cmp-meta { font-size:12px; color:var(--text2); margin-top:2px; }
  .cmp-det { font-size:12.5px; margin-top:6px; white-space:pre-wrap; }
  .cmp-azioni { display:flex; gap:8px; align-items:center; margin-top:10px; flex-wrap:wrap; }
  .cmp-btn { background:var(--green); color:#FFF; border:none; border-radius:var(--radius,6px); padding:10px 16px; font-family:var(--font); font-size:14px; font-weight:500; cursor:pointer; }
  .cmp-btn.sec { background:var(--bg2); color:var(--text); }
  .cmp-chip { font-size:11px; padding:3px 9px; border-radius:20px; font-weight:500; white-space:nowrap; }
  .cmp-chip.ok { background:var(--green-bg); color:var(--green); }
  .cmp-chip.att { background:var(--amber-bg); color:var(--amber); }
  .cmp-nuovo { width:100%; margin-bottom:12px; padding:13px; font-size:15px; }
  .cmp-btn.rosso { background:var(--red-bg); color:var(--red); padding:6px 12px; font-size:12.5px; margin-left:auto; }
  .cmp-chip.resp { background:var(--bg2); color:var(--text2); }
  `;
  const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
})();

const _CMP_GG = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
const _CMP_MM = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
function _cmpData(iso) { return new Date(iso + 'T12:00:00'); }
function _cmpIso(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
function _cmpOggi() { return _cmpIso(new Date()); }
function _cmpLunedi(iso) { const d = _cmpData(iso); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return _cmpIso(d); }
function _cmpGiornoLungo(iso) { const d = _cmpData(iso); return `${_CMP_GG[d.getDay()]} ${d.getDate()} ${_CMP_MM[d.getMonth()]}`; }
function _cmpGiornoBreve(iso) { const d = _cmpData(iso); return `${_CMP_GG[d.getDay()].slice(0, 3)} ${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`; }
function _cmpOra(t) { return t ? String(t).slice(0, 5) : ''; }
function _cmpE(s) { return typeof escHtml === 'function' ? escHtml(s) : String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

async function _cmpRpc(nome, args) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${nome}`, { method: 'POST', headers: SB_H, body: JSON.stringify(args) });
  if (!r.ok) throw new Error(await r.text());
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}

// carica i compiti aperti (Ruben: di tutti; responsabile: solo i suoi)
async function compitiCarica(resp) {
  Compiti.resp = resp;
  const filtro = resp === 'RUBEN' ? '' : `&responsabile=eq.${resp}`;
  try {
    const [lista, resps] = await Promise.all([
      sb('compiti', `?stato=in.(DA_CONFERMARE,CONFERMATO)${filtro}&select=*,soccide(nome),lotti(codice)&order=data.asc,ora.asc.nullslast,id.asc`),
      sb('compiti_responsabili', '?select=codice,nome'),
    ]);
    Compiti.lista = (Array.isArray(lista) ? lista : [])
      .sort((a, b) => a.data.localeCompare(b.data) || String(a.ora || '99').localeCompare(String(b.ora || '99')) || a.id - b.id);
    Compiti.responsabili = Array.isArray(resps) ? resps : [];
    Compiti.caricati = true;
  } catch (e) { Compiti.lista = []; Compiti.caricati = false; }
  compitiNotificheInit();
  return Compiti.lista;
}

// riquadro per la home della pagina (stesso markup delle altre card: soccida-card)
// evidenza = true (samuele.html, claudio.html): colore e icona grande, diverso dalle schede degli allevamenti (Ruben 02/12/2026)
function compitiCardHome(onclick, evidenza) {
  if (!Compiti.caricati) return '';
  const l = Compiti.lista;
  const daConf = l.filter(c => c.stato === 'DA_CONFERMARE').length;
  const pross = l.find(c => c.data >= _cmpOggi());
  const meta = !l.length ? 'nessun lavoro in programma'
    : [daConf ? (daConf === 1 ? '1 da confermare' : `${daConf} da confermare`) : `${l.length} in programma`,
       pross ? `prossimo ${_cmpGiornoBreve(pross.data)}${pross.ora ? ' ore ' + _cmpOra(pross.ora) : ''}` : ''].filter(Boolean).join(' · ');
  const dot = daConf ? 'dot-red' : l.length ? 'dot-green' : 'dot-gray';
  const badge = daConf ? `<span class="soc-badge badge-red">${daConf}</span>` : l.length ? `<span class="soc-badge badge-green">${l.length}</span>` : '';
  if (evidenza) {
    const chip = daConf ? `<span class="cmp-home-n rosso">${daConf}</span>` : l.length ? `<span class="cmp-home-n">${l.length}</span>` : '';
    return `<div class="soccida-card cmp-home" onclick="${onclick}" style="margin-bottom:8px;">
      <div class="cmp-home-ico">📅</div>
      <div class="soc-main"><div class="soc-nome">Compiti</div><div class="soc-meta">${meta}</div></div>
      ${chip}<span class="soc-arrow">&#8250;</span>
    </div>`;
  }
  return `<div class="soccida-card" onclick="${onclick}" style="margin-bottom:8px;">
      <div class="dot ${dot}"></div>
      <div class="soc-main"><div class="soc-nome">📅 Compiti</div><div class="soc-meta">${meta}</div></div>
      ${badge}<span class="soc-arrow">&#8250;</span>
    </div>`;
}

function _cmpMeta(c) {
  return [c.soccide && c.soccide.nome, c.lotti && c.lotti.codice ? 'lotto ' + c.lotti.codice : '',
    c.camion ? (c.camion === 1 ? '1 camion' : c.camion + ' camion') : '', c.capi ? c.capi + ' capi' : '',
    c.destinazione ? '→ ' + c.destinazione : ''].filter(Boolean).map(_cmpE).join(' · ');
}

function _cmpCard(c) {
  const ruben = Compiti.resp === 'RUBEN';
  const nomeResp = (Compiti.responsabili.find(r => r.codice === c.responsabile) || {}).nome || c.responsabile;
  const arrivo = c.sottotipo === 'ARRIVO';
  const tipo = arrivo ? '📥 Arrivo' : c.sottotipo === 'PICCOLI' ? '🐷 Carico piccoli' : c.sottotipo === 'GRASSI' ? '🐖 Carico grassi' : c.tipo === 'CARICO' ? '🚚 Carico' : c.tipo === 'TRASFERIMENTO' ? '🔁 Trasferimento' : '📋';
  let azioni = '';
  if (c.stato === 'DA_CONFERMARE') {
    azioni = ruben ? `<span class="cmp-chip att">⏳ ${_cmpE(nomeResp)} non ha ancora confermato</span>`
      : `<button class="cmp-btn" onclick="compitiConferma(${c.id}, this)">✅ Confermo</button>`;
  } else {
    const quando = c.confermato_at ? new Date(c.confermato_at).toLocaleString('it-IT', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
    azioni = `<span class="cmp-chip ok">✓ Confermato${ruben ? ' da ' + _cmpE(nomeResp) : ''}${quando ? ' il ' + quando : ''}</span>`;
  }
  if (c.tipo === 'ALTRO' && !ruben) azioni += `<button class="cmp-btn sec" onclick="compitiFatto(${c.id}, this)">Fatto</button>`;
  if (c.tipo !== 'ALTRO' || arrivo) azioni += `<span class="cmp-chip resp">si chiude con la bolla</span>`;
  if (ruben) azioni += `<button class="cmp-btn rosso" onclick="compitiAnnulla(${c.id}, this)">Annulla</button>`;
  return `<div class="cmp-card${c.stato === 'DA_CONFERMARE' ? ' da-confermare' : ''}" id="cmp-${c.id}">
      <div class="cmp-ora">${c.ora ? _cmpOra(c.ora) : '—'}<small>${c.tipo === 'ALTRO' && !arrivo ? '' : tipo.split(' ')[0]}</small></div>
      <div class="cmp-main">
        <div class="cmp-tit">${_cmpE(c.titolo)}</div>
        <div class="cmp-meta">${_cmpMeta(c)}${ruben ? ` · <b>${_cmpE(nomeResp)}</b>` : ''}</div>
        ${c.dettagli ? `<div class="cmp-det">${_cmpE(c.dettagli)}</div>` : ''}
        <div class="cmp-azioni">${azioni}</div>
      </div>
    </div>`;
}

// calendario: giorni passati ancora aperti, questa settimana, settimana prossima, più avanti
function compitiRender(el) {
  if (el) Compiti.el = el;
  el = Compiti.el;
  if (!el) return;
  const oggi = _cmpOggi(), lun = _cmpLunedi(oggi);
  const lunProx = (() => { const d = _cmpData(lun); d.setDate(d.getDate() + 7); return _cmpIso(d); })();
  const lunDopo = (() => { const d = _cmpData(lun); d.setDate(d.getDate() + 14); return _cmpIso(d); })();
  const gruppi = [
    ['Giorni passati · in attesa della bolla', c => c.data < oggi],
    ['Questa settimana', c => c.data >= oggi && c.data < lunProx],
    ['Settimana prossima', c => c.data >= lunProx && c.data < lunDopo],
    ['Più avanti', c => c.data >= lunDopo],
  ];
  let html = `<div id="cmp-notif"></div>`;
  if (Compiti.resp === 'RUBEN') html += `<button class="cmp-btn cmp-nuovo" onclick="compitiNuovo()">+ Nuovo compito</button>`;
  if (!Compiti.lista.length) html += `<div class="empty">Nessun lavoro in programma. ✓</div>`;
  for (const [titolo, f] of gruppi) {
    const righe = Compiti.lista.filter(f);
    if (!righe.length) continue;
    html += `<div class="cmp-sett">${titolo}</div>`;
    let giorno = null;
    for (const c of righe) {
      if (c.data !== giorno) {
        giorno = c.data;
        html += `<div class="cmp-giorno${c.data === oggi ? ' oggi' : ''}">${c.data === oggi ? 'Oggi · ' : ''}${_cmpGiornoLungo(c.data)}</div>`;
      }
      html += _cmpCard(c);
    }
  }
  el.innerHTML = html;
  compitiNotificheStato();
  if (Compiti.evidenzia) {
    const card = document.getElementById('cmp-' + Compiti.evidenzia);
    Compiti.evidenzia = null;
    if (card) { card.scrollIntoView({ block: 'center', behavior: 'smooth' }); card.classList.add('flash'); }
  }
}

async function compitiConferma(id, btn) {
  if (btn) { btn.disabled = true; btn.textContent = 'Invio…'; }
  try {
    const r = await _cmpRpc('conferma_compito', { p_id: id });
    const i = Compiti.lista.findIndex(c => c.id === id);
    if (i >= 0 && r) Compiti.lista[i] = { ...Compiti.lista[i], stato: r.stato, confermato_at: r.confermato_at };
    if (typeof showToast === 'function') showToast('✓ Confermato: Ruben riceve la conferma', true);
  } catch (e) {
    if (typeof showToast === 'function') showToast('Errore: ' + (e.message || e), false);
  }
  compitiRender();
}

async function compitiFatto(id, btn) {
  if (btn) { btn.disabled = true; btn.textContent = 'Invio…'; }
  try {
    await _cmpRpc('compito_fatto', { p_id: id });
    Compiti.lista = Compiti.lista.filter(c => c.id !== id);
    if (typeof showToast === 'function') showToast('✓ Fatto', true);
  } catch (e) {
    if (typeof showToast === 'function') showToast('Errore: ' + (e.message || e), false);
  }
  compitiRender();
}

// ── NUOVO COMPITO DA INDEX (29/12/2026, Ruben: carico grassi o piccoli, arrivo, soccida, orario, note) ──
// Stessa finestra del calendario carichi (classi .car-*, da carichi.js, caricato in index.html).
const _CMP_VOCI = [['GRASSI', '🐖 Carico grassi', 'g'], ['PICCOLI', '🐷 Carico piccoli', 's'], ['ARRIVO', '📥 Arrivo', 'v'], ['ALTRO', '📋 Altro', 'i']];

async function compitiNuovo() {
  if (document.getElementById('cmp-ov')) return;
  const ov = document.createElement('div');
  ov.className = 'car-ov'; ov.id = 'cmp-ov';
  ov.onclick = e => { if (e.target === ov) compitiNuovoChiudi(); };
  ov.innerHTML = '<div class="car-mod"><div class="loading">Caricamento...</div></div>';
  document.body.appendChild(ov);
  const [resps, soccide] = await Promise.all([
    sb('compiti_responsabili', '?codice=neq.RUBEN&select=codice,nome,soccide&order=nome.desc'),
    sb('soccide', '?attiva=eq.true&select=id,nome&order=nome'),
  ]);
  if (!resps.length || !soccide.length) {
    compitiNuovoChiudi();
    if (typeof showToast === 'function') showToast('Senza rete non si può inserire, riprova', false);
    return;
  }
  Compiti.modResp = resps; Compiti.modSoc = soccide;
  const domani = (() => { const d = new Date(); d.setDate(d.getDate() + 1); return _cmpIso(d); })();
  const radio = (nome, val, testo, cls, on) => `<label class="${cls}${on ? ' on' : ''}"><input type="radio" name="${nome}" value="${_cmpE(val)}"${on ? ' checked' : ''} onchange="_cmpModUi(this)">${_cmpE(testo)}</label>`;
  ov.innerHTML = `<div class="car-mod">
    <h3>Nuovo compito<button onclick="compitiNuovoChiudi()" aria-label="Chiudi">×</button></h3>
    <div class="car-f"><label>A chi</label><div class="car-tipi">${resps.map((r, i) => radio('cmp-resp', r.codice, r.nome, 'g', i === 0)).join('')}</div></div>
    <div class="car-f"><label>Cosa</label><div class="car-tipi">${_CMP_VOCI.map((v, i) => radio('cmp-voce', v[0], v[1], v[2], i === 0)).join('')}</div></div>
    <div class="car-f"><label>Soccida</label><select id="cmp-soc"></select></div>
    <div class="car-f" id="cmp-blocco-mac"><label>Macello di destinazione</label><select id="cmp-mac" onchange="_cmpMacUi()"><option value="">— scegli —</option>${CAR_MACELLI_BASE.map(m => `<option>${_cmpE(m)}</option>`).join('')}<option value="ALTRO">Altro (scrivi)</option></select>
      <input id="cmp-mac-altro" placeholder="nome del macello" maxlength="80" autocomplete="off" style="display:none;margin-top:6px"></div>
    <div class="car-f2">
      <div class="car-f"><label>Giorno</label><input type="date" id="cmp-data" min="${_cmpOggi()}" value="${domani}"></div>
      <div class="car-f"><label>Ora (facoltativa)</label><input type="time" id="cmp-ora"></div>
    </div>
    <div class="car-f" id="cmp-blocco-cam"><label>Camion</label><input type="number" id="cmp-cam" min="1" max="20" inputmode="numeric" value="1"></div>
    <div class="car-f"><label id="cmp-note-lab">Note (facoltative)</label><textarea id="cmp-note" rows="3" maxlength="1000"></textarea></div>
    <div class="car-err" id="cmp-err" style="display:none"></div>
    <div class="car-mod-az"><button class="car-btn" id="cmp-salva" onclick="compitiSalva()">Assegna</button></div></div>`;
  _cmpModUi();
}
function compitiNuovoChiudi() { const o = document.getElementById('cmp-ov'); if (o) o.remove(); }
function _cmpModVal(n) { return (document.querySelector(`#cmp-ov input[name="${n}"]:checked`) || {}).value; }

// prima le soccide del responsabile scelto, poi tutte le altre
function _cmpModUi(tocco) {
  document.querySelectorAll('#cmp-ov .car-tipi label').forEach(l => l.classList.toggle('on', l.querySelector('input').checked));
  const altro = _cmpModVal('cmp-voce') === 'ALTRO';
  document.getElementById('cmp-blocco-cam').style.display = altro ? 'none' : '';
  document.getElementById('cmp-blocco-mac').style.display = _cmpModVal('cmp-voce') === 'GRASSI' ? '' : 'none';
  document.getElementById('cmp-note-lab').textContent = altro ? 'Cosa deve fare' : 'Note (facoltative)';
  if (tocco && tocco.name !== 'cmp-resp') return;
  const sel = document.getElementById('cmp-soc'), prima = sel.value;
  const sue = (Compiti.modResp.find(r => r.codice === _cmpModVal('cmp-resp')) || {}).soccide || [];
  const opz = l => l.map(s => `<option value="${s.id}">${_cmpE(s.nome)}</option>`).join('');
  sel.innerHTML = `<option value="">— scegli —</option>${opz(Compiti.modSoc.filter(s => sue.includes(s.nome)))}<optgroup label="Altre soccide">${opz(Compiti.modSoc.filter(s => !sue.includes(s.nome)))}</optgroup>`;
  sel.value = prima;
}

function _cmpMacUi() { document.getElementById('cmp-mac-altro').style.display = document.getElementById('cmp-mac').value === 'ALTRO' ? '' : 'none'; }

// errore dentro la finestra: l'avviso in basso coprirebbe il bottone Assegna
function _cmpModErr(m) { const e = document.getElementById('cmp-err'); if (e) { e.textContent = m; e.style.display = m ? '' : 'none'; } }

async function compitiSalva() {
  const g = x => document.getElementById(x).value.trim();
  const voce = _cmpModVal('cmp-voce'), altro = voce === 'ALTRO';
  if (!altro && !g('cmp-soc')) return _cmpModErr('Scegli la soccida');
  const mac = voce !== 'GRASSI' ? null : g('cmp-mac') === 'ALTRO' ? g('cmp-mac-altro').toUpperCase() : g('cmp-mac');
  if (voce === 'GRASSI' && !mac) return _cmpModErr('Scegli il macello');
  if (!g('cmp-data')) return _cmpModErr('Manca il giorno');
  if (altro && !g('cmp-note')) return _cmpModErr('Scrivi cosa deve fare');
  const resp = _cmpModVal('cmp-resp'), nome = (Compiti.modResp.find(r => r.codice === resp) || {}).nome;
  _cmpModErr('');
  const b = document.getElementById('cmp-salva'); b.disabled = true; b.textContent = 'Invio…';
  try {
    const r = await _cmpRpc('compito_crea', {
      p_responsabile: resp, p_voce: voce, p_soccida_id: g('cmp-soc') ? +g('cmp-soc') : null, p_data: g('cmp-data'), p_destinazione: mac,
      p_ora: g('cmp-ora') || null, p_camion: altro ? null : Math.max(1, +g('cmp-cam') || 1), p_note: g('cmp-note') || null,
    });
    if (!r || !r.id) throw new Error('compito non salvato');
    compitiNuovoChiudi();
    showToast(`✓ Compito assegnato a ${nome}`, true);
    Compiti.evidenzia = r.id;
    await compitiCarica('RUBEN');
    compitiRender();
  } catch (e) {
    b.disabled = false; b.textContent = 'Assegna';
    let m = e.message || ''; try { m = JSON.parse(m).message || m; } catch (_) { /* testo semplice */ }
    _cmpModErr('Non salvato: ' + m);
  }
}

async function compitiAnnulla(id, btn) {
  const c = Compiti.lista.find(x => x.id === id);
  if (!c || !confirm(`Annullare "${c.titolo}" di ${_cmpGiornoLungo(c.data)}? Sparisce anche al responsabile, che non riceve nessun avviso.`)) return;
  if (btn) btn.disabled = true;
  try {
    await _cmpRpc('compito_annulla', { p_id: id });
    Compiti.lista = Compiti.lista.filter(x => x.id !== id);
    showToast('Compito annullato', true);
  } catch (e) { showToast('Errore, riprova', false); }
  compitiRender();
}

// numero del compito nell'indirizzo (#compito-12, dalla notifica) → da evidenziare
function compitiDaHash(hash) {
  const m = /^#compito-(\d+)$/.exec(hash || '');
  if (m) { Compiti.evidenzia = Number(m[1]); return true; }
  return hash === '#compiti';
}

// ── NOTIFICHE PUSH ──
function _cmpSupporto() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
    const ios = /iPhone|iPad/i.test(navigator.userAgent);
    return ios ? 'ios' : 'no';
  }
  return 'si';
}
function _cmpB64(s) {
  const p = '='.repeat((4 - s.length % 4) % 4);
  const b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(b, c => c.charCodeAt(0));
}
function _cmpDispositivo() {
  const ua = navigator.userAgent;
  const so = /Android/i.test(ua) ? 'Android' : /iPhone|iPad/i.test(ua) ? 'iPhone' : /Windows/i.test(ua) ? 'PC Windows' : /Mac/i.test(ua) ? 'Mac' : 'altro';
  const app = window.matchMedia('(display-mode: standalone)').matches ? 'app' : 'browser';
  return `${so} · ${app}`;
}

// all'apertura: registra il service worker e, se il permesso c'è già, rinnova l'iscrizione (gli indirizzi push possono cambiare)
let _cmpInit = false;
async function compitiNotificheInit() {
  if (_cmpInit || _cmpSupporto() !== 'si') return;
  _cmpInit = true;
  navigator.serviceWorker.addEventListener('message', ev => {
    if (ev.data && ev.data.tipo === 'apri') {
      const u = new URL(ev.data.url);
      if (u.hash) { location.hash = u.hash; window.dispatchEvent(new HashChangeEvent('hashchange')); }
    }
  });
  try {
    const reg = await navigator.serviceWorker.register('/sw.js');
    if (Notification.permission === 'granted') await _cmpIscrivi(reg);
  } catch (e) { /* senza service worker la pagina funziona lo stesso */ }
}

async function _cmpIscrivi(reg) {
  reg = reg || await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: _cmpB64(VAPID_PUBLIC) });
  const j = sub.toJSON();
  await _cmpRpc('push_iscrivi', { p_responsabile: Compiti.resp, p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth, p_dispositivo: _cmpDispositivo() });
  return sub;
}

async function compitiNotificheStato() {
  const box = document.getElementById('cmp-notif');
  if (!box) return;
  const sup = _cmpSupporto();
  if (sup === 'ios') { box.innerHTML = `<div class="cmp-notif warn">🔔 Su iPhone le notifiche arrivano solo dall'icona: Condividi → "Aggiungi alla schermata Home", poi apri da lì.</div>`; return; }
  if (sup === 'no') { box.innerHTML = `<div class="cmp-notif warn">🔔 Questo browser non riceve notifiche: apri la pagina con Chrome.</div>`; return; }
  if (Notification.permission === 'denied') {
    box.innerHTML = `<div class="cmp-notif warn">🔕 Notifiche bloccate su questo telefono. Chrome → ⋮ → Impostazioni → Impostazioni sito → Notifiche → consenti lecorti.vercel.app</div>`; return;
  }
  let iscritto = false;
  if (Notification.permission === 'granted') {
    try {
      const reg = await navigator.serviceWorker.getRegistration('/');
      const sub = reg && await reg.pushManager.getSubscription();
      iscritto = !!(sub && await _cmpRpc('push_stato', { p_endpoint: sub.endpoint }));
    } catch (e) { iscritto = false; }
  }
  box.innerHTML = iscritto
    ? `<div class="cmp-notif ok">🔔 Notifiche attive su questo telefono<button class="cmp-btn sec" style="padding:6px 12px;font-size:12px;" onclick="compitiNotificaProva(this)">Prova</button></div>`
    : `<div class="cmp-notif">🔔 Ricevi i nuovi lavori sul telefono<button onclick="compitiAttivaNotifiche(this)">Attiva notifiche</button></div>`;
}

async function compitiAttivaNotifiche(btn) {
  if (btn) { btn.disabled = true; btn.textContent = 'Attivo…'; }
  try {
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') throw new Error('permesso non dato');
    const reg = await navigator.serviceWorker.register('/sw.js');
    await navigator.serviceWorker.ready;
    await _cmpIscrivi(reg);
    _cmpInit = true;
    if (typeof showToast === 'function') showToast('✓ Notifiche attive', true);
    reg.showNotification('Le Corti', { body: 'Notifiche attive: qui arriveranno i lavori da fare.', icon: '/img/icona-lecorti-192.png', badge: '/img/badge-96.png' });
  } catch (e) {
    if (typeof showToast === 'function') showToast('Notifiche non attivate: ' + (e.message || e), false);
  }
  compitiNotificheStato();
}

// notifica di prova mostrata dal telefono stesso (non passa dal server)
async function compitiNotificaProva(btn) {
  try {
    const reg = await navigator.serviceWorker.ready;
    await reg.showNotification('📅 Prova', { body: 'Le notifiche funzionano.', icon: '/img/icona-lecorti-192.png', badge: '/img/badge-96.png', tag: 'prova' });
  } catch (e) { if (typeof showToast === 'function') showToast('Errore: ' + (e.message || e), false); }
}
