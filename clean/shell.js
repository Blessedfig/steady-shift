// Steady Shift Clean shell. Same core as the Steady Shift care app and the bookstore starter:
// tiny element builder, saved state, hash router, "View as" role tiers, switchable modules, CSV/ICS helpers.
// Feature files (jobs.js, trust.js, hire.js, money.js, grow.js) plug in through window.SSApp.register.
// Try-it version: data lives in this browser's localStorage. Sign-in and shared data come next (Supabase, like /app/).
(function(){
  const D = window.APP_DATA;
  const $ = id => document.getElementById(id);

  // ---------- tiny element builder (never sets innerHTML from user text) ----------
  function h(tag, attrs, ...kids){
    const e = document.createElement(tag);
    if (attrs) for (const k in attrs){
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (v === true) e.setAttribute(k, '');
      else e.setAttribute(k, v);
    }
    for (const c of kids.flat(9)){
      if (c == null || c === false) continue;
      e.append(c.nodeType ? c : document.createTextNode(String(c)));
    }
    return e;
  }
  const pad = n => String(n).padStart(2,'0');
  const isoDay = d => d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
  const today = () => isoDay(new Date());
  function addDays(s, n){ const d = new Date(s+'T12:00:00'); d.setDate(d.getDate()+n); return isoDay(d); }
  const fmtDate = s => { if(!s) return ''; const d = new Date(s.length === 10 ? s+'T12:00:00' : s); return isNaN(d) ? s : d.toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'}); };
  const fmtTime = s => { const d = new Date(s); return isNaN(d) ? '' : d.toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'}); };
  const fmtHM = t => { if(!t) return ''; const [H,M] = t.split(':').map(Number); return ((H%12)||12)+(M?':'+pad(M):'')+(H<12?' am':' pm'); };
  const money = n => (n < 0 ? '-$' : '$') + Math.abs(n).toFixed(2);
  const money0 = n => (n < 0 ? '-$' : '$') + Math.round(Math.abs(n)).toLocaleString();
  const uid = () => Math.random().toString(36).slice(2,9);
  function toast(msg){ document.querySelectorAll('.toast').forEach(x => x.remove()); const t = h('div',{class:'toast',role:'status'},msg); document.body.append(t); setTimeout(()=>t.remove(),2600); }
  function copy(text, btn){
    const done = () => { if(btn){ const o = btn.textContent; btn.textContent = 'Copied'; setTimeout(()=>btn.textContent=o,1500);} else toast('Copied'); };
    try { navigator.clipboard.writeText(text).then(done, ()=>toast('Select the text and copy it')); } catch(e){ toast('Select the text and copy it'); }
  }
  function head(eyebrow, title, lede){ return h('div',{class:'head'}, h('span',{class:'eyebrow'},eyebrow), h('h1',null,title), lede ? h('p',{class:'muted'},lede) : null); }

  // ---------- saved state (this browser only in the try-it version) ----------
  const KEY = 'ss-clean-v1';
  function fresh(){
    const s = JSON.parse(JSON.stringify(D.SEED)), t = today();
    s.jobs.forEach(j => { j.date = addDays(t, j.d); delete j.d; j.status = j.status || 'planned'; j.done = j.done || {}; });
    s.exp.forEach(x => { x.date = addDays(t, x.d); delete x.d; });
    s.team.forEach(m => { m.start = addDays(t, m.start); });
    s.keys.forEach(k => { k.changed = addDays(t, k.changed); k.log = []; });
    s.apps.forEach(a => { a.applied = addDays(t, a.applied); });
    s.asks.forEach(q => { q.t = addDays(t, q.t); });
    s.ourway.forEach(o => o.id = uid());
    return Object.assign(s, {tier:'owner', me:'t1', mods:{}, guides:{}, reports:[]});
  }
  let S; try { S = JSON.parse(localStorage.getItem(KEY)) || fresh(); } catch(e){ S = fresh(); }
  function save(){ try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e){} }
  const tier = () => D.TIERS.find(t => t.id === S.tier) || D.TIERS[0];
  const isOwner = () => S.tier === 'owner';
  const isLead = () => S.tier === 'owner' || S.tier === 'lead';
  const me = () => S.team.find(m => m.id === S.me) || S.team[0];
  const person = id => S.team.find(m => m.id === id) || {name:'(someone no longer on the team)'};
  const home = id => S.homes.find(x => x.id === id) || {label:'(removed home)', rooms:[], extra:[]};

  // ---------- views, modules and role tiers ----------
  const VIEWS = {home:{t:'Home', ic:'🏠'}}, R = {}, homeHooks = [], ownerHooks = [];
  function register(mod){ // mod: {id, name, what, tiers:[...], views:{id:{t,ic,render,hidden}}}
    D.MODULES[mod.id] = D.MODULES[mod.id] || {name:mod.name, what:mod.what, tiers:mod.tiers};
    for (const v in mod.views){ VIEWS[v] = {t:mod.views[v].t, ic:mod.views[v].ic, mod:mod.id, hidden:mod.views[v].hidden}; R[v] = mod.views[v].render; }
  }
  const modState = m => (S.mods[m]) || {on:true, tiers:(D.MODULES[m]||{}).tiers || D.TIERS.map(t=>t.id)};
  const viewOn = v => { const m = VIEWS[v] && VIEWS[v].mod; if (!m) return v !== 'modules' || isOwner(); const st = modState(m); return st.on && st.tiers.includes(S.tier); };

  // Simple home for cleaners: a few big buttons. Leads and owners get the full tile grid plus hooks.
  const SIMPLE = [['today','My jobs today','Checklists, entry notes, start and finish'],['ourway','How we clean','The owner’s way, step by step'],['ask','Ask the owner','Questions get answered and saved for next time'],['report','Report something','Broken, found or out of place, worded for you']];
  R.home = v => {
    const hr = new Date().getHours(), hi = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
    if (S.tier === 'cleaner'){
      v.append(head(fmtDate(today()), hi+', '+me().name.split(' ')[0], 'Tap what you need.'));
      v.append(h('div',{class:'bigbtns'}, SIMPLE.filter(([k]) => VIEWS[k] && viewOn(k)).map(([k,t,s]) => h('a',{class:'bigbtn',href:'#/'+k}, h('span',{class:'ic','aria-hidden':'true'},VIEWS[k].ic), h('span',null,t,h('small',null,s))))));
      homeHooks.forEach(f => { try { f(v); } catch(e){ console.error(e); } });
      return;
    }
    v.append(head(fmtDate(today()), hi, isOwner() ? 'Your jobs, your team and your numbers in one place.' : 'Today’s jobs and your team.'));
    homeHooks.forEach(f => { try { f(v); } catch(e){ console.error(e); } });
    const g = h('div',{class:'grid g3'});
    Object.keys(VIEWS).filter(k => k !== 'home' && !VIEWS[k].hidden && viewOn(k)).forEach(k => g.append(h('a',{class:'tile',href:'#/'+k}, h('span',{class:'ic','aria-hidden':'true'},VIEWS[k].ic), h('b',null,VIEWS[k].t))));
    v.append(h('h2',null,'Everything'), g);
    if (isOwner()) ownerHooks.forEach(f => { try { f(v); } catch(e){ console.error(e); } });
  };
  VIEWS.modules = {t:'Modules', ic:'🧩'};
  R.modules = v => {
    v.append(head('Owner', 'Modules and who sees them', 'Turn each part on or off, and choose which roles see it. Cleaners see only what they need.'));
    if (!isOwner()){ v.append(h('div',{class:'card'},'Only the owner can change modules.')); return; }
    for (const m in D.MODULES){
      const st = modState(m), card = h('div',{class:'card'}, h('h2',null,D.MODULES[m].name), h('p',{class:'small muted'},D.MODULES[m].what));
      const set = () => { S.mods[m] = st; save(); renderNav(current); };
      card.append(h('label',{class:'checkrow'}, h('input',{type:'checkbox',checked:st.on,onchange:e=>{st.on = e.target.checked; set();}}), 'On'));
      D.TIERS.forEach(t => card.append(h('label',{class:'checkrow'}, h('input',{type:'checkbox',checked:st.tiers.includes(t.id),onchange:e=>{st.tiers = e.target.checked ? [...new Set([...st.tiers,t.id])] : st.tiers.filter(x=>x!==t.id); set();}}), t.name)));
      v.append(card);
    }
  };

  function renderNav(view){
    const nav = $('nav'); nav.textContent = '';
    Object.keys(VIEWS).filter(k => !VIEWS[k].hidden && viewOn(k))
      .forEach(k => nav.append(h('a',{href:'#/'+k,'aria-current':k===view?'page':null}, h('span',{class:'ic','aria-hidden':'true'},VIEWS[k].ic), VIEWS[k].t)));
  }
  function fillSwitchers(){
    const ts = $('tierSel'), ws = $('whoSel'); ts.textContent = ''; ws.textContent = '';
    D.TIERS.forEach(t => ts.append(h('option',{value:t.id,selected:t.id===S.tier},t.name)));
    S.team.forEach(m => ws.append(h('option',{value:m.id,selected:m.id===S.me},m.name)));
  }
  $('tierSel').addEventListener('change', e => { S.tier = e.target.value; save(); go('home'); });
  $('whoSel').addEventListener('change', e => { S.me = e.target.value; save(); route(); });
  $('resetBtn').addEventListener('click', () => { if (confirm('Erase what you typed on this device and start over with the sample data?')){ S = fresh(); save(); fillSwitchers(); go('home'); } });
  let current = 'home', param = '';
  function go(v){ if (location.hash === '#/'+v) route(); else location.hash = '#/'+v; }
  function route(){
    const m = (location.hash||'').match(/^#\/([a-z]+)(?:\/(.*))?/);
    current = m && VIEWS[m[1]] && viewOn(m[1]) ? m[1] : 'home';
    param = m && m[2] ? decodeURIComponent(m[2]) : '';
    renderNav(current);
    const main = $('main'); main.textContent = '';
    const view = h('div',{class:'view'}); (R[current] || R.home)(view); main.append(view);
    document.title = (VIEWS[current] ? VIEWS[current].t+' · ' : '') + 'Steady Shift Clean';
  }
  window.addEventListener('hashchange', () => { route(); window.scrollTo(0,0); });

  // ---------- spreadsheet and calendar helpers ----------
  const csvCell = s => { s = String(s==null?'':s); if (/^[=+\-@]/.test(s)) s = "'"+s; return /[",\n]/.test(s) ? '"'+s.replace(/"/g,'""')+'"' : s; };
  const toCsv = rows => rows.map(r => r.map(csvCell).join(',')).join('\r\n')+'\r\n';
  function download(name, type, text){
    const a = h('a',{href:URL.createObjectURL(new Blob([text],{type})), download:name});
    document.body.append(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); }, 1000); toast('Downloaded '+name);
  }
  const icsEsc = s => String(s).replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n');
  function addMin(time, m){ const [hh,mm] = time.split(':').map(Number); const t = hh*60+mm+m; return pad(Math.floor(t/60)%24)+':'+pad(t%60); }
  function toIcs(list){ // list: {id,date,time,mins,title,note}
    const TZ = D.TIMEZONE, c = (d,t) => d.replace(/-/g,'')+'T'+t.replace(':','')+'00';
    const stamp = new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');
    const L = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Steady Shift Clean//EN','CALSCALE:GREGORIAN',
      'BEGIN:VTIMEZONE','TZID:'+TZ,'BEGIN:DAYLIGHT','TZOFFSETFROM:-0600','TZOFFSETTO:-0500','TZNAME:CDT','DTSTART:19700308T020000','RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU','END:DAYLIGHT',
      'BEGIN:STANDARD','TZOFFSETFROM:-0500','TZOFFSETTO:-0600','TZNAME:CST','DTSTART:19701101T020000','RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU','END:STANDARD','END:VTIMEZONE'];
    list.forEach(e => L.push('BEGIN:VEVENT','UID:'+e.id+'@ss-clean','DTSTAMP:'+stamp,'DTSTART;TZID='+TZ+':'+c(e.date,e.time),'DTEND;TZID='+TZ+':'+c(e.date,addMin(e.time,e.mins||60)),'SUMMARY:'+icsEsc(e.title),'DESCRIPTION:'+icsEsc(e.note||''),'END:VEVENT'));
    L.push('END:VCALENDAR'); return L.join('\r\n')+'\r\n';
  }
  const daysAgo = s => Math.round((new Date(today()+'T12:00:00') - new Date(s+'T12:00:00'))/864e5);

  window.SSApp = {D, h, state:()=>S, save, toast, copy, tier, isOwner, isLead, me, person, home, fmtDate, fmtTime, fmtHM, money, money0, head, download, toCsv, toIcs, csvCell,
    R, VIEWS, register, viewOn, route:()=>route(), go, isoDay, today, addDays, daysAgo, uid, param:()=>param, homeHooks, ownerHooks, fillSwitchers};

  function start(){ fillSwitchers(); route(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else setTimeout(start, 0);
})();
