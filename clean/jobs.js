// Jobs, schedule, client homes, visit checklists and "report something" with professional wording.
(function(){
  const A = window.SSApp; if (!A) return;
  const {h, head, toast, fmtDate, fmtHM, fmtTime, money, uid, today, addDays} = A;
  const D = A.D, S = () => A.state();
  const PAIR_DAYS = 14; // new team members work with a trained partner for their first two weeks

  const jobMins = j => Math.round((A.home(j.home).hrs || 2) * 60 / Math.max(1, (j.who||[]).length > 1 ? Math.min(j.who.length, 2) : 1));
  const isNew = m => m && m.role !== 'owner' && A.daysAgo(m.start) < PAIR_DAYS;
  function tasksFor(hm){ // [{key, room, task}]
    const out = [];
    (hm.rooms||[]).forEach((r,i) => (D.ROOMS[r]||[]).forEach((t,k) => out.push({key:i+':'+k, room:r+(hm.rooms.filter(x=>x===r).length>1 ? ' '+(hm.rooms.slice(0,i+1).filter(x=>x===r).length) : ''), task:t})));
    (hm.extra||[]).forEach((t,k) => out.push({key:'x:'+k, room:'Extras for this home', task:t}));
    return out;
  }
  const progress = j => { const all = tasksFor(A.home(j.home)); const n = all.filter(t => j.done && j.done[t.key]).length; return {n, of:all.length}; };
  const statusChip = j => j.status === 'done' ? h('span',{class:'chip calm'},'Finished') : j.status === 'inprog' ? h('span',{class:'chip'},'In progress') : h('span',{class:'chip grey'},'Planned');
  const whoNames = j => (j.who||[]).map(id => A.person(id).name.split(' (')[0]).join(', ');
  const myJobs = date => S().jobs.filter(j => j.date === date && (S().tier === 'owner' || (j.who||[]).includes(S().me))).sort((a,b) => a.time.localeCompare(b.time));

  function jobItem(j, showDate){
    const hm = A.home(j.home), p = progress(j);
    return h('a',{class:'item',href:'#/visit/'+j.id,style:'text-decoration:none;color:inherit'},
      h('b',null, (showDate ? fmtDate(j.date)+' · ' : '') + fmtHM(j.time)+' · '+hm.label),
      h('div',{class:'meta'}, statusChip(j), h('span',null,whoNames(j)), h('span',null,(hm.hrs||0)+' hr job'), p.n ? h('span',null,p.n+' of '+p.of+' tasks') : null,
        (j.who||[]).some(id => isNew(A.person(id))) ? h('span',{class:'chip amber'},'New team member on this job') : null));
  }

  // ---------- Today ----------
  function todayView(v){
    const list = myJobs(today());
    v.append(head(fmtDate(today()), S().tier === 'owner' ? 'Today’s jobs' : 'My jobs today', 'Tap a job to see how to get in, what to watch for, and the checklist.'));
    v.append(list.length ? h('div',{class:'list'}, list.map(j => jobItem(j))) : h('div',{class:'card soft'},'No jobs today. Enjoy the day.'));
    const next = S().jobs.filter(j => j.date > today() && (S().tier === 'owner' || (j.who||[]).includes(S().me))).sort((a,b) => (a.date+a.time).localeCompare(b.date+b.time)).slice(0,4);
    if (next.length) v.append(h('h2',null,'Coming up'), h('div',{class:'list'}, next.map(j => jobItem(j, true))));
  }

  // ---------- Schedule ----------
  function weekStart(s){ const d = new Date(s+'T12:00:00'); d.setDate(d.getDate() - d.getDay()); return A.isoDay(d); }
  function overlaps(j){
    const st = t => { const [H,M] = t.split(':').map(Number); return H*60+M; };
    return S().jobs.filter(o => o !== j && o.date === j.date && (o.who||[]).some(id => (j.who||[]).includes(id)))
      .some(o => st(o.time) < st(j.time)+jobMins(j) && st(j.time) < st(o.time)+jobMins(o));
  }
  function schedule(v){
    const ws = A.param() && /^\d{4}-\d\d-\d\d$/.test(A.param()) ? weekStart(A.param()) : weekStart(today());
    v.append(head('Schedule', 'Jobs this week', 'Plan cleans by client home. New team members are paired with a trained partner for their first two weeks.'));
    v.append(h('div',{class:'row'},
      h('a',{class:'btn quiet sm',href:'#/schedule/'+addDays(ws,-7)},'‹ Last week'),
      h('b',null, fmtDate(ws)+' to '+fmtDate(addDays(ws,6))),
      h('a',{class:'btn quiet sm',href:'#/schedule/'+addDays(ws,7)},'Next week ›')));
    const days = h('div',{class:'grid'});
    for (let i = 0; i < 7; i++){
      const d = addDays(ws,i), js = S().jobs.filter(j => j.date === d).sort((a,b) => a.time.localeCompare(b.time));
      if (!js.length) continue;
      days.append(h('div',{class:'day'}, h('h3',null,fmtDate(d)), js.map(j => { const it = jobItem(j); if (overlaps(j)) it.append(h('span',{class:'chip amber'},'Someone is double-booked')); return it; })));
    }
    if (!days.children.length) days.append(h('div',{class:'card soft'},'No jobs this week yet.'));
    v.append(days);
    if (!A.isLead()) return;

    // add a job
    const f = h('form',{class:'card grid'}, h('h2',null,'Add a job'),
      h('div',{class:'grid g3'},
        h('label',{class:'f'},'Client home', h('select',{name:'home',required:true}, S().homes.map(x => h('option',{value:x.id},x.label)))),
        h('label',{class:'f'},'Date', h('input',{type:'date',name:'date',value:ws > today() ? ws : today(),required:true})),
        h('label',{class:'f'},'Start time', h('input',{type:'text',name:'time',value:'09:00',pattern:'[0-2]\\d:[0-5]\\d',placeholder:'09:00',required:true}))),
      h('fieldset',{class:'f2',style:'border:0;padding:0;margin:0'}, h('legend',{class:'flab'},'Who'), S().team.map(m => h('label',{class:'checkrow'}, h('input',{type:'checkbox',name:'who',value:m.id,checked:m.id===S().me}), m.name, isNew(m) ? h('span',{class:'chip amber'},'new') : null))),
      h('div',{class:'row'}, h('button',{class:'btn',type:'submit'},'Add job')));
    f.addEventListener('submit', e => {
      e.preventDefault(); const fd = new FormData(f), who = fd.getAll('who');
      if (!who.length) return toast('Pick who is going');
      const people = who.map(A.person);
      if (people.some(isNew) && !people.some(p => !isNew(p))) toast('Heads up: a new team member is going alone. Add a trained partner if you can.');
      S().jobs.push({id:uid(), home:fd.get('home'), date:fd.get('date'), time:fd.get('time'), who, status:'planned', done:{}}); A.save(); A.route();
    });
    v.append(f);

    const fill = () => {
      let n = 0; const step = {weekly:7, biweekly:14, monthly:28};
      S().homes.forEach(hm => {
        if (!step[hm.freq]) return;
        const last = S().jobs.filter(j => j.home === hm.id).map(j => j.date).sort().pop();
        let d = last ? addDays(last, step[hm.freq]) : (() => { let x = today(); while (new Date(x+'T12:00:00').getDay() !== hm.day) x = addDays(x,1); return x; })();
        const lastJob = S().jobs.filter(j => j.home === hm.id).sort((a,b) => a.date.localeCompare(b.date)).pop();
        while (d <= addDays(today(), 28)){
          if (d >= today()){ S().jobs.push({id:uid(), home:hm.id, date:d, time:hm.time||'09:00', who:lastJob ? lastJob.who.slice() : [S().me], status:'planned', done:{}}); n++; }
          d = addDays(d, step[hm.freq]);
        }
      });
      A.save(); toast(n ? 'Added '+n+' jobs from each home’s regular schedule' : 'The next 4 weeks are already filled'); A.route();
    };
    const ics = () => {
      const list = S().jobs.filter(j => j.date >= ws && j.date <= addDays(ws, 27)).map(j => ({id:j.id, date:j.date, time:j.time, mins:jobMins(j), title:'Clean: '+A.home(j.home).label, note:'Team: '+whoNames(j)}));
      A.download('cleaning-jobs-'+ws+'.ics','text/calendar',A.toIcs(list));
    };
    v.append(h('div',{class:'card'}, h('h2',null,'Shortcuts'),
      h('div',{class:'row'}, h('button',{class:'btn ghost sm',type:'button',onclick:fill},'Fill the next 4 weeks from each home’s regular day'),
        h('button',{class:'btn quiet sm',type:'button',onclick:ics},'Add 4 weeks to a phone calendar (.ics)')),
      h('p',{class:'small muted'},'The calendar file has the home’s nickname and team only. Entry codes and client notes never leave the app.')));
  }

  // ---------- Visit (one job) ----------
  function visit(v){
    const j = S().jobs.find(x => x.id === A.param());
    if (!j){ v.append(head('Visit','Job not found'), h('a',{href:'#/today'},'Back to today')); return; }
    const hm = A.home(j.home), mine = (j.who||[]).includes(S().me) || A.isLead(), isToday = j.date === today();
    j.done = j.done || {};
    v.append(h('a',{href:A.isLead() ? '#/schedule/'+j.date : '#/today',class:'small'},'‹ Back'));
    v.append(head(fmtDate(j.date)+' · '+fmtHM(j.time), hm.label, whoNames(j)+' · about '+(hm.hrs||0)+' hours'));
    const people = (j.who||[]).map(A.person);
    if (people.some(isNew) && !people.some(p => !isNew(p))) v.append(h('div',{class:'card warn'}, h('b',null,'New team member going alone'), h('p',null,'Your rule is a trained partner for the first two weeks. Add one in the Schedule if you can.')));

    // entry and home notes: only for the team on the job, and only on the day (owner and leads always)
    if (mine && (isToday || A.isLead())){
      v.append(h('div',{class:'card soft'}, h('h2',null,'Getting in and this home'),
        h('p',null,h('b',null,'Entry: '),hm.entry||'Ask the office.'),
        hm.pets ? h('p',null,h('b',null,'Pets: '),hm.pets) : null,
        hm.likes ? h('p',null,h('b',null,'Client likes: '),hm.likes) : null,
        hm.avoid ? h('p',null,h('b',null,'Please avoid: '),hm.avoid) : null));
      v.append(h('div',{class:'card warn'}, h('h2',null,'💛 Money and valuables in this home'), h('p',null,hm.valuables||'Never move cash, wallets, cards, jewelry, pills or mail. Clean around them.'),
        h('p',{class:'small'},'Our rule everywhere: we never move money, wallets, jewelry, pills or mail. If it is in the way, clean around it or ask.')));
    } else if (!isToday) v.append(h('p',{class:'small muted'},'Entry notes and codes show on the day of the job.'));

    // arrive
    const arr = h('div',{class:'card'});
    if (!j.arrive) arr.append(h('h2',null,'Start'), h('button',{class:'btn',type:'button',onclick:()=>{ j.arrive = new Date().toISOString(); j.status = 'inprog'; A.save(); A.route(); }},'I’ve arrived'), h('p',{class:'small muted'},'Saves the time you got there. This protects you and the client.'));
    else arr.append(h('p',null,h('b',null,'Arrived '),fmtTime(j.arrive), j.leave ? [h('b',null,' · Left '),fmtTime(j.leave)] : null));
    v.append(arr);

    // checklist by room
    const all = tasksFor(hm), rooms = [...new Set(all.map(t => t.room))], p = progress(j);
    const bar = h('i',{style:'width:'+(p.of ? Math.round(100*p.n/p.of) : 0)+'%'}), barWrap = h('div',{class:'bar calm',role:'img','aria-label':p.n+' of '+p.of+' tasks done'}, bar);
    const card = h('div',{class:'card'}, h('h2',null,'Checklist'), barWrap);
    rooms.forEach(r => {
      const ts = all.filter(t => t.room === r), chip = h('span',{class:'chip'});
      const paint = () => { const dn = ts.filter(t => j.done[t.key]).length; chip.className = 'chip '+(dn===ts.length?'calm':'grey'); chip.textContent = dn+'/'+ts.length;
        const q = progress(j); bar.style.width = (q.of ? Math.round(100*q.n/q.of) : 0)+'%'; barWrap.setAttribute('aria-label', q.n+' of '+q.of+' tasks done'); };
      card.append(h('div',{class:'room'}, h('h3',null, r, chip),
        ts.map(t => { const lab = h('label',{class:'checkrow'+(j.done[t.key]?' done':'')}, h('input',{type:'checkbox',checked:!!j.done[t.key],disabled:j.status==='done'&&!A.isLead(),onchange:e=>{
          j.done[t.key] = e.target.checked; lab.classList.toggle('done', e.target.checked);
          if (!j.arrive){ j.arrive = new Date().toISOString(); j.status = 'inprog'; A.save(); A.route(); return; }
          A.save(); paint(); }}), h('span',null,t.task)); return lab; })));
      paint();
    });
    v.append(card);

    // finish with trust questions
    if (j.status !== 'done'){
      const fin = h('form',{class:'card grid'}, h('h2',null,'Finish'),
        yn('val','I left cash, wallets, jewelry, pills and mail where I found them.'),
        yn('lock','Doors are locked and the key or lockbox is back the way it was.'),
        yn('rep','Anything broken, found or out of place?', true),
        h('label',{class:'f'},'Note for the office (optional)', h('textarea',{name:'note',rows:'3',placeholder:'Example: Client asked for the oven next time.'})),
        h('button',{class:'btn',type:'submit'},'Finish this job'));
      fin.addEventListener('submit', e => {
        e.preventDefault(); const fd = new FormData(fin);
        if (!fd.get('val') || !fd.get('lock') || !fd.get('rep')) return toast('Please answer all three questions');
        j.trust = {val:fd.get('val'), lock:fd.get('lock'), rep:fd.get('rep')};
        j.note = String(fd.get('note')||''); j.leave = new Date().toISOString(); j.status = 'done'; j.by = S().me;
        if (!j.arrive) j.arrive = j.leave;
        A.save();
        if (fd.get('rep') === 'yes' || fd.get('val') === 'no' || fd.get('lock') === 'no'){ toast('Thanks for being upfront. Let’s write it up.'); A.go('report/'+j.id); }
        else { toast('Job finished. Thank you!'); A.route(); }
      });
      v.append(fin);
    } else {
      const t = j.trust || {};
      v.append(h('div',{class:'card calm'}, h('h2',null,'Finished'),
        h('p',null,'Valuables left in place: '+(t.val||'not asked')+' · Locked up: '+(t.lock||'not asked')+' · Something to report: '+(t.rep||'not asked')),
        j.note ? h('p',null,h('b',null,'Note: '),j.note) : null));
      if (A.isLead()){
        const txt = clientSummary(j);
        v.append(h('div',{class:'card'}, h('h2',null,'Visit summary for the client'), h('p',{class:'small muted'},'Copy into a text or email. It shows what was done and when, which builds trust.'),
          h('div',{class:'out'},txt), h('div',{class:'row'}, h('button',{class:'btn ghost sm',type:'button',onclick:e=>A.copy(txt,e.target)},'Copy'),
            h('button',{class:'btn quiet sm',type:'button',onclick:()=>{ j.status = 'inprog'; delete j.leave; A.save(); A.route(); }},'Reopen job'))));
      }
    }
    const reps = S().reports.filter(r => r.job === j.id);
    if (reps.length) v.append(h('div',{class:'card'}, h('h2',null,'Reports for this visit'), reps.map(r => h('div',{class:'out'},r.text))));
    v.append(h('div',{class:'row'}, h('a',{class:'btn quiet sm',href:'#/report/'+j.id},'Report something about this visit')));
  }
  function yn(name, label, flip){
    const id = 'yn-'+name;
    return h('fieldset',{class:'f2',style:'border:0;padding:0;margin:0'}, h('legend',{class:'flab',id},label),
      h('div',{class:'row'}, ['yes','no'].map(x => h('label',{class:'checkrow'}, h('input',{type:'radio',name,value:x}), x === 'yes' ? (flip ? 'Yes, I’ll write it up' : 'Yes') : (flip ? 'No, nothing' : 'No')))));
  }
  function clientSummary(j){
    const hm = A.home(j.home), all = tasksFor(hm), rooms = [...new Set(all.map(t => t.room))];
    const doneRooms = rooms.filter(r => all.filter(t => t.room === r).every(t => j.done[t.key]));
    const part = rooms.filter(r => !doneRooms.includes(r) && all.filter(t => t.room === r).some(t => j.done[t.key]));
    return 'Hi! Your clean on '+fmtDate(j.date)+' is done.\n'+
      'We arrived at '+fmtTime(j.arrive)+' and left at '+fmtTime(j.leave)+'.\n'+
      'Finished: '+(doneRooms.join(', ')||'see note')+'.\n'+(part.length ? 'Partly done: '+part.join(', ')+'.\n' : '')+
      (j.note ? 'Note: '+j.note+'\n' : '')+
      'Your valuables were left where they were, and the house was locked up as we found it.\nThank you for trusting us with your home!';
  }

  // ---------- Report something (professional, blame-free wording) ----------
  const KINDS = {
    damage:{t:'Something got broken or damaged', f:['What was it?','Which room?','What happened, in a few words?'], w:(a,b,c,t) => 'During today’s cleaning at about '+t+', '+lc(a)+' in the '+lc(b)+' was damaged. '+cap(c||'It happened while cleaning nearby')+'. The pieces were set aside safely and nothing was thrown away. The owner has been told and will follow up with the client about making it right.'},
    before:{t:'It was already broken or dirty when we got there', f:['What was it?','Which room?','What did you see?'], w:(a,b,c,t) => 'When the team arrived at about '+t+', '+lc(a)+' in the '+lc(b)+' was already '+lc(c||'damaged')+'. The team cleaned around it carefully and did not change it.'},
    found:{t:'I found money, jewelry or something valuable', f:['What did you find?','Where was it?','Where did you leave it?'], w:(a,b,c,t) => 'At about '+t+', the team found '+lc(a)+' '+lc(b)+'. It was not kept or moved anywhere else. It was left in plain sight '+lc(c||'on the nearest counter')+' so the client can see it right away.'},
    missing:{t:'A client says something is missing', f:['What is missing?','When did they notice?','What did the client say?'], w:(a,b,c,t) => 'The client reported that '+lc(a)+' may be missing. They noticed it '+lc(b||'recently')+'. Client’s words: "'+(c||'')+'". We are taking this seriously. We are checking the visit times, who was on the job, and the visit notes, and we will follow up with the client. No one is being blamed while we look into it.'},
    access:{t:'I couldn’t get in', f:['What happened at the door?','How long did you wait?','Who did you call?'], w:(a,b,c,t) => 'The team arrived at about '+t+' and could not get in: '+lc(a)+'. They waited '+(b||'a few minutes')+' and contacted '+(c||'the office')+'.'},
    request:{t:'The client asked for something', f:['What did they ask for?','For today or next time?','Anything else?'], w:(a,b,c) => 'The client asked for '+lc(a)+' ('+lc(b||'next time')+').'+(c ? ' '+cap(c)+'.' : '')},
    supply:{t:'We’re low on supplies', f:['What is low?','About how much is left?',''], w:(a,b) => 'Supplies are running low: '+lc(a)+'. About '+(b||'a little')+' is left.'}
  };
  // lower-case the first letter so the answer reads inside a sentence, but keep "I", acronyms and names like "TV"
  const lc = s => { s = String(s||'').trim().replace(/[.!?]+$/,''); if (!s || s[0] === 'I' && (s.length === 1 || s[1] === ' ' || s[1] === '’' || s[1] === "'")) return s;
    return /^[A-Z]([a-z]|\s|$)/.test(s) ? s[0].toLowerCase()+s.slice(1) : s; };
  const cap = s => { s = String(s||'').trim().replace(/[.!?]+$/,''); return s ? s[0].toUpperCase()+s.slice(1) : s; };
  function report(v){
    const j = S().jobs.find(x => x.id === A.param());
    v.append(head('Report something', 'Tell us what happened', 'Pick what it is, answer in your own words, and the app writes it up calmly and professionally. Being upfront is always the right call here.'));
    let kind = 'damage';
    const out = h('div',{class:'out',role:'status','aria-live':'polite'}), box = h('div',{class:'grid'});
    const jobSel = h('select',{'aria-label':'Which visit'}, h('option',{value:''},'Not about a visit'), S().jobs.filter(x => x.date <= today() && x.date >= addDays(today(),-14)).sort((a,b)=>b.date.localeCompare(a.date)).map(x => h('option',{value:x.id,selected:j&&x.id===j.id}, fmtDate(x.date)+' · '+A.home(x.home).label)));
    const draw = () => {
      box.textContent = ''; const K = KINDS[kind];
      K.f.forEach((q,i) => { if (q) box.append(h('label',{class:'f'},q, h('input',{type:'text',id:'rf'+i,maxlength:'200',oninput:upd}))); });
      upd();
    };
    function upd(){
      const vals = [0,1,2].map(i => { const e = document.getElementById('rf'+i); return e ? e.value : ''; });
      const t = new Date().toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'});
      out.textContent = vals[0] ? KINDS[kind].w(vals[0], vals[1], vals[2], t) : 'Your write-up shows here as you type.';
    }
    const seg = h('div',{class:'grid'}, Object.entries(KINDS).map(([k,K]) => h('label',{class:'checkrow'}, h('input',{type:'radio',name:'kind',value:k,checked:k===kind,onchange:()=>{ kind = k; draw(); }}), K.t)));
    v.append(h('div',{class:'card'}, h('label',{class:'f'},'Which visit', jobSel), h('fieldset',{class:'f2',style:'border:0;padding:0;margin:0'}, h('legend',{class:'flab'},'What is it?'), seg)),
      h('div',{class:'card'}, box, h('h3',null,'How it will read'), out,
        h('div',{class:'row'}, h('button',{class:'btn',type:'button',onclick:()=>{
          if (!document.getElementById('rf0').value.trim()) return toast('Answer the first question first');
          S().reports.push({id:uid(), job:jobSel.value, who:S().me, t:new Date().toISOString(), kind, text:out.textContent, seen:false}); A.save();
          toast('Sent to the owner'); A.go(jobSel.value ? 'visit/'+jobSel.value : 'home');
        }},'Send to the owner'), h('button',{class:'btn quiet sm',type:'button',onclick:e=>A.copy(out.textContent,e.target)},'Copy'))),
      h('p',{class:'small muted'},'The write-up sticks to facts and times and never guesses who did what. That keeps clients calm and keeps the team from feeling accused.'));
    draw();
  }

  // ---------- Client homes ----------
  function homes(v){
    if (A.param()) return homeEdit(v, A.param());
    v.append(head('Client homes', 'Homes we clean', 'Each home has its own checklist, entry notes, pets, and a money-and-valuables note the team sees on the day.'));
    v.append(h('div',{class:'list'}, S().homes.map(hm => h('a',{class:'item',href:'#/homes/'+hm.id,style:'text-decoration:none;color:inherit'},
      h('b',null,hm.label), h('div',{class:'meta'}, h('span',null,D.FREQ[hm.freq]+(hm.freq!=='once' ? ' · '+D.DAYS[hm.day]+'s '+fmtHM(hm.time) : '')), h('span',null,hm.hrs+' hr'), A.isOwner() ? h('span',null,money(hm.price)) : null, h('span',null,tasksFor(hm).length+' tasks'))))));
    if (A.isLead()) v.append(h('div',{class:'row'}, h('button',{class:'btn',type:'button',onclick:()=>{ const id = uid(); S().homes.push({id, label:'New client home', area:'', freq:'biweekly', day:2, time:'09:00', hrs:2.5, price:120, cleaners:1, entry:'', pets:'', valuables:'', likes:'', avoid:'', rooms:['Kitchen','Bathroom','Bedroom','Living room','Last walk-through'], extra:[]}); A.save(); A.go('homes/'+id); }},'Add a client home')));
    const msg = 'Hi! Before your clean, a few things help us take great care of your home:\n• Please put away cash, wallets, jewelry and medicines, or leave them in one spot we won’t touch.\n• Let us know about pets and anything fragile.\n• Tell us if anything was already broken so we can work around it.\nWe never move money or valuables. If something is in the way, we clean around it.\nThank you!';
    v.append(h('div',{class:'card soft'}, h('h2',null,'“Before we come” note for new clients'), h('p',{class:'small'},'Sending this once protects your clients and your team. It also shows you take their home seriously.'),
      h('div',{class:'out'},msg), h('div',{class:'row'}, h('button',{class:'btn ghost sm',type:'button',onclick:e=>A.copy(msg,e.target)},'Copy the note'))));
  }
  function homeEdit(v, id){
    const hm = S().homes.find(x => x.id === id);
    if (!hm){ v.append(head('Client homes','Home not found')); return; }
    const can = A.isLead();
    v.append(h('a',{href:'#/homes',class:'small'},'‹ All homes'), head('Client home', hm.label, can ? 'Changes save as you type.' : 'Ask the owner or a team lead to change these.'));
    const fld = (k, label, type, extra) => h('label',{class:'f'},label, type === 'area' ? h('textarea',{rows:'2',disabled:!can,oninput:e=>{ hm[k] = e.target.value; A.save(); }}, hm[k]||'') :
      h('input',Object.assign({type:type||'text',value:hm[k]==null?'':String(hm[k]),disabled:!can,oninput:e=>{ hm[k] = type==='number' ? +e.target.value : e.target.value; A.save(); }}, extra||{})));
    v.append(h('div',{class:'card grid'},
      h('div',{class:'grid g2'}, fld('label','Nickname (no street number needed)'), fld('area','Area of town','text')),
      h('div',{class:'grid g3'},
        h('label',{class:'f'},'How often', h('select',{disabled:!can,onchange:e=>{ hm.freq = e.target.value; A.save(); }}, Object.entries(D.FREQ).map(([k,t]) => h('option',{value:k,selected:k===hm.freq},t)))),
        h('label',{class:'f'},'Usual day', h('select',{disabled:!can,onchange:e=>{ hm.day = +e.target.value; A.save(); }}, D.DAYS.map((d,i) => h('option',{value:String(i),selected:i===hm.day},d)))),
        fld('time','Usual start (24 hr, like 13:00)')),
      h('div',{class:'grid g3'}, fld('hrs','Hours of work','number',{step:'0.25',min:'0'}), A.isOwner() ? fld('price','Price per clean ($)','number',{step:'1',min:'0'}) : null, fld('cleaners','Cleaners usually sent','number',{min:'1',max:'6'}))));
    v.append(h('div',{class:'card grid'}, h('h2',null,'What the team sees on the day'),
      fld('entry','How to get in (codes are given on the day, not written here)','area'), fld('valuables','Money and valuables in this home','area'), fld('pets','Pets','area'), fld('likes','Client likes','area'), fld('avoid','Please avoid','area')));
    const rc = h('div',{class:'card'}, h('h2',null,'Checklist rooms'));
    hm.rooms.forEach((r,i) => rc.append(h('div',{class:'row'}, h('span',{style:'flex:1'},r+' ('+(D.ROOMS[r]||[]).length+' tasks)'), can ? h('button',{class:'btn quiet sm',type:'button','aria-label':'Remove '+r,onclick:()=>{ hm.rooms.splice(i,1); A.save(); A.route(); }},'Remove') : null)));
    if (can){
      const sel = h('select',{'aria-label':'Room to add'}, Object.keys(D.ROOMS).map(r => h('option',null,r)));
      rc.append(h('div',{class:'row'}, sel, h('button',{class:'btn ghost sm',type:'button',onclick:()=>{ hm.rooms.splice(Math.max(0, hm.rooms.length - (hm.rooms[hm.rooms.length-1]==='Last walk-through'?1:0)),0,sel.value); A.save(); A.route(); }},'Add room')));
      rc.append(h('label',{class:'f'},'Extra tasks for this home (one per line)', h('textarea',{rows:'3',onchange:e=>{ hm.extra = e.target.value.split('\n').map(s=>s.trim()).filter(Boolean); A.save(); }}, (hm.extra||[]).join('\n'))));
    }
    v.append(rc);
    if (A.isOwner()) v.append(h('div',{class:'row'}, h('button',{class:'btn quiet sm',type:'button',onclick:()=>{ if (!confirm('Remove '+hm.label+'? Past jobs stay in the records.')) return; S().homes = S().homes.filter(x => x !== hm); A.save(); A.go('homes'); }},'Remove this home')));
  }

  A.register({id:'jobs', name:'Jobs and checklists', what:'Today’s jobs, room-by-room checklists, arrive and finish times, trust questions at the end of each visit.', tiers:['cleaner','lead','owner'],
    views:{today:{t:'Today', ic:'🧽', render:todayView}, visit:{t:'Visit', ic:'🧽', render:visit, hidden:true}, report:{t:'Report something', ic:'📝', render:report}}});
  A.register({id:'schedule', name:'Schedule', what:'Week view of jobs by client home, double-booking check, new-hire pairing, fill from regular days, phone calendar export.', tiers:['lead','owner'],
    views:{schedule:{t:'Schedule', ic:'📅', render:schedule}}});
  A.register({id:'homes', name:'Client homes', what:'Per-home checklists, entry notes, pets, likes and the money-and-valuables note.', tiers:['lead','owner'],
    views:{homes:{t:'Client homes', ic:'🏡', render:homes}}});

  // Home cards: today at a glance, and new reports for leads and owners
  A.homeHooks.push(v => {
    const js = S().jobs.filter(j => j.date === today() && (S().tier === 'owner' || (j.who||[]).includes(S().me)));
    if (S().tier !== 'cleaner') v.append(h('div',{class:'card'}, h('h2',null,'Today'), js.length ? h('div',{class:'list'}, js.sort((a,b)=>a.time.localeCompare(b.time)).map(j => jobItem(j))) : h('p',{class:'muted'},'No jobs today.')));
    const fresh = S().reports.filter(r => !r.seen);
    if (A.isLead() && fresh.length){
      v.append(h('div',{class:'card warn'}, h('h2',null,fresh.length+' new report'+(fresh.length>1?'s':'')+' from the team'),
        fresh.map(r => h('div',{class:'item'}, h('div',{class:'meta'}, h('span',null,A.person(r.who).name), h('span',null,fmtDate(r.t.slice(0,10))+' '+fmtTime(r.t))), h('p',null,r.text))),
        h('div',{class:'row'}, h('button',{class:'btn ghost sm',type:'button',onclick:()=>{ fresh.forEach(r => r.seen = true); A.save(); A.route(); }},'Mark as read'))));
    }
  });
  window.SSJobs = {tasksFor, isNew, jobMins};
})();
