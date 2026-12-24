// ── RUBRICA ALLEVAMENTI (unica fonte, 02/12/2026) ──
// Prima stava solo dentro index.html: spostata qui perché la usano anche samuele.html e claudio.html (Ruben 02/12/2026).
// Allevamento/fornitore/macello nuovo → si aggiunge SOLO in questo elenco. tag: 'lecorti' (sito Le Corti), 'cessionario', 'macello', null.
// Serve lecorti-shared.js prima (rubFiltra, rubCopia, rubTestoCompleto) e nella pagina #rub-cerca + #rub-lista.
const allevamenti = [
  { nome: 'VEZZOLI CRISTIAN', indirizzo: 'Via Boscolevato, 13 — 25032 Chiari (BS)', cod_asl: '052BS009', cod_parma: 'BS956', tag: null },
  { nome: 'SOC. AGR. SABBIONERA delle Sorelle Vitari s.s.', indirizzo: 'Via Fienile Pozzo, 3 — 25030 Roccafranca (BS)', cod_asl: '162BS008/5', cod_parma: 'BS156', tag: null },
  { nome: 'AZ. AGR. FILIPPINI di Salini Ivonne', indirizzo: "Via Padana Superiore, 54 — 25030 Urago d'Oglio (BS)", cod_asl: '192BS002/4', cod_parma: 'BS304', tag: null },
  { nome: 'SOC. AGRICOLA LE CORTI — Allevamento LA FEROLDA', indirizzo: 'Via Orzinuovi — 25030 Barbariga (BS)', cod_asl: '011BS003', cod_parma: 'BS208', tag: 'lecorti' },
  { nome: 'SOC. AGRICOLA LE CORTI — Allevamento MINERBIO', indirizzo: 'Via Nuova Inferiore 2b — Minerbio (BO)', cod_asl: '038BO009', cod_parma: 'BO040', tag: 'lecorti' },
  { nome: 'SOC. AGRICOLA LE CORTI — Allevamento BATTAGLIOLA', indirizzo: 'Loc. Feroldina — 25030 Barbariga (BS)', cod_asl: '011BS002/9', cod_parma: 'BS371', tag: 'lecorti' },
  { nome: 'GALUPPINI GIUSEPPE Az. Agr.', indirizzo: 'Via Cucca, 13 — 25012 Calvisano (BS)', cod_asl: '034BS003/13', cod_parma: 'BS133', tag: null },
  { nome: 'AZIENDE AGRICOLE GALUPPINI GIUSEPPE (2)', indirizzo: 'Via Cucca — 25012 Calvisano (BS)', cod_asl: '034BS327', cod_parma: 'BS', tag: null },
  { nome: 'AZ. AGRICOLA SCARATTI GIACOMO LUIGI', indirizzo: 'Cascina Ugona — Verolavecchia (BS)', cod_asl: '196BS053/6', cod_parma: 'BS691', tag: null },
  { nome: 'MOSTARDA BRUNO — Cascina Santa Caterina', indirizzo: 'Via Campagna 16 — 25011 Calcinato (BS)', cod_asl: '032BS105/9', cod_parma: 'BS764', tag: null },
  { nome: 'AZ. AGRICOLA FESTA GIANFRANCO', indirizzo: 'Via Lunghe 11 — 25032 Chiari (BS) · UVAC: 8401', cod_asl: '052BS005/9', cod_parma: 'BS076', tag: null },
  { nome: 'AZ. AGRICOLA FESTA GIANFRANCO — Cascina CADEVILLA', indirizzo: 'Cascina Cadevilla snc — 24054 Calcio (BG) · 650 posti', cod_asl: '044BG011', cod_parma: 'BG212', tag: null },
  { nome: 'Allevamenti F.lli MORINI s.r.l.s. — Fraz. CAMPOBELLO', indirizzo: 'Torre de Negri (PV) · Loc. Bellaria 2 — 27049 Zenevredo', cod_asl: '158PV001/5', cod_parma: 'PV074', tag: null },
  { nome: 'ALLEVAMENTI R&L di Gallotti Riccardo — Cascina CAMPOBELLO', indirizzo: "Allevamento: Cascina Campobello, Torre de' Negri (PV) · Sede: Via Armando Diaz 12, Fraz. San Lorenzo Mondinaro — 26040 Cella Dati (CR) · Soccidario dal 01/01/2027", piva: '13861200965', cod_asl: '—', cod_parma: '—', tag: null },
  { nome: 'SOC. AGRICOLA PIOPPETTE di Ferronato Maurizio e Lucy s.s.', indirizzo: "Via Ca' Morino 2 — 46040 Solferino (MN)", cod_asl: '063MN002', cod_parma: 'MN216', tag: null },
  { nome: 'SOC. AGRICOLA BARONCHELLI PIETRO E FIGLI', indirizzo: 'C.na Marcellino — Corte Palasio 26834 (LO)', cod_asl: '024LO015', cod_parma: 'MI121', tag: null },
  { nome: 'MIGLIORATI ALESSANDRO', indirizzo: 'Via Colombo, Fr. Corticelle — 25020 Dello (BS)', cod_asl: '066BS002', cod_parma: 'BS136', tag: null },
  { nome: 'ALLEVAMENTO LA PRADA di Tomasoni Alfredo', indirizzo: 'Via Bembo 2, Coniolo di Orzinuovi — 25034 (BS)', cod_asl: '125BS036', cod_parma: '—', tag: null },
  { nome: "S.S. SOCIETÀ AGRICOLA VITTORIO DI MARCO SALANDINI — Svezzamento ACQUANEGRA", indirizzo: "Via Case Sparse — 26020 Acquanegra Cremonese (CR) · SP ex SS234, Loc. La Vernazzuola · Svezzamento stabulato, 2.400 posti · Attività dal 03/09/2026 · ATS Val Padana · Titolare Marco Salandini (C.F. 01862070198) · Detentore suini: Soc. Agricola Le Corti S.r.l.", piva: '02973670983', cod_asl: 'IT001CR003', cod_parma: 'CR561', tag: 'lecorti' },
  { nome: 'SOC. AGRICOLA LE CORTI — Allevamento BORDOALA', indirizzo: 'Loc. Molino Ala — 26020 Bordolano (CR)', cod_asl: '007CR001', cod_parma: 'CR323', tag: 'lecorti' },
  { nome: 'SOC. AGRICOLA LE CORTI — Cascina Fiorita (VEROLAVECCHIA)', indirizzo: 'Numero 6 Verolavecchia (BS)', cod_asl: '196BS005', cod_parma: 'BS947', tag: 'lecorti' },
  { nome: 'AMEDEO PELIZZOLA', indirizzo: "Via Rivella 13, Fr. Villa — Castel d'Aiano (BO)", cod_asl: '013BO543', cod_parma: 'BO111', tag: null },
  { nome: 'BERTESAGO PIETRO', indirizzo: 'Via Roma, 34 — 26010 Moscazzano (CR)', cod_fisc: 'BRT PTR 57B02 E380S', piva: '00899220198', cod_asl: '060CR001', cod_parma: 'CR234', tag: null },
  { nome: 'SEMENZA DAVIDE DESIDERIO', indirizzo: 'Via Milano, 77 — C.na Pollarana, 26866 Castiraga Vidardo (LO)', cod_fisc: 'SMN DDD 74L26 F205S', piva: '03307610968', cod_asl: 'IT015LO004', cod_parma: 'MI108', tag: null },
  { nome: "SOCIETA' AGRICOLA LE CORTI S.R.L", indirizzo: 'Via Bargnano N°5 — 25030 Longhena (BS) · Tel. 030 975239 - 329 6718453', piva: '02973670983', cod_sdi: 'T04ZHR3', tag: 'lecorti', ruolo: 'Dati di fatturazione' },
  { nome: 'SOC. AGRICOLA TORRE MIRABELLA', indirizzo: 'Via Bargnano, 5 — 25030 Longhena (BS)', piva: '04471010985', tag: 'cessionario', ruolo: 'Destinatario' },
  { nome: 'SCOTUZZI AGRISERVIZI S.p.A.', indirizzo: 'Via Bargnano, 5 — 25030 Longhena (BS) · Tel. 030 975239', piva: '00277120176', cod_sdi: 'T04ZHR3', tag: 'cessionario', ruolo: 'Cessionario' },
  { nome: "SOC. AGRICOLA FAPPANI ALBERTO E BARONCHELLI CLARA S.S.", indirizzo: 'Via Garibaldi, 9, Fraz. Motella — 25022 Borgo San Giacomo (BS) · Tel./Fax 030.948600 · REA 398886 · Targa FF 946 ZS', piva: '01868680982', cod_asl: '020BS207', cod_parma: 'BS534', tag: 'cessionario', ruolo: 'Acquirente' },
  { nome: 'SMART FEED SRL', indirizzo: 'Via Bargnano, 5 — 25030 Longhena (BS)', piva: '03883990982', tag: null, ruolo: 'Mangimificio' },
  { nome: 'FM Fontanelle Srl', indirizzo: 'Via San Sebastiano, 14 — Milano (MI)', piva: '02878790340', tag: 'cessionario', ruolo: 'Cessionario' },
  { nome: 'GHINZELLI SRL', indirizzo: 'Via Primo Maggio, 28 — 46019 Viadana (MN)', cod_asl: 'Cod. CE IT544M', cod_parma: '—', tag: 'macello' },
  { nome: 'OPAS Alimentare Srl', indirizzo: 'Via per Guastalla, 21 — Migliarina di Carpi (MO)', cod_asl: 'Cod. CE IT791M', cod_parma: '—', tag: 'macello' },
  { nome: 'OPAS Società Cooperativa', indirizzo: 'Via Ghisiolo, 57 — Mantova (MN)', cod_asl: '—', cod_parma: '—', tag: null },
  { nome: 'ANNONI S.p.A.', indirizzo: 'Località Madonna dei Prati — Busseto (PR)', cod_asl: 'Cod. CE IT404M', cod_parma: '—', tag: 'macello' },
  { nome: 'SALUMIFICIO VALTIBERINO SRL', indirizzo: 'Via della Libertà, 50 — Citerna (PG)', cod_asl: 'Cod. CE IT766M', cod_parma: '—', tag: 'macello' },
  { nome: 'PINI ITALIA SRL', indirizzo: 'Strada Statale Bergamasca, 98/100 — Castelverde (CR)', cod_asl: 'Cod. CE IT312M', cod_parma: '—', tag: 'macello' },
  { nome: 'MEC-CARNI SPA', indirizzo: 'Via P.M. Virgilio, 22 — Marcaria (MN)', cod_asl: 'Cod. CE IT304M', cod_parma: '—', tag: 'macello' },
  { nome: 'MARTELLI F.LLI SPA', indirizzo: 'Via Fratelli Martelli, 2/4 — Dosolo (MN)', cod_asl: 'Cod. CE IT643M', cod_parma: '—', tag: 'macello' },
  { nome: 'SASSI SPA', indirizzo: 'Via della Selva, 96 — Colorno (PR)', cod_asl: 'Cod. CE IT190M', cod_parma: '—', tag: 'macello' },
  { nome: 'PADANIA SRL', indirizzo: 'Via Circonvallazione Sud, 47 — Offanengo (CR)', cod_asl: 'Cod. CE IT523M', cod_parma: '—', tag: 'macello' },
  { nome: 'FRATELLI CAPPOLA SRL', indirizzo: 'Strada Statale Tiburtina Valeria Km 192,94 — 65028 Tocco da Casauria (PE)', cod_asl: 'Cod. CE IT2204M', cod_parma: '—', tag: 'macello' },
  { nome: 'AZ. AGR. LUCREZIA Società Agricola A R.L.', indirizzo: '25020 Offlaga (BS)', piva: '03523400988', cod_asl: '122BS046', cod_parma: 'BS175', tag: null },
  { nome: 'PEDRONI IVAN E EMANUEL Soc. Agr. S.S.', indirizzo: 'C.na Pedroni, 2 — 25020 Cremezzano di San Paolo (BS) · Tel./Fax 030.9970692', piva: '01938010988', cod_asl: '138BS005/3', cod_parma: '—', tag: null },
  { nome: 'ALLEVAMENTI R&L di Gallotti Riccardo', indirizzo: 'Via Diaz, 12, Fraz. San Lorenzo Mondinaro — 26040 Cella Dati (CR) · Cell. 345 7531785 · Mail r.gallotti96@gmail.com · PEC gallotti.riccardo@legalmail.it', cod_fisc: 'GLLRCR96H15F205U', piva: '13861200965', cod_sdi: '5W4A8J1', tag: null },
  { nome: 'F.LLI BARONE SRL', indirizzo: 'Via Ponte delle Tavole, 21 — 80030 San Vitaliano (NA) · Mail f.llibarone2014@libero.it · PEC f.llibarone@pec.it · Autista Salvatore Barone · Motrice GC851JF · Rimorchio XA780ND · Aut. sanitaria CEITTS150001111 del 07/08/2020', piva: '05179801211', cod_fisc: '05179801211', cod_sdi: 'KRRH6B9', tag: 'cessionario', ruolo: 'Cessionario' },
  { nome: 'SORAL S.R.L.', indirizzo: 'Via Romana, 15/17 — Pagani (SA) · Mail gestioneordini@soralsrl.it · Referente Giancarlo Sorrentino 392 8062789 · ASL Pagani 081 9212942, d.gioia@aslsalerno.it', cod_asl: 'Cod. CE IT2643M', cod_parma: '—', tag: 'macello' },
  { nome: 'AGRICOLA TRE VALLI SOC. COOP. A R.L.', indirizzo: 'Via Mazzacavallo, 47, Fraz. Magreta — 41043 Formigine (MO) · Tel. 059550277', cod_asl: 'Cod. CE IT207M', cod_parma: '—', tag: 'macello' },
];

try {
  const savedRub = JSON.parse(localStorage.getItem('rubrica_extra') || '[]');
  allevamenti.push(...savedRub);
} catch(e) {}

function rubRender(lista) {
  const el = document.getElementById('rub-lista');
  if(!el) return;
  window._rubListaAttuale = lista;
  if(lista.length === 0) {
    el.innerHTML = '<div style="text-align:center;padding:40px;color:var(--text3);font-family:var(--mono);font-size:12px;">Nessun risultato</div>';
    return;
  }
  el.innerHTML = lista.map((a, i) => {
    return `<div style="background:#FFF;border:0.5px solid var(--border);border-radius:12px;padding:14px 16px;margin-bottom:10px;">
      ${a.tag === 'lecorti' ? '<span style="display:inline-block;font-size:10px;font-family:var(--mono);padding:2px 7px;border-radius:10px;background:var(--green-bg);color:var(--green);margin-bottom:6px;">LE CORTI</span>' : ''}
      ${a.tag === 'cessionario' ? `<span style="display:inline-block;font-size:10px;font-family:var(--mono);padding:2px 7px;border-radius:10px;background:var(--amber-bg);color:var(--amber);margin-bottom:6px;">${a.ruolo ? a.ruolo.toUpperCase() : 'CESSIONARIO'}</span>` : ''}
      <div style="font-size:15px;font-weight:600;line-height:1.3;">${a.nome}</div>
      <div style="font-size:12px;color:var(--text2);margin-top:2px;margin-bottom:10px;line-height:1.4;">${a.indirizzo}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
        ${a.cod_asl ? `<div style="display:flex;align-items:center;gap:6px;background:var(--bg2);border-radius:20px;padding:4px 10px;font-size:11px;"><span style="color:var(--text3);">ASL</span><span class="mono-bold">${a.cod_asl}</span></div>` : ''}
        ${a.cod_parma && a.cod_parma !== '—' ? `<div style="display:flex;align-items:center;gap:6px;background:var(--bg2);border-radius:20px;padding:4px 10px;font-size:11px;"><span style="color:var(--text3);">Parma DOP</span><span class="mono-bold">${a.cod_parma}</span></div>` : ''}
        ${a.piva ? `<div style="display:flex;align-items:center;gap:6px;background:var(--bg2);border-radius:20px;padding:4px 10px;font-size:11px;"><span style="color:var(--text3);">P.IVA</span><span class="mono-bold">${a.piva}</span></div>` : ''}
        ${a.cod_fisc ? `<div style="display:flex;align-items:center;gap:6px;background:var(--bg2);border-radius:20px;padding:4px 10px;font-size:11px;"><span style="color:var(--text3);">C.F.</span><span class="mono-bold">${a.cod_fisc}</span></div>` : ''}
        ${a.cod_sdi ? `<div style="display:flex;align-items:center;gap:6px;background:var(--bg2);border-radius:20px;padding:4px 10px;font-size:11px;"><span style="color:var(--text3);">SDI</span><span class="mono-bold">${a.cod_sdi}</span></div>` : ''}
      </div>
      <button data-label="📋 Copia anagrafica completa" onclick="rubCopia(rubTestoCompleto(_rubListaAttuale[${i}]), this)" style="width:100%;padding:8px;background:var(--bg2);color:var(--text2);border:0.5px solid var(--border);border-radius:8px;font-size:12px;font-family:var(--font);cursor:pointer;">📋 Copia anagrafica completa</button>
    </div>`;
  }).join('');
}
