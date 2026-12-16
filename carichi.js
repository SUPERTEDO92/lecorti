// ── CALENDARIO CARICHI DELLA SETTIMANA (03/12/2026, Ruben) ──
// Ruben inserisce i viaggi da index.html (pagina "🚚 Carichi"), il titolare li vede in sola lettura
// da calendario.html: settimana da lunedì a domenica, per ogni giorno i viaggi in ordine
// (1° viaggio FEROLDA → ANNONI ...). È solo la previsione della settimana: niente spunte dalle bolle
// Tabella `carichi_calendario` (script sql/carichi_calendario.sql nel repo lecorti-docs-tmp).
// Serve lecorti-shared.js prima (SUPABASE_URL, SB_H, sb, escHtml, showToast).
const Carichi = { el: null, modifica: false, lunedi: null, righe: [], uscite: [], soccide: [], macelli: [] };
const CAR_MACELLI_BASE = ['ANNONI', 'FRATELLI CAPPOLA', 'OPAS Alimentare', 'AGRICOLA TRE VALLI', 'SASSI', 'PINI ITALIA', 'GHINZELLI', 'ROVESCALA', 'SORAL'];

(function carichiCss() {
  const css = `
  .car-wrap, .car-ov { --c-blu:#2C4A6E; --c-blu2:#E8EEF5; --c-ok:#2A7A4B; --c-okbg:#EBF5EF; --c-bordo:#D8D4CB; --c-t2:#6B6860; --c-t3:#A0A090; }
  .car-testa { display:flex; align-items:center; gap:8px; margin-bottom:6px; }
  .car-freccia { width:34px; height:34px; flex-shrink:0; border-radius:50%; border:0.5px solid var(--c-bordo); background:#FFF; font-size:20px; cursor:pointer; color:#1A1A18; }
  .car-freccia:active { background:#EDEAE3; }
  .car-sett { flex:1; text-align:center; min-width:0; }
  .car-sett-t { font-size:15px; font-weight:600; white-space:nowrap; }
  .car-sett-s { font-size:11px; color:var(--c-t2); margin-top:0; }
  .car-oggi-btn { border:none; background:none; color:var(--c-blu); font-size:12px; font-weight:600; cursor:pointer; padding:2px 6px; text-decoration:underline; }
  .car-riep { display:flex; gap:6px; margin-bottom:12px; }
  .car-riep div { flex:1; background:#FFF; border:0.5px solid var(--c-bordo); border-radius:10px; padding:8px 6px; text-align:center; }
  .car-riep b { display:block; font-size:18px; font-family:'SF Mono','Fira Code',monospace; color:var(--c-blu); }
  .car-riep span { font-size:11px; color:var(--c-t2); }
  .car-giorni { display:grid; grid-template-columns:1fr; gap:5px; }
  @media (min-width: 980px) { .car-giorni.largo { grid-template-columns:repeat(7, minmax(0,1fr)); gap:6px; } .car-giorni.largo .car-g { min-height:220px; } }
  .car-g { background:#FFF; border:0.5px solid var(--c-bordo); border-radius:10px; overflow:hidden; display:flex; flex-direction:column; }
  .car-g.oggi { border-color:var(--c-blu); box-shadow:0 0 0 1.5px var(--c-blu); }
  .car-g.passato { opacity:.72; }
  .car-gh { display:flex; align-items:center; gap:8px; padding:4px 6px 4px 10px; min-height:32px; background:#F5F3EE; border-bottom:0.5px solid var(--c-bordo); }
  .car-g.oggi .car-gh { background:var(--c-blu); color:#FFF; }
  .car-gh-nome { font-size:13.5px; font-weight:600; text-transform:capitalize; }
  .car-gh-data { font-size:12px; color:var(--c-t2); }
  .car-g.oggi .car-gh-data { color:#C9D6E6; }
  .car-gh-n { margin-left:auto; font-size:11px; font-weight:600; background:var(--c-blu2); color:var(--c-blu); border-radius:20px; padding:2px 8px; }
  .car-g.oggi .car-gh-n { background:#FFF; }
  .car-gb { padding:5px; display:flex; flex-direction:column; gap:4px; flex:1; }
  .car-gb:empty { display:none; }
  .car-gh-add { margin-left:auto; border:1px dashed var(--c-bordo); background:#FFF; color:var(--c-blu); border-radius:14px; padding:2px 10px; font-size:12px; font-weight:600; cursor:pointer; font-family:inherit; line-height:20px; }
  .car-g.oggi .car-gh-add { border-color:#FFF; }
  .car-vuoto { font-size:12px; color:var(--c-t3); padding:2px 4px; }
  .car-v { border:0.5px solid var(--c-bordo); border-left:5px solid var(--c-blu); border-radius:8px; padding:5px 9px; background:#FFF; }
  .car-v.grassi { background:#E3F2E8; border-color:#A9D3B8; border-left-color:#2A7A4B; }
  .car-v.suinetti { background:#FFF3C4; border-color:#EBCF6A; border-left-color:#D4A000; }
  .car-v.fatto { opacity:.85; }
  .car-v.tocca { cursor:pointer; } .car-v.tocca:active { background:#EDEAE3; }
  .car-v-n { font-size:10.5px; font-weight:700; letter-spacing:.06em; text-transform:uppercase; color:var(--c-blu); display:flex; gap:6px; align-items:center; }
  .car-v.grassi .car-v-n { color:#1F6B3E; } .car-v.suinetti .car-v-n { color:#8A6500; }
  .car-v-tipo { font-size:10px; font-weight:700; letter-spacing:.04em; border-radius:20px; padding:1px 7px; }
  .car-v.visita { background:#FBE3E0; border-color:#EBA9A1; border-left-color:#C0392B; }
  .car-v.scarti { background:#E3EFF9; border-color:#A9CBE6; border-left-color:#1F6FA8; }
  .car-v.scarti .car-v-n { color:#15527E; } .car-v.scarti .car-v-tipo { background:#1F6FA8; color:#FFF; }
  .car-v.impegno { background:#EFE9F8; border-color:#C9B8E6; border-left-color:#6B4FA0; }
  .car-v.impegno .car-v-n { color:#4E3780; } .car-v.impegno .car-v-tipo { background:#6B4FA0; color:#FFF; }
  .car-v.visita .car-v-n { color:#9A2A1F; } .car-v.visita .car-v-tipo { background:#C0392B; color:#FFF; }
  .car-v.grassi .car-v-tipo { background:#2A7A4B; color:#FFF; } .car-v.suinetti .car-v-tipo { background:#D4A000; color:#FFF; }
  .car-leg { display:flex; flex-wrap:wrap; gap:2px 10px; justify-content:center; font-size:11px; color:var(--c-t2); margin:0 0 6px; }
  .car-leg span { white-space:nowrap; }
  .car-leg i { display:inline-block; width:9px; height:9px; border-radius:2px; vertical-align:-1px; margin-right:4px; }
  .car-tipi { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
  .car-tipi label { flex:1; text-align:center; line-height:1.2; display:flex; align-items:center; justify-content:center; gap:6px; padding:11px 8px; border-radius:8px; border:1.5px solid #D8D4CB; background:#FFF; font-size:14px; font-weight:600; color:#1A1A18; cursor:pointer; margin:0; }
  .car-tipi input { display:none; }
  .car-tipi label.g.on { background:#E3F2E8; border-color:#2A7A4B; color:#1F6B3E; }
  .car-tipi label.sc { grid-column:span 2; }
  .car-tipi label.sc.on { background:#E3EFF9; border-color:#1F6FA8; color:#15527E; }
  .car-tipi label.i.on { background:#EFE9F8; border-color:#6B4FA0; color:#4E3780; }
  .car-tipi label.v.on { background:#FBE3E0; border-color:#C0392B; color:#9A2A1F; }
  .car-tipi label.s.on { background:#FFF3C4; border-color:#D4A000; color:#8A6500; }
  .car-v-ora { margin-left:auto; font-family:'SF Mono','Fira Code',monospace; font-size:12px; color:#1A1A18; letter-spacing:0; }
  .car-v-tit { font-size:14px; font-weight:600; margin-top:1px; line-height:1.3; word-break:break-word; }
  .car-v-tit .fr { color:var(--c-t3); font-weight:400; margin:0 3px; }
  .car-v-meta { font-size:12px; color:var(--c-t2); margin-top:1px; }
  .car-v-note { font-size:12px; margin-top:2px; white-space:pre-wrap; color:#1A1A18; }
  .car-v-cam { font-size:15px; font-weight:800; margin-top:1px; letter-spacing:.01em; }
  .car-v-cam .capi { font-size:12px; font-weight:400; color:var(--c-t2); margin-left:6px; }
  .car-v-ok.parz { background:#9A6010; }
  .car-v-ok { display:inline-block; font-size:11.5px; color:#FFF; background:var(--c-ok); border-radius:20px; padding:2px 8px; font-weight:600; margin-top:5px; }
  .car-add { border:1px dashed var(--c-bordo); background:none; border-radius:8px; padding:8px; font-size:12.5px; color:var(--c-blu); font-weight:600; cursor:pointer; font-family:inherit; }
  .car-add:active { background:#EDEAE3; }
  .car-azioni-top { display:flex; justify-content:flex-end; gap:8px; margin-bottom:10px; }
  .car-btn { background:var(--c-blu); color:#FFF; border:none; border-radius:8px; padding:10px 16px; font-family:inherit; font-size:14px; font-weight:600; cursor:pointer; }
  .car-btn.sec { background:#EDEAE3; color:#1A1A18; } .car-btn.rosso { background:#FBEAE8; color:#C0392B; }
  .car-copia { background:#FFF5DC; color:#7A5A00; border-radius:10px; padding:8px 12px; font-size:12.5px; margin-bottom:10px; text-align:center; }
  .car-err { background:#FBEAE8; color:#C0392B; border-radius:10px; padding:12px; font-size:13px; }
  /* finestra di inserimento */
  .car-ov { position:fixed; inset:0; background:rgba(26,26,24,.45); z-index:300; display:flex; align-items:flex-end; justify-content:center; }
  @media (min-width: 640px) { .car-ov { align-items:center; } }
  .car-mod { background:#F5F3EE; width:100%; max-width:480px; max-height:92vh; overflow-y:auto; border-radius:16px 16px 0 0; padding:16px 16px 22px; }
  @media (min-width: 640px) { .car-mod { border-radius:16px; } }
  .car-mod h3 { font-size:17px; margin-bottom:12px; display:flex; align-items:center; }
  .car-mod h3 button { margin-left:auto; border:none; background:none; font-size:24px; cursor:pointer; color:#6B6860; }
  .car-f { margin-bottom:10px; }
  .car-f label { display:block; font-size:12px; color:#6B6860; margin-bottom:4px; }
  .car-f input, .car-f select, .car-f textarea { width:100%; padding:11px 10px; border:0.5px solid #D8D4CB; border-radius:8px; font-size:16px; font-family:inherit; background:#FFF; color:#1A1A18; }
  .car-f2 { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
  .car-mod-az { display:flex; gap:8px; margin-top:14px; }
  .car-mod-az .car-btn { flex:1; }
  @media print {
    .car-freccia, .car-oggi-btn, .car-azioni-top, .car-add { display:none !important; }
    .car-giorni.largo { grid-template-columns:repeat(7, minmax(0,1fr)) !important; gap:4px !important; }
    .car-g { break-inside:avoid; } .car-g.passato { opacity:1; }
  }
  `;
  const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
})();

const _CAR_GG = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
const _CAR_MM = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
const _CAR_ORD = ['1°', '2°', '3°', '4°', '5°', '6°', '7°', '8°', '9°', '10°'];
function _carD(iso) { return new Date(iso + 'T12:00:00'); }
function _carIso(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
function _carOggi() { return _carIso(new Date()); }
function _carLunedi(iso) { const d = _carD(iso); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return _carIso(d); }
function _carPiu(iso, n) { const d = _carD(iso); d.setDate(d.getDate() + n); return _carIso(d); }
function _carE(s) { return typeof escHtml === 'function' ? escHtml(s) : String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function _carNumSett(iso) { const d = _carD(iso); d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7)); const g = new Date(d.getFullYear(), 0, 4); return 1 + Math.round(((d - g) / 864e5 - 3 + ((g.getDay() + 6) % 7)) / 7); }
// suinetti: partenza scritta a mano (Ruben 03/12/2026: "non sempre sono tutti uguali"), altrimenti l'allevamento scelto
function _carPartenza(r) { return (r.tipo === 'SUINETTI' && r.partenza) ? r.partenza : _carSocNome(r.soccida_id); }
function _carSocNome(id) { return (Carichi.soccide.find(s => s.id === id) || {}).nome || ''; }

// el = contenitore, opz.modifica = true in index.html (Ruben inserisce), false in calendario.html (titolare)
async function carichiRender(el, opz = {}) {
  Carichi.el = el; Carichi.modifica = !!opz.modifica; Carichi.largo = opz.largo !== false;
  if (!Carichi.lunedi) {
    let start = _carOggi();
    const m = /[?&#]settimana=(\d{4}-\d{2}-\d{2})/.exec(location.search + location.hash);
    if (m) start = m[1];
    Carichi.lunedi = _carLunedi(start);
  }
  const dal = Carichi.lunedi, al = _carPiu(dal, 6);
  // 16/12/2026: copia della settimana sul telefono. Si mostra subito quella dell'ultima volta,
  // poi arrivano i dati veri. Senza rete resta la copia con scritto di quando è.
  const chiave = `/__dati/carichi-${dal}.json`;
  const copia = await _carCopia(chiave);
  if (Carichi.lunedi !== dal) return;
  const giaVista = Carichi.settimanaCaricata === dal;   // ricarica della stessa settimana: niente copia né "Caricamento"
  if (giaVista) { /* resta a schermo quella che c'è */ }
  else if (copia) {
    Carichi.righe = copia.righe || []; if (!Carichi.soccide.length) Carichi.soccide = copia.soccide || [];
    Carichi.copiaTs = copia.ts; Carichi.inAggiornamento = true; _carDisegna();
  } else el.innerHTML = '<div class="car-wrap"><div class="loading">Caricamento...</div></div>';
  const err0 = (window._sbErroriTab || []).length, silenzioPrima = window._sbSilenzioso;
  window._sbSilenzioso = true;
  let righe, soccide;
  try {
    [righe, soccide] = await Promise.all([
      sb('carichi_calendario', `?data=gte.${dal}&data=lte.${al}&select=*&order=data.asc,ora.asc.nullslast,id.asc`),
      Carichi.soccide.length ? Promise.resolve(Carichi.soccide) : sb('soccide', '?select=id,nome,attiva,tipo&order=nome.asc'),
    ]);
  } catch (e) { righe = null; }
  window._sbSilenzioso = silenzioPrima;
  if (Carichi.lunedi !== dal) return;   // nel frattempo si è passati a un'altra settimana
  const fallita = righe === null || (window._sbErroriTab || []).length > err0;
  Carichi.inAggiornamento = false;
  if (fallita) {
    if (giaVista) { if (!Carichi.copiaTs) Carichi.copiaTs = Carichi.vistaTs; _carDisegna(); return; }
    if (copia) { _carDisegna(); return; }   // resta la copia, con "senza rete"
    el.innerHTML = `<div class="car-wrap"><div class="car-err">Non riesco a leggere il calendario: manca la rete. Riprova tra poco.</div></div>`;
    return;
  }
  Carichi.righe = Array.isArray(righe) ? righe : [];
  Carichi.soccide = Array.isArray(soccide) ? soccide : [];
  Carichi.copiaTs = null; Carichi.settimanaCaricata = dal; Carichi.vistaTs = Date.now();
  _carCopia(chiave, { ts: Date.now(), righe: Carichi.righe, soccide: Carichi.soccide });
  _carDisegna();
}

// Copia dei dati sul telefono (Cache del browser, non tocca il service worker). Senza valore = legge.
async function _carCopia(chiave, valore) {
  try {
    const c = await caches.open('dati-lecorti-v1');
    if (valore === undefined) { const r = await c.match(chiave); return r ? await r.json() : null; }
    await c.put(chiave, new Response(JSON.stringify(valore), { headers: { 'Content-Type': 'application/json' } }));
  } catch (e) { return null; }
}
function _carOra(ts) { const d = new Date(ts); return `${d.toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit' })} alle ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; }

function _carDisegna() {
  const dal = Carichi.lunedi, al = _carPiu(dal, 6), oggi = _carOggi();
  const dD = _carD(dal), dA = _carD(al);
  const periodo = dD.getMonth() === dA.getMonth()
    ? `${dD.getDate()} – ${dA.getDate()} ${_CAR_MM[dA.getMonth()]} ${dA.getFullYear()}`
    : `${dD.getDate()} ${_CAR_MM[dD.getMonth()]} – ${dA.getDate()} ${_CAR_MM[dA.getMonth()]} ${dA.getFullYear()}`;
  const corrente = dal === _carLunedi(oggi);
  const titoloDate = dD.getMonth() === dA.getMonth()
    ? `Dal ${dD.getDate()} al ${dA.getDate()} ${_CAR_MM[dA.getMonth()]}`
    : `Dal ${dD.getDate()} ${_CAR_MM[dD.getMonth()].slice(0, 3)} al ${dA.getDate()} ${_CAR_MM[dA.getMonth()].slice(0, 3)}`;
  const diff = Math.round((_carD(dal) - _carD(_carLunedi(oggi))) / (7 * 864e5));
  const quale = diff === 0 ? 'Questa settimana' : diff === 1 ? 'Settimana prossima' : diff === -1 ? 'Settimana scorsa'
    : diff > 1 ? `Tra ${diff} settimane` : `${-diff} settimane fa`;

  const SOLO_NOTA = t => t === 'VISITA' || t === 'IMPEGNO';
  const carichi = Carichi.righe.filter(r => !SOLO_NOTA(r.tipo));
  const viaggi = carichi.reduce((s, r) => s + Math.max(1, r.camion || 1), 0);
  const capiTot = carichi.reduce((s, r) => s + (r.capi || 0), 0);
  const allev = new Set(carichi.map(r => _carPartenza(r).toUpperCase()).filter(Boolean)).size;
  const visite = Carichi.righe.filter(r => r.tipo === 'VISITA').length;
  const impegni = Carichi.righe.filter(r => r.tipo === 'IMPEGNO').length;

  let html = `<div class="car-wrap">`;
  if (Carichi.copiaTs) html += `<div class="car-copia">${Carichi.inAggiornamento ? '⏳ Aggiornamento in corso' : '📴 Senza rete'} · dati del ${_carOra(Carichi.copiaTs)}</div>`;
  html += `<div class="car-testa">
      <button class="car-freccia" onclick="carichiSposta(-7)" aria-label="Settimana prima">‹</button>
      <div class="car-sett"><div class="car-sett-t">${titoloDate}</div>
        <div class="car-sett-s">${quale}${corrente ? '' : ` · <button class="car-oggi-btn" onclick="carichiSposta(0)">torna a questa settimana</button>`}</div></div>
      <button class="car-freccia" onclick="carichiSposta(7)" aria-label="Settimana dopo">›</button>
    </div>
    <div class="car-leg"><span><i style="background:#D4A000"></i>Suinetti</span><span><i style="background:#2A7A4B"></i>Grassi</span><span><i style="background:#C0392B"></i>Visita vet.</span><span><i style="background:#1F6FA8"></i>Scarti</span><span><i style="background:#6B4FA0"></i>Impegno</span></div>
    <div class="car-giorni${Carichi.largo ? ' largo' : ''}">`;

  for (let i = 0; i < 7; i++) {
    const g = _carPiu(dal, i), d = _carD(g);
    // Stesso colore raggruppato (Ruben 04/12/2026): grassi, suinetti, scarti, visite, impegni; dentro il gruppo resta l'ordine d'ora
    const _ORD_TIPO = { GRASSI: 0, SUINETTI: 1, SCARTI: 2, VISITA: 3, IMPEGNO: 4 };
    const delGiorno = Carichi.righe.filter(r => r.data === g)
      .map((r, k) => ({ r, k })).sort((a, b) => ((_ORD_TIPO[a.r.tipo] ?? 9) - (_ORD_TIPO[b.r.tipo] ?? 9)) || a.k - b.k).map(x => x.r);
    const cls = g === oggi ? ' oggi' : g < oggi ? ' passato' : '';
    const nViaggi = delGiorno.filter(r => !SOLO_NOTA(r.tipo)).reduce((s, r) => s + Math.max(1, r.camion || 1), 0);
    const nVisite = delGiorno.filter(r => r.tipo === 'VISITA').length;
    const nImp = delGiorno.filter(r => r.tipo === 'IMPEGNO').length;
    html += `<div class="car-g${cls}">
      <div class="car-gh"><span class="car-gh-nome">${_CAR_GG[d.getDay()]}</span><span class="car-gh-data">${d.getDate()} ${_CAR_MM[d.getMonth()].slice(0, 3)}</span>
        ${Carichi.modifica ? `<button class="car-gh-add" onclick="carichiApri(null, '${g}')">+ Aggiungi</button>` : ''}</div>
      <div class="car-gb">`;
    if (!delGiorno.length && !Carichi.modifica) html += `<div class="car-vuoto">Niente in programma</div>`;
    let n = 0;
    delGiorno.forEach(r => {
      if (SOLO_NOTA(r.tipo)) {
        const imp = r.tipo === 'IMPEGNO';
        html += `<div class="car-v ${imp ? 'impegno' : 'visita'}${Carichi.modifica ? ' tocca' : ''}"${Carichi.modifica ? ` onclick="carichiApri(${r.id})"` : ''}>
          <div class="car-v-n"><span class="car-v-tipo">${imp ? 'IMPEGNO' : 'VISITA VETERINARIA'}</span>${r.ora ? `<span class="car-v-ora">${String(r.ora).slice(0, 5)}</span>` : ''}</div>
          <div class="car-v-tit">${_carE(_carSocNome(r.soccida_id) || '—')}</div>
          ${r.note ? `<div class="car-v-note">${_carE(r.note)}</div>` : ''}
        </div>`;
        return;
      }
      const cam = Math.max(1, r.camion || 1);
      const etichetta = cam === 1 ? `${_CAR_ORD[n] || (n + 1) + '°'} viaggio` : '';
      n += cam;
      const soc = _carPartenza(r) || '—';
      const meta = [r.capi ? `${r.capi.toLocaleString('it-IT')} capi` : ''].filter(Boolean).join(' · ');
      const suin = r.tipo === 'SUINETTI', scarti = r.tipo === 'SCARTI';
      html += `<div class="car-v ${suin ? 'suinetti' : scarti ? 'scarti' : 'grassi'}${Carichi.modifica ? ' tocca' : ''}"${Carichi.modifica ? ` onclick="carichiApri(${r.id})"` : ''}>
          <div class="car-v-n"><span class="car-v-tipo">${suin ? 'SUINETTI' : scarti ? 'SCARTI' : 'GRASSI'}</span>${etichetta}${r.ora ? `<span class="car-v-ora">${String(r.ora).slice(0, 5)}</span>` : ''}</div>
          <div class="car-v-tit">${_carE(soc)}${r.macello ? `<span class="fr">→</span>${_carE(r.macello)}` : ''}</div>
          ${cam > 1 ? `<div class="car-v-cam">🚛 ${cam} camion${meta ? `<span class="capi">${meta}</span>` : ''}</div>` : meta ? `<div class="car-v-meta">${meta}</div>` : ''}
          ${r.note ? `<div class="car-v-note">${_carE(r.note)}</div>` : ''}
        </div>`;
    });
    html += `</div></div>`;
  }
  html += `</div></div>`;
  Carichi.el.innerHTML = html;
}

function carichiSposta(giorni) {
  Carichi.lunedi = giorni === 0 ? _carLunedi(_carOggi()) : _carPiu(Carichi.lunedi, giorni);
  carichiRender(Carichi.el, { modifica: Carichi.modifica, largo: Carichi.largo });
}

// ── inserimento / modifica (solo index.html) ──
function carichiApri(id, data) {
  const r = id ? Carichi.righe.find(x => x.id === id) : null;
  const v = r || { data: data || _carOggi(), ora: null, soccida_id: null, macello: '', camion: 1, capi: null, note: '', tipo: 'GRASSI' };
  const attive = Carichi.soccide.filter(s => s.attiva || s.id === v.soccida_id);
  const ov = document.createElement('div');
  ov.className = 'car-ov'; ov.id = 'car-ov';
  ov.onclick = e => { if (e.target === ov) carichiChiudi(); };
  ov.innerHTML = `<div class="car-mod">
    <h3>${r ? 'Modifica carico' : 'Nuovo carico'}<button onclick="carichiChiudi()" aria-label="Chiudi">×</button></h3>
    <div class="car-f2">
      <div class="car-f"><label>Giorno</label><input type="date" id="car-data" value="${v.data}"></div>
      <div class="car-f"><label>Ora (facoltativa)</label><input type="time" id="car-ora" value="${v.ora ? String(v.ora).slice(0, 5) : ''}"></div>
    </div>
    <div class="car-f"><label>Cosa c'è in programma</label><div class="car-tipi">
      <label class="g${!v.tipo || v.tipo === 'GRASSI' ? ' on' : ''}"><input type="radio" name="car-tipo" value="GRASSI"${!v.tipo || v.tipo === 'GRASSI' ? ' checked' : ''} onchange="_carTipoUi()">🐖 Grassi</label>
      <label class="s${v.tipo === 'SUINETTI' ? ' on' : ''}"><input type="radio" name="car-tipo" value="SUINETTI"${v.tipo === 'SUINETTI' ? ' checked' : ''} onchange="_carTipoUi()">🐷 Suinetti</label>
      <label class="v${v.tipo === 'VISITA' ? ' on' : ''}"><input type="radio" name="car-tipo" value="VISITA"${v.tipo === 'VISITA' ? ' checked' : ''} onchange="_carTipoUi()">🩺 Visita vet.</label>
      <label class="i${v.tipo === 'IMPEGNO' ? ' on' : ''}"><input type="radio" name="car-tipo" value="IMPEGNO"${v.tipo === 'IMPEGNO' ? ' checked' : ''} onchange="_carTipoUi()">📌 Impegno</label>
      <label class="sc${v.tipo === 'SCARTI' ? ' on' : ''}"><input type="radio" name="car-tipo" value="SCARTI"${v.tipo === 'SCARTI' ? ' checked' : ''} onchange="_carTipoUi()">♻️ Scarti</label>
    </div></div>
    <div id="car-blocco-suin"${v.tipo === 'SUINETTI' ? '' : ' style="display:none"'}>
      <div class="car-f"><label>Allevamento di partenza</label><input id="car-part" list="car-all-l" value="${_carE(v.partenza || (v.tipo === 'SUINETTI' ? _carSocNome(v.soccida_id) : ''))}" placeholder="scrivi l'allevamento" autocomplete="off"></div>
      <div class="car-f"><label>Allevamento di destinazione</label><input id="car-dest" list="car-all-l" value="${_carE(v.tipo === 'SUINETTI' ? (v.macello || '') : '')}" placeholder="scrivi l'allevamento" autocomplete="off"></div>
      <datalist id="car-all-l">${[...new Set([...attive.map(s => s.nome), 'LUCREZIA', 'PERCALLO', 'MONASTEROLO', 'FAPPANI'])].sort().map(n => `<option value="${_carE(n)}">`).join('')}</datalist>
    </div>
    <div class="car-f" id="car-blocco-soc"${v.tipo === 'SUINETTI' ? ' style="display:none"' : ''}><label>Allevamento</label><select id="car-soc" onchange="_carSocCambiata()"><option value="">— scegli —</option>
      ${attive.map(s => `<option value="${s.id}"${s.id === v.soccida_id ? ' selected' : ''}>${_carE(s.nome)}</option>`).join('')}</select></div>
    <div id="car-solo-carico"${v.tipo === 'VISITA' || v.tipo === 'IMPEGNO' ? ' style="display:none"' : ''}>
    <div class="car-f" id="car-blocco-mac"${v.tipo === 'SUINETTI' ? ' style="display:none"' : ''}><label id="car-mac-lab">${v.tipo === 'SCARTI' ? 'Destinazione' : 'Macello'}</label><input id="car-mac" list="car-mac-l" value="${_carE(v.tipo === 'SUINETTI' ? '' : (v.macello || ''))}" placeholder="es. ANNONI" autocomplete="off">
      <datalist id="car-mac-l">${CAR_MACELLI_BASE.map(m => `<option value="${_carE(m)}">`).join('')}</datalist></div>
    <div class="car-f2" id="car-blocco-cam"${v.tipo === 'SCARTI' ? ' style="display:none"' : ''}>
      <div class="car-f"><label>Camion</label><input type="number" id="car-cam" min="1" max="10" inputmode="numeric" value="${v.camion || 1}"></div>
      <div class="car-f"><label>Capi (facoltativo)</label><input type="number" id="car-capi" min="1" inputmode="numeric" value="${v.capi || ''}"></div>
    </div></div>
    <div class="car-f"><label>Note (facoltative)</label><textarea id="car-note" rows="2">${_carE(v.note || '')}</textarea></div>
    <div class="car-mod-az">
      ${r ? `<button class="car-btn rosso" onclick="carichiElimina(${r.id})">Elimina</button>` : ''}
      <button class="car-btn" id="car-salva" onclick="carichiSalva(${r ? r.id : 'null'})">Salva</button>
    </div></div>`;
  document.body.appendChild(ov);
}
function _carTipoUi() {
  document.querySelectorAll('.car-tipi label').forEach(l => l.classList.toggle('on', l.querySelector('input').checked));
  const t = (document.querySelector('input[name="car-tipo"]:checked') || {}).value;
  document.getElementById('car-solo-carico').style.display = t === 'VISITA' || t === 'IMPEGNO' ? 'none' : '';
  const suin = t === 'SUINETTI';
  document.getElementById('car-blocco-suin').style.display = suin ? '' : 'none';
  document.getElementById('car-blocco-soc').style.display = suin ? 'none' : '';
  document.getElementById('car-blocco-mac').style.display = suin ? 'none' : '';
  // scarti: destinazione già su VEZZOLI (di solito vanno tutti lì), niente camion/capi
  const sca = t === 'SCARTI', mac = document.getElementById('car-mac');
  document.getElementById('car-mac-lab').textContent = sca ? 'Destinazione' : 'Macello';
  document.getElementById('car-blocco-cam').style.display = sca ? 'none' : '';
  if (sca && !mac.value.trim()) mac.value = 'VEZZOLI';
  if (!sca && mac.value.trim().toUpperCase() === 'VEZZOLI') mac.value = '';
  // passando a suinetti l'allevamento già scelto diventa la partenza
  const sel = Carichi.soccide.find(x => x.id === +document.getElementById('car-soc').value);
  if (suin && sel && !document.getElementById('car-part').value.trim()) document.getElementById('car-part').value = sel.nome;
}
// allevamento di svezzamento → suinetti, ingrasso → grassi (si può sempre cambiare a mano)
function _carSocCambiata() {
  const s = Carichi.soccide.find(x => x.id === +document.getElementById('car-soc').value);
  if (!s) return;
  if (['VISITA', 'IMPEGNO', 'SCARTI'].includes((document.querySelector('input[name="car-tipo"]:checked') || {}).value)) return;
  const t = s.tipo === 'svezzamento' ? 'SUINETTI' : 'GRASSI';
  document.querySelectorAll('input[name="car-tipo"]').forEach(i => i.checked = i.value === t);
  _carTipoUi();
}
function carichiChiudi() { const o = document.getElementById('car-ov'); if (o) o.remove(); }

async function carichiSalva(id) {
  const g = x => document.getElementById(x).value.trim();
  const tipo = (document.querySelector('input[name="car-tipo"]:checked') || {}).value;
  const visita = tipo === 'VISITA' || tipo === 'IMPEGNO', suin = tipo === 'SUINETTI';
  const partenza = suin ? g('car-part').toUpperCase() : null;
  const socPart = suin ? Carichi.soccide.find(x => x.nome.toUpperCase() === partenza) : null;
  const rec = {
    data: g('car-data'), ora: g('car-ora') || null,
    soccida_id: suin ? (socPart ? socPart.id : null) : (g('car-soc') ? +g('car-soc') : null),
    partenza: suin ? (partenza || null) : null,
    macello: visita ? null : suin ? (g('car-dest').toUpperCase() || null)
      : g('car-mac').toUpperCase() === 'OPAS ALIMENTARE' ? 'OPAS Alimentare' : (g('car-mac') ? g('car-mac').toUpperCase() : null),
    tipo: ['VISITA', 'IMPEGNO', 'SUINETTI', 'SCARTI'].includes(tipo) ? tipo : 'GRASSI',
    camion: visita || tipo === 'SCARTI' ? 1 : Math.max(1, +g('car-cam') || 1), capi: !visita && tipo !== 'SCARTI' && g('car-capi') ? +g('car-capi') : null, note: g('car-note') || null,
    updated_at: new Date().toISOString(),
  };
  if (!rec.data) return showToast('Manca il giorno', false);
  if (suin && !rec.partenza) return showToast("Scrivi l'allevamento di partenza", false);
  if (!suin && !rec.soccida_id) return showToast("Scegli l'allevamento", false);
  const b = document.getElementById('car-salva'); b.disabled = true; b.textContent = 'Salvo...';
  try {
    const url = `${SUPABASE_URL}/rest/v1/carichi_calendario${id ? `?id=eq.${id}` : ''}`;
    const r = await fetch(url, { method: id ? 'PATCH' : 'POST', headers: SB_H, body: JSON.stringify(rec) });
    if (!r.ok) throw new Error(await r.text());
    const salvate = await r.json();
    if (!Array.isArray(salvate) || !salvate.length) throw new Error('riga non salvata');
    carichiChiudi();
    showToast('Carico salvato', true);
    Carichi.lunedi = _carLunedi(rec.data);
    carichiRender(Carichi.el, { modifica: true, largo: Carichi.largo });
  } catch (e) {
    b.disabled = false; b.textContent = 'Salva';
    showToast('Errore nel salvataggio, riprova', false);
  }
}

async function carichiElimina(id) {
  if (!confirm('Eliminare questo carico dal calendario?')) return;
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/carichi_calendario?id=eq.${id}`, { method: 'DELETE', headers: SB_H });
    if (!r.ok) throw new Error(await r.text());
    carichiChiudi(); showToast('Carico eliminato', true);
    carichiRender(Carichi.el, { modifica: true, largo: Carichi.largo });
  } catch (e) { showToast('Errore, riprova', false); }
}
