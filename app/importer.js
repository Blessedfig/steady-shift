// Steady Shift test app: Bring your old records (#/import).
// Christian (2026-12-03): "We need this app backwards compatible, like we can integrate all the older systems they used,
// in rental management software and anything close around assisted living."
// A home exports a spreadsheet (CSV or Excel) from its old care, rental, scheduling or paper system, and this wizard
// matches the columns, checks every row, and brings the records in: residents, staff, vendors, rent and billing history,
// and shifts. Each import can be undone. Column matches are remembered per system, so the next file is one tap.
// Test version: files are read in this browser only and never uploaded. Resident health details (birth dates, diagnoses,
// insurance numbers, last names) are left behind until the HIPAA groundwork is done.
(function(){
  const A = window.SSApp; if (!A) return;
  const {D, h, toast, fmtDate:fmtAny, head, download, csvCell, R, VIEWS, NAV, isoDay, uid} = A;
  const S = () => A.state();
  const save = () => A.save();
  const today = () => isoDay(new Date());
  const fmtDate = d => d ? fmtAny(/^\d{4}-\d{2}-\d{2}$/.test(d) ? d+'T12:00:00' : d) : '';
  const csv = rows => rows.map(r => r.map(csvCell).join(',')).join('\r\n')+'\r\n';
  const money = n => (n < 0 ? '-$' : '$')+Math.abs(n).toLocaleString(undefined,{minimumFractionDigits:2, maximumFractionDigits:2});
  const SITES = () => D.SITES.filter(x => x.id !== 'family');
  const sname = id => (D.SITES.find(x => x.id === id)||{}).name || id;
  const norm = s => String(s == null ? '' : s).toLowerCase().replace(/[^a-z0-9]/g,'');

  // ---------- the systems homes are coming from ----------
  // how: file = report export to Excel/CSV works today; api = a live connection exists, usually through a partner program.
  // live: what a live connection would take. Kept honest: "partner" means the company must approve us and may charge.
  const GROUPS = {start:'Paper, Excel and Google Sheets', care:'Assisted living, AFH and CBRF software', rental:'Rental and property management software', work:'Scheduling and payroll'};
  const SYSTEMS = [
    {id:'paper', g:'start', n:'Paper binders and forms', kinds:['residents','staff','vendors','billing','shifts'], live:'none',
      how:['Download the blank template for what you are bringing over (button below).','Type it in once, in Excel or Google Sheets. One row per person, vendor, charge or shift.','Save it and bring it here. Keep the paper originals as your home\'s record retention rules require.']},
    {id:'excel', g:'start', n:'Excel', kinds:['residents','staff','vendors','billing','shifts'], live:'none',
      how:['Open the workbook. If it has several tabs, bring them one at a time.','Bring the .xlsx file as it is, or use File, Save As, CSV.','Older .xls files: open them and Save As .xlsx first.']},
    {id:'gsheets', g:'start', n:'Google Sheets', kinds:['residents','staff','vendors','billing','shifts'], live:'later',
      how:['Open the sheet and pick the tab.','File, Download, then Comma-separated values (.csv) or Microsoft Excel (.xlsx).','Bring that file here.']},
    {id:'ecp', g:'care', n:'ECP (Extended Care Pro)', kinds:['residents','staff','billing'], live:'partner',
      how:['Run the resident list, census or billing report you use most.','Export it to Excel or CSV from the report screen.','Ask ECP support for a full data export if you are leaving. Your records belong to your home.'],
      note:'Widely used by Wisconsin CBRFs and AFHs. ECP announced an integration hub and developer portal in 2025, so a live connection may be possible through their partner program.'},
    {id:'synkwise', g:'care', n:'Synkwise', kinds:['residents','staff'], live:'ask',
      how:['Open the resident or staff list report.','Export or download it as Excel or CSV.','For a full move, ask Synkwise support for an export of all records.'],
      note:'Built for AFH and CBRF homes, with a Wisconsin focus.'},
    {id:'alis', g:'care', n:'ALIS (Medtelligent)', kinds:['residents','staff','billing'], live:'partner',
      how:['Run the census, resident roster or billing report.','Export it to Excel.','Ask Medtelligent for a full export when you leave.'],
      note:'Assisted living EHR. Integrations run through their partner network.'},
    {id:'pcc', g:'care', n:'PointClickCare (Senior Living)', kinds:['residents','staff','billing'], live:'partner',
      how:['Run the census or resident listing report.','Export it to Excel or CSV.','For billing history, export the AR or transaction report.'],
      note:'Has a FHIR API and a Marketplace, but only approved partners connect and there are fees. Planned after the HIPAA groundwork (see the integrations plan).'},
    {id:'eldermark', g:'care', n:'Eldermark', kinds:['residents','staff','billing'], live:'partner',
      how:['Run the census or resident report.','Export it to Excel.','Ask Eldermark for a full export when you leave.']},
    {id:'matrixcare', g:'care', n:'MatrixCare', kinds:['residents','staff','billing'], live:'partner',
      how:['Run the resident roster or census report.','Export it to Excel or CSV.']},
    {id:'yardisl', g:'care', n:'Yardi Senior Living (EHR and Voyager)', kinds:['residents','billing'], live:'partner',
      how:['Run the resident roster or rent roll.','Export it to Excel.','For billing, export the resident ledger or AR aging report.'],
      note:'Yardi live connections go through its interface partner program, which has a cost.'},
    {id:'august', g:'care', n:'August Health', kinds:['residents','staff'], live:'ask',
      how:['Export the resident list from reports, or ask support for a full export.']},
    {id:'therap', g:'care', n:'Therap', kinds:['residents','staff','shifts'], live:'partner',
      how:['Run the individual or staff list report.','Export to Excel or CSV.','MAR history: Therap added MAR export in 2025. Bring that file once the HIPAA groundwork is done.'],
      note:'Common with Wisconsin IDD and IRIS providers. Already connects to the Sandata EVV aggregator in Wisconsin.'},
    {id:'quickmar', g:'care', n:'QuickMAR or another eMAR', kinds:['residents'], live:'ask',
      how:['Export the resident list.','Medication history waits for the HIPAA groundwork. Keep printing MARs from the old system until then.']},
    {id:'caremerge', g:'care', n:'Caremerge or a family or activity app', kinds:['residents','staff'], live:'ask',
      how:['Export the resident or staff directory to Excel or CSV.']},
    {id:'appfolio', g:'rental', n:'AppFolio', kinds:['residents','vendors','billing'], live:'partner',
      how:['Reports, then Rent Roll or Tenant Directory for residents. Vendor Directory for vendors. Tenant Ledger for billing.','Export each one to Excel or CSV.'],
      note:'AppFolio only opens its API to approved Stack partners, so file export is the practical route.'},
    {id:'buildium', g:'rental', n:'Buildium', kinds:['residents','vendors','billing'], live:'api',
      how:['Reports, then Rent Roll or Tenant list for residents, Vendors for vendors, and Tenant ledger for billing.','Export each one to Excel or CSV.'],
      note:'Buildium has an Open API on its higher plans. The home creates the key, so a live connection is realistic later.'},
    {id:'yardibreeze', g:'rental', n:'Yardi Breeze', kinds:['residents','vendors','billing'], live:'partner',
      how:['Reports, then Rent Roll, Tenant Directory, Vendor list or Tenant Ledger.','Export to Excel.']},
    {id:'rentmanager', g:'rental', n:'Rent Manager', kinds:['residents','vendors','billing'], live:'api',
      how:['Run the Rent Roll, Tenant list, Vendor list or Tenant Ledger report.','Export it to Excel.'],
      note:'Rent Manager has a REST API that needs an API license from them.'},
    {id:'tenantcloud', g:'rental', n:'TenantCloud', kinds:['residents','vendors','billing'], live:'ask',
      how:['Open Tenants, Vendors (Service Pros) or Transactions.','Use Export to download a CSV.']},
    {id:'rentec', g:'rental', n:'Rentec Direct', kinds:['residents','vendors','billing'], live:'ask',
      how:['Use the Data Export tool, or export the tenant, vendor or ledger reports to CSV.']},
    {id:'wheniwork', g:'work', n:'When I Work, Deputy or Homebase', kinds:['staff','shifts'], live:'api',
      how:['Export the team list for staff.','Export the schedule (shifts) for the weeks you want, as CSV.'],
      note:'Live sync with these is phase 3 of the integrations plan.'},
    {id:'quickbooks', g:'work', n:'QuickBooks, Gusto or ADP', kinds:['staff','vendors'], live:'api',
      how:['QuickBooks: Expenses, Vendors, then Export to Excel.','Gusto or ADP: export the employee list.','Ongoing money sync lives in Money and people sync.']},
    {id:'other', g:'start', n:'Another program not listed', kinds:['residents','staff','vendors','billing','shifts'], live:'ask',
      how:['Look for Reports, then Export, Excel or CSV.','If you cannot find it, ask the company for "a full export of our data in CSV or Excel". They have to give your records back.']}
  ];
  const LIVE = {none:['File only','grey'], later:['Live link later','calm'], api:['Live link possible','calm'], partner:['Live link needs their approval','amber'], ask:['File export, ask them','grey']};
  const sys = id => SYSTEMS.find(x => x.id === id) || SYSTEMS[0];

  // ---------- what can come in, and the column names other systems use ----------
  // Each field: [key, label, synonyms (normalized), type, required]
  const KINDS = {
    residents:{t:'Residents or tenants', ic:'🛏️', one:'resident', fields:[
      ['name','First name or nickname',['preferredname','nickname','firstname','residentfirstname','tenantfirstname','first','name','residentname','resident','tenantname','tenant','clientname','client','participant','individual','member','occupant','lessee','fullname'],'name',true],
      ['room','Room or unit',['room','roomnumber','roomno','unit','unitnumber','unitname','bed','bedroom','apartment','apt','suite','space'],'text'],
      ['moveIn','Move-in date',['moveindate','movein','admitdate','admissiondate','admitted','admission','leasestart','leasefrom','leasestartdate','startdate','start','occupancydate'],'date'],
      ['moveOut','Move-out date',['moveoutdate','moveout','dischargedate','discharged','discharge','leaseend','leaseto','leaseenddate','enddate','vacatedate'],'date'],
      ['payer','Who pays',['payer','payersource','payor','payorsource','paysource','fundingsource','funding','program','payertype','billingtype','mco','paymentsource'],'text'],
      ['rate','Monthly rate or rent',['monthlyrate','monthlyrent','rent','rate','roomandboard','basecharge','marketrent','leaserent','privaterate','amount'],'money'],
      ['notes','Notes',['notes','note','comments','comment','remarks','memo'],'text']]},
    staff:{t:'Staff', ic:'🧑‍⚕️', one:'staff member', fields:[
      ['name','Name',['employeename','fullname','name','employee','staffname','staff','worker','teammember','user','firstname','first'],'text',true],
      ['last','Last name (if separate)',['lastname','last','surname','familyname'],'text'],
      ['role','Role or job title',['role','position','jobtitle','title','job','department'],'text'],
      ['hire','Hire date',['hiredate','datehired','dateofhire','hire','employmentstart','startdate','start'],'date'],
      ['phone','Phone',['mobile','mobilephone','cell','cellphone','phone','phonenumber','phonenumbers'],'text'],
      ['email','Email',['email','emailaddress','workemail','emails'],'text'],
      ['status','Status',['status','employmentstatus','active'],'text']]},
    vendors:{t:'Vendors', ic:'🚚', one:'vendor', fields:[
      ['name','Vendor name',['vendor','vendorname','company','companyname','name','payee','supplier','business','displayname'],'text',true],
      ['type','Type or trade',['type','vendortype','trade','servicetype','category','categories'],'text'],
      ['contact','Contact person',['contact','contactname','contactperson','rep','firstname'],'text'],
      ['phone','Phone',['phone','phonenumber','phonenumbers','mobile','workphone','mainphone'],'text'],
      ['email','Email',['email','emailaddress','emails'],'text'],
      ['account','Our account number',['accountnumber','accountno','account','acct','customernumber','customerno','vendoraccount'],'text'],
      ['terms','Payment terms',['terms','paymentterms'],'text'],
      ['notes','Notes',['notes','note','comments','memo'],'text']]},
    billing:{t:'Rent and billing history', ic:'🧾', one:'charge or payment', fields:[
      ['res','Resident, tenant or unit',['resident','residentname','tenant','tenantname','name','lessee','client','payer','unit','room','lease'],'text',true],
      ['date','Date',['date','transactiondate','postdate','postingdate','chargedate','duedate','txndate'],'date',true],
      ['desc','What it was',['description','memo','chargetype','type','item','details','glaccount','account','chargecode'],'text'],
      ['charge','Charge (billed)',['charge','charges','amountcharged','debit','billed','chargeamount','amountdue','increase'],'money'],
      ['paid','Payment (received)',['payment','payments','paid','credit','amountpaid','receipt','paymentamount','decrease'],'money'],
      ['amount','Amount (one column, payments negative)',['amount','total','net','transactionamount'],'money'],
      ['balance','Balance after',['balance','runningbalance','endingbalance'],'money']]},
    shifts:{t:'Shifts', ic:'🗓️', one:'shift', fields:[
      ['date','Date',['date','shiftdate','day','workdate','scheduleddate'],'date'],
      ['start','Start time',['start','starttime','shiftstart','begin','from','timein','in','clockin','startdatetime'],'time',true],
      ['end','End time',['end','endtime','shiftend','finish','to','timeout','out','clockout','enddatetime'],'time',true],
      ['staff','Who works it',['employee','employeename','staff','staffname','name','assignedto','worker','who','user','firstname'],'text'],
      ['last','Last name (if separate)',['lastname','last','surname'],'text'],
      ['note','Note or position',['notes','note','position','role','label','shiftnotes'],'text']]}
  };
  // Columns left behind for residents in the test version (health and identity details).
  const SENSITIVE = /(ssn|social|dob|birth|age$|diagnos|^dx|icd|medicaid|medicare|insurance|policy|memberid|mrn|medicalrecord|allerg|medication|^meds?$|physician|doctor|address|street|city|zip|postal|phone|email|lastname|^last$|surname|guardian|poa|emergency|ethnic|race|religion|gender|sex$)/;

  // ---------- state ----------
  function st(){ const s = S(); if (!s.importer || s.importer.v !== 1) s.importer = {v:1, residents:[], staffMeta:{}, billing:[], batches:[], maps:{}}; return s.importer; }
  // Imported residents show up everywhere else (meals, handoff, orders, care plans) through the shared list.
  function syncResidents(){
    const s = S(); if (!s.importer) return;
    const out = Array.isArray(s.movedOut) ? s.movedOut : [];
    s.importer.residents.forEach(r => {
      if (out.some(x => x.site === r.site && x.code === r.code)) return;
      const arr = D.RESIDENTS[r.site] = D.RESIDENTS[r.site] || [];
      if (!arr.some(x => x.code === r.code)) arr.push({code:r.code, nick:r.nick, note:r.note, room:r.room||'', admitted:r.moveIn||'', imported:true});
    });
  }
  function patchHr(){
    const s = S(); if (!s.importer || !s.hr || !s.hr.people) return;
    let ch = false;
    Object.entries(s.importer.staffMeta).forEach(([n, m]) => { const p = s.hr.people[n]; if (p && !m.patched){ if (m.hire) p.hire = m.hire; if (m.role) p.role = m.role; if (m.phone || m.email) p.contact = Object.assign({}, p.contact||{}, {phone:m.phone||'', email:m.email||''}); m.patched = true; ch = true; } });
    if (ch) save();
  }
  try { syncResidents(); } catch(e){ console.error(e); }

  // ---------- reading files ----------
  function parseDelimited(text){
    text = text.replace(/^﻿/, '');
    const first = text.split(/\r?\n/).find(l => l.trim()) || '';
    const count = ch => { let n = 0, q = false; for (const c of first){ if (c === '"') q = !q; else if (c === ch && !q) n++; } return n; };
    const delim = [',','\t',';','|'].map(c => [c, count(c)]).sort((a,b) => b[1]-a[1])[0][0];
    const rows = []; let row = [], cur = '', q = false;
    for (let i = 0; i < text.length; i++){ const ch = text[i];
      if (q){ if (ch === '"' && text[i+1] === '"'){ cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; }
      else if (ch === '"' && cur === '') q = true;
      else if (ch === delim){ row.push(cur); cur = ''; }
      else if (ch === '\n'){ row.push(cur); rows.push(row); row = []; cur = ''; }
      else if (ch !== '\r') cur += ch; }
    if (cur || row.length){ row.push(cur); rows.push(row); }
    return rows.map(r => r.map(c => c.trim()));
  }
  // Minimal .xlsx reader: an .xlsx file is a zip of XML files. Uses the browser's own unzip (DecompressionStream).
  async function readXlsx(buf){
    const dv = new DataView(buf), u8 = new Uint8Array(buf), dec = new TextDecoder();
    let eocd = -1; for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 66000); i--){ if (dv.getUint32(i, true) === 0x06054b50){ eocd = i; break; } }
    if (eocd < 0) throw new Error('This does not look like an Excel .xlsx file.');
    const files = {}; let p = dv.getUint32(eocd+16, true); const n = dv.getUint16(eocd+10, true);
    for (let k = 0; k < n && dv.getUint32(p, true) === 0x02014b50; k++){
      const method = dv.getUint16(p+10, true), size = dv.getUint32(p+20, true), nl = dv.getUint16(p+28, true), el = dv.getUint16(p+30, true), cl = dv.getUint16(p+32, true), off = dv.getUint32(p+42, true);
      files[dec.decode(u8.subarray(p+46, p+46+nl))] = {method, size, off}; p += 46+nl+el+cl;
    }
    const get = async name => {
      const f = files[name]; if (!f) return null;
      const start = f.off + 30 + dv.getUint16(f.off+26, true) + dv.getUint16(f.off+28, true), data = u8.slice(start, start+f.size);
      if (f.method === 0) return dec.decode(data);
      if (f.method !== 8 || typeof DecompressionStream === 'undefined') throw new Error('This browser cannot open Excel files. Save the sheet as CSV and try again.');
      return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
    };
    const xml = s => new DOMParser().parseFromString(s, 'application/xml');
    const tags = (el, t) => Array.from(el.getElementsByTagNameNS('*', t));
    const wb = xml(await get('xl/workbook.xml') || ''), rels = xml(await get('xl/_rels/workbook.xml.rels') || '<r/>');
    const relMap = {}; tags(rels, 'Relationship').forEach(r => { relMap[r.getAttribute('Id')] = r.getAttribute('Target'); });
    const sheets = tags(wb, 'sheet').map(s => { const rid = s.getAttribute('r:id') || s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id'); let t = relMap[rid] || ''; t = t.replace(/^\/?xl\//,'').replace(/^\//,''); return {name:s.getAttribute('name'), path:'xl/'+t}; }).filter(s => files[s.path]);
    if (!sheets.length) Object.keys(files).filter(f => /^xl\/worksheets\/sheet\d+\.xml$/.test(f)).sort().forEach((f, i) => sheets.push({name:'Sheet '+(i+1), path:f}));
    const ssx = await get('xl/sharedStrings.xml'); const shared = ssx ? tags(xml(ssx), 'si').map(si => tags(si, 't').filter(t => !t.closest || !t.closest('rPh')).map(t => t.textContent).join('')) : [];
    const out = [];
    for (const sh of sheets){
      const doc = xml(await get(sh.path)), rows = [];
      tags(doc, 'row').forEach(r => {
        const ri = (+r.getAttribute('r') || rows.length+1) - 1, row = [];
        tags(r, 'c').forEach((c, ci) => {
          const ref = c.getAttribute('r'); let col = ci;
          if (ref){ col = 0; for (const ch of ref.replace(/\d+/g,'')) col = col*26 + ch.charCodeAt(0) - 64; col--; }
          const t = c.getAttribute('t'), v = tags(c, 'v')[0];
          let val = t === 's' ? (shared[+(v && v.textContent)] || '') : t === 'inlineStr' ? tags(c, 't').map(x => x.textContent).join('') : t === 'b' ? (v && v.textContent === '1' ? 'TRUE' : 'FALSE') : (v ? v.textContent : '');
          row[col] = String(val).trim();
        });
        rows[ri] = Array.from(row, x => x || '');
      });
      out.push({name:sh.name, rows:Array.from(rows, r => r || [])});
    }
    return out;
  }

  // ---------- understanding values ----------
  function parseDate(v){
    v = String(v||'').trim(); if (!v) return '';
    if (/^\d{5}(\.\d+)?$/.test(v)){ const n = +v; if (n > 20000 && n < 80000) return new Date(Math.round((n - 25569)*864e5)).toISOString().slice(0,10); }
    let m = v.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/); if (m) return ok(+m[1], +m[2], +m[3]);
    m = v.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})/); if (m){ let y = +m[3]; if (y < 100) y += y > 60 ? 1900 : 2000; return ok(y, +m[1], +m[2]); }
    m = v.match(/^([A-Za-z]{3,9})\.? (\d{1,2}),? (\d{4})/); if (m){ const mo = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'].indexOf(m[1].slice(0,3).toLowerCase()); if (mo >= 0) return ok(+m[3], mo+1, +m[2]); }
    return null;
    function ok(y, mo, d){ if (mo < 1 || mo > 12 || d < 1 || d > 31) return null; return y+'-'+String(mo).padStart(2,'0')+'-'+String(d).padStart(2,'0'); }
  }
  function parseTime(v){
    v = String(v||'').trim(); if (!v) return '';
    if (/^0?\.\d+$/.test(v)){ const mins = Math.round(+v*1440); return String(Math.floor(mins/60)%24).padStart(2,'0')+':'+String(mins%60).padStart(2,'0'); }
    if (/^\d{5}\.\d+$/.test(v)){ const mins = Math.round((+v % 1)*1440); return String(Math.floor(mins/60)%24).padStart(2,'0')+':'+String(mins%60).padStart(2,'0'); }
    const m = v.match(/(\d{1,2})(?::(\d{2}))?(?::\d{2})?\s*([ap])\.?m?\.?\b/i) || v.match(/(?:^|\s|T)(\d{1,2}):(\d{2})(?::\d{2})?(?!\s*[ap])/i);
    if (!m) return null;
    let hh = +m[1]; const mm = +(m[2]||0), ap = (m[3]||'').toLowerCase();
    if (ap === 'p' && hh < 12) hh += 12; if (ap === 'a' && hh === 12) hh = 0;
    if (hh > 23 || mm > 59) return null;
    return String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0');
  }
  function parseMoney(v){
    v = String(v||'').trim(); if (!v) return null;
    const neg = /^\(.*\)$/.test(v) || /^-/.test(v) || /-$/.test(v) || /\bCR\b/i.test(v);
    const n = parseFloat(v.replace(/[^0-9.]/g,'')); if (isNaN(n)) return undefined;
    return neg ? -n : n;
  }
  const firstWord = s => String(s||'').trim().replace(/^(mr|mrs|ms|miss|dr)\.?\s+/i,'').split(/[\s,]+/)[0] || '';
  // "Last, First" (common in care and rental exports) becomes First.
  const firstName = s => { s = String(s||'').trim(); if (/,/.test(s)){ const parts = s.split(',').map(x => x.trim()).filter(Boolean); if (parts.length > 1) return firstWord(parts[1]); } return firstWord(s); };
  function guessCat(t){ t = norm(t);
    const M = [['pharm','Pharmacy'],['grocer','Food'],['food','Food'],['ppe','PPE'],['glove','PPE'],['supply','Supplies'],['medical','Supplies'],['plumb','Repairs and maintenance'],['hvac','Repairs and maintenance'],['heat','Repairs and maintenance'],['electric','Utilities'],['gas','Utilities'],['water','Utilities'],['trash','Utilities'],['waste','Utilities'],['internet','Utilities'],['insur','Insurance'],['licen','Licenses and fees'],['fire','Licenses and fees'],['train','Training'],['repair','Repairs and maintenance'],['maint','Repairs and maintenance'],['lawn','Repairs and maintenance'],['snow','Repairs and maintenance'],['clean','Supplies']];
    const hit = M.find(([k]) => t.includes(k)); return hit ? hit[1] : 'Other'; }

  // ---------- matching columns ----------
  function guessMap(kind, headers){
    const map = {}, used = new Set(), H = headers.map(norm);
    KINDS[kind].fields.forEach(([key, , syn]) => {
      let best = -1, score = 1e9;
      H.forEach((hn, i) => { if (used.has(i) || !hn) return;
        let sc = syn.indexOf(hn);
        if (sc < 0){ const j = syn.findIndex(s => s.length > 3 && (hn.includes(s) || (hn.length > 3 && s.includes(hn)))); sc = j < 0 ? -1 : 100 + j; }
        if (sc >= 0 && sc < score){ score = sc; best = i; } });
      if (best >= 0){ map[key] = best; used.add(best); }
    });
    return map;
  }
  function findHeaderRow(rows){
    const width = Math.max(1, ...rows.slice(0, 40).map(r => r.filter(Boolean).length));
    for (let i = 0; i < Math.min(rows.length, 25); i++){
      const r = rows[i].filter(Boolean);
      if (r.length >= Math.max(2, Math.ceil(width*0.6)) && r.filter(c => /[a-z]/i.test(c) && !parseDate(c)).length >= r.length*0.7) return i;
    }
    return 0;
  }
  const mapKey = (src, kind, headers) => src+'|'+kind+'|'+headers.map(norm).filter(Boolean).join(',').slice(0, 400);

  // ---------- checking rows ----------
  function usedCodes(site){
    const s = S(), set = new Set((D.RESIDENTS[site]||[]).map(r => r.code));
    (s.movedOut||[]).filter(x => x.site === site).forEach(x => set.add(x.code));
    ((s.intake||{}).list||[]).filter(a => a.site === site).forEach(a => set.add(a.code));
    st().residents.filter(r => r.site === site).forEach(r => set.add(r.code));
    return set;
  }
  function nextCode(site, used){ const pre = {maple:'M', birch:'B', cedar:'C'}[site] || 'R'; let n = 1; while (used.has(pre+'-'+n)) n++; used.add(pre+'-'+n); return pre+'-'+n; }
  function findResident(site, text){
    const t = norm(text), f = norm(firstName(text));
    const all = (D.RESIDENTS[site]||[]).concat(st().residents.filter(r => r.site === site).map(r => ({code:r.code, nick:r.nick, room:r.room})));
    return all.find(r => norm(r.code) === t) || all.find(r => r.room && norm(r.room) === t) || all.find(r => norm(r.nick) === f) || null;
  }
  function check(W){
    const K = KINDS[W.kind], map = W.map, site = W.site, out = [];
    const cell = (row, key) => map[key] != null && map[key] !== '' ? String(row[map[key]] == null ? '' : row[map[key]]).trim() : '';
    const seen = new Set();
    W.body.forEach((row, i) => {
      const r = {i, row, ok:true, probs:[], notes:[], rec:{}};
      if (!row.some(c => String(c||'').trim())) return;
      if (/^(grand\s*)?totals?\b/i.test(String(row.find(c => String(c||'').trim())||''))) { r.ok = false; r.skip = true; r.probs.push('Totals row'); out.push(r); return; }
      K.fields.forEach(([key, label, , type, req]) => {
        const v = cell(row, key);
        if (req && !v){ r.ok = false; if (W.kind === 'residents' && key === 'name') r.vacant = true; r.probs.push(r.vacant ? 'No name (empty room?)' : label+' is empty'); return; }
        if (!v) return;
        if (type === 'date'){ const d = parseDate(v); if (d === null){ if (key === 'date' && W.kind === 'shifts' && (parseDate(cell(row,'start')))) return; r.ok = false; r.probs.push(label+' "'+v+'" is not a date'); } else r.rec[key] = d; }
        else if (type === 'money'){ const n = parseMoney(v); if (n === undefined){ r.ok = false; r.probs.push(label+' "'+v+'" is not an amount'); } else if (n !== null) r.rec[key] = n; }
        else if (type === 'time'){ const t = parseTime(v); if (t === null){ r.ok = false; r.probs.push(label+' "'+v+'" is not a time'); } else r.rec[key] = t; if (!r.rec.date && !r.rec.dateFrom){ const d = parseDate(v); if (d) r.rec.dateFrom = d; } }
        else r.rec[key] = v;
      });
      if (r.ok) kindCheck(W, r, seen, site);
      out.push(r);
    });
    return out;
  }
  function kindCheck(W, r, seen, site){
    const x = r.rec, s = S();
    if (W.kind === 'residents'){
      x.nick = firstName(x.name); if (!x.nick){ r.ok = false; r.probs.push('No first name'); return; }
      if (/\s/.test(String(x.name).trim()) || /,/.test(x.name)) r.notes.push('Only the first name comes over');
      const key = norm(x.nick)+'|'+norm(x.room||'');
      if (seen.has(key)){ r.dup = true; r.notes.push('Same as a row above'); } seen.add(key);
      const ex = (D.RESIDENTS[site]||[]).find(y => norm(y.nick) === norm(x.nick) && (!x.room || !y.room || norm(y.room) === norm(x.room)));
      if (ex){ r.dup = true; r.notes.push('Already here as '+ex.code); }
      if (x.moveOut && x.moveOut <= today()) r.notes.push('Moved out '+fmtDate(x.moveOut)+': goes to past residents');
    } else if (W.kind === 'staff'){
      x.full = [x.name, x.last].filter(Boolean).join(' ').replace(/\s+/g,' ').trim();
      if (/,/.test(x.full) && !x.last){ const p = x.full.split(',').map(y => y.trim()); x.full = (p[1]+' '+p[0]).trim(); }
      if ((S().staff[site]||[]).some(p => norm(p.n) === norm(x.full))){ r.dup = true; r.notes.push('Already on staff'); }
      if (seen.has(norm(x.full))){ r.dup = true; r.notes.push('Same as a row above'); } seen.add(norm(x.full));
      if (x.status && /(term|inactive|former|quit|fired|separated|^no$|false)/i.test(x.status)){ r.dup = true; r.notes.push('Marked '+x.status+': left out'); }
    } else if (W.kind === 'vendors'){
      const list = window.SSVendors ? window.SSVendors.list(site) : [];
      if (list.some(v => norm(v.name) === norm(x.name))){ r.dup = true; r.notes.push('Already a vendor'); }
      if (seen.has(norm(x.name))){ r.dup = true; r.notes.push('Same as a row above'); } seen.add(norm(x.name));
      x.cat = guessCat((x.type||'')+' '+x.name);
    } else if (W.kind === 'billing'){
      let charge = x.charge || 0, paid = x.paid || 0;
      if (x.amount != null && !x.charge && !x.paid){ if (x.amount >= 0) charge = x.amount; else paid = -x.amount; }
      if (charge < 0){ paid += -charge; charge = 0; } if (paid < 0){ charge += -paid; paid = 0; }
      if (!charge && !paid){ r.ok = false; r.probs.push('No amount'); return; }
      x.charge = charge; x.paid = paid;
      const m = findResident(site, x.res); x.code = m ? m.code : '';
      if (!m) r.notes.push('No resident matched "'+x.res+'": kept as written');
      const key = [x.code||norm(x.res), x.date, norm(x.desc), charge, paid].join('|');
      if (st().billing.some(b => b.site === site && [b.code||norm(b.res), b.date, norm(b.desc), b.charge, b.paid].join('|') === key)){ r.dup = true; r.notes.push('Already imported'); }
    } else if (W.kind === 'shifts'){
      x.date = x.date || x.dateFrom; if (!x.date){ r.ok = false; r.probs.push('No date'); return; }
      x.who = [x.staff, x.last].filter(Boolean).join(' ').trim();
      const names = (s.staff[site]||[]).map(p => p.n);
      x.match = names.find(n => norm(n) === norm(x.who)) || names.find(n => x.who && norm(n).startsWith(norm(firstWord(x.who)))) || '';
      if (x.who && !x.match) r.notes.push(x.who+' is not on staff here: comes in as an open shift');
      const ss = (s.sched||{}).shifts || [];
      if (ss.some(y => y.site === site && y.date === x.date && y.start === x.start && (y.staff||'') === (x.match||''))){ r.dup = true; r.notes.push('Already on the schedule'); }
    }
  }

  // ---------- bringing records in ----------
  function commit(W, rows){
    const I = st(), s = S(), site = W.site, batch = {id:'imp-'+uid(), at:new Date().toISOString(), by:A.tier().name+' (you)', site, kind:W.kind, src:W.src, file:W.fileName, ids:[], count:0, undone:false};
    if (W.kind === 'residents'){
      const used = usedCodes(site);
      rows.forEach(r => { const x = r.rec, code = nextCode(site, used);
        const note = [x.room ? 'Room '+x.room : '', x.notes||''].filter(Boolean).join('. ') || 'Brought over from '+sys(W.src).n;
        I.residents.push({code, site, nick:x.nick, room:x.room||'', moveIn:x.moveIn||'', moveOut:x.moveOut||'', payer:x.payer||'', rate:x.rate==null?null:x.rate, note, batch:batch.id, src:W.src});
        if (x.moveOut && x.moveOut <= today()){ s.movedOut = Array.isArray(s.movedOut) ? s.movedOut : []; s.movedOut.push({site, code, nick:x.nick, date:x.moveOut, why:'Other', to:'', by:'Brought over from '+sys(W.src).n, at:new Date().toISOString(), imported:batch.id}); }
        batch.ids.push(code); });
      syncResidents();
    } else if (W.kind === 'staff'){
      s.staff[site] = s.staff[site] || [];
      const need = (D.SITES.find(x => x.id === site)||{}).setting === 'cbrf' ? 15 : 8;
      rows.forEach(r => { const x = r.rec;
        s.staff[site].push({n:x.full, hours:0, need, bg:'', status:'Brought over: check training', imported:batch.id});
        I.staffMeta[x.full] = {site, role:x.role||'', hire:x.hire||'', phone:x.phone||'', email:x.email||'', batch:batch.id};
        batch.ids.push(x.full); });
      patchHr();
    } else if (W.kind === 'vendors'){
      if (window.SSVendors) window.SSVendors.list(site); // make sure the vendor list exists before adding to it
      if (!s.vendors || !Array.isArray(s.vendors.list)) { toast('Open Vendors once, then try again'); return null; }
      rows.forEach(r => { const x = r.rec, id = 'v-'+uid();
        s.vendors.list.push({id, site, name:x.name, type:x.type||'Other', cat:x.cat, contact:x.contact||'', phone:x.phone||'', email:x.email||'', account:x.account||'', terms:x.terms||'', start:'', end:'', renew:'auto', phi:/pharm/i.test(x.type||x.name), notes:[x.notes||'', 'Brought over from '+sys(W.src).n].filter(Boolean).join('. '), recurring:[], active:true, imported:batch.id});
        batch.ids.push(id); });
    } else if (W.kind === 'billing'){
      rows.forEach(r => { const x = r.rec, id = 'bh-'+uid();
        I.billing.push({id, site, code:x.code, res:x.code ? '' : x.res, date:x.date, desc:x.desc||'', charge:x.charge, paid:x.paid, balance:x.balance==null?null:x.balance, batch:batch.id, src:W.src});
        batch.ids.push(id); });
    } else if (W.kind === 'shifts'){
      if (!window.SSSched){ toast('The schedule is not available'); return null; }
      const L = window.SSSched.ensure().shifts;
      rows.forEach(r => { const x = r.rec, id = uid();
        L.push({id, site, date:x.date, start:x.start, end:x.end, staff:x.match||null, kind:'shift', note:[x.note||'', x.who && !x.match ? 'Was: '+x.who : '', /brought over/i.test(x.note||'') ? '' : 'Brought over'].filter(Boolean).join('. '), imported:batch.id});
        batch.ids.push(id); });
    }
    batch.count = batch.ids.length;
    I.batches.unshift(batch); save();
    return batch;
  }
  function undo(b){
    const I = st(), s = S();
    if (b.kind === 'residents'){
      I.residents = I.residents.filter(r => r.batch !== b.id);
      s.movedOut = (s.movedOut||[]).filter(x => x.imported !== b.id);
      Object.keys(D.RESIDENTS).forEach(k => { const arr = D.RESIDENTS[k]; for (let i = arr.length-1; i >= 0; i--) if (arr[i].imported && b.site === k && b.ids.includes(arr[i].code)) arr.splice(i,1); });
    } else if (b.kind === 'staff'){
      s.staff[b.site] = (s.staff[b.site]||[]).filter(p => p.imported !== b.id);
      b.ids.forEach(n => { delete I.staffMeta[n]; if (s.hr && s.hr.people && s.hr.people[n] && !(s.staff[b.site]||[]).some(p => p.n === n)) delete s.hr.people[n]; });
    } else if (b.kind === 'vendors'){ if (s.vendors && s.vendors.list) s.vendors.list = s.vendors.list.filter(v => v.imported !== b.id); }
    else if (b.kind === 'billing'){ I.billing = I.billing.filter(x => x.batch !== b.id); }
    else if (b.kind === 'shifts'){ if (s.sched && s.sched.shifts) s.sched.shifts = s.sched.shifts.filter(x => x.imported !== b.id); }
    b.undone = true; b.undoneAt = new Date().toISOString(); save();
  }

  // ---------- blank templates and sample files (fictional) ----------
  function template(kind){
    const T = {
      residents:[['First name or nickname','Room','Move-in date','Move-out date','Who pays','Monthly rate','Notes'],['Ruthie (sample)','2','03/01/2025','','Private pay','5200','Likes coffee at 7']],
      staff:[['Name','Role','Hire date','Phone','Email','Status'],['Sample Caregiver','Caregiver','06/15/2024','555-0100','sample@example.com','Active']],
      vendors:[['Vendor','Type','Contact','Phone','Email','Account number','Terms','Notes'],['Example Pharmacy','Pharmacy','Pharmacist on duty','555-0101','orders@pharmacy.example','LTC-001','Net 30','']],
      billing:[['Resident or unit','Date','Description','Charge','Payment','Balance'],['Ruthie (sample)','11/01/2026','November room and board','5200.00','','5200.00'],['Ruthie (sample)','11/05/2026','Payment, thank you','','5200.00','0.00']],
      shifts:[['Date','Start','End','Staff','Note'],['12/08/2026','7:00 AM','3:00 PM','Caregiver A','Day shift']]
    };
    return csv(T[kind]);
  }
  const SAMPLES = [
    {id:'alis', src:'alis', kind:'residents', name:'Care software census (sample)', file:'sample-census-care-software.csv', text:() => csv([
      ['Census report (sample, fictional people)'],['As of '+today()],[],
      ['Resident Last Name','Resident First Name','Room','Admit Date','Discharge Date','Payer Source','Date of Birth','Primary Diagnosis','Monthly Rate'],
      ['Sample','Mabel','3','2024-04-12','','Family Care MCO','01/02/1940','(sample)','4,850.00'],
      ['Example','Otto','5','2025-09-30','','Private pay','03/04/1938','(sample)','$5,600.00'],
      ['Testcase','Vera','6','08/01/2023','10/15/2026','IRIS','05/06/1935','(sample)','4,700'],
      [],['Total residents: 3']])},
    {id:'appfolio', src:'appfolio', kind:'residents', name:'Rental software rent roll (sample)', file:'sample-rent-roll-rental-software.csv', text:() => csv([
      ['Rent Roll (sample, fictional tenants)'],[],
      ['Property','Unit','Tenant','Status','Move-in','Move-out','Rent','Phone Numbers','Emails'],
      ['Sample House','Room A','Sample, Nell','Current','02/01/2025','','5,100.00','555-0110','nell@example.com'],
      ['Sample House','Room B','Example, Hugo','Current','07/15/2024','','4,950.00','',''],
      ['Sample House','Room C','','Vacant','','','5,000.00','',''],
      ['Total','','','','','','15,050.00','','']])},
    {id:'buildium', src:'buildium', kind:'billing', name:'Rental software tenant ledger (sample)', file:'sample-tenant-ledger.csv', text:() => csv([
      ['Tenant ledger (sample)'],
      ['Date','Unit','Tenant','Description','Charge','Payment','Balance'],
      ['10/01/2026','Room A','Sample, Nell','Rent','5,100.00','','5,100.00'],
      ['10/03/2026','Room A','Sample, Nell','Payment - check 1041','','5,100.00','0.00'],
      ['11/01/2026','Room A','Sample, Nell','Rent','5,100.00','','5,100.00'],
      ['11/01/2026','Room A','Sample, Nell','Cable add-on','25.00','','5,125.00'],
      ['11/06/2026','Room A','Sample, Nell','Payment - ACH','','5,100.00','25.00']])},
    {id:'staff', src:'quickbooks', kind:'staff', name:'Payroll employee list (sample)', file:'sample-employees.csv', text:() => csv([
      ['First Name','Last Name','Job Title','Hire Date','Mobile','Email','Employment Status'],
      ['Sample','Worker','Caregiver','2025-03-10','555-0120','worker@example.com','Active'],
      ['Example','Helper','Caregiver','2026-01-05','555-0121','','Active'],
      ['Former','Person','Caregiver','2022-05-01','','','Terminated']])},
    {id:'vendors', src:'quickbooks', kind:'vendors', name:'Accounting vendor list (sample)', file:'sample-vendors.csv', text:() => csv([
      ['Vendor','Company','Phone','Email','Account #','Terms','Category'],
      ['Example Plumbing','Example Plumbing LLC','555-0130','help@plumbing.example','','Due on receipt','Repairs'],
      ['Example Snow and Lawn','','555-0131','','SL-22','Net 15','Maintenance'],
      ['Example Gloves and PPE','','555-0132','sales@ppe.example','PPE-9','Net 30','Supplies']])},
    {id:'shifts', src:'wheniwork', kind:'shifts', name:'Scheduling app shifts (sample)', file:'sample-shifts.csv', text:() => { const d = n => { const x = new Date(Date.now()+n*864e5); return (x.getMonth()+1)+'/'+x.getDate()+'/'+x.getFullYear(); };
      return csv([['First Name','Last Name','Position','Start','End','Notes'],
        ['Caregiver','A','Caregiver',d(9)+' 7:00 AM',d(9)+' 3:00 PM','Brought over (sample)'],
        ['Caregiver','B','Caregiver',d(9)+' 3:00 PM',d(9)+' 11:00 PM',''],
        ['Temp','Worker','Caregiver',d(9)+' 11:00 PM',d(10)+' 7:00 AM','Awake overnight']]); }}
  ];

  // ---------- the screen ----------
  let W = null; // the import in progress (memory only; the file never leaves this browser)
  const fresh = () => ({step:1, src:'paper', kind:'residents', site:SITES().some(x => x.id === S().site) ? S().site : 'maple', fileName:'', sheets:null, sheet:0, rows:null, headRow:0, headers:[], body:[], map:{}, checked:null, include:{}, done:null});

  R.import = v => {
    if (!W) W = fresh();
    patchHr();
    const isMgr = ['manager','owner','multi'].includes(S().tier);
    v.append(head('Switching from another system', 'Bring your old records', 'Move residents, staff, vendors, rent and billing history, and shifts from your old care, rental, scheduling or paper system. Export a spreadsheet there, bring it here, check it, and keep working.'));
    if (!isMgr){ v.append(h('div',{class:'card soft'}, h('p',null,'Bringing records over is done by the house manager or owner. Switch "View as" to a manager or owner to try it.'))); return; }
    v.append(h('div',{class:'card warn'}, h('b',null,'Test version: made-up or sample records only'),
      h('p',{class:'small'},'Files are read inside this browser and are not uploaded anywhere. Birth dates, diagnoses, insurance numbers, addresses, phone numbers and last names of residents are left behind on purpose until the HIPAA groundwork is in place. Try the sample files below to see how it works.')));
    const steps = ['Where from','Your file','Match columns','Check','Done'];
    v.append(h('div',{class:'chips',role:'list','aria-label':'Steps'}, steps.map((t, i) => h('span',{role:'listitem',class:'chip '+(W.step === i+1 ? '' : W.step > i+1 ? 'calm' : 'grey'),'aria-current':W.step === i+1 ? 'step' : null},(W.step > i+1 ? '✓ ' : (i+1)+'. ')+t))));
    const box = h('div',{class:'grid'}); v.append(box);
    [null, step1, step2, step3, step4, step5][W.step](box);
    v.append(history(), systemsTable());
  };

  function step1(box){
    const s = sys(W.src);
    const srcSel = h('select',{id:'imp-src'}, Object.keys(GROUPS).map(g => h('optgroup',{label:GROUPS[g]}, SYSTEMS.filter(x => x.g === g).map(x => h('option',{value:x.id,selected:x.id === W.src},x.n)))));
    srcSel.addEventListener('change', () => { W.src = srcSel.value; if (!sys(W.src).kinds.includes(W.kind)) W.kind = sys(W.src).kinds[0]; A.route(); });
    const siteSel = h('select',{id:'imp-site'}, SITES().map(x => h('option',{value:x.id,selected:x.id === W.site},x.name)));
    siteSel.addEventListener('change', () => { W.site = siteSel.value; });
    const kinds = h('div',{class:'row',role:'radiogroup','aria-label':'What are you bringing over?'}, Object.keys(KINDS).map(k => {
      const on = W.kind === k, can = s.kinds.includes(k);
      return h('button',{type:'button',class:'btn sm '+(on ? '' : 'quiet'),role:'radio','aria-checked':on ? 'true' : 'false',title:can ? null : 'Not usually kept in '+s.n+', but you can still bring a file',onclick:()=>{ W.kind = k; A.route(); }}, KINDS[k].ic+' '+KINDS[k].t);
    }));
    const L = LIVE[s.live];
    box.append(h('div',{class:'card'},
      h('div',{class:'grid g2'}, h('label',{class:'f',for:'imp-src'},'Where are your records now?',srcSel), h('label',{class:'f',for:'imp-site'},'Which home are they for?',siteSel)),
      h('div',{class:'flab',id:'imp-kind-l'},'What are you bringing over?'), kinds,
      h('div',{class:'card soft'},
        h('div',{class:'row'}, h('b',null,'Getting your file out of '+s.n), h('span',{class:'chip '+L[1]},L[0])),
        h('ol',{class:'steps'}, s.how.map(x => h('li',null,x))),
        s.note ? h('p',{class:'small muted'},s.note) : null,
        h('p',{class:'small muted'},'Most programs call it Export, Download, Excel or CSV. A report with a title or totals at the top or bottom is fine: the wizard skips those lines.')),
      h('div',{class:'row'}, h('button',{class:'btn',type:'button',onclick:()=>{ W.step = 2; A.route(); }},'Next: bring the file'),
        h('button',{class:'btn ghost sm',type:'button',onclick:()=>download('steady-shift-blank-'+W.kind+'.csv','text/csv',template(W.kind))},'Blank '+KINDS[W.kind].t.toLowerCase()+' template'))));
  }

  async function loadFile(f){
    try {
      W.fileName = f.name;
      if (/\.xls$/i.test(f.name)) return toast('Old .xls files: open in Excel and Save As .xlsx or CSV first');
      if (/\.xlsx$/i.test(f.name) || f.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'){ W.sheets = await readXlsx(await f.arrayBuffer()); W.sheet = 0; useRows(W.sheets[0] ? W.sheets[0].rows : []); }
      else { W.sheets = null; useRows(parseDelimited(await f.text())); }
    } catch(e){ console.error(e); toast(e.message || 'Could not read that file'); }
  }
  function useRows(rows){
    rows = rows.map(r => Array.from(r, c => c == null ? '' : String(c)));
    if (!rows.some(r => r.some(Boolean))) return toast('That file looks empty');
    W.rows = rows; setHead(findHeaderRow(rows)); W.step = 3; A.route();
  }
  function setHead(i){
    W.headRow = i; const width = Math.max(...W.rows.map(r => r.length));
    W.headers = Array.from({length:width}, (_, k) => (W.rows[i]||[])[k] || ('Column '+(k+1)));
    W.body = W.rows.slice(i+1);
    const saved = st().maps[mapKey(W.src, W.kind, W.headers)];
    W.map = saved ? Object.assign({}, saved) : guessMap(W.kind, W.headers); W.fromSaved = !!saved;
  }

  function step2(box){
    const inp = h('input',{type:'file',id:'imp-file',accept:'.csv,.tsv,.txt,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
    inp.addEventListener('change', () => { if (inp.files[0]) loadFile(inp.files[0]); });
    const drop = h('div',{class:'card soft',style:'border-style:dashed;text-align:center'}, h('b',null,'Drop the file here'), h('p',{class:'small muted'},'CSV or Excel (.xlsx). Nothing is uploaded.'), h('label',{class:'f',for:'imp-file',style:'justify-items:center'},'Or choose a file', inp));
    drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('calm'); });
    drop.addEventListener('dragleave', () => drop.classList.remove('calm'));
    drop.addEventListener('drop', e => { e.preventDefault(); drop.classList.remove('calm'); const f = e.dataTransfer.files[0]; if (f) loadFile(f); });
    const ta = h('textarea',{id:'imp-paste',rows:'5',placeholder:'Or copy the rows in Excel or Google Sheets (headers included) and paste them here'});
    const samples = SAMPLES.filter(x => x.kind === W.kind);
    box.append(h('div',{class:'card'},
      h('h2',null,KINDS[W.kind].ic+' '+KINDS[W.kind].t+' from '+sys(W.src).n), h('p',{class:'small muted'},'Going to '+sname(W.site)+'.'),
      drop,
      h('label',{class:'f',for:'imp-paste'},'Paste instead', ta),
      h('div',{class:'row'}, h('button',{class:'btn sm',type:'button',onclick:()=>{ if (!ta.value.trim()) return toast('Paste some rows first'); W.fileName = 'Pasted rows'; W.sheets = null; useRows(parseDelimited(ta.value)); }},'Use pasted rows'),
        h('button',{class:'btn quiet sm',type:'button',onclick:()=>{ W.step = 1; A.route(); }},'Back')),
      samples.length ? h('div',{class:'grid'}, h('b',null,'No file handy? Try a sample'), h('div',{class:'row'}, samples.map(x => h('button',{class:'btn ghost sm',type:'button',onclick:()=>{ W.src = x.src; W.fileName = x.file; W.sheets = null; useRows(parseDelimited(x.text())); }},'Try: '+x.name)),
        samples.map(x => h('button',{class:'btn quiet sm',type:'button',onclick:()=>download(x.file,'text/csv',x.text())},'Download '+x.file)))) : null));
  }

  function step3(box){
    const K = KINDS[W.kind];
    const ex = k => { for (const r of W.body){ const c = r[k]; if (c && String(c).trim()) return String(c).trim(); } return ''; };
    const opts = (sel) => [h('option',{value:''},'(leave empty)')].concat(W.headers.map((t, i) => h('option',{value:String(i),selected:String(sel) === String(i)}, t+(ex(i) ? '  e.g. '+ex(i).slice(0,30) : ''))));
    const rowsT = h('table',{class:'t'}, h('thead',null,h('tr',null,['Steady Shift field','Column in your file','First value'].map(x => h('th',{scope:'col'},x)))),
      h('tbody',null, K.fields.map(([key, label, , , req]) => {
        const sel = h('select',{'aria-label':label}, opts(W.map[key]));
        const exCell = h('td',{class:'small'}, W.map[key] != null ? ex(W.map[key]) : '');
        sel.addEventListener('change', () => { if (sel.value === '') delete W.map[key]; else W.map[key] = +sel.value; exCell.textContent = sel.value === '' ? '' : ex(+sel.value); });
        return h('tr',null, h('td',null, h('b',null,label), req ? h('span',{class:'small muted'},' (needed)') : null), h('td',null,sel), exCell);
      })));
    const hr = h('select',{id:'imp-head'}, W.rows.slice(0, 25).map((r, i) => h('option',{value:String(i),selected:i === W.headRow},'Row '+(i+1)+': '+r.filter(Boolean).slice(0,4).join(' · ').slice(0,60))));
    hr.addEventListener('change', () => { setHead(+hr.value); A.route(); });
    const sheetSel = W.sheets && W.sheets.length > 1 ? h('label',{class:'f',for:'imp-sheet'},'Which tab?', (() => { const s = h('select',{id:'imp-sheet'}, W.sheets.map((x, i) => h('option',{value:String(i),selected:i === W.sheet},x.name))); s.addEventListener('change', () => { W.sheet = +s.value; useRows(W.sheets[W.sheet].rows); }); return s; })()) : null;
    const used = new Set(Object.values(W.map).map(Number));
    const left = W.headers.map((t, i) => [t, i]).filter(([t, i]) => !used.has(i) && W.body.some(r => r[i] && String(r[i]).trim()));
    const sens = W.kind === 'residents' ? left.filter(([t]) => SENSITIVE.test(norm(t))) : [];
    const other = left.filter(x => !sens.includes(x));
    box.append(h('div',{class:'card'},
      h('h2',null,'Match the columns'), h('p',{class:'small muted'}, W.fileName+' · '+W.body.filter(r => r.some(c => String(c||'').trim())).length+' rows. '+(W.fromSaved ? 'Using the match you saved last time for this kind of file.' : 'We guessed the matches. Change any that are wrong.')),
      h('div',{class:'grid g2'}, sheetSel, h('label',{class:'f',for:'imp-head'},'Column names are on', hr)),
      h('div',{class:'tablewrap'}, rowsT),
      sens.length ? h('div',{class:'card warn'}, h('b',null,'Left behind on purpose (health and identity details)'), h('div',{class:'chips'}, sens.map(([t]) => h('span',{class:'chip amber'},t))), h('p',{class:'small'},'These stay in your old system for now. They come over once the HIPAA groundwork is done.')) : null,
      other.length ? h('p',{class:'small muted'},'Not brought over: '+other.map(([t]) => t).join(', ')+'.') : null,
      h('div',{class:'row'}, h('button',{class:'btn',type:'button',onclick:()=>{
          const miss = K.fields.filter(f => f[4] && W.map[f[0]] == null && !(W.kind === 'shifts' && f[0] === 'date'));
          if (miss.length) return toast('Pick a column for: '+miss.map(f => f[1]).join(', '));
          if (W.kind === 'billing' && W.map.charge == null && W.map.paid == null && W.map.amount == null) return toast('Pick a column for the charge, payment or amount');
          st().maps[mapKey(W.src, W.kind, W.headers)] = Object.assign({}, W.map); save();
          W.checked = check(W); W.include = {}; W.checked.forEach(r => { W.include[r.i] = r.ok && !r.dup; }); W.step = 4; A.route(); }},'Next: check the rows'),
        h('button',{class:'btn quiet sm',type:'button',onclick:()=>{ W.step = 2; A.route(); }},'Back'))));
  }

  function step4(box){
    const C = W.checked, K = KINDS[W.kind];
    const good = C.filter(r => r.ok && !r.dup).length, dup = C.filter(r => r.ok && r.dup).length, bad = C.filter(r => !r.ok && !r.skip && !r.vacant).length;
    const count = () => C.filter(r => W.include[r.i]).length;
    const btn = h('button',{class:'btn',type:'button'});
    const setBtn = () => { const n = count(); btn.textContent = 'Bring in '+n+' '+(n === 1 ? K.one : K.one === 'staff member' ? 'staff members' : K.one+'s'); btn.disabled = !n; };
    const show = (r) => {
      const x = r.rec;
      if (W.kind === 'residents') return [x.nick||x.name||'', x.room||'', fmtDate(x.moveIn), x.payer||'', x.rate != null ? money(x.rate) : ''];
      if (W.kind === 'staff') return [x.full||x.name||'', x.role||'', fmtDate(x.hire), x.phone||'', x.email||''];
      if (W.kind === 'vendors') return [x.name||'', x.type||'', x.cat||'', x.contact||'', x.phone||''];
      if (W.kind === 'billing') return [x.code ? x.code+' ('+x.res+')' : x.res||'', fmtDate(x.date), x.desc||'', x.charge ? money(x.charge) : '', x.paid ? money(x.paid) : ''];
      return [fmtDate(x.date), (x.start||'')+' to '+(x.end||''), x.match || x.who || 'Open', x.note||'', ''];
    };
    const cols = {residents:['Name','Room','Move-in','Who pays','Rate'], staff:['Name','Role','Hired','Phone','Email'], vendors:['Vendor','Type','Category','Contact','Phone'], billing:['Resident','Date','What','Charge','Payment'], shifts:['Date','Time','Who','Note','']}[W.kind];
    const t = h('table',{class:'t'}, h('thead',null,h('tr',null,['Bring in','Row'].concat(cols, ['Check']).map(x => h('th',{scope:'col'},x)))),
      h('tbody',null, C.filter(r => !r.skip).slice(0, 300).map(r => {
        const cb = h('input',{type:'checkbox',checked:!!W.include[r.i],disabled:!r.ok,'aria-label':'Bring in row '+(W.headRow+r.i+2)});
        cb.addEventListener('change', () => { W.include[r.i] = cb.checked; setBtn(); });
        return h('tr',null, h('td',null,cb), h('td',{class:'small muted'},String(W.headRow+r.i+2)), show(r).map(c => h('td',null,c)),
          h('td',null, !r.ok ? h('span',{class:'chip '+(r.vacant ? 'grey' : 'red')},r.probs.join('; ')) : r.dup ? h('span',{class:'chip amber'},r.notes.join('; ')) : r.notes.length ? h('span',{class:'chip grey'},r.notes.join('; ')) : h('span',{class:'chip calm'},'Ready')));
      })));
    btn.addEventListener('click', () => { const rows = C.filter(r => W.include[r.i] && r.ok); if (!rows.length) return; const b = commit(W, rows); if (!b) return; W.done = b; W.step = 5; toast('Brought in '+b.count); A.route(); });
    setBtn();
    box.append(h('div',{class:'card'},
      h('h2',null,'Check before bringing in'),
      h('div',{class:'grid g3'}, h('div',{class:'stat good'},h('b',null,String(good)),h('span',null,'ready')), h('div',{class:'stat warnc'},h('b',null,String(dup)),h('span',null,'already here or left out (tick to bring anyway)')), h('div',{class:'stat'},h('b',null,String(bad)),h('span',null,'need fixing in the file'))),
      bad ? h('p',{class:'small'},'Rows that need fixing are skipped. Fix them in your file and bring it again later: rows already brought in are recognized and not doubled.') : null,
      h('div',{class:'tablewrap'}, t),
      C.length > 300 ? h('p',{class:'small muted'},'Showing the first 300 rows. All ticked rows are brought in.') : null,
      h('p',{class:'small muted'},'Going to '+sname(W.site)+'. You can undo the whole import afterwards.'),
      h('div',{class:'row'}, btn, h('button',{class:'btn quiet sm',type:'button',onclick:()=>{ W.step = 3; A.route(); }},'Back to columns'))));
  }

  function step5(box){
    const b = W.done, where = {residents:['#/residents','Residents'], staff:['#/hr','Employee files'], vendors:['#/vendors','Vendors'], billing:['#/import','Billing history below'], shifts:['#/schedule','Schedule']}[b.kind];
    box.append(h('div',{class:'card calm'},
      h('h2',null,'✓ Brought in '+b.count+' '+KINDS[b.kind].t.toLowerCase()),
      h('p',null,'From '+sys(b.src).n+' to '+sname(b.site)+'. '+({residents:'They now show in meals, hand-off, orders and care plans. Residents with a past move-out date are under past residents.', staff:'They are on the schedule list and have an employee file. Their training hours start at zero: check each file.', vendors:'Add contracts and recurring orders on each vendor.', billing:'The history is kept below for questions and year-end. Current charges keep going through Money and people sync.', shifts:'Shifts for people not on staff here came in as open shifts.'})[b.kind]),
      h('div',{class:'row'}, h('a',{class:'btn',href:where[0]},'Open '+where[1]), h('button',{class:'btn ghost sm',type:'button',onclick:()=>{ const k = W.kind, s = W.src, si = W.site; W = fresh(); W.kind = k; W.src = s; W.site = si; W.step = 2; A.route(); }},'Bring another file'),
        h('button',{class:'btn quiet sm',type:'button',onclick:()=>{ if (!confirm('Undo this import? The '+b.count+' records it added are removed.')) return; undo(b); toast('Import undone'); W = fresh(); A.route(); }},'Undo this import'))));
  }

  function history(){
    const I = st(), B = I.batches;
    const wrap = h('div',{class:'grid'});
    if (B.length) wrap.append(h('div',{class:'card'}, h('h2',null,'Past imports'),
      h('div',{class:'tablewrap'}, h('table',{class:'t'}, h('thead',null,h('tr',null,['When','What','From','Home','Records',''].map(x => h('th',{scope:'col'},x)))),
        h('tbody',null, B.slice(0, 30).map(b => h('tr',null, h('td',null,fmtAny(b.at)), h('td',null,KINDS[b.kind].t), h('td',null,sys(b.src).n+(b.file ? ' · '+b.file : '')), h('td',null,sname(b.site)), h('td',null,b.undone ? h('span',{class:'chip grey'},'Undone') : String(b.count)),
          h('td',null, b.undone ? null : h('button',{class:'btn quiet sm',type:'button',onclick:()=>{ if (!confirm('Undo this import? The '+b.count+' records it added are removed.')) return; undo(b); toast('Import undone'); A.route(); }},'Undo')))))))));
    const site = W ? W.site : S().site, bill = I.billing.filter(x => x.site === site);
    if (bill.length){
      const byRes = {}; bill.forEach(x => { const k = x.code || x.res; (byRes[k] = byRes[k] || {c:0, p:0, n:0}); byRes[k].c += x.charge; byRes[k].p += x.paid; byRes[k].n++; });
      const exp = () => csv([['Billing history brought over (sample), '+sname(site)],['Resident','Name in old system','Date','What','Charge','Payment','Balance in old system','From']].concat(bill.slice().sort((a,b) => a.date < b.date ? -1 : 1).map(x => [x.code, x.res, x.date, x.desc, x.charge.toFixed(2), x.paid.toFixed(2), x.balance == null ? '' : x.balance.toFixed(2), sys(x.src).n])));
      wrap.append(h('div',{class:'card'}, h('h2',null,'Billing history brought over · '+sname(site)),
        h('div',{class:'tablewrap'}, h('table',{class:'t'}, h('thead',null,h('tr',null,['Resident','Entries','Charged','Paid','Difference'].map(x => h('th',{scope:'col'},x)))),
          h('tbody',null, Object.entries(byRes).map(([k, x]) => h('tr',null, h('td',null,k), h('td',null,String(x.n)), h('td',null,money(x.c)), h('td',null,money(x.p)), h('td',null, Math.abs(x.c - x.p) > 0.005 ? h('span',{class:'chip amber'},money(x.c - x.p)) : h('span',{class:'chip calm'},'Even'))))))),
        h('div',{class:'row'}, h('button',{class:'btn ghost sm',type:'button',onclick:()=>download('steady-shift-billing-history-'+site+'.csv','text/csv',exp())},'Download (.csv)'))));
    }
    return wrap;
  }

  function systemsTable(){
    return h('details',{class:'card'}, h('summary',null,h('b',null,'Which systems can connect, and how')),
      h('p',{class:'small muted'},'Every system on this list can export a spreadsheet today, so every home can switch now. Live connections come later and are planned in this order: Google and Microsoft, then scheduling tools, then rental software with open APIs, then care records (EHRs) after the HIPAA groundwork, because those need the vendor\'s approval and a business associate agreement.'),
      h('div',{class:'tablewrap'}, h('table',{class:'t'}, h('thead',null,h('tr',null,['System','Usually holds','Today','Live connection'].map(x => h('th',{scope:'col'},x)))),
        h('tbody',null, SYSTEMS.filter(x => !['paper','other'].includes(x.id)).map(x => h('tr',null, h('td',null,h('b',null,x.n), h('div',{class:'small muted'},GROUPS[x.g])), h('td',{class:'small'},x.kinds.map(k => KINDS[k].t).join(', ')), h('td',null,h('span',{class:'chip calm'},'Spreadsheet import')), h('td',null,h('span',{class:'chip '+LIVE[x.live][1]},LIVE[x.live][0]), x.note ? h('div',{class:'small muted'},x.note) : null)))))));
  }

  // ---------- wiring ----------
  VIEWS.import = {t:'Bring your old records', ic:'📥'};
  const addNav = (t, ids, after) => { const n = NAV[t]; if (!n) return; const at = after && n.indexOf(after) >= 0 ? n.indexOf(after)+1 : n.length; n.splice(at, 0, ...ids.filter(x => !n.includes(x))); };
  addNav('owner', ['import'], 'sync'); addNav('multi', ['import'], 'sync'); addNav('manager', ['import'], 'sync');
  if (window.SSAccess && typeof SSAccess.register === 'function'){
    try { SSAccess.register({id:'import', name:'Bring your old records', ic:'📥', what:'Import residents, staff, vendors, billing history and shifts from older care, rental or paper systems.', views:['import'], tiers:['owner','multi','manager']}); } catch(e){ console.error(e); }
  }
  window.SSImport = {systems:SYSTEMS, kinds:KINDS, billing:(site, code) => st().billing.filter(x => x.site === site && (!code || x.code === code)), parseDelimited, readXlsx, parseDate, parseTime, parseMoney};
  if (/^#\/import/.test(location.hash) || document.getElementById('nav')?.children.length) { try { A.route(); } catch(e){} }
})();
