// Trust without cameras: key and code custody, house trust rules, a calm "something is missing" plan,
// plus the owner's "How we clean" playbook and "Ask the owner" so new people aren't left guessing.
(function(){
  const A = window.SSApp; if (!A) return;
  const {h, head, toast, fmtDate, uid, today} = A;
  const S = () => A.state();

  // ---------- Keys and codes ----------
  function keys(v){
    v.append(head('Trust', 'Keys and entry codes', 'Know who has every key and code, every day. Change codes when someone leaves the team.'));
    const holderName = id => id === 'office' ? 'Office (locked box)' : A.person(id).name;
    const stale = k => A.daysAgo(k.changed) > 180;
    v.append(h('div',{class:'list'}, S().keys.map(k => {
      const hm = A.home(k.home);
      return h('div',{class:'item'},
        h('b',null,hm.label+' · '+k.kind),
        h('div',{class:'meta'}, h('span',{class:'chip '+(k.holder==='office'?'calm':'')}, 'With: '+holderName(k.holder)), h('span',null,'Code or lock last changed '+fmtDate(k.changed)), stale(k) ? h('span',{class:'chip amber'},'Over 6 months old') : null),
        k.note ? h('p',{class:'small muted'},k.note) : null,
        A.isLead() ? h('div',{class:'row'},
          h('label',{class:'f',style:'flex:1;min-width:180px'},'Give to', h('select',{onchange:e=>{ k.log.push({t:new Date().toISOString(), from:k.holder, to:e.target.value, by:S().me}); k.holder = e.target.value; A.save(); toast('Saved: '+holderName(k.holder)+' has it'); A.route(); }},
            h('option',{value:'office',selected:k.holder==='office'},'Office (locked box)'), S().team.map(m => h('option',{value:m.id,selected:m.id===k.holder},m.name)))),
          h('button',{class:'btn quiet sm',type:'button',onclick:()=>{ k.changed = today(); k.log.push({t:new Date().toISOString(), what:'Code or lock changed', by:S().me}); A.save(); A.route(); }},'Code was changed today')) : null,
        k.log && k.log.length ? h('details',{class:'about'}, h('summary',null,'History ('+k.log.length+')'), h('div',null, k.log.slice().reverse().map(l => h('p',{class:'small'}, fmtDate(l.t.slice(0,10))+': '+(l.what || (holderName(l.from)+' → '+holderName(l.to)))+' (by '+A.person(l.by).name+')')))) : null);
    })));
    if (A.isLead()){
      const f = h('form',{class:'card grid'}, h('h2',null,'Add a key or code'),
        h('div',{class:'grid g2'}, h('label',{class:'f'},'Home', h('select',{name:'home'}, S().homes.map(x => h('option',{value:x.id},x.label)))),
          h('label',{class:'f'},'What it is', h('select',{name:'kind'}, ['Spare key','Lockbox code','Garage keypad code','Door keypad code','Alarm code'].map(x => h('option',null,x))))),
        h('label',{class:'f'},'Note (never write the code or the address here)', h('input',{type:'text',name:'note',maxlength:'140'})),
        h('button',{class:'btn',type:'submit'},'Add'));
      f.addEventListener('submit', e => { e.preventDefault(); const fd = new FormData(f); S().keys.push({id:uid(), home:fd.get('home'), kind:fd.get('kind'), holder:'office', changed:today(), note:String(fd.get('note')||''), log:[]}); A.save(); A.route(); });
      v.append(f);
    }
    v.append(h('div',{class:'card soft'}, h('h2',null,'Good key habits'), h('ul',null,
      h('li',null,'Key tags carry a number only. Never the client’s name or address.'),
      h('li',null,'Codes are given on the day, by text or in person. They are not written in the app or on paper in the car.'),
      h('li',null,'Keys go back to the office box at the end of the day unless the next job is first thing.'),
      h('li',null,'When anyone leaves the team: collect their keys the same day and ask clients to change codes they knew.'))));
  }

  // ---------- Trust plan: house rules + calm "something is missing" steps ----------
  function trust(v){
    v.append(head('Trust', 'How we protect clients and our team', 'There are no cameras in clients’ homes. Clear habits and good records do the same job, and they protect honest cleaners too.'));
    v.append(h('div',{class:'card'}, h('h2',null,'House rules every cleaner agrees to'), h('ol',null,
      h('li',null,'We never move cash, wallets, cards, jewelry, pills or mail. We clean around them.'),
      h('li',null,'Anything found in an odd place is left in plain sight and written in the visit note right away.'),
      h('li',null,'Arrive and Finish are tapped at the house, so visit times are always on record.'),
      h('li',null,'New team members work with a trained partner for their first two weeks of jobs.'),
      h('li',null,'No guests, kids or friends in a client’s home. Phones are for work calls and the app.'),
      h('li',null,'Breakage is reported the same day. Accidents happen; hiding them is the only real problem.'),
      h('li',null,'Keys and codes are handled the way the Keys page says.'))));
    const steps = [
      ['Stay calm and thank the client for telling you.','Say: “Thank you for letting me know. We take this seriously, and I’ll look into it today.” Don’t argue and don’t promise blame.'],
      ['Write down exactly what they said.','Use Report something → “A client says something is missing”. Facts only: what, when they last saw it, where it usually is.'],
      ['Check the record.','Open that home’s recent visits: who was there, arrive and finish times, the trust answers, and any notes about found items.'],
      ['Ask the client to look once more.','Gently suggest places items often turn up: under cushions, in pockets, laundry, the car, a family member. Most “missing” items are found within days.'],
      ['Talk to the team member privately.','Ask open questions, not accusations: “Walk me through the visit. Did you see a ring on the counter?” Write down what they say.'],
      ['Decide the next step.','If it’s still missing and of real value, the client may file a police report. Your bond (janitorial or employee-dishonesty bond) pays only after theft is proven, so call your insurance agent early.'],
      ['Follow up in writing.','Send the client a short, calm note with what you checked and what happens next. Keep everything in the record.']
    ];
    v.append(h('div',{class:'card'}, h('h2',null,'If a client says something is missing'), h('p',{class:'small muted'},'A calm, fair process keeps your good name and is fair to your cleaner.'),
      h('ol',{class:'steps'}, steps.map(([t,d]) => h('li',null, h('div',null, h('b',null,t), h('p',{class:'small muted'},d))))),
      h('div',{class:'row'}, h('a',{class:'btn ghost sm',href:'#/report'},'Write it up now'))));
    v.append(h('div',{class:'card soft'}, h('h2',null,'Insurance that backs this up'), h('ul',null,
      h('li',null,h('b',null,'General liability: '),'pays when your work damages a client’s property or someone is hurt.'),
      h('li',null,h('b',null,'Janitorial (employee dishonesty) bond: '),'pays the client back when an employee is found to have stolen. Many clients ask “Are you bonded?”'),
      h('li',null,h('b',null,'Workers’ comp: '),'required in Wisconsin once you have 3 or more employees, or pay $500 or more in wages in a quarter. See Growth guides.')),
      h('p',{class:'src'},'Not legal or insurance advice. Ask a licensed agent which coverages and limits fit your business.')));
  }

  // ---------- How we clean (owner's playbook) ----------
  function ourway(v){
    v.append(head('Training', 'How we clean', 'The owner’s way of doing things, written down once, so you never have to guess.'));
    S().ourway.forEach((o,i) => {
      const c = h('div',{class:'card'}, h('h2',null,o.t), h('ol',{class:'steps'}, o.steps.map(s => h('li',null,h('span',null,s)))));
      if (A.isOwner()) c.append(h('details',{class:'about'}, h('summary',null,'Edit this section'), h('div',{class:'grid'},
        h('label',{class:'f'},'Title', h('input',{type:'text',value:o.t,onchange:e=>{ o.t = e.target.value; A.save(); A.route(); }})),
        h('label',{class:'f'},'Steps (one per line)', h('textarea',{rows:'5',onchange:e=>{ o.steps = e.target.value.split('\n').map(s=>s.trim()).filter(Boolean); A.save(); A.route(); }}, o.steps.join('\n'))),
        h('button',{class:'btn quiet sm',type:'button',onclick:()=>{ if (confirm('Remove "'+o.t+'"?')){ S().ourway.splice(i,1); A.save(); A.route(); } }},'Remove section'))));
      v.append(c);
    });
    if (A.isOwner()) v.append(h('div',{class:'row'}, h('button',{class:'btn ghost',type:'button',onclick:()=>{ S().ourway.push({id:uid(), t:'New section', steps:['First step']}); A.save(); A.route(); }},'Add a section')));
    v.append(h('p',{class:'small muted'},'Product safety: keep the safety data sheet (SDS) for every product you use, and teach new people to read labels. ',
      h('a',{href:'https://www.osha.gov/hazcom',target:'_blank',rel:'noopener'},'OSHA hazard communication')));
  }

  // ---------- Ask the owner ----------
  function ask(v){
    v.append(head('Questions', 'Ask the owner', 'No question is too small. Answers are saved here so the next person already knows.'));
    const f = h('form',{class:'card grid'}, h('label',{class:'f'},'Your question', h('textarea',{name:'q',rows:'3',required:true,maxlength:'500'})), h('button',{class:'btn',type:'submit'},'Send question'));
    f.addEventListener('submit', e => { e.preventDefault(); const q = String(new FormData(f).get('q')||'').trim(); if (!q) return; S().asks.unshift({id:uid(), who:S().me, t:today(), q, a:''}); A.save(); toast('Sent'); A.route(); });
    v.append(f);
    const open = S().asks.filter(q => !q.a), done = S().asks.filter(q => q.a);
    if (open.length) v.append(h('h2',null,'Waiting for an answer'), h('div',{class:'list'}, open.map(q => {
      const it = h('div',{class:'item'}, h('div',{class:'meta'}, h('span',null,A.person(q.who).name), h('span',null,fmtDate(q.t))), h('p',null,q.q));
      if (A.isOwner()){ const ta = h('textarea',{rows:'2','aria-label':'Your answer'}); it.append(ta, h('div',{class:'row'}, h('button',{class:'btn sm',type:'button',onclick:()=>{ if (!ta.value.trim()) return; q.a = ta.value.trim(); A.save(); A.route(); }},'Answer'))); }
      return it;
    })));
    v.append(h('h2',null,'Answered'), done.length ? h('div',{class:'list'}, done.map(q => h('details',{class:'item about'}, h('summary',null,q.q), h('div',null, h('p',null,q.a), h('p',{class:'small muted'},'Asked by '+A.person(q.who).name+' · '+fmtDate(q.t)))))) : h('p',{class:'muted'},'Nothing yet.'));
  }

  A.register({id:'trust', name:'Trust and keys', what:'Key and code custody with history, house trust rules, and a calm plan for when something goes missing.', tiers:['lead','owner'],
    views:{trust:{t:'Trust plan', ic:'🤝', render:trust}, keys:{t:'Keys and codes', ic:'🔑', render:keys}}});
  A.register({id:'training', name:'Training and questions', what:'The owner’s “How we clean” playbook and an Ask the owner inbox that becomes a saved FAQ.', tiers:['cleaner','lead','owner'],
    views:{ourway:{t:'How we clean', ic:'📘', render:ourway}, ask:{t:'Ask the owner', ic:'💬', render:ask}}});
  A.homeHooks.push(v => {
    const open = S().asks.filter(q => !q.a);
    if (A.isOwner() && open.length) v.append(h('a',{class:'card soft',href:'#/ask',style:'text-decoration:none;color:inherit'}, h('b',null,open.length+' question'+(open.length>1?'s':'')+' from the team waiting for you')));
  });
})();
